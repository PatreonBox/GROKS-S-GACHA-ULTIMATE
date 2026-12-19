import {Chess} from 'chess.js';
import {stockfish} from './game-analysis.js';
import {gradeMove,offeredMaterial} from './move-grades.js';

// Opening positions only. The worker calculates every move, including the defence.
export const studies=[
 '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16',
 '2kr4/ppp1bppp/8/q4b2/8/2P2N2/PP1NBPPP/2KRQ2R b - - 0 15',
 'r4r1k/ppp3pp/1q5N/8/2Q5/8/PPP2PPP/6K1 w - - 0 23'
];
export function practiceEngine(signal){
 const worker=stockfish(signal,false,{source:'/owner/stockfish-18-lite-single.js',variations:3});
 const ready=worker.ready();
 return async(fen,ms,film=false)=>{
  const board=new Chess(fen);
  await ready;
  const lines=await worker.search([],[],{fen:board.fen(),ms});
  if(!lines.length)throw Error('No legal move returned');
  return chooseLine(board,lines,film);
 };
}
export async function chooseLine(board,lines,film){
 const before=board.fen(),best=lines[0];
 // For creator practice, prefer an uncompensated capture offer only if the
 // evaluation stays within a tenth of a pawn. Never step away from a mate.
 let chosen;
 for(const option of lines){
  const uci=option.pv[0];
  if(option!==best&&(film||best.mate||option.mate||option.cp<Math.max(-50,best.cp-10)))continue;
  const m=board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
  const after={fen:board.fen()},move={...m,uci};
  board.undo();
  if(!chosen)chosen={move,after};
  if(film||best.mate)break;
  if(option.cp>=-50&&offeredMaterial(after,move)){chosen={move,after};break}
 }
 const {move,after}=chosen;
 if(!film)return move;
 const record={frames:[{fen:before},after],moves:[move],game:{mode:'classic',end:{}}};
 const grade=await gradeMove(record,0,lines,[]);
 return {move,fen:after.fen,label:grade.label};
}
