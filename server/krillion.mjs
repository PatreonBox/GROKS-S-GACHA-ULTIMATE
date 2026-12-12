import {questionBank,describe,matchAnswer,scoreAnswer,median} from './krillion-data.mjs';
import {awardMatch,lockWagers,stakeFor,stakeView,stakeChoices,checkWager,playsLeft,balanced,playerRow} from './krillion-cards.mjs';
import {equippedCube} from '../web/cube-catalog.js';
import {playerProgress} from '../web/player-progression.js';
import {featureLevel} from '../web/level-access.js';
import {arcadeKeysLeft} from '../web/arcade-keys.js';
import {reject} from './game-http.mjs';

const lobbyMs=600_000,questionMs=25_000,revealMs=9_000,duelMs=15_000;
const signals=new Map();
const rowFor=(sql,id)=>sql.prepare('SELECT r.* FROM krillion_rooms r JOIN krillion_seats s ON s.code=r.code WHERE s.player_id=?').get(id);
const randomInt=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const makeCode=()=>Array.from({length:7},()=> 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[randomInt(31)]).join('');
function promptCount(n=5){
 if(!Number.isInteger(n)||n<1||n>30)reject('Choose between 1 and 30 prompts.');
 return n;
}
function deck(bank,rounds){
 const pool=[...bank.values()],cycle=['Easy','Normal','Easy','Normal','Hard'];
 return Array.from({length:promptCount(rounds)},(_,i)=>{
  const level=cycle[i%cycle.length];
  const choices=pool.filter(q=>q.level===level),q=choices[randomInt(choices.length)];
  pool.splice(pool.indexOf(q),1);return q.id;
 });
}
function wake(code){for(const fn of signals.get(code)||[])fn()}
function wait(code,ms,signal){
 if(signal?.aborted||ms<=0)return;
 return new Promise(resolve=>{
  const pending=signals.get(code)||new Set();
  const timer=setTimeout(finish,ms);
  function finish(){
   clearTimeout(timer);signal?.removeEventListener('abort',finish);
   pending.delete(finish);if(!pending.size)signals.delete(code);resolve();
  }
  pending.add(finish);signals.set(code,pending);
  signal?.addEventListener('abort',finish,{once:true});
 });
}
function persist(sql,room){
 room.revision++;
 sql.prepare(`INSERT INTO krillion_rooms(code,phase,deadline,revision,game) VALUES(?,?,?,?,?)
  ON CONFLICT(code) DO UPDATE SET phase=excluded.phase,deadline=excluded.deadline,revision=excluded.revision,game=excluded.game`)
  .run(room.code,room.phase,room.deadline,room.revision,JSON.stringify(room));
 wake(room.code);
}
function player(sql,id){
 const r=playerRow(sql,id),w=JSON.parse(r.wallet);
 if(playerProgress(w.playerXp).level<featureLevel('arcade'))reject('Reach Level '+featureLevel('arcade')+' to play Mini Games.',403);
 const profile=sql.prepare(`SELECT display_name,username FROM game_discord_profiles WHERE discord_id=?`).get(r.owner.slice(8));
 return {id,name:profile?.display_name||profile?.username||'Player '+id.slice(0,4),cube:equippedCube(w),ready:false,ft:0,away:false,leaves:0};
}
function resetReady(room){
 room.terms++;
 for(const p of room.players)p.ready=false;
}
function ask(room,now){
 room.phase='question';room.deadline=now+questionMs;room.turn=crypto.randomUUID();
 room.answers={};room.next=[];
}
function begin(sql,room,bank,now){
 if(room.wager)lockWagers(sql,room.players,now);
 room.prompts=deck(bank,room.rounds);room.index=0;room.history=[];ask(room,now);
}
const ranked=group=>group.map(p=>p.ft);
function end(sql,r,winner,reason,now){
 sql.prepare('UPDATE krillion_seats SET locked_level=NULL WHERE code=?').run(r.code);
 if(winner&&!awardMatch(sql,r,winner,now)){winner=null;reason='A player is unavailable. Wagers released.'}
 r.phase='finished';r.winner=winner;r.reason=reason;r.deadline=now+1800000;r.turn=null;r.answers={};
}
function faceOff(room,ids,now){
 room.duel=(room.duel||0)+1;
 room.phase='duel';room.contenders=ids;room.deadline=now+duelMs;
 room.answers={};room.turn=crypto.randomUUID();
}
function tieResult(sql,r,now){
 const submitted=r.contenders.filter(id=>r.answers[id]);
 const signs=new Set(submitted.map(id=>r.answers[id]));
 let remaining=submitted;
 if(signs.size===2){
  const beats={rock:'scissors',paper:'rock',scissors:'paper'};
  remaining=submitted.filter(id=>signs.has(beats[r.answers[id]]));
 }
 r.lastDuel={choices:r.answers,number:r.duel};
 if(remaining.length===1)return end(sql,r,remaining[0],'Tiebreak winner',now);
 if(!remaining.length||r.duel>=4)return end(sql,r,null,'Unresolved tie. No cards changed hands.',now);
 faceOff(r,remaining,now);
}

