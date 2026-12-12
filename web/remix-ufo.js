import {gdArcadeSpeed,gdCubePhysics,gdFlightVelocity,gdStep,gdUfoImpulse} from './arcade-speeds.js';

// Melody attacks measured in the supplied Ricochet Love recording.
const finaleStart=24.67;
const finaleAttacks=[
 25.085,25.445,25.995,26.270,26.535,26.900,27.265,27.990,28.355,28.905,29.260,29.450,29.810,30.355,
 30.905,31.265,31.810,32.085,32.355,32.720,33.265,33.810,34.175,34.720,35.085,35.630,36.175,36.455,
 36.720,37.080,37.630,37.905,38.450,39.085,39.625,39.990,40.535,40.900,41.445,41.995,42.175,42.535,
 42.900,43.445,43.810,44.355,44.900,45.445,45.990,46.355,46.720,47.005,47.630,47.810,48.175,48.720,
 49.265,49.630,50.175,50.720,51.265,51.625,52.270,52.720,53.085,53.630,54.175,54.535,55.085,55.355,
 55.630,55.990,56.390
];
const introAttacks=[
 .365,.730,1.295,1.830,2.205,2.940,3.305,4.020,4.745,5.310,5.675,6.210,6.540,7.115,7.650,
 8.105,8.380,8.925,9.300,9.670,10.195,10.550,10.920,11.645,12.000,12.725,13.450,14.180,14.910,
 15.635,16.360,17.085,17.810,18.540,19.270,20.085,20.360,20.905,21.360,21.815,22.540,23.270,
 23.990,24.635,25.085,25.450,25.815,26.540,26.900,27.265,27.990,28.355,28.905,29.450,29.815,
 30.540,31.265,31.810
];
export const amethystSeconds=32;
export const ufoPhysics={gravity:720,power:162,startY:95,radius:8};

export const amethystGatePhysics={gravity:1150,power:298,fallLimit:355,glide:42/180,startY:110,radius:9};

export const amethystRhythmMotion={startY:93,radius:9};
// Taps on the melody attacks and subdivision beats in the intro recording.
const previousRhythmTaps=[
 88,175,274,370,439,529,632,706,793,922,1009,1095,1183,1274,1362,1447,1570,1664,1751,1836,
 1945,2055,2142,2232,2321,2447,2576,2665,2795,2890,2966,3054,3139,3228,3362,3451,3535,3602,
 3752,3845,3926,4013,4100,4188,4274,4363,4450,4560,4669,4777,4886,4975,5059,5148,5236,5347,
 5410,5498,5585,5695,5801,5912,5981,6108,6196,6288,6370,6456,6544,6631,6718,6849,6937,7068,
 7156,7248,7330,7418,7504,7634
];
const rhythmTaps=[
 88,175,274,370,439,529,636,706,793,922,1018,1095,1183,1274,1362,1490,1570,1664,1751,
 1836,1927,2011,2142,2232,2321,2447,2520,2577,2665,2795,2890,2966,3054,3139,3228,3362,3451,3535,
 3602,3752,3845,3912,3970,4100,4212,4274,4332,4406,4493,4603,4711,4800,4886,4975,5059,5148,5236,
 5347,5453,5541,5652,5758,5846,5912,6020,6108,6196,6288,6370,6456,6544,6674,6761,6874,6937,7068,
 7156,7248,7330,7418,7504,7618
];
const rhythmOrbs=new Map([[1362,'pink'],[2447,'blue'],[4274,'blue'],[5912,'pink']]);

// Blue rings push toward the new gravity. Green rings launch away from it.
export function gdUfoOrbVelocity(flipsGravity,gravity){
 return gdCubePhysics.velocity*gravity*(flipsGravity?.4:-.42);
}

const rhythmLayouts=new Map();
export function amethystRhythmLayout(referenceOrbs){
 if(rhythmLayouts.has(referenceOrbs))return rhythmLayouts.get(referenceOrbs);
 const taps=referenceOrbs?rhythmTaps:previousRhythmTaps;
 const scale=gdArcadeSpeed[1]*gdStep,end=Math.round(amethystSeconds/gdStep);
 const notes=[],samples=[];
 let y=amethystRhythmMotion.startY,velocity=0,gravity=1,next=0;
 for(let tick=0;tick<=end;tick++){
  samples.push(y);
  if(tick===taps[next]){
   const orb=rhythmOrbs.get(tick),blue=orb==='blue';
   const power=orb&&referenceOrbs?Math.abs(gdUfoOrbVelocity(blue,1)):gdUfoImpulse(false)*(orb==='pink'?.78:1);
   notes.push({x:tick*scale,y,gravity,orb,power});
   if(blue)gravity=-gravity;
   velocity=(blue&&referenceOrbs?gravity:-gravity)*power;
   next++;
  }
  velocity=gdFlightVelocity(velocity,gdStep,gravity,false,true);
  y+=velocity*gdStep;
 }
 const pillars=[];
 let recoveryUntil=0;
 for(let i=0;i<taps.length-1;i++){
  const start=taps[i],span=taps[i+1]-start;
  const orb=rhythmOrbs.get(start);
  if(orb==='blue')recoveryUntil=start+Math.round(3.9/gdStep);
  if(orb||i%7===1||i%7===4)continue;
  const width=[30,38,34,44][i%4],half=Math.ceil((width/2+9)/scale);
  const tick=start+Math.round(span*(i%4===1?.68:i%4===3?.36:.50));
  const flight=samples.slice(tick-half,tick+half+1);
  const margin=referenceOrbs?(start<recoveryUntil?45:32):i<10?31:i%5===0?29:27;
  pillars.push([tick*scale,Math.max(38,Math.min(...flight)-margin),Math.min(230,Math.max(...flight)+margin),width]);
 }
 const layout={pillars,notes,exitY:samples.at(-1)};
 rhythmLayouts.set(referenceOrbs,layout);
 return layout;
}

