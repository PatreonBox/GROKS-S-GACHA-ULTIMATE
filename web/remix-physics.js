import {coastsOnRunway,waveRise,waveRunwaySeconds} from './remix-wave.js';
import {legacyLimboApproachSeconds,limboMiniAt,limboTrackSeconds} from './limbo-keys.js';
import {arcadeDistanceAt,arcadeSpeed,gdArcadeSpeed,gdCubePhysics,gdStep,gdFlightVelocity,
 gdBallPhysics,ballFlipVelocity,gdBallSpin,gdUfoImpulse,speedChart} from './arcade-speeds.js';
import {amethystFlightChart,amethystIntroPhysics,amethystGatePhysics,amethystRhythmLayout,amethystRhythmMotion,amethystPillarChart,amethystPillarOrbs,
 amethystSeconds,gdUfoOrbVelocity,stepUfoArc,ufoPhysics} from './remix-ufo.js';

export const VIEW_WIDTH=900,VIEW_HEIGHT=300,CEILING=22,FLOOR=246,STEP=1/180;
export const endlessDuration=300;
const tileSpikeVersion=9;
const rhythmCourseVersion=10;
const contactVersion=11;
const rebuiltArcadeVersion=12;
const openRunwayVersion=13;
const speedPortalVersion=14;
const distinctPlatformsVersion=15;
const limboSlopesVersion=16;
const limboChambersVersion=17;
const limboWideMiniVersion=18;
const soundtrackTuningVersion=19;
export const flightRemixVersion=20;
const fullLengthFunkVersion=21;
const arcadeLayoutsVersion=22;
const amethystGatesVersion=23;
export const arcadeBalanceVersion=24;
const readableNineCirclesVersion=25;
const naturalFunkTempoVersion=25;
const referenceMotionVersion=26;
const referenceFlightVersion=27;
const landingVersion=28;
const gentleBallVersion=29;
const ninePortalsVersion=29;
const lightShipVersion=30;
export const remixPhysicsVersion=lightShipVersion;
export const remixStep=(remix,version=remixPhysicsVersion)=>
 version>=referenceFlightVersion||remix?.mode==='cube'&&version>=referenceMotionVersion?gdStep:STEP;
export const endlessPickupInterval=10,endlessPickupLimit=10;
const keyRadius=12,keyOffsets=[0,-18,18,-36,36,-54,54,-72,72];
const waveGrid=8;
const spikeTile=30;
const GRAVITY=1480,JUMP=510,CUBE_RADIUS=9;
const cubeGravity=1920,cubeJump=456;
const cubeReach=3.4*spikeTile,cubeApex=54;
const BALL_RADIUS=12,BALL_GRAVITY=1600;
const shipBraking=1.55;
const bTrackSeconds=23.952;
const bloodbathBlock=30,bloodbathGateGap=bloodbathBlock*1.2;
const bloodbathCenters=[139,104,147,91,133,171,128,158,108,146,95,130,168,119,153];
const bloodbathTerraces=[134,122,104,96,112,139,160,170,150,124,105,94,114,136,127];
const limboShip={mode:'ship',pattern:[.39,.61,.43,.65,.39,.61],duration:undefined};
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));

function segment(nodes,x){
 let i=1,endIndex=nodes.length-1;
 while(i<endIndex){
  const mid=(i+endIndex)>>>1;
  if(x>nodes[mid].x)i=mid+1;else endIndex=mid;
 }
 const start=nodes[i-1],end=nodes[i],t=clamp((x-start.x)/(end.x-start.x),0,1);
 return [start,end,t];
}
const mix=(x,y,t)=>x+(y-x)*t;

export function beatPlatformY(course,platform,x){
 if(!platform.steps)return platform.base;
 const elapsed=(x-course.beatOrigin)/(course.speed*course.beat)+platform.lead;
 const beats=clamp(elapsed,0,platform.steps),step=Math.floor(beats);
 const drop=clamp((beats-step)*2.8,0,1);
 return platform.base+platform.drop*(step+drop*drop*(3-2*drop));
}

export function groundAt(course,x,progress=x){
 const platform=course.beatPlatforms?.find(({left,right})=>x>=left&&x<right);
 if(platform)return beatPlatformY(course,platform,progress);
 if(course.gaps.some(([a,b])=>x>=a&&x<b))return null;
 const [a,b,t]=segment(course.floor,x);
 return mix(a.y,b.y,t);
}
export function tunnelAt(course,x){
 const [a,b,t]=segment(course.tunnel,x);
 return {top:mix(a.top,b.top,t),bottom:mix(a.bottom,b.bottom,t)};
}
function shape(points,kind){
 const xx=points.map(p=>p[0]),yy=points.map(p=>p[1]);
 return {points,kind,minX:Math.min(...xx),maxX:Math.max(...xx),minY:Math.min(...yy),maxY:Math.max(...yy)};
}
function spike(x,base,height,width=26,down=false){
 return shape([[x-width/2,base],[x,base+(down?height:-height)],[x+width/2,base]],down?'ceiling':'spike');
}
function block(x,y,width,height){
 return shape([[x,y],[x+width,y],[x+width,y+height],[x,y+height]],'block');
}
function lineContinues(a,b,c,edge){
 return c&&Math.abs((b[edge]-a[edge])*(c.x-b.x)-(c[edge]-b[edge])*(b.x-a.x))<1e-8;
}
function tunnelWalls(nodes,mergeEdges=false){
 const hazards=[];
 let roof=nodes[0],bank=nodes[0];
 for(let i=1;i<nodes.length;i++){
  const b=nodes[i],next=mergeEdges?nodes[i+1]:null;
  if(!lineContinues(roof,b,next,'top')){
   if(roof.top>0||b.top>0)hazards.push(shape([[roof.x,0],[b.x,0],[b.x,b.top],[roof.x,roof.top]],'roof'));
   roof=b;
  }
  if(!lineContinues(bank,b,next,'bottom')){
   if(bank.bottom<VIEW_HEIGHT||b.bottom<VIEW_HEIGHT)hazards.push(shape([[bank.x,bank.bottom],[b.x,b.bottom],[b.x,VIEW_HEIGHT],[bank.x,VIEW_HEIGHT]],'bank'));
   bank=b;
  }
 }
 return hazards;
}

function waveTunnel(nodes){
 const snap=n=>Math.round(n/waveGrid)*waveGrid;
 const levels=nodes.map(({x,top,bottom})=>({x:snap(x),top:CEILING+snap(top-CEILING),bottom:CEILING+snap(bottom-CEILING)}));
 const tunnel=[levels[0]];
 let from=levels[0];
 for(const to of levels.slice(1)){
  const length=to.x-from.x;
  if(length<=0)continue;
  const ramp=edge=>{
   const change=clamp(to[edge]-from[edge],-length,length);
   const size=Math.abs(change);
   const start=from.x+Math.floor((length-size)/(2*waveGrid))*waveGrid;
   const end=start+size;
   return {start,end,at:x=>from[edge]+Math.sign(change)*clamp(x-start,0,size)};
  };
  const roof=ramp('top'),floor=ramp('bottom');
  const cuts=[...new Set([roof.start,roof.end,floor.start,floor.end,to.x])].sort((a,b)=>a-b);
  for(const x of cuts)if(x>from.x)tunnel.push({x,top:roof.at(x),bottom:floor.at(x)});
  from=tunnel.at(-1);
 }
 return tunnel;
}
// Connect each pair of terrain samples with true 45-degree faces. Roof and floor
// turn independently, so their clearance can change without horizontal ledges.
function pointedTunnel(nodes){
 const span=64,first=Math.floor((nodes[0].x<=0?-VIEW_WIDTH:nodes[0].x)/span)*span;
 const last=nodes.at(-1).x,layout={tunnel:nodes};
 function sample(x){
  const {top,bottom}=tunnelAt(layout,x),roof=clamp(2*Math.round(top/2),42,164);
  return {x,top:roof,bottom:clamp(2*Math.round(bottom/2),roof+64,228)};
 }
 const out=[sample(first)];
 let left=out[0];
 for(let x=first+span;x<=last+span;x+=span){
  const next=sample(x);
  function slope(edge){
   const rise=clamp(next[edge]-left[edge],-span+4,span-4);
   const peak=(span+rise)/2;
   return {peak,at:dx=>left[edge]+(dx<=peak?dx:2*peak-dx)};
  }
  const upper=slope('top'),lower=slope('bottom');
  for(const dx of [...new Set([upper.peak,lower.peak,span])].sort((a,b)=>a-b)){
   out.push({x:left.x+dx,top:upper.at(dx),bottom:lower.at(dx)});
  }
  left=out.at(-1);
 }
 return out;
}

function triangularTunnel(nodes,remix){
 const step=remix.mark==='RINGS'?144:132,half=remix.mark==='MINI'?43:remix.tier>=9?47:50;
 const first=Math.floor((nodes[0].x<=0?-VIEW_WIDTH:nodes[0].x)/step)*step;
 const end=nodes.at(-1).x,layout={tunnel:nodes};
 const center=x=>{
  const {top,bottom}=tunnelAt(layout,x);
  return Math.round(clamp((top+bottom)/2,120,148));
 };
 const out=[];
 function add(x,y){
  const next={x,top:y-half,bottom:y+half},a=out.at(-2),b=out.at(-1);
  if(a&&b.top-a.top===b.x-a.x&&next.top-b.top===next.x-b.x)out.pop();
  else if(a&&a.top-b.top===b.x-a.x&&b.top-next.top===next.x-b.x)out.pop();
  out.push(next);
 }
 let y=center(first);add(first,y);
 for(let x=first;x<end;x+=step){
  const next=center(x+step),index=Math.round(x/step);
  const sign=(index+(Math.floor(index/7)%2)+remix.id)%2===0?1:-1;
  const rise=(step+sign*(next-y))/2;
  add(x+rise,y+sign*rise);add(x+step,next);y=next;
 }
 return out;
}

function arcadeWaveTunnel(nodes,remix,version){
 if(version>=rebuiltArcadeVersion)return triangularTunnel(nodes,remix);
 return version>=contactVersion?pointedTunnel(nodes):waveTunnel(nodes);
}

function setWaveWalls(course,nodes,remix,version){
 let tunnel=arcadeWaveTunnel(nodes,remix,version);
 if(version>=openRunwayVersion){
  const runway=course.waveRunway=version>=speedPortalVersion?course.speed*.7:Math.round(course.speed*waveRunwaySeconds);
  if(nodes[0].x===0){
   const join=runway+211,{top,bottom}=tunnelAt({tunnel},join);
   const grounded=version>=speedPortalVersion;
   const topStart=grounded?CEILING:0,bottomStart=grounded?FLOOR:VIEW_HEIGHT;
   const rise=grounded?top-topStart:Math.round(top),drop=grounded?bottom-bottomStart:Math.round(bottom)-VIEW_HEIGHT;
   const roof=join-(grounded?Math.abs(rise):rise),bank=join-(grounded?Math.abs(drop):-drop);
   const roofSign=grounded?Math.sign(rise):1,bankSign=grounded?Math.sign(drop):-1;
   const cuts=[...new Set([runway,roof,bank,join])].sort((a,b)=>a-b);
   const entrance=cuts.map(x=>({x,top:topStart+roofSign*Math.max(0,x-roof),bottom:bottomStart+bankSign*Math.max(0,x-bank)}));
   if(grounded)entrance.unshift({x:-VIEW_WIDTH,top:topStart,bottom:bottomStart});
   tunnel=[...entrance,...tunnel.filter(node=>node.x>join)];
  }
 }
 course.tunnel=tunnel;
 course.hazards=tunnelWalls(tunnel);
}

const waveCharts={
 RINGS:{seconds:32,portals:[[5,2],[10,3],[25,2],[29,1]],width:61,
  hills:[76,101,84,69,91,109,77,95],valleys:[191,176,213,196,177,205,193,217]},
 GEO:{seconds:31.5,portals:[[8,2],[16,1],[22,2],[28,1]],width:58,
  hills:[98,79,115,99,75,88,113],valleys:[196,189,175,205,170,213,185]},
 MINI:{seconds:31,portals:[[6,2],[13,1],[25,2],[28,1]],width:62,mini:15,
  hills:[112,101,88,115,98,79,106],valleys:[173,188,204,171,189,210,185]},
 SURF:{seconds:31.5,portals:[[7,2],[15,1],[21,2],[27,1]],width:61,
  hills:[101,81,109,91,73,105],valleys:[191,173,187,210,194,182]},
 KEY:{seconds:31,portals:[[15,2],[22,1]]}
};

// Each span sets the depth and offset of the triangular ceiling and floor ramps.
// Staggered peaks move the flight line. Paired peaks tighten the whole passage.
const limboApproachSlopes=[
 [154,32,40,-20,10],[162,38,29,19,-20],[128,32,34,-8,-8],
 [168,35,43,19,20],[152,39,28,-20,10],[184,30,44,24,-27]
];
const limboMiniSlopes=[
 [156,39,32,-20,10],[144,44,40,0,0],[178,34,45,21,-22],[126,37,38,8,-7],
 [176,43,42,-18,-18],[152,28,39,24,-19],[190,45,38,23,17],[132,34,44,-9,7]
];

function limboSlopedTunnel(course){
 const tunnel=[{x:-VIEW_WIDTH,top:CEILING,bottom:FLOOR},{x:course.waveRunway,top:CEILING,bottom:FLOOR}];
 function addSection(start,stop,slopes){
  for(let x=start,i=0;x<stop;i++){
   const [span,roofDepth,bankDepth,roofShift,bankShift]=slopes[i%slopes.length];
   if(x+span>stop)break;
   const roof=x+span/2+roofShift,bank=x+span/2+bankShift;
   const corners=[x,roof-roofDepth,roof,roof+roofDepth,bank-bankDepth,bank,bank+bankDepth,x+span];
   for(const at of [...new Set(corners)].sort((a,b)=>a-b)){
    if(at<=tunnel.at(-1).x)continue;
    tunnel.push({x:at,top:CEILING+Math.max(0,roofDepth-Math.abs(at-roof)),
     bottom:FLOOR-Math.max(0,bankDepth-Math.abs(at-bank))});
   }
   x+=span;
  }
 }
 addSection(course.waveRunway+32,course.miniAt-66,limboApproachSlopes);
 addSection(course.miniAt+40,course.end-60,limboMiniSlopes);
 tunnel.push({x:course.end+VIEW_WIDTH,top:CEILING,bottom:FLOOR});
 return tunnel;
}

