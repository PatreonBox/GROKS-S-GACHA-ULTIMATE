// Coordinates use the card width as 100 units, so a drag has the same angle on screen and paper.
export const height=137.5;
const corner=3.8;
const oldOutline=[[corner,0],[100-corner,0],[98.9,1.1],[100,corner],[100,height-corner],[98.9,height-1.1],
 [100-corner,height],[corner,height],[1.1,height-1.1],[0,height-corner],[0,corner],[1.1,1.1]];
// Match the rounded print and stock walls, even on a large inspected card.
const full=[[100-corner,corner,-90],[100-corner,height-corner,0],[corner,height-corner,90],[corner,corner,180]]
 .flatMap(([cx,cy,start])=>Array.from({length:7},(_,i)=>{
  const angle=(start+i*15)*Math.PI/180;
  return [cx+corner*Math.cos(angle),cy+corner*Math.sin(angle)].map(n=>Number(n.toFixed(4)));
 }));
const factoryLines=[...[full,oldOutline].flatMap(poly=>poly.map((p,i)=>[p,poly[(i+1)%poly.length]])),
 [[0,0],[100,0]],[[100,0],[100,height]],[[100,height],[0,height]],[[0,height],[0,0]]];
const round=n=>Math.round(n*10)/10;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const area=poly=>Math.abs(poly.reduce((n,[x,y],i)=>{const [a,b]=poly[(i+1)%poly.length];return n+x*b-y*a;},0))/2;
const center=poly=>poly.reduce(([a,b],[x,y])=>[a+x/poly.length,b+y/poly.length],[0,0]);
export function contains(poly,x,y){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [ax,ay]=poly[i],[bx,by]=poly[j];
  if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
 }
 return inside;
}
// Facet boundaries on a hinge are internal. Only the perimeter has exposed stock.
function onSegment(p,a,b){
 const vx=b[0]-a[0],vy=b[1]-a[1],len=Math.hypot(vx,vy);
 if(!len)return false;
 const px=p[0]-a[0],py=p[1]-a[1],along=(px*vx+py*vy)/len;
 return along>=-.12&&along<=len+.12&&Math.abs(px*vy-py*vx)<=len*.12;
}
export function factoryEdge(a,b){
 return factoryLines.some(([p,q])=>onSegment(a,p,q)&&onSegment(b,p,q));
}
export function perimeterEdges(facet,piece){
 const edges=[];
 for(let i=0;i<facet.length;i++){
  const a=facet[i],b=facet[(i+1)%facet.length];
  if(facet===piece||piece.some((p,j)=>onSegment(a,p,piece[(j+1)%piece.length])&&onSegment(b,p,piece[(j+1)%piece.length])))
   edges.push({a,b,torn:!factoryEdge(a,b)});
 }
 return edges;
}
export const edgePath=edges=>edges.filter(e=>e.torn).map(({a,b})=>'M'+a.join(' ')+'L'+b.join(' ')).join('');
// The miniature keeps open tear lines. Simplifying a whole perimeter would cut across corners.
export function tearLines(polygons){
 const seen=new Set(),lines=[];
 for(const poly of polygons){
  let run=null;
  for(const {a,b,torn} of perimeterEdges(poly,poly)){
   const edge=[a.join(','),b.join(',')].sort().join('/');
   if(!torn||seen.has(edge)){run=null;continue;}
   if(!run){run=[a];lines.push(run);}
   run.push(b);seen.add(edge);
  }
 }
 return lines.map(line=>{
  const step=Math.max(1,Math.ceil((line.length-1)/20));
  return line.filter((_,i)=>i%step===0||i===line.length-1);
 });
}
// Pick an interior point even on a long concave scrap.
export function insidePoint(poly){
 const levels=[...new Set(poly.map(p=>p[1]))].sort((a,b)=>a-b);
 let best=0,point=poly[0];
 for(let j=1;j<levels.length;j++){
  const y=(levels[j]+levels[j-1])/2,xs=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];
   if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));
  }
  xs.sort((a,b)=>a-b);
  for(let k=1;k<xs.length;k+=2){
   const width=xs[k]-xs[k-1],score=width*Math.sqrt(levels[j]-levels[j-1]);
   if(score>best){best=score;point=[(xs[k]+xs[k-1])/2,y];}
  }
 }
 return {x:point[0],y:point[1]};
}
function clean(points,precision=round){
 const poly=points.map(([x,y])=>[precision(x),precision(y)]).filter(([x,y],i,list)=>{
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
export function splitPaper(poly,x,y,angle,seed=0,curve=0){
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
 const [a,b]=hit,L=b.d-a.d,seam=[a.p];
 if(seed){
  // Long fibres drift together. Short fibres fray independently along the same shared cut.
  let noise=seed>>>0;
  const random=()=>((noise=(Math.imul(noise,1664525)+1013904223)>>>0)/4294967296);
  const steps=clamp(Math.ceil(L/2.9),3,36),grip=clamp(-a.d/L,0,1);
  const grain=[random()-.5,random()-.5,random()-.5],stations=[];
  for(let i=1;i<steps;i++)if(Math.abs(i/steps-grip)>.28/steps)stations.push(i/steps);
  if(grip>.01&&grip<.99)stations.push(grip);
  stations.sort((p,q)=>p-q);
  for(const u of stations){
   const envelope=Math.sin(Math.PI*u)*Math.min(1,Math.abs(u-grip)*8);
   const drift=grain[0]*Math.sin(2*Math.PI*u)+grain[1]*Math.sin(3*Math.PI*u)+grain[2]*Math.sin(5*Math.PI*u);
   const bias=curve*.2*Math.sin(2*Math.PI*u);
   let w=envelope*(drift*Math.min(6,L*.1)+bias+(random()-.5)*Math.min(3,L*.08));
   const px=a.p[0]+dx*L*u,py=a.p[1]+dy*L*u;
   while(Math.abs(w)>.05&&!contains(poly,px-dy*w,py+dx*w))w*=.5;
   seam.push([px-dy*w,py+dx*w]);
  }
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
export function tearPieces(pieces,{x,y,angle,curve=0},count){
 const index=pieces.findIndex(piece=>contains(piece.poly,x,y));
 if(index<0)return pieces;
 const piece=pieces[index],poly=piece.poly,total=area(poly);
 const split=splitPaper(poly,x,y,angle,count*2654435761,curve);
 if(!split||split.some(p=>area(p)<Math.min(2,total*.08)))return pieces;
 const r=angle*Math.PI/180,nx=-Math.sin(r),ny=Math.cos(r);
 const centers=split.map(center);
 const sign=(centers[0][0]-centers[1][0])*nx+(centers[0][1]-centers[1][1])*ny>=0?1:-1;
 const children=split.map((part,i)=>{
  const share=1-area(part)/total,kick=(i?-sign:sign)*(1.65+5.2*share);
  return {poly:part,dx:round(clamp(piece.dx+nx*kick,-14,14)),dy:round(clamp(piece.dy+ny*kick,-17,17)),
   turn:round(clamp(piece.turn+kick*(.60+.82*share),-14,14))};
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
export function foldSegments(poly,fold){
 const line=foldLine(fold),crossings=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],da=distanceToLine(a[0],a[1],line),db=distanceToLine(b[0],b[1],line);
  if((da>0)===(db>0))continue;
  const f=da/(da-db);
  crossings.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]);
 }
 crossings.sort((a,b)=>(a[0]-b[0])*line.ny-(a[1]-b[1])*line.nx);
 const segments=[];
 for(let i=1;i<crossings.length;i+=2)segments.push([crossings[i-1],crossings[i]]);
 return segments;
}
const flatMap=[1,0,0, 0,1,0, 0,0,0];
const distanceToLine=(x,y,line)=>(x-line.x)*line.nx+(y-line.y)*line.ny;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>{const len=Math.hypot(...v)||1;return v.map(n=>n/len);};
const addMap=(a,b)=>a.map((v,i)=>v+b[i]);
function creaseShift(fold,line,gripMap){
 const r=fold.angle*Math.PI/180,turn=fold.depth*fold.side*Math.PI/180;
 const direction=(x,y)=>[0,1,2].map(i=>x*gripMap[i]+y*gripMap[i+3]);
 const axis=unit(direction(Math.cos(r),Math.sin(r))),normal=direction(line.nx,line.ny);
 const sideways=cross(axis,normal),parallel=axis.reduce((n,k,i)=>n+k*normal[i],0);
 const delta=normal.map((v,i)=>(1-Math.cos(turn))*(axis[i]*parallel-v)+Math.sin(turn)*sideways[i]);
 // Displacement is zero on the hinge. Neighbouring facets always meet even where creases cross.
 return [line.nx,line.ny,-line.x*line.nx-line.y*line.ny].flatMap(n=>delta.map(v=>v*n));
}
function creaseFaces(poly,line){
 const distances=poly.map(([x,y])=>distanceToLine(x,y,line));
 if(distances.every(d=>d>=-1e-5))return [[poly,true]];
 if(distances.every(d=>d<=1e-5))return [[poly,false]];
 const moving=[],still=[];
 for(let i=0;i<poly.length;i++){
  const j=(i+1)%poly.length,a=poly[i],b=poly[j],da=distances[i],db=distances[j];
  if(da>=0)moving.push(a);
  if(da<=0)still.push(a);
  if((da>0&&db<0)||(da<0&&db>0)){
   const t=da/(da-db),cut=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
   moving.push(cut);still.push(cut);
  }
 }
 // Keep the shared hinge in the exact coordinates used by its transform.
 const precise=n=>Math.round(n*100000)/100000;
 return [[clean(still,precise),false],[clean(moving,precise),true]].filter(([points])=>points.length>=3&&area(points)>.05);
}
export function preparePaperFolds(piece,folds,inside){
 let faces=[{poly:piece.poly,map:flatMap,fold:null}];
 const creases=[];
 function apply(fold,save){
  if(fold.region){
   inside??=insidePoint(piece.poly);
   if(!contains(fold.region,inside.x,inside.y))return faces;
  }
  const line=foldLine(fold);
  let gripMap=flatMap;
  for(const prior of creases)if(distanceToLine(fold.x,fold.y,prior.line)>0)gripMap=addMap(gripMap,prior.shift);
  const shift=creaseShift(fold,line,gripMap);
  if(save)creases.push({line,shift});
  const next=[];
  for(const face of faces){
   for(const [poly,moving] of creaseFaces(face.poly,line)){
    next.push(!moving&&poly===face.poly?face:{poly,map:moving?addMap(face.map,shift):face.map,fold:moving?fold:face.fold});
   }
  }
  return next;
 }
 for(const fold of folds)faces=apply(fold,true);
 return {faces,flex:fold=>apply(fold,false)};
}
export function foldedSurfaces(piece,folds,inside){return preparePaperFolds(piece,folds,inside).faces;}
// A normalized crease map becomes a CSS 3D transform at the zoom-independent size of the physical print.
export function facetMatrix(map,width){
 const u=map.slice(0,3),v=map.slice(3,6),normal=unit(cross(u,v)),offset=map.slice(6).map(n=>n*width/100);
 return 'matrix3d('+[...u,0,...v,0,...normal,0,...offset,1].join(',')+')';
}
