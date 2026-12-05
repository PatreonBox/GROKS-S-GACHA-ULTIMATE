import {houseGeometry} from '../web/kingdom-house-layout.js';
import {buildingFootprint,campfireKind,insideFootprint,towerFootprint,towerPlot} from '../web/kingdom-rules.js';

const steps=[[1,0],[-1,0],[0,1],[0,-1]];
const within=({x,z},box)=>x>=box.left&&x<=box.right&&z>=box.back&&z<=box.front;
const boxAround=(x,z,r)=>({left:x-r,right:x+r,back:z-r,front:z+r});
const padded=(box,n)=>({left:box.left-n,right:box.right+n,back:box.back-n,front:box.front+n});
const gridSize=.5;

export function kingdomNavigation(bounds,buildings,trees,construction){
 const walkable=padded(bounds,4);
 const left=Math.floor(walkable.left),back=Math.floor(walkable.back);
 const width=Math.ceil((walkable.right-left)/gridSize)+1,depth=Math.ceil((walkable.front-back)/gridSize)+1;
 const treeSpots=trees.filter(([x,z])=>within({x,z},walkable));
 const obstacles=[padded(towerFootprint,construction?1.04:.66),
  ...buildings.map(item=>buildingFootprint(item,.70)),...treeSpots.map(([x,z])=>boxAround(x,z,.77))];
 const position=index=>({x:left+index%width*gridSize,z:back+Math.floor(index/width)*gridSize});
 const passable=point=>within(point,walkable)&&!obstacles.some(box=>insideFootprint(point,box));
 const blocked=new Uint8Array(width*depth);
 for(let i=0;i<blocked.length;i++){
  const point=position(i);
  blocked[i]=Number(!passable(point));
 }
 function index(x,z){
  const column=Math.round((x-left)/gridSize),row=Math.round((z-back)/gridSize);
  return column>=0&&column<width&&row>=0&&row<depth?row*width+column:-1;
 }
 function nearest({x,z},owned=false,available){
  const tied=index(x,z);
  const usable=cell=>{
   if(cell<0||blocked[cell])return false;
   const point=position(cell);
   return (!owned||within(point,bounds))&&(!available||available(point));
  };
  if(usable(tied))return tied;
  let closest=-1,distance=Infinity;
  for(let dz=-8;dz<=8;dz++)for(let dx=-8;dx<=8;dx++){
   const cell=index(x+dx*gridSize,z+dz*gridSize);
   if(dx*dx+dz*dz>=distance||!usable(cell))continue;
   closest=cell;distance=dx*dx+dz*dz;
  }
  return closest;
 }
 function clear(a,b,available){
  const count=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*6));
  for(let i=0;i<=count;i++){
   const t=i/count;
   const point={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
   if(!passable(point)||(i>0&&available&&!available(point)))return false;
  }
  return true;
 }
 function route(start,target,owned=false,available){
  const visible=(a,b)=>clear(a,b,available);
  if(visible(start,target))return {recovery:null,points:[target]};
  const first=nearest(start,owned,available),last=nearest(target,owned,available);
  if(first<0||last<0)return null;
  const begin=position(first),end=position(last);
  const recovery=passable(start)?null:begin;
  const exactEnd=passable(target)&&(!available||available(target))&&visible(end,target);
  if(visible(recovery||start,end))return {recovery,points:exactEnd?[end,target]:[end]};
  const parent=new Int32Array(blocked.length).fill(-1),queue=new Int32Array(blocked.length);
  let head=0,tail=1;
  parent[first]=first;queue[0]=first;
  while(head<tail&&parent[last]===-1){
   const here=queue[head++],point=position(here);
   for(const [x,z] of steps){
    const next=index(point.x+x*gridSize,point.z+z*gridSize);
    if(next<0||blocked[next]||parent[next]!==-1)continue;
    if(owned&&!within(position(next),bounds)||!visible(point,position(next)))continue;
    parent[next]=here;queue[tail++]=next;
   }
  }
  if(parent[last]===-1)return null;
  const trail=[];
  for(let cell=last;cell!==first;cell=parent[cell])trail.push(position(cell));
  trail.push(begin);trail.reverse();
  const points=[];
  let origin=recovery||start,step=0;
  while(step<trail.length){
   let lastVisible=trail.length-1;
   while(lastVisible>step&&!visible(origin,trail[lastVisible]))lastVisible--;
   if(!visible(origin,trail[lastVisible]))return null;
   origin=trail[lastVisible];points.push(origin);step=lastVisible+1;
  }
  if(exactEnd)points.push(target);
  return {recovery,points};
 }
 const targets={
  trail:[],
  meadow:[{x:bounds.left*.63,z:bounds.front*.73},{x:bounds.right*.73,z:bounds.back*.54},{x:bounds.right*.7,z:bounds.front*.72},
   {x:bounds.left*.72,z:bounds.back*.55},{x:bounds.right*.21,z:bounds.back*.82},{x:bounds.left*.18,z:bounds.front*.84}],
  tower:[{x:towerPlot.x-2.8,z:2.6,look:towerPlot},{x:towerPlot.x+2.8,z:-1.6,look:towerPlot}],
  tree:treeSpots.map(([x,z])=>{
   const inward=Math.max(1,Math.hypot(x,z));
   return {x:x-x*1.65/inward,z:z-z*1.65/inward,look:{x,z}};
  }),
  housing:[],production:[],campfire:[]
 };
 for(const building of buildings){
  if(building.kind===campfireKind){
   for(let i=0;i<6;i++){
    const angle=i*Math.PI/3,point={x:building.x+2.35*Math.cos(angle),z:building.z+2.35*Math.sin(angle),look:building};
    if(passable(point))targets.campfire.push(point);
   }
   continue;
  }
  const front=building.rotation*Math.PI/2,category=(building.kind||'house')==='house'?'housing':'production';
  const dx=Math.sin(front),dz=Math.cos(front);
  const at=distance=>({x:building.x+dx*distance,z:building.z+dz*distance});
  const entry=category==='housing'?houseGeometry(building.level).entry:null;
  if(!entry){
   const {w,d}=buildingFootprint(building,.94);
   for(const [forward,side] of [[d,0],[0,w],[-d,0],[0,-w]]){
    const point={x:building.x+dx*forward+dz*side,z:building.z+dz*forward-dx*side,look:building};
    if(passable(point))targets.production.push(point);
   }
   continue;
  }
  const approach={...at(entry.approach),look:building};
  approach.home={id:building.id,dx,dz,approach:at(entry.approach),threshold:at(entry.front),inside:at(entry.inside),building,entry,
   obstacles:[padded(towerFootprint,construction?.97:.48),...buildings.filter(item=>item!==building).map(item=>buildingFootprint(item,.52)),
    ...treeSpots.map(([x,z])=>boxAround(x,z,.64))]};
  targets[category].push(approach);
 }
 function porchClear(home,a,b,available){
  const count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*6));
  for(let i=0;i<=count;i++){
   const t=i/count,point={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
   if(home.obstacles.some(box=>insideFootprint(point,box))||i>0&&available&&!available(point))return false;
  }
  return true;
 }
 function homeRoute(start,target,available){
  const path=route(start,target,false,available);
  if(!path)return null;
  const {building,approach,inside,dx,dz,entry}=target.home;
  const end=path.points.at(-1);
  if((end.x-building.x)*dx+(end.z-building.z)*dz<entry.front+.74)return null;
  if(!porchClear(target.home,end,approach,available)||!porchClear(target.home,approach,inside,available))return null;
  path.points.push(approach);
  return path;
 }
 // Through the door first, then around a resident standing on the front step.
 function porchExit(start,home,available){
  const {building,dx,dz,approach}=home;
  const depth=(start.x-building.x)*dx+(start.z-building.z)*dz;
  const outside=houseGeometry(building.level).size.depth/2+.12;
  const gate=depth<outside?{x:building.x+dx*outside,z:building.z+dz*outside}:start;
  if(!porchClear(home,start,gate,available))return null;
  for(const side of [0,1.6,-1.6,2.4,-2.4]){
   const end={x:approach.x+dz*side,z:approach.z-dx*side};
   if(!passable(end)||!available(end))continue;
   const route=gate===start?[]:[gate];
   if(!porchClear(home,gate,end,available)){
    const corner={x:gate.x+dz*side,z:gate.z-dx*side};
    if(!side||!porchClear(home,gate,corner,available)||!porchClear(home,corner,end,available))continue;
    route.push(corner);
   }
   return [...route,end];
  }
  return null;
 }
 function spawnPoint(point,available,owned=true){
  const index=nearest(point,owned,available);
  if(index>=0)return position(index);
  if(available){
   const free=blocked.findIndex((cell,i)=>!cell&&(!owned||within(position(i),bounds))&&available(position(i)));
   if(free>=0)return position(free);
  }
  const open=blocked.indexOf(0);
  return open>=0?position(open):point;
 }
 return {route,homeRoute,porchExit,targets,clear,passable,spawnPoint};
}