function reveal(sql,r,bank,now){
 const q=bank.get(r.prompts[r.index]);
 // Freeze the same scoring distribution for all contestants in this round.
 const prior=sql.prepare('SELECT answer,distance FROM krillion_answers WHERE prompt=?').all(q.id);
 const hist=new Map();
 for(const {answer} of prior)if(answer)hist.set(answer,(hist.get(answer)||0)+1);
 const valid=prior.reduce((n,p)=>n+Number(!!p.answer),0);
 const sampled=new Map(hist);
 const scores=r.players.map(p=>{
  const input=r.answers[p.id],scored=scoreAnswer(q,input,hist,valid);
  p.ft+=scored.distance;
  if(input!==undefined){
   const row=sql.prepare('INSERT OR IGNORE INTO krillion_answers(prompt,player_id,answer,distance) VALUES(?,?,?,?)')
    .run(q.id,p.id,scored.key||'',scored.distance);
   if(row.changes){
    prior.push({answer:scored.key||'',distance:scored.distance});
    if(scored.key)sampled.set(scored.key,(sampled.get(scored.key)||0)+1);
   }
  }
  return {id:p.id,...scored,name:input===undefined?'Time up':scored.name};
 });
 const samples=prior.length;
 const share=n=>samples?Math.round(10000*n/samples)/100:0;
 for(const item of scores){
  item.percentage=item.key?share(sampled.get(item.key)||0):null;
  delete item.key;
 }
 const breakdown=[...sampled.entries()].map(([key,n])=>({name:q.names.get(key)||key,count:n,percentage:share(n)})).sort((a,b)=>b.count-a.count);
 const misses=prior.filter(p=>!p.answer).length;
 if(misses)breakdown.push({name:'Miss',count:misses,percentage:share(misses)});
 r.history.push({prompt:describe(q),scores,median:median(prior.map(p=>p.distance)),samples,breakdown:breakdown.slice(0,12),
  other:breakdown.slice(12).reduce((n,v)=>n+v.count,0)});
 r.answers={};r.phase='reveal';r.next=[];r.deadline=now+revealMs;r.turn=crypto.randomUUID();
}
function advance(sql,r,bank,now){
 if(r.phase==='lobby'||r.phase==='finished'){
  sql.prepare('DELETE FROM krillion_rooms WHERE code=?').run(r.code);wake(r.code);return null;
 }
 if(r.phase==='duel')tieResult(sql,r,now);
 else if(r.phase==='question')reveal(sql,r,bank,now);
 else if(r.index+1<r.prompts.length){r.index++;ask(r,now)}
 else{
  const best=Math.max(...ranked(r.players));
  const tied=r.players.filter(p=>p.ft===best);
  if(!best)end(sql,r,null,'No valid jumps. All cards kept.',now);
  else if(tied.length===1)end(sql,r,tied[0].id,r.solo?'Run complete':'Longest distance',now);
  else faceOff(r,tied.map(p=>p.id),now);
 }
 persist(sql,r);return r;
}

