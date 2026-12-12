import {waveRise,waveVerticalOffsets} from './remix-wave.js';
import {newTidalCube,newTidalContactCube,stepLegacyTidalCube,stepTidalOverlayCube,stepTidalContactCube,tidalOrbSequence,tidalOverlayCubeEnd,tidalPortalContactAt} from './tidal-cube-intro.js';
import {shoreFps,firstShoreFrame,shoreInsets} from './tidal-shore-samples.js';
import {gdStep} from './arcade-speeds.js';

export {shoreFps as tidalVideoFps};
export const tidalVideoId=86407629;
export const tidalStep=1/120;
export const tidalRecordingLength=27.067;
export const tidalOutroTick=Math.ceil(tidalRecordingLength/tidalStep);
export const tidalLength=31.4;
export const tidalStart=tidalPortalContactAt;
export const tidalWidth=800,tidalHeight=500,tidalX=304;
export const tidalWaveCeiling=40,tidalWaveFloor=422; // Fixed boundaries used by older replays.
export const tidalVideoMode='video-physics';
const referenceCubeVersion=10;
export const tidalVideoVersion=referenceCubeVersion;
export const tidalLengthFor=version=>version>=9?tidalLength:tidalRecordingLength;
const legacyWaveStart=3.67,speedBoostAt=4.60,flightInsetDuration=.30;
const waveOffsets=[false,true].map(mini=>[false,true].map(held=>waveVerticalOffsets(held,mini)));
export const tidalPortals=[
 [14.08,true],[15.07,false],[16.43,true],[17.36,false],
 [18.84,true],[19.25,false],[21.44,true],[22.35,false],[23.52,true],[24.64,false]
];

// Measured by tracking horizontal movement across six bands of the shipped recording.
export function tidalScrollSpeed(time,version=tidalVideoVersion){
 if(time<(version>=6?tidalStart:legacyWaveStart))return 0;
 if(version>=9&&time>tidalOutroTick*tidalStep)return 608;
 return time<speedBoostAt?392:902;
}

export function newTidalWave(version=tidalVideoVersion){
 return {version,tick:0,distance:0,y:tidalHeight/2,mini:false,held:false,pressed:false,portal:0,turns:[],
  form:version===2?'wave':'cube',cube:version===2?null:version>=6?newTidalContactCube():newTidalCube(),crashReason:null};
}
export function tidalInput(run,kind,value){
 if(kind==='wave'&&run.version>=8&&run.form==='wave'&&Array.isArray(value)&&value.length===2){
  const [fraction,held]=value;
  if(typeof held==='boolean'&&Number.isFinite(fraction)&&fraction>=(run.turns.at(-1)?.[0]??0)&&fraction<=1){
   run.turns.push(value);
   return;
  }
 }
 if(kind!=='held'||typeof value!=='boolean')throw Error('Invalid Tidal Wave controls.');
 if(value&&!run.held)run.pressed=true;
 run.held=value;
}

// The recording and collision coordinates share one playfield and one media clock.
// Interpolate the two shoreline samples bracketing a physics tick.
export function tidalShoreY(tick,upper){
 const last=shoreInsets.length/2-1;
 const sample=Math.max(0,Math.min(last,tick*tidalStep*shoreFps-firstShoreFrame));
 const frame=Math.floor(sample),side=upper?0:1;
 const start=shoreInsets[frame*2+side],end=shoreInsets[Math.min(last,frame+1)*2+side];
 const depth=start+(end-start)*(sample-frame);
 return upper?depth:tidalHeight-depth;
}

const outroBanks=[
 [0,25,478],[.55,58,439],[1.12,132,377],[1.73,60,311],[2.31,103,411],
 [2.94,143,350],[3.53,63,310],[4.1,77,428],[4.55,50,454],[5.7,50,454]
];
export function tidalFlightEdge(tick,upper,version=tidalVideoVersion){
 if(version<9||tick<=tidalOutroTick)return tidalShoreY(tick,upper);
 const time=(tick-tidalOutroTick)*tidalStep,edge=upper?1:2;
 for(let i=1;i<outroBanks.length;i++){
  const before=outroBanks[i-1],after=outroBanks[i];
  if(time<=after[0])return before[edge]+(after[edge]-before[edge])*(time-before[0])/(after[0]-before[0]);
 }
 return outroBanks.at(-1)[edge];
}

function firstContact(previousGap,nextGap){
 if(nextGap>0||nextGap>previousGap)return Infinity;
 return previousGap>0?previousGap/(previousGap-nextGap):0;
}

