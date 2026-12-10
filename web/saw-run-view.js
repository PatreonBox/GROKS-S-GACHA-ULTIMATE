import {drawDrillBlock} from './drill-block.js';
import {paintDrillDeath} from './drill-appearance.js';
import {drillDepth,drillViewScale,sawRadius,sawWheelDepth} from './drill-physics.js';
import {sawRunBarriers,sawRunRoad} from './saw-run-physics.js';

const ledge='#123d5c',rail='#6df4f1';
const barrierColors=['#a9d9f4','#2a526d','#112537'];
const tunnelColors=['#9ff8ed','#287688','#112c44'];
const laserColors=['#ff777b','#9a1935','#401226'];

function paintRoad(g,course,texture,floor){
 const {start,step,view}=course,first=Math.floor((start-210)/step);
 const side=(p,sign,z=0)=>[p.x+sign*p.edge,p.y,p.z+z];
 let previous=view(first*step);
 for(let n=first+1;;n++){
  const next=view(n*step);
  const top=[side(previous,-1),side(previous,1),side(next,1),side(next,-1)];
  if(texture){
   const near=(n-1)/2,far=n/2;
   g.picture(texture,top,floor,[[0,near],[2,near],[2,far],[0,far]]);
  }else g.surface(top,floor,{light:1});
  for(const dir of [-1,1]){
   g.surface([side(previous,dir),side(next,dir),side(next,dir,-37),side(previous,dir,-37)],ledge);
   const inset=p=>[p.x+dir*(p.edge-5),p.y,p.z+.6];
   g.surface([side(previous,dir,.6),side(next,dir,.6),inset(next),inset(previous)],rail,{light:n%4===0?1:.65});
  }
  if(next.y<-drillDepth)break;
  previous=next;
 }
}

function blockRow(g,point,left,right,height,depth,colors,skew,bright){
 const tiles=Math.max(1,Math.ceil((right-left)/56)),width=(right-left)/tiles;
 for(let i=0;i<tiles;i++)drawDrillBlock(g,point.x+left+(i+.5)*width,point.y,point.z+height/2,width,depth,height,
  i===0,i===tiles-1,{colors,skew,light:bright?1:undefined});
}

function paintStructure(g,run,course,row,reduced){
 const {view,scale,start}=course,p=view(row.distance),d=row.depth*scale;
 const behind=view(row.distance+row.depth/2),ahead=view(row.distance-row.depth/2);
 const skew=(ahead.x-behind.x)/2;
 const barriers=sawRunBarriers(run,row,run.time);
 const tunnel=row.type==='tunnel';
 for(const {left,right,height,laser} of barriers){
  blockRow(g,p,left,right,height,d,laser?laserColors:tunnel?tunnelColors:barrierColors,skew,laser);
  if(laser){
   const faceY=p.y+d/2+1,mid=p.x+(left+right)/2;
   g.beam([p.x+left+skew,faceY,p.z+height*.68],[p.x+right+skew,faceY,p.z+height*.68],4,'#fff4e4',{light:1});
   g.beam([p.x-p.edge,faceY,p.z+1.5],[p.x+p.edge,faceY,p.z+1.5],2,'#8b465e',{light:.78});
   if(!reduced&&row.distance<start+1400)g.box(mid,p.y,p.z+height/2,right-left+13,d+12,height+12,'#ff354d',{light:1,alpha:.15});
   for(const dir of [-1,1])drawDrillBlock(g,p.x+dir*(p.edge+19),p.y,p.z-15,38,d,30,true,true,{colors:laserColors,skew});
  }
 }
 if(tunnel){
  const [left,right]=barriers;
  const roof={...p,z:p.z+left.height};
  blockRow(g,roof,left.right-37,right.left+37,31,d,tunnelColors,skew,false);
  g.beam([p.x+left.right-16,p.y+d/2+1,roof.z+16],[p.x+right.left+16,p.y+d/2+1,roof.z+16],3,'#aaffef',{light:1});
 }
}