// Each turn gives the time, height of the flight line, and vertical clearance.
const limboChamberTurns=[
 // Full-size wave. Start with broad turns, then alternate between banks.
 [1.16,105,126],[1.54,174,130],[1.96,83,122],[2.36,186,116],[2.74,97,116],
 [3.18,177,128],[3.53,130,108],[3.75,75,106],[4.18,185,112],[4.59,87,118],
 [5.05,132,142],[5.43,132,142],
 // Mini-wave and the key shuffle. Stagger the short turns between wider pockets.
 [5.82,168,112],[6.13,95,112],[6.56,187,112],[6.96,101,112],[7.36,174,112],
 [7.61,149,98],[7.87,100,112],[8.30,190,112],[8.70,94,112],[9,154,96],
 [9.26,126,116],[9.67,82,112],[10.14,189,112],[10.54,96,112],[10.93,172,114],
 [11.21,122,104],[11.65,174,112],[12.08,78,112],[12.52,174,124],[12.90,134,134],
 // A narrower closing run with both long diagonals and quick reversals.
 [13.24,172,114],[13.66,79,114],[14.11,188,114],[14.43,106,114],[14.66,147,84],
 [14.93,100,114],[15.39,188,114],[15.84,79,114],[16.25,178,114],[16.64,86,114],
 [16.86,137,82],[17.12,122,94],[17.51,185,114],[17.91,93,114],[18.30,161,114],
 [18.73,79,114],[19.22,184,114],[19.64,79,114],[20.10,184,114],[20.48,96,114],
 [20.86,174,114],[21.12,127,82],[21.40,163,114],[21.73,88,114],[22.16,189,114],
 [22.56,100,114],[22.95,187,114],[23.39,83,114],[23.75,143,108],[24.13,89,114],
 [24.55,186,114],[24.91,93,114],[25.16,135,82],[25.44,104,114],[25.89,189,114],
 [26.31,82,114],[26.69,173,114],[26.96,113,94],[27.26,159,82],[27.62,97,114],
 [28.06,187,114],[28.44,96,114],[28.80,174,114],[29.21,79,114],[29.66,188,114],
 [30,113,114],[30.30,164,104],[30.68,134,140]
];

function limboChamberTunnel(course,wideMini){
 const opening={top:CEILING,bottom:FLOOR};
 const nodes=[{x:-VIEW_WIDTH,...opening},{x:course.waveRunway,...opening}];
 for(const [time,center,gap] of limboChamberTurns){
  const x=arcadeDistanceAt(course,time);
  if(x>=course.end)break;
  const widen=wideMini?3*spikeTile*clamp((time-limboMiniAt+.22)/.58,0,1):0;
  const half=(gap+widen)/2;
  const y=widen?clamp(center,CEILING-waveGrid+half,FLOOR+2*waveGrid-half):center;
  const top=y-half,bottom=y+half;
  const previous=nodes.at(-1);
  const rise=Math.max(Math.abs(top-previous.top),Math.abs(bottom-previous.bottom));
  // Give the mini-wave room to change direction inside long diagonals.
  if(previous.x>course.miniAt&&rise>=70){
   const room=Math.min(16,(x-previous.x-rise)/2-4);
   if(room>=8)nodes.push({x:(previous.x+x)/2,top:(previous.top+top)/2-room,bottom:(previous.bottom+bottom)/2+room});
  }
  nodes.push({x,top,bottom});
 }
 nodes.push({x:course.end,...opening},{x:course.end+VIEW_WIDTH,...opening});
 return waveTunnel(nodes);
}

const waveRoomStyles={
 RINGS:{seconds:4.3,tier:2,half:58,low:[79,95,111,84,99],high:[190,212,173,201,186],
  rest:[0,0,62,0,34,0],forms:[[false,1],[true,1],[false,-1],[false,1],[true,-1],[false,1]]},
 MINI:{seconds:4.8,tier:2,half:56,low:[83,106,89,115],high:[190,204,175,194],
  rest:[0,34,0,76,0],forms:[[false,1],[true,1],[true,1],[false,1]]},
 SURF:{seconds:5.1,tier:2,half:57,low:[73,93,100,82],high:[194,207,181,202],
  rest:[0,0,44,0,67,0],forms:[[false,1],[false,1],[true,1],[false,1]]},
 KEY:{seconds:5.4,tier:1,half:66,miniHalf:88,low:[83,107,79,112,97],high:[187,166,199,176,191],
  rest:[30,0,85,24,70,0],forms:[[false,1],[true,1],[true,1],[false,1],[true,1]]}
};

function roomRandom(seed,index,salt){
 let hash=(seed^Math.imul(index+1,0x9e3779b1)^Math.imul(salt,0x85ebca77))>>>0;
 hash=Math.imul(hash^(hash>>>16),0x7feb352d);hash=Math.imul(hash^(hash>>>15),0x846ca68b);
 return ((hash^(hash>>>16))>>>0)/4294967296;
}

const waveMouth=(CEILING+FLOOR)/2;
const waveMouthHalf=(FLOOR-CEILING)/2;

function appendWaveRoom(nodes,left,right,style,index,seed,{mini,half,runway=0,shelves=true}){
 const slope=mini?2:1,pad=Math.max(left+57,runway),join=(waveMouthHalf-half)/slope;
 const end=right-46-join;
 const add=(x,y=waveMouth,h=waveMouthHalf)=>{
  if(x>nodes.at(-1).x)nodes.push({x,top:y-h,bottom:y+h});
 };
 add(pad);
 let x=pad+join,y=waveMouth;
 add(x,y,half);
 const shift=Math.floor(roomRandom(seed,index,1)*style.low.length);
 for(let leg=0;x<end;leg++){
  const series=(leg+index)%2===0?style.low:style.high;
  const n=Math.floor(leg/2)+shift+index;
  const target=clamp(series[n%series.length],half+9,VIEW_HEIGHT-half-12);
  const step=Math.abs(y-target)/slope;
  if(x+step+Math.abs(waveMouth-target)/slope>end)break;
  x+=step;y=target;add(x,y,half);
  const shelf=style.rest[(leg+shift+index)%style.rest.length];
  if(shelves&&shelf&&x+shelf+Math.abs(waveMouth-y)/slope<end){x+=shelf;add(x,y,half);}
 }
 x+=Math.abs(waveMouth-y)/slope;
 add(x,waveMouth,half);
 add(x+join);
 add(right);
}

function recordWaveForm(portals,x,previous,next){
 const [wasMini,oldGravity]=previous,[mini,gravity]=next;
 if(mini!==wasMini)portals.push({x,mini});
 if(gravity!==oldGravity)portals.push({x:x+Number(mini!==wasMini)*32,gravity});
}

const nineMiniTurns=[[48,148],[54,171],[43,154],[50,180],[46,163],[56,176]];

function appendNineMiniRoom(nodes,left,right,index,seed){
 const mouth={top:CEILING,bottom:FLOOR};
 const start=Math.floor(roomRandom(seed,index,4)*nineMiniTurns.length);
 let x=left+165;
 for(let turn=0;;turn++){
  const [height,spacing]=nineMiniTurns[(start+turn)%nineMiniTurns.length],run=height/2;
  if(x+run>right-120)break;
  const fromRoof=(turn+index)%2===0;
  nodes.push({x:x-run,...mouth},
   {x,top:CEILING+(fromRoof?height:0),bottom:FLOOR-(fromRoof?0:height)},
   {x:x+run,...mouth});
  x+=spacing;
 }
 nodes.push({x:right,...mouth});
}

function appendNineDualRoom(course,nodes,portals,left,right){
 const mouth={top:CEILING,bottom:FLOOR};
 const start=left+150,end=right-170;
 course.dualWave=true;
 course.dualAxis=waveMouth;
 portals.push({x:start,dual:true},{x:end,dual:false});
 nodes.push({x:start,...mouth});
 const heights=[47,60,52,67,43,62];
 let x=start+144;
 for(const [i,height] of heights.entries()){
  nodes.push({x:x-height,...mouth},
   {x,top:CEILING+(i%3===1?0:height),bottom:FLOOR-(i%3===0?0:height)},
   {x:x+height,...mouth});
  x+=174+(i%3)*13;
 }
 nodes.push({x:end,...mouth},{x:right,...mouth});
}

function nineCirclesCourse(course,version){
 const style=waveRoomStyles.RINGS;
 const eased=version>=readableNineCirclesVersion;
 const rooms=[
  [0,5.05,false,1,58],[5.05,9.7,false,1,58],[9.7,14.2,true,1,53],
  [14.2,18.65,false,-1,58],[18.65,23.1,false,1,55],
  [23.1,27.4,true,-1,54],[27.4,32,false,1,58]
 ];
 const nodes=[{x:-VIEW_WIDTH,top:CEILING,bottom:FLOOR}],portals=[];
 if(version>=ninePortalsVersion)portals.push({x:arcadeDistanceAt(course,.65),wave:true});
 let previous=[false,1];
 for(const [i,[start,end,mini,gravity,half]] of rooms.entries()){
  const x=arcadeDistanceAt(course,start),right=arcadeDistanceAt(course,end),form=[mini,gravity];
  recordWaveForm(portals,x,previous,form);
  if(version>=ninePortalsVersion&&i===rooms.length-1)appendNineDualRoom(course,nodes,portals,x,right);
  else if(eased&&mini)appendNineMiniRoom(nodes,x,right,i,4284013);
  else{
   const loosen=mini&&version>=arcadeBalanceVersion;
   appendWaveRoom(nodes,x,right,style,i,4284013,{mini,half:half+(eased?6:loosen?10:0),
    runway:i?(eased?x+112:0):course.waveRunway+20,shelves:!loosen});
  }
  previous=form;
 }
 nodes.push({x:course.end+VIEW_WIDTH,top:CEILING,bottom:FLOOR});
 course.tunnel=nodes;course.hazards=tunnelWalls(nodes,true);course.formPortals=portals;
 course.gates=Array.from({length:9},(_,i)=>({x:arcadeDistanceAt(course,3.5+i*3.18)}));
 return course;
}

function endlessWaveCourse(remix,seed,version){
 const style=waveRoomStyles[remix.mark]??waveRoomStyles.SURF;
 const eased=remix.mark==='RINGS'&&version>=readableNineCirclesVersion;
 const speeds=version>=referenceMotionVersion?gdArcadeSpeed:arcadeSpeed;
 const speed=speeds[style.tier],width=style.seconds*speed;
 const course={mode:'wave',end:Infinity,endless:true,speed,waveVersion:version,waveRunway:speed*.7,
  musicSync:true,musicLoop:true,orbs:[],gaps:[]};
 const form=index=>style.forms[Math.max(0,index)%style.forms.length];
 let loaded=-1;
 course.ensure=x=>{
  const near=Math.floor(x/width);
  if(near===loaded)return;
  loaded=near;
  const first=Math.max(0,near-2),last=near+4;
  const tunnel=[{x:first?first*width:-VIEW_WIDTH,top:CEILING,bottom:FLOOR}],formPortals=[],gates=[];
  for(let index=first;index<=last;index++){
   const left=index*width,right=left+width,next=form(index),[mini]=next;
   const difficulty=Math.min(9,Math.floor(index/3)*2),variety=Math.floor(roomRandom(seed,index,2)*8)-3;
   const loosen=mini&&version>=arcadeBalanceVersion;
   const half=(mini?style.miniHalf??style.half-4:style.half)-difficulty+variety+(eased?6:loosen?10:0);
   recordWaveForm(formPortals,left,form(index-1),next);
   if(eased&&mini)appendNineMiniRoom(tunnel,left,right,index,seed);
   else appendWaveRoom(tunnel,left,right,style,index,seed,{mini,half,runway:index?0:course.waveRunway+20,shelves:!loosen});
   gates.push({index,x:left+width*.5});
  }
  Object.assign(course,{tunnel,formPortals,gates,firstGate:first,hazards:tunnelWalls(tunnel,true)});
  indexCourse(course,version);
 };
 course.ensure(0);
 return course;
}

function openWaveMouth(nodes,slope){
 const last=nodes.at(-1),roofRise=CEILING-last.top,floorRise=FLOOR-last.bottom;
 const corners=[...new Set([Math.abs(roofRise)/slope,Math.abs(floorRise)/slope])].sort((a,b)=>a-b);
 for(const dx of corners)if(dx>0)nodes.push({x:last.x+dx,
  top:last.top+Math.sign(roofRise)*Math.min(Math.abs(roofRise),dx*slope),
  bottom:last.bottom+Math.sign(floorRise)*Math.min(Math.abs(floorRise),dx*slope)});
}

function limboDropCourse(course){
 const approach=limboChamberTunnel(course,true),entry=tunnelAt({tunnel:approach},course.miniAt);
 const nodes=approach.filter(node=>node.x<course.miniAt);
 nodes.push({x:course.miniAt,...entry});
 openWaveMouth(nodes,2);
 const rooms=[[9.45,96],[13.5,98],[16.8,97],[20.05,101],[limboTrackSeconds,102]];
 for(const [i,[time,half]] of rooms.entries()){
  appendWaveRoom(nodes,nodes.at(-1).x,arcadeDistanceAt(course,time),waveRoomStyles.KEY,i,86084399,
   {mini:true,half,shelves:false});
 }
 nodes.push({x:course.end+VIEW_WIDTH,top:CEILING,bottom:FLOOR});
 course.tunnel=nodes;course.hazards=tunnelWalls(nodes,true);course.musicContinuous=true;
 return course;
}

