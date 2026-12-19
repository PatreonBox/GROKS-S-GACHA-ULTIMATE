function reject(message){throw Error(message)}
import {creators,isCreator} from '../web/ghess/roster.js';

import {Chess} from 'chess.js';
import {clocks,rivals,orbGoal,bonusSeconds,placeOrbs} from '../web/ghess/rules.js';
const other=c=>c==='w'?'b':'w';
const newState=()=>({version:2,rating:400,bots:Object.fromEntries(Object.entries(rivals).map(([id,r])=>[id,r.rating])),wins:0,losses:0,draws:0,game:null});
function settings({clock,difficulty,side,mode}){
 if(typeof clock!=='string'||typeof difficulty!=='string'||!Object.hasOwn(clocks,clock)||(!Object.hasOwn(rivals,difficulty)&&!isCreator(difficulty))||
  !['classic','orbs'].includes(mode)||!['w','b','random'].includes(side))reject('Choose a side, game and clock.');
 return {clock,difficulty,side,mode};
}
export function startMatch(state,options,now,opponent=null){
 if(state.game&&!state.game.end)reject('Finish the current game first.',409);
 const {clock,difficulty,side,mode}=settings(options);
 if(!opponent&&isCreator(difficulty))state.bots[difficulty]=creators[difficulty].rating;
 else if(!opponent){
  const [low,high]=rivals[difficulty].range;
  // Aim near the player, but vary each new rival within the selected band.
  const target=Math.min(high,Math.max(low,state.rating));
  const rolled=low+Math.random()*(high-low);
  state.bots[difficulty]=Math.round(.50*rolled+.3*target+.2*Math.max(low,Math.min(high,state.bots[difficulty])));
 }
 const time=1000*clocks[clock][1],board=new Chess();
 const game=state.game={id:crypto.randomUUID(),difficulty,opponent,side:side==='random'?(Math.random()<.5?'w':'b'):side,mode,clock,
  ms:{w:time,b:time},turn:'w',since:now,moves:[],fen:board.fen(),orbs:[],gate:0,score:{w:0,b:0}};
 if(mode==='orbs')placeOrbs(game,board);
 return game;
}
function finish(state,winner,reason,now){
 const g=state.game;
 if(g.end)return;
 const won=winner===g.side,result=!winner?0.5:won?1:0;
 const rival=g.opponent?.rating??state.bots[g.difficulty],expected=1/(1+10**((rival-state.rating)/400));
 const change=Math.round(32*(result-expected));
 const delta=Math.max(100-state.rating,Math.min(rival-100,won?Math.max(1,change):winner?Math.min(-1,change):change));
 state.rating+=delta;
 if(g.opponent)g.opponent.rating-=delta;
 else if(!isCreator(g.difficulty))state.bots[g.difficulty]-=delta;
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
 // Without engine review, react only after an obvious hanging piece is
 // actually taken. Never show a possible tactic before the player finds it.
 const prior=g.moves.at(-1);
 const dropped=!g.testPrefs?.review&&!g.opponent&&prior?.to===to&&!prior?.captured&&
  captured&&'nbr'.includes(captured)&&!move.promotion&&!board.moves({verbose:true}).some(r=>r.to===to&&r.captured);
 g.moves.push({from,to,promotion:move.promotion,piece,captured,san,flags,color,orb,...(dropped?{gift:true}:{})});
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

export {newState,finish,other,settle,snapshot};