function paintTrestles(g,{view,start,scale}){
 const spacing=485;
 for(let at=Math.ceil((start-155)/spacing)*spacing;(at-start)*scale<drillDepth;at+=spacing){
  const {x,y,z,edge}=view(at);
  for(const side of [-1,1]){
   const bank=x+side*(edge-20);
   drawDrillBlock(g,bank,y,z-72,65,52,81,true,true,{colors:barrierColors});
   drawDrillBlock(g,bank,y,z-137,47,43,49,true,true,{colors:tunnelColors});
   g.beam([bank,y+26,z-53],[bank,y+26,z-97],3,rail,{light:1});
  }
  g.beam([x-edge+26,y,z-83],[x+edge-26,y,z-83],9,'#224c69');
 }
}

function paintBlade(g,sprites,x,y,z,heading,bank,spin,scale=1){
 const radius=sawRadius*scale,depth=sawWheelDepth*scale;
 const pitch=-heading,roll=Math.PI/2+bank;
 const face={pitch,roll,yaw:spin,segments:32};
 const skin=sprites.cubeColor||'#65f6e1';
 g.ring(x,y,z,radius,0,depth,'#d0e2eb',{...face,teeth:true});
 const u=[Math.sin(pitch)*Math.sin(roll),Math.cos(pitch),Math.sin(pitch)*Math.cos(roll)];
 const v=[-Math.cos(roll),0,Math.sin(roll)];
 const normal=[Math.cos(pitch)*Math.sin(roll),-Math.sin(pitch),Math.cos(pitch)*Math.cos(roll)];
 const position=(h,dx=0,dy=0)=>[x,y,z].map((n,i)=>n+normal[i]*h+u[i]*dx+v[i]*dy);
 for(const side of [-1,1]){
  const hubDepth=side*(depth/2+.75*scale);
  g.ring(...position(hubDepth),radius*.73,radius*.56,1.7*scale,'#526e84',face);
  g.ring(...position(hubDepth),radius*.45,0,2.5*scale,'#132b41',{...face,segments:18});
  g.ring(...position(hubDepth+side*scale),radius*.46,radius*.36,1.8*scale,skin,{...face,segments:18,light:1});
  const size=radius*.33;
  const art=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>position(hubDepth+side*2.1*scale,a*size*side,b*size));
  g.picture(sprites.portrait,art);
 }
}

export function paintSawRun(g,run,pace,texture,floor,sprites,{reduced,deathAge}){
 const {dist:start,trackSeed,x,time}=run,scale=drillViewScale(pace.speed);
 const origin=sawRunRoad(start,trackSeed);
 function view(distance){
  const road=sawRunRoad(distance,trackSeed);
  return {x:road.x-origin.x,y:(start-distance)*scale,z:road.z-origin.z,edge:road.edge};
 }
 const course={view,start,scale,step:94/scale};
 paintRoad(g,course,texture,floor);
 paintTrestles(g,course);
 for(const gate of run.gates)for(const row of gate.rows){
  const distance=(row.distance-start)*scale;
  if(distance>=-170&&distance<=drillDepth)paintStructure(g,run,course,row,reduced);
 }
 const heading=Math.atan2((view(start+12).x-view(start-12).x)/24+.34*run.v/pace.speed,scale);
 const bank=Math.max(-.16,Math.min(.16,run.v*.00039));
 const spin=time===0?0:-start/sawRadius;
 if(!run.failed)paintBlade(g,sprites,x,0,sawRadius,heading,bank,spin);
 else if(run.failure==='fall'&&!reduced){
  const age=deathAge??0;
  if(age<.69)paintBlade(g,sprites,x+Math.sign(x)*age*101,-age*208,sawRadius-490*age**2,heading,bank+age*2.6,spin-age*18,1-age*.39);
 }else paintDrillDeath(g,x,sawRadius,deathAge??0,sprites.cubeColor,reduced);
}
