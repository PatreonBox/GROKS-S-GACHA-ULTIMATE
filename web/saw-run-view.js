import {drawDrillBlock} from './drill-block.js';
import {paintDrillDeath} from './drill-appearance.js';
import {drillDepth,sawRadius} from './drill-physics.js';
import {sawRunBarriers,sawRunRoad,sawRunRotor} from './saw-run-physics.js';

const deck='#294c73',panel='#142844',ledge='#142c4b',rail='#67eee3';
const barriers=['#c3ebff','#355c88','#142543'];
const tunnel=['#aefcee','#2e8496','#163756'];
const laser=['#ff9090','#b92044','#50132d'];
const supports=['#638eb2','#203d65','#142746'];
const lit={light:1};
const rowStep=86;

function paintRoad(g,texture,run,dist,rear,far){
 const edge=at=>sawRunRoad(at,run.trackSeed,run.version).edge;
 const start=Math.floor((dist-rear)/rowStep)*rowStep;
 let nearEdge=edge(start);
 for(let at=start;at<dist+far;at+=rowStep){
  const y=dist-at,next=y-rowStep,farEdge=edge(at+rowStep);
  g.surface([[-nearEdge,y,0],[nearEdge,y,0],[farEdge,next,0],[-farEdge,next,0]],deck,lit);
  if(at<dist+1230){
   const tint=at<dist+680?'#dae9ff':'#91b5e2';
   for(let col=0;col<5;col++){
    const left=col*2/5-1,right=left+2/5,inset=col===0?7:2,end=col===4?7:2;
    const face=[
     [left*nearEdge+inset,y-2,1.3],[right*nearEdge-end,y-2,1.3],
     [right*farEdge-end,next+2,1.3],[left*farEdge+inset,next+2,1.3]
    ];
    if(texture)g.picture(texture,face,tint);
    else g.surface(face,panel,lit);
   }
  }
  for(const side of [-1,1]){
   const a=side*nearEdge,b=side*farEdge;
   g.surface([[a,y,0],[b,next,0],[b,next,-36],[a,y,-36]],ledge);
   g.surface([[a,y,1.8],[b,next,1.8],[b-side*5,next,1.8],[a-side*5,y,1.8]],
    at<dist+1500?rail:'#40859b',lit);
  }
  nearEdge=farEdge;
 }
}

function rowPoint(frame,lateral,back,height){
 return [frame.x+lateral*frame.cos-back*frame.sin,frame.y+lateral*frame.sin+back*frame.cos,height];
}

function blockRow(g,frame,left,right,base,height,depth,colors){
 const tiles=Math.max(1,Math.ceil((right-left)/56)),width=(right-left)/tiles;
 for(let i=0;i<tiles;i++){
  const point=rowPoint(frame,left+(i+.5)*width,0,base+height/2);
  drawDrillBlock(g,...point,width,depth,height,i===0,i===tiles-1,
   {colors,yaw:frame.angle,showFar:frame.angle!==0});
 }
}

function laserStrip(g,frame,left,right,depth,height,reduced,side=1){
 const face=(depth/2+.8)*side;
 const a=rowPoint(frame,left+1,face,height*.64),b=rowPoint(frame,right-1,face,height*.64);
 g.beam(a,b,2.5,'#ffe2cf',lit);
 if(!reduced)g.beam(a,b,7,'#ff4058',{light:1,alpha:.26});
}

