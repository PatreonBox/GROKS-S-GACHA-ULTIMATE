import {sawObstaclePosition,sawTerrainAt,terrainSawRunVersion,segmentedSawRunVersion,openDeckSawRunVersion,bankedSawRunVersion,twinSawRunVersion,shuttleSawRunVersion} from './saw-run-terrain.js';

export const firstSawRunVersion=3;
const straightSawRunVersion=5;
export const extendedSawRunVersion=shuttleSawRunVersion+1;
export const sawRunVersion=extendedSawRunVersion;
export const sawRunCourse='saw-run';
export const sawRunBlade={halfWidth:9,halfLength:31};
export const sawRunXpScale=(kind,version)=>kind==='saw'&&version>=openDeckSawRunVersion?5/7:1;

const turn=2*Math.PI;
const sections=['tunnel','laser','slalom','chicane','tunnel','laser','chicane','slalom'];

export function sawRunRoad(distance,seed,version=firstSawRunVersion){
 if(version>=terrainSawRunVersion){
  const {height,edge,columns}=sawTerrainAt(distance,seed,version);
  return {x:0,z:height,edge,columns};
 }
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
const twinSections=['tunnel','laser','fork','rotor','switchback','gantry','scissors','slalom','rotor','pillars','portico','stagger','laser','chicane','scissors'];
const openDeckSections=['tunnel','laser','fork','rotor','switchback','gantry','chicane','slalom','rotor','pillars','portico','stagger','laser','switchback'];
function obstacleGroup(run,index,distance,speed){
 // Introduce the obstacles in order. Later groups rotate with the seed.
 const openDeck=run.version>=openDeckSawRunVersion;
 const banks=run.version>=bankedSawRunVersion;
 const courseSections=run.version>=twinSawRunVersion?twinSections:openDeck?openDeckSections:run.version>=straightSawRunVersion?straightSections:curvedSections;
 const loop=Math.floor((index-1)/courseSections.length);
 const type=courseSections[(index-1+loop*(1+run.trackSeed%5))%courseSections.length];
 const direction=run.random()<.5?-1:1,phase=run.random()*turn;
 const segmented=run.version>=segmentedSawRunVersion;
 const depth=type==='rotor'?204:type==='laser'?46:38;
 const double=['chicane','switchback','portico'].includes(type);
 let secondRow=double?Math.max(166,speed*(banks?.85:openDeck?.68:segmented?.57:.39)):0;
 if(run.version>=terrainSawRunVersion){
  const reach=depth/2+sawRunBlade.halfLength,previous=run.gates.at(-1)?.rows.at(-1);
  if(previous)distance=Math.max(distance,previous.distance+previous.depth/2+sawRunBlade.halfLength+speed*(banks?.78:segmented?.64:.53)+reach);
  // At high speed a pair can span an entire sector. Place the first wall
  // without waiting for both walls to fit on one uninterrupted stretch.
  if(run.version>=extendedSawRunVersion&&speed>1500){
   const clearance=speed*.24;
   distance=sawObstaclePosition(distance,run.trackSeed,reach,0,type==='rotor',run.version,clearance);
   if(secondRow){
    const second=sawObstaclePosition(distance+secondRow,run.trackSeed,reach,0,false,run.version,clearance);
    // A ramp or bridge can take the place of the second turn.
    secondRow=second-distance<=speed*1.22?second-distance:0;
   }
  }else distance=sawObstaclePosition(distance,run.trackSeed,reach,secondRow,type==='rotor',run.version);
 }
 const rows=[{distance,type,direction,phase,depth}];
 if(type==='rotor'&&segmented)rows[0].span=sawRunRoad(distance,run.trackSeed,run.version).edge/218;
 if(secondRow){
  rows.push({distance:distance+secondRow,type,direction:type==='portico'?direction:-direction,phase,depth:38});
 }
 return {index,distance,rows,cleared:false};
}

export function sawRunRotor(row,time){
 const pressure=Math.min(1,row.distance/38000);
 return {
  x:row.direction*(27+pressure*26)*(row.span??1),
  angle:row.phase+row.direction*time*(1.36+pressure*.82),
  halfLength:(84+pressure*9)*(row.span??1),halfDepth:13+pressure*3,height:59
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
 const terrain=run.version>=terrainSawRunVersion;
 const segmented=run.version>=segmentedSawRunVersion;
 const banks=run.version>=bankedSawRunVersion;
 const pressure=Math.min(segmented?.75:1,distance/(banks?47000:38000));
 const wall=(left,right,height,laser=false)=>({left,right,height,laser});
 if(type==='scissors'){
  const center=edge*(.51+.14*Math.sin(phase+time*1.46));
  const drift=edge*.12*Math.cos(phase+time*1.46),half=edge*.115;
  return [-1,1].map(side=>wall(side*center+drift-half,side*center+drift+half,86,true));
 }
 if(type==='laser'){
  const half=(banks?32:39)+pressure*6-(terrain?3:0),sweep=banks?.92+pressure*.32:segmented?1.12+pressure*.38:1.62+pressure*.49;
  const mid=(edge-half-15)*Math.sin(phase+time*sweep);
  return [wall(mid-half,mid+half,66,true)];
 }
 if(type==='fork'||type==='pillars'){
  const ratio=segmented?edge/218:1;
  const half=(type==='fork'?41:27)*ratio,mid=direction*(type==='fork'?16:45)*ratio,outer=(type==='fork'?17:31)*ratio;
  return [wall(-edge,-edge+outer,67),wall(mid-half,mid+half,type==='fork'?106:83),wall(edge-outer,edge,67)];
 }
 if(run.version>=openDeckSawRunVersion){
  if(type==='switchback'||type==='chicane'){
   const lane=direction*edge*(banks?.48:.56),half=edge*(banks?.39:.33);
   return [wall(-edge,lane-half,type==='switchback'?75:95),wall(lane+half,edge,57)];
  }
  if(type==='gantry')return [wall(-edge,-edge*.42,105),wall(edge*.42,edge,105)];
  if(type==='stagger'){
   const main=direction>0?wall(-edge,0,92):wall(0,edge,92);
   const pillar=direction*edge*.76;
   return [main,wall(pillar-10,pillar+10,112)];
  }
 }
 const shutter=type==='shutter',tunnel=type==='tunnel'||type==='portico';
 const shift=segmented?edge/218:1,center=(shutter?Math.sin(phase+time*(1.06+.22*pressure))*(terrain?62:69):
  direction*(tunnel?52:type==='switchback'?68:79))*Math.min(1,shift);
 const opening=(tunnel?91:shutter?90:type==='slalom'?83:87)-pressure*21+(terrain?8:0)+(banks?14:0);
 const gap=segmented?Math.min(edge-Math.abs(center)-12,opening):opening;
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
 const openDeck=run.version>=openDeckSawRunVersion;
 if(!openDeck&&Math.abs(run.x)>sawRunRoad(distance,run.trackSeed,run.version).edge){
  const bridge=run.version>=segmentedSawRunVersion?sawTerrainAt(distance,run.trackSeed,run.version).bridge:null;
  if(!bridge||distance<bridge.start||distance>=bridge.end)return {margin:-1,reason:'fall'};
 }
 const bladeWidth=run.version>=bankedSawRunVersion?11:run.version>=straightSawRunVersion?14:sawRunBlade.halfWidth;
 for(const row of gate.rows){
  const ahead=row.distance-distance,reach=sawRunBlade.halfLength+row.depth/2;
  if(Math.abs(ahead)>reach)continue;
  const elevation=openDeck?run.sawHeight-sawRunRoad(row.distance,run.trackSeed,run.version).z:0;
  if(row.type==='rotor'){
   if(elevation>=sawRunRotor(row,run.time).height+3)continue;
   const margin=rotorClearance(row,run.time,run.x,ahead,bladeWidth)/59;
   if(margin<0)return {margin};
   gate.margin=Math.min(gate.margin??1,margin);
   continue;
  }
  for(const {left,right,height} of sawRunBarriers(run,row,run.time)){
   if(elevation>=height)continue;
   const margin=(Math.max(left-run.x,run.x-right)-bladeWidth)/59;
   if(margin<0)return {margin};
   gate.margin=Math.min(gate.margin??1,margin);
  }
 }
 const last=gate.rows.at(-1);
 if(distance>last.distance+last.depth/2+sawRunBlade.halfLength)return {margin:gate.margin??1};
}
