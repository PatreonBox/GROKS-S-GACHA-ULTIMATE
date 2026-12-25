import {one,reject} from './game-http.mjs';
import {unbannedSql} from './ban-status.mjs';
import {duelStatsVersion,newDuel,turnMs} from '../web/pvp-rules.js';

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const freshCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),byte=>alphabet[byte%alphabet.length]).join('');
const expires=90000;
export const lobbyCommands=['room-create','room-enter','room-leave','room-ready','rematch'];

export async function roomAction(db,record,row,body,services,policy){
 const id=row.player_id,cmd=body.action,now=Date.now(),{deckFor,unlock,free}=policy;
 const code=String(body.code??'').toUpperCase().trim();
 const ready=cmd==='room-ready'&&body.ready===true;
 const cards=ready?await deckFor(db,record,row,services):null;
 if(ready&&cards.length!==4)reject('Equip four different cards first.',409);
 const entering=['room-create','room-enter','rematch'].includes(cmd);
 const alias=entering?((await one(db,"SELECT username FROM game_discord_profiles WHERE 'discord:'||discord_id=?",record.owner))?.username||
  (await one(db,'SELECT alias FROM game_scores WHERE player_id=?',id))?.alias||'Player '+id.slice(-4)):null;
 // No async work inside the write lock. Validate all seats again on the last ready press.
 return db.immediate(sql=>{
  const get=(q,...v)=>sql.prepare(q).get(...v),run=(q,...v)=>sql.prepare(q).run(...v);
  run('DELETE FROM game_pvp_rooms WHERE seen<?',now-expires);
  let own=get('SELECT * FROM game_pvp_rooms WHERE player=?',id);
  if(cmd==='room-leave'){
   run('DELETE FROM game_pvp_rooms WHERE player=? AND code=?',id,code);
   return null;
  }
  if(cmd==='rematch'){
   const m=get('SELECT * FROM game_pvp_matches WHERE id=? AND finished=1 AND id=(SELECT match_id FROM game_pvp_players WHERE player_id=?)',body.match,id);
   if(!m||!JSON.parse(m.state).privateRoom)reject('This room has closed.',409);
   const seat=[m.player_a,m.player_b,m.player_c,m.player_d].indexOf(id);
   if(seat<0)reject('This is not your match.',403);
   own={code:get('SELECT code FROM game_pvp_rooms WHERE origin=?',m.id)?.code||freshCode(),size:m.player_c?4:2,seat,origin:m.id};
   run('UPDATE game_pvp_players SET match_id=NULL WHERE player_id=? AND match_id=?',id,m.id);
   run('DELETE FROM game_pvp_matches WHERE id=? AND NOT EXISTS(SELECT 1 FROM game_pvp_players WHERE match_id=?)',m.id,m.id);
  }else if(entering){
   if(own)reject('Leave your current room first.',409);
   if(cmd==='room-create'){
    do{own={size:body.size===4?4:2,seat:0,code:freshCode()}}while(get('SELECT 1 FROM game_pvp_rooms WHERE code=?',own.code));
   }else{
    const slots=sql.prepare('SELECT seat,size,origin FROM game_pvp_rooms WHERE code=?').all(code);
    if(!slots.length||slots[0].origin)reject('Room unavailable. Check your code.',404);
    const size=slots[0].size;
    const seat=(body.team===0?[0,2]:body.team===1?[1,3]:[0,1,2,3]).find(n=>n<size&&!slots.some(s=>s.seat===n));
    if(seat===undefined)reject('No open seat on that team.',409);
    own={size,seat,code};
   }
  }else if(!own||cmd==='room-ready'&&code!==own.code){
   if(cmd==='room-ready')reject('The room has expired.',409);
   return null;
  }
  if(entering){
   if(!get(`SELECT 1 FROM game_pvp_players q JOIN game_profiles p USING(player_id)
    WHERE q.player_id=? AND q.match_id IS NULL AND q.queued_at IS NULL AND ${free}`,id))reject('Finish your current battle or search first.',409);
   run('INSERT INTO game_pvp_rooms(player,code,size,seat,alias,seen,origin) VALUES(?,?,?,?,?,?,?)',id,own.code,own.size,own.seat,alias,now,own.origin??null);
  }
  if(cmd==='room-ready'){
   run('UPDATE game_pvp_rooms SET ready=?,deck=?,revision=?,saved_squad=? WHERE player=?',Number(ready),JSON.stringify(cards),record.revision,row.squad,id);
  }
  if(now-own.seen>=12000)run('UPDATE game_pvp_rooms SET seen=? WHERE player=?',now,id);
  const members=sql.prepare(`SELECT r.*,q.elo, (q.squad IS r.saved_squad AND p.revision=r.revision
    AND q.match_id IS NULL AND q.queued_at IS NULL AND ${unbannedSql('p')} AND ${free}
    AND COALESCE(json_extract(p.wallet,'$.playerXp'),0)>=?) AS valid
    FROM game_pvp_rooms r JOIN game_pvp_players q ON q.player_id=r.player JOIN game_profiles p ON p.player_id=r.player
    WHERE r.code=? ORDER BY r.seat`).all(unlock,own.code);
  for(const m of members)if(m.ready&&(!m.valid||JSON.parse(m.deck)?.[0]?.statsVersion!==duelStatsVersion)){
   m.ready=0;
   run('UPDATE game_pvp_rooms SET ready=0,deck=NULL WHERE player=?',m.player);
  }
  if(ready&&!members.find(m=>m.player===id)?.ready)reject('Your save changed or combat is active. Finish combat and try again.',409);
  if(members.length<own.size||!members.every(m=>m.ready)){
   return {code:own.code,size:own.size,seat:own.seat,rematch:!!own.origin,
    members:members.map(({alias,seat,ready})=>({alias,seat,ready:!!ready}))};
  }
  const team=own.size===4;
  const sides=[0,1].map(i=>{
   const players=members.filter(m=>m.seat%2===i);
   const pilots=players.map(m=>m.alias),decks=players.map(m=>JSON.parse(m.deck));
   const cards=team?[decks[0][0],decks[1][0],decks[0][1],decks[1][1]]:decks[0];
   return {alias:pilots.join(' + '),pilots,cards,elo:players[0].elo};
  });
  const first=crypto.getRandomValues(new Uint8Array(1))[0]%2,match=crypto.randomUUID();
  const state={...newDuel(sides,first),friendly:true,privateRoom:true,team,tiebreak:1-first};
  run('INSERT INTO game_pvp_matches(id,player_a,player_b,player_c,player_d,state,deadline) VALUES(?,?,?,?,?,?,?)',
   match,members[0].player,members[1].player,members[2]?.player??null,members[3]?.player??null,JSON.stringify(state),now+turnMs);
  for(const m of members)run('UPDATE game_pvp_players SET match_id=? WHERE player_id=?',match,m.player);
  return null;
 });
}