function cataclysmFinale(course,version){
 const axis=(CEILING+FLOOR)/2,portal=arcadeDistanceAt(course,29.1);
 const entry=tunnelAt(course,course.miniAt);
 const nodes=course.tunnel.filter(node=>node.x<course.miniAt);
 nodes.push({x:course.miniAt,...entry});
 course.dualAt=portal;course.dualAxis=axis;course.dualSpawn=189;course.musicLoop=false;

 // The mini-wave travels two vertical units for each horizontal unit.
 const miniSlope=Math.abs(waveRise(1,false,true)),turns=[86,190,100,207,83,174,111,198,91,187,78,171];
 const loosen=version>=arcadeBalanceVersion,half=loosen?60:51;
 const blend=(entry.bottom-entry.top)/2-half;
 let x=course.miniAt+blend/miniSlope,y=(entry.top+entry.bottom)/2;
 const point=(x,y)=>({x,top:y-half,bottom:y+half});
 nodes.push(point(x,y));
 for(let i=0;;i++){
  const next=turns[i%turns.length],width=Math.abs(y-next)/miniSlope;
  if(x+width>portal-170)break;
  x+=width;y=next;nodes.push(point(x,y));
  if(!loosen&&i%5===3&&x+76<portal-170){x+=76;nodes.push(point(x,y));}
 }
 openWaveMouth(nodes,miniSlope);
 nodes.push({x:portal,top:CEILING,bottom:FLOOR});

 // Two mirrored passages split around a solid spine. Hold to bring both
 // ships toward the middle, release to spread them toward the outside.
 const rooms=[
  [.28,189,50],[.66,188,48],[1.16,170,40],[1.51,173,42],[1.98,209,43],
  [2.36,209,40],[2.77,172,39],[3.09,178,42],[3.51,205,42],[3.98,198,40],
  [4.46,168,36],[4.77,171,38],[5.20,208,43],[5.52,200,47],[6.02,181,48],
  [6.40,181,54]
 ];
 const spine=[{x:portal+50,y:axis}];
 for(const [time,center,width] of rooms){
  const x=arcadeDistanceAt(course,29.1+time),bottom=Math.min(FLOOR,center+width/2);
  nodes.push({x,top:2*axis-bottom,bottom});
  spine.push({x,y:Math.max(axis,center-width/2)});
 }
 nodes.push({x:course.end+VIEW_WIDTH,top:axis*2-nodes.at(-1).bottom,bottom:nodes.at(-1).bottom});
 spine.push({x:course.end+VIEW_WIDTH,y:spine.at(-1).y});
 course.dualExitY=rooms.at(-1)[1];
 course.tunnel=nodes;course.hazards=tunnelWalls(nodes,true);
 for(let i=1;i<spine.length;i++){
  const a=spine[i-1],b=spine[i];
  course.hazards.push(shape([[a.x,2*axis-a.y],[b.x,2*axis-b.y],[b.x,b.y],[a.x,a.y]],'divider'));
 }
 return course;
}

function chartedWave(remix,version){
 const chart=waveCharts[remix.mark]??waveCharts.SURF;
 const dualFinale=remix.mark==='MINI'&&version>=flightRemixVersion;
 const openMini=remix.mark==='KEY'&&version>=distinctPlatformsVersion;
 const limboDrop=openMini&&version>=arcadeBalanceVersion;
 const duration=limboDrop?limboTrackSeconds:dualFinale?35.5:chart.seconds;
 const speeds=version>=referenceMotionVersion?gdArcadeSpeed:arcadeSpeed;
 const course={mode:'wave',...speedChart(duration,openMini?[]:chart.portals,speeds),gates:[],orbs:[],gaps:[],
  waveRunway:speeds[1]*.7,musicSync:true,musicLoop:!limboDrop&&['GEO','KEY','MINI'].includes(remix.mark)};
 if(remix.mark==='RINGS'&&version>=arcadeLayoutsVersion)return nineCirclesCourse(course,version);
 if(remix.mark==='KEY'){
  if(openMini)course.miniAt=limboMiniAt*course.speed;
  if(limboDrop)return limboDropCourse(course);
  if(version>=limboSlopesVersion){
   course.tunnel=version>=limboChambersVersion?limboChamberTunnel(course,version>=limboWideMiniVersion):limboSlopedTunnel(course);
   course.hazards=tunnelWalls(course.tunnel,true);
   return course;
  }
  course.tunnel=[{x:-VIEW_WIDTH,top:CEILING,bottom:FLOOR}];
  for(let x=0;x<course.end+VIEW_WIDTH;x+=480)course.tunnel.push({x,top:CEILING,bottom:FLOOR});
  course.hazards=tunnelWalls(course.tunnel);
  const heights=[91,94,104,88,112,96,106,90,109,99,85,116];
  const beats=[1.24,1.05,1.36,1.18,1.46,1.16];
  for(let time=1.16,index=0;time<course.duration-1.1;time+=beats[index++%beats.length]){
   const x=arcadeDistanceAt(course,time),height=heights[index%heights.length];
   if(openMini&&x+height>course.miniAt-40)break;
   const roof=index%2===1,edge=roof?CEILING:FLOOR;
   const tip=edge+(roof?height:-height);
   course.hazards.push(shape([[x-height,edge],[x,tip],[x+height,edge]],roof?'roofTooth':'bankTooth'));
  }
  return course;
 }
 const {width,hills,valleys}=chart;
 const first=course.waveRunway+125,initial=171;
 const node=(x,y)=>({x,top:y-width,bottom:y+width});
 const roof=first-(initial-width-CEILING),bank=first-(FLOOR-initial-width);
 const tunnel=[{x:-VIEW_WIDTH,top:CEILING,bottom:FLOOR},
  {x:roof,top:CEILING,bottom:FLOOR},
  {x:bank,top:CEILING+bank-roof,bottom:FLOOR},node(first,initial)];
 let x=first,y=initial;
 for(let i=0;x<course.end+VIEW_WIDTH;i++){
  const phase=Math.floor(i/(hills.length*2));
  const points=i%2===0?hills:valleys;
  const next=points[(Math.floor(i/2)+phase)%points.length];
  x+=Math.abs(y-next);y=next;tunnel.push(node(x,y));
 }
 course.tunnel=tunnel;
 course.hazards=tunnelWalls(tunnel);
 if(chart.mini)course.miniAt=arcadeDistanceAt(course,chart.mini);
 if(dualFinale)return cataclysmFinale(course,version);
 if(remix.mark==='RINGS'){
  course.gates=Array.from({length:9},(_,i)=>({x:arcadeDistanceAt(course,3.5+i*3.18)}));
 }
 return course;
}

const processingHalfGap=21,processingTooth=18,processingHalfWidth=processingHalfGap+processingTooth;
function processingPassage(course,gates,from,to){
 const node=(x,y,half=processingHalfWidth)=>({x,top:y-half,bottom:y+half});
 const centers=gates.map(gate=>({...gate,y:99+gate.value*64}));
 const entry=centers[0];
 course.gates=centers;
 course.tunnel=[
  node(from,entry.y,from===0?98:processingHalfWidth),
  ...centers.flatMap(({x,y})=>[node(x-66,y),node(x+67,y)]),
  node(to,centers.at(-1).y)
 ];
 course.hazards=tunnelWalls(course.tunnel);
 const spacing=48;
 for(let x=Math.ceil((from+15)/spacing)*spacing;x+15<to;x+=spacing){
  if(x<entry.x-50&&from===0)continue;
  const {top,bottom}=tunnelAt(course,x),center=(top+bottom)/2;
  for(const [edge,kind,tip] of [['top','roofTooth',center-processingHalfGap],['bottom','bankTooth',center+processingHalfGap]]){
   course.hazards.push(shape([[x-13,tunnelAt(course,x-13)[edge]],[x,tip],[x+13,tunnelAt(course,x+13)[edge]]],kind));
  }
 }
}

function processingFlight(remix,legacy){
 const previous=tunnelCourse(remix,legacy);
 const speed=arcadeSpeed[1],end=speed*(previous.end/previous.speed+10);
 const pattern=[...remix.pattern,.49,.61,.34,.50,.67,.41,.59,.46,.57];
 const gates=pattern.map((value,index)=>({x:365+index*346,value}));
 const course={mode:'ship',speed,end,orbs:[],gaps:[],musicSync:true};
 processingPassage(course,gates,0,end+VIEW_WIDTH);
 return course;
}

function shipTeeth(course){
 const teeth=[];
 for(let i=0;i<course.tunnel.length-1;i++){
  const a=course.tunnel[i],b=course.tunnel[i+1];
  if(b.x<220)continue;
  for(let x=a.x+15;x+14<b.x;x+=28){
   const roof=Math.floor(x/112)%3!==1,floor=Math.floor(x/96)%4!==2;
   const height=13+Math.floor(x/84)%4;
   for(const [edge,visible,kind,sign] of [['top',roof,'roofTooth',1],['bottom',floor,'bankTooth',-1]]){
    if(!visible)continue;
    const from=tunnelAt(course,x-12)[edge],to=tunnelAt(course,x+12)[edge];
    teeth.push(shape([[x-12,from],[x,(from+to)*.5+height*sign],[x+12,to]],kind));
   }
  }
 }
 course.hazards.push(...teeth);
}
function tunnelCourse(r,legacy,spacing=r.mode==='wave'?264:286){
 const wave=r.mode==='wave',speed=wave?303:266;
 const nodes=[{x:0,top:CEILING,bottom:FLOOR},{x:166,top:34,bottom:233}];
 const gates=r.pattern.map((value,i)=>({x:405+i*spacing,value}));
 for(const [i,g] of gates.entries()){
  const c=44+g.value*163,half=(wave?38:49)+(i%3===0?3:0)-(r.mark==='MINI'&&i>=4?8:0);
  const before=clamp(c+(i%2===0?-19:18),74,201),after=clamp(c+(i%2===0?19:-18),74,201);
  if(legacy)nodes.push({x:g.x-83,top:before-half-17,bottom:before+half+17},
   {x:g.x,top:c-half,bottom:c+half},{x:g.x+81,top:after-half-13,bottom:after+half+13});
  else{
   const rise=wave?28:18,turn=i%2===0?1:-1;
   nodes.push({x:g.x-104,top:before-half-15,bottom:before+half+15},
    {x:g.x-45,top:c-turn*rise-half-5,bottom:c-turn*rise+half+5},
    {x:g.x+8,top:c-half,bottom:c+half},
    {x:g.x+53,top:c+turn*rise-half-3,bottom:c+turn*rise+half+3},
    {x:g.x+105,top:after-half-13,bottom:after+half+13});
  }
 }
 for(const node of nodes){node.top=Math.max(CEILING,node.top);node.bottom=Math.min(FLOOR,node.bottom)}
 const end=r.duration?r.duration*speed:gates.at(-1).x+222;
 nodes.push({x:end,top:CEILING,bottom:FLOOR},{x:end+VIEW_WIDTH,top:CEILING,bottom:FLOOR});
 return {mode:r.mode,gates,end,speed,hazards:tunnelWalls(nodes),tunnel:nodes,orbs:[],gaps:[],miniAt:r.mark==='MINI'?gates[4].x-122:null};
}

function limboFlight(r){
 const course=tunnelCourse({...r,duration:limboTrackSeconds},false);
 const miniAt=limboMiniAt*course.speed;
 const nodes=course.tunnel.filter(node=>node.x<miniAt-12);
 nodes.push({x:miniAt-12,top:48,bottom:222});
 const bends=[[-7,24],[14,13],[24,-5],[-2,-9],[-12,18],[17,5]];
 for(let x=miniAt+132,i=0;x<course.end-64;x+=250,i++){
  const [top,bottom]=bends[i%bends.length];
  nodes.push({x,top:54+top,bottom:207+bottom});
 }
 nodes.push({x:course.end,top:CEILING,bottom:FLOOR},{x:course.end+VIEW_WIDTH,top:CEILING,bottom:FLOOR});
 return {...course,miniAt,musicSync:true,tunnel:nodes,hazards:tunnelWalls(nodes)};
}

function beeFlight(r){
 const course=tunnelCourse({...r,pattern:[...r.pattern,...r.pattern],duration:bTrackSeconds},false,419);
 const radii=[13,21,15,25,17,24,14,29,18,22,15,26,19,23];
 for(const [index,gate] of course.gates.entries()){
  const x=gate.x+24,radius=radii[index],{top,bottom}=tunnelAt(course,x);
  const offset=radius+5;
  const y=index%4===1||index%4===2?bottom-offset:top+offset;
  course.hazards.push({kind:'bee',x,y,radius,minX:x-radius,maxX:x+radius,minY:y-radius,maxY:y+radius});
 }
 return {...course,musicSync:true};
}

const hiveRooms=[
 // Passage height, flight line, and the obstacle in each room.
 [137,173,'patrol'],[131,93,'rafters'],[147,194,'fork'],[148,130,'pair'],
 [126,171,'patrol'],[137,83,'fork'],[145,146,'pair'],[139,188,'shelf'],
 [124,89,'rafters'],[143,179,'fork'],[150,119,'patrol'],[132,122,'pair'],
 [136,183,'shelf'],[137,107,'fork'],[148,187,'patrol'],[135,91,'rafters'],
 [127,143,'pair'],[145,187,'fork']
];

export function beePosition(bee,time){
 if(bee.rate===undefined)return bee;
 const phase=bee.phase+time*bee.rate;
 return {x:bee.x+Math.cos(phase*.73)*bee.drift,y:bee.y+Math.sin(phase)*bee.sway};
}

function hivePassage(course,gates,from,to){
 const start={x:from,top:CEILING,bottom:FLOOR},finish={x:to,top:CEILING,bottom:FLOOR};
 const nodes=[start],obstacles=[];
 function bee(x,y,radius,index,sway=17,drift=10){
  obstacles.push({kind:'bee',x,y,radius,phase:index*2.45,rate:2.4+(index%4)*.37,sway,drift,
   minX:x-radius-drift,maxX:x+radius+drift,minY:y-radius-sway,maxY:y+radius+sway});
 }
 course.gates=gates.map(g=>{
  const {x,index}=g,[center,lane,kind]=hiveRooms[index%hiveRooms.length];
  const top=center-76,bottom=center+76,side=lane>center?-1:1;
  nodes.push({x:x-155,top:CEILING,bottom:FLOOR},{x:x-83,top,bottom},
   {x:x+105,top,bottom},{x:x+174,top:CEILING,bottom:FLOOR});
  const radius=13+index%7*1.7;
  const perch=clamp(lane+side*(kind==='patrol'?60:64),top+26,bottom-26);
  if(kind==='pair'){
   bee(x-51,top+24,radius,index,12);bee(x+57,bottom-24,radius-2,index+3,13);
  }else{
   bee(x+(kind==='fork'?49:12),perch,radius,index,kind==='patrol'?25:16);
   if(kind==='fork'){
    const y=clamp(lane+side*59,top+23,bottom-23),a=x-76,b=x+8;
    obstacles.push(shape([[a,y],[a+17,y-19],[b-17,y-19],[b,y],[b-17,y+19],[a+17,y+19]],'comb'));
   }
   if(kind==='rafters'||kind==='shelf'){
    const roof=kind==='shelf',edge=roof?top:bottom;
    obstacles.push(block(x+62,roof?edge:edge-26,41,26));
    obstacles.push(spike(x+83,edge+(roof?26:-26),17,23,roof));
   }
  }
  return {...g,lane,room:kind};
 });
 nodes.push(finish);
 course.tunnel=nodes;course.hazards=[...tunnelWalls(nodes,true),...obstacles];
}