function paintRotor(g,texture,row,time,y,reduced){
 const rotor=sawRunRotor(row,time),{angle,x,halfLength,halfDepth,height}=rotor;
 const frame={x,y,angle,cos:Math.cos(angle),sin:Math.sin(angle)};
 const radius=halfLength+9;
 g.ring(x,y,.9,radius+6,radius,3,'#74cde9',{...lit,segments:28});
 g.ring(x,y,1.1,radius,0,3.8,'#153759',{...lit,segments:28});
 const tile=radius*.43;
 for(let col=-1;col<=1;col++)for(let line=-1;line<=1;line++){
  const a=(col-.5)*tile+1,b=(col+.5)*tile-1;
  const c=(line-.5)*tile+1,d=(line+.5)*tile-1;
  const face=[[a,d],[b,d],[b,c],[a,c]].map(([u,v])=>rowPoint(frame,u,v,3.6));
  if(texture)g.picture(texture,face,'#8cefff');
  else g.surface(face,'#27608c',lit);
 }
 for(const sign of [-1,1]){
  const a=rowPoint(frame,sign*(halfLength+1),-12,3.7),b=rowPoint(frame,sign*(halfLength+1),12,3.7);
  g.beam(a,b,3.5,'#78ffea',lit);
 }
 blockRow(g,frame,-halfLength,halfLength,3,height,2*halfDepth,laser);
 laserStrip(g,frame,-halfLength,halfLength,2*halfDepth,height+3,reduced);
 laserStrip(g,frame,-halfLength,halfLength,2*halfDepth,height+3,reduced,-1);
}

function paintStructure(g,texture,run,row,time,y,edge,reduced){
 if(row.type==='rotor'){paintRotor(g,texture,row,time,y,reduced);return}
 const frame={x:0,y,angle:0,cos:1,sin:0},depth=row.depth;
 const walls=sawRunBarriers(run,row,time);
 const isTunnel=row.type==='tunnel'||row.type==='portico';
 for(const {left,right,height,laser:hazard} of walls){
  blockRow(g,frame,left,right,0,height,depth,hazard?laser:isTunnel?tunnel:barriers);
  if(hazard)laserStrip(g,frame,left,right,depth,height,reduced);
 }
 if(row.type==='laser'||row.type==='shutter'){
  for(const side of [-1,1])drawDrillBlock(g,side*(edge+16),y,-15,32,depth,30,true,true,{colors:laser});
 }
 if(row.type==='fork'||row.type==='pillars'){
  const {left,right,height}=walls[1];
  drawDrillBlock(g,(left+right)/2,y,height+9,right-left+8,depth+8,18,true,true,{colors:tunnel});
 }
 if(isTunnel){
  const [left,right]=walls;
  const a=left.right-29,b=right.left+29,base=left.height;
  blockRow(g,frame,a,b,base,27,depth,tunnel);
  g.beam([a,y+depth/2+1,base+14],[b,y+depth/2+1,base+14],2.5,'#aaffef',lit);
 }
}

function paintTrestles(g,run,dist,far){
 const spacing=430;
 for(let index=Math.ceil((dist-350)/spacing);index*spacing<dist+far;index++){
  const at=index*spacing,y=dist-at,outer=sawRunRoad(at,run.trackSeed,run.version).edge-24;
  for(const side of [-1,1]){
   drawDrillBlock(g,side*outer,y,-74,62,54,86,true,true,{colors:supports});
   drawDrillBlock(g,side*outer,y,-136,44,39,45,true,true,{colors:tunnel});
   const x=side*(outer+140+(index%3)*32),tiers=2+Math.abs(index+side*2)%4;
   const towerY=y+side*82;
   for(let tier=0;tier<tiers;tier++){
    drawDrillBlock(g,x,towerY,-170+tier*55,71,67,55,true,true,{colors:supports});
   }
  }
  g.beam([-outer,y,-91],[outer,y,-91],11,'#254a62');
 }
}

const teeth=14,turn=Math.PI*2;
const toothProfile=Array.from({length:teeth},(_,i)=>[
 [i, .82], [i+.18, .96], [i+.37, 1], [i+.57, .82]
]).flat();
const hubProfile=Array.from({length:28},(_,i)=>i*turn/28);

