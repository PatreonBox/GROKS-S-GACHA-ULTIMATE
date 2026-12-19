import {trace,squareTrace} from './trace.js';
export const startFen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const letters='abcdefgh';
export function pieces(fen){
 const result={};
 fen.split(' ')[0].split('/').forEach((rank,i)=>{
  let j=0;
  for(const ch of rank){
   if(+ch)j+=+ch;
   else result[letters[j++]+(8-i)]=(ch===ch.toLowerCase()?'b':'w')+ch.toLowerCase();
  }
 });
 return result;
}
const squareList=Array.from({length:64},(_,i)=>letters[i%8]+(8-(i>>3)));
export function bishopLean(g,square,bottom){
 const last=g?.moves.findLast(m=>m.to===square);
 if(last?.piece!=='b')return 0;
 return (last.to[0]>last.from[0]?25:-25)*(bottom==='w'?1:-1);
}
export function squares({theme,cube,match,glyph},bottom,preview=false,frame=null,last=null,ply=0){
  const initial=pieces(frame?.fen||startFen),list=bottom==='w'?squareList:[...squareList].reverse();
  return `<div class="gh-frame" data-theme="${theme}"><div class="gh-board" ${preview?'aria-hidden="true"':'role="group" aria-label="Chessboard"'}>${list.map((sq,i)=>{
   const content=(i%8===0?'<small class="gh-rank">'+sq[1]+'</small>':'')+(i>=56?'<small class="gh-file">'+sq[0]+'</small>':'');
   const cell=' class="gh-tile '+((i+(i>>3))%2?'gh-dark':'')+((frame?.orbs.includes(sq))?' gh-orb':'')+'"';
   if(frame){
    const key=initial[sq],piece=key?glyph(key,'',match.cubes?.[key[0]]||'1'):'';
    const lean=key?.[1]==='b'?bishopLean({moves:match.moves.slice(0,ply+1)},sq,bottom):0;
    const role=last&&squareTrace(sq,last);
    const highlight=role?' data-trace="'+role+'"':'';
    return '<div data-square="'+sq+'" style="--lean:'+lean+'deg"'+highlight+cell+'>'+content+piece+'</div>';
   }
   if(preview)return '<div'+cell+'>'+content+(initial[sq]?glyph(initial[sq],'',initial[sq][0]===bottom?cube:'1'):'')+'</div>';
   return '<button type="button" data-sq="'+sq+'"'+cell+'>'+content+'</button>';
  }).join('')}${frame&&last?trace(last,bottom,last.insight):''}</div></div>`;
 }