function hiveFlight(){
 const speed=arcadeSpeed[3],end=speed*bTrackSeconds;
 const course={mode:'ship',speed,end,orbs:[],gaps:[],musicSync:true};
 const gates=hiveRooms.map((_,index)=>({index,x:566+index*578}));
 hivePassage(course,gates,0,end+VIEW_WIDTH);
 return course;
}

function bloodbathChamber(course,gates,from,to){
 course.tunnel=[{x:from,top:CEILING,bottom:FLOOR},{x:to,top:CEILING,bottom:FLOOR}];
 course.hazards=tunnelWalls(course.tunnel);
 course.gates=gates.map(gate=>{
  const {x,index}=gate,y=bloodbathCenters[index%bloodbathCenters.length];
  const half=bloodbathBlock,top=y-bloodbathGateGap/2,bottom=y+bloodbathGateGap/2;
  const topTeeth=index%3!==1,bottomTeeth=index%3!==0, toothHeight=bloodbathBlock*.5;
  const roof=top-(topTeeth?toothHeight:0),floor=bottom+(bottomTeeth?toothHeight:0);
  course.hazards.push(
   shape([[x-half,CEILING],[x+half,CEILING],[x+half,roof],[x-half,roof]],'block'),
   shape([[x-half,floor],[x+half,floor],[x+half,FLOOR],[x-half,FLOOR]],'block'));
  for(const edge of [x-half/2,x+half/2]){
   if(topTeeth)course.hazards.push(spike(edge,roof,toothHeight,bloodbathBlock,true));
   if(bottomTeeth)course.hazards.push(spike(edge,floor,toothHeight,bloodbathBlock));
  }
  return {...gate,y,gap:bloodbathGateGap};
 });
}

function bloodbathLayout(course,gates,from,to,version){
 if(version<6){bloodbathChamber(course,gates,from,to);return;}
 let half=version>=soundtrackTuningVersion?33:version>=speedPortalVersion?37.5:bloodbathBlock;
 if(version>=flightRemixVersion)half-=.11*bloodbathBlock;
 const plateau=version>=speedPortalVersion?86:60;
 const node=(x,y)=>({x,top:y-half,bottom:y+half});
 course.gates=gates.map(gate=>({...gate,y:bloodbathTerraces[gate.index%bloodbathTerraces.length]}));
 // Matching floor and ceiling bends maintain the clearance between terraces.
 course.tunnel=[
  node(from,course.gates[0].y),
  ...course.gates.flatMap(({x,y})=>[node(x-plateau,y),node(x+plateau,y)]),
  node(to,course.gates.at(-1).y)
 ];
 course.hazards=tunnelWalls(course.tunnel);
}

function bloodbathFlight(seconds,version){
 const speed=version>=speedPortalVersion?arcadeSpeed[3]:266,end=speed*seconds;
 const course={mode:'ship',speed,end,orbs:[],gaps:[]};
 const centers=version<6?bloodbathCenters:bloodbathTerraces;
 const gates=centers.map((_,index)=>({x:(416+index*275)*speed/266,index}));
 bloodbathLayout(course,gates,0,end+VIEW_WIDTH,version);
 return course;
}

function ballPassage(course,from,to){
 const top=39,bottom=243;
 course.tunnel=[{x:from,top,bottom},{x:to,top,bottom}];
 course.hazards=tunnelWalls(course.tunnel);
 return {top,bottom};
}

function ballChamber(course,gates,from,to){
 const {top,bottom}=ballPassage(course,from,to);
 for(const [i,gate] of gates.entries()){
  const down=(gate.index??i)%2===1,edge=down?top:bottom;
  for(let j=0;j<gate.value;j++){
   course.hazards.push(spike(gate.x+j*27,edge,29+(i%3)*5,25,down));
  }
 }
}

const nightmareWalls=[
 {heights:[2,3,3,2],pad:1,width:7,spikes:[1]},
 {heights:[3,4,3],pad:1,width:6,spikes:[0]},
 {heights:[2,3,3,3,2],pad:2,width:8,spikes:[2]},
 {heights:[3,2,4,3],pad:1,width:7,spikes:[0,2]},
 {heights:[3,3,2,3],pad:2,width:6,spikes:[0,3]},
 {heights:[2,4,4,3,2],pad:1,width:8,spikes:[1,2]}
];

const nightmareRooms=[
 {heights:[1,2,3,4,2],pad:1,width:7,spikes:[2]},
 {heights:[3,4,2,2],pad:1,width:6,spikes:[0,3]},
 {heights:[2,3,2,3,2],pad:2,width:7,spikes:[2]},
 {heights:[2,2,4,3],pad:1,width:7,spikes:[0,3]},
 {heights:[3,3,1,3,2],pad:1,width:8,spikes:[1,3]},
 {heights:[1,3,4,3,2],pad:1,width:7,spikes:[1,3]}
];

function nightmareChamber(course,gates,from,to,version){
 const {top,bottom}=ballPassage(course,from,to),tile=30;
 const squared=version>=speedPortalVersion,rooms=squared?nightmareRooms:nightmareWalls;
 function wall(x,tilesWide,tilesHigh,ceiling){
  const height=tilesHigh*tile;
  course.hazards.push({...block(x,ceiling?top:bottom-height,tilesWide*tile,height),tile});
 }
 course.gates=gates.map(gate=>{
  const {index,value}=gate,ceiling=index%2===1;
  const x=squared?Math.round(gate.x/tile)*tile:gate.x;
  const {heights,pad,width,spikes}=rooms[(index+Math.max(0,value-1))%rooms.length];
  wall(x-(squared?120:118),width,pad,!ceiling);
  for(const [i,depth] of heights.entries()){
   const left=x+i*tile;
   wall(left,1,depth,ceiling);
   if(spikes.includes(i))course.hazards.push(spike(left+tile/2,ceiling?top+depth*tile:bottom-depth*tile,19,squared?tile:23,ceiling));
  }
  course.hazards.push(spike(x-(squared?tile/2:25),ceiling?top:bottom,26,squared?tile:24,ceiling));
  return {...gate,x,ceiling,flipAt:x-138};
 });
}

function ballCourse(r,version){
 const gates=r.pattern.map((value,index)=>({index,x:371+index*353,value}));
 const speed=250,extended=r.mark==='SNOOZE'&&version>=arcadeLayoutsVersion;
 const end=extended?30*speed:gates.at(-1).x+245;
 if(extended)for(let i=gates.length;i<20;i++)gates.push({index:i,x:371+i*353,value:1+Number(i%4===2)});
 const course={mode:'ball',gates,end,speed,orbs:[],gaps:[],musicSync:extended};
 if(r.mark==='SNOOZE'&&version>=openRunwayVersion)nightmareChamber(course,gates,0,end+VIEW_WIDTH,version);
 else ballChamber(course,gates,0,end+VIEW_WIDTH);
 return course;
}
const spyFlips=['flip','orb','flip','flip','orb','flip','orb','flip','flip','orb'];
const spyRooms=['step','orb','raised','flip','orb-short','flip','orb','step','flip','orb-long',
 'flip','orb','step','raised','flip','orb'];
const blinkChart=[
 [.94,'cross'],[2.24,'riser'],[3.66,'return'],[5.08,'relay',.44],[6.09,'cross'],
 [7.37,'return'],[8.66,'relay',.43],[9.52,'riser'],[10.95,'cross'],[11.94,'relay',.44],
 [12.80,'return'],[14.23,'riser'],[15.23,'cross'],[16.52,'relay',.43],[17.79,'return'],
 [18.64,'riser'],[19.46,'cross'],[20.36,'relay',.57],[21.51,'return'],[22.64,'cross'],
 [23.80,'relay',.57],[24.93,'riser'],[26.08,'return'],[27.36,'relay',.44],
 [28.37,'riser'],[29.66,'return']
];
const blinkMedia={
 blackBanks:true,videoBackdrop:'/arcade-video/ispy-medal.mp4',poster:'/arcade-art/ispy-medal.webp'
};

function blinkChamber(course,gates,from,to,chart,seed,version){
 const {top,bottom}=ballPassage(course,from,to),tile=30;
 const gentler=version>=gentleBallVersion;
 const xToSeconds=x=>x/course.speed;
 function wall(x,width,depth,ceiling){
  course.hazards.push({...block(x,ceiling?top:bottom-depth,width,depth),tile});
 }
 function teeth(x,ceiling,count,ledge=0){
  for(let n=0;n<count;n++)course.hazards.push(spike(x+n*tile,ceiling?top+ledge:bottom-ledge,25,tile,ceiling));
 }
 const sides=[false];
 for(const [,move] of chart)sides.push(sides.at(-1)!==['cross','riser'].includes(move));
 const alternating=sides.at(-1);
 course.spyCues=[];course.orbs=[];
 course.gates=gates.map(gate=>{
  const {index,x}=gate,slot=index%chart.length,[,move,beat=.46]=chart[slot];
  const ceiling=sides[slot]!==Boolean(alternating&&Math.floor(index/chart.length)%2);
  const variation=seed===null?index:Math.floor(roomRandom(seed,index,8)*9);
  const source=ceiling?top:bottom,sign=ceiling?1:-1;
  course.spyCues.push({x,y:source+sign*36,ceiling});
  teeth(x+(gentler?72:55),ceiling,1);
  teeth(x-29,!ceiling,2);
  if(move==='return'){
   const lead=(gentler?78:68)+variation%3*3,flight=xToSeconds(lead);
   const distance=ballFlipVelocity(3,!gentler)*flight+.5*gdBallPhysics.gravity*flight*(flight+gdStep);
   course.orbs.push({id:index,x:x+lead,y:source+sign*(BALL_RADIUS+distance),
    rx:18,ry:28,gravity:true,power:150});
   wall(x+116,120,90,!ceiling);
   wall(x+116,120,30,ceiling);
  }else{
   wall(x+(gentler?111:98),60,move==='riser'?60:30,ceiling);
   if(move==='riser'||move==='relay'){
    const landing=move==='riser'?60:30;
    wall(x+66,move==='relay'?(beat>.5?300:240):180,landing,!ceiling);
    if(move==='relay'){
     const next=x+beat*course.speed;
     course.spyCues.push({x:next,y:(ceiling?bottom:top)-sign*(landing+30),ceiling:!ceiling});
     teeth(next+(gentler?65:50),!ceiling,1,landing);
    }
   }
  }
  return {...gate,ceiling,usesOrb:move==='return',move};
 });
}

function spyChamber(course,gates,from,to,version){
 const {top,bottom}=ballPassage(course,from,to),pace=course.speed/282;
 const rooms=version>=arcadeLayoutsVersion?spyRooms:spyFlips;
 course.blackBanks=version>=flightRemixVersion;
 course.orbs=[];
 course.gates=gates.map(gate=>{
  const {x,index}=gate,move=rooms[index%rooms.length],usesOrb=move.startsWith('orb');
  const ceiling=rooms.slice(0,index%rooms.length).filter(move=>!move.startsWith('orb')).length%2===1;
  const source=ceiling?top:bottom,destination=ceiling?bottom:top;
  const takeoffGuard=ceiling?source:source-24;
  course.hazards.push(spike(x+78*pace,source,28,28,ceiling),block(x+92*pace,takeoffGuard,24,24));
  course.hazards.push(spike(x+28*pace,destination,30,30,!ceiling),spike(x+57*pace,destination,28,26,!ceiling));
  if(version>=contactVersion&&!usesOrb){
   const ledgeHeight=move==='raised'?29:18;
   course.hazards.push(block(x+106*pace,ceiling?bottom-ledgeHeight:top,(move==='step'?82:70)*pace,ledgeHeight));
   if(move==='step')course.hazards.push(spike(x+167*pace,source,29,29,ceiling),spike(x+193*pace,source,22,24,ceiling));
   if(move==='raised')course.hazards.push(block(x+154*pace,ceiling?source:source-54,42*pace,54));
  }
  if(usesOrb){
   const timing=move==='orb-short'?73:move==='orb-long'?96:84;
   const orbX=x+timing*pace,fall=(orbX-x)/course.speed;
   const y=source+(ceiling?1:-1)*(BALL_RADIUS+.5*BALL_GRAVITY*fall**2);
   course.orbs.push({id:index,x:orbX,y,rx:rooms===spyRooms?21:15,ry:rooms===spyRooms?31:23,gravity:true,power:108});
   course.hazards.push(spike(x+136*pace,destination,30,30,!ceiling),spike(x+163*pace,destination,30,30,!ceiling));
  }
  return {...gate,ceiling,usesOrb};
 });
}

