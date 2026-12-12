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
