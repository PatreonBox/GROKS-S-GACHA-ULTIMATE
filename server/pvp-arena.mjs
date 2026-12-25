import {lobbyCommands,roomAction} from './arena-rooms.mjs';
import {unbannedSql} from './ban-status.mjs';
import {combatProgress,preferredCopy} from '../web/card-copies.js';
import {squadFinishes,squadPrint} from '../web/squad-print.js';
import {isUuid,one,reject} from './game-http.mjs';
import {arenaRank,arenaRanks,eloCap,placementCount} from '../web/pvp-ranks.js';
import {applyMove,arenaBuild,arenaPower,duelResult,duelStatsVersion,legalMove,newDuel,placementMove,squadStrength,turnMs} from '../web/pvp-rules.js';
import {features} from '../web/level-access.js';
import {playerXpAtLevel} from '../web/player-progression.js';

const staleMs=10000;
export {staleMs as arenaQueueStaleMs,deckFor as arenaDeckFor};
const watchMs=8000;
const practiceTurnMs=1250;
const observers=new WeakMap();
const stats=row=>({elo:row?.elo||0,wins:row?.wins||0,losses:row?.losses||0,placements:row?.placements||0});
export async function arenaStats(db,id){
 return stats(await one(db,'SELECT elo,wins,losses,placements FROM game_pvp_players WHERE player_id=?',id));
}
const player=(db,id)=>one(db,'SELECT * FROM game_pvp_players WHERE player_id=?',id);
const adminRankAction='pvp.elo';
import {closeSeason,seasonReceipt} from './arena-season.mjs';
export async function adminArenaRank(db,record,body){
 closeSeason(db);
 if(!record)reject('Open the game before using admin tools.',401);
 const id=record.player_id;
 if(!body)return {stats:await arenaStats(db,id)};
 const {elo,requestId}=body;
 if(!Number.isSafeInteger(elo)||elo<0||elo>eloCap||!isUuid(requestId)||
  Object.keys(body).some(key=>key!=='elo'&&key!=='requestId'))reject('Choose a whole Elo from 0 to '+eloCap+'.');
 await db.prepare('INSERT OR IGNORE INTO game_pvp_players(player_id) VALUES(?)').bind(id).run();
 for(let attempt=0;attempt<4;attempt++){
  const row=await player(db,id);
  const receipt=await one(db,'SELECT action,result FROM game_admin_player_actions WHERE admin_id=? AND request_id=?',id,requestId);
  if(receipt){
   const {before,after}=JSON.parse(receipt.result);
   if(receipt.action!==adminRankAction||after!==elo)reject('This request has already been used.',409);
   return {stats:await arenaStats(db,id),before,after};
  }
  if(row.match_id||row.queued_at!==null)reject('Return to the Arena lobby and cancel matchmaking before changing Elo.',409);
  const before=row.elo,token=JSON.stringify({before,after:elo,writeId:crypto.randomUUID()});
  // Both writes commit together. The receipt identifies the writer whose Elo change can apply.
  const [saved]=await db.batch([
   db.prepare(`INSERT OR IGNORE INTO game_admin_player_actions(admin_id,request_id,player_id,action,result,created_at)
    SELECT ?,?,?,?,?,? FROM game_pvp_players WHERE player_id=? AND elo=? AND match_id IS NULL AND queued_at IS NULL`)
    .bind(id,requestId,id,adminRankAction,token,Date.now(),id,before),
   db.prepare(`UPDATE game_pvp_players SET elo=? WHERE player_id=? AND EXISTS(
    SELECT 1 FROM game_admin_player_actions WHERE admin_id=? AND request_id=? AND result=?)`)
    .bind(elo,id,id,requestId,token)
  ]);
  if(saved.meta.changes)return {stats:{...stats(row),elo},before,after:elo};
 }
 reject('Your Arena rating changed. Try again.',409);
}
function watchTurn(db,match,signal){
 if(signal?.aborted)return Promise.resolve();
 let matches=observers.get(db);
 if(!matches)observers.set(db,matches=new Map());
 let listeners=matches.get(match.id);
 if(!listeners)matches.set(match.id,listeners=new Set());
 return new Promise(resolve=>{
  const wake=()=>{
   clearTimeout(timer);
   signal?.removeEventListener('abort',wake);
   listeners.delete(wake);
   if(!listeners.size)matches.delete(match.id);
   resolve();
  };
  const timer=setTimeout(wake,Math.min(watchMs,Math.max(0,match.deadline-Date.now())));
  listeners.add(wake);
  signal?.addEventListener('abort',wake,{once:true});
  // The revision may advance between the first read and registration.
  one(db,'SELECT revision FROM game_pvp_matches WHERE id=?',match.id).then(row=>{
   if(row?.revision!==match.revision)wake();
  },wake);
 });
}
const randomIndex=n=>Math.floor(Math.random()*n);
const ownedCards=async(db,id,inventory)=>new Map((await inventory(db,id))
 .filter(card=>card.copies>0&&Array.isArray(card.row)).map(card=>[card.id,card]));
