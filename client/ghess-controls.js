import {newState,startMatch,applyMove,finish,other,settle,snapshot} from './creator-game.js';
import {botTempo} from '../web/ghess/rules.js';
import {creators,isCreator} from '../web/ghess/roster.js';
import {equippedCube} from '/cube-catalog.js';
import {stockfish} from './game-analysis.js';
export {explore} from './variations.js';
const closestBot=rating=>Object.keys(creators).sort((a,b)=>Math.abs(creators[a].rating-rating)-Math.abs(creators[b].rating-rating))[0];

const delay=ms=>new Promise(done=>setTimeout(done,ms));
const base='/ghess/play/';
const storage=localStorage;
function load(k,def=null){try{return JSON.parse(storage.getItem(k))??def}catch{return def}}
function save(k,v){try{if(v===null)storage.removeItem(k);else storage.setItem(k,JSON.stringify(v))}catch{}}
async function json(path,body){
 const r=await fetch(path,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(18000)});
 const data=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(Error(data.error||'Board unavailable. Please reconnect.'),{status:r.status});
 return data;
}
// Reuse the transposition table between turns of one practice game.
function masterPlayer(signal){
 let engine,id;
 function stop(){engine?.close();engine=null}
 signal.addEventListener('abort',stop,{once:true});
 async function move(input){
  if(signal.aborted)throw Error('Practice closed.');
  if(id!==input.id){stop();id=input.id}
  try{
   if(!engine){
    engine=stockfish(signal,false,{source:base+'analysis/stockfish-18-lite-single.js',elo:creators.groks.rating,variations:1});
    await engine.ready();
   }
   const [row]=await engine.search([],[],{fen:input.fen,ms:input.budget??creators.groks.time,moves:input.moves});
   const uci=row?.pv[0];
   if(!uci)throw Error('Groks lost connection. Tap Sync board to retry.');
   return {from:uci.slice(0,2),to:uci.slice(2,4),...(uci[4]?{promotion:uci[4]}:{})};
  }catch(error){if(id===input.id)stop();throw error}
 }
 return {move,stop};
}
function creatorMove(input){
 return new Promise((resolve,reject)=>{
  const worker=new Worker(base+'opponent.js');
  const timer=setTimeout(()=>done(null),10000);
  function done(m){worker.terminate();clearTimeout(timer);if(m)resolve(m);else reject(Error('Bot connection interrupted. Tap Sync board.'))}
  worker.onmessage=e=>done(e.data);worker.onerror=()=>done(null);worker.postMessage(input);
 });
}
export function client(session,prefs,guest,signal){
 const master=masterPlayer(signal);
 if(!session.signedIn||session.banned)throw Error('Sign in again to play.');
 const profile=session.playerProfile||{},key='gdk-ghess-4:'+String(profile.id||profile.username||session.playerId||profile.name||'current')+':';
 let remote,practice=null,queue=load(key+'queue'),currentPrefs=load(key+'settings');
 const stored=()=>load(key+'practice');
 const keep=state=>{practice=state;save(key+'practice',state)};
 function locked(id,againstHuman,settings){
  if(currentPrefs?.id!==id){
   const chosen=settings||{...prefs};
   currentPrefs={id,flags:{review:!againstHuman&&!!chosen.review,premoves:!!chosen.premoves,targets:!!chosen.targets}};
   save(key+'settings',currentPrefs);
  }
  return currentPrefs.flags;
 }
 function normal(data,settings){
  if(data.unchanged)return data;
  if(data.invite){
   if(queue?.code===data.invite.code)return {...data,invite:queue};
   return data;
  }
  if(!Number.isFinite(data.rating))return data;
  remote=data;
  const g=data.game;
  if(g){
   if(g.opponent)g.chatEnabled=true;
   if(!g.end)g.lockedPrefs=locked(g.id,!!g.opponent,settings);
  }
  return data;
 }
 function view(state,now){
  const g=state.game;
  if(g?.end){
   master.stop();
   state.rating=state.live.rating;state.wins=state.live.wins;state.losses=state.live.losses;state.draws=state.live.draws;g.end.delta=0;
  }
  keep(state);
  return snapshot(structuredClone(state),now);
 }
 function begin(options){
  if(!remote||remote.invite||remote.game&&!remote.game.end)throw Error('Finish your current game first.');
  const now=Date.now(),state=newState();
  state.live=Object.fromEntries(['rating','wins','draws','losses'].map(k=>[k,remote[k]||0]));
  Object.assign(state,state.live);
  const g=startMatch(state,{...options,mode:'classic'},now);
  g.practice=true;g.testPrefs=locked(g.id,false,options.testPrefs);
  g.cubes={[g.side]:equippedCube(session.wallet||{}).kit};
  return view(state,now);
 }
 async function playLocal(input){
  const {op,id,ply}=input;
  const state=stored()||practice;
  if(!state?.game||state.game.id!==id)throw Error('This game changed in another tab. Reopen Ghess.');
  const g=state.game,now=Date.now();
  if(g.moves.length!==ply||g.end)return view(state,now);
  if(op==='move'&&input.premove===true&&g.testPrefs.premoves&&g.turn===g.side&&now-g.since<1800)g.since=now-100;
  settle(state,now);
  if(g.end)return view(state,now);
  if(op==='resign')finish(state,other(g.side),'Resignation',now);
  if(op==='move'){
   if(g.turn!==g.side)throw Error('Wait for your turn.');
   applyMove(state,input,now);
  }
  if(op==='reply'&&g.turn!==g.side){
   const ms=g.ms[g.turn]-(now-g.since),rushed=ms<12000,pace=botTempo(g,ms);
   const groks=g.difficulty==='groks',think=groks?master.move:creatorMove;
   const bot=creators[g.difficulty];
   const budget=groks?Math.max(25,Math.min(3950,pace-45)):Math.max(20,Math.min(bot.time,pace-35));
   const [move]=await Promise.all([think({id,fen:g.fen,difficulty:g.difficulty,rating:bot.rating,
    moves:groks?g.moves:undefined,budget,clockPressure:rushed}),delay(pace)]);
   const same=stored()||practice;
   if(same?.game?.id!==id)throw Error('This match has changed.');
   const at=Date.now();
   if(!same.game.end&&same.game.moves.length===ply)applyMove(same,move,at);
   return view(same,at);
  }
  return view(state,now);
 }
 async function call(input){
  const {op,testPrefs}=input;
  if(op==='read'){
   const data=normal(await json('/api/game?view=ghess',{op:'read'}));
   const state=stored()||practice;
   if(!guest&&!data.invite&&(!data.game||data.game.end)&&state?.game&&state.game.practice&&isCreator(state.game.difficulty)&&(!state.game.end||practice?.game?.id===state.game.id||!data.game||state.game.end.at>data.game.end.at)){
    const now=Date.now();settle(state,now);return view(state,now);
   }
   if(!guest&&(data.invite||data.game&&!data.game.end))keep(null);
   return data;
  }
  if(practice?.game?.id===input.id&&['move','resign','reply'].includes(op))return playLocal(input);
  if(op==='start'&&isCreator(input.difficulty))return begin(input);
  if(op==='queue'||op==='invite')save(key+'waiting',{...testPrefs,review:false});
  if(op==='queue'){
   const data=await json(base+'queue',{clock:input.clock});
   queue=data.invite||null;save(key+'queue',queue);keep(null);
   return normal(data,testPrefs);
  }
  if(op==='chat'||op==='messages')return json(base+'chat',{id:input.id,...(op==='chat'?{text:input.text}:{})});
  if(queue?.code&&input.code===queue.code&&['fallback','cancel'].includes(op)){
   // Cancel also wakes the outstanding poll. Snapshot the queue before that
   // response can clear it, including the prior finished multiplayer game.
   const {code,clock:time}=queue;
   const data=await json(base+'cancel',{code,clock:time});
   if(queue?.code===code){queue=null;save(key+'queue',null)}
   normal(data);
   if(op==='fallback'&&!data.invite&&(!data.game||data.game.end))return begin({clock:time,side:'random',difficulty:closestBot(data.rating),testPrefs:prefs});
   return data;
  }
  const body={...input};delete body.testPrefs;delete body.premove;
  if(['start','invite'].includes(op)){
   body.previous=remote?.game?.id||null;
   if(op==='invite'||!['easy','normal','hard'].includes(body.difficulty))body.difficulty='normal';
  }
  if(op==='poll'&&input.code){delete body.id;delete body.ply}
  const data=await json('/api/game?view=ghess',body);
  if(['start','invite'].includes(op))keep(null);
  if(data.game?.opponent&&!data.game.end&&queue){queue=null;save(key+'queue',null)}
  return normal(data,op==='poll'&&data.game?.opponent?load(key+'waiting',prefs):testPrefs);
 }
 return call;
}

// The viewer is isolated from both the saved practice game and the server.
// Frames only ever come from the confirmed move list. No practice search or
// evaluation is involved, including when the other player is human.
import {Chess} from 'chess.js';
import {placeOrbs} from '../web/ghess/rules.js';
export function historyReader(){
 let id,board,orb,frames;
 return (game,count)=>{
  if(id!==game.id){
   id=game.id;board=new Chess();orb={gate:0,orbs:[],score:{w:0,b:0}};
   if(game.mode==='orbs')placeOrbs(orb,board);
   frames=[{fen:board.fen(),turn:'w',check:false,orbs:orb.orbs,score:{...orb.score}}];
  }
  while(frames.length<=count){
   const m=game.moves[frames.length-1];
   board.move({from:m.from,to:m.to,promotion:m.promotion});
   if(m.orb){orb.score[m.color]++;placeOrbs(orb,board)}
   frames.push({fen:board.fen(),turn:board.turn(),check:board.inCheck(),orbs:orb.orbs,score:{...orb.score}});
  }
  return {...frames[count],moves:game.moves.slice(0,count)};
 };
}
