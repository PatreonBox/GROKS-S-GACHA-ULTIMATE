// Coordinates use the card width as 100 units, so a drag has the same angle on screen and paper.
export const height=137.5;
const full=[[0,0],[100,0],[100,height],[0,height]];
const round=n=>Math.round(n*10)/10;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const area=poly=>Math.abs(poly.reduce((n,[x,y],i)=>{const [a,b]=poly[(i+1)%poly.length];return n+x*b-y*a;},0))/2;
const center=poly=>poly.reduce(([a,b],[x,y])=>[a+x/poly.length,b+y/poly.length],[0,0]);
export function contains(poly,x,y){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [ax,ay]=poly[i],[bx,by]=poly[j];
  if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
 }
 return inside;
}
function clean(points){
 const poly=points.map(([x,y])=>[round(x),round(y)]).filter(([x,y],i,list)=>{
  const prev=list[(i+list.length-1)%list.length];return x!==prev[0]||y!==prev[1];
 });
 // Tiny fibres are the first details to disappear when a scrap has been torn many times.
 while(poly.length>64){
  let best=Infinity,remove=0;
  for(let i=0;i<poly.length;i++){
   const a=poly[(i+poly.length-1)%poly.length],b=poly[i],c=poly[(i+1)%poly.length];
   const weight=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
   if(weight<best){best=weight;remove=i;}
  }
  poly.splice(remove,1);
 }
 return poly;
}
// Walk the existing perimeter between the two intersections. Both scraps share precisely the same seam.
export function splitPaper(poly,x,y,angle,seed=0){
 const r=angle*Math.PI/180,dx=Math.cos(r),dy=Math.sin(r),edges=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],da=(a[1]-y)*dx-(a[0]-x)*dy,db=(b[1]-y)*dx-(b[0]-x)*dy;
  if((da>0)===(db>0))continue;
  const t=da/(da-db),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  edges.push({i,p,d:(p[0]-x)*dx+(p[1]-y)*dy});
 }
 edges.sort((a,b)=>a.d-b.d);
 let hit;
 for(let i=0;i+1<edges.length;i+=2){
  if(edges[i+1].d-edges[i].d<1)continue;
  if(!hit||edges[i].d<=0&&edges[i+1].d>=0)hit=[edges[i],edges[i+1]];
 }
 if(!hit)return null;
 const [a,b]=hit,L=b.d-a.d,seam=[a.p],steps=seed?Math.max(2,Math.min(20,Math.round(L/3))):1;
 let noise=seed|0;
 for(let i=1;i<steps;i++){
  noise=(Math.imul(noise,1664525)+1013904223)>>>0;
  const u=i/steps,w=(noise/4294967296-.5)*Math.min(2.05,L*.045)*Math.sin(Math.PI*u);
  const p=[a.p[0]+dx*L*u-dy*w,a.p[1]+dy*L*u+dx*w];
  seam.push(contains(poly,...p)?p:[a.p[0]+dx*L*u,a.p[1]+dy*L*u]);
 }
 seam.push(b.p);
 const walk=(start,end,edge)=>{
  const out=[start.p];let i=(start.i+1)%poly.length;
  while(i!==(end.i+1)%poly.length){out.push(poly[i]);i=(i+1)%poly.length;}
  return clean([...out,...edge]);
 };
 const result=[walk(a,b,[...seam].reverse().slice(0,-1)),walk(b,a,seam.slice(0,-1))];
 return result.every(p=>p.length>=3&&area(p)>.3)?result:null;
}
const pristine=()=>({poly:full,dx:0,dy:0,turn:0});
export function fragments(mark){
 if(mark?.pieces?.length)return mark.pieces;
 if(mark?.condition!==3)return [pristine()];
 const c=mark.tearCorner||0,right=c===1||c===2,bottom=c>=2;
 return tearPieces([pristine()],{x:right?87:13,y:bottom?height-13:13,angle:right===bottom?-45:45},1);
}
export function tearPieces(pieces,{x,y,angle},count){
 let index=pieces.findIndex(piece=>contains(piece.poly,x,y));
 if(index<0)index=pieces.reduce((best,p,i)=>area(p.poly)>area(pieces[best].poly)?i:best,0);
 const piece=pieces[index],poly=piece.poly,c=center(poly);
 let split=splitPaper(poly,x,y,angle,count*2654435761);
 if(!split||split.some(p=>area(p)<Math.min(5,area(poly)*.12))){
  split=splitPaper(poly,c[0],c[1],angle+11,count);
  if(!split)split=splitPaper(poly,c[0],c[1],angle+89,count);
 }
 if(!split)return pieces;
 const total=area(poly),r=angle*Math.PI/180;
 const children=split.map(part=>{
  const [cx,cy]=center(part),side=Math.sign((cy-y)*Math.cos(r)-(cx-x)*Math.sin(r))||1;
  const kick=side*(1.7+2.8*(1-area(part)/total));
  return {poly:part,dx:round(clamp(piece.dx-Math.sin(r)*kick,-14,14)),dy:round(clamp(piece.dy+Math.cos(r)*kick,-17,17)),turn:round(clamp(piece.turn+kick*.8,-14,14))};
 });
 const next=[...pieces.slice(0,index),...children,...pieces.slice(index+1)];
 // Shavings smaller than the 24 largest pieces fall away. The remaining paper can still be torn again.
 if(next.length>24)next.splice(next.reduce((small,p,i)=>area(p.poly)<area(next[small].poly)?i:small,0),1);
 return next;
}
export function oldFolds(mark){
 const folds=[];
 for(const [i,amount] of (mark?.corners||[]).entries()){
  if(!amount)continue;
  const right=i===1||i===2,bottom=i>=2;
  folds.push({x:right?97:3,y:bottom?height-3:3,angle:right===bottom?-45:45,side:bottom?1:-1,
   inset:14,depth:Math.round(amount*(mark.condition>=2?56:34))});
 }
 return folds;
}
export function foldLine(fold){
 const r=fold.angle*Math.PI/180,nx=-Math.sin(r)*fold.side,ny=Math.cos(r)*fold.side;
 return {x:fold.x-nx*fold.inset,y:fold.y-ny*fold.inset,nx,ny};
}
export function foldedSurfaces(piece,folds){
 let faces=[{poly:piece.poly}];
 for(const fold of folds){
  const {x,y,nx,ny}=foldLine(fold);
  let idx=faces.findIndex(f=>contains(f.poly,fold.x,fold.y));
  if(idx<0)continue;
  const face=faces[idx],split=splitPaper(face.poly,x,y,fold.angle);
  if(!split)continue;
  faces.splice(idx,1,...split.map(poly=>{
   const c=center(poly),active=(c[0]-x)*nx+(c[1]-y)*ny>0;
   return {poly,fold:active?fold:face.fold};
  }));
 }
 return faces;
}