function packet(sql,r,id,bank,now){
 const base={now,remaining:playsLeft(sql,id,now),keys:arcadeKeysLeft(JSON.parse(playerRow(sql,id).wallet),'krillion',now),you:id};
 if(!r)return {...base,room:null};
 const {code,phase,deadline,revision,solo,wager,host,terms,index,turn,history,contenders,duel,lastDuel,winner,reason,keys}=r;
 const players=r.players.map(p=>({
  id:p.id,name:p.name,cube:p.cube,ready:p.ready,ft:p.ft,stake:stakeView(sql,p.stake,id),
  answered:Object.hasOwn(r.answers||{},p.id),next:r.next?.includes(p.id),
  ...(wager?{leaves:p.leaves,away:p.away}:{})
 }));
 const question=phase==='question'?describe(bank.get(r.prompts[index])):undefined;
 return {...base,room:{code,phase,deadline,revision,solo,wager,host,terms,players,turn,question,index,rounds:r.prompts?.length??r.rounds??5,
  balanced:!wager||balanced(r.players),
  // Only the reveal and final recap need answer distributions.
  history:phase==='finished'?history:history?.map((h,i)=>i===history.length-1&&phase==='reveal'?h:{prompt:h.prompt}),
  contenders,duel,lastDuel,winner,reason,keys}};
}
function operate(sql,r,id,cmd,bank,now){
 const action=cmd.action;
 if(!r){
  if(!['host','solo','join'].includes(action))reject('This room closed. Open GDKrillion again.',409);
  const p=player(sql,id);
  if(action==='join'){
   const code=String(cmd.code||'').trim().toUpperCase();
   const row=sql.prepare("SELECT game FROM krillion_rooms WHERE code=? AND phase='lobby' AND deadline>?").get(code,now);
   if(!row)reject('No open room with that code.',404);
   r=JSON.parse(row.game);
   if(r.players.length>=4)reject('That room already has four players.');
   if(r.wager)checkWager(sql,id,now);
   r.players.push(p);resetReady(r);
  }else{
   const solo=action==='solo',wager=!solo&&cmd.wager===true;
   if(wager)checkWager(sql,id,now);
   let code=makeCode();
   while(sql.prepare('SELECT code FROM krillion_rooms WHERE code=?').get(code))code=makeCode();
   r={code,solo,wager,host:id,rounds:solo?5:promptCount(cmd.rounds),terms:1,revision:0,phase:'lobby',players:[p]};
   if(solo)begin(sql,r,bank,now);
  }
  if(r.phase==='lobby')r.deadline=now+lobbyMs;
  persist(sql,r);sql.prepare('INSERT INTO krillion_seats(player_id,code) VALUES(?,?)').run(id,r.code);
  return r;
 }
 if(r.code!==cmd.code)reject('Resume or leave your current room first.',409);
 const p=r.players.find(x=>x.id===id),lobby=r.phase==='lobby';
 if(action==='leave'){
  if(!lobby&&!r.solo&&r.phase!=='finished')reject('Multiplayer matches continue until the final round. Rejoin at any time.');
  sql.prepare('DELETE FROM krillion_seats WHERE player_id=?').run(id);
  if(r.phase==='finished')return null;
  r.players=r.players.filter(other=>other!==p);
  if(!r.players.length){sql.prepare('DELETE FROM krillion_rooms WHERE code=?').run(r.code);wake(r.code);return null}
  if(r.host===id)r.host=r.players[0].id;
  resetReady(r);persist(sql,r);return null;
 }
 if(r.phase==='finished')return r;
 if(lobby){
  if(cmd.terms!==r.terms)reject('The room changed. Review the new lineup.',409);
  if(action==='rounds'&&r.host===id){
   const rounds=promptCount(cmd.rounds);
   if(rounds!==(r.rounds??5)){r.rounds=rounds;resetReady(r)}
  }else if(action==='stake'&&r.wager){
   p.stake=stakeFor(sql,id,cmd.card||{},now);resetReady(r);
  }else if(action==='ready'&&typeof cmd.ready==='boolean'){
   if(cmd.ready&&r.wager&&!balanced(r.players))reject('Review all wagers before confirming.');
   p.ready=cmd.ready;
  }else if(action==='start'&&r.host===id){
   if(r.players.length<2||!r.players.every(x=>x.ready))reject('Everyone must confirm before you start.');
   begin(sql,r,bank,now);
  }else reject('That lobby action is unavailable.');
 }else if(action==='focus'&&r.wager&&typeof cmd.away==='boolean'){
  if(p.away===cmd.away)return r;
  p.away=cmd.away;
  if(p.away)p.leaves++;
 }else if(action==='void'&&r.wager){
  if(!r.players.some(other=>other!==p&&other.leaves>=4))reject('No opponent has left the tab four times.');
  end(sql,r,null,'Wager ended after repeated focus changes. All cards kept.',now);
 }else{
  if(cmd.turn!==r.turn)reject('That round has already ended.',409);
  if(action==='next'&&r.phase==='reveal'){
   if(!r.next.includes(id))r.next.push(id);
   if(r.players.every(x=>r.next.includes(x.id)))return advance(sql,r,bank,now);
  }else if(action==='answer'&&['question','duel'].includes(r.phase)){
   if(Object.hasOwn(r.answers,id))reject('Answer already locked.',409);
   if(r.phase==='duel'){
    if(!r.contenders.includes(id)||!['rock','paper','scissors'].includes(cmd.answer))reject('Choose a valid move.');
    r.answers[id]=cmd.answer;
   }else{
    if(typeof cmd.answer!=='string'||cmd.answer.length>64)reject('Enter a single answer of up to 64 characters.');
    r.answers[id]=matchAnswer(bank.get(r.prompts[r.index]),cmd.answer);
   }
   if((r.phase==='duel'?r.contenders:r.players.map(p=>p.id)).every(key=>Object.hasOwn(r.answers,key)))return advance(sql,r,bank,now);
  }else reject('That match action is unavailable.');
 }
 persist(sql,r);return r;
}

