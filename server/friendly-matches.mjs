import {unbannedSql} from './ban-status.mjs';
import {isUuid,one,reject} from './game-http.mjs';
import {arenaDeckFor,arenaQueueStaleMs,arenaUnlockXp,freeCombatSql} from './pvp-arena.mjs';
import {newDuel,turnMs} from '../web/pvp-rules.js';
import {features} from '../web/level-access.js';

const invitationLifetime=5*60_000;
const availableQueue='q.match_id IS NULL AND (q.queued_at IS NULL OR q.seen_at<?)';
const pairFor=(a,b)=>[a,b].sort();
const nameSql="COALESCE(d.display_name,d.username,s.alias,'Player '||substr(p.player_id,-4))";

const scopedOwner=' AND p.owner IN (SELECT value FROM json_each(?))';

async function overview(db,id,testOwners){
 const {results}=await db.prepare(`SELECT i.id,i.sender,i.created_at AS createdAt,i.expires_at AS expiresAt,
  p.player_id AS player,${nameSql} AS name FROM game_friendly_invites i
  JOIN game_profiles p ON p.player_id=CASE WHEN i.player_a=? THEN i.player_b ELSE i.player_a END
  LEFT JOIN game_discord_profiles d ON 'discord:'||d.discord_id=p.owner
  LEFT JOIN game_scores s ON s.player_id=p.player_id
  WHERE (i.player_a=? OR i.player_b=?) AND i.expires_at>? AND ${unbannedSql('p')}${testOwners?scopedOwner:''} ORDER BY i.created_at DESC`)
  .bind(id,id,id,Date.now(),...(testOwners?[JSON.stringify(testOwners)]:[])).all();
 const active=await one(db,`SELECT m.id FROM game_pvp_players q JOIN game_pvp_matches m ON q.match_id=m.id
  WHERE q.player_id=? AND json_extract(m.state,'$.friendly')=1`,id);
 const data={incoming:[],outgoing:[],matchId:active?.id??null};
 for(const {sender,...entry} of results)data[sender===id?'outgoing':'incoming'].push(entry);
 return data;
}

async function playersFor(db,a,b,testOwners){
 const {results}=await db.prepare(`SELECT p.player_id,p.revision,p.wallet,p.owner,q.squad,q.elo,q.queued_at,q.seen_at,q.match_id,
  ${nameSql} AS name FROM game_profiles p
  LEFT JOIN game_pvp_players q ON p.player_id=q.player_id
  LEFT JOIN game_discord_profiles d ON 'discord:'||d.discord_id=p.owner
  LEFT JOIN game_scores s ON s.player_id=p.player_id
  WHERE p.player_id IN (?,?) AND ${unbannedSql('p')}${testOwners?scopedOwner:''}`).bind(a,b,...(testOwners?[JSON.stringify(testOwners)]:[])).all();
 if(results.length!==2)reject('This friend is unavailable.',404);
 for(const row of results){
  const wallet=JSON.parse(row.wallet);
  if((wallet.playerXp||0)<arenaUnlockXp)reject('Both players unlock card PvP at Level '+features.pvp.level+'.',403);
  if(wallet.battle?.status==='active'||wallet.armyRun||row.match_id||row.queued_at!==null&&row.seen_at>=Date.now()-arenaQueueStaleMs)
   reject('Both players must finish their current match or leave matchmaking first.',409);
 }
 return results;
}

async function invite(db,id,other,testOwners){
 if(!isUuid(other)||other===id)reject('Choose a friend to challenge.');
 const [a,b]=pairFor(id,other);
 const relationship='SELECT 1 FROM game_friendships WHERE player_a=? AND player_b=? AND accepted=1';
 if(!await one(db,relationship,a,b))reject('Add this player as a friend before challenging them.',403);
 await playersFor(db,a,b,testOwners);
 const now=Date.now();
 await db.batch([
  db.prepare('DELETE FROM game_friendly_invites WHERE player_a=? AND player_b=? AND expires_at<=?').bind(a,b,now),
  db.prepare(`INSERT OR IGNORE INTO game_friendly_invites(id,player_a,player_b,sender,created_at,expires_at)
   SELECT ?,?,?,?,?,? WHERE EXISTS(${relationship})`).bind(crypto.randomUUID(),a,b,id,now,now+invitationLifetime,a,b)
 ]);
}

