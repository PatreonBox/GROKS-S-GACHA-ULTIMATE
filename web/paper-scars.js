import {contains,foldLine,foldSegments,fragments,insidePoint,oldFolds,tearLines} from './paper-geometry.js';
const pathFor=(points,x=0,y=0)=>'M'+points.map(p=>[(p[0]+x).toFixed(3),(p[1]+y).toFixed(3)].join(' ')).join('L');
// A miniature print shows the same corner and crease direction as the movable card.
export function paperScars(mark){
 if(!mark?.condition)return {attrs:'',art:''};
 const torn=mark.condition===3&&!mark.pieces?.length&&!mark.lines?.length&&!mark.cuts?.length?mark.tearCorner:-1;
 let lines='';
 const polygons=mark.lines||fragments(mark).map(piece=>piece.poly);
 for(const fold of [...oldFolds(mark),...(mark.folds||[])]){
  if(!fold.depth)continue;
  const {nx,ny}=foldLine(fold),polarity=Math.sign(fold.depth);
  for(const poly of polygons){
   if(fold.region){const {x,y}=insidePoint(poly);if(!contains(fold.region,x,y))continue;}
   const segments=foldSegments(poly,fold);
   for(const segment of segments){
    const light=pathFor(segment,nx*.42*polarity,ny*.42*polarity);
    lines+='<g opacity="'+Math.min(.74,.22+Math.abs(fold.depth)/140)+'" fill="none"><path d="'+pathFor(segment)+'" stroke="#2a2129" stroke-width="1.35"/>'+
     '<path d="'+light+'" stroke="#f5dfbc" stroke-width=".52"/></g>';
   }
  }
 }
 for(const cut of mark.cuts||tearLines(mark.lines||mark.pieces?.map(p=>p.poly)||[])){
  const path=pathFor(cut);
  lines+='<path d="'+path+'" fill="none" stroke="#271e1b" stroke-width="1.8"/><path d="'+path+'" fill="none" stroke="#e8d8b7" stroke-width=".5"/>';
 }
 return {attrs:torn>=0?' data-torn="'+torn+'"':'',art:'<svg class="paper-scars" aria-hidden="true" viewBox="0 0 100 137.5" preserveAspectRatio="none">'+lines+'</svg>'};
}
