import {playableCard} from './card-frame.js';
import {cardBackMark} from './card-print.js';
import {cardRarity} from './card-rarity.js';
import {editionOf,finishOf,copyProgress} from './card-copies.js';
import {finishClass} from './card-finishes.js';
import {statsFor} from './battle-engine.js';
import {height,contains,foldedSurfaces,foldLine,fragments,oldFolds} from './paper-geometry.js';

const percent=n=>Number(n.toFixed(3))+'%';
const mask=(poly,flip)=>'polygon('+poly.map(([x,y])=>percent(flip?100-x:x)+' '+percent(y/height*100)).join(',')+')';
const probes='<i class="paper-probe tl"></i><i class="paper-probe tr"></i><i class="paper-probe bl"></i><i class="paper-probe br"></i>';
// Invert the perspective projection of each visible piece, including its back and lifted folds.
function projection(node){
 const [a,b,c,d]=Array.from(node.querySelectorAll('.paper-probe'),p=>p.getBoundingClientRect());
 const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y;
 const ex=d.x-b.x-c.x+a.x,ey=d.y-b.y-c.y+a.y;
 const det=(b.x-d.x)*(c.y-d.y)-(c.x-d.x)*(b.y-d.y);
 if(Math.abs(det)<.01)return null;
 const g=(ex*(c.y-d.y)-ey*(c.x-d.x))/-det,h=((b.x-d.x)*ey-(b.y-d.y)*ex)/-det;
 return (px,py)=>{
  const j=bx+g*(b.x-px),k=cx+h*(c.x-px),l=by+g*(b.y-py),m=cy+h*(c.y-py),den=j*m-k*l;
  if(Math.abs(den)<.01)return null;
  return {x:100*((px-a.x)*m-k*(py-a.y))/den,y:height*(j*(py-a.y)-(px-a.x)*l)/den};
 };
}

export function paperModel(orbit){
 const template=document.createElement('template');
 let marks={},pieces=[],surfaces=[],nodes=[],activeCopy=null;
 function setPrint(card,w,key,cover){
  const printKey=[card.id,key,JSON.stringify(copyProgress(card,w,key)||{})].join('/');
  if(printKey!==activeCopy){
   const row=card.row,finish=finishOf(key),rarity=cardRarity(row,row[10]);
   const face=playableCard({...card,finish,edition:editionOf(key)},cover,{stats:statsFor(row,copyProgress(card,w,key)),eager:true,classes:'inspected-print'});
   const back='<span class="gd-card-back inspected-back '+finishClass(finish)+'" data-finish="'+finish+'" data-card-rarity="'+rarity.id+'">'+cardBackMark({id:card.id,difficulty:row[6]},rarity)+'</span>';
   template.innerHTML='<div class="paper-piece"><div class="paper-side paper-front">'+face+'</div><div class="paper-side paper-back">'+back+'</div>'+
    '<i class="paper-shade"></i><svg class="paper-fibres" viewBox="0 0 100 137.5" preserveAspectRatio="none" aria-hidden="true"><path/></svg>'+probes+'</div>';
   activeCopy=printKey;orbit.replaceChildren();nodes=[];
  }
  marks=card.prints?.[key]||{};pieces=fragments(marks);
 }
 function render(preview){
  const stored=[...oldFolds(marks),...(marks.folds||[])].slice(-4);
  surfaces=[];
  for(const piece of pieces){
   const folds=preview?[...stored,preview]:stored;
   for(const facet of foldedSurfaces(piece,folds)){
    const i=surfaces.length;surfaces.push(facet);
    let n=nodes[i];
    if(!n){
     n=template.content.firstElementChild.cloneNode(true);nodes.push(n);orbit.append(n);
     for(const img of n.querySelectorAll('[data-playable-cover]'))if(img.complete&&img.naturalWidth)img.classList.add('ready');
    }
    n.hidden=false;
    n.style.setProperty('--cut',mask(facet.poly,false));n.style.setProperty('--reverse',mask(facet.poly,true));
    let transform='translate('+percent(piece.dx)+','+percent(piece.dy/height*100)+') translate(50%,50%) rotateZ('+piece.turn+'deg) translate(-50%,-50%)';
    const fold=facet.fold;
    if(fold){
     const hinge=foldLine(fold),r=fold.angle*Math.PI/180;
     transform+=' translate('+percent(hinge.x)+','+percent(hinge.y/height*100)+') rotate3d('+Math.cos(r)+','+Math.sin(r)+',0,'+fold.depth*fold.side+'deg) translate('+percent(-hinge.x)+','+percent(-hinge.y/height*100)+')';
     n.style.setProperty('--crease',Math.min(.54,Math.abs(fold.depth)/135));
     n.style.setProperty('--light',fold.depth<0?'#160b13':'#ffe9bc');
     n.style.setProperty('--sweep',fold.angle+90+'deg');
    }else n.style.setProperty('--crease','0');
    n.style.transform=transform;
    const path=n.querySelector('.paper-fibres path');
    const draw=pieces.length>1?'M'+piece.poly.map(p=>p.join(' ')).join('L')+'Z':'';
    if(path.getAttribute('d')!==draw)path.setAttribute('d',draw);
   }
  }
  for(let i=surfaces.length;i<nodes.length;i++)nodes[i].hidden=true;
 }
 function hit(px,py){
  for(let i=surfaces.length-1;i>=0;i--){
   const project=projection(nodes[i]),p=project?.(px,py);
   if(p&&contains(surfaces[i].poly,p.x,p.y))return {...p,project};
  }
  return null;
 }
 function midpoint(){
  const p=pieces.reduce((a,b)=>b.poly.length>a.poly.length?b:a,pieces[0]).poly;
  for(const frac of [.5,.4,.6,.25,.75]){
   const x=p.reduce((n,pt)=>n+pt[0]/p.length,0),ys=p.map(pt=>pt[1]);
   const y=Math.min(...ys)+(Math.max(...ys)-Math.min(...ys))*frac;
   if(contains(p,x,y))return {x,y};
  }
  return {x:50,y:height/2};
 }
 return {setPrint,render,hit,midpoint};
}