function spyCourse(version){
 if(version>=referenceFlightVersion){
  const speed=gdArcadeSpeed[3],duration=31,end=speed*duration;
  const course={mode:'ball',speed,speedTier:3,duration,end,gaps:[],...blinkMedia};
  const gates=blinkChart.map(([time],index)=>({x:time*speed,index}));
  blinkChamber(course,gates,0,end+VIEW_WIDTH,blinkChart,null,version);
  course.requiredOrbs=course.orbs.length;
  return course;
 }
 const speed=version>=flightRemixVersion?arcadeSpeed[3]:282,pace=speed/282;
 const rooms=version>=arcadeLayoutsVersion?spyRooms:spyFlips;
 const gates=rooms.map((_,index)=>({index,x:(326+index*(version>=contactVersion?286:306)+(index%3)*12)*pace}));
 const end=gates.at(-1).x+232*pace,course={mode:'ball',speed,end,gaps:[]};
 spyChamber(course,gates,0,end+VIEW_WIDTH,version);
 course.requiredOrbs=course.orbs.length;
 return course;
}
function cubeCourse(r,legacy){
 const easy=r.mark==='8 BIT',speed=easy?245:r.mark==='BLINK'?303:280,spacing=easy?292:316;
 const gates=r.pattern.map((value,i)=>({x:428+i*spacing,value}));
 const end=gates.at(-1).x+218;
 const course={mode:'cube',gates,end,speed,gaps:[],hazards:[],orbs:[],floor:[{x:0,y:FLOOR}]};
 for(const [i,g] of gates.entries()){
  const raised=18+(i%3)*(legacy?5:8);
  if(i%2===1)course.floor.push(
   {x:g.x-122,y:FLOOR},{x:g.x-(legacy?63:122-raised),y:FLOOR-raised},
   {x:g.x+78,y:FLOOR-raised},{x:g.x+(legacy?150:78+raised),y:FLOOR});
 }
 course.floor.push({x:end+VIEW_WIDTH,y:FLOOR});
 for(const [i,g] of gates.entries()){
  for(let j=0;j<g.value;j++){
   const x=g.x+j*27,height=(easy?23:28)+(i%3===2?7:0);
   course.hazards.push(spike(x,groundAt(course,x),height));
  }
  if(!easy&&i%3===1)course.hazards.push(spike(g.x+110,CEILING,38,36,true));
 }
 return course;
}

// Each shape is centered on a jump. The pits and their lip spikes share geometry
// with the renderer and leave a level landing strip before the next takeoff.
const cubeShapes={
 double:{spikes:[[-15,35],[13,45]]},
 triple:{spikes:[[-28,33],[0,50],[28,38]]},
 tall:{spikes:[[-13,59],[15,48]]},
 pit:{gap:[-46,48],spikes:[]},
 leap:{gap:[-21,62],spikes:[[-40,40]]},
 landing:{gap:[-59,16],spikes:[[35,44]]},
 bridge:{gap:[-36,36],spikes:[[-52,33],[52,36]]}
};
const cubeCharts={
 '8 BIT':[[317,'double'],[551,'pit'],[800,'leap'],[1020,'triple'],[1270,'landing'],
  [1491,'tall'],[1765,'bridge'],[1982,'double'],[2228,'leap'],[2450,'bridge'],[2684,'triple']],
 BLINK:[[324,'leap'],[575,'triple'],[823,'landing'],[1109,'bridge'],[1342,'tall'],
  [1593,'leap'],[1838,'bridge'],[2105,'landing'],[2347,'triple'],[2598,'bridge'],[2840,'tall']],
 '99%':[[316,'triple'],[550,'landing'],[808,'bridge'],[1041,'tall'],[1296,'leap'],
  [1530,'triple'],[1765,'landing'],[2013,'bridge'],[2261,'tall'],[2502,'bridge']]
};
const funkTerraces=[
 [0,246],[653,246],[744,200],[875,200],[951,170],[1130,170],
 [1207,197],[1378,197],[1452,165],[1630,165],[1686,188],[1870,188],
 [1942,210],[2110,210],[2190,186],[2348,186],[2438,213],[2590,213]
];

function cubeJumpPhysics(speed){
 const flight=cubeReach/speed;
 return {gravity:8*cubeApex/(flight*flight),velocity:4*cubeApex/flight};
}

function addCubeShape(course,x,pattern,version){
 const {gap,spikes}=cubeShapes[pattern];
 const spacing=version>=speedPortalVersion?(pattern==='bridge'?.44:.54):version>=contactVersion?(course.speed<300?.54:.70):1;
 if(gap)course.gaps.push([x+gap[0]*spacing,x+gap[1]*spacing]);
 for(const [offset,height] of spikes){
  const at=x+offset*spacing,base=course.cameraFollow?groundAt(course,at)??FLOOR:FLOOR;
  course.hazards.push(spike(at,base,height,version>=contactVersion?24:25));
 }
}
function flatCubeCourse(r,version){
 const chart=cubeCharts[r.mark],gates=chart.map(([x])=>({x,value:1}));
 const end=gates.at(-1).x+221,speed=r.mark==='8 BIT'?277:r.mark==='99%'?316:305;
 const course={mode:'cube',gates,end,speed,gaps:[],hazards:[],orbs:[],floor:[{x:0,y:FLOOR},{x:end+VIEW_WIDTH,y:FLOOR}]};
 if(r.mark==='99%'&&version>=speedPortalVersion){
  course.cameraFollow=true;
  if(version>=distinctPlatformsVersion)return course;
  course.floor=[...funkTerraces.map(([x,y])=>({x,y})),{x:3184,y:FLOOR},{x:end+VIEW_WIDTH,y:FLOOR}];
 }
 for(const [x,pattern] of chart)addCubeShape(course,x,pattern,version);
 return course;
}

function funkCourse(remix,version){
 const end=3200,speed=316,finale=2697,orbPower=315;
 // Original rhythm chart. The last pink orb sits at 99% of the course.
 const gates=[325,534,795,1065,1285,1553,1805,2123,2408,2630,2875,3038,3168].map(x=>({x,value:1}));
 const floor=[{x:0,y:FLOOR},{x:1170,y:FLOOR},{x:1235,y:226},{x:1360,y:226},{x:1450,y:FLOOR},{x:end+VIEW_WIDTH,y:FLOOR}];
 const fresh=version>=7;
 const course=fresh?flatCubeCourse(remix):{mode:'cube',gates,speed,orbs:[],gaps:[],hazards:[],floor};
 Object.assign(course,{end,finale,beat:60/146});
 if(fresh){
  course.floor[1].x=end+VIEW_WIDTH;
  course.gates.push(...gates.slice(-3));
 }
 course.gaps.push([2845,3180]);
 if(!fresh)for(const [x,h,w] of [[330,30,25],[544,30,25],[572,27,24],[801,34,27],[1072,37,28],[1291,32,25],
  [1560,33,25],[1588,28,25],[1812,40,27],[2122,28,24],[2150,34,23],[2408,42,29],[2435,30,24],[2630,35,25]]){
  course.hazards.push(spike(x,groundAt(course,x),h,w));
 }
 const finalWidth=22,finalRise=85,finalX=3191;
 const finalBase=version>=tileSpikeVersion?FLOOR-finalRise+finalWidth:FLOOR;
 course.hazards.push(spike(2860,FLOOR,52,30),spike(2994,FLOOR,39,38),
  spike(3111,FLOOR,60,32),spike(finalX,finalBase,finalRise,finalWidth),spike(3097,CEILING,49,50,true));
 if(finalBase<FLOOR){
  // A block carries the last spike to the 99% orb's original jump clearance.
  const left=finalX-finalWidth/2,right=finalX+finalWidth/2;
  course.hazards.push(shape([[left,finalBase],[right,finalBase],[right,FLOOR],[left,FLOOR]],'block'));
 }
 function addOrb(x,y,tight=false){course.orbs.push({x,y,rx:tight?15:21,ry:tight?20:26,power:orbPower,tight})}
 // These centers are aligned to the jump physics and an achievable chain of separate taps.
 const first=2895,second=3038,third=end*.99,start=2807;
 const fall=(y,vy,dist)=>y+vy*(dist/speed)+.5*GRAVITY*(dist/speed)**2;
 const y1=fall(FLOOR-CUBE_RADIUS,-JUMP,first-start),y2=fall(y1,-orbPower,second-first),y3=fall(y2,-orbPower,third-second);
 addOrb(first,y1);addOrb(second,y2);addOrb(third,y3,true);
 return course;
}

function funkFinaleCourse(remix,version){
 if(version>=referenceMotionVersion)return funkMedalCourse();
 if(version>=rebuiltArcadeVersion)return funkBeatCourse(remix,version);
 const current=version>=contactVersion,course=flatCubeCourse(remix,version),end=3200,finale=2697;
 const finaleJump=current?2781:2758,power=current?480:371;
 const third=end*.99,beat=.5,beatWidth=course.speed*beat;
 const centers=[third-2*beatWidth,third-beatWidth,third];
 Object.assign(course,{end,finale,finaleJump,beat,beatOrigin:third,musicOffset:(current?29.55:33.55)-third/course.speed,requiredOrbs:centers.length});
 course.floor[1].x=end+VIEW_WIDTH;
 course.gates.push(...centers.map(x=>({x,value:1})));
 course.gaps.push([2804,3180]);
 function tower(x,base,rows){
  for(let i=0;i<rows;i++)course.hazards.push(block(x-15,base-(i+1)*30,30,30));
  course.hazards.push(spike(x,base-rows*30,28,30));
 }
 tower(2826,VIEW_HEIGHT,2);
 tower(2947,VIEW_HEIGHT,2);
 tower(3096,VIEW_HEIGHT,current?2:3);
 tower(3195,FLOOR,current?1:2);
 course.hazards.push(block(2986,CEILING,30,30),block(2986,CEILING+30,30,30),spike(3001,CEILING+60,28,28,true));
 let previous=finaleJump,y=FLOOR-CUBE_RADIUS;
 for(const [i,x] of centers.entries()){
  const dt=(x-previous)/course.speed;
  y+=-(i?power:current?cubeJump:JUMP)*dt+.5*(current?cubeGravity:GRAVITY)*dt**2;
  course.orbs.push({x,y,rx:i===2?15:21,ry:i===2?20:25,power,tight:i===2});
  previous=x;
 }
 return course;
}

// Each row gives a jump cue in the excerpt and either a spike count or a gap and drop in world units.
const funkMedalJumps=[
 [1.16,1],[2.44,64,10],[3.68,2],[4.285,1],[5.165,74,12],[6.285,3],
 [7.425,66,9],[8.27,2],[8.93,1],[10.44,77,12],[11.775,3],[12.905,68,12],
 [14.155,2],[15.305,75,11],[16.305,1],[17.285,69,12],[17.795,2],
 [18.795,76,13],[19.79,3],[20.79,82,16],[21.79,3],[22.28,1]
];
const funkMedalOrbTimes=[23,23.28,23.58];
const funkMedalMedia={
 musicExcerpt:'future-funk-357',videoBackdrop:'/arcade-video/future-funk-medal.mp4',videoLead:2.024,
 poster:'/arcade-art/future-funk-medal.webp'
};

function funkMedalCourse(){
 const speed=gdArcadeSpeed[1],duration=26,end=duration*speed;
 const {velocity,gravity,groundHalf}=gdCubePhysics,pinkPower=velocity*.68;
 const course={mode:'cube',speed,duration,end,gates:[],orbs:[],hazards:[],gaps:[],beatPlatforms:[],
  floor:[{x:-VIEW_WIDTH,y:FLOOR},{x:end+VIEW_WIDTH,y:FLOOR}],cubePhysics:gdCubePhysics,
  cameraFollow:true,detachedLedges:true,musicSync:true,musicContinuous:true,musicLoop:false,
  ...funkMedalMedia,finale:21.34*speed,finaleJump:22.845*speed,requiredOrbs:3};
 let left=-VIEW_WIDTH,base=108;
 function split(right,next,drop){
  course.beatPlatforms.push({left,right,base});course.gaps.push([right,next]);
  left=next;base+=drop;
 }
 function jump(time,spikesOrGap,drop){
  const x=time*speed;
  course.gates.push({x});
  if(drop){
   const edge=x+36;
   course.hazards.push(spike(edge-11,base,25,22));
   split(edge,edge+spikesOrGap,drop);
  }else for(let i=0;i<spikesOrGap;i++){
   const center=x+59+(i-(spikesOrGap-1)/2)*27;
   course.hazards.push(spike(center,base,27,26));
  }
 }
 for(const [time,spikesOrGap,drop] of funkMedalJumps)jump(time,spikesOrGap,drop);
 const fall=(y,launch,seconds)=>{
 const dt=Math.round(seconds/gdStep)*gdStep;
 return y-launch*dt+.5*gravity*dt*(dt+gdStep);
 };
 let y=fall(base-groundHalf,velocity,funkMedalOrbTimes[0]-course.finaleJump/speed);
 for(const [i,time] of funkMedalOrbTimes.entries()){
  if(i)y=fall(y,pinkPower,time-funkMedalOrbTimes[i-1]);
  const x=time*speed;
  course.gates.push({x});course.orbs.push({x,y,rx:17,ry:28,power:pinkPower});
 }
 const [first,,last]=course.orbs;
 split(first.x-17,last.x+94,31);
 jump(24.55,1);jump(25.18,2);
 course.beatPlatforms.push({left,right:end+VIEW_WIDTH,base});
 course.exitY=base-42;
 return course;
}

function descendingFunk(course,shift=0){
 const drops=[12,10,11,13,9,12,10,12,9,10],gaps=[52,46,55,44,49,56,47,51,45,52];
 const platforms=[],edges=[];
 let left=-VIEW_WIDTH,base=111;
 for(const [i,{x}] of course.gates.entries()){
  const right=x-19;
  platforms.push({left,right,base});
  if(i%3!==1)course.hazards.push(spike(right-9,base,21,18));
  left=right+gaps[i];base+=drops[i];
  edges.push([right,left]);
 }
 platforms.push(
  {left,right:2643-shift,base,lead:4.2,steps:4,drop:7},
  {left:2671-shift,right:2804-shift,base:244,lead:3.5,steps:4,drop:7},
  {left:3184-shift,right:course.end+VIEW_WIDTH,base:260}
 );
 course.beatPlatforms=platforms;
 course.gaps=[...edges,[2643-shift,2671-shift],[2804-shift,3184-shift]];
 course.detachedLedges=true;
 course.musicContinuous=true;
}