// Each entry gives the pillar center, the two clearance edges, and the cap width.
export const amethystPillarChart=[
 [356,148,234,44],[686,85,167,38],[973,144,222,42],[1242,77,153,34],
 [1479,131,209,46],[1760,103,179,36],[2040,57,131,44],[2306,125,201,38],
 [2621,66,140,42],[2902,139,213,34],[3176,109,211,46],[3407,121,192,36],
 [3747,62,138,44],[4000,90,167,38],[4309,117,221,42],[4543,76,145,34],
 [4883,113,182,46],[5210,156,227,36],[5554,103,183,44],[5784,53,121,38],
 [6012,117,194,42],[6352,163,235,34],[6664,158,230,46],[6920,128,197,36],
 [7260,130,199,28],[7485,100,175,38],[7688,80,148,42],[7940,141,212,34],
 [8199,63,153,46],[8393,127,193,36],[8733,65,135,44],[9017,164,231,28],
 [9304,82,150,42],[9528,140,204,34],[9750,128,194,28]
];

// Two soft flaps and two gravity changes mark turns in the opening soundtrack.
export const amethystPillarOrbs=[
 {x:1657.067,y:197.11,gravity:false},
 {x:3518.667,y:154.12,gravity:true},
 {x:5330.0,y:89.74,gravity:true},
 {x:7371.867,y:142.41,gravity:false},
];

export function stepUfoArc(velocity,gravity,fallLimit,dt){
 const accelerating=Math.min(dt,Math.max(0,(fallLimit-velocity)/gravity));
 const distance=velocity*accelerating+.5*gravity*accelerating**2+fallLimit*(dt-accelerating);
 return {distance,velocity:Math.min(fallLimit,velocity+gravity*accelerating)};
}

export const amethystIntroPhysics={gravity:600,power:170,startY:106,radius:8};

function introImpulse(y,direction,span,gravity,power,index){
 function assess(next,power,orb){
  const apex=Math.min(span,power/gravity);
  const peak=y+next*(-power*apex+.5*gravity*apex*apex);
  const end=y+next*(-power*span+.5*gravity*span*span);
  const low=Math.min(y,peak,end),high=Math.max(y,peak,end);
  const clearance=Math.min(low-52,221-high);
  return {next,power,orb,clearance,end};
 }
 const normal=assess(direction,power,null);
 const flip=assess(-direction,power,{gravity:true,power});
 const pink=assess(direction,power*.79,{gravity:false,power:power*.79});
 if(index%17===4&&pink.clearance>=6)return pink;
 if(index%13===7&&flip.clearance>=9&&Math.abs(flip.end-134)<48)return flip;
 if(normal.clearance>=2)return normal;
 const options=[normal,flip,pink,assess(-direction,power*.78,{gravity:true,power:power*.78})];
 return options.reduce((a,b)=>a.clearance>b.clearance?a:b);
}

export function amethystFlightChart(intro=false){
 const {gravity,power,startY}=intro?amethystIntroPhysics:ufoPhysics;
 const attacks=intro?introAttacks:finaleAttacks,start=intro?0:finaleStart;
 const passes=[];
 let from=0,y=startY,direction=1,velocity=0,orb=null;
 for(let i=0;i<=attacks.length;i++){
  const to=i===attacks.length?amethystSeconds:attacks[i]-start;
  const initialY=y,initialVelocity=velocity,initialDirection=direction;
  const height=dt=>initialY+initialVelocity*dt+.5*initialDirection*gravity*dt*dt;
  passes.push({from,to,y,height,orb});
  y=height(to-from);
  from=to;
  if(i===attacks.length)break;
  const next=(attacks[i+1]??start+amethystSeconds)-start,span=next-to;
  if(intro){
   const flap=introImpulse(y,direction,span,gravity,power,i);
   direction=flap.next;orb=flap.orb;velocity=-direction*flap.power;
   continue;
  }
  const rise=power*span-.5*gravity*span*span;
  const apex=power**2/(2*gravity);
  const low=direction===1?y-Math.max(rise,apex):y+Math.min(rise,0);
  const high=direction===1?y-Math.min(rise,0):y+Math.max(rise,apex);
  const reversedY=y+direction*rise;
  const flip=low<50||high>218||(i%13===7&&reversedY>68&&reversedY<197);
  // The ring surrounding a blue orb cues the gravity change before the next phrase.
  orb=flip?{gravity:true,power}:i%11===4?{gravity:false,power:power*.87}:null;
  if(flip)direction=-direction;
  velocity=-(orb?.power??power)*direction;
 }
 return passes;
}
