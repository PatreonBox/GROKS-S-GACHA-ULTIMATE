export const terrainSawRunVersion=6;
export const sawRunGravity=1740;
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

export function sawTerrainAt(distance,seed){
 if(distance<0)return {deck:true,start:-Infinity,end:0,height:0,grade:0,ramp:false};
 const sector=Math.floor(distance/length),origin=sector*length;
 const {points,gap}=routePiece(sector,seed);
 let i=0;
 while(i<points.length-2&&distance>=origin+points[i+1][0])i++;
 const [a,z]=points[i],[b,next]=points[i+1];
 const start=origin+a,end=origin+b,grade=(next-z)/(b-a);
 return {deck:i!==gap,start,end,height:z+(distance-start)*grade,grade,ramp:i+1===gap,
  startHeight:z,lip:i===gap+1};
}

// Reserve the takeoff, all possible landing points and enough room to see the next obstacle.
export function sawObstaclePosition(distance,seed,reach,secondRow,flat){
 for(;;){
  let end=distance+secondRow+reach;
  for(let sector=Math.floor((distance-reach)/length);sector*length<=end;sector++){
   const {points,gap}=routePiece(sector,seed);
   if(gap===undefined)continue;
   const launch=sector*length+points[gap][0],clear=launch+1160;
   if(end<launch-232||distance-reach>=clear)continue;
   distance=clear+reach;end=distance+secondRow+reach;
  }
  if(!flat)return distance;
  const a=sawTerrainAt(distance-reach,seed);
  if(a.deck&&a.grade===0&&a.end>=end)return distance;
  distance=a.end+reach+.01;
 }
}

export function moveSawOverTerrain(run,distance,dt,speed){
 const floor=sawTerrainAt(distance,run.trackSeed);
 let airTime=dt;
 if(run.sawGrounded){
  if(floor.deck){run.sawHeight=floor.height;return true}
  // Use the exact lip crossing within the fixed simulation tick.
  const approach=sawTerrainAt(run.dist,run.trackSeed);
  airTime=(distance-floor.start)/speed;
  run.sawHeight=floor.startHeight;
  run.sawVy=Math.min(322,approach.grade*speed);
  run.sawGrounded=false;
 }
 const heightAt=t=>run.sawHeight+run.sawVy*t-sawRunGravity*t*t*.5;
 if(floor.deck&&floor.lip&&run.dist<floor.start&&heightAt((floor.start-run.dist)/speed)<floor.startHeight)return false;
 const height=heightAt(airTime);
 if(floor.deck&&height<=floor.height){
  run.sawHeight=floor.height;
  run.sawVy=0;
  run.sawGrounded=true;
  run.sawLandedAt=run.time;
 }else{
  run.sawHeight=height;
  run.sawVy-=sawRunGravity*airTime;
 }
 return true;
}
