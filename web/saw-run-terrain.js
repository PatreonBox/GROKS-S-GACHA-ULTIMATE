export const terrainSawRunVersion=6;
export const segmentedSawRunVersion=7;
export const openDeckSawRunVersion=8;
export const bankedSawRunVersion=9;
export const twinSawRunVersion=10;
export const shuttleSawRunVersion=11;
export const sawRunGravity=1740;
// A marked takeoff, long flat run-out and a moving bridge repeat once per circuit.
const launchDeck={points:[[0,0],[284,0],[680,122],[2350,0],[2560,0]],gap:2,boost:true};
const runway={points:[[0,0],[2560,0]],runway:true};
const twinDeck={points:[[0,0],[2560,0]],twin:true};
const flightLength=2140;
const length=2560;
const profiles=[
 {points:[[0,0],[144,0],[550,-168],[1300,-168],[1706,0],[2560,0]]},
 {points:[[0,0],[170,0],[540,-152],[1170,-152],[1490,-20],[1850,-20],[2180,-156],[2560,0]]},
 {points:[[0,0],[160,0],[388,94],[1040,94],[1500,-96],[1990,-96],[2222,0],[2560,0]]},
 {points:[[0,0],[154,0],[397,-100],[863,-100],[1104,-200],[1610,-200],[2093,0],[2560,0]]},
 {points:[[0,0],[205,0],[440,-96],[785,-96],[1090,30],[1243,-77],[1521,-191],[2035,-191],[2495,0],[2560,0]],gap:4},
 {points:[[0,0],[220,0],[467,-102],[744,-102],[948,-18],[1107,-126],[1326,-217],[2030,-217],[2556,0],[2560,0]],gap:4},
 {points:[[0,0],[178,0],[444,110],[678,110],[864,187],[1042,70],[1284,-30],[1940,-30],[2220,86],[2560,0]],gap:4}
];

// Regular banks of flat, downhill and launch sections keep a seed readable at speed.
const courses=[
 [4,1,2,5,3,6,2,1],[6,3,5,2,1,4,3,2],[5,2,1,6,3,4,2,3],
 [4,3,6,1,2,5,3,1],[6,1,3,4,2,5,1,3],[5,3,2,4,1,6,3,2]
];
function routePiece(index,seed){
 if(index<=0)return profiles[0];
 const cycle=Math.floor((index-1)/8);
 const mixed=(seed^Math.imul(cycle+1,0x9e3779b9))>>>0;
 return profiles[courses[mixed%courses.length][(index-1)%8]];
}

const segmentedProfiles=new Map(profiles.map(profile=>{
 const {points,gap}=profile;
 return [profile,gap===undefined?profile:{gap,points:points.map(([x,z],i)=>[x+(i===gap+1?92:0),z])}];
}));

function sectorPiece(sector,seed,version){
 if(version>=twinSawRunVersion){
  if(sector%8===3)return launchDeck;
  if(sector%8===4)return runway;
  if(sector%8===5)return twinDeck;
 }
 const piece=routePiece(sector,seed);
 return version>=segmentedSawRunVersion?segmentedProfiles.get(piece):piece;
}

function bridgeIn(sector,seed,version){
 const banks=version>=bankedSawRunVersion;
 if(version<segmentedSawRunVersion||sector<0||(!banks&&sector===0))return null;
 const piece=sectorPiece(sector,seed,version);
 if(piece.runway)return null;
 if(piece.twin){
  const center=sector*length+1190;
  return {center,height:0,start:center-261,end:center+261,twin:true,single:version>=shuttleSawRunVersion&&(Math.floor(sector/8)+seed)%2===0,phase:(seed%619)*.016+sector};
 }
 if(version>=openDeckSawRunVersion&&hasLaneHole(sector,seed))return null;
 const {points,gap}=sectorPiece(sector,seed,version);
 if(gap!==undefined)return null;
 const flat=points.find(([x,z],i)=>points[i+1]?.[1]===z&&points[i+1][0]-x>=435);
 if(!flat)return null;
 const [x,height]=flat,center=sector*length+x+217;
 const span=banks?140:164;
 return {center,height,start:center-span,end:center+span,phase:(seed%619)*.016+sector*1.17};
}

const hasLaneHole=(sector,seed)=>sector%4===1+seed%2||sector%7===5;

function laneHole(sector,seed,version){
 if(version<openDeckSawRunVersion||sector<=1||!hasLaneHole(sector,seed))return null;
 const piece=sectorPiece(sector,seed,version);
 if(piece.runway||piece.twin)return null;
 const {points,gap}=sectorPiece(sector,seed,version);
 if(gap!==undefined)return null;
 const flat=points.find(([x,z],i)=>points[i+1]?.[1]===z&&points[i+1][0]-x>=435);
 if(!flat)return null;
 const origin=sector*length+Math.max(flat[0],530);
 const inset=version>=bankedSawRunVersion?36:43;
 return {start:origin+43,end:origin+297,left:-inset,right:inset};
}