function funkPinkFinale(course,version){
 const shorter=version<fullLengthFunkVersion,beat=.5;
 const shift=shorter?course.speed*4*beat:0;
 const lastOrb=3168-shift,beatWidth=course.speed*beat;
 const nativeTempo=version>=naturalFunkTempoVersion;
 const musicOffset=nativeTempo?33.56-lastOrb/course.speed:shorter?4*beat:0;
 const musicExcerpt=nativeTempo?undefined:shorter?'future-funk-finale':'future-funk-full-length';
 if(shorter){
  // Keep the published shorter chart available to replays that used it.
  const firstGate=course.gates[0].x,lastGate=course.gates.at(-1).x;
  for(const gate of course.gates)gate.x-=shift*(gate.x-firstGate)/(lastGate-firstGate);
 }
 Object.assign(course,{end:lastOrb/.99,finale:2576-shift,finaleJump:2781-shift,beat,beatOrigin:lastOrb,
  musicOffset,musicExcerpt,requiredOrbs:3});
 descendingFunk(course,shift);

 const [first,second,third]=[lastOrb-2*beatWidth,lastOrb-beatWidth,lastOrb];
 course.beatPlatforms.pop();
 course.beatPlatforms.push(
  {left:first+58,right:second-27,base:260},
  {left:second+45,right:third-25,base:273},
  {left:third+16,right:course.end+VIEW_WIDTH,base:286}
 );
 course.gaps.splice(-1,1,[2804-shift,first+58],[second-27,second+45],[third-25,third+16]);
 course.floor.at(-1).x=course.end+VIEW_WIDTH;

 const {gravity,velocity}=cubeJumpPhysics(course.speed);
 const fall=(y,vy,dx)=>{
  const dt=dx/course.speed;
  return y+vy*dt+.5*gravity*dt*(dt+STEP);
 };
 const heights=[fall(groundAt(course,course.finaleJump)-CUBE_RADIUS,-velocity,first-course.finaleJump),
  fall(260-CUBE_RADIUS,0,27),fall(273-CUBE_RADIUS,0,25)];
 for(const [i,x] of [first,second,third].entries()){
  course.gates.push({x,value:1});
  course.orbs.push({x,y:heights[i],rx:i===2?12:14,ry:19,power:velocity*.68,tight:i===2});
 }
 course.hazards.push(
  spike(first+51,280,22,22),spike(second+40,290,16,17),spike(third+23,286,9,12),
  block(first+20,CEILING,24,113),spike(first+32,135,24,24,true),
  block(second+89.5,CEILING,23,172),spike(second+101,194,23,23,true)
 );
 return course;
}

function funkBeatCourse(remix,version){
 const current=version>=speedPortalVersion,detached=version>=distinctPlatformsVersion;
 const course=flatCubeCourse(remix,version),end=3200,finale=2576,finaleJump=2781;
 if(version>=flightRemixVersion)return funkPinkFinale(course,version);
 const beat=.5,lastOrb=end*.99,lastBeat=33.56,beatWidth=course.speed*beat;
 const centers=[lastOrb-2*beatWidth,lastOrb-beatWidth,lastOrb];
 const musicExcerpt=version>=soundtrackTuningVersion?'future-funk-finale':null;
 Object.assign(course,{end,finale,finaleJump,beat,beatOrigin:lastOrb,musicOffset:musicExcerpt?0:lastBeat-lastOrb/course.speed,musicExcerpt,requiredOrbs:3,
  beatPlatforms:[{left:2580,right:2683,base:current?213:FLOOR,lead:current?4:3,steps:4,drop:13},
   {left:2683,right:2804,base:current?227:FLOOR,lead:current?3.5:3,steps:4,drop:13}]});
 if(detached)descendingFunk(course);
 else if(version>=openRunwayVersion){
  const advance=current?1.3:0;
  course.musicLead={seconds:2+advance,until:lastOrb/course.speed-8*beat-advance};
 }
 course.floor.at(-1).x=end+VIEW_WIDTH;
 if(!detached)course.gaps.push([2580,3184]);
 course.gates.push(...centers.map(x=>({x,value:1})));
 for(const [x,base,count] of [[2836,280,3],[2940,270,1],[3017,261,2],[3100,251,2]]){
  for(let i=0;i<count;i++)course.hazards.push(spike(x+i*24,base,23,24));
  course.hazards.push(block(x-12,base,count*24,VIEW_HEIGHT-base));
 }
 const ceilingSpikes=current?[[2830,101,1],[3001,60,2]]:[[2869,109,1],[3010,78,2]];
 for(const [x,y,count] of ceilingSpikes){
  course.hazards.push(block(x-13,CEILING,count*26,y-CEILING));
  for(let i=0;i<count;i++)course.hazards.push(spike(x+i*26,y,23,26,true));
 }
 course.hazards.push(block(3188,198,17,(detached?260:FLOOR)-198),spike(3196,198,16,17));
 const launchY=groundAt(course,finaleJump)-CUBE_RADIUS,powers=[525,548,510];
 const jump=current?cubeJumpPhysics(course.speed):{velocity:cubeJump,gravity:cubeGravity};
 if(current){
  const first=(centers[0]-finaleJump)/course.speed;
  const firstY=launchY-jump.velocity*first+.5*jump.gravity*first*first;
  powers[0]=jump.gravity*beat/2+(firstY-184)/beat;
  powers[1]=jump.gravity*beat/2+(184-161)/beat;
  powers[2]=660;
 }
 let previous=finaleJump,y=launchY;
 for(const [i,x] of centers.entries()){
  const dt=(x-previous)/course.speed;
  y-=(i?powers[i-1]:jump.velocity)*dt-.5*jump.gravity*dt**2;
  course.orbs.push({x,y,rx:i===2?15:21,ry:i===2?20:25,power:powers[i],tight:i===2});
  previous=x;
 }
 return course;
}

function amethystPillarCourse(endless,seed,version){
 const reference=version>=referenceFlightVersion,layout=reference?amethystRhythmLayout(version>=landingVersion):null;
 const pillarsChart=layout?.pillars??amethystPillarChart;
 const orbChart=layout?layout.notes.filter(note=>note.orb).map(note=>({...note,gravity:note.orb==='blue'})):amethystPillarOrbs;
 const speed=reference?gdArcadeSpeed[1]:arcadeSpeed[1],length=speed*amethystSeconds;
 const course={mode:'ufo',speed,end:endless?Infinity:length,duration:amethystSeconds,endless,gaps:[],waveVersion:version,
  musicSync:true,musicLoop:endless,ufoLoop:endless?length:0,
  ufoPhysics:reference?amethystRhythmMotion:amethystGatePhysics,pairedGates:true,exitY:layout?.exitY,
  musicExcerpt:'amethyst-intro',videoBackdrop:'/arcade-video/amethyst-medal.mp4',poster:'/arcade-art/amethyst-medal.webp'};
 function layOut(first,last){
  const gates=[],orbs=[],pillars=[],cues=[];
  const tunnel=[{x:first?first*length:-VIEW_WIDTH,top:CEILING,bottom:FLOOR}];
  function pillar(x,edge,width,roof,tooth){
   const rim=edge+(tooth?(roof?-10:10):0),cap=13,bodyWidth=width-8;
   if(roof){
    if(rim-cap>CEILING)pillars.push({...block(x-bodyWidth/2,CEILING,bodyWidth,rim-cap-CEILING),pillar:true});
    pillars.push({...block(x-width/2,rim-cap,width,cap),pillarCap:true});
   }else{
    if(rim+cap<FLOOR)pillars.push({...block(x-bodyWidth/2,rim+cap,bodyWidth,FLOOR-rim-cap),pillar:true});
    pillars.push({...block(x-width/2,rim,width,cap),pillarCap:true});
   }
   if(tooth)pillars.push(spike(x,rim,10,18,roof));
  }
  for(let phrase=first;phrase<=last;phrase++){
   const origin=phrase*length;
   for(const [i,[center,upper,lower,width]] of pillarsChart.entries()){
    const x=origin+center,index=phrase*pillarsChart.length+i;
    const shift=endless?Math.round((roomRandom(seed,index,1)-.5)*6):0;
    const top=clamp(upper+shift,CEILING+13,upper+3);
    const bottom=clamp(lower+shift,lower-3,FLOOR-8);
    gates.push({x,index,top,bottom});
    tunnel.push({x,top:CEILING,bottom:FLOOR});
    pillar(x,top,width,true,i%5===2&&top>CEILING+26);
    pillar(x,bottom,width,false,i%5===3&&bottom<FLOOR-26);
   }
   for(const [i,orb] of orbChart.entries()){
    orbs.push({...orb,id:phrase*orbChart.length+i,x:origin+orb.x,rx:20,ry:32,
     power:orb.power??course.ufoPhysics.power*(orb.gravity?1:.79)});
   }
   if(layout)for(const note of layout.notes)cues.push({...note,x:origin+note.x});
  }
  tunnel.push({x:(last+1)*length+VIEW_WIDTH,top:CEILING,bottom:FLOOR});
  Object.assign(course,{gates,orbs,tunnel,firstGate:first*pillarsChart.length,hazards:[...tunnelWalls(tunnel),...pillars]});
  if(layout)course.ufoCues=cues;
 }
 layOut(0,endless?1:0);
 if(endless){
  let section=0;
  course.ensure=x=>{
   const next=Math.floor(x/length);
   if(next===section)return;
   section=next;layOut(Math.max(0,next-1),next+1);indexCourse(course,version);
  };
 }else course.requiredOrbs=course.orbs.length;
 return course;
}

function amethystCourse(endless,seed,version){
 if(version>=amethystGatesVersion)return amethystPillarCourse(endless,seed,version);
 const intro=version>=arcadeLayoutsVersion;
 const speed=arcadeSpeed[1],end=speed*amethystSeconds,chart=amethystFlightChart(intro);
 const course={mode:'ufo',speed,end:endless?Infinity:end,duration:amethystSeconds,endless,gaps:[],
  musicSync:true,musicLoop:endless,firstGate:0,ufoLoop:endless?end:0};
 if(intro)Object.assign(course,{ufoPhysics:amethystIntroPhysics,musicExcerpt:'amethyst-intro',
  videoBackdrop:'/arcade-video/amethyst-medal.mp4',poster:'/arcade-art/amethyst-medal.webp'});

 const notesPerPhrase=chart.length-1;
 function layOut(first,last){
  const tunnel=[],gates=[],orbs=[],toothSites=[],structures=[];
  const append=(x,top,bottom)=>tunnel.push({x,top:Math.max(CEILING,top),bottom:Math.min(FLOOR,bottom)});
  for(let phrase=first;phrase<=last;phrase++){
   const left=phrase*end;
   const opening=left===0?-VIEW_WIDTH:left;
   append(opening,CEILING,FLOOR);
   if(left===0)append(0,CEILING,FLOOR);
   for(let i=0;i<chart.length;i++){
    const {from,to,y,height,orb}=chart[i],x=left+from*speed,span=to-from;
    if(i){
     const index=phrase*notesPerPhrase+i-1;
     gates.push({x,y,index});
     if(orb)orbs.push({id:index,x,y,rx:intro?24:18,ry:intro?36:21,portal:true,...orb});
    }
    if(intro){
     if(i)append(x,CEILING,FLOOR);
     if(i>1&&i<chart.length-2&&(i%4===2||i%7===3)){
      const width=30*(2+(i+phrase)%3),start=x+28,finish=start+width;
      const samples=Array.from({length:7},(_,step)=>{
       const time=(start-left+(finish-start)*step/6)/speed,flight=chart.findLast(arc=>arc.from<=time);
       return flight.height(time-flight.from);
      });
      const clearance=phrase>1?45:52;
      const roofSpace=Math.min(...samples)-CEILING-clearance;
      const floorSpace=FLOOR-Math.max(...samples)-clearance;
      const preferRoof=roomRandom(seed,i+phrase*notesPerPhrase,3)<.5;
      const roof=preferRoof?roofSpace>=30||floorSpace<30:floorSpace<30;
      const tiles=Math.min(3,Math.floor((roof?roofSpace:floorSpace)/30));
      if(tiles>0){
       const height=tiles*30,edge=roof?CEILING:FLOOR;
       structures.push({...block(start,roof?edge:edge-height,width,height),tile:30});
       for(let bx=start+15;bx<finish;bx+=30)structures.push(spike(bx,edge+(roof?height:-height),22,26,roof));
      }
     }
     continue;
    }
    for(const part of [0,1/3,2/3]){
     if(i===0&&part===0)continue;
     const where=from+part*span,dx=left+where*speed,center=height(part*span);
     const relax=where<1.1||where>31.55;
     const space=relax?55:i%9<3?35:28;
     append(dx,center-space-(i%4===2?7:0),center+space+(i%4===0?8:0));
    }
    if(i>3&&i%3===0&&span>=.26){
     const roof=(i+phrase+(seed&1))%2===0;
     toothSites.push({x:x+span*speed*.54,roof});
    }
   }
   append(left+end-4,CEILING,FLOOR);
  }
  append((last+1)*end+VIEW_WIDTH,CEILING,FLOOR);
  Object.assign(course,{tunnel,gates,orbs,firstGate:first*notesPerPhrase,hazards:[...tunnelWalls(tunnel,!intro),...structures]});
  for(const {x,roof} of toothSites){
   const edge=roof?'top':'bottom',from=tunnelAt(course,x-10)[edge],to=tunnelAt(course,x+10)[edge];
   course.hazards.push(shape([[x-10,from],[x,(from+to)*.5+(roof?11:-11)],[x+10,to]],roof?'roofTooth':'bankTooth'));
  }
 }
 layOut(0,endless?1:0);
 if(endless){
  let section=0;
  course.ensure=x=>{
   const next=Math.floor(x/end);
   if(next===section)return;
   section=next;layOut(Math.max(0,section-1),section+1);indexCourse(course,version);
  };
 }else course.requiredOrbs=course.orbs.length;
 return course;
}

function indexCourse(course,version){
 if(course.mode==='cube'&&version>=speedPortalVersion)course.cubePhysics??=
  version>=referenceMotionVersion?gdCubePhysics:cubeJumpPhysics(course.speed);
 if(version>=tileSpikeVersion)course.hazards=course.hazards.map(hazard=>{
  if(hazard.kind!=='spike'&&hazard.kind!=='ceiling')return hazard;
  const width=Math.min(spikeTile,hazard.maxX-hazard.minX);
  const height=Math.min(width,hazard.maxY-hazard.minY);
  return spike(hazard.points[1][0],hazard.points[0][1],height,width,hazard.kind==='ceiling');
 });
 course.hazards.sort((a,b)=>a.minX-b.minX);
 course.hazardReach=course.hazards.reduce((wide,{minX,maxX})=>Math.max(wide,maxX-minX),0);
 return course;
}
export function* hazardsBetween(course,left,right){
 const hazards=course.hazards;
 let lo=0,hi=hazards.length;
 while(lo<hi){
  const mid=(lo+hi)>>>1;
  if(hazards[mid].minX<left-course.hazardReach)lo=mid+1;else hi=mid;
 }
 for(let i=lo;i<hazards.length&&hazards[i].minX<=right;i++){
  if(hazards[i].maxX>=left)yield hazards[i];
 }
}

