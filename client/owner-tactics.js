import {Chess} from 'chess.js';
import {stockfish} from './game-analysis.js';
import {gradeMove,offeredMaterial,insight} from './move-grades.js';

// Opening positions only. The worker calculates every move, including the defence.
export const studies=[
 '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16',
 '2kr4/ppp1bppp/8/q4b2/8/2P2N2/PP1NBPPP/2KRQ2R b - - 0 15',
 'r4r1k/ppp3pp/1q5N/8/2Q5/8/PPP2PPP/6K1 w - - 0 23'
];
export function practiceEngine(signal){
 const worker=stockfish(signal,false,{source:'/owner/stockfish-18-lite-single.js',variations:3,hash:48});
 const ready=worker.ready();
 return async(fen,ms,film=false,moves)=>{
  const board=new Chess(fen);
  await ready;
  const position={fen:board.fen(),moves,ms};
  // Reserve a second, focused search for close decisions. Search one
  // principal variation on a short clock, or when no sound offer exists.
  const inspect=!film&&ms>=600;
  const start=performance.now();
  let lines=await worker.search([],[],{...position,ms:inspect?ms*.45:ms,variations:film?3:inspect?3:1});
  if(inspect&&lines.length&&!lines[0].mate){
   const candidate=await chooseLine(board,lines,false);
   const remaining=Math.floor(ms-(performance.now()-start));
   if(remaining>90){
    const compare=candidate.uci!==lines[0].pv[0]||offeredMaterial({fen:candidate.after},candidate);
    const focused=await worker.search([],[],{...position,ms:remaining,variations:compare?2:1});
    if(focused.length)lines=focused;
   }
  }
  if(!lines.length)throw Error('No legal move returned');
  return chooseLine(board,lines,film);
 };
}
export async function chooseLine(board,lines,film){
 const before=board.fen(),best=lines[0];
 // For creator practice, prefer an uncompensated capture offer only if the
 // evaluation stays within a tenth of a pawn. Never step away from a mate.
 let chosen,largest=0;
 for(const option of lines){
  const uci=option.pv[0];
  if(option!==best&&(film||best.mate||option.mate||option.cp<Math.max(-50,best.cp-10)))continue;
  const m=board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
  const after={fen:board.fen()},move={...m,uci};
  board.undo();
  if(!chosen)chosen={move,after};
  if(film||best.mate)break;
  if(best.cp<300&&option.cp>=-50&&offeredMaterial(after,move)){
   const values={q:9,r:5,b:3,n:3,p:1};
   const offer=values[m.piece]-(values[m.captured]||0);
   if(offer>largest){largest=offer;chosen={move,after}}
  }
 }
 const {move,after}=chosen;
 if(!film)return move;
 const record={frames:[{fen:before},after],moves:[move],game:{mode:'classic',end:{}}};
 const grade=await gradeMove(record,0,lines,[]);
 return {move,fen:after.fen,label:grade.label};
}

// A composed Anastasia's mate. The recorded MultiPV lines keep the cuts on the beat
// even on a cold mobile CPU. Use the same legal replay and classifier as game review.
const rookStart='2r3k1/n4ppp/2r1n3/3N3R/8/4PP2/4K3/R7 w - - 0 30';
const analysis=[
 [[-41,'a1a7 c6c2 e2d3 c2c5'],[-93,'d5e7 g8f8 e7c6 a7c6']],
 [[105,'g8f8 e7c6 a7c6 h5h7'],[-29998,'g8h8 h5h7 h8h7 a1h1']],
 [[29998,'h5h7 h8h7 a1h1'],[-141,'a1a7 c6c2 e2f1 c2c1']],
 [[-29999,'h8h7 a1h1']],
 [[29999,'a1h1']]
].map(lines=>lines.map(([cp,line])=>({cp,pv:line.split(' '),depth:12})));
export async function rookReel(){
 const board=new Chess(rookStart),moves=[],frames=[{fen:board.fen()}];
 for(const san of ['Ne7+','Kh8','Rxh7+','Kxh7','Rh1#']){
  const m=board.move(san);
  moves.push({...m,uci:m.lan,insight:insight(board,m)});
  frames.push({fen:board.fen()});
 }
 if(!board.isCheckmate())throw Error('Incomplete Ghess line');
 const record={frames,moves,game:{mode:'classic',end:{winner:'w'}}};
 const grades=await Promise.all(moves.map((_,i)=>gradeMove(record,i,analysis[i],analysis[i+1]||[])));
 return {initial:rookStart,steps:moves.map((move,i)=>({move,label:grades[i].label}))};
}