export function transition(sql,id,cmd,bank,now=Date.now()){
 const row=rowFor(sql,id);
 let r=row?JSON.parse(row.game):null;
 if(r&&r.deadline<=now)r=advance(sql,r,bank,now);
 else if(cmd)r=operate(sql,r,id,cmd,bank,now);
 return packet(sql,r,id,bank,now);
}

export async function krillionRequest(db,record,request,url,body,readJson){
 if(!db.immediate)reject('GDKrillion requires the game server.',503);
 if(!body&&url.searchParams.get('cards')==='1')return stakeChoices(db,record,url);
 const id=record.player_id,bank=await questionBank(readJson);
 let waited=0;
 if(!body&&url.searchParams.has('after')){
  const row=await db.prepare('SELECT r.code,r.revision,r.deadline,r.phase FROM krillion_rooms r JOIN krillion_seats s ON r.code=s.code WHERE s.player_id=?').bind(id).all();
  const current=row.results[0],start=Date.now();
  if(current&&current.phase!=='finished'&&current.revision===Number(url.searchParams.get('after'))&&current.code===url.searchParams.get('code')){
   await wait(current.code,Math.min(9000,current.deadline-start),request.signal);
   waited=Date.now()-start;
  }
 }
 return {...db.immediate(sql=>transition(sql,id,body,bank)),waited};
}
export async function sweepRooms(db,readJson){
 const now=Date.now();
 const {results}=await db.prepare('SELECT code FROM krillion_rooms WHERE deadline<=? ORDER BY deadline LIMIT 30').bind(now).all();
 if(!results.length)return;
 const bank=await questionBank(readJson);
 for(const {code} of results){
  try{
   db.immediate(sql=>{
    const row=sql.prepare('SELECT game FROM krillion_rooms WHERE code=? AND deadline<=?').get(code,Date.now());
    if(row)advance(sql,JSON.parse(row.game),bank,Date.now());
   });
  }catch(error){console.error('GDKrillion room transition failed',error.message)}
 }
}