export function makeCourse(remix,{legacy=false,version=legacy?1:remixPhysicsVersion}={}){
 let course;
 if(remix.mark==='GEO'&&version<flightRemixVersion)remix={...remix,mode:'wave'};
 if(remix.mark==='GEO'&&version>=flightRemixVersion)course=amethystCourse(false,0,version);
 else if(remix.mode==='wave'&&version>=speedPortalVersion)course=chartedWave(remix,version);
 else if(remix.mark==='KEY'){
  course=version>=4?limboFlight(remix):tunnelCourse(version<3?{...remix,...limboShip}:{...remix,duration:legacyLimboApproachSeconds},legacy);
 }else if(remix.mark==='DRAIN'){
  const previous=cubeCourse({...remix,mode:'cube'},legacy);
  course=version<5?previous:bloodbathFlight(previous.end/previous.speed+8,version);
 }else if(remix.mark==='HIVE'&&version>=4)course=version>=flightRemixVersion?hiveFlight():beeFlight(remix);
 else if(remix.mark==='BLINK')course=version>=rhythmCourseVersion?spyCourse(version):version>=7?flatCubeCourse(remix):cubeCourse(remix,legacy);
 else if(remix.mode==='ball')course=version>=4?ballCourse(remix,version):cubeCourse({...remix,mode:'cube'},legacy);
 else if(remix.mark==='99%')course=version>=rhythmCourseVersion?funkFinaleCourse(remix,version):funkCourse(remix,version);
 else if(remix.mark==='CIRCUIT'&&version>=speedPortalVersion)course=processingFlight(remix,legacy);
 else if(remix.mark==='CIRCUIT'&&version>=rebuiltArcadeVersion){
  const previous=tunnelCourse(remix,legacy),pattern=[...remix.pattern,.49,.61,.34,.50,.67,.41,.59,.46,.57];
  course=tunnelCourse({...remix,pattern,duration:previous.end/previous.speed+10},legacy);
  shipTeeth(course);
 }
 else if(remix.mode==='cube'&&version>=7&&cubeCharts[remix.mark])course=flatCubeCourse(remix,version);
 else course=remix.mode==='cube'?cubeCourse(remix,legacy):tunnelCourse(remix,legacy);
 if(course.mode==='wave'&&version>=8&&!course.speedPortals)setWaveWalls(course,course.tunnel,remix,version);
 if((remix.mark==='MINI'&&version>=4)||(remix.mark==='RINGS'&&version>=7)||['99%','BLINK'].includes(remix.mark))course.musicSync=true;
 return indexCourse({...course,legacy,waveVersion:version},version);
}

function endlessFunkPlatforms(course,gates,from,to){
 const heights=[123,140,158,176,195,216,236,217,198,179,160,141];
 let left=from||-VIEW_WIDTH;
 course.gaps=[];course.beatPlatforms=[];course.detachedLedges=true;course.cameraFollow=true;
 course.floor=[{x:from,y:FLOOR},{x:to,y:FLOOR}];
 for(const gate of gates){
  const {index,x,value}=gate,base=heights[index%heights.length],right=x-19;
  const gap=clamp(44+value*3+Math.floor(index/9),46,54);
  course.beatPlatforms.push({left,right,base});
  if(index%3!==1)course.hazards.push(spike(right-10,base,21,18));
  left=right+gap;course.gaps.push([right,left]);
 }
 course.beatPlatforms.push({left,right:to,base:heights[(gates.at(-1).index+1)%heights.length]});
 course.gates=gates;
}

function withEndlessKeys(course,version){
 if(version>=arcadeBalanceVersion)course.keySpots=new Map();
 return course;
}

export function createEndlessCourse(remix,seed,version=remixPhysicsVersion){
 if(remix.mode==='wave'&&version>=arcadeLayoutsVersion)return withEndlessKeys(endlessWaveCourse(remix,seed,version),version);
 if(remix.mark==='GEO'){
  if(version>=flightRemixVersion)return withEndlessKeys(indexCourse(amethystCourse(true,seed,version),version),version);
  remix={...remix,mode:'wave'};
 }
 const rules=remix.mark==='KEY'?{...remix,...limboShip}:remix;
 const bloodbath=remix.mark==='DRAIN'&&version>=5;
 const fastBloodbath=bloodbath&&version>=speedPortalVersion;
 const spy=remix.mark==='BLINK'&&version>=rhythmCourseVersion;
 const nightmare=remix.mark==='SNOOZE'&&version>=openRunwayVersion;
 const processing=remix.mark==='CIRCUIT'&&version>=speedPortalVersion;
 const oldMode=rules.mode==='ball'&&version<4||remix.mark==='DRAIN'&&!bloodbath||remix.mark==='BLINK'&&!spy;
 const {tier,pattern}=rules,mode=oldMode?'cube':rules.mode;
 const wave=mode==='wave',cube=mode==='cube',ball=mode==='ball';
 const fastSpy=spy&&version>=flightRemixVersion;
 const referenceSpy=spy&&version>=referenceFlightVersion;
 const hive=remix.mark==='HIVE'&&version>=flightRemixVersion;
 const funky=remix.mark==='99%'&&version>=arcadeLayoutsVersion,retray=remix.mark==='8 BIT'&&version>=arcadeLayoutsVersion;
 const speed=referenceSpy?gdArcadeSpeed[3]:fastBloodbath||fastSpy||hive?arcadeSpeed[3]:processing?arcadeSpeed[1]:funky?(version>=referenceMotionVersion?gdArcadeSpeed[1]:316):retray?277:
  ball?(spy?282:250):(wave?280:mode==='ship'?240:249)+tier*(wave?4:2.6);
 const firstX=fastSpy?615:hive?566:cube?430:ball?371:405;
 const spacing=fastSpy?586:hive?578:fastBloodbath?545:retray?387:cube?329:ball?353:311;
 const course={mode,speed,end:Infinity,endless:true,firstGate:0,gates:[],hazards:[],orbs:[],gaps:[]};
 if(nightmare||version>=speedPortalVersion)course.waveVersion=version;
 if(version>=arcadeLayoutsVersion)Object.assign(course,{musicSync:true,musicLoop:!funky});
 if(referenceSpy)Object.assign(course,blinkMedia,{speedTier:3});
 if(funky&&version>=referenceMotionVersion)Object.assign(course,funkMedalMedia,{musicContinuous:true});
 let anchor=-Infinity;
 const random=(index,salt)=>roomRandom(seed,index,salt);
 const gate=index=>({index,x:firstX+index*spacing+Math.floor(random(index,1)*42),
  value:pattern[Math.floor(random(index,2)*pattern.length)]});
 const centerAt=g=>clamp(74+g.value*121+(random(g.index,3)-.5)*23,95,188);
 function ensure(position){
  const near=Math.max(0,Math.floor((position-firstX)/spacing));
  if(near>=anchor&&near<anchor+8)return;
  anchor=near;
  const first=Math.max(0,near-7),last=near+17,begin=first?gate(first).x-161:0,tail=gate(last).x+178;
  const gates=Array.from({length:last-first+1},(_,i)=>gate(first+i));
  course.hazards=[];course.firstGate=first;
  if(bloodbath){
   bloodbathLayout(course,gates,begin,tail,version);
  }else if(processing){
   processingPassage(course,gates,begin,tail);
  }else if(hive){
   hivePassage(course,gates,begin,tail);
  }else if(spy){
   if(referenceSpy)blinkChamber(course,gates,begin,tail,blinkChart,seed,version);
   else spyChamber(course,gates,begin,tail,version);
  }else if(ball){
   course.gates=gates;
   if(nightmare)nightmareChamber(course,gates,begin,tail,version);
   else ballChamber(course,gates,begin,tail);
  }else if(funky){
   endlessFunkPlatforms(course,gates,begin,tail);
  }else if(cube){
   course.floor=[{x:begin,y:FLOOR}];
   if(version<7)for(const g of gates)if(g.index%3===1){
    const h=18+Math.floor(random(g.index,4)*19),x=g.x;
    course.floor.push({x:x-139,y:FLOOR},{x:x-139+h,y:FLOOR-h},{x:x+72,y:FLOOR-h},{x:x+72+h,y:FLOOR});
   }
   course.floor.push({x:tail,y:FLOOR});
   course.gaps=[];
   for(const g of gates){
    const {index,x,value}=g;
    if(version>=7){
     const patterns=['double','pit','leap','landing','triple','tall','bridge'];
     const available=retray||x/speed<10?4:patterns.length;
     addCubeShape(course,x,patterns[Math.floor(random(index,5)*available)],version);
     continue;
    }
    const spikes=Math.min(3,value+Number(tier>=7&&x/speed>60&&random(index,5)<.20));
    for(let j=0;j<spikes;j++){
     const position=x+j*27;
     course.hazards.push(spike(position,groundAt(course,position),23+tier*.68+Math.floor(random(index,6+j)*6),25));
    }
   }
   course.gates=gates;
  }else{
   let center=first?centerAt(gate(first-1)):(CEILING+FLOOR)/2;
   const nodes=[{x:begin,top:CEILING,bottom:FLOOR}];
   if(!first)nodes.push({x:170,top:35,bottom:232});
   function mouth(x,y,half){nodes.push({x,top:Math.max(CEILING,y-half),bottom:Math.min(FLOOR,y+half)})}
   for(const g of gates){
    const {index,x}=g,pitch=centerAt(g),half=(wave?46:59)-tier*.55-Math.min(10,Math.floor(x/speed/25));
    const lean=(index%2===0?1:-1)*(wave?31:19);
    mouth(x-101,mix(center,pitch,.55),half+21);
    mouth(x-53,pitch-lean,half+7);
    mouth(x+12,pitch,half);
    mouth(x+62,pitch+lean,half+5);
    mouth(x+105,pitch,half+14);
    center=pitch;
   }
   mouth(tail,(CEILING+FLOOR)/2,(FLOOR-CEILING)/2);
   course.gates=gates.map(g=>({...g,x:g.x+12}));
   if(wave&&version>=8)setWaveWalls(course,nodes,remix,version);
   else{course.tunnel=nodes;course.hazards=tunnelWalls(nodes);}
   if(remix.mark==='CIRCUIT'&&version>=rebuiltArcadeVersion)shipTeeth(course);
  }
  indexCourse(course,version);
 }
 course.ensure=ensure;ensure(0);
 return withEndlessKeys(course,version);
}
export function newAttempt(course,position=0){
 const ball=course?.mode==='ball';
 const ufo=course?.mode==='ufo'?(course.ufoPhysics??ufoPhysics):null;
 const cubeHalf=course?.cubePhysics?.groundHalf??CUBE_RADIUS;
 const y=ufo?ufo.startY:course?.mode==='cube'||!course?(course?groundAt(course,position)??FLOOR:FLOOR)-cubeHalf:
  ball?tunnelAt(course,position).bottom-BALL_RADIUS:(tunnelAt(course,position).top+tunnelAt(course,position).bottom)/2;
 return {x:position,y,vy:0,ground:!ufo,angle:0,groundAngle:0,passed:course?.gates.filter(g=>g.x<position).length||0,
  trace:[],waveTurns:course?.mode==='wave'?[]:undefined,held:false,queued:0,time:0,orbs:new Set(),event:null,
  mini:false,radius:ufo?ufo.radius:ball?BALL_RADIUS:CUBE_RADIUS,gravity:1,
  ...(course?.keySpots?{pickedKeys:0,lastKey:null}:{})};
}

export function pressRunner(state){
 state.held=true;state.queued=.089;
}
function circleTouches(poly,x,y,r,time){
 if(x+r<poly.minX||x-r>poly.maxX||y+r<poly.minY||y-r>poly.maxY)return false;
 if(poly.kind==='bee'){
  const moving=beePosition(poly,time);
  return (x-moving.x)**2+(y-moving.y)**2<(r+poly.radius)**2;
 }
 let inside=false;
 const points=poly.points,rr=r*r;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [ax,ay]=points[j],[bx,by]=points[i],dx=bx-ax,dy=by-ay;
  if((ay>y)!==(by>y)&&x<ax+dx*(y-ay)/dy)inside=!inside;
  const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);
  if((x-ax-dx*t)**2+(y-ay-dy*t)**2<rr)return true;
 }
 return inside;
}

function pickupHeight(course,x,slot){
 const ball=course.mode==='ball',time=x/course.speed;
 const hazards=[...hazardsBetween(course,x-20,x+20)];
 const clear=(y,radius)=>!hazards.some(h=>circleTouches(h,x,y,radius,time))&&
  !course.orbs.some(orb=>Math.hypot(orb.x-x,orb.y-y)<27);
 if(course.mode==='cube'){
  const floor=groundAt(course,x);
  if(floor===null||groundAt(course,x-18)===null||groundAt(course,x+18)===null)return null;
  const y=floor-(course.cubePhysics?.groundHalf??CUBE_RADIUS);
  return clear(y,18)?y:null;
 }
 const {top,bottom}=tunnelAt(course,x),low=top+keyRadius,high=bottom-keyRadius;
 const center=(top+bottom)/2;
 if(ball){
  for(const y of slot%2?[high,low]:[low,high])if(clear(y,keyRadius))return y;
 }
 for(let offset=0;offset<=high-center;offset+=4){
  if(clear(center-offset,keyRadius))return center-offset;
  if(offset&&clear(center+offset,keyRadius))return center+offset;
 }
 return null;
}

export function endlessPickupAt(course,slot){
 const spots=course.keySpots;
 if(!spots||slot<1)return null;
 if(spots.has(slot))return spots.get(slot);
 const nominal=slot*course.speed*endlessPickupInterval;
 let key=null;
 for(const offset of keyOffsets){
  const x=nominal+offset,y=pickupHeight(course,x,slot);
  if(y!==null){key={slot,x,y};break;}
 }
 if(spots.size>=8)spots.delete(spots.keys().next().value);
 spots.set(slot,key);
 return key;
}