export const arenaUnlockXp=playerXpAtLevel(features.pvp.level);
const eligible=wallet=>wallet.playerXp>=arenaUnlockXp;
const eligibleSql='COALESCE(json_extract(p.wallet,\'$.playerXp\'),0)>=?';
export const freeCombatSql=`COALESCE(json_extract(p.wallet,'$.battle.status'),'')<>'active'
 AND json_extract(p.wallet,'$.armyRun.id') IS NULL`;
const searchingSql=`q.queued_at IS NOT NULL AND q.seen_at>=? AND q.match_id IS NULL
 AND json_array_length(q.deck)=4 AND json_extract(q.deck,'$[0].statsVersion')=${duelStatsVersion}
 AND ${unbannedSql('p')} AND ${eligibleSql} AND ${freeCombatSql}`;
function requireArena(wallet){
 if(!eligible(wallet))reject(features.pvp.name+' unlocks at Level '+features.pvp.level+'.',403);
}
async function countSearching(db,now){
 const row=await one(db,`SELECT COUNT(*) AS searching FROM game_pvp_players q JOIN game_profiles p USING(player_id)
  WHERE ${searchingSql}`,now-staleMs,arenaUnlockXp);
 return row.searching;
}
export async function arenaQueueCount(db,record){
 if(!record)reject('Open the game to start your save.',401);
 requireArena(JSON.parse(record.wallet));
 return {searching:await countSearching(db,Date.now())};
}
async function deckFor(db,record,row,{inventory,getPool}){
 const wallet=JSON.parse(record.wallet),owned=await ownedCards(db,record.player_id,inventory);
 const chosen=new Map();
 const saved=row.squad===null?null:JSON.parse(row.squad);
 const savedIds=Array.isArray(saved)?saved:saved?.ids;
 const finishes=saved?saved.finishes:wallet.squadFinishes;
 const ids=savedIds??[...new Set([...(wallet.squad||[]),...owned.keys()])];
 for(const id of ids){
  const copy=owned.get(id);
  if(copy){
   const print=squadPrint(copy,finishes?.[id]);
   const training=combatProgress(copy,wallet,preferredCopy(copy,print.finish));
   chosen.set(id,{...arenaBuild(copy.row,training,false,print.finish,print.paper?.condition),...print});
  }
  if(chosen.size===4)break;
 }
 if(savedIds)return [...chosen.values()];
 if(chosen.size<4){
  for(const row of await getPool('Easy')){
   if(!chosen.has(row[0]))chosen.set(row[0],arenaBuild(row,null,true));
   if(chosen.size===4)break;
  }
 }
 if(chosen.size!==4)reject('The arena is still loading its starter squad.',503);
 return [...chosen.values()].slice(0,4);
}
export async function hasArenaMatch(db,id){
 return Boolean(await one(db,`SELECT 1 FROM game_pvp_players q JOIN game_pvp_matches m ON m.id=q.match_id
  WHERE q.player_id=? AND m.finished=0`,id));
}
export async function arenaDistribution(db,record,testOwners){
 if(!record)reject('Open the game to start your save.',401);
 requireArena(JSON.parse(record.wallet));
 const scope=testOwners?' AND p.owner IN (SELECT value FROM json_each(?))':'';
 const {results}=await db.prepare(`SELECT q.elo,COUNT(*) AS players FROM game_pvp_players q JOIN game_profiles p USING(player_id)
  WHERE ${unbannedSql('p')} AND q.placements>=? AND ${eligibleSql}${scope} GROUP BY q.elo`)
  .bind(placementCount,arenaUnlockXp,...(testOwners?[JSON.stringify(testOwners)]:[])).all();
 const counts=Object.fromEntries(arenaRanks.map(rank=>[rank.start,0]));
 let total=0;
 for(const {elo,players} of results){counts[arenaRank(elo).start]+=players;total+=players;}
 return {total,counts,now:Date.now(),seasonResult:await seasonReceipt(db,record.player_id)};
}
async function practiceRival(cards,getPool,placement){
 const deck=[],used=new Set(),pools=new Map();
 for(const card of cards){
  if(!pools.has(card.difficulty)){
   const rows=await getPool(card.difficulty);
   pools.set(card.difficulty,rows.map(row=>({row,power:Math.log2(arenaPower(arenaBuild(row)))})));
  }
  const pool=pools.get(card.difficulty),target=Math.log2(arenaPower(card))+placement*.035;
  const choices=pool.filter(({row})=>!used.has(row[0]))
   .map(({row,power})=>({row,gap:Math.abs(power-target)})).sort((a,b)=>a.gap-b.gap);
  if(!choices.length)reject('The arena is still loading a practice squad.',503);
  const similar=choices.slice(0,8).filter(choice=>choice.gap<=choices[0].gap+.12);
  const {row}=similar[randomIndex(similar.length)];
  used.add(row[0]);
  deck.push(arenaBuild(row,null));
 }
 const prefix=['violet','nova','pixel','cobalt','orb','mint','lunar','static','koi','echo','atlas','moss'];
 const suffix=['skip','byte','dash','relay','wisp','runner','tempo','shift','loop','arc','orbit','wave'];
 return {alias:prefix[randomIndex(prefix.length)]+'_'+suffix[randomIndex(suffix.length)]+randomIndex(100),cards:deck};
}
const asSide=row=>({alias:row.alias,elo:row.elo,cards:JSON.parse(row.deck)});
async function openMatch(db,a,b,sideB,now){
 const id=crypto.randomUUID(),sides=[asSide(a),sideB],first=b?randomIndex(2):0;
 const state=newDuel(sides,first);
 state.placement=!b;
 state.placementSeats=[a.placements<placementCount,b?.placements<placementCount];
 state.tiebreak=1-first;
 const available=b?searchingSql+' AND q.queued_at=?':
  `q.match_id IS NULL AND q.queued_at IS NULL AND q.placements<? AND ${unbannedSql('p')} AND ${eligibleSql} AND ${freeCombatSql}`;
 const guard=`EXISTS(SELECT 1 FROM game_pvp_players q JOIN game_profiles p USING(player_id)
  WHERE q.player_id=? AND q.deck=? AND q.squad IS ? AND q.elo=? AND ${available})`;
 const participant=row=>[row.player_id,row.deck,row.squad,row.elo,...(b?[now-staleMs,arenaUnlockXp,row.queued_at]:[placementCount,arenaUnlockXp])];
 // Decide at match creation inside the guarded write. Leaving afterwards cannot restore Elo.
 const payload=b?`CASE WHEN EXISTS(SELECT 1 FROM game_clan_members a JOIN game_clan_members b ON a.clan=b.clan
  WHERE a.player=? AND b.player=? AND a.clan<>'') THEN json_set(?, '$.friendly',json('true'),'$.sameClan',json('true'),'$.placementSeats',json('[false,false]')) ELSE ? END`:'?';
 const insert=db.prepare('INSERT INTO game_pvp_matches(id,player_a,player_b,state,deadline) SELECT ?,?,?,'+payload+',? WHERE '+guard+(b?' AND '+guard:''))
  .bind(id,a.player_id,b?.player_id??null,...(b?[a.player_id,b.player_id,JSON.stringify(state)]:[]),JSON.stringify(state),now+turnMs,...participant(a),...(b?participant(b):[]));
 const bindParticipant=row=>db.prepare('UPDATE game_pvp_players SET match_id=?,queued_at=NULL WHERE player_id=? AND EXISTS(SELECT 1 FROM game_pvp_matches WHERE id=?)')
  .bind(id,row.player_id,id);
 const [saved]=await db.batch([insert,bindParticipant(a),...(b?[bindParticipant(b)]:[])]);
 return Boolean(saved.meta.changes);
}
async function findOpponent(db,self,now){
 const since=now-staleMs;
 const {results}=await db.prepare(`SELECT q.*,EXISTS(SELECT 1 FROM game_clan_members x JOIN game_clan_members y ON x.clan=y.clan
   WHERE x.player=? AND y.player=q.player_id AND x.clan<>'') AS clanmate FROM game_pvp_players q JOIN game_profiles p USING(player_id)
  WHERE q.player_id<>? AND ${searchingSql} AND abs(q.elo-?)<=800
  ORDER BY q.queued_at,q.player_id`).bind(self.player_id,self.player_id,since,arenaUnlockXp,self.elo).all();
 const candidates=[];
 for(const other of results){
  const wait=Math.max(0,(now-Math.max(self.queued_at,other.queued_at))/1000);
  const eloGap=Math.abs(other.elo-self.elo),powerGap=Math.abs(Math.log2(other.strength/self.strength));
  // Widen the search toward similar ratings even if no comparable squad is online.
  if(eloGap>Math.min(800,130+wait*12)||wait<15&&powerGap>.65+wait*.35)continue;
  candidates.push({other,distance:eloGap+85*powerGap+other.clanmate*5000});
 }
 for(const {other} of candidates.sort((a,b)=>a.distance-b.distance)){
  if(await openMatch(db,self,other,asSide(other),now))return;
 }
}
async function commitMove(db,match,state,now){
 closeSeason(db);
 const token=crypto.randomUUID(),done=state.winner!==null;
 const deadline=now+(state.placement&&state.turn===1?practiceTurnMs:turnMs);
 const update=db.prepare('UPDATE game_pvp_matches SET state=?,revision=revision+1,deadline=?,finished=?,write_token=? WHERE id=? AND revision=? AND finished=0')
  .bind(JSON.stringify(state),deadline,Number(done),token,match.id,match.revision);
 const statements=[update];
 if(done&&!state.friendly){
  for(const [seat,id] of [match.player_a,match.player_b].entries()){
   if(!id)continue;
   const win=Number(state.winner===seat);
   statements.push(db.prepare(`UPDATE game_pvp_players SET elo=?,wins=wins+?,losses=losses+?,placements=MIN(?,placements+?)
    WHERE player_id=? AND match_id=? AND EXISTS(SELECT 1 FROM game_pvp_matches WHERE id=? AND write_token=?)`)
    .bind(state.ratings[seat].after,win,1-win,placementCount,Number(state.placementSeats?.[seat]??state.placement),id,match.id,match.id,token));
  }
 }
 const [saved]=await db.batch(statements);
 if(saved.meta.changes){
  for(const wake of observers.get(db)?.get(match.id)||[])wake();
 }
 return Boolean(saved.meta.changes);
}
async function readMatch(db,row,now){
 let match=await one(db,'SELECT * FROM game_pvp_matches WHERE id=? AND ? IN (player_a,player_b,player_c,player_d)',row.match_id,row.player_id);
 if(!match)reject('This match is unavailable.',404);
 if(!match.finished&&now>=match.deadline){
  await settleDeadline(db,match,now);
  match=await one(db,'SELECT * FROM game_pvp_matches WHERE id=?',match.id);
 }
 return match;
}
function settleDeadline(db,match,now){
 const state=JSON.parse(match.state);
 if(state.placement&&state.turn===1)applyMove(state,placementMove(state));
 else duelResult(state,1-state.turn,'Inactivity timeout');
 return commitMove(db,match,state,now);
}
export async function settleInactivePvp(db,now=Date.now()){
 const {results}=await db.prepare(`SELECT * FROM game_pvp_matches WHERE finished=0 AND deadline<=?
  ORDER BY deadline LIMIT 48`).bind(now).all();
 for(const match of results)await settleDeadline(db,match,now);
}
export async function pvpArena(db,record,body,services,watch){
 if(!record)reject('Open the game to start your save.',401);
 const id=record.player_id,now=Date.now(),command=body?.action||'status';
 if(![...lobbyCommands,'status','join','practice','leave','move','forfeit','dismiss','squad'].includes(command))reject('Unknown arena action.');
 const wallet=JSON.parse(record.wallet);
 if(!eligible(wallet)&&!await hasArenaMatch(db,id))requireArena(wallet);
 await db.prepare('INSERT OR IGNORE INTO game_pvp_players(player_id) VALUES(?)').bind(id).run();
 let row=await player(db,id);
 if(!row.match_id&&row.queued_at!==null&&row.seen_at<now-staleMs){
  await db.prepare('UPDATE game_pvp_players SET queued_at=NULL WHERE player_id=? AND match_id IS NULL AND seen_at<?').bind(id,now-staleMs).run();
  row=await player(db,id);
 }
 const lobbyCmd=lobbyCommands.includes(command);
 if(lobbyCmd||(!row.match_id&&row.queued_at===null&&await one(db,'SELECT 1 FROM game_pvp_rooms WHERE player=?',id))){
  if((row.match_id||row.queued_at!==null)&&command!=='rematch'){
   if(!row.match_id)reject('Cancel matchmaking before entering a private room.',409);
  }else{
   const room=await roomAction(db,record,row,body||{action:'status'},services,{deckFor,unlock:arenaUnlockXp,free:freeCombatSql});
   if(room)return {status:'room',stats:stats(row),room};
   row=await player(db,id);
  }
 }
 if(command==='squad'){
  if(row.match_id||row.queued_at!==null)reject('Finish your match or cancel matchmaking to edit your squad.',409);
  const ids=body.ids;
  if(!Array.isArray(ids)||ids.length!==4||ids.some(id=>!Number.isSafeInteger(id)||id<=0)||new Set(ids).size!==ids.length)
   reject('Equip four different cards for PvP.');
  const owned=await ownedCards(db,id,services.inventory);
  if(ids.some(id=>!owned.has(id)))reject('Every selected card must be in your collection.');
  let finishes;
  try{finishes=squadFinishes(owned,ids,body.finishes);}catch(error){reject(error.message);}
  const saved=await db.prepare(`UPDATE game_pvp_players SET squad=?
   WHERE player_id=? AND match_id IS NULL AND queued_at IS NULL`).bind(JSON.stringify({ids,finishes}),id).run();
  if(!saved.meta.changes)reject('Your squad is locked during matchmaking.',409);
  row=await player(db,id);
 }
 const practice=command==='practice';
 if(practice&&row.queued_at!==null)reject('Cancel the live search before starting practice.',409);
 if((command==='join'||practice)&&!row.match_id&&row.queued_at===null){
  if(wallet.battle?.status==='active'||wallet.armyRun)reject('Retreat or finish your active battle first.',409);
  if(practice&&row.placements>=placementCount)reject('Practice placements are already complete.',409);
  const deck=await deckFor(db,record,row,services);
  if(deck.length!==4)reject('Equip four different cards for PvP.',409);
  const account=await one(db,"SELECT username FROM game_discord_profiles WHERE 'discord:'||discord_id=?",record.owner);
  const alias=account?.username||(await one(db,'SELECT alias FROM game_scores WHERE player_id=?',id))?.alias||'Player '+id.slice(-4);
  const queued=await db.prepare(`UPDATE game_pvp_players SET deck=?,strength=?,alias=?,seen_at=?,queued_at=?
   WHERE player_id=? AND match_id IS NULL AND queued_at IS NULL AND squad IS ?
   AND EXISTS(SELECT 1 FROM game_profiles p WHERE p.player_id=game_pvp_players.player_id AND ${freeCombatSql})`)
   .bind(JSON.stringify(deck),squadStrength(deck),alias,now,practice?null:now,id,row.squad).run();
  if(!queued.meta.changes)reject('Your arena setup changed. Try joining again.',409);
  row=await player(db,id);
  if(practice&&!row.match_id){
   const rival=await practiceRival(JSON.parse(row.deck),services.getPool,row.placements);
   const opened=await openMatch(db,row,null,{...rival,elo:row.elo+15+row.placements*15},now);
   if(!opened&&(await player(db,id)).match_id===null)reject('Your arena setup changed. Try starting a match again.',409);
  }
 }
 if(command==='leave')await db.prepare('UPDATE game_pvp_players SET queued_at=NULL WHERE player_id=? AND match_id IS NULL').bind(id).run();
 row=await player(db,id);
 if(row.queued_at!==null&&!row.match_id){
  const queuedDeck=JSON.parse(row.deck||'[]');
  if(queuedDeck.length===4&&queuedDeck[0]?.statsVersion===duelStatsVersion){
   await db.prepare('UPDATE game_pvp_players SET seen_at=? WHERE player_id=? AND match_id IS NULL AND queued_at=?').bind(now,id,row.queued_at).run();
  }else{
   // Rebuild a pre-update search before its cards can enter a new match.
   const deck=await deckFor(db,record,row,services);
   if(deck.length!==4){
    await db.prepare('UPDATE game_pvp_players SET queued_at=NULL WHERE player_id=? AND match_id IS NULL AND queued_at=?').bind(id,row.queued_at).run();
   }else await db.prepare(`UPDATE game_pvp_players SET deck=?,strength=?,seen_at=?
    WHERE player_id=? AND match_id IS NULL AND queued_at=? AND deck IS ?`)
    .bind(JSON.stringify(deck),squadStrength(deck),now,id,row.queued_at,row.deck).run();
  }
  row=await player(db,id);
  if(row.queued_at!==null&&!row.match_id){
   await findOpponent(db,row,now);row=await player(db,id);
  }
 }
 if(row.match_id){
  let match=await readMatch(db,row,now);
  if(command==='status'&&!match.finished&&watch?.match===match.id&&watch.after===match.revision){
   await watchTurn(db,match,watch.signal);
   if(!watch.signal?.aborted){
    const current=await player(db,id);
    if(current?.match_id!==match.id)return pvpArena(db,record,null,services);
    match=await readMatch(db,current,Date.now());
   }
  }
  let state=JSON.parse(match.state);
  const seat=match.player_a===id||match.player_c===id?0:1;
  const pilot=Number(match.player_c===id||match.player_d===id);
  if(['move','forfeit','dismiss'].includes(command)){
   if(body.match!==match.id)reject('Your arena match has changed.',409);
   if(command==='dismiss'){
    if(!match.finished)reject('Finish the match first.',409);
    await db.batch([
     db.prepare('UPDATE game_pvp_players SET match_id=NULL WHERE player_id=? AND match_id=?').bind(id,match.id),
     db.prepare(`DELETE FROM game_pvp_matches WHERE id=? AND finished=1 AND NOT EXISTS(
      SELECT 1 FROM game_pvp_players WHERE match_id=?)`).bind(match.id,match.id)
    ]);
    row=await player(db,id);
    return {status:'idle',stats:stats(row),deck:await deckFor(db,record,row,services),searching:await countSearching(db,Date.now())};
   }
   if(match.finished||body.revision!==match.revision)reject('The match has advanced. Refreshing your turn.',409);
   if(command==='forfeit')duelResult(state,1-seat,'Concession');
   else{
    if(state.team&&pilot!==state.sides[seat].cursor%2)reject('Your teammate controls this card.',409);
    if(seat!==state.turn)reject('Wait for your turn.',409);
    if(!legalMove(state,body.move))reject('Choose an available move and target.');
    applyMove(state,body.move);
   }
   if(!await commitMove(db,match,state,now))reject('The match has advanced. Refreshing your turn.',409);
   match=await readMatch(db,row,now);state=JSON.parse(match.state);
  }
  return {status:match.finished?'finished':'battle',stats:stats(await player(db,id)),match:{id:match.id,seat,pilot,revision:match.revision,deadline:match.deadline,now:Date.now(),...state}};
 }
 if(['move','forfeit'].includes(command))reject('There is no active match.',409);
 if(row.queued_at!==null)return {status:'queued',stats:stats(row),since:row.queued_at,deck:JSON.parse(row.deck),searching:await countSearching(db,Date.now())};
 return {status:'idle',stats:stats(row),deck:await deckFor(db,record,row,services),searching:await countSearching(db,Date.now())};
}
