import {sawObstaclePosition,sawTerrainAt,terrainSawRunVersion} from './saw-run-terrain.js';

export const firstSawRunVersion=3;
const straightSawRunVersion=5;
export const sawRunVersion=terrainSawRunVersion;
export const sawRunCourse='saw-run';
export const sawRunBlade={halfWidth:9,halfLength:31};

const turn=2*Math.PI;
const sections=['tunnel','laser','slalom','chicane','tunnel','laser','chicane','slalom'];

export function sawRunRoad(distance,seed,version=firstSawRunVersion){
 if(version>=terrainSawRunVersion)return {x:0,z:sawTerrainAt(distance,seed).height,edge:218};
 if(version>=straightSawRunVersion)return {x:0,z:0,edge:218};
 const phase=seed/0x100000000*turn;
 const side=seed%2?1:-1;
 return {
  x:side*(278*Math.sin(distance/435)+119*Math.sin(distance/1000+phase)),
  z:41*Math.sin(distance/640+phase)+26*Math.sin(distance/1030),
  edge:216+15*Math.cos(distance/356+phase)-(version>=4?Math.min(32,Math.max(0,distance)/720):0)
 };
}

export function sawRunGate(run,distance,speed){
 const index=run.serial;
 if(run.version>=4)return obstacleGroup(run,index,distance,speed);
 const type=sections[(index-1)%sections.length];
 const direction=run.random()<.5?1:-1;
 const phase=run.random()*turn;
 const rows=[{distance,type,direction,phase,depth:type==='laser'?54:44}];
 if(type==='chicane')rows.push({distance:distance+Math.max(182,speed*.38),type,direction:-direction,phase,depth:44});
 return {index,distance,rows,cleared:false};
}

const curvedSections=['tunnel','laser','fork','chicane','shutter','switchback','pillars','slalom','portico','laser','fork','shutter'];
const straightSections=['tunnel','laser','fork','rotor','shutter','switchback','rotor','pillars','portico','laser','rotor','shutter'];
function obstacleGroup(run,index,distance,speed){
 // Introduce the obstacles in order. Later groups rotate with the seed.
 const courseSections=run.version>=straightSawRunVersion?straightSections:curvedSections;
 const loop=Math.floor((index-1)/courseSections.length);
 const type=courseSections[(index-1+loop*(1+run.trackSeed%5))%courseSections.length];
 const direction=run.random()<.5?-1:1,phase=run.random()*turn;
 const depth=type==='rotor'?204:type==='laser'?46:38;
 const secondRow=['chicane','switchback','portico'].includes(type)?Math.max(166,speed*.39):0;
 if(run.version>=terrainSawRunVersion){
  const reach=depth/2+sawRunBlade.halfLength,previous=run.gates.at(-1)?.rows.at(-1);
  if(previous)distance=Math.max(distance,previous.distance+previous.depth/2+sawRunBlade.halfLength+speed*.53+reach);
  distance=sawObstaclePosition(distance,run.trackSeed,reach,secondRow,type==='rotor');
 }
 const rows=[{distance,type,direction,phase,depth}];
 if(secondRow){
  rows.push({distance:distance+secondRow,type,direction:type==='portico'?direction:-direction,phase,depth:38});
 }
 return {index,distance,rows,cleared:false};
}

export function sawRunRotor(row,time){
 const pressure=Math.min(1,row.distance/38000);
 return {
  x:row.direction*(27+pressure*26),
  angle:row.phase+row.direction*time*(1.36+pressure*.82),
  halfLength:84+pressure*9,halfDepth:13+pressure*3,height:59
 };
}

