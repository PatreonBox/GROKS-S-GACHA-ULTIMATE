import {drawDrillBlock} from './drill-block.js';
import {paintDrillDeath} from './drill-appearance.js';
import {drillDepth,sawRadius} from './drill-physics.js';
import {sawRoadPoint} from './saw-run-camera.js';
import {sawRunBarriers} from './saw-run-physics.js';

const deck='#375670',panel='#223b54',ledge='#13354d',rail='#71dcdd';
const barriers=['#a9d9f4','#2a526d','#112537'];
const tunnel=['#9ff8ed','#287688','#112c44'];
const laser=['#ff777b','#9a1935','#401226'];
const lit={light:1};
const rowStep=78;
const lerpPoint=(a,b,t)=>a.map((value,i)=>value+(b[i]-value)*t);

function paintRoad(g,road,start,rear,far){
 let at=Math.floor((start-rear)/rowStep)*rowStep;
 let near=road(at);
 while(at<start+far){
  at+=rowStep;
  const next=road(at);
  const edge=(frame,side,height)=>sawRoadPoint(frame,side*frame.edge,0,height);
  const top=[edge(near,-1,0),edge(near,1,0),edge(next,1,0),edge(next,-1,0)];
  g.surface(top,deck,lit);
  if(at<start+1450){
   for(let col=0;col<5;col++){
    const left=col*2/5-1,right=left+2/5;
    const panelEdge=(frame,offset,inset)=>sawRoadPoint(frame,frame.edge*offset+inset,0,1.4);
    const startInset=col===0?7:2,endInset=col===4?-7:-2;
    const a=panelEdge(near,left,startInset),b=panelEdge(near,right,endInset);
    const c=panelEdge(next,right,endInset),d=panelEdge(next,left,startInset);
    g.surface([lerpPoint(a,d,.024),lerpPoint(b,c,.024),lerpPoint(c,b,.024),lerpPoint(d,a,.024)],panel,lit);
   }
  }
  for(const side of [-1,1]){
   g.surface([edge(near,side,0),edge(next,side,0),edge(next,side,-38),edge(near,side,-38)],ledge);
   const inside=frame=>sawRoadPoint(frame,side*(frame.edge-5),0,1.1);
   g.surface([edge(near,side,1.1),edge(next,side,1.1),inside(next),inside(near)],rail,{light:at<start+1700?1:.55});
  }
  near=next;
 }
}

function block(g,frame,lateral,height,width,depth,blockHeight,colors,left=true,right=true){
 const p=sawRoadPoint(frame,lateral,0,height);
 drawDrillBlock(g,...p,width,depth,blockHeight,left,right,{colors,yaw:frame.turn});
}

function blockRow(g,frame,left,right,base,height,depth,colors){
 const tiles=Math.max(1,Math.ceil((right-left)/56)),width=(right-left)/tiles;
 for(let i=0;i<tiles;i++)
  block(g,frame,left+(i+.5)*width,base+height/2,width,depth,height,colors,i===0,i===tiles-1);
}

function paintStructure(g,run,frame,row,time,reduced){
 const walls=sawRunBarriers(run,row,time),depth=row.depth/frame.cos;
 const isTunnel=row.type==='tunnel'||row.type==='portico';
 for(const {left,right,height,laser:hazard} of walls){
  blockRow(g,frame,left,right,0,height,depth,hazard?laser:isTunnel?tunnel:barriers);
  if(!hazard)continue;
  const front=depth/2+1.1;
  const a=sawRoadPoint(frame,left+1,front,height*.69),b=sawRoadPoint(frame,right-1,front,height*.69);
  g.beam(a,b,2.5,'#ffdfcb',lit);
  if(!reduced)g.beam(a,b,7,'#ff4058',{light:1,alpha:.27});
 }
 if(row.type==='laser'||row.type==='shutter'){
  for(const side of [-1,1])block(g,frame,side*(frame.edge+16),-15,32,depth,30,laser);
 }
 if(row.type==='fork'||row.type==='pillars'){
  const {left,right,height}=walls[1];
  block(g,frame,(left+right)/2,height+9,right-left+8,depth+8,18,tunnel);
 }
 if(isTunnel){
  const [left,right]=walls;
  const a=left.right-29,b=right.left+29;
  blockRow(g,frame,a,b,left.height,27,depth,tunnel);
  g.beam(sawRoadPoint(frame,a,depth/2+1,left.height+14),
   sawRoadPoint(frame,b,depth/2+1,left.height+14),2.5,'#aaffef',lit);
 }
}

function paintTrestles(g,road,start,far){
 const spacing=485;
 for(let at=Math.ceil((start-200)/spacing)*spacing;at<start+far;at+=spacing){
  const frame=road(at),outer=frame.edge-24;
  for(const side of [-1,1]){
   block(g,frame,side*outer,-74,62,54,86,barriers);
   block(g,frame,side*outer,-136,44,39,45,tunnel);
  }
  g.beam(sawRoadPoint(frame,-outer,0,-91),sawRoadPoint(frame,outer,0,-91),11,'#254a62');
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

export function paintSawRun(g,run,pose,pace,camera,sprites,{reduced,deathAge}){
 const {dist,x,v,time}=pose,{road,player,rear}=camera;
 const far=Math.max(drillDepth,pace.speed*2.4)+180;
 paintRoad(g,road,dist,rear,far);
 paintTrestles(g,road,dist,far);
 const {gates,lastGate}=run;
 const rows=lastGate&&!gates.includes(lastGate)?[lastGate,...gates]:gates;
 for(const gate of rows)for(const row of gate.rows){
  if(row.distance>=dist-rear&&row.distance<=dist+far)paintStructure(g,run,road(row.distance),row,time,reduced);
 }
 const lean=reduced?0:Math.max(-.12,Math.min(.12,-v*.00027));
 const heading=player.turn+Math.max(-.16,Math.min(.16,v/pace.speed*.18));
 const spin=reduced?0:-dist/sawRadius;
 const wheel=sawRoadPoint(player,x,0,sawRadius);
 if(!run.failed){
  if(Math.abs(x)+14<player.edge){
   const shadow=hubProfile.map(angle=>sawRoadPoint(player,x+14*Math.cos(angle),24*Math.sin(angle),2.8));
   g.surface(shadow,'#0e2032',{light:1,alpha:.44});
  }
  paintBlade(g,sprites,wheel,heading,lean,spin);
 }else if(run.failure==='fall'&&!reduced){
  const age=deathAge??0;
  if(age<.69){
   const dropping=sawRoadPoint(player,x+Math.sign(x)*age*101,-age*208,sawRadius-490*age**2);
   paintBlade(g,sprites,dropping,heading,lean+age*2.6,spin-age*18,1-age*.39);
  }
 }else paintDrillDeath(g,wheel[0],wheel[2],deathAge??0,sprites.cubeColor,reduced,wheel[1]);
}
