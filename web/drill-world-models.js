import {drawDrillBlock} from './drill-block.js';
import {drawDrillSpike} from './drill-spike.js';
import {activeDrillPace,drillDepth,drillLanes,drillPace,drillViewScale,portalSlot,sawPassage,sawRadius,sawTrackEdge} from './drill-physics.js';

import {forgeImpactAge,paintForgeFracture,paintForgeHammer} from './drill-forge-effects.js';

export const gravityRise=93;
export const portalCubeHeight=21;

const tones={
 spike:{bg:'#170e21',rail:'#f69264',floor:'#241729',mark:'#ffc478'},
 saw:{bg:'#091524',rail:'#45dbfc',floor:'#102334',mark:'#9efffa'},
 endurance:{bg:'#151326',rail:'#a88afe',floor:'#201f3a',mark:'#9dfed8'}
};
const HURT='#fa6b8c';
const lit={light:1};
const bar=(g,x,y,z,width,depth,height,color)=>g.box(x,y,z,width,depth,height,color,lit);

export function paintDrillDeck(g,kind){
 const a=tones[kind];
 g.box(0,-1020,-14,490,2390,21,a.floor);
 for(const side of [-1,1]){
  g.box(side*248,-1020,2,13,2390,8,'#353249');
  g.box(side*248,-1020,6.4,3,2390,1,a.rail,{light:.65});
 }
}
function stripe(g,x,y,z,w,d,color){
 g.surface([[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z]],color,lit);
}
function runway(g,run,a,depthScale,software){
 const lead=run.dist*depthScale%130;
 for(let i=-1;i<18;i++){
  const y=lead-i*130,near=y>-1280;
  if(y>163||y<-drillDepth)continue;
  stripe(g,0,y,-.5,468,near?2.2:3.5,'#52678b');
  for(const direction of [-1,1]){
   const x=direction*248;
   if(near&&(!software||i<5||i%2===0)){
    g.box(x,y,10,20,23,29,'#343855');
    if(!software||i%2===0)g.box(direction*(312+26*(i%4)),y-40,8,45,32,40+(i%3)*12,'#302743',{light:.7});
   }
   stripe(g,x,y-54,8.5,4,91,a.rail);
   stripe(g,direction*213,y-56,1,3,41,a.rail);
  }
  if(run.kind==='endurance')for(const x of [-76,76])stripe(g,x,y-61,.5,2,77,'#737796');
 }
}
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
function sawGate(g,gate,y,opening,spike){
 const [left,right]=sawPassage(gate,opening);
 blockWall(g,spike,left,-sawTrackEdge,y,0);
 blockWall(g,spike,right,sawTrackEdge,y,0);
}
const portalLight=['#ffe658','#62ff95','#5cecff'];
function laneGate(g,gate,y,next,textures,inverted,clampedLane,spike){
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
  if(next)bar(g,x,y+3,0,134,58,2,'#3c8989');
  bar(g,x,y,2,113,6,2,color);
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
  const color=i===0?'#72e5ff':i===1?'#ecfaff':'#c09cff';
  g.surface([[start,y,height-width],[start,y,height+width],[end,y,height]],color,{light:1,alpha:stride*(.58-i*.07)});
 }
}
function forgeGate(g,gate,y,run,a,next,pace,texture,strike,clock,reduce){
 const hit=strike?.gate===gate.index,age=hit?forgeImpactAge(strike,clock,reduce):Infinity;
 if(gate.cleared&&age>=0){
  paintForgeFracture(g,gate,y,age,reduce);
  return;
 }
 blockWall(g,texture,-54,54,y,0,1,36);
 const burst=hit||next&&gate.distance-run.dist<=pace.speed*pace.strike;
 if(next)g.ring(0,y+5,83,12,6,5,burst?a.mark:'#f78a92',{pitch:Math.PI/2,segments:10});
}
export function paintDrillWorld(g,run,reduce=false,sprites={},visual={}){
 const {kind,time,x}=run,a=tones[kind],pace=activeDrillPace(run),speed=pace.speed;
 const depthScale=drillViewScale(drillPace(kind,time).speed);
 const {strike,actor,portalImpact}=visual,clock=visual.clock??time;
 const clamped=kind==='endurance'&&portalImpact!==undefined&&run.inverted;
 const clampLane=clamped?drillLanes.reduce((best,lane,i)=>Math.abs(x-lane)<Math.abs(x-drillLanes[best])?i:best,0):undefined;
 if(!visual.hasDeck)paintDrillDeck(g,kind);
 runway(g,run,a,depthScale,visual.software);
 let next=true;
 for(const gate of run.gates){
  const y=(run.dist-gate.distance)*depthScale;
  if(y>168||y<-drillDepth||gate.cleared&&kind!=='spike')continue;
  if(kind==='saw')sawGate(g,gate,y,pace.opening,sprites.spike);
  if(kind==='endurance')laneGate(g,gate,y,next,sprites.portals,run.inverted,gate===run.event?.gate?clampLane:undefined,sprites.spike);
  if(kind==='spike')forgeGate(g,gate,y,run,a,next,pace,sprites.spike,strike,clock,reduce);
  if(!gate.cleared)next=false;
 }
 bar(g,0,1,0,475,2,1,a.rail);
 const bob=reduce?0:Math.sin(time*12)*2;
 const skin=run.failed?HURT:sprites.cubeColor||'#65f6e1';
 if(kind==='saw'){
  const spin=reduce?0:run.dist*.039;
  const z=34+bob;
  g.ring(x,0,z,sawRadius*.68,7,13,skin,{pitch:Math.PI/2,roll:spin,segments:20});
  if(sprites.saw)sprite(g,sprites.saw,x,8,z,sawRadius*2,sawRadius*2,spin,run.failed?HURT:'#e6fbff');
  else g.ring(x,8,z,sawRadius,12,6,skin,{pitch:Math.PI/2,roll:spin,segments:20,teeth:true});
  g.ring(x,11,z,sawRadius*.49,0,3,'#121b30',{pitch:Math.PI/2,segments:20,light:1});
  g.ring(x,13,z,sawRadius*.49,sawRadius*.40,2,skin,{pitch:Math.PI/2,segments:20,light:1});
  if(actor)actor.place(x,15,z,0,.42);
  else sprite(g,sprites.portrait,x,15,z,sawRadius*.62,sawRadius*.62,0,run.failed?HURT:'#ffffff');
 }else if(kind==='endurance'){
  const lift=run.lift||0,z=portalCubeHeight+lift*gravityRise,roll=run.inverted?Math.PI:0;
  const stride=reduce||run.failed?0:Math.min(1,Math.max(0,(Math.abs(run.v)-38)/670));
  const squish=portalImpact===undefined?0:Math.min(1,portalImpact/.16);
  const width=1+stride*.16+squish*.23,height=1-stride*.08-squish*.42;
  if(stride>0)paintPortalSwoosh(g,x,z,run.v,stride);
  if(actor)actor.place(x,0,z,roll,1,{width,height,straight:true});
  else if(sprites.portrait)sprite(g,sprites.portrait,x,3,z,44*width,44*height,roll,run.failed?HURT:'#ffffff');
  else playerCube(g,x,z,roll,skin,width,height);
  if(clamped)paintPortalClamp(g,x,z,portalImpact,sprites.spike);
 }else{
  const lean=reduce?0:Math.max(-.28,Math.min(.28,run.v/700)),lift=run.lift||0;
  const z=21+bob+lift*gravityRise,flip=lift*Math.PI-lean;
  if(actor)actor.place(x,0,z,flip,1);
  else if(sprites.portrait)sprite(g,sprites.portrait,x,3,z,44,44,-flip,run.failed?HURT:'#ffffff');
  else playerCube(g,x,z,flip,skin);
  if(kind==='spike')paintForgeHammer(g,run,depthScale,strike,clock,reduce);
 }
 if(kind!=='endurance'&&!reduce&&!run.failed)for(let i=0;i<10;i++){
  const y=(time*speed*.29+i*79)%200+8,dx=Math.sin(i*3.55+time*4)*19;
  const sz=2.6*(1-y/250);
  bar(g,x+dx,y,5+i%5,sz,10+sz,sz,skin);
 }
 return a.bg;
}
