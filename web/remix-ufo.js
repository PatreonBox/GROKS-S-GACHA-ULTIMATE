// Melody attacks measured in the supplied Ricochet Love recording.
const start=24.67;
const attacks=[
 25.085,25.445,25.995,26.270,26.535,26.900,27.265,27.990,28.355,28.905,29.260,29.450,29.810,30.355,
 30.905,31.265,31.810,32.085,32.355,32.720,33.265,33.810,34.175,34.720,35.085,35.630,36.175,36.455,
 36.720,37.080,37.630,37.905,38.450,39.085,39.625,39.990,40.535,40.900,41.445,41.995,42.175,42.535,
 42.900,43.445,43.810,44.355,44.900,45.445,45.990,46.355,46.720,47.005,47.630,47.810,48.175,48.720,
 49.265,49.630,50.175,50.720,51.265,51.625,52.270,52.720,53.085,53.630,54.175,54.535,55.085,55.355,
 55.630,55.990,56.390
];
export const amethystSeconds=32;
export const ufoPhysics={gravity:720,power:162,startY:95,radius:8};

export function amethystFlightChart(){
 const {gravity,power,startY}=ufoPhysics;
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
