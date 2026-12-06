import {contains,foldLine,foldSegments,fragments,insidePoint,oldFolds,tearLines} from './paper-geometry.js';
const pathFor=(points,x=0,y=0)=>'M'+points.map(p=>[(p[0]+x).toFixed(3),(p[1]+y).toFixed(3)].join(' ')).join('L');
// A miniature print shows the same corner and crease direction as the movable card.
export function paperScars(mark,{cutGaps=false}={}){
 if(!mark?.condition)return {attrs:'',art:'',cutout:''};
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
    lines+='<g opacity="'+Math.min(.74,.22+Math.abs(fold.depth)/140)+'" fill="none"><path d="'+pathFor(segment)+'" stroke="#2a2129" stroke-width="'+(cutGaps ? .78 : 1.35)+'"/>'+
     '<path d="'+light+'" stroke="#f5dfbc" stroke-width="'+(cutGaps ? .32 : .52)+'"/></g>';
   }
  }
 }
 const cuts=mark.cuts||tearLines(cutGaps?polygons:mark.lines||mark.pieces?.map(p=>p.poly)||[]);
 const paths=cuts.map(cut=>pathFor(cut));
 let cutout='';
 if(cutGaps&&paths.length){
  // The split shows the case underneath. The cream edges stay thin at binder scale.
  const outline='<path fill="none" stroke="black" stroke-width="1.02" stroke-linejoin="round" stroke-linecap="round" d="'+paths.join(' ')+'"/>';
  const matte='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 137.5" preserveAspectRatio="none"><defs><mask id="split"><rect width="100" height="137.5" fill="white"/>'+outline+
   '</mask></defs><rect width="100" height="137.5" fill="white" mask="url(#split)"/></svg>';
  cutout="--paper-cutout:url('data:image/svg+xml,"+encodeURIComponent(matte)+"')";
  lines+='<path d="'+paths.join(' ')+'" fill="none" stroke="#eadbc1" stroke-width="1.47" stroke-linejoin="round" opacity=".65"/>';
 }else for(const path of paths){
  lines+='<path d="'+path+'" fill="none" stroke="#271e1b" stroke-width="1.8"/><path d="'+path+'" fill="none" stroke="#e8d8b7" stroke-width=".5"/>';
 }
 const style=cutout?' data-paper-cutout':torn>=0?' data-torn="'+torn+'"':'';
 return {attrs:style,art:lines?'<svg class="paper-scars" aria-hidden="true" viewBox="0 0 100 137.5" preserveAspectRatio="none">'+lines+'</svg>':'',cutout};
}