function collectEndlessKey(s,course,beforeX,beforeY){
 if(!course.keySpots||s.pickedKeys>=endlessPickupLimit)return;
 const spacing=course.speed*endlessPickupInterval,slot=Math.round(s.x/spacing);
 const radius=keyRadius+s.radius;
 if(slot<1||slot<=(s.lastKey?.slot??0)||Math.abs(s.x-slot*spacing)>72+radius)return;
 const key=endlessPickupAt(course,slot);
 if(!key)return;
 const dx=s.x-beforeX,dy=s.y-beforeY;
 const at=clamp(((key.x-beforeX)*dx+(key.y-beforeY)*dy)/(dx*dx+dy*dy),0,1);
 if(Math.hypot(key.x-beforeX-dx*at,key.y-beforeY-dy*at)<=radius){
  s.pickedKeys++;s.lastKey=key;
 }
}
export function runnerWaveVelocity(course,held,mini,speed=course.speed,gravity=1){
 const oldMini=mini&&!(course.waveVersion>=3);
 return gravity*(oldMini?waveRise(speed,held)*(course.legacy?1.19:1.37):waveRise(speed,held,mini));
}
function blockLanding(course,fromX,fromY,x,y,radius,gravity){
 const travel=(y-fromY)*gravity;
 if(travel<=0)return null;
 let landing=null;
 for(const hit of hazardsBetween(course,fromX-radius,x+radius)){
  if(hit.kind!=='block'||x-radius>=hit.maxX)continue;
  const face=gravity>0?hit.minY-radius:hit.maxY+radius;
  const distance=(face-fromY)*gravity;
  if(distance<-1e-6||distance>travel)continue;
  const contactX=mix(fromX,x,Math.max(0,distance)/travel);
  if(contactX+radius<=hit.minX||contactX-radius>=hit.maxX)continue;
  if(landing===null||(face-landing)*gravity<0)landing=face;
 }
 return landing;
}

function rollBall(s,course,dt,beforeX,beforeY){
 const reference=course.waveVersion>=referenceFlightVersion,tier=course.speedTier??1;
 if(s.queued>0){
  const orb=s.ground?null:course.orbs.find(o=>!s.orbs.has(o.id)&&Math.abs(s.x-o.x)<=o.rx&&Math.abs(s.y-o.y)<=o.ry);
  if(s.ground||orb){
   s.gravity=-s.gravity;s.ground=false;s.queued=0;s.event=orb?'orb':'flip';
   if(orb){s.orbs.add(orb.id);s.lastOrb=orb;s.vy=s.gravity*orb.power;}
   else if(reference)s.vy=s.gravity*ballFlipVelocity(tier,course.waveVersion<gentleBallVersion);
  }
 }
 const acceleration=reference?gdBallPhysics.gravity:BALL_GRAVITY;
 s.vy+=s.gravity*acceleration*dt;
 if(reference)s.vy=s.gravity*Math.min(gdBallPhysics.fallLimit,s.vy*s.gravity);
 s.y+=s.vy*dt;
 const tunnel=tunnelAt(course,s.x),down=s.gravity>0;
 let edge=down?tunnel.bottom-BALL_RADIUS:tunnel.top+BALL_RADIUS;
 if(course.waveVersion>=landingVersion){
  const landing=blockLanding(course,beforeX,beforeY,s.x,s.y,BALL_RADIUS,s.gravity);
  if(landing!==null&&(landing-edge)*s.gravity<0)edge=landing;
 }else if(course.waveVersion>=contactVersion&&s.vy*s.gravity>=0){
  for(const hit of hazardsBetween(course,s.x-BALL_RADIUS,s.x+BALL_RADIUS)){
   if(hit.kind!=='block'||s.x<hit.minX||s.x>=hit.maxX+BALL_RADIUS)continue;
   const surface=down?hit.minY-BALL_RADIUS:hit.maxY+BALL_RADIUS;
   if(down&&beforeY<=surface+.001&&s.y>=surface)edge=Math.min(edge,surface);
   if(!down&&beforeY>=surface-.001&&s.y<=surface)edge=Math.max(edge,surface);
  }
 }
 s.ground=down?s.y>=edge:s.y<=edge;
 if(s.ground){s.y=edge;s.vy=0;}
 s.angle+=(reference?gdBallSpin(tier):course.speed/BALL_RADIUS)*dt*s.gravity;
}
// Keep mouse edges at their actual position inside a physics tick for both play and replay.
export function stepWaveTurns(state,dt,step,onCorner,tickLength=STEP){
 const turns=state.waveTurns;
 if(!turns?.length)return step(dt);
 let elapsed=0,event=null;
 for(const [fraction,held] of turns){
  const at=fraction*tickLength;
  if(at>dt)break;
  if(at>elapsed){
   const status=step(at-elapsed);
   event=state.event||event;
   if(status!=='running'){turns.length=0;return status;}
  }
  state.held=held;elapsed=at;onCorner?.(state.x,state.y);
 }
 turns.length=0;
 const status=dt>elapsed?step(dt-elapsed):'running';
 state.event=state.event||event;
 return status;
}

export function advanceRunner(s,course,remix,dt,onCorner){
 if(!s.waveTurns?.length)return stepCourse(s,course,remix,dt);
 return stepWaveTurns(s,dt,span=>stepCourse(s,course,remix,span),onCorner,remixStep(remix,course.waveVersion));
}
function stepCourse(s,course,remix,dt){
 if(!course.speedPortals)return stepRunner(s,course,remix,dt);
 let speed=course.speed,event=null;
 for(const portal of course.speedPortals){
  if(portal.x<=s.x){speed=portal.speed;continue}
  const span=(portal.x-s.x)/speed;
  if(span>dt)break;
  const status=stepRunner(s,course,remix,span,speed);
  if(status!=='running')return status;
  s.x=portal.x;
  dt-=span;speed=portal.speed;event=s.event||'speed';
 }
 const status=dt>0?stepRunner(s,course,remix,dt,speed):'running';
 s.event=s.event||event;
 return status;
}
function stepRunner(s,course,remix,dt,speed=course.speed){
 const beforeX=s.x;let beforeY=s.y;
 s.time+=dt;s.x+=speed*dt;s.event=null;
 course.ensure?.(s.x);
 if(course.dualAt&&s.x>=course.dualAt&&!s.dual){
  s.dual=true;s.mini=false;s.y=beforeY=course.dualSpawn;s.vy=0;s.angle=0;s.event='dual';
 }
 const mode=s.dual&&!course.dualWave?'ship':course.mode;
 const reference=course.waveVersion>=referenceFlightVersion;
 const edgeLandings=course.waveVersion>=landingVersion;
 if(course.miniAt&&s.x>=course.miniAt&&!s.mini&&!s.dual){s.mini=true;s.event='mini'}
 if(course.formPortals)for(const {x,mini,gravity,dual,wave} of course.formPortals){
  if(x<=beforeX||x>s.x)continue;
  if(mini!==undefined){s.mini=mini;s.event='mini';}
  if(gravity!==undefined){s.gravity=gravity;s.event='gravityPortal';}
  if(dual!==undefined){s.dual=dual;s.event=dual?'dual':'dualExit';}
  if(wave)s.event='wavePortal';
 }
 if(mode==='cube'){
  const physics=course.cubePhysics,feet=physics?.groundHalf??CUBE_RADIUS;
  const candidate=course.orbs.findIndex((orb,i)=>!s.orbs.has(i)&&!s.ground&&
   Math.abs(s.x-orb.x)<=orb.rx&&Math.abs(s.y-orb.y)<=orb.ry);
  if(candidate>=0&&s.queued>0){
   const orb=course.orbs[candidate];s.orbs.add(candidate);s.vy=-orb.power;s.ground=false;
   s.queued=0;s.event='orb';s.lastOrb=orb;
  }else if(s.ground&&(s.queued>0||s.held)){
   s.vy=-(physics?.velocity??(course.waveVersion>=contactVersion?cubeJump:JUMP));s.ground=false;s.queued=0;s.event='jump';
  }
  const beforeFloor=groundAt(course,beforeX),floor=groundAt(course,s.x);
  s.vy=Math.min(physics?.fallLimit??Infinity,s.vy+(physics?.gravity??(course.waveVersion>=contactVersion?cubeGravity:GRAVITY))*dt);
  s.y+=s.vy*dt;
  const onFloor=s.ground&&(!edgeLandings||beforeFloor!==null&&Math.abs(beforeY+feet-beforeFloor)<1e-6);
  const supported=floor!==null&&(onFloor||(s.vy>=0&&
   beforeY+feet<=(beforeFloor??floor)+3&&s.y+feet>=floor));
  const landing=edgeLandings?blockLanding(course,beforeX,beforeY,s.x,s.y,feet,1):null;
  const onBlock=landing!==null&&(!supported||landing<floor-feet);
  if(supported||onBlock){
   const flat=s.ground?s.groundAngle:Math.round(s.angle/(Math.PI/2))*Math.PI/2;
   const slope=!onBlock&&!course.legacy&&beforeFloor!==null?Math.atan2(floor-groundAt(course,beforeX,s.x),s.x-beforeX):0;
   s.y=onBlock?landing:floor-feet;s.vy=0;s.ground=true;s.groundAngle=flat;s.angle=flat+slope;
  }else{s.ground=false;s.angle+=dt*(physics?.spin??(s.vy<0?6.9:5.4))}
  s.radius=CUBE_RADIUS;
 }else if(mode==='ball')rollBall(s,course,dt,beforeX,beforeY);
 else if(mode==='ufo'){
  const ufo=course.ufoPhysics??ufoPhysics;
  if(course.ufoLoop&&Math.floor(s.x/course.ufoLoop)>Math.floor(beforeX/course.ufoLoop)){
   s.y=beforeY=ufo.startY;s.gravity=1;s.vy=0;s.event='ufoPortal';
  }
  if(s.queued>0){
   const orb=course.orbs.find(o=>!s.orbs.has(o.id)&&Math.abs(s.x-o.x)<=o.rx&&Math.abs(s.y-o.y)<=o.ry);
   if(orb?.gravity)s.gravity=-s.gravity;
   const impulse=orb&&edgeLandings?gdUfoOrbVelocity(orb.gravity,s.gravity):
    -s.gravity*(orb?.power??(reference?gdUfoImpulse(s.mini):ufo.power));
   if(!reference||orb||s.vy*s.gravity>impulse*s.gravity)s.vy=impulse;
   s.queued=0;
   s.event=orb?'orb':'jump';
   if(orb){s.lastOrb=orb;s.orbs.add(orb.id);}
  }
  if(reference){
   s.vy=gdFlightVelocity(s.vy,dt,s.gravity,s.mini,true);
   s.y+=s.vy*dt;
   const angle=s.gravity*Math.max(-.1,Math.atan2(s.vy*s.gravity,speed)*-.4);
   s.angle=mix(s.angle,angle,1-Math.pow(1-.07,dt*60));
  }else if(ufo.fallLimit){
   const progress=course.ufoLoop?s.x%course.ufoLoop:s.x;
   const airTime=s.vy===0?clamp(progress/speed-ufo.glide,0,dt):dt;
   const arc=stepUfoArc(s.vy*s.gravity,ufo.gravity,ufo.fallLimit,airTime);
   s.y+=arc.distance*s.gravity;s.vy=arc.velocity*s.gravity;
   s.angle=mix(s.angle,clamp(s.vy/1050,-.24,.24),1-Math.exp(-18*dt));
  }else{
   const gravity=s.gravity*ufo.gravity;
   s.y+=s.vy*dt+.5*gravity*dt*dt;s.vy+=gravity*dt;
   s.angle=clamp(s.vy/850,-.24,.24);
  }
 }else{
  const runway=mode==='wave'&&beforeX<course.waveRunway;
  if(mode==='wave'){
   if(runway&&s.held)s.waveSteered=true;
   s.vy=coastsOnRunway(course,s,s.held,beforeX)?0:runnerWaveVelocity(course,s.held,s.mini,speed,s.gravity);
  }
  else if(course.waveVersion>=lightShipVersion)s.vy=gdFlightVelocity(s.vy,dt,s.gravity,s.mini,false,s.held,2.12,true);
  else if(reference)s.vy=gdFlightVelocity(s.vy,dt,s.gravity,s.mini,false,s.held,edgeLandings?shipBraking:1);
  else s.vy=clamp(s.vy+(s.held?(course.legacy?-920:-890):730)*dt,-225,235);
  s.y+=s.vy*dt;
  if(runway){
   const grounded=course.waveVersion>=speedPortalVersion;
   s.y=clamp(s.y,grounded?CEILING+7:CEILING,grounded?FLOOR-7:VIEW_HEIGHT-CEILING);
  }
  const angle=Math.atan2(s.vy,speed);
  s.angle=mode==='ship'&&!course.legacy?mix(s.angle,angle,reference?1-Math.pow(1-.15,dt*60):1-Math.exp(-dt*14)):angle;
  s.radius=s.mini?4.3:mode==='wave'?6:7.5;
 }
 s.queued=Math.max(0,s.queued-dt);
 if(s.y<-s.radius||s.y>VIEW_HEIGHT+14)return 'crash';
 const middleX=(beforeX+s.x)/2,middleY=(beforeY+s.y)/2,r=s.radius;
 for(const hit of hazardsBetween(course,beforeX-r,s.x+r)){
  if(course.mode==='ball'&&(hit.kind==='roof'||hit.kind==='bank'))continue;
  if(course.mode==='ball'&&course.waveVersion>=contactVersion&&hit.kind==='block'){
   if(s.gravity>0&&Math.max(beforeY,s.y)+r<=hit.minY+.001)continue;
   if(s.gravity<0&&Math.min(beforeY,s.y)-r>=hit.maxY-.001)continue;
  }
  const hits=(y,mid)=>circleTouches(hit,s.x,y,r,s.time)||circleTouches(hit,middleX,mid,r,s.time-dt/2);
  if(hits(s.y,middleY)||s.dual&&hits(2*course.dualAxis-s.y,2*course.dualAxis-middleY))return 'crash';
 }
 const passedGate=()=>course.gates[s.passed-(course.firstGate||0)];
 while(passedGate()&&s.x>passedGate().x+29)s.passed++;
 collectEndlessKey(s,course,beforeX,beforeY);
 const reachedEnd=s.x>=course.end-(course.waveVersion>=referenceMotionVersion?1e-7:0);
 if(reachedEnd&&s.orbs.size<(course.requiredOrbs??(course.finale?course.orbs.length:0)))return 'crash';
 return reachedEnd?'clear':'running';
}