export function sawTerrainAt(distance,seed,version=terrainSawRunVersion){
 if(distance<0)return {deck:true,start:-Infinity,end:0,height:0,grade:0,ramp:false,edge:218,columns:5};
 const sector=Math.floor(distance/length),origin=sector*length;
 const {points,gap}=sectorPiece(sector,seed,version);
 let i=0;
 while(i<points.length-2&&distance>=origin+points[i+1][0])i++;
 const [a,z]=points[i],[b,next]=points[i+1];
 const start=origin+a,end=origin+b,grade=(next-z)/(b-a);
 const local=distance-origin;
 const piece=sectorPiece(sector,seed,version);
 const narrow=version>=segmentedSawRunVersion&&sector>0&&gap===undefined&&!piece.runway&&!piece.twin;
 const banks=version>=bankedSawRunVersion;
 const taper=narrow?Math.max(0,Math.min(1,(local-(banks?260:315))/(banks?310:205),(2310-local)/(banks?320:250))):0;
 return {deck:i!==gap,start,end,height:z+(distance-start)*grade,grade,ramp:i+1===gap,booster:!!piece.boost&&i+1===gap,
  startHeight:z,lip:i===gap+1,edge:218-(banks?73:87.2)*taper,columns:taper>.35?3:5,
  bridge:bridgeIn(sector,seed,version),hole:laneHole(sector,seed,version)};
}

export function sawBridgePose(bridge,time,seed,version){
 const edge=sawTerrainAt(bridge.center,seed,version).edge,width=edge-8;
 if(version>=bankedSawRunVersion){
  const phase=time*1.20+bridge.phase;
  return {angle:.12*Math.sin(phase+.6),tilt:.235*Math.sin(phase),width,depth:154};
 }
 return {angle:.30*Math.sin(time*1.48+bridge.phase),tilt:0,width,depth:Math.min(118,153-width*.30)};
}

export function twinPlatforms(bridge,time){
 if(bridge.single)return [{x:Math.sin(bridge.phase+time*1.15)*106,half:76,depth:269}];
 const phase=bridge.phase+time*1.42,drift=32*Math.sin(phase),spread=102+12*Math.sin(phase*1.5);
 return [-1,1].map(side=>({x:drift+side*spread,half:69,depth:269}));
}
function bridgeSurface(bridge,distance,x,run){
 if(bridge.twin){
  return twinPlatforms(bridge,run.time).some(p=>Math.abs(x-p.x)<=p.half&&Math.abs(distance-bridge.center)<=p.depth)?bridge.height:null;
 }
 const {angle,tilt,width,depth}=sawBridgePose(bridge,run.time,run.trackSeed,run.version);
 const back=bridge.center-distance,cos=Math.cos(angle),sin=Math.sin(angle);
 const across=(x*cos+back*sin)/Math.cos(tilt),along=back*cos-x*sin;
 return Math.abs(across)<=width&&Math.abs(along)<=depth?bridge.height+across*Math.sin(tilt):null;
}
export function sawBridgeSupports(bridge,distance,x,run){
 return bridgeSurface(bridge,distance,x,run)!==null;
}

const overBridge=(floor,distance)=>floor.bridge&&distance>=floor.bridge.start&&distance<floor.bridge.end;

export function sawDeckHeight(floor,distance,x,run){
 const {bridge,hole}=floor;
 if(overBridge(floor,distance))return bridgeSurface(bridge,distance,x,run);
 const overHole=hole&&distance>=hole.start&&distance<hole.end&&x>hole.left&&x<hole.right;
 const deck=floor.deck&&Math.abs(x)<=floor.edge&&!overHole?floor.height:null;
 // The plate overlaps the fixed lips. Its higher surface carries the wheel in the overlap.
 if(run.version>=bankedSawRunVersion&&bridge&&distance>=bridge.start-42&&distance<=bridge.end+42){
  const surface=bridgeSurface(bridge,distance,x,run);
  if(surface!==null)return Math.max(deck??-Infinity,surface);
 }
 return deck;
}
export function sawDeckSupports(floor,distance,x,run){
 return sawDeckHeight(floor,distance,x,run)!==null;
}

// Reserve the takeoff, all possible landing points and enough room to see the next obstacle.
export function sawObstaclePosition(distance,seed,reach,secondRow,flat,version=terrainSawRunVersion,clearance=0){
 for(;;){
  let end=distance+secondRow+reach;
  for(let sector=Math.floor((distance-reach)/length);sector*length<=end;sector++){
   const {points,gap}=sectorPiece(sector,seed,version);
   const bridge=bridgeIn(sector,seed,version);
   const lead=bridge?.twin?900:Math.max(140,clearance),exit=bridge?.twin?815:Math.max(210,clearance);
   if(bridge&&end>=bridge.start-lead&&distance-reach<bridge.end+exit){
    distance=bridge.end+exit+reach;end=distance+secondRow+reach;
   }
   const hole=laneHole(sector,seed,version);
   if(hole&&end>=hole.start-Math.max(162,clearance)&&distance-reach<hole.end+Math.max(210,clearance)){
    distance=hole.end+Math.max(210,clearance)+reach;end=distance+secondRow+reach;
   }
   if(gap===undefined)continue;
   const launch=sector*length+points[gap][0],clear=launch+(sectorPiece(sector,seed,version).boost?flightLength+1320:version>=segmentedSawRunVersion?1450:1160);
   if(end<launch-Math.max(232,clearance)||distance-reach>=clear)continue;
   distance=clear+reach;end=distance+secondRow+reach;
  }
  if(!flat)return distance;
  const a=sawTerrainAt(distance-reach,seed,version);
  if(a.deck&&a.grade===0&&a.end>=end)return distance;
  distance=a.end+reach+.01;
 }
}

