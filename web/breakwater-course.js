import {coastsOnRunway,waveAngle,waveRise} from './remix-wave.js';

export const breakwaterMode='breakwater';
export const breakwaterColor='#70f2d2';
export const breakwaterRadius=11;
const ceiling=33,floor=407,height=440,speed=840;
export const breakwaterBlock=16;
const snap=n=>Math.round(n/breakwaterBlock)*breakwaterBlock;
const waveRunway=snap(speed*.7),end=26080+waveRunway;
// Triangular peaks share their vertices with collision. Fold and shelf add
// a second peak at different heights while keeping each playable face diagonal.
const crest=1,fold=.63,shelf=.80;
function bank(position,span,rise,profile,upper=false){
 const x=snap(position)+waveRunway,width=snap(span),depth=Math.min(snap(rise),width/2);
 const second=width/2-depth,firstHeight=Math.ceil(depth*profile/breakwaterBlock)*breakwaterBlock;
 const points=[[0,0]];
 if(second===0)points.push([depth,depth]);
 else if(firstHeight<depth){
  const valley=firstHeight-second;
  if(valley>0)points.push([firstHeight,firstHeight],[firstHeight+second,valley],[width-depth,depth]);
  else points.push([depth,depth],[width/2,depth-second],[width-depth,depth]);
 }else points.push([depth,depth],[width/2,depth-second],[width-depth,depth]);
 points.push([width,0]);
 const edge=upper?ceiling:floor;
 return {kind:upper?'ceiling':'floor',left:x,right:x+width,
  top:upper?edge:edge-depth,bottom:upper?edge+depth:edge,
  points:points.map(([u,v])=>[x+u,edge+(upper?v:-v)])};
}
function saw(x,y,radius,travel,halfCycle,phase=0){
 x+=waveRunway;
 return {kind:'saw',x,y,radius,travel,halfCycle,phase,left:x-radius,right:x+radius,
  top:y-travel-radius,bottom:y+travel+radius};
}

const outerBanks=[
 [12400,440,168,fold,true],[13040,540,207,shelf],[13760,470,181,crest,true],
 [14320,410,155,fold],[14960,520,214,shelf,true],[15680,460,197,crest],
 [16320,480,190,fold,true],[16960,480,168,shelf],[17600,515,198,crest,true],
 [18240,555,209,fold],[18960,460,158,shelf,true],[19520,525,203,crest],
 [20240,450,170,fold,true],[20880,500,199,shelf],[21520,470,198,crest,true],
 [22240,505,185,fold],[22880,545,213,shelf,true],[23600,460,170,crest],
 [24160,470,194,fold,true],[24800,510,215,shelf],[25440,440,138,crest,true]
];

// An original layout in world coordinates. The same outlines drive rendering and collision.
export const breakwaterCourse={
 mode:'wave',speed,height,ceiling,floor,end,waveRunway,gates:[],
 tunnel:[{x:0,top:ceiling,bottom:floor},{x:end,top:ceiling,bottom:floor}],
 hazards:[
  bank(550,350,142,crest),
  bank(1000,390,151,fold,true),saw(1290,335,23,32,.55),
  bank(1510,345,195,shelf),
  bank(1990,415,183,crest,true),saw(2255,321,25,31,.61,.6),
  bank(2550,455,209,fold),
  bank(3060,440,180,shelf,true),saw(3340,316,28,24,.49,.5),
  bank(3640,460,166,crest),saw(3870,130,25,24,.57),
  bank(4260,460,217,fold,true),
  bank(4740,460,172,shelf),saw(4910,124,31,36,.62,.2),
  bank(5310,410,170,crest,true),saw(5620,331,23,45,.63,.8),
  bank(5810,540,212,fold),
  bank(6380,430,195,shelf,true),saw(6730,342,28,34,.44),
  bank(6960,505,185,crest),saw(7130,143,31,24,.62,.7),
  bank(7525,465,212,fold,true),
  bank(8110,470,178,shelf),saw(8370,137,27,31,.52,.4),
  bank(8700,465,202,crest,true),saw(8950,342,29,33,.59),
  bank(9280,525,204,fold),
  bank(9840,420,196,shelf,true),saw(10140,328,30,24,.50,1),
  bank(10390,495,211,crest),saw(10710,127,29,40,.57,.4),
  bank(10940,540,220,fold,true),
  bank(11550,430,202,shelf),saw(11700,124,24,24,.50,.8),
  ...outerBanks.map(args=>bank(...args)),
  saw(13440,123,24,24,.58),saw(15360,318,25,26,.56,.5),saw(18020,322,24,32,.62,.3),
  saw(19900,127,26,25,.52),saw(21780,321,25,33,.58,.7),saw(24390,333,27,28,.61,.2)
 ].sort((a,b)=>a.left-b.left)
};

// Shallow teeth join the large banks across the rest of both banks.
for(const upper of [false,true]){
 const kind=upper?'ceiling':'floor';
 const landmarks=breakwaterCourse.hazards.filter(h=>h.kind===kind);
 let from=waveRunway;
 for(const next of [...landmarks,{left:breakwaterCourse.end}]){
  while(next.left>from){
   const width=Math.min(96,next.left-from),depth=width/2,edge=upper?ceiling:floor;
   const tip=upper?edge+depth:edge-depth;
   breakwaterCourse.hazards.push({kind,left:from,right:from+width,top:Math.min(edge,tip),bottom:Math.max(edge,tip),
    points:[[from,edge],[from+depth,tip],[from+width,edge]]});
   from+=width;
  }
  from=next.right;
 }
}
breakwaterCourse.hazards.sort((a,b)=>a.left-b.left);

