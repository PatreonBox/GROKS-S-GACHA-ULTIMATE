import {paintDrillDeath} from './drill-appearance.js';
import {drawDrillBlock} from './drill-block.js';
import {drawDrillSpike} from './drill-spike.js';
import {activeDrillPace,drillDepth,drillLanes,drillPace,drillViewScale,portalSlot,sawEdge,sawPassage,sawRadius,sawWallSize,sawWheelDepth,sawWheelHeight} from './drill-physics.js';

import {forgeImpactAge,paintForgeFracture,paintForgeHammer} from './drill-forge-effects.js';

export const gravityRise=93;
export const portalCubeHeight=21;

const forgeMark='#ffc478';
const lit={light:1};
const bar=(g,x,y,z,width,depth,height,color)=>g.box(x,y,z,width,depth,height,color,lit);

function sprite(g,texture,x,y,z,width,height,rotation=0,tint='#ffffff'){
 const c=Math.cos(rotation),s=Math.sin(rotation);
 const corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>{
  const dx=u*width/2,dz=v*height/2;
  return [x+dx*c-dz*s,y,z+dx*s+dz*c];
 });
 g.picture(texture,corners,tint);
}
function playerCube(g,x,z,roll,color,width=1,height=1){
 g.box(x,0,z,40*width,37,39*height,color,{roll});
 g.box(x,19.5,z,27*width,2,17*height,'#152338',{roll,light:.92});
}
// Lay a spike of one block width on each complete tile. A rail-side partial
// tile finishes the wall exactly at the physical track edge.
function blockWall(g,spike,start,end,y,base,dir=1,unit=42){
 const length=Math.abs(end-start),sign=Math.sign(end-start);
 const count=Math.ceil(length/unit);
 for(let i=0;i<count;i++){
  const width=Math.min(unit,length-i*unit),x=start+sign*(i*unit+width/2);
  if(width<.01)continue;
  drawDrillBlock(g,x,y,base+dir*unit/2,width,unit,unit,
   sign>0?i===0:i===count-1,sign>0?i===count-1:i===0);
  if(width>=unit-.01)drawDrillSpike(g,spike,x,y,base+dir*unit,unit,unit,dir*unit);
 }
}
function sawGate(g,gate,y,opening,edge,{spike,arrow}){
 const [left,right]=sawPassage(gate,gate.opening??opening,edge);
 if(!gate.cleared&&y>-1150)sprite(g,arrow,(left+right)/2,y+5,66,37,37,Math.PI/2);
 blockWall(g,spike,left,-edge,y,0,1,sawWallSize);
 blockWall(g,spike,right,edge,y,0,1,sawWallSize);
}
function paintSaw(g,sprites,x,y,z,spin,scale=1){
 const radius=sawRadius*scale,face={pitch:Math.PI/2,roll:spin,segments:32};
 const depth=sawWheelDepth*scale,front=y+depth/2;
 const skin=sprites.cubeColor||'#65f6e1';
 g.ring(x,y,z,radius,0,depth,'#b4c8d3',{...face,teeth:true});
 g.ring(x,y+depth*.21,z,radius*.79,radius*.67,depth*.74,'#dfedf5',face);
 sprite(g,sprites.saw,x,front+.15,z,radius*1.88,radius*1.88,spin,'#e6fbff');
 g.ring(x,front+.5,z,radius*.45,0,1.8*scale,'#172638',{...face,segments:20,light:1});
 g.ring(x,front+1.35*scale,z,radius*.45,radius*.36,1.6*scale,skin,{...face,segments:20,light:1});
 sprite(g,sprites.portrait,x,front+2.3*scale,z,radius*.65,radius*.65,0);
}
const portalLight=['#ffe658','#62ff95','#5cecff'];
function laneGate(g,gate,y,textures,inverted,clampedLane,spike){
 for(const [i,x] of drillLanes.entries()){
  if(i===clampedLane)continue;
  if(!gate.lanes.includes(i)){
   blockWall(g,spike,x-63,x+63,y,inverted?gravityRise+43:0,inverted?-1:1);
   continue;
  }
  const slot=portalSlot(gate,i),color=portalLight[slot];
  if(textures?.[slot]){
   sprite(g,textures[slot],x,y+1,75,78,130);
   g.ring(x,y,1,58,50,2,color,{segments:12,light:1});
  }else g.ring(x,y,75,49,39,10,color,{pitch:Math.PI/2,segments:12,light:1});
 }
}
function paintPortalClamp(g,x,z,impact,spike){
 const closing=Math.min(1,impact/.16),ease=1-(1-closing)**3;
 const rebound=Math.max(0,1-Math.abs(impact-.20)*18)*5;
 const gap=35-24*ease+rebound;
 for(const dir of [-1,1]){
  const tile=24;
  blockWall(g,spike,x-1.5*tile,x+1.5*tile,2,z+dir*(gap+tile*2),-dir,tile);
 }
 if(impact>.08&&impact<.32)for(const dir of [-1,1]){
  const burst=(impact-.08)*88;
  g.pyramid(x+dir*(42+burst),8,z+17+burst,9,9,12,'#ffe398',{yaw:Math.PI/4});
 }
}
function paintPortalSwoosh(g,x,z,velocity,stride){
 const facing=Math.sign(velocity);
 for(let i=0;i<3;i++){
  const height=z+(i-1)*11,y=-7-i*2;
  const start=x-facing*(16+i*3),end=start-facing*(18+(70-i*15)*stride);
  const width=1.6+stride*(3-i*.55);
  const color=i===0?'#72e5ff':'#ecfaff';
  g.surface([[start,y,height-width],[start,y,height+width],[end,y,height]],color,{light:1,alpha:stride*(.58-i*.07)});
 }
}
function forgeGate(g,gate,y,run,next,pace,texture,strike,clock,reduce){
 const hit=strike?.gate===gate.index,age=hit?forgeImpactAge(strike,clock,reduce):Infinity;
 if(gate.cleared&&age>=0){
  paintForgeFracture(g,gate,y,age,reduce);
  return;
 }
 blockWall(g,texture,-54,54,y,0,1,36);
 const burst=hit||next&&gate.distance-run.dist<=pace.speed*pace.strike;
 if(next)g.ring(0,y+5,83,12,6,5,burst?forgeMark:'#f78a92',{pitch:Math.PI/2,segments:10});
}
export function paintDrillWorld(g,run,reduce=false,sprites={},visual={}){
 const {kind,time,x}=run,pace=activeDrillPace(run),speed=pace.speed;
 const depthScale=drillViewScale(drillPace(kind,time).speed);
 const {strike,actor,deathAge}=visual,clock=visual.clock??time;
 const clamped=kind==='endurance'&&run.failed&&run.inverted;
 const clampLane=clamped?drillLanes.reduce((best,lane,i)=>Math.abs(x-lane)<Math.abs(x-drillLanes[best])?i:best,0):undefined;
 let next=true;
 for(const gate of run.gates){
  const y=(run.dist-gate.distance)*depthScale;
  if(y<-drillDepth)continue;
  if(kind==='saw')sawGate(g,gate,y,pace.opening,sawEdge(run),sprites);
  if(kind==='endurance')laneGate(g,gate,y,sprites.portals,gate.inverted??run.inverted,gate===run.event?.gate?clampLane:undefined,sprites.spike);
  if(kind==='spike')forgeGate(g,gate,y,run,next,pace,sprites.spike,strike,clock,reduce);
  if(!gate.cleared)next=false;
 }
 const bob=reduce?0:Math.sin(time*12)*2;
 const skin=sprites.cubeColor||'#65f6e1';
 if(run.failed){
  const z=(kind==='saw'?sawWheelHeight:portalCubeHeight)+(run.lift||0)*gravityRise;
  if(kind==='saw'&&run.failure==='fall'&&!reduce){
   const age=deathAge??0;
   if(age<.66)paintSaw(g,sprites,x+Math.sign(x)*age*85,-age*207,z-550*age**2,
    run.dist*.039+age*15,1-age*.53);
   return;
  }
  if(clamped)paintPortalClamp(g,x,z,deathAge??0,sprites.spike);
  paintDrillDeath(g,x,z,deathAge??0,skin,reduce);
  return;
 }
 if(kind==='saw'){
  const spin=reduce?0:run.dist*.039;
  paintSaw(g,sprites,x,0,sawWheelHeight+bob,spin);
 }else if(kind==='endurance'){
  const lift=run.lift||0,z=portalCubeHeight+lift*gravityRise,roll=run.inverted?Math.PI:0;
  const stride=reduce?0:Math.min(1,Math.max(0,(Math.abs(run.v)-38)/670));
  const width=1+stride*.16,height=1-stride*.08;
  if(stride>0)paintPortalSwoosh(g,x,z,run.v,stride);
  if(actor)actor.place(x,0,z,roll,1,{width,height,straight:true});
  else if(sprites.portrait)sprite(g,sprites.portrait,x,3,z,44*width,44*height,roll,'#ffffff');
  else playerCube(g,x,z,roll,skin,width,height);
 }else{
  const lean=reduce?0:Math.max(-.28,Math.min(.28,run.v/700)),lift=run.lift||0;
  const z=21+bob+lift*gravityRise,flip=lift*Math.PI-lean;
  if(actor)actor.place(x,0,z,flip,1);
  else if(sprites.portrait)sprite(g,sprites.portrait,x,3,z,44,44,-flip,'#ffffff');
  else playerCube(g,x,z,flip,skin);
  if(kind==='spike')paintForgeHammer(g,run,depthScale,strike,clock,reduce);
 }
 if(kind!=='endurance'&&!reduce)for(let i=0;i<10;i++){
  const y=(time*speed*.29+i*79)%200+8,dx=Math.sin(i*3.55+time*4)*19;
  const sz=2.6*(1-y/250);
  bar(g,x+dx,y,5+i%5,sz,10+sz,sz,skin);
 }
}
