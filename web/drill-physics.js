import {sawRunContact,sawRunGate,sawRunVersion,firstSawRunVersion,extendedSawRunVersion} from './saw-run-physics.js';
import {sawTerrainAt,sawDeckHeight,moveSawOverTerrain,terrainSawRunVersion,segmentedSawRunVersion,openDeckSawRunVersion,bankedSawRunVersion,twinSawRunVersion} from './saw-run-terrain.js';

export const drillLanes=[-152,0,152];
export const drillDepth=2250;
export const drillStep=1/120;
export const sawRadius=32;
const legacySawEdge=235;
export const sawTrackEdge=245;
export const sawWallSize=42;
export const sawWheelHeight=34;
export const sawWheelDepth=12;
export const sawMinHalfGap=sawRadius+25;
export const gravityPortals=['yellow','green','blue'];
const extendedPortalVersion=4;
export const portalDrillVersion=extendedPortalVersion;
export const sawWeaveVersion=2;
export const sawDrillVersion=sawRunVersion;
export const drillVersion=kind=>kind==='saw'?sawDrillVersion:kind==='endurance'?portalDrillVersion:1;
export const sawEdge=run=>run.version>=sawWeaveVersion?sawTrackEdge:legacySawEdge;
export const portalSlot=(gate,lane)=>(gate.index+lane-1)%gravityPortals.length;
const spawns={spike:335,saw:390,endurance:365};
const limit=(value,low,high)=>Math.min(high,Math.max(low,value));
const slowTime=elapsed=>Math.min(elapsed,105);

// Older Portal runs kept adding distance, but the camera divided it back out
// once 2.4 seconds of track filled the screen. Use that visible speed as 1x.
const oldPortalCeiling=drillDepth/2.4;
export const portalSpeedLimit=oldPortalCeiling*2.5;
export const sawSpeedLimit=spawns.saw*7;
const sawCruise=spawns.saw*5.5;
const portalRampSeconds=330;
const extendedPortal=(kind,version)=>kind==='endurance'&&version>=extendedPortalVersion;
function portalSpeed(elapsed){
 if(elapsed<=105)return spawns.endurance+4.3*elapsed;
 if(elapsed>=portalRampSeconds)return portalSpeedLimit;
 // Match the opening slope, accelerate through the middle, then ease into the cap.
 const start=spawns.endurance+4.3*105,duration=portalRampSeconds-105,t=(elapsed-105)/duration;
 return start+(portalSpeedLimit-start)*t*t*(3-2*t)+4.3*duration*t*(1-t)**2;
}
function sawSpeed(elapsed,boostStart){
 const raw=spawns.saw*(boostStart?2.5:1.15)+elapsed*7.2;
 return raw<=sawCruise?raw:Math.min(sawSpeedLimit,sawCruise+(raw-sawCruise)*.5);
}

export function drillPace(kind,elapsed,version=kind==='endurance'?portalDrillVersion:undefined){
 const seconds=slowTime(elapsed),chase=kind==='saw'&&version>=4;
 const terrain=kind==='saw'&&version>=terrainSawRunVersion;
 const banks=kind==='saw'&&version>=bankedSawRunVersion;
 const speedLimit=version>=openDeckSawRunVersion?spawns.saw*5/1.30:1180;
 const portal=extendedPortal(kind,version);
 const late=portal?limit((elapsed-105)/(portalRampSeconds-105),0,1):0;
 return {
  speed:portal?portalSpeed(elapsed):banks&&version>=extendedSawRunVersion?sawSpeed(elapsed,false):
   banks?Math.min(spawns.saw*5,spawns.saw*1.15+elapsed*7.2):
   chase?Math.min(speedLimit,spawns.saw+elapsed*8.1)*(version>=segmentedSawRunVersion?1.30:terrain?1.2:1):spawns[kind]+elapsed*4.3,
  interval:banks?Math.max(1.06,1.63-seconds*.0054):chase?Math.max(.90,1.46-seconds*.0056):
   (kind==='spike'?1.70:1.53)-seconds*(kind==='spike'?.0058:.0068)-late*.196,
  opening:kind==='saw'?Math.max(sawMinHalfGap,126-elapsed*.68):kind==='spike'?.142-seconds*.00087:69-seconds*.24,
  strike:.55-seconds*.0024
 };
}
function coursePace(run){
 const pace=drillPace(run.kind,run.time,run.version);
 if(run.boostStart)pace.speed=run.version>=extendedSawRunVersion?sawSpeed(run.time,true):Math.min(spawns.saw*5,spawns.saw*2.5+run.time*7.2);
 return pace;
}
export function activeDrillPace(run){
 const pace=coursePace(run);
 if(run.launchAt!==undefined)pace.speed=run.version>=extendedSawRunVersion?Math.min(sawSpeedLimit,pace.speed*3):pace.speed*3;
 // Keep the fixed inverted speed for older runs until their replay is banked.
 if(run.kind==='endurance'&&run.inverted&&run.version===2)pace.speed=spawns.endurance;
 return pace;
}
export function sawPassage(gate,opening,edge=sawTrackEdge){
 return [Math.max(-edge,gate.x-opening),Math.min(edge,gate.x+opening)];
}
export const drillAccuracy=({score,perfect,failed})=>Math.round((100*perfect+65*(score-perfect))/(score+Number(Boolean(failed))||1));
// Reframe distant gates once the run outgrows the default two-second sightline.
export const drillViewScale=(speed,run)=>extendedPortal(run?.kind,run?.version)?1:Math.min(1,drillDepth/(speed*2.4));
// Let distant rings appear earlier without slowing the track under the cube.
export const drillSightline=(speed,run)=>extendedPortal(run.kind,run.version)?Math.max(drillDepth,speed*1.8):drillDepth;