const clamp=(value,minimum,maximum)=>Math.max(minimum,Math.min(maximum,value));
function sweepDisk(x,y,dx,dy,radius){
 const gap=x*x+y*y-radius*radius;
 if(gap<=0)return 0;
 const approach=x*dx+y*dy;
 if(approach>=0)return Infinity;
 const speed2=dx*dx+dy*dy, discriminant=approach*approach-speed2*gap;
 if(discriminant<0)return Infinity;
 const time=gap/(-approach+Math.sqrt(discriminant));
 return time<=1?time:Infinity;
}

// Crossing an edge strip or either rounded end gives first contact even across a thin polygon.
export function sweepBreakwaterPolygon(points,x,y,dx,dy,radius){
 let earliest=Infinity,inside=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [ax,ay]=points[j],[bx,by]=points[i];
  const ex=bx-ax,ey=by-ay,length=Math.hypot(ex,ey),px=x-ax,py=y-ay;
  earliest=Math.min(earliest,sweepDisk(px,py,dx,dy,radius));
  if(!length)continue;
  if((ay>y)!==(by>y)&&x<ax+ex*py/ey)inside=!inside;
  const ux=ex/length,uy=ey/length;
  const normal=ux*py-uy*px,along=ux*px+uy*py;
  if(Math.abs(normal)<=radius){
   if(along>=0&&along<=length)return 0;
   continue;
  }
  const change=ux*dy-uy*dx;
  if(!change)continue;
  const t=(Math.sign(normal)*radius-normal)/change;
  const contact=along+(ux*dx+uy*dy)*t;
  if(t>=0&&t<=1&&contact>=0&&contact<=length)earliest=Math.min(earliest,t);
 }
 return inside?0:earliest;
}

export function breakwaterSawY(saw,time){
 const phase=(time/saw.halfCycle+saw.phase)%2;
 return saw.y+saw.travel*(1-2*Math.abs(phase-1));
}
function sweepSaw(saw,x,y,dx,dy,radius,time,dt){
 // The saw slides linearly between reversals. Sweep in its moving reference frame.
 let first=0;
 let turn=(Math.floor(time/saw.halfCycle+saw.phase+1e-9)+1-saw.phase)*saw.halfCycle;
 while(first<1){
  const end=clamp((turn-time)/dt,first,1), span=end-first;
  const startY=breakwaterSawY(saw,time+dt*first),endY=breakwaterSawY(saw,time+dt*end);
  const hit=sweepDisk(x+dx*first-saw.x,y+dy*first-startY,dx*span,dy*span-(endY-startY),radius+saw.radius);
  if(Number.isFinite(hit))return first+span*hit;
  first=end;turn+=saw.halfCycle;
 }
 return Infinity;
}

export function stepBreakwaterWave(state,dt,course=breakwaterCourse){
 if(state.contact)return 'crash';
 const {x,y,time,held}=state,r=breakwaterRadius;
 if(x>=course.end)return 'clear';
 if(x<course.waveRunway){
  if(held)state.waveSteered=true;
  const coast=coastsOnRunway(course,state),distance=Math.min(course.waveRunway-x,course.speed*dt);
  const duration=distance/course.speed;
  state.vy=coast?0:waveRise(course.speed,held);
  state.angle=coast?0:waveAngle(held,false);
  state.y=clamp(y+state.vy*duration,course.ceiling+r+1,course.floor-r-1);
  state.x=Math.min(course.waveRunway,x+distance);state.time+=duration;
  return dt-duration>1e-9?stepBreakwaterWave(state,dt-duration,course):'running';
 }
 const dx=Math.min(course.end-x,course.speed*dt),dy=waveRise(dx,held),duration=dx/course.speed;
 const boundary=held?course.ceiling+r:course.floor-r;
 let contact=(boundary-y)/dy;
 if(contact<0)contact=0;
 if(contact>1)contact=Infinity;
 let kind=held?'ceiling':'floor';
 for(const hazard of course.hazards){
  if(hazard.left>x+dx+r)break;
  if(hazard.right<x-r||hazard.top>Math.max(y,y+dy)+r||hazard.bottom<Math.min(y,y+dy)-r)continue;
  const hit=hazard.kind==='saw'?sweepSaw(hazard,x,y,dx,dy,r,time,duration):
   sweepBreakwaterPolygon(hazard.points,x,y,dx,dy,r);
  if(hit<contact){
   contact=hit;kind=hazard.kind==='saw'?'saw':'ramp';
  }
 }
 const travel=Math.min(1,contact);
 state.time+=duration*travel;
 state.x=x+dx*travel;
 state.y=y+dy*travel;
 state.vy=waveRise(course.speed,held);
 state.angle=waveAngle(held,false);
 if(contact<=1){
  state.contact=kind;
  return 'crash';
 }
 return state.x>=course.end?'clear':'running';
}