function paintBlade(g,sprites,center,heading,lean,spin,scale=1){
 const c=Math.cos(heading),s=Math.sin(heading),tilt=Math.sin(lean),up=Math.cos(lean);
 // The disc turns about a rigid axle. Its hub faces stay round as the saw steers.
 const point=(forward,vertical,axle)=>[
  center[0]+scale*(s*forward+c*(up*axle-tilt*vertical)),
  center[1]+scale*(-c*forward+s*(up*axle-tilt*vertical)),
  center[2]+scale*(up*vertical+tilt*axle)
 ];
 const radial=(angle,radius,axle)=>point(Math.cos(angle)*radius,Math.sin(angle)*radius,axle);
 const tip=toothProfile.map(([phase,radius])=>({
  angle:spin+phase*turn/teeth,radius:sawRadius*radius
 }));
 const rotate=side=>tip.map(({angle,radius})=>({
  face:radial(angle,radius-2.2,side*5.2),
  edge:radial(angle,radius,side*2.9)
 }));
 const left=rotate(-1),right=rotate(1);
 const sides=[[left,point(0,0,-5.2)],[right,point(0,0,5.2)]];
 for(let i=0;i<tip.length;i++){
  const next=(i+1)%tip.length;
  g.surface([left[i].edge,left[next].edge,right[next].edge,right[i].edge],'#8596a6');
  for(const [row,hub] of sides){
   const a=row[i],b=row[next];
   g.surface([a.edge,b.edge,b.face,a.face],i%4===1?'#e4f0f5':'#bacbd4');
   g.surface([a.face,b.face,hub],'#728795');
  }
 }
 const accent=sprites.cubeColor||rail;
 for(const side of [-1,1]){
  const rim=hubProfile.map(angle=>radial(angle,16,side*6.6));
  const inset=hubProfile.map(angle=>radial(angle,11.6,side*7.15));
  const cap=point(0,0,side*7.15);
  for(let i=0;i<rim.length;i++){
   const next=(i+1)%rim.length;
   g.surface([rim[i],rim[next],inset[next],inset[i]],accent,{light:.87});
   g.surface([inset[i],inset[next],cap],'#132b42',lit);
  }
  g.picture(sprites.portrait,[[-1,1],[1,1],[1,-1],[-1,-1]]
   .map(([u,v])=>point(side*u*8.5,v*8.5,side*7.35)));
 }
}

export function paintSawRun(g,run,pose,pace,{rear},sprites,{reduced,deathAge}){
 const {dist,x,v,time}=pose,{tile}=sprites;
 const edge=at=>sawRunRoad(at,run.trackSeed,run.version).edge;
 const far=Math.max(drillDepth,pace.speed*2.4)+180;
 paintRoad(g,tile,run,dist,rear,far);
 paintTrestles(g,run,dist,far);
 const {gates,lastGate}=run;
 const visible=lastGate&&!gates.includes(lastGate)?[lastGate,...gates]:gates;
 for(const gate of visible)for(const row of gate.rows){
  const y=dist-row.distance;
  if(y<=rear&&y>=-far)paintStructure(g,tile,run,row,time,y,edge(row.distance),reduced);
 }
 const lean=reduced?0:Math.max(-.06,Math.min(.06,-v*.00018));
 const heading=.29+Math.max(-.06,Math.min(.06,v/pace.speed*.10));
 const spin=reduced?0:-dist/sawRadius;
 if(!run.failed){
  if(Math.abs(x)+14<edge(dist)){
   const shadow=hubProfile.map(angle=>[x+14*Math.cos(angle),24*Math.sin(angle),4.3]);
   g.surface(shadow,'#081524',{light:1,alpha:.45});
  }
  paintBlade(g,sprites,[x,0,sawRadius],heading,lean,spin);
 }else if(run.failure==='fall'&&!reduced){
  const age=deathAge??0;
  if(age<.69){
   const dropping=[x+Math.sign(x)*age*101,-age*208,sawRadius-490*age**2];
   paintBlade(g,sprites,dropping,heading,lean+age*2.6,spin-age*18,1-age*.39);
  }
 }else paintDrillDeath(g,x,sawRadius,deathAge??0,sprites.cubeColor,reduced);
}