async function accept(db,id,invitation,services){
 const {player_a:a,player_b:b}=invitation;
 const rows=await playersFor(db,a,b,services.testOwners);
 const sides=await Promise.all(rows.map(async row=>({
  alias:row.name,elo:row.elo??0,cards:await arenaDeckFor(db,row,row,services)
 })));
 if(sides.some(side=>side.cards.length!==4))reject('Both players must equip four cards in PvP.',409);
 const first=Math.floor(Math.random()*2),state=newDuel(sides,first);
 state.friendly=true;
 state.tiebreak=1-first;
 const now=Date.now(),matchId=invitation.id,token=crypto.randomUUID();
 // Snapshot the squads and claim both seats in the same transaction as consuming the invite.
 const ready=`EXISTS(SELECT 1 FROM game_profiles p JOIN game_pvp_players q USING(player_id)
  WHERE p.player_id=? AND p.revision=? AND ${unbannedSql('p')} AND q.squad IS ? AND ${availableQueue} AND ${freeCombatSql})`;
 const snapshot=rows.flatMap(row=>[row.player_id,row.revision,row.squad,now-arenaQueueStaleMs]);
 const statements=rows.map(row=>db.prepare('INSERT OR IGNORE INTO game_pvp_players(player_id) VALUES(?)').bind(row.player_id));
 statements.push(db.prepare(`INSERT OR IGNORE INTO game_pvp_matches(id,player_a,player_b,state,deadline,write_token)
  SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM game_friendly_invites i JOIN game_friendships f USING(player_a,player_b)
  WHERE i.id=? AND i.sender<>? AND i.expires_at>? AND f.accepted=1) AND ${ready} AND ${ready}`)
  .bind(matchId,rows[0].player_id,rows[1].player_id,JSON.stringify(state),now+turnMs,token,invitation.id,id,now,...snapshot));
 const opened='EXISTS(SELECT 1 FROM game_pvp_matches WHERE id=? AND write_token=?)';
 statements.push(db.prepare(`UPDATE game_pvp_players SET match_id=?,queued_at=NULL
  WHERE player_id IN (?,?) AND match_id IS NULL AND ${opened}`).bind(matchId,a,b,matchId,token));
 statements.push(db.prepare(`DELETE FROM game_friendly_invites
  WHERE (player_a IN (?,?) OR player_b IN (?,?)) AND ${opened}`).bind(a,b,a,b,matchId,token));
 const result=await db.batch(statements);
 if(!result[2].meta.changes&&(await overview(db,id,services.testOwners)).matchId!==matchId)
  reject('The invitation or one of the squads changed. Open Friends and try again.',409);
}

export async function friendlyMatches(db,record,body,services){
 if(!record)reject('Open the game before challenging a friend.',401);
 const id=record.player_id;
 if(body){
  if(body.action==='invite')await invite(db,id,body.player,services.testOwners);
  else{
   if(!['accept','cancel','decline'].includes(body.action)||!isUuid(body.id))reject('Choose a friendly invitation.');
   const sent=body.action==='cancel';
   const allowed='id=? AND (player_a=? OR player_b=?) AND sender'+(sent?'=':'<>')+'? AND expires_at>?';
   const args=[body.id,id,id,id,Date.now()];
   if(body.action==='accept'){
    const invitation=await one(db,'SELECT * FROM game_friendly_invites WHERE '+allowed,...args);
    if(invitation)await accept(db,id,invitation,services);
    else if((await overview(db,id,services.testOwners)).matchId!==body.id)reject('This invitation has expired or is unavailable.',404);
   }else{
    const result=await db.prepare('DELETE FROM game_friendly_invites WHERE '+allowed).bind(...args).run();
    if(!result.meta.changes)reject('This invitation has expired or is unavailable.',404);
   }
  }
 }
 return overview(db,id,services.testOwners);
}