function hitShore(run,beforeY,stride,from,to){
 // The forward tip is solid. Decorative rear fins can rotate when the player
 // presses or releases without expanding the hitbox on the very same tick.
 const reach=waveOffsets[Number(run.mini)][0][1];
 const ceiling=firstContact(beforeY-reach-tidalFlightEdge(from,true,run.version),run.y-reach-tidalFlightEdge(to,true,run.version));
 const floor=firstContact(tidalFlightEdge(from,false,run.version)-beforeY-reach,tidalFlightEdge(to,false,run.version)-run.y-reach);
 const fraction=Math.min(ceiling,floor);
 if(!Number.isFinite(fraction))return false;
 run.y=beforeY+(run.y-beforeY)*fraction;
 run.distance-=stride*(1-fraction);
 run.impactTime=(from+(to-from)*fraction)*tidalStep;
 run.crashReason=ceiling<=floor?'ceiling':'floor';
 return true;
}

function followTurns(run,portion,move){
 let from=0,held=run.held;
 for(const [to,next] of run.turns){
  if(to>portion)break;
  if(next===held)continue;
  if(to>from&&move(from,to,held))return held;
  from=to;
  held=next;
 }
 if(portion>from)move(from,portion,held);
 return held;
}

export function sampleTidalFlight(run,portion,notePoint){
 const time=(run.tick+1)*tidalStep;
 const portal=tidalPortals[run.portal];
 const mini=portion>0&&portal&&time>=portal[0]?portal[1]:run.mini;
 const stride=tidalScrollSpeed(time,run.version)*tidalStep;
 let x=run.distance,y=run.y;
 const held=followTurns(run,portion,(from,to,climbing)=>{
  const span=stride*(to-from);
  x+=span;
  y+=waveRise(span,climbing,mini);
  notePoint(x,y);
 });
 return {x,y,held,mini};
}

export function stepTidalWave(run,notePoint){
 const time=++run.tick*tidalStep;
 const pressed=run.pressed;
 run.pressed=false;
 const legacy=run.version===2||run.version===4;
 if(run.version>=6&&run.form!=='wave'){
  const reference=run.version>=referenceCubeVersion,step=reference?gdStep:tidalStep;
  for(let part=0;part<tidalStep/step;part++){
   const contact=stepTidalContactCube(run.cube,step,part===0&&pressed,tidalHeight,reference);
   if(contact==='crash'){
    run.crashReason=run.cube.crashReason;
    return 'crash';
   }
   if(contact)run.form=contact;
   if(contact==='wave'){run.y=run.cube.y;break;}
  }
  return null;
 }
 if(run.form==='cube'){
  const result=legacy?stepLegacyTidalCube(run.cube,time,tidalStep,pressed):
   stepTidalOverlayCube(run.cube,time,tidalStep,pressed,tidalHeight);
  if(result==='crash'){
   run.crashReason=run.cube.crashReason;
   return 'crash';
  }
  if(time>=tidalOverlayCubeEnd&&(legacy||run.cube.nextOrb===tidalOrbSequence.length))run.form='transition';
  return null;
 }
 if(run.form==='transition'){
  if(time<legacyWaveStart)return null;
  run.form='wave';
 }
 const portal=tidalPortals[run.portal];
 if(portal&&time>=portal[0]){
  run.mini=portal[1];
  run.portal++;
 }
 const speed=tidalScrollSpeed(time,run.version);
 if(speed){
  const stride=speed*tidalStep;
  if(run.version>=7){
   const tick=run.tick-1;
   let crashed=false;
   run.held=followTurns(run,1,(from,to,held)=>{
    const span=stride*(to-from),beforeY=run.y;
    run.distance+=span;
    run.y+=waveRise(span,held,run.mini);
    crashed=hitShore(run,beforeY,span,tick+from,tick+to);
    notePoint?.(run.distance,run.y);
    return crashed;
   });
   run.turns.length=0;
   if(crashed)return 'crash';
   return time>=tidalLengthFor(run.version)?'clear':null;
  }
  const beforeY=run.y;
  run.distance+=stride;
  run.y+=waveRise(stride,run.held,run.mini);
  if(legacy){
   const radius=run.mini?11:17;
   if(run.y-radius<0||run.y+radius>tidalHeight){
    run.crashReason='edge';
    return 'crash';
   }
  }else{
   const [top,bottom]=waveOffsets[Number(run.mini)][Number(run.held)];
   const inset=Math.min(1,Math.max(0,1+(time-speedBoostAt)/flightInsetDuration));
   const minY=tidalWaveCeiling*inset-top;
   const maxY=tidalHeight-(tidalHeight-tidalWaveFloor)*inset-bottom;
   if(run.y<=minY||run.y>=maxY){
    const up=run.y<=minY;
    const boundary=up?minY:maxY;
    if(run.version===6){
     const travel=Math.max(0,Math.min(1,(boundary-beforeY)/(run.y-beforeY)));
     run.distance-=stride*(1-travel);
    }
    run.y=boundary;
    run.crashReason=up?'ceiling':'floor';
    return 'crash';
   }
  }
 }
 return time>=tidalLengthFor(run.version)?'clear':null;
}