function nextGate(run,distance,speed){
 const {kind,random,serial,gates}=run,previous=gates.at(-1);
 if(kind==='spike')return {index:serial,distance,charge:.29+random()*.49,cleared:false};
 if(kind==='saw'){
  if(run.version>=firstSawRunVersion)return sawRunGate(run,distance,speed);
  const a=previous?.x||0;
  const options=[-163,-106,-48,32,99,162].filter(x=>Math.abs(x-a)>43&&Math.abs(x-a)<218);
  return {index:serial,distance,x:options[Math.floor(random()*options.length)],cleared:false};
 }
 const last=previous?.lanes.at(-1)??1;
 const step=1+Math.floor(random()*2),main=(last+step)%3;
 const options=serial<4||serial%6===4?[main,(main+1+Math.floor(random()*2))%3]:[main];
 return {index:serial,distance,lanes:options,cleared:false};
}
export function makeDrill(kind,random=Math.random,version=kind==='endurance'?portalDrillVersion:1,boostStart=false,shield=false){
 const run={kind,random,dist:0,time:0,x:0,aim:0,v:0,lane:1,score:0,perfect:0,charge:0,
  held:false,pressed:false,failed:false,event:null,lastGate:null,serial:1,gates:[],inverted:false,lift:0,version};
 if(kind==='saw'&&version>=firstSawRunVersion)run.trackSeed=Math.floor(random()*0x100000000);
 if(kind==='saw'&&version>=terrainSawRunVersion)Object.assign(run,{sawHeight:0,sawVy:0,sawGrounded:true});
 if(kind==='saw'&&version>=twinSawRunVersion&&shield)run.shield=true;
 if(kind==='saw'&&version>=twinSawRunVersion&&boostStart)run.boostStart=true;
 const speed=coursePace(run).speed;
 run.gates.push(nextGate(run,speed*(kind==='saw'&&version>=bankedSawRunVersion?2.5:2.15),speed));
 fillCourse(run);
 return run;
}
function fillCourse(run){
 const {speed,interval}=coursePace(run);
 const horizon=run.dist+drillSightline(speed,run)/drillViewScale(speed,run);
 while(run.gates.at(-1).distance<horizon){
  const last=run.gates.at(-1);
  run.serial++;
  run.gates.push(nextGate(run,last.distance+speed*interval*(.92+.16*run.random()),speed));
 }
}
export function activeDrillGate(run){
 return run.gates.find(g=>!g.cleared)||run.lastGate;
}
export function setDrillLane(run,lane){
 run.lane=limit(lane,0,2);run.aim=drillLanes[run.lane];
}
export function directDrillLane(run,lane){setDrillLane(run,run.inverted?2-lane:lane)}
export function shiftDrillLane(run,direction){setDrillLane(run,run.lane+(run.inverted?-direction:direction))}
export function steerDrill(run,goal){
 const reach=sawEdge(run)+(run.version>=sawWeaveVersion?76:-sawRadius);
 run.aim=limit(goal,-reach,reach);
}
export function pressForge(run){
 if(run.held||run.failed)return;
 run.held=true;
}
export function releaseForge(run){
 if(!run.held)return;
 run.held=false;run.pressed=true;
}
function resolve(run,gate,margin,reason='collision'){
 const quality=margin<0?'miss':margin>=.57?'perfect':'hit';
 run.event={quality,gate};
 if(quality==='miss'){run.failed=true;run.failure=reason;return}
 gate.cleared=true;gate.clearedAt=run.time;gate.quality=quality;
 run.score++;
 if(quality==='perfect')run.perfect++;
 run.lastGate=gate;
}
function stepSawWeave(run,gate,at,pace){
 const edge=sawEdge(run),reach=(sawWallSize+sawWheelDepth)*.5/drillViewScale(pace.speed);
 if(Math.abs(run.x)>edge+2){resolve(run,gate,-1,'fall');return;}
 if(at<gate.distance-reach)return;
 gate.opening??=pace.opening;
 const [left,right]=sawPassage(gate,gate.opening,edge);
 const rim=sawRadius-2;
 const clearance=Math.min(left>-edge?run.x-left:Infinity,right<edge?right-run.x:Infinity)-rim;
 const margin=clearance/((right-left)/2-rim);
 gate.margin=Math.min(gate.margin??1,margin);
 if(margin<0||at>=gate.distance+reach)resolve(run,gate,gate.margin);
}
function stepForge(run,gate,dt,pace){
 if(run.held)run.charge=Math.min(1,run.charge+dt*(1.48+slowTime(run.time)*.0055));
 if(run.pressed){
  run.pressed=false;
  const charge=run.charge;run.charge=0;
  const approach=(gate.distance-run.dist)/pace.speed;
  const precision=1-Math.abs(charge-gate.charge)/pace.opening;
  resolve(run,gate,approach<=pace.strike&&approach>=-.01?precision:-1);
 }
}
export function stepDrill(run,dt,axis=0){
 run.event=null;
 if(run.failed)return;
 const pace=activeDrillPace(run),gate=activeDrillGate(run);
 run.time+=dt;
 const at=run.dist+pace.speed*dt;
 if(run.kind==='spike')stepForge(run,gate,dt,pace);
 else{
  const saw=run.kind==='saw',banks=saw&&run.version>=bankedSawRunVersion;
  if(axis&&saw)steerDrill(run,run.aim+axis*dt*(banks?500:540));
  run.v+=((run.aim-run.x)*(saw?112:181)-run.v*(banks?19:saw?16:23))*dt;
  run.x+=run.v*dt;
  if(run.kind==='endurance')run.lift+=(Number(run.inverted)-run.lift)*Math.min(1,dt*7);
 }
 if(run.kind==='saw'&&run.version>=sawWeaveVersion){
  if(run.version>=firstSawRunVersion){
   const safe=run.version<terrainSawRunVersion||moveSawOverTerrain(run,at,dt,pace.speed);
   const result=safe?sawRunContact(run,gate,at):{margin:-1,reason:'fall'};
   if(result?.margin<0&&(run.shield||run.protectedUntil>run.time)){
    if(run.shield){
     run.shield=false;run.protectedUntil=run.time+.95;
     run.event={quality:'shield',gate};
    }
    // Recover on the nearest supported strip, even on the split bridge.
    if(!safe){
     const floor=sawTerrainAt(at,run.trackSeed,run.version);
     for(const x of [0,-102,102,-68,68]){
      const y=sawDeckHeight(floor,at,x,run);
      if(y===null)continue;
      Object.assign(run,{aim:x,x,v:0,sawHeight:y,sawVy:0,sawGrounded:true});
      break;
     }
    }else{
     // Absorbing a wall is not a scored clear. Advance past that gate once.
     gate.cleared=true;gate.clearedAt=run.time;gate.quality='shield';run.lastGate=gate;
    }
   }else if(result)resolve(run,gate,result.margin,result.reason);
  }else stepSawWeave(run,gate,at,pace);
  if(run.failed)run.dist=at;
 }else if(!run.failed&&!gate.cleared&&at>=gate.distance){
  let margin=-1;
  if(run.kind==='saw'){
   gate.opening=pace.opening;
   const [left,right]=sawPassage(gate,pace.opening,sawEdge(run));
   margin=(Math.min(run.x-left,right-run.x)-sawRadius)/((right-left)/2-sawRadius);
  }
  if(run.kind==='endurance'){
   gate.inverted=run.inverted;
   const lane=gate.lanes.reduce((best,next)=>Math.abs(run.x-drillLanes[next])<Math.abs(run.x-drillLanes[best])?next:best);
   margin=1-Math.abs(run.x-drillLanes[lane])/pace.opening;
   resolve(run,gate,margin);
   if(gate.cleared){
    const portal=gravityPortals[portalSlot(gate,lane)];
    run.event.portal=portal;gate.portal=portal;
    run.inverted=portal==='green'?!run.inverted:portal==='yellow';
   }
  }else resolve(run,gate,margin);
 }
 if(run.failed)return;
 run.dist=at;
 const oldest=run.gates[0],chase=run.kind==='saw'&&run.version>=4;
 const lastRow=chase?oldest.rows.at(-1).distance:oldest.distance;
 if((!chase||oldest.cleared)&&lastRow<run.dist-230/drillViewScale(pace.speed,run))run.gates.shift();
 fillCourse(run);
}
