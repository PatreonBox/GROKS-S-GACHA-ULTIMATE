import {playableCard,readyCardArtwork} from './card-frame.js';
import {cardBackMark} from './card-print.js';
import {cardRarity} from './card-rarity.js';
import {copyCondition,copyProgress,editionOf,finishOf} from './card-copies.js';
import {finishClass} from './card-finishes.js';
import {ownedPrintStats} from './battle-engine.js';
import {height,contains,area,insidePoint,perimeterEdges,edgePath,preparePaperFolds,facetMatrix,fragments,oldFolds} from './paper-geometry.js';

const percent=n=>Number(n.toFixed(3))+'%';
const mask=(poly,flip)=>'polygon('+poly.map(([x,y])=>percent(flip?100-x:x)+' '+percent(y/height*100)).join(',')+')';
const probes='<i class="paper-probe tl"></i><i class="paper-probe tr"></i><i class="paper-probe bl"></i><i class="paper-probe br"></i>';
const fibreStrip=side=>'<svg class="paper-fibres '+side+'" viewBox="0 0 100 137.5" preserveAspectRatio="none" aria-hidden="true">'+
 '<path class="pulp-shadow"/><path class="pulp-edge"/><path class="pulp-fuzz"/></svg>';
function drawEdges(node,facet,piece){
 const signature=facet.poly.map(p=>p.join(',')).join(' ');
 if(node.edgeSignature===signature&&node.edgePiece===piece)return;
 node.edgeSignature=signature;node.edgePiece=piece;
 const edges=perimeterEdges(facet.poly,piece.poly),rim=node.querySelector('.paper-rim');
 edges.forEach(({a,b,torn},i)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  let wall=rim.children[i];
  if(!wall){wall=document.createElement('i');rim.append(wall);}
  wall.className=torn?'paper-edge raw':'paper-edge';
  const facing=(dy+.3*dx)/length,tint=facing<0?'0 0 0':'255 255 255';
  wall.style.cssText='left:'+percent(a[0])+';top:'+percent(a[1]/height*100)+';width:calc('+percent(length)+' + .12px);'+
   '--edge-angle:'+Math.atan2(dy,dx)+'rad;--edge-shade:rgb('+tint+' / '+(.18*Math.abs(facing)).toFixed(2)+')';
 });
 while(rim.children.length>edges.length)rim.lastElementChild.remove();
 const path=edgePath(edges);
 node.classList.toggle('raw-rim',Boolean(path));
 if(path)for(const stroke of node.querySelectorAll('.paper-fibres path'))stroke.setAttribute('d',path);
}
// Invert the perspective projection of each visible piece, including its back and lifted folds.
function projection(node){
 const [a,b,c,d]=Array.from(node.querySelectorAll('.paper-probe'),p=>p.getBoundingClientRect());
 const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y;
 if(bx*cy-by*cx<=.01)return null; // The reverse print faces the other way.
 const ex=d.x-b.x-c.x+a.x,ey=d.y-b.y-c.y+a.y;
 const det=(b.x-d.x)*(c.y-d.y)-(c.x-d.x)*(b.y-d.y);
 if(Math.abs(det)<.01)return null;
 const g=(ex*(c.y-d.y)-ey*(c.x-d.x))/det,h=((b.x-d.x)*ey-(b.y-d.y)*ex)/det;
 return (px,py)=>{
  const j=bx+g*(b.x-px),k=cx+h*(c.x-px),l=by+g*(b.y-py),m=cy+h*(c.y-py),den=j*m-k*l;
  if(Math.abs(den)<.01)return null;
  return {x:100*((px-a.x)*m-k*(py-a.y))/den,y:height*(j*(py-a.y)-(px-a.x)*l)/den};
 };
}

