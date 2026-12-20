import openings from './openings.json' with {type:'json'};
import {Chess} from 'chess.js';
import {orbGoal,bonusSeconds,placeOrbs} from '../web/ghess/rules.js';

// Analysis must never affect moves, scores or ratings.
const prizeOn=(frame,from,to)=>frame.orbs.includes(to)?{points:1,seconds:bonusSeconds(frame.clock)}:null;
export const labels=['Brilliant','Tricky','Great','Best','Excellent','Good','Book','Forced','Inaccuracy','Mistake','Miss','Blunder','Checkmate'];
const pieceCost={p:1,n:3,b:3,r:5,q:9,k:0};
// The named positions are chess.js 1.4.0 hashes of the CC0 Lichess ECO
// collection. Identify transpositions by position, including castling rights.
// Common line prefixes also cover the steps between named positions.
const openingLines=[
 ['King’s Pawn','e4 e5 Nf3 Nc6'],
 ['Queen’s Pawn','d4 d5'],
 ['Sicilian Defense','e4 c5'],
 ['Réti Opening','Nf3'],
 ['English Opening','c4'],
 ['Center Game','e4 e5 d4 exd4 Qxd4 Nc6'],
 ['Danish Gambit','e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2'],
 ['Bishop’s Opening','e4 e5 Bc4 Nf6 d3'],
 ['Italian Game','e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 O-O'],
 ['Sicilian Defense','e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7'],
 ['Alapin Sicilian','e4 c5 c3 Nf6 e5 Nd5 d4'],
 ['Sicilian Dragon','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6'],
 ['Caro-Kann','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5'],
 ['French Defense','e4 e6 d4 d5 exd5 exd5'],
 ['Modern Defense','e4 g6 d4 Bg7 Nc3 d6'],
 ['Dutch Defense','d4 f5 c4 Nf6 g3'],
 ['Catalan','d4 Nf6 c4 e6 g3 d5 Bg2'],
 ['London System','d4 d5 Nf3 Nf6 Bf4 e6 e3'],
 ['Queen’s Pawn','d4 d5 Nf3 Nf6 c4 e6'],
 ['Scotch Gambit','e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5'],
 ['Réti Opening','Nf3 Nf6 g3 d5 Bg2'],
 ['English Opening','c4 Nf6 Nc3 e5 Nf3 Nc6'],
 ['Bird’s Opening','f4 d5 Nf3 Nf6'],
 ['Nimzo-Larsen Attack','b3 e5 Bb2 Nc6'],
 ['Italian Game','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4'],
 ['Two Knights Defense','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5'],
 ['Ruy Lopez','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6'],
 ['Berlin Defense','e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4'],
 ['Scotch Game','e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5'],
 ['Four Knights','e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5'],
 ['Vienna Game','e4 e5 Nc3 Nf6 f4 d5'],
 ['King’s Gambit','e4 e5 f4 exf4 Nf3'],
 ['Petrov Defense','e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4'],
 ['Philidor Defense','e4 e5 Nf3 d6 d4'],
 ['Sicilian Defense','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6'],
 ['Sicilian Defense','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6'],
 ['Sicilian Defense','e4 c5 Nf3 e6 d4 cxd4 Nxd4'],
 ['French Defense','e4 e6 d4 d5 e5 c5 c3 Nc6'],
 ['French Defense','e4 e6 d4 d5 Nc3 Bb4'],
 ['Caro-Kann','e4 c6 d4 d5 e5 Bf5'],
 ['Caro-Kann','e4 c6 d4 d5 Nc3 dxe4 Nxe4'],
 ['Scandinavian','e4 d5 exd5 Qxd5 Nc3 Qa5'],
 ['Pirc Defense','e4 d6 d4 Nf6 Nc3 g6'],
 ['Alekhine Defense','e4 Nf6 e5 Nd5 d4'],
 ['Queen’s Pawn','d4 d5'],
 ['Queen’s Gambit','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7'],
 ['Queen’s Gambit Accepted','d4 d5 c4 dxc4 Nf3 Nf6'],
 ['Slav Defense','d4 d5 c4 c6 Nf3 Nf6'],
 ['London System','d4 d5 Bf4 Nf6 e3'],
 ['London System','d4 Nf6 Nf3 d5 Bf4'],
 ['Indian Game','d4 Nf6 c4'],
 ['King’s Indian','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6'],
 ['Nimzo-Indian','d4 Nf6 c4 e6 Nc3 Bb4'],
 ['English Opening','c4 e5 Nc3 Nf6'],
 ['English Opening','c4 c5 Nc3 Nc6'],
 ['Réti Opening','Nf3 d5 c4'],
 ['King’s Fianchetto','g3 d5 Bg2']
];
const book=new Map();
for(const [name,line] of openingLines){
 const keys=line.split(' ');
 for(let n=1;n<=keys.length;n++){
  const key=keys.slice(0,n).join(' ');
  if(!book.has(key))book.set(key,name);
 }
}
const uci=m=>m.from+m.to+(m.promotion||'');
function asMove(code){return {from:code.slice(0,2),to:code.slice(2,4),promotion:code[4]}}
function continuation(fen,line){
 const board=new Chess(fen),result=[];
 for(const code of line.slice(0,4)){
  try{result.push(board.move(asMove(code)).san)}catch{break}
 }
 return result;
}
// Only draw threats from the piece that actually moved. For instance,
// a discovered check need not come from the square we just landed on.
const names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
export function insight(board,move){
 const {to,color,captured,flags,promotion}=move,type=promotion||move.piece;
 const subjects=board.board().flat().filter(p=>p&&p.color!==color);
 const king=subjects.find(p=>p.type==='k');
 const attacks=p=>board.attackers(p.square,color).includes(to);
 // A fork has to threaten two targets with the same piece. A defended
 // target only counts if the exchange itself would win material.
 const forks=subjects.filter(p=>attacks(p)&&(p.type==='k'||pieceCost[p.type]>pieceCost[type]||
  (pieceCost[p.type]>=3&&!board.isAttacked(p.square,p.color))));
 if(type!=='k'&&forks.length>=2){
  const [a,b]=forks.sort((a,b)=>(pieceCost[b.type]||100)-(pieceCost[a.type]||100));
  return {motif:'fork',text:'The '+names[type]+' on '+to+' forks the '+names[a.type]+' on '+a.square+' and the '+names[b.type]+' on '+b.square+'.',targets:[a.square,b.square]};
 }
 if(board.inCheck()&&king&&attacks(king)){
  return {text:'The '+names[type]+' on '+to+' checks the king on '+king.square+'.',targets:[king.square]};
 }
 if(promotion)return {text:'The pawn promotes to a '+names[promotion]+' on '+to+'.'};
 if(flags.includes('k')||flags.includes('q'))return {text:'Castling moves the king and rook together.'};
 if(flags.includes('e'))return {text:'En passant removes the pawn on '+to[0]+move.from[1]+'.'};
 if('brq'.includes(type)){
  for(const target of subjects.filter(p=>p.type==='k'||p.type==='q')){
   const dx=target.square.charCodeAt(0)-to.charCodeAt(0),dy=target.square[1]-to[1];
   const n=Math.max(Math.abs(dx),Math.abs(dy));
   if(n<2||!(Math.abs(dx)===Math.abs(dy)&&type!=='r'||(!dx||!dy)&&type!=='b'))continue;
   const line=[];
   for(let i=1;i<n;i++){
    const sq=String.fromCharCode(to.charCodeAt(0)+i*Math.sign(dx))+(Number(to[1])+i*Math.sign(dy));
    if(board.get(sq))line.push({sq,...board.get(sq)});
   }
   if(line.length!==1||line[0].color===color||line[0].type==='k'||target.type==='q'&&line[0].type==='q')continue;
   return {motif:pieceCost[line[0].type]>pieceCost[type]?'pin':null,text:'The '+names[type]+' pins the '+names[line[0].type]+' on '+line[0].sq+' to the '+names[target.type]+'.',targets:[target.square]};
  }
 }
 const threats=subjects.filter(p=>p.type!=='k'&&pieceCost[p.type]>pieceCost[type]&&attacks(p)).sort((a,b)=>pieceCost[b.type]-pieceCost[a.type]);
 if(threats.length>=2)return {text:'The '+names[type]+' forks the pieces on '+threats[0].square+' and '+threats[1].square+'.',targets:threats.slice(0,2).map(p=>p.square)};
 if(captured)return {text:'The '+names[type]+' takes the '+names[captured]+' on '+to+'.'};
 return null;
}
export function replay(game){
 if(!game.end)throw Error('Finish the match before reviewing it.');
 const board=new Chess(),moves=[],notation=[],orbs=game.mode==='orbs';
 const layout={gate:0,orbs:[]};
 if(orbs)placeOrbs(layout,board);
 const score={w:0,b:0},frames=[];
 function frame(){
  return {fen:board.fen(),turn:board.turn(),...layout,clock:game.clock,score:{...score},check:board.inCheck()};
 }
 frames.push(frame());
 for(const item of game.moves){
  const actual=board.move(asMove(uci(item)));
  notation.push(actual.san);
  const prize=item.orb?{points:1,seconds:bonusSeconds(game.clock)}:null;
  if(prize){
   score[actual.color]=Math.min(orbGoal,score[actual.color]+prize.points);
   placeOrbs(layout,board);
  }
  const prefix=!orbs&&notation.length<=16?book.get(notation.join(' ')):null;
  const opening=!orbs&&notation.length<=40?openings.names[openings.positions[board.hash()]]:null;
  moves.push({...item,piece:actual.piece,color:actual.color,captured:actual.captured,uci:uci(item),san:actual.san,insight:insight(board,actual),prize,book:opening||prefix,knownPrefix:!!prefix});
  frames.push(frame());
 }
 if(frames.at(-1).fen!==game.fen)throw Error('The saved move list is incomplete.');
 return {moves,frames,game};
}
// Count the material actually left on offer, after the first legal recapture.
// A rook for a minor or a knight for a pawn can both be genuine sacrifices.
export function offeredMaterial(after,m){
 const value=pieceCost[m.piece]-(pieceCost[m.captured]||0);
 if(value<2||m.promotion)return false;
 const board=new Chess(after.fen);
 if(!board.isAttacked(m.to,board.turn()))return false;
 for(const take of board.moves({verbose:true})){
  if(take.to!==m.to||!take.captured)continue;
  board.move(take);
  const canRecapture=board.moves({verbose:true}).some(r=>r.to===m.to&&r.captured);
  board.undo();
  if(!canRecapture||value-pieceCost[take.piece]>=2)return true;
 }
 return false;
}
function threats(after,m){
 const motifs=new Map(),board=new Chess(after.fen);
 if(m.insight?.motif)motifs.set(m.insight.motif,m.insight.text);
 // A pass is a counterfactual to detect a one-move threat, never a game move.
 if(!board.inCheck()&&!board.isGameOver()){
  board.move('--');
  const mate=board.moves().find(san=>san.endsWith('#'));
  if(mate)motifs.set('mate','This threatens '+mate+'.');
 }
 if(offeredMaterial(after,m))motifs.set('offer','The '+names[m.piece]+' on '+m.to+' is bait.');
 return motifs;
}
// Estimate practical difficulty by the cost of missing the strongest reply.
// No population move frequencies are available for these positions.
function tricky({frame,after,m,best,next,previous,rating}){
 if(m.book||!next?.[1]||next[0].pv[0]===next[1].pv[0])return;
 if((m.to[1]-m.from[1])*(m.color==='w'?1:-1)<0||m.captured&&previous?.captured&&m.to===previous.to)return;
 const minGap=Math.min(.12,.044+Math.max(0,rating-400)*.000036);
 if(chance(next[0].cp)-chance(next[1].cp)<minGap)return;
 const ideas=threats(after,m);
 if(!ideas.size)return;
 const board=new Chess(frame.fen);
 const top=board.move(asMove(best.pv[0]));
 const same=threats({fen:board.fen()},{...top,insight:insight(board,top)});
 for(const key of ideas.keys())if(same.has(key))return;
 const defense=continuation(after.fen,next[0].pv)[0];
 if(defense)return ideas.values().next().value+' Best defense is '+defense+'.';
}
export const chance=cp=>1/(1+Math.exp(-cp/270));
export const mateScore=n=>Math.sign(n)*(30000-Math.min(Math.abs(n),999));
export function parseLine(line){
 const score=/\bscore (cp|mate) (-?\d+)/.exec(line),pv=/\bpv ((?:[a-h][1-8][a-h][1-8][qrbn]?\s*)+)/.exec(line);
 if(!score||!pv||/lowerbound|upperbound/.test(line))return null;
 const mate=score[1]==='mate'?Number(score[2]):0;
 return {cp:mate?mateScore(mate):Number(score[2]),mate,depth:Number(/\bdepth (\d+)/.exec(line)?.[1]||0),
  rank:Number(/\bmultipv (\d+)/.exec(line)?.[1]||1),pv:pv[1].trim().split(/\s+/)};
}
function orbWin(frame,actions){
 return actions.find(move=>{
  const prize=prizeOn(frame,move.from,move.to);
  return prize&&frame.score[frame.turn]+prize.points>=orbGoal;
 });
}
function allowsRaceWin(frame,move){
 const board=new Chess(frame.fen);
 board.move(move);
 const next={...frame,turn:board.turn()};
 return !!orbWin(next,board.moves({verbose:true}));
}
function classify(context){
 const {m,best,played,second,forced,mate,winning,missedRace,losesRace,after}=context;
 const exact=m.uci===best.pv[0],gap=Math.max(0,chance(best.cp)-chance(played));
 const missedMate=best.cp>25000&&played<=25000;
 const onlyWin=second&&second.pv[0]!==best.pv[0]&&chance(best.cp)-chance(second.cp)>.17;
 if(mate)return ['Checkmate','The king has no legal escape.'];
 if(winning)return ['Best','This pickup wins the race immediately.'];
 if(forced)return ['Forced','This was the only legal move.'];
 if(missedRace)return ['Miss','A different pickup would have won the race immediately.'];
 if(losesRace)return ['Blunder','This allows a winning pickup that you could have stopped.'];
 if(missedMate)return ['Miss','A forced mate was available.'];
 if(!exact&&best.cp>=180&&played<60&&played>-170&&gap>.13)return ['Miss','There was a winning chance here. This lets it slip.'];
 if(!exact&&played< -25000&&best.cp> -25000)return ['Blunder','The opponent can now force checkmate.'];
 if(!exact&&gap>=.20)return ['Blunder','This gives up a large part of the position’s value.'];
 if(!exact&&gap>=.10)return ['Mistake','Your opponent gets a much stronger position.'];
 const other=exact?second:best;
 if((exact||gap<.02&&Math.abs(best.cp-played)<=20)&&played>=-50&&
    (other?other.cp<300:played<300)&&offeredMaterial(after,m)){
  return ['Brilliant','A sound '+names[m.piece]+' sacrifice on '+m.to+'. Accepting it still leaves compensation.'];
 }
 if(!exact&&gap>=.02){
  const tactic=tricky(context);
  if(tactic)return ['Tricky',tactic];
  if(gap>=.05)return ['Inaccuracy','A stronger continuation was available.'];
 }
 if(exact&&onlyWin&&played>=-120)return ['Great','You found a critical move. The next choice is much weaker.'];
 if(m.book)return ['Book',m.book+' · This move reaches a known opening position.'];
 if(exact)return ['Best','This is the top move at the depth searched.'];
 if(gap<.02)return ['Excellent','Nearly as strong as the top move.'];
 return ['Good','A reasonable move, with a small improvement available.'];
}
// Stockfish evaluates legal chess, so account separately for the race objective.
// Search additional pickup moves in their own root group before scoring them.
export async function gradeMove(record,index,before,next,analyze){
 const {frames,moves,game}=record,m=moves[index],frame=frames[index],after=frames[index+1],race=game.mode==='orbs';
 const board=new Chess(frame.fen),actions=board.moves({verbose:true}),forced=actions.length===1;
 const mate=m.san.endsWith('#'),winning=race&&after.score[m.color]>=orbGoal;
 const endDraw=index===moves.length-1&&!game.end.winner&&['Stalemate','Threefold repetition','50-move rule','Insufficient material','Move limit'].includes(game.end.reason);
 let lines=before.slice(),actual=lines.find(l=>l.pv[0]===m.uci);
 let played=mate?mateScore(1):endDraw?0:actual?.cp??-next?.[0]?.cp;
 if(!lines.length||!Number.isFinite(played))throw Error('Could not evaluate move '+(index+1)+'.');
 let missedRace=false,losesRace=false;
 if(race){
  const finish=orbWin(frame,actions);
  const price=move=>{
   const prize=prizeOn(frame,move.from,move.to);
   return prize?prize.points*(100+25*frame.score[m.color])+prize.seconds*2:0;
  };
  const candidates=actions.filter(a=>price(a)>0&&!lines.some(l=>l.pv[0]===uci(a))&&uci(a)!==m.uci);
  if(candidates.length&&!mate&&!winning&&!finish)lines.push(...await analyze(index,candidates.map(uci)));
  if(!actual)lines.push({cp:played,pv:[m.uci,...(next?.[0]?.pv||[])],depth:next?.[0]?.depth||0});
  const adjusted=(cp,move)=>Math.abs(cp)>25000?cp:cp+price(move);
  played=adjusted(played,m);
  lines=lines.map(l=>({...l,cp:adjusted(l.cp,asMove(l.pv[0]))})).sort((a,b)=>b.cp-a.cp);
  if(finish&&!winning&&!mate){
   missedRace=true;lines.unshift({cp:30000,pv:[uci(finish)]});
  }else if(!mate&&!winning&&orbWin(after,new Chess(after.fen).moves({verbose:true}))){
   const defense=lines.find(l=>{
    const move=asMove(l.pv[0]);
    return l.pv[0]!==m.uci&&!price(move)&&!allowsRaceWin(frame,move);
   });
   if(defense){losesRace=true;lines=[defense];played=-30000}
  }
 }
 const best=mate||winning?{cp:30000,pv:[m.uci]}:lines[0];
 const [label,reason]=classify({m,best,played,second:lines[1],forced,mate,winning,missedRace,losesRace,after,
  frame,next,previous:moves[index-1],rating:game.players?.[m.color]?.rating??1000});
 const variation=continuation(frame.fen,best.pv);
 const side=m.color==='w'?1:-1;
 const alternative=label==='Book'||label==='Brilliant'||best.pv[0]===m.uci?null:variation[0];
 let explanation=reason;
 if(['Blunder','Mistake'].includes(label)&&!losesRace&&next?.[0]?.pv?.[0]){
  const reply=continuation(after.fen,next[0].pv).slice(0,2);
  if(reply[0]?.endsWith('#'))explanation=reply[0]+' gives checkmate on the next turn.';
  else if(reply.length)explanation+=' Look for '+reply.join(' ')+'.';
 }else if(race&&m.prize?.seconds&&!mate&&!winning&&['Best','Excellent','Good'].includes(label)){
  explanation='This pickup adds '+m.prize.points+' point'+(m.prize.points===1?'':'s')+' and '+(m.prize.seconds||0)+' seconds.';
 }
 return {label,reason:explanation,variation,alternative,best:best.pv[0],depth:before[0].depth,
  whiteBefore:side*before[0].cp,whiteAfter:side*(mate?30000:endDraw?0:-(next?.[0]?.cp??-played)),wonRace:winning,
  loss:Math.max(0,chance(best.cp)-chance(played))};
}
