import {Worker} from 'node:worker_threads';
import {Chess} from 'chess.js';
import {clocks,rivals,orbGoal,bonusSeconds} from '../web/owner/rules.js';
import {reject} from './game-http.mjs';
const other=c=>c==='w'?'b':'w';
const newState=()=>({rating:1000,bots:Object.fromEntries(Object.entries(rivals).map(([id,r])=>[id,r.rating])),wins:0,losses:0,draws:0,game:null});
const gates=['d4e5','c5f4','c4f5','e4d5','b4g5','f3c6','g4b5','d3e6','b5g4','c3f6','e3d6','b3g6'];
function placeOrbs(game,board){
 for(let i=0;i<gates.length;i++){
  const pair=gates[game.gate++%gates.length].match(/../g);
  if(pair.every(s=>!board.get(s))){game.orbs=pair;return}
 }
 game.orbs=board.board().flatMap((row,r)=>row.map((p,f)=>!p&&r>=2&&r<=5?'abcdefgh'[f]+(8-r):null)).filter(Boolean).slice(0,2);
}
export function startMatch(state,{clock,difficulty,side,mode},now){
 if(state.game&&!state.game.end)reject('Finish the current game first.',409);
 if(typeof clock!=='string'||typeof difficulty!=='string'||!Object.hasOwn(clocks,clock)||!Object.hasOwn(rivals,difficulty)||
  !['classic','orbs'].includes(mode)||!['w','b','random'].includes(side))reject('Choose a bot, side, game and clock.');
 const time=1000*clocks[clock][1],board=new Chess();
 const game=state.game={id:crypto.randomUUID(),difficulty,side:side==='random'?(Math.random()<.5?'w':'b'):side,mode,clock,
  ms:{w:time,b:time},turn:'w',since:now,moves:[],fen:board.fen(),orbs:[],gate:0,score:{w:0,b:0}};
 if(mode==='orbs')placeOrbs(game,board);
 return game;
}
function finish(state,winner,reason,now){
 const g=state.game;
 if(g.end)return;
 const won=winner===g.side,result=!winner?0.5:won?1:0;
 const rival=state.bots[g.difficulty],expected=1/(1+10**((rival-state.rating)/400));
 const change=Math.round(32*(result-expected));
 const delta=Math.max(100-state.rating,Math.min(rival-100,won?Math.max(1,change):winner?Math.min(-1,change):change));
 state.rating+=delta;state.bots[g.difficulty]-=delta;
 state[!winner?'draws':won?'wins':'losses']++;
 g.end={winner,reason,delta,at:now};
}
function settle(state,now){
 const g=state.game;
 if(!g||g.end)return;
 const remaining=g.ms[g.turn]-Math.max(0,now-g.since);
 if(remaining>0)return;
 g.ms[g.turn]=0;
 const opponent=other(g.turn),board=new Chess(g.fen);
 const canWin=g.mode==='orbs'||board.board().flat().some(p=>p?.color===opponent&&p.type!=='k');
 finish(state,canWin?opponent:null,canWin?'Time out':'Time out · bare king',now);
}
export function applyMove(state,input,now){
 const g=state.game;
 settle(state,now);
 if(g.end)return;
 // Replaying coordinate moves preserves the exact threefold-repetition count.
 const board=new Chess();
 for(const m of g.moves)board.move(m);
 const {from,to,promotion}=input||{};
 if(!/^[a-h][1-8]$/.test(from)||!/^[a-h][1-8]$/.test(to)||promotion!==undefined&&!['q','r','b','n'].includes(promotion))reject('Invalid move.');
 let move;
 try{move=board.move({from,to,promotion})}catch{reject('Choose a legal square.')}
 const {color,piece,captured,san,flags}=move;
 const orb=g.orbs.includes(to);
 g.moves.push({from,to,promotion:move.promotion,piece,captured,san,flags,color,orb});
 g.ms[color]=g.ms[color]-Math.max(0,now-g.since)+1000*(clocks[g.clock][2]+(orb?bonusSeconds(g.clock):0));
 g.turn=board.turn();g.since=now;g.fen=board.fen();
 if(orb){g.score[color]++;placeOrbs(g,board)}
 if(board.isCheckmate())finish(state,color,'Checkmate',now);
 else if(g.score[color]>=orbGoal)finish(state,color,'Orb race',now);
 else if(board.isStalemate())finish(state,null,'Stalemate',now);
 else if(g.mode==='classic'&&board.isInsufficientMaterial())finish(state,null,'Insufficient material',now);
 else if(board.isThreefoldRepetition())finish(state,null,'Threefold repetition',now);
 else if(board.isDrawByFiftyMoves())finish(state,null,'50-move rule',now);
 else if(g.moves.length>=600)finish(state,null,'Move limit',now);
}
function snapshot(state,now){
 const g=state.game,board=g?new Chess(g.fen):null;
 return {...state,now,check:board?.isCheck()||false,legal:g&&!g.end&&g.turn===g.side?
  board.moves({verbose:true}).map(({from,to,promotion})=>from+to+(promotion||'')):[]};
}
const searches=new Map();
function think(g){
 const key=g.id+'/'+g.moves.length;
 if(searches.has(key))return searches.get(key);
 const {fen,difficulty,orbs,score}=g;
 const task=new Promise((resolve,rejectTask)=>{
  const thread=new Worker(new URL('./ghess-ai.mjs',import.meta.url),{workerData:{ghess:{fen,difficulty,orbs,score}},execArgv:[]});
  const max=setTimeout(()=>{thread.terminate();rejectTask(Error('Search timed out'))},4000);
  thread.once('message',resolve);
  thread.once('error',rejectTask);
  thread.once('exit',code=>{clearTimeout(max);if(code)rejectTask(Error('Search interrupted'))});
 }).finally(()=>searches.delete(key));
 searches.set(key,task);
 return task;
}
// Lock only while committing a transition. A second tab or a retried POST cannot double-score.
function transition(db,owner,input,reply){
 return db.immediate(sql=>{
  const row=sql.prepare('SELECT player_id,state FROM game_profiles LEFT JOIN game_board_matches USING(player_id) WHERE owner=?').get(owner);
  if(!row)reject('Open your account first.',401);
  const state=row.state?JSON.parse(row.state):newState(),now=Date.now();
  const wasOver=Boolean(state.game?.end);
  settle(state,now);
  const g=state.game;
  if(reply){
   if(g&&!g.end&&g.id===reply.id&&g.moves.length===reply.ply&&g.turn!==g.side)applyMove(state,reply.move,now);
  }else if(input.op==='start'){
   if((g?.id||null)!==input.previous)reject('The board has changed. Reopen the game.',409);
   // Surface a timeout just discovered on the server before accepting a rematch.
   if(!g||!g.end||wasOver)startMatch(state,input,now);
  }else if(input.op==='move'||input.op==='resign'){
   if(!g||g.id!==input.id||g.moves.length!==input.ply)reject('The board has changed. Sync the game.',409);
   if(!g.end){
    if(input.op==='resign')finish(state,other(g.side),'Resignation',now);
    else if(g.turn!==g.side)reject('Wait for your turn.',409);
    else applyMove(state,input,now);
   }
  }else if(input.op!=='read')reject('Unknown action.');
  const data=JSON.stringify(state);
  if(data!==row.state)sql.prepare('INSERT INTO game_board_matches(player_id,state) VALUES(?,?) ON CONFLICT(player_id) DO UPDATE SET state=excluded.state').run(row.player_id,data);
  return snapshot(state,now);
 });
}
export async function boardRequest(db,owner,input){
 if(!input||typeof input!=='object')reject('Choose a game.');
 const current=transition(db,owner,input),g=current.game;
 if(!g||g.end||g.turn===g.side)return current;
 const move=await think(g);
 return transition(db,owner,input,{id:g.id,ply:g.moves.length,move});
}