export function paperModel(orbit){
 const template=document.createElement('template');
 const mint={};
 let lastMark,pieces=[],pivots=[],resting=[],surfaces=[],nodes=[],activeCopy=null;
 let width=0,lastPreview,paintedWidth=0;
 function setArtwork(key,front,back){
  if(key===activeCopy)return;
  template.innerHTML='<div class="paper-piece"><div class="paper-side paper-front">'+front+probes+'</div><div class="paper-side paper-back">'+back+probes+'</div>'+
   '<span class="paper-rim" aria-hidden="true"></span><i class="paper-shade"></i>'+fibreStrip('face-fibres')+fibreStrip('back-fibres')+'</div>';
  activeCopy=key;orbit.replaceChildren();nodes=[];paintedWidth=0;
 }
 function setPrint(card,w,key,cover){
  const printKey=[card.id,key,copyCondition(card,key),JSON.stringify(copyProgress(card,w,key)||{})].join('/');
  if(printKey!==activeCopy){
   const row=card.row,finish=finishOf(key),rarity=cardRarity(row,row[10]);
   const face=playableCard({...card,paper:undefined,paperCopies:undefined,finish,edition:editionOf(key)},cover,{stats:ownedPrintStats(card,w,key),eager:true,artSize:'high',classes:'inspected-print'});
   const back='<span class="gd-card-back inspected-back '+finishClass(finish)+'" data-finish="'+finish+'" data-card-rarity="'+rarity.id+'">'+cardBackMark({id:card.id,difficulty:row[6],row,finish},rarity)+'</span>';
   setArtwork(printKey,face,back);
  }
  setPaper(card.prints?.[key]);
 }
 function setPaper(marks=mint){
  if(lastMark===marks)return;
  lastMark=marks;pieces=fragments(marks);
  const stored=[...oldFolds(marks),...(marks.folds||[])].slice(-4);
  resting=pieces.map(piece=>preparePaperFolds(piece,stored));
  orbit.classList.toggle('creased-stock',resting.some(paper=>paper.faces.some(facet=>facet.fold)));
  paintedWidth=0;
  pivots=pieces.map(({poly})=>{
   const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
   return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];
  });
 }
 function resize(value){
  width=Math.round(value);
 }
 function render(preview=null){
  if(!width||paintedWidth===width&&lastPreview===preview)return;
  lastPreview=preview;paintedWidth=width;surfaces=[];
  const creasing=Boolean(preview||orbit.classList.contains('creased-stock'));
  orbit.classList.toggle('folding-stock',creasing);
  for(const [index,piece] of pieces.entries()){
   const flex=preview&&(!preview.region||preview.region===piece.poly);
   const facets=flex?resting[index].flex(preview):resting[index].faces;
   for(const facet of facets){
    const i=surfaces.length;surfaces.push({facet,piece});
    let n=nodes[i];
    if(!n){
     n=template.content.firstElementChild.cloneNode(true);nodes.push(n);orbit.append(n);
     for(const img of n.querySelectorAll('[data-card-artwork]'))if(img.complete)readyCardArtwork(img);
    }
    if(n.hidden)n.hidden=false;
    if(n.paperFacet===facet&&n.paperPiece===piece&&n.paperWidth===width)continue;
    n.paperFacet=facet;n.paperPiece=piece;n.paperWidth=width;
    n.style.setProperty('--cut',mask(facet.poly,false));n.style.setProperty('--reverse',mask(facet.poly,true));
    const [cx,cy]=pivots[index];
    let transform='translate('+percent(piece.dx)+','+percent(piece.dy/height*100)+')';
    if(pieces.length>1){
     transform+=' translate('+percent(cx)+','+percent(cy/height*100)+') rotateZ('+piece.turn+'deg) rotateX('+piece.dy*.5+
      'deg) rotateY('+(-piece.dx*.5)+'deg) translate('+percent(-cx)+','+percent(-cy/height*100)+')';
    }
    transform+=' '+facetMatrix(facet.map,width);
    const fold=facet.fold;
    n.classList.toggle('has-paper-shade',Boolean(fold));
    if(fold){
     n.style.setProperty('--crease',Math.min(.54,Math.abs(fold.depth)/135));
     n.style.setProperty('--light',fold.depth<0?'#160b13':'#ffe9bc');
     n.style.setProperty('--sweep',fold.angle+90+'deg');
    }
    n.style.transform=transform;
    drawEdges(n,facet,piece);
   }
  }
  while(nodes.length>surfaces.length+3)nodes.pop().remove();
  for(let i=surfaces.length;i<nodes.length;i++)nodes[i].hidden=true;
 }
 function hit(px,py){
  if(!nodes.length)return null;
  const camera=new DOMMatrixReadOnly(getComputedStyle(orbit).transform),h=orbit.offsetHeight;
  const half=new DOMMatrixReadOnly(getComputedStyle(nodes[0].firstElementChild).transform).m43;
  let closest=null,best=-Infinity;
  // Pick the nearest *printed polygon*. Transparent bounds of folded layers can overlap several scraps.
  for(const [i,{facet,piece}] of surfaces.entries()){
   const node=nodes[i];
   for(const side of node.querySelectorAll(':scope>.paper-side')){
    const map=projection(side),back=side.classList.contains('paper-back');
    if(!map)continue;
    const project=(x,y)=>{const p=map(x,y);return p&&back?{x:100-p.x,y:p.y}:p;};
    const p=project(px,py);
    if(!p||!contains(facet.poly,p.x,p.y))continue;
    const matrix=new DOMMatrixReadOnly(getComputedStyle(node).transform);
    const q=matrix.transformPoint({x:p.x*width/100,y:p.y*h/height,z:back?-half:half});
    const z=camera.transformPoint({x:q.x-width/2,y:q.y-h/2,z:q.z}).z;
    if(z>best){best=z;closest={...p,project,region:pieces.length>1?piece.poly:undefined};}
   }
  }
  return closest;
 }
 function midpoint(){
  const largest=pieces.reduce((a,b)=>area(b.poly)>area(a.poly)?b:a);
  return insidePoint(largest.poly);
 }
 return {setPrint,setArtwork,setPaper,resize,render,hit,midpoint};
}
