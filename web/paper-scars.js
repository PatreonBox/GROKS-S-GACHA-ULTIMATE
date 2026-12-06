import {foldLine,tearLines} from './paper-geometry.js';
// A miniature print shows the same corner and crease direction as the movable card.
export function paperScars(mark){
 if(!mark?.condition)return {attrs:'',art:''};
 const torn=mark.condition===3&&!mark.pieces?.length&&!mark.lines?.length&&!mark.cuts?.length?mark.tearCorner:-1;
 let lines=(mark.corners||[]).map((fold,i)=>{
  if(!fold&&i!==torn)return '';
  const flipX=i===1||i===2,flipY=i>=2;
  const transform='translate('+(flipX?100:0)+' '+(flipY?137.5:0)+') scale('+(flipX?-1:1)+' '+(flipY?-1:1)+')';
  const depth=Math.min(.66,.15+Math.abs(fold||0)*.48);
  return '<g transform="'+transform+'" opacity="'+depth+'"><path d="M0 27 27 0H0Z" fill="'+(fold<0?'#332637':'#dbcfb7')+'"/>'+
   '<path d="M0 27 27 0" fill="none" stroke="#352824" stroke-width="1.3"/><path d="M0 28 28 0" fill="none" stroke="#fff0d0" stroke-width=".55"/></g>';
 }).join('');
 for(const fold of mark.folds||[]){
  const hinge=foldLine(fold),r=fold.angle*Math.PI/180,dx=Math.cos(r)*18,dy=Math.sin(r)*18;
  const path='M'+(hinge.x-dx)+' '+(hinge.y-dy)+'l'+(2*dx)+' '+(2*dy);
  lines+='<g opacity="'+Math.min(.7,.16+Math.abs(fold.depth)/130)+'"><path d="'+path+'" fill="none" stroke="#251c21" stroke-width="1.45"/>'+
   '<path d="'+path+'" transform="translate(0 .7)" fill="none" stroke="#ffe9cc" stroke-width=".55"/></g>';
 }
 for(const cut of mark.cuts||tearLines(mark.lines||mark.pieces?.map(p=>p.poly)||[])){
  const path='M'+cut.map(p=>p.join(' ')).join('L');
  lines+='<path d="'+path+'" fill="none" stroke="#271e1b" stroke-width="1.8"/><path d="'+path+'" fill="none" stroke="#e8d8b7" stroke-width=".5"/>';
 }
 return {attrs:torn>=0?' data-torn="'+torn+'"':'',art:'<svg class="paper-scars" aria-hidden="true" viewBox="0 0 100 137.5" preserveAspectRatio="none">'+lines+'</svg>'};
}