// Separation along the two track axes and the two axes of the spinning block.
function rotorClearance(row,time,x,ahead,bladeWidth){
 const rotor=sawRunRotor(row,time),dx=x-rotor.x;
 const {halfLength:long,halfDepth:thin}=rotor,bladeLength=sawRunBlade.halfLength;
 const cos=Math.cos(rotor.angle),sin=Math.sin(rotor.angle);
 const c=Math.abs(cos),s=Math.abs(sin);
 return Math.max(
  Math.abs(dx)-bladeWidth-long*c-thin*s,
  Math.abs(ahead)-bladeLength-long*s-thin*c,
  Math.abs(dx*cos+ahead*sin)-long-bladeWidth*c-bladeLength*s,
  Math.abs(-dx*sin+ahead*cos)-thin-bladeWidth*s-bladeLength*c
 );
}

function modernBarriers(run,row,time,edge){
 const {type,direction,phase,distance}=row;
 const pressure=Math.min(1,distance/38000);
 const terrain=run.version>=terrainSawRunVersion;
 const wall=(left,right,height,laser=false)=>({left,right,height,laser});
 if(type==='laser'){
  const half=39+pressure*6-(terrain?3:0),mid=(edge-half-15)*Math.sin(phase+time*(1.62+pressure*.49));
  return [wall(mid-half,mid+half,66,true)];
 }
 if(type==='fork'||type==='pillars'){
  const half=type==='fork'?41:27,mid=direction*(type==='fork'?16:45),outer=type==='fork'?17:31;
  return [wall(-edge,-edge+outer,67),wall(mid-half,mid+half,type==='fork'?106:83),wall(edge-outer,edge,67)];
 }
 const shutter=type==='shutter',tunnel=type==='tunnel'||type==='portico';
 const center=shutter?Math.sin(phase+time*(1.06+.22*pressure))*(terrain?62:69):
  direction*(tunnel?52:type==='switchback'?68:79);
 const gap=(tunnel?91:shutter?90:type==='slalom'?83:87)-pressure*21+(terrain?8:0);
 const height=tunnel?107:shutter?76:type==='switchback'?90:61;
 return [wall(-edge,center-gap,height,shutter),wall(center+gap,edge,height,shutter)];
}

export function sawRunBarriers(run,row,time){
 if(row.type==='rotor')return [];
 const {edge}=sawRunRoad(row.distance,run.trackSeed,run.version);
 if(run.version>=4)return modernBarriers(run,row,time,edge);
 if(row.type==='laser'){
  const halfWidth=47;
  const x=Math.sin(row.phase+time*(1.56+Math.min(.72,row.distance/39000)))*(edge-halfWidth-14);
  return [{left:x-halfWidth,right:x+halfWidth,height:69,laser:true}];
 }
 const tunnel=row.type==='tunnel',chicane=row.type==='chicane';
 const center=row.direction*(tunnel?54:chicane?69:103);
 const opening=Math.max(chicane?92:85,(tunnel?105:chicane?99:102)-row.distance/2300);
 const height=tunnel?112:chicane?56:82;
 return [{left:-edge,right:center-opening,height},{left:center+opening,right:edge,height}];
}

export function sawRunContact(run,gate,distance){
 if(Math.abs(run.x)>sawRunRoad(distance,run.trackSeed,run.version).edge)return {margin:-1,reason:'fall'};
 const bladeWidth=run.version>=straightSawRunVersion?14:sawRunBlade.halfWidth;
 for(const row of gate.rows){
  const ahead=row.distance-distance,reach=sawRunBlade.halfLength+row.depth/2;
  if(Math.abs(ahead)>reach)continue;
  if(row.type==='rotor'){
   const margin=rotorClearance(row,run.time,run.x,ahead,bladeWidth)/59;
   if(margin<0)return {margin};
   gate.margin=Math.min(gate.margin??1,margin);
   continue;
  }
  for(const {left,right} of sawRunBarriers(run,row,run.time)){
   const margin=(Math.max(left-run.x,run.x-right)-bladeWidth)/59;
   if(margin<0)return {margin};
   gate.margin=Math.min(gate.margin??1,margin);
  }
 }
 const last=gate.rows.at(-1);
 if(distance>last.distance+last.depth/2+sawRunBlade.halfLength)return {margin:gate.margin??1};
}
