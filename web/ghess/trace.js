// One 100-unit cell per square. The SVG scales with the actual grid.
const colors={
 Tricky:'#d390ff',
 Brilliant:'#20ecdd',Great:'#428cff',Best:'#94e928',Excellent:'#22e884',
 Good:'#b1eb43',Book:'#e99a52',Forced:'#c6d0de',Inaccuracy:'#ffdb18',
 Mistake:'#ff861e',Miss:'#ff5359',Blunder:'#ff244b',Checkmate:'#d361ff'
};
export const gradeTint=label=>colors[label]||'#69e8ff';
export function mark(label){
 if(!Object.hasOwn(colors,label))return '';
 if(label==='Tricky')return '<img aria-hidden="true" alt="" class="gh-mark" src="/ghess/grades/tricky.webp" data-grade="Tricky">';
 if(label==='Excellent')return '<img aria-hidden="true" alt="" class="gh-mark" src="/ghess/play/excellent.png" data-grade="Excellent">';
 return '<img aria-hidden="true" alt="" class="gh-mark" src="/ghess/grades/'+label.toLowerCase()+'.png" data-grade="'+label+'">';
}
export function center(sq,bottom){
 const x=50+(sq.charCodeAt(0)-97)*100,y=50+(8-Number(sq[1]))*100;
 return bottom==='b'?[800-x,800-y]:[x,y];
}
function arrow(from,to,bottom,knight,secondary){
 const [x,y]=center(from,bottom),[endX,endY]=center(to,bottom);
 // Knights travel the long leg first, whichever side faces the player.
 const horizontal=Math.abs(endX-x)>Math.abs(endY-y);
 const bendX=knight&&horizontal?endX:x,bendY=knight&&!horizontal?endY:y;
 const angle=Math.atan2(endY-bendY,endX-bendX);
 const tx=endX-36*Math.cos(angle),ty=endY-36*Math.sin(angle);
 const line='M'+x+' '+y+(knight?' L'+bendX+' '+bendY:'')+' L'+(tx-19*Math.cos(angle))+' '+(ty-19*Math.sin(angle));
 return '<g class="'+(secondary?'gh-tactic':'gh-path')+'" data-from="'+from+'" data-to="'+to+'">'+
  '<path d="'+line+'" stroke="#101834" stroke-width="18"/><path d="'+line+'" stroke="currentColor" stroke-width="12"/>'+
  '<path transform="translate('+tx+' '+ty+') rotate('+(angle*180/Math.PI)+')" d="M0 0 L-27 -17 -22 0 -27 17 Z" stroke="#101834" stroke-linejoin="round" stroke-width="3.5" fill="currentColor"/></g>';
}
export function trace(move,bottom,insight){
 return '<svg class="gh-trace" viewBox="0 0 800 800" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
  arrow(move.from,move.to,bottom,move.piece==='n',false)+
  (insight?.targets||[]).map(target=>arrow(move.to,target,bottom,(move.promotion||move.piece)==='n',true)).join('')+'</svg>';
}
export function squareTrace(sq,m){
 if(sq===m.from)return 'from';
 if(sq===m.to)return 'to';
 if(m.flags?.includes('e')&&sq===m.to[0]+m.from[1])return 'captured';
 if(m.piece==='k'&&Math.abs(m.from.charCodeAt(0)-m.to.charCodeAt(0))===2&&
    sq[1]===m.from[1]&&(m.to[0]==='g'?'hf':'ad').includes(sq[0]))return 'rook';
 return '';
}
export function evaluation(cp){
 if(!Number.isFinite(cp))return '';
 if(Math.abs(cp)>25000)return (cp>0?'+':'−')+'M'+(30000-Math.abs(cp));
 return (cp>0?'+':'')+(cp/100).toFixed(2);
}
