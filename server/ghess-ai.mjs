import {Chess} from 'chess.js';
import {parentPort,workerData} from 'node:worker_threads';
import {orbGoal,rivals} from '../web/ghess/rules.js';

const value={p:100,n:320,b:335,r:500,q:920,k:0};
const square=i=>'abcdefgh'[i&7]+(8-(i>>4));
const centrality=i=>7-Math.abs((i&7)-3.5)-Math.abs((i>>4)-3.5);

// Only the search worker uses the pinned 1.4.0 generator's numeric moves.
// Public Chess.move validates the final choice on the server before saving.
export function chooseBot({fen,difficulty,orbs=[],score={w:0,b:0},budget,rating},random=Math.random){
 const game=new Chess(fen),start=performance.now();
 const hard=difficulty==='hard'||!!rivals[difficulty].searchMs,easy=difficulty==='easy';
 const [min,max]=rivals[difficulty].range;
 const skill=Math.max(0,Math.min(1,((rating??rivals[difficulty].rating)-min)/(max-min)));
 const deadline=start+(budget??(hard?340+skill*450:easy?70:110+skill*150));
 const legal=game._moves();
 if(!legal.length)return null;
 const coord=m=>({from:square(m.from),to:square(m.to),...(m.promotion?{promotion:m.promotion}:{})});
 const reward=m=>orbs.includes(square(m.to))?(score[m.color]>=orbGoal-1?50000:165+score[m.color]*30):0;
 const gain=m=>(value[m.captured]||0)+(m.promotion?value[m.promotion]-100:0)+reward(m);
 function position(m){
  const improve=centrality(m.to)-centrality(m.from);
  if(m.piece==='k')return Math.abs(m.to-m.from)===2?50:-improve*7;
  const advance=m.piece==='p'?((m.from>>4)-(m.to>>4))*(m.color==='w'?1:-1)*8:0;
  return improve*(m.piece==='n'?11:m.piece==='b'?7:3)+advance;
 }
 function order(moves,first){
  return moves.map(m=>({m,priority:m===first?1e7:gain(m)*10-(m.captured?value[m.piece]*.1:0)+position(m)+random()*4}))
   .sort((a,b)=>b.priority-a.priority).map(t=>t.m);
 }
 if(easy){
  const picks=order(legal);
  return coord(random()<.25+.5*skill?picks[0]:picks[Math.floor(random()*picks.length)]);
 }
 const stop=Symbol('budget');let nodes=0;
 function search(depth,alpha,beta,ply,armed){
  if((++nodes&63)===0&&performance.now()>deadline)throw stop;
  const check=game.isCheck();
  if(!depth&&!check&&(!hard||ply>=6))return 0;
  let moves=game._moves();
  if(!moves.length)return check?-99000+ply:0;
  if(ply>=7)return check?-40:0;
  let best=-Infinity;
  if(!depth&&!check){
   best=0;if(best>=beta)return best;
   moves=moves.filter(m=>m.captured||m.promotion);
   alpha=Math.max(0,alpha);
  }
  for(const m of order(moves)){
   const points=gain(m)+position(m)-(armed?0:reward(m));
   game._makeMove(m);
   let result;
   try{result=points>45000?points:points-search(Math.max(0,depth-1),points-beta,points-alpha,ply+1,armed&&!reward(m))}
   finally{game._undoMove()}
   best=Math.max(best,result);alpha=Math.max(alpha,result);if(alpha>=beta)break;
  }
  return best;
 }
 let best=order(legal)[0];
 for(let depth=1;depth<=(hard?4+Math.round(skill*2):skill>.65?3:2);depth++){
  let top=-Infinity,choice=best;
  try{
   for(const m of order(legal,best)){
    const points=gain(m)+position(m);
    game._makeMove(m);
    let result;
    try{
     result=points>45000?points:points-search(depth-1,-Infinity,hard?points-top:Infinity,1,!reward(m));
     result+=random()*(hard?14*(1-skill):100-80*skill);
    }finally{game._undoMove()}
    if(result>top){top=result;choice=m}
   }
   best=choice;
  }catch(e){if(e!==stop)throw e;break;}
  if(top>45000||performance.now()>deadline)break;
 }
 return coord(best);
}
if(parentPort&&workerData?.ghess)parentPort.postMessage(chooseBot(workerData.ghess));
