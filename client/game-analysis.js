import {replay,parseLine,gradeMove} from './move-grades.js';

export function stockfish(signal,deep,{source,variations=2,elo,hash}={}){
 const worker=new Worker(source||(deep?'/ghess/analysis/stockfish-18-single.js':'/ghess/analysis/stockfish-18-lite-single.js'));
 let waiting=null,stopped=false,width=variations;
 function close(){
  if(stopped)return;
  stopped=true;
  signal.removeEventListener('abort',close);
  worker.terminate();
  waiting?.reject(new DOMException('Review closed','AbortError'));
 }
 signal.addEventListener('abort',close,{once:true});
 worker.onmessage=event=>{
  for(const line of String(event.data).split('\n')){
   if(!waiting)return;
   const value=waiting.read(line.trim());
   if(value!==undefined)waiting.resolve(value);
  }
 };
 worker.onerror=e=>{
  e.preventDefault();
  waiting?.reject(Error('Stockfish failed to load.'));
  close();
 };
 function command(text,read,timeout=20000){
  return new Promise((resolve,reject)=>{
   if(stopped||signal.aborted)return reject(Error('Review interrupted.'));
   const timer=setTimeout(()=>finish(reject,Error('Analysis timed out.')),timeout);
   function finish(fn,arg){clearTimeout(timer);waiting=null;fn(arg)}
   waiting={read,resolve:v=>finish(resolve,v),reject:e=>finish(reject,e)};
   worker.postMessage(text);
  });
 }
 return {close,
  async ready(){
   await command('uci',line=>line==='uciok'?true:undefined,deep?120000:45000);
   worker.postMessage('setoption name Hash value '+(hash??(deep?64:16)));
   worker.postMessage('setoption name MultiPV value '+variations);
   if(elo){
    worker.postMessage('setoption name UCI_LimitStrength value true');
    worker.postMessage('setoption name UCI_Elo value '+elo);
   }
   worker.postMessage('ucinewgame');
   await command('isready',line=>line==='readyok'?true:undefined);
  },
  async search(prefix,allowed,position){
   const byDepth=new Map();
   const count=position?.variations??variations;
   if(count!==width){
    worker.postMessage('setoption name MultiPV value '+count);
    width=count;
   }
   // Supply the full line in games for repetition detection. A study can
   // start from an arbitrary FEN and has no previous moves.
   const history=position?.moves;
   if(history)prefix=history.map(m=>m.from+m.to+(m.promotion||''));
   if(!prefix.every(m=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m)))throw Error('Invalid move list.');
   worker.postMessage(position&&!history?'position fen '+position.fen:'position startpos'+(prefix.length?' moves '+prefix.join(' '):''));
   const limit=allowed.length?(deep?'200000 movetime 1300':'24000 movetime 230')+' searchmoves '+allowed.join(' '):
    deep?'450000 movetime 2400':'46000 movetime 360';
   const go=position?'go depth 28 movetime '+Math.max(1,Math.round(position.ms)):'go depth '+(deep?18:12)+' nodes '+limit;
   return command(go,line=>{
    if(line.startsWith('bestmove ')){
     const best=line.split(' ')[1],rows=[...byDepth.keys()].sort((a,b)=>b-a).map(k=>byDepth.get(k));
     if(elo&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(best))return [{pv:[best]}];
     const matching=rows.filter(row=>row[0]?.pv[0]===best);
     // Ignore interrupted depths and duplicated root moves. A partial
     // third line must not be compared to a completed first line.
     const valid=row=>row.filter((v,i)=>v&&row.findIndex(x=>x?.pv[0]===v.pv[0])===i);
     const complete=matching.find(row=>valid(row).length===count);
     if(complete)return complete;
     if(matching.length)return valid(matching[0]);
     if(position&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(best))return [{pv:[best]}];
     return valid(rows.find(row=>row[0])||[]);
    }
    const pv=parseLine(line);
    if(!pv)return;
    if(!byDepth.has(pv.depth))byDepth.set(pv.depth,[]);
    byDepth.get(pv.depth)[pv.rank-1]=pv;
   });
  }
 };
}

// A saved match is immutable once finished. Keep only its review in this tab.
// Book and checkmate marks are certain even before the engine starts.
let records=new Map(),lastMatch;
export function reviewRecord(game,deep=false){
 if(!game.end)throw Error('Complete the game first.');
 const key=[game.id,game.fen,game.end.at].join('|');
 if(lastMatch!==key){records.clear();lastMatch=key}
 if(records.has(deep))return records.get(deep);
 const record=replay(game);
 record.lines=new Map();
 record.grades=record.moves.map(m=>{
  if(m.san.endsWith('#'))return {label:'Checkmate',reason:'The king is in check with no legal escape.'};
  if(m.knownPrefix)return {label:'Book',reason:m.book+' · This move is part of a known opening.'};
  return null;
 });
 record.deep=deep;
 records.set(deep,record);
 return record;
}
export async function evaluate(record,signal,onGrade,connect=stockfish){
 if(signal.aborted||record.grades.every(Boolean))return;
 const engine=connect(signal,record.deep),notation=record.moves.map(m=>m.uci);
 try{
  await engine.ready();
  async function analyze(index,only=[]){
   if(signal.aborted)throw new DOMException('Review closed','AbortError');
   if(!only.length&&record.lines.has(index))return record.lines.get(index);
   const result=await engine.search(notation.slice(0,index),only);
   if(!only.length&&result.length)record.lines.set(index,result);
   return result;
  }
  const draws=['Stalemate','Insufficient material','50-move rule','Threefold repetition','Move limit'];
  for(let i=0;i<notation.length;i++){
   if(record.grades[i])continue;
   const before=await analyze(i);
   const terminal=i===notation.length-1&&draws.includes(record.game.end.reason);
   const after=terminal?[]:await analyze(i+1);
   const verdict=await gradeMove(record,i,before,after,analyze);
   if(signal.aborted)return;
   record.grades[i]=verdict;
   onGrade(i);
  }
 }finally{engine.close()}
}
