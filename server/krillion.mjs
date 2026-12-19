import {equippedLook} from '../web/profile-cosmetics.js';
import {raceView,raceGuess,wordSettings,resolveWordRound,startWordRound} from './geometry-words.mjs';
import {rivalCube,startOrbs,addRivals,orbMove,orbTimeout,offlineOrb,orbView} from './orb-match.mjs';
import {comparison,directory,permitted,mayWatch,recordScore,standings} from './fun-scores.mjs';
import {rivalId} from './guess-rival.mjs';
import {startGuess,guessView,guessMove,configureGuess,voteTier,guessTimeout,live} from './level-guess.mjs';
import {questionBank,suggestAnswer,describe,matchAnswer,scoreAnswer,median} from './krillion-data.mjs';
import {awardMatch,lockWagers,stakeFor,stakeView,stakeChoices,checkWager,playsLeft,balanced,playerRow} from './krillion-cards.mjs';
import {equippedCube} from '../web/cube-catalog.js';
import {playerProgress} from '../web/player-progression.js';
import {featureLevel} from '../web/level-access.js';
import {arcadeKeysLeft} from '../web/arcade-keys.js';
import {reject,isUuid} from './game-http.mjs';

const lobbyMs=600_000,questionMs=25_000,revealMs=9_000,duelMs=15_000;
const signals=new Map();
const rowFor=(sql,id)=>sql.prepare('SELECT r.* FROM krillion_rooms r JOIN krillion_seats s ON s.code=r.code WHERE s.player_id=?').get(id);
const randomInt=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
const makeCode=()=>Array.from({length:7},()=> 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[randomInt(31)]).join('');
function promptCount(n=5){
 if(!Number.isInteger(n)||n<1||n>30)reject('Choose between 1 and 30 prompts.');
 return n;
}
function deck(sql,room,bank){
 const ids=room.players.map(p=>p.id);
 const seen=sql.prepare(`SELECT prompt,MAX(shown_at) AS latest FROM krillion_seen_prompts
  WHERE player_id IN (${ids.map(()=>'?').join(',')}) GROUP BY prompt`).all(...ids);
 const history=new Map(seen.map(r=>[r.prompt,r.latest]));
 const pool=[...bank.values()],cycle=['Easy','Normal','Easy','Normal','Hard'];
 return Array.from({length:promptCount(room.rounds)},(_,i)=>{
  const oldest=Math.min(...pool.map(q=>history.get(q.id)??0));
  const fresh=pool.filter(q=>(history.get(q.id)??0)===oldest);
  const preferred=fresh.filter(q=>q.level===cycle[i%cycle.length]);
  const choices=preferred.length?preferred:fresh;
  const q=choices[randomInt(choices.length)];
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
function requireGameLevel(wallet,kind){
 const puzzle=kind==='words',required=featureLevel(puzzle?'puzzle':'fun');
 if(playerProgress(wallet.playerXp).level<required)reject('Reach Level '+required+' to play '+(puzzle?'Puzzle':'Fun')+' Mini Games.',403);
}
function player(sql,id,kind){
 const r=playerRow(sql,id),w=JSON.parse(r.wallet);
 requireGameLevel(w,kind);
 const profile=sql.prepare(`SELECT display_name,username FROM game_discord_profiles WHERE discord_id=?`).get(r.owner.slice(8));
 return {id,look:equippedLook(w),level:playerProgress(w.playerXp).level,style:0,name:profile?.display_name||profile?.username||'Player '+id.slice(0,4),cube:equippedCube(w),ready:false,ft:0,away:false,leaves:0};
}
function resetReady(room){
 room.terms++;
 for(const p of room.players)p.ready=false;
}
function ask(sql,room,now){
 const remember=sql.prepare(`INSERT INTO krillion_seen_prompts VALUES(?,?,?)
  ON CONFLICT(player_id,prompt) DO UPDATE SET shown_at=MAX(shown_at,excluded.shown_at)`);
 for(const p of live(room))remember.run(p.id,room.prompts[room.index],now);
 room.phase='question';room.deadline=now+questionMs;room.turn=crypto.randomUUID();
 room.answers={};room.next=[];
}
function begin(sql,room,bank,now){
 if(room.friendsOnly&&room.players.some(p=>!permitted(sql,room,p.id)))reject('Only friends of the host can start this match.',403);
 if(room.kind==='words')return startWordRound(sql,room,now);
 if(room.kind==='guess')return startGuess(room,now);
 if(room.wager)lockWagers(sql,room.players,now);
 if(room.wager)sql.prepare('UPDATE krillion_seats SET seen_at=? WHERE code=?').run(now,room.code);
 if(room.kind==='orb'){
  startOrbs(room,now);
  if(!room.solo){
   room.draw={id:room.players[room.core.seat].id,role:'First turn',at:now,until:now+3700};
   room.core.readyAt+=3700;room.deadline+=3700;
  }
  return;
 }
 room.prompts=deck(sql,room,bank);room.index=0;room.history=[];ask(sql,room,now);
}
const ranked=group=>group.map(p=>p.ft);
function end(sql,r,winner,reason,now){
 sql.prepare('UPDATE krillion_seats SET locked_level=NULL WHERE code=?').run(r.code);
 const abandoned=r.players.filter(p=>p.out);
 if(r.kind!=='words'&&(winner||r.wager&&abandoned.length)&&!awardMatch(sql,r,winner,now)){
  winner=null;reason=r.wager?'A player is unavailable. Wagers released.':'A player is unavailable.';
 }
 for(const p of abandoned)sql.prepare('DELETE FROM krillion_seats WHERE code=? AND player_id=?').run(r.code,p.id);
 if(r.kind!=='words'&&r.kind!=='guess'&&r.kind!=='orb'&&r.history?.length===r.prompts?.length&&reason!=='Wager ended after repeated focus changes.'){
  for(const p of live(r))recordScore(sql,p.id,p.ft,0,now);
  r.finishedAt=now;
 }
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
 if(!remaining.length||r.duel>=4)return end(sql,r,null,'Unresolved tie.',now);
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
  const input=p.out?undefined:r.answers[p.id],scored=scoreAnswer(q,input,hist,valid);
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
 if(r.kind==='words'){
  if(r.phase==='race')guessResult(sql,r,resolveWordRound(sql,r,now),now);
  else startWordRound(sql,r,now);
 }else if(r.kind==='guess')guessResult(sql,r,guessTimeout(r,now),now);
 else if(r.kind==='orb')guessResult(sql,r,orbTimeout(r,now),now);
 else if(r.phase==='duel')tieResult(sql,r,now);
 else if(r.phase==='question')reveal(sql,r,bank,now);
 else if(r.index+1<r.prompts.length){r.index++;ask(sql,r,now)}
 else{
  const best=Math.max(...ranked(live(r)));
  const tied=live(r).filter(p=>p.ft===best);
  if(!best)end(sql,r,null,'No valid jumps.',now);
  else if(tied.length===1)end(sql,r,tied[0].id,r.solo?'Run complete':'Longest distance',now);
  else faceOff(r,tied.map(p=>p.id),now);
 }
 persist(sql,r);return r;
}

function packet(sql,r,id,bank,now,spectator=false,knownBoard,kind,after){
 const base={now,remaining:playsLeft(sql,id,now),keys:arcadeKeysLeft(JSON.parse(playerRow(sql,id).wallet),(r?.kind??kind)==='words'?'wordle':(r?.kind??kind)||'krillion',now),you:id,spectator};
 if(!r)return {...base,room:null};
 // A timed-out long poll needs only fresh clocks and limits. Check the
 // actual room and seat first, even on a poll that supplied a revision.
 if(after&&after.code===r.code&&after.revision===r.revision&&r.phase!=='finished')
  return {...base,unchanged:true,deadline:r.deadline};
 const {code,phase,deadline,revision,solo,wager,host,terms,index,turn,history,contenders,duel,lastDuel,winner,reason,keys}=r;
 const players=r.players.map(p=>({
  id:p.id,name:p.name,level:p.level,look:p.look,style:p.style,bot:!!p.bot,hp:p.hp,bound:p.bound,cube:p.cube,ready:p.ready,ft:p.ft,out:!!p.out,stake:spectator?null:stakeView(sql,p.stake,id),
  answered:Object.hasOwn(r.answers||{},p.id),next:r.next?.includes(p.id),
  ...(wager?{leaves:p.leaves,away:p.away}:{})
 }));
 const question=phase==='question'?describe(bank.get(r.prompts[index])):undefined;
 return {...base,room:{draw:r.draw,quick:!!r.quick,kind:r.kind||'krillion',maxPlayers:r.maxPlayers,minutes:r.minutes,race:raceView(r,spectator?null:id),orb:r.kind==='orb'?orbView(r,id,spectator):undefined,guess:r.kind==='guess'?guessView(r,id,knownBoard):undefined,code,phase,deadline,revision,solo,wager,host,terms,players,turn,question,index,rounds:r.prompts?.length??r.rounds??5,
  listed:!!r.listed,allowWatch:mayWatch(r),friendsOnly:!!r.friendsOnly,ai:r.ai,
  bans:r.host===id&&phase==='lobby'?r.bans:undefined,
  comparison:!spectator&&r.finishedAt?comparison(sql,id,r.players.find(p=>p.id===id)?.ft||0,r.finishedAt):undefined,
  balanced:!wager||balanced(r.players),
  // Only the reveal and final recap need answer distributions.
  history:phase==='finished'?history:history?.map((h,i)=>i===history.length-1&&phase==='reveal'?h:{prompt:h.prompt}),
  contenders,duel,lastDuel,winner,reason,keys}};
}
function guessResult(sql,r,result,now){
 if(result)end(sql,r,result.winner||null,result.reason,now);
}
function forfeit(sql,r,p,now){
 p.out=true;p.away=false;
 if(r.wager)sql.prepare('UPDATE krillion_seats SET seen_at=0 WHERE code=? AND player_id=?').run(r.code,p.id);
 else sql.prepare('DELETE FROM krillion_seats WHERE code=? AND player_id=?').run(r.code,p.id);
 const active=live(r);
 if(r.kind==='guess')end(sql,r,null,'A teammate left the match.',now);
 else if(r.kind==='orb')guessResult(sql,r,offlineOrb(r,p,now),now);
 else if(active.length===1)end(sql,r,active[0].id,'Last player standing',now);
 else if(r.phase==='race'&&active.every(x=>x.rows.length===7))guessResult(sql,r,resolveWordRound(sql,r,now),now);
 else if(r.phase==='duel'){
  r.contenders=r.contenders.filter(id=>id!==p.id);delete r.answers[p.id];
  if(r.contenders.length===1)end(sql,r,r.contenders[0],'Tiebreak forfeit',now);
 }
 persist(sql,r);
}
function operate(sql,r,id,cmd,bank,now){
 const action=cmd.action;
 if(!r){
  if(!['host','solo','join','quick'].includes(action))reject('This room closed. Open the game again.',409);
  const p=player(sql,id,cmd.kind);
  if(Number.isInteger(cmd.style)&&cmd.style>=0&&cmd.style<5)p.style=cmd.style;
  if(action==='quick'){
   // This runs inside the same immediate transaction as a seat insert. Only
   // unlisted, fresh, opt-in queues are eligible. A code never joins a queue.
   const kind=['orb','guess','words'].includes(cmd.kind)?cmd.kind:'krillion';
   const match=sql.prepare(`SELECT game FROM krillion_rooms WHERE phase='lobby' AND deadline>?
    AND json_extract(game,'$.quick')=1 AND json_extract(game,'$.kind')=?
    AND json_array_length(game,'$.players')=1 ORDER BY json_extract(game,'$.queuedAt'),code LIMIT 1`).get(now,kind);
   if(match){
    r=JSON.parse(match.game);
    if(r.host===id)reject('Already searching.');
    r.players.push(p);r.players.forEach(q=>q.ready=true);
    begin(sql,r,bank,now);
   }else{
    r=operate(sql,null,id,{kind,action:'host',listed:false,allowWatch:false,hostRole:'random',rounds:kind==='words'?3:kind==='guess'?10:5},bank,now);
    r.quick=true;r.queuedAt=now;r.deadline=now+30000;persist(sql,r);return r;
   }
  }else if(action==='join'){
   const code=String(cmd.code||'').trim().toUpperCase();
   const row=sql.prepare("SELECT game FROM krillion_rooms WHERE code=? AND phase='lobby' AND deadline>?").get(code,now);
   if(!row)reject('No open room with that code.',404);
   r=JSON.parse(row.game);
   if(r.quick)reject('Use Quick match to find a partner.',403);
   if((cmd.kind||'krillion')!==(r.kind||'krillion'))reject('This code belongs to a different Fun game.');
   if(r.kind==='guess'&&!r.hostRole)reject('That room is from an older game. Create a new room.',409);
   if(!permitted(sql,r,id))reject('This room is closed to you.',403);
   if(r.players.length>=(r.maxPlayers??(r.kind==='guess'?2:4)))reject('That room is full.');
   if(r.wager)checkWager(sql,id,now);
   r.players.push(p);resetReady(r);
  }else{
   const kind=['orb','guess','words'].includes(cmd.kind)?cmd.kind:'krillion';

   if(kind==='words'&&(action==='solo'||cmd.wager))reject('Word races need at least two players and do not accept wagers.');
   if(kind==='guess'&&cmd.wager)reject('Harder or Easier is cooperative. Cards cannot be wagered.');
   const solo=action==='solo',wager=!solo&&cmd.wager===true;
   if(wager)checkWager(sql,id,now);
   let code=makeCode();
   while(sql.prepare('SELECT code FROM krillion_rooms WHERE code=?').get(code))code=makeCode();
   if(solo&&kind==='krillion'&&promptCount(cmd.rounds)>15)reject('Choose 1 to 15 solo prompts.');
   r={code,kind,solo,wager,host:id,friendsOnly:!solo&&cmd.friendsOnly===true,listed:!solo&&cmd.listed===true,
    allowWatch:!solo&&(cmd.allowWatch===undefined?!wager:cmd.allowWatch===true),
    rounds:kind==='guess'?10:kind==='orb'?3:promptCount(cmd.rounds),terms:1,revision:0,phase:'lobby',players:[p]};
   if(kind==='words')wordSettings(r,cmd);
   if(kind==='guess')configureGuess(r,cmd);
   if(solo&&kind==='orb')addRivals(r,cmd.bots);
   if(solo&&kind==='guess'){
    if(!['easy','normal','hard'].includes(cmd.ai))reject('Choose Easy, Normal or Hard.');
    r.ai=cmd.ai;
    r.players.push({id:rivalId,bot:true,name:'AI · '+cmd.ai,cube:rivalCube(r.players),ready:true,ft:0,leaves:0});
   }
   if(solo)begin(sql,r,bank,now);
  }
  if(r.phase==='lobby')r.deadline=now+lobbyMs;
  persist(sql,r);sql.prepare('INSERT INTO krillion_seats(player_id,code) VALUES(?,?)').run(id,r.code);
  return r;
 }
 if(r.code!==cmd.code)reject('Resume or leave your current room first.',409);
 const p=r.players.find(x=>x.id===id),lobby=r.phase==='lobby';
 if(action==='leave'){
  if(!lobby&&!r.solo&&r.phase!=='finished'){
   if(cmd.confirm!==true||cmd.turn!==r.turn)reject('Confirm that you want to leave this match.');
   forfeit(sql,r,p,now);return null;
  }
  sql.prepare('DELETE FROM krillion_seats WHERE player_id=?').run(id);
  if(r.phase==='finished')return null;
  r.players=r.players.filter(other=>other!==p);
  if(r.solo||!r.players.length){sql.prepare('DELETE FROM krillion_rooms WHERE code=?').run(r.code);wake(r.code);return null}
  if(r.host===id)r.host=r.players[0].id;
  resetReady(r);persist(sql,r);return null;
 }
 if(r.phase==='finished')return r;
 if(r.draw?.until>now&&r.kind==='guess')reject('Wait for the role draw.',409);
 if(lobby){
  if(r.quick)reject('Cancel the search to change settings.',409);
  if(cmd.terms!==r.terms)reject('The room changed. Review the new lineup.',409);
  if(['kick','ban','unban','visibility','configure'].includes(action)&&r.host!==id)reject('Only the host can manage this room.',403);
  if(action==='kick'||action==='ban'){
   const other=r.players.find(x=>x.id===cmd.target&&x.id!==id);
   if(!other)reject('Choose a guest in this room.');
   if(action==='ban')(r.bans??=[]).push({id:other.id,name:other.name});
   sql.prepare('DELETE FROM krillion_seats WHERE code=? AND player_id=?').run(r.code,other.id);
   r.players=r.players.filter(x=>x!==other);
   resetReady(r);
  }else if(action==='unban'){
   if(!r.bans?.some(b=>b.id===cmd.target))reject('That guest is not banned.');
   r.bans=r.bans.filter(b=>b.id!==cmd.target);
  }else if(action==='configure'&&r.kind==='guess'){
   configureGuess(r,cmd);resetReady(r);
  }else if(action==='visibility'&&r.host===id&&typeof cmd.allowWatch==='boolean'&&typeof cmd.listed==='boolean'){
   if(r.kind==='guess'&&cmd.hostRole!==undefined)configureGuess(r,cmd);
   if(typeof cmd.friendsOnly==='boolean')r.friendsOnly=cmd.friendsOnly;
   if(r.friendsOnly&&r.players.some(other=>!permitted(sql,r,other.id)))reject('Remove non-friends before enabling Friends only.');
   r.allowWatch=cmd.allowWatch;r.listed=cmd.listed;resetReady(r);
  }else if(action==='vote'&&r.kind==='guess'){
   voteTier(r,id,cmd.tier);p.ready=false;
  }else if(action==='style'&&Number.isInteger(cmd.style)&&cmd.style>=0&&cmd.style<5){
   p.style=cmd.style;
  }else if(action==='rounds'&&r.host===id&&r.kind!=='words'&&r.kind!=='guess'&&r.kind!=='orb'){
   const rounds=promptCount(cmd.rounds);
   if(rounds!==(r.rounds??5)){r.rounds=rounds;resetReady(r)}
  }else if(action==='stake'&&r.wager){
   p.stake=stakeFor(sql,id,cmd.card||{},now);resetReady(r);
  }else if(action==='ready'&&typeof cmd.ready==='boolean'){
   if(cmd.ready&&r.kind==='guess'&&r.tier===-2&&r.votes?.[id]==null)reject('Vote for a tier first.');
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
  if(!r.players.some(other=>other!==p&&!other.out&&other.leaves>=4))reject('No opponent has left the tab four times.');
  end(sql,r,null,'Wager ended after repeated focus changes.',now);
 }else{
  if(cmd.turn!==r.turn)reject('That round has already ended.',409);
  if(r.kind==='guess'){
   const result=guessMove(r,p,cmd,now);
   if(action==='guess')recordScore(sql,p.id,0,1,now);
   guessResult(sql,r,result,now);
  }
  else if(r.kind==='words')guessResult(sql,r,raceGuess(sql,r,p,cmd,now),now);
  else if(r.kind==='orb')guessResult(sql,r,orbMove(r,p,cmd,now),now);
  else if(action==='next'&&r.phase==='reveal'){
   if(!r.next.includes(id))r.next.push(id);
   if(live(r).every(x=>r.next.includes(x.id)))return advance(sql,r,bank,now);
  }else if(action==='answer'&&['question','duel'].includes(r.phase)){
   if(Object.hasOwn(r.answers,id))reject('Answer already locked.',409);
   if(r.phase==='duel'){
    if(!r.contenders.includes(id)||!['rock','paper','scissors'].includes(cmd.answer))reject('Choose a valid move.');
    r.answers[id]=cmd.answer;
   }else{
    if(typeof cmd.answer!=='string'||cmd.answer.length>64)reject('Enter a single answer of up to 64 characters.');
    const question=bank.get(r.prompts[r.index]),input=cmd.answer.trim();
    if(!input&&cmd.answer!=='')reject('Enter an answer or choose Skip.',422);
    const answer=input?matchAnswer(question,input):null;
    if(input&&!answer){
     const suggestion=suggestAnswer(question,input);
     reject(suggestion?'Check the spelling. There is one close match.':
      'That answer isn’t in the catalog for this prompt. Check the spelling or try another.',422,{suggestion});
    }
    r.answers[id]=answer;
   }
   if((r.phase==='duel'?r.contenders:live(r).map(p=>p.id)).every(key=>Object.hasOwn(r.answers,key)))return advance(sql,r,bank,now);
  }else reject('That match action is unavailable.');
 }
 persist(sql,r);return r;
}

export function transition(sql,id,cmd,bank,now=Date.now(),knownBoard,after){
 const row=rowFor(sql,id);
 let r=row?JSON.parse(row.game):null;
 // Existing seats use the stored game type. Always allow players to leave.
 if(r&&cmd&&cmd.action!=='leave')requireGameLevel(JSON.parse(playerRow(sql,id).wallet),r.kind);
 if(r?.players.find(p=>p.id===id)?.out){
  if(cmd)reject('You left this match. Wait for settlement before joining another.',409);
  return {...packet(sql,null,id,bank,now),forfeited:true};
 }
 if(r?.wager&&r.phase!=='finished'&&r.phase!=='lobby')
  sql.prepare('UPDATE krillion_seats SET seen_at=? WHERE player_id=? AND seen_at<=?').run(now,id,now-5000);
 // Pre-team rooms cannot be converted mid-turn. Return any locked stakes
 // without a transfer and send the participants back to the updated lobby.
 if(r?.kind==='guess'&&!r.hostRole){
  sql.prepare('DELETE FROM krillion_rooms WHERE code=?').run(r.code);wake(r.code);r=null;
 }else if(r&&r.deadline<=now)r=advance(sql,r,bank,now);
 else if(cmd)r=operate(sql,r,id,cmd,bank,now);
 else if(r?.quick&&r.phase==='lobby'){
  r.deadline=now+30000;
  sql.prepare('UPDATE krillion_rooms SET deadline=?,game=? WHERE code=?').run(r.deadline,JSON.stringify(r),r.code);
 }
 return packet(sql,r,id,bank,now,false,knownBoard,undefined,after);
}

// Chat is separate from game revisions so typing or receiving a message never
// resets a turn, a Wordle draft, a wager, or a countdown.
export function roomChat(sql,id,cmd,now=Date.now()){
 const row=rowFor(sql,id),r=row&&JSON.parse(row.game),me=r?.players.find(p=>p.id===id&&!p.out&&!p.bot);
 if(!me||r.solo||r.code!==cmd.code||r.phase==='finished'&&r.deadline<=now)reject('Join a multiplayer room to chat.',403);
 const prefs=sql.prepare(`SELECT m.player_id id,coalesce(json_extract(p.wallet,'$.social.roomChat'),'anyone') scope,
  EXISTS(SELECT 1 FROM game_friendships WHERE player_a=min(m.player_id,?) AND player_b=max(m.player_id,?) AND accepted=1) friend
  FROM krillion_seats m JOIN game_profiles p ON m.player_id=p.player_id WHERE m.code=?`).all(id,id,r.code);
 const own=prefs.find(p=>p.id===id)?.scope;
 if(own==='private')return {disabled:true,rows:[]};
 const audience=prefs.filter(p=>p.id!==id&&p.scope!=='private'&&(p.friend||own==='anyone'&&p.scope==='anyone')&&
  r.players.some(member=>member.id===p.id&&!member.out)).map(p=>p.id);
 if(cmd.message!==undefined){
  if(typeof cmd.message!=='string'||!isUuid(cmd.requestId))reject('Invalid room message.');
  const text=cmd.message.trim();
  if(!text||text.length>240||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(text))reject('Use up to 240 characters.');
  if(!audience.length)reject('No other players have chat enabled for you.',409);
  const sent=sql.prepare('SELECT * FROM game_room_messages WHERE player=? AND request_id=?').get(id,cmd.requestId);
  if(sent&&(sent.body!==text||sent.code!==r.code))reject('Send a new message.',409);
  if(!sent){
   const last=sql.prepare('SELECT sent FROM game_room_messages WHERE code=? AND player=? ORDER BY id DESC LIMIT 1').get(r.code,id);
   if(last&&now-last.sent<900)reject('Wait a second before sending again.',429);
   sql.prepare('INSERT INTO game_room_messages(code,player,name,body,sent,request_id,audience) VALUES(?,?,?,?,?,?,?)')
    .run(r.code,id,me.name,text,now,cmd.requestId,JSON.stringify(audience));
   sql.prepare('DELETE FROM game_room_messages WHERE code=? AND id IN (SELECT id FROM game_room_messages WHERE code=? ORDER BY id DESC LIMIT -1 OFFSET 50)').run(r.code,r.code);
  }
 }
 const rows=sql.prepare(`SELECT id,player,name,body,sent FROM game_room_messages WHERE code=? AND
  (player=? OR (player IN (SELECT value FROM json_each(?)) AND ? IN (SELECT value FROM json_each(audience)))) ORDER BY id`)
  .all(r.code,id,JSON.stringify(audience),id);
 return {rows,scope:own,count:audience.length};
}
export async function krillionRequest(db,record,request,url,body,readJson,rankOptions){
 if(!db.immediate)reject('GDKrillion requires the game server.',503);
 if(!body&&url.searchParams.get('cards')==='1'){
  requireGameLevel(JSON.parse(record.wallet),'krillion');
  return stakeChoices(db,record,url);
 }
 const id=record.player_id,kind=['guess','orb','words'].includes(url.searchParams.get('kind'))?url.searchParams.get('kind'):'krillion';
 if(body?.action==='room-chat')return db.immediate(sql=>roomChat(sql,id,body));
 if(!body&&(url.searchParams.has('board')||url.searchParams.has('browse'))){
  return db.immediate(sql=>{
   requireGameLevel(JSON.parse(playerRow(sql,id).wallet),kind);
   return url.searchParams.has('board')?standings(sql,id,kind,url.searchParams.get('board')==='week',Date.now(),rankOptions):
    directory(sql,id,kind,url.searchParams.get('browse')==='watch');
  });
 }
 if(!body&&!url.searchParams.has('watch')&&!url.searchParams.has('after')){
  const free=db.immediate(sql=>{
   if(rowFor(sql,id))return null;
   requireGameLevel(JSON.parse(playerRow(sql,id).wallet),kind);
   return packet(sql,null,id,null,Date.now(),false,undefined,kind);
  });
  if(free)return free;
 }
 const bank=await questionBank(readJson);
 const knownBoard=url.searchParams.get('knownBoard');
 const watch=url.searchParams.get('watch')?.trim().toUpperCase();
 const after=!body&&url.searchParams.has('after')&&url.searchParams.get('brief')==='1'?
  {code:url.searchParams.get('code'),revision:Number(url.searchParams.get('after'))}:null;
 if(watch){
  if(body)reject('Spectators cannot play.',403);
  const read=sql=>{
   const seat=rowFor(sql,id);
   if(seat&&seat.phase!=='finished')reject('Leave your own room before spectating.',403);
   const record=sql.prepare('SELECT game FROM krillion_rooms WHERE code=?').get(watch);
   const room=record&&JSON.parse(record.game);
   requireGameLevel(JSON.parse(playerRow(sql,id).wallet),room?.kind);
   if(!room||!mayWatch(room)||!permitted(sql,room,id)||room.kind==='guess'&&!room.hostRole||room.players.some(p=>p.id===id))reject('This match is closed to spectators.',403);
   return room;
  };
  const current=db.immediate(read),start=Date.now();
  if(current.phase!=='finished'&&current.revision===Number(url.searchParams.get('after')))
   await wait(watch,Math.min(9000,current.deadline-start),request.signal);
  return {...db.immediate(sql=>packet(sql,read(sql),id,bank,Date.now(),true,knownBoard,undefined,after)),waited:Date.now()-start};
 }
 let waited=0;
 if(!body&&url.searchParams.has('after')){
  const row=await db.prepare('SELECT r.code,r.revision,r.deadline,r.phase FROM krillion_rooms r JOIN krillion_seats s ON r.code=s.code WHERE s.player_id=?').bind(id).all();
  const current=row.results[0],start=Date.now();
  if(current&&current.phase!=='finished'&&current.revision===Number(url.searchParams.get('after'))&&current.code===url.searchParams.get('code')){
   await wait(current.code,Math.min(9000,current.deadline-start),request.signal);
   waited=Date.now()-start;
  }
 }
 return {...db.immediate(sql=>transition(sql,id,body,bank,Date.now(),knownBoard,after)),waited};
}
export async function sweepRooms(db,readJson){
 const now=Date.now();
 const {results}=await db.prepare(`SELECT code FROM krillion_rooms WHERE deadline<=? OR code IN (
   SELECT s.code FROM krillion_seats s WHERE s.locked_level IS NOT NULL AND s.seen_at>0 AND s.seen_at<?
   AND EXISTS(SELECT 1 FROM krillion_seats other WHERE other.code=s.code AND other.seen_at>?)
  ) ORDER BY deadline LIMIT 30`).bind(now,now-75000,now-20000).all();
 if(!results.length)return;
 const bank=await questionBank(readJson);
 for(const {code} of results){
  try{
   db.immediate(sql=>{
    const row=sql.prepare('SELECT game FROM krillion_rooms WHERE code=?').get(code);
    if(!row)return;
    const r=JSON.parse(row.game),now=Date.now();
    if(r.wager&&!['lobby','finished'].includes(r.phase)){
     const seen=new Map(sql.prepare('SELECT player_id,seen_at FROM krillion_seats WHERE code=?').all(r.code).map(p=>[p.player_id,p.seen_at]));
     if(live(r).some(p=>seen.get(p.id)>now-20000)){
      for(const p of live(r)){
       if(seen.get(p.id)&&seen.get(p.id)<now-75000)forfeit(sql,r,p,now);
       if(r.phase==='finished')return;
      }
     }
    }
    if(r.deadline<=now)advance(sql,r,bank,now);
   });
  }catch(error){console.error('GDKrillion room transition failed',error.message)}
 }
}