function rollOpenDeck(run,distance,dt,speed,floor){
 const approach=sawTerrainAt(run.dist,run.trackSeed,run.version);
 const banks=run.version>=bankedSawRunVersion,surface=sawDeckHeight(floor,distance,run.x,run);
 // Integrate the boost by distance. Every attainable approach speed lands on the same runway.
 if(run.sawGrounded&&approach.booster&&distance>=approach.end&&Math.abs(run.x)<=approach.edge){
  run.launchAt=approach.end;run.sawGrounded=false;run.sawBoostedAt=run.time;
 }
 if(run.launchAt!==undefined){
  const t=(distance-run.launchAt)/flightLength;
  if(t<1){
   run.sawHeight=(1-t)*(122+770*t);
   run.sawVy=(648-1540*t)*speed/flightLength;
   return true;
  }
  delete run.launchAt;
  if(surface===null)return false;
  run.sawHeight=surface;run.sawVy=0;run.sawGrounded=true;run.sawLandedAt=run.sawBoostLandedAt=run.time;
  return true;
 }
 const gravity=1580+Math.max(0,speed-1180)*2.2;
 let airborne=dt,atTakeoff=approach.height;
 if(run.sawGrounded){
  if(surface!==null){run.sawHeight=surface;return true;}
  if(banks&&approach.bridge)atTakeoff=run.sawHeight;
  const acrossLip=approach.ramp&&distance>=approach.end;
  if(acrossLip){
   atTakeoff+=(approach.end-run.dist)*approach.grade;
   airborne=(distance-approach.end)/speed;
  }
  const bridge=overBridge(floor,distance)||overBridge(approach,run.dist);
  run.sawHeight=atTakeoff;
  run.sawVy=approach.ramp?Math.min(525,approach.grade*speed+265):
   bridge&&!banks?Math.min(154,92+speed*.065):approach.grade*speed;
  run.sawGrounded=false;
 }
 const airborneHeight=run.sawHeight+run.sawVy*airborne-gravity*airborne**2*.5;
 const previousSurface=banks&&approach.bridge?
  sawDeckHeight(approach,run.dist,run.x-run.v*dt,{...run,time:run.time-dt})??atTakeoff:atTakeoff;
 const wasAbove=run.sawHeight>=previousSurface-.01;
 if(surface!==null&&wasAbove&&airborneHeight<=surface){
  run.sawHeight=surface;run.sawVy=0;run.sawGrounded=true;run.sawLandedAt=run.time;
 }else{
  run.sawHeight=airborneHeight;
  run.sawVy-=gravity*airborne;
 }
 return run.sawHeight>=floor.height-112;
}

export function moveSawOverTerrain(run,distance,dt,speed){
 const {version,trackSeed,x}=run,floor=sawTerrainAt(distance,trackSeed,version);
 if(version>=openDeckSawRunVersion)return rollOpenDeck(run,distance,dt,speed,floor);
 const {bridge}=floor,segmented=version>=segmentedSawRunVersion;
 const onBridge=bridge&&distance>=bridge.start&&distance<bridge.end;
 const supported=onBridge?sawBridgeSupports(bridge,distance,x,run):floor.deck;
 const gravity=segmented?1580:sawRunGravity;
 let airTime=dt;
 if(run.sawGrounded){
  if(supported){run.sawHeight=floor.height;return true}
  if(onBridge){run.sawVy=0;}
  else{
   // Use the exact lip crossing within the fixed simulation tick.
   const approach=sawTerrainAt(run.dist,trackSeed,version);
   airTime=(distance-floor.start)/speed;
   run.sawHeight=floor.startHeight;
   run.sawVy=segmented?Math.min(525,approach.grade*speed+265):Math.min(322,approach.grade*speed);
  }
  run.sawGrounded=false;
 }
 const heightAt=t=>run.sawHeight+run.sawVy*t-gravity*t*t*.5;
 if(floor.deck&&floor.lip&&run.dist<floor.start&&heightAt((floor.start-run.dist)/speed)<floor.startHeight)return false;
 const height=heightAt(airTime);
 if(segmented&&height<floor.height-32)return false;
 if(supported&&height<=floor.height){
  run.sawHeight=floor.height;
  run.sawVy=0;
  run.sawGrounded=true;
  run.sawLandedAt=run.time;
 }else{
  run.sawHeight=height;
  run.sawVy-=gravity*airTime;
 }
 return true;
}
