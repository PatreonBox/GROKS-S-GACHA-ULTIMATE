// A miniature print shows the same corner and crease direction as the movable card.
export function paperScars(mark){
 if(!mark?.condition)return {attrs:'',art:''};
 const torn=mark.condition===3?mark.tearCorner:-1;
 const lines=(mark.corners||[]).map((fold,i)=>{
  if(!fold&&i!==torn)return '';
  const flipX=i===1||i===2,flipY=i>=2;
  const transform='translate('+(flipX?100:0)+' '+(flipY?137.5:0)+') scale('+(flipX?-1:1)+' '+(flipY?-1:1)+')';
  const depth=Math.min(.66,.15+Math.abs(fold||0)*.48);
  return '<g transform="'+transform+'" opacity="'+depth+'"><path d="M0 27 27 0H0Z" fill="'+(fold<0?'#332637':'#dbcfb7')+'"/>'+
   '<path d="M0 27 27 0" fill="none" stroke="#352824" stroke-width="1.3"/><path d="M0 28 28 0" fill="none" stroke="#fff0d0" stroke-width=".55"/></g>';
 }).join('');
 return {attrs:torn>=0?' data-torn="'+torn+'"':'',art:'<svg class="paper-scars" aria-hidden="true" viewBox="0 0 100 137.5" preserveAspectRatio="none">'+lines+'</svg>'};
}
