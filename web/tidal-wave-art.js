import {waveVerticalOffsets} from './remix-wave.js';

const coreRadii=[false,true].map(mini=>waveVerticalOffsets(false,mini)[1]);
const defaultColor=[73,235,234];
const metal=[11,34,55],silver=[229,255,255],gold=[253,217,127];
const mix=(a,b,t)=>a.map((value,index)=>Math.round(value+(b[index]-value)*t));
const ink=(rgb,alpha=1)=>'rgba('+rgb.join(',')+','+alpha+')';
const cubeColor=color=>/^#[0-9a-f]{6}$/i.test(color)?[1,3,5].map(offset=>parseInt(color.slice(offset,offset+2),16)):defaultColor;

export const tidalWavePopDuration=.46;

const hull=[
 [55,0,1],[13,-16,5],[-34,-13,2],[-43,0,0],
 [-34,13,2],[13,16,5],[-7,0,16],[-8,0,-9]
];
const alloy=[
 [[6,0,1],.82,.99],[[6,1,2],.44,.98],[[6,2,3],.23,.98],
 [[6,3,4],.34,.98],[[6,4,5],.61,.98],[[6,5,0],.37,.99],
 [[7,1,0],.18,.96],[[7,2,1],.19,.96],[[7,3,2],.07,.95],
 [[7,4,3],.09,.95],[[7,5,4],.17,.96],[[7,0,5],.22,.96]
];
const wing=[
 [17,8,3],[-20,48,-11],[-54,37,-12],[-37,22,-4],[-38,15,1],[-7,29,8]
];
const glass=[
 [[0,1,5],.72,.70],[[5,1,2],.34,.54],[[5,2,3],.51,.60],
 [[5,3,4],.20,.76],[[5,4,0],.45,.83]
];
const mesh=[...hull,...wing.map(([x,y,z])=>[x,-y,z]),...wing];
// Project and shade both wings and the beveled fuselage together, with the back faces drawn first.
const surfaces=[
 ...alloy,
 ...[[-1,hull.length],[1,hull.length+wing.length]].flatMap(([side,offset])=>
  glass.map(([face,light,opacity])=>[face.map(index=>offset+index),light+(side===-1?.15:0),opacity]))
];

function polygon(ctx,points,fill){
 ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
 for(let index=1;index<points.length;index++)ctx.lineTo(points[index][0],points[index][1]);
 ctx.closePath();ctx.fillStyle=fill;ctx.fill();
}
function line(ctx,points,color,width){
 ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
 for(let index=1;index<points.length;index++)ctx.lineTo(points[index][0],points[index][1]);
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function disc(ctx,x,y,radius,paint){
 ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);
 ctx.fillStyle=paint;ctx.fill();
}
function ring(ctx,x,y,radius,color,width){
 ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function halo(ctx,x,y,radius,color,opacity){
 const falloff=ctx.createRadialGradient(x,y,0,x,y,radius);
 falloff.addColorStop(0,ink(color,opacity));
 falloff.addColorStop(.39,ink(color,opacity*.64));
 falloff.addColorStop(1,ink(color,0));
 disc(ctx,x,y,radius,falloff);
}

export function createTidalWaveArt(skin,reduced=false){
 const color=cubeColor(skin?.color),accent=mix(color,silver,.60),hullShades=surfaces.map(([,light,opacity])=>ink(mix(metal,color,light),opacity));

 function wake(ctx,points,{scroll,tip,time,mini}){
  if(!points.length)return;
  const [headX]=tip,tailX=Math.min(headX-1,Math.max(points[0][0],headX-(mini?184:218)));
  const width=mini?13:19;
  ctx.save();ctx.translate(-scroll,0);
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(let index=1;index<points.length;index++)ctx.lineTo(...points[index]);
  ctx.lineTo(...tip);ctx.lineJoin='miter';ctx.miterLimit=2.2;ctx.lineCap='round';
  const gradient=(tint,start,end)=>{
   const paint=ctx.createLinearGradient(tailX,0,headX,0);
   paint.addColorStop(0,ink(tint,0));paint.addColorStop(.47,ink(tint,start));paint.addColorStop(1,ink(tint,end));
   return paint;
  };
  ctx.strokeStyle=gradient(color,.075,.20);ctx.lineWidth=width*2.4;ctx.stroke();
  ctx.strokeStyle=gradient(metal,.28,.9);ctx.lineWidth=width;ctx.stroke();
  ctx.strokeStyle=gradient(color,.45,.95);ctx.lineWidth=width*.61;ctx.stroke();
  ctx.strokeStyle=gradient(silver,.22,.98);ctx.lineWidth=width*.14;ctx.stroke();

  if(!reduced&&headX-tailX>26){
   // Highlight short lengths of the actual wake, so the sparks follow its corners.
   const spacing=mini?21:24;
   let segment=points.length;
   for(let x=headX-14-time*131%spacing;x>tailX+13;x-=spacing){
    while(segment>0&&x<points[segment-1][0])segment--;
    if(segment===0)break;
    const [leftX,leftY]=points[segment-1],right=points[segment]??tip;
    const span=right[0]-leftX;
    if(span<.01)continue;
    const slope=(right[1]-leftY)/span,y=leftY+(x-leftX)*slope;
    const length=Math.min((mini?5:7),x-leftX);
    line(ctx,[[x-length,y-length*slope-2],[x,y-2]],ink(accent,(x-tailX)/(headX-tailX)*.75),1.6);
   }
  }
  ctx.restore();
 }

 function ship(ctx,{x,y,time,angle,mini,portalAge}){
  const size=mini?.72:1;
  const turn=angle<0?-1:1;
  const roll=reduced?.30:turn*.30+Math.sin(time*7.2)*.145;
  const yaw=reduced?.18:.19+Math.cos(time*5.1)*.071;
  const cosRoll=Math.cos(roll),sinRoll=Math.sin(roll),cosYaw=Math.cos(yaw),sinYaw=Math.sin(yaw);
  const projected=mesh.map(([px,py,pz])=>{
   const depth=py*sinRoll+pz*cosRoll,z=depth*cosYaw-px*sinYaw;
   const perspective=184/(184-z);
   return [(px*cosYaw+depth*sinYaw)*perspective,(py*cosRoll-pz*sinRoll)*perspective,z];
  });
  const layers=surfaces.map(([face],index)=>({index,z:(projected[face[0]][2]+projected[face[1]][2]+projected[face[2]][2])/3}));
  layers.sort((a,b)=>a.z-b.z);
  ctx.save();ctx.translate(x,y);
  const coreRadius=coreRadii[Number(mini)];
  if(!reduced&&portalAge>=0&&portalAge<.30){
   const progress=portalAge/.30;
   halo(ctx,0,0,(34+18*progress)*size,color,(1-progress)*.24);
   ring(ctx,0,0,(coreRadius+32*progress),ink(accent,(1-progress)*.68),2);
  }
  ctx.save();ctx.rotate(angle);ctx.scale(size,size);
  halo(ctx,-19,0,54,color,.23);
  for(const {index} of layers){
   const [indices]=surfaces[index];
   polygon(ctx,indices.map(vertex=>projected[vertex]),hullShades[index]);
  }
  for(const offset of [hull.length,hull.length+wing.length]){
   line(ctx,[0,1,2,3,4].map(index=>projected[offset+index]),ink(accent,.70),1.15);
   line(ctx,[0,5,1].map(index=>projected[offset+index]),ink(silver,.77),1.35);
   line(ctx,[2,5,4].map(index=>projected[offset+index]),ink(color,.80),2.3);
   line(ctx,[0,1].map(index=>projected[offset+index]),ink(silver,.8),.65);
  }
  line(ctx,[projected[1],projected[0],projected[5]],ink(silver,.84),1.65);
  line(ctx,[projected[3],projected[6],projected[0]],ink(accent,.83),1.65);
  line(ctx,[projected[2],projected[3],projected[4]],ink(color,.95),2.15);
  line(ctx,[[-34,-7],[-27,-7]],ink(gold,.88),1.65);
  line(ctx,[[-34,7],[-27,7]],ink(gold,.88),1.65);
  ctx.restore();

  // This rim stays screen-aligned as the fins bank. Its outer edge matches the shore check.
  const light=reduced?.57:.57+Math.sin(time*10)*.11;
  halo(ctx,0,0,coreRadius*1.62,color,.24);
  disc(ctx,0,0,coreRadius-1,ink(metal,.80));
  halo(ctx,-1,-1,coreRadius*1.02,color,light);
  ring(ctx,0,0,coreRadius-1,ink(accent,.95),2);
  ring(ctx,0,0,coreRadius-4,ink(color,.44),.85);
  polygon(ctx,[[0,-coreRadius*.53],[coreRadius*.39,0],[0,coreRadius*.53],[-coreRadius*.39,0]],ink(silver,.91));
  line(ctx,[[0,-coreRadius*.53],[0,0],[coreRadius*.39,0]],ink(color,.85),1.3);
  ctx.restore();
 }

 function pop(ctx,{x,y,age,mini,angle=0,contact=0}){
  if(age<0||age>=tidalWavePopDuration)return;
  const progress=age/tidalWavePopDuration,alpha=1-progress,size=mini?.76:1;
  const reach=1-alpha*alpha;
  ctx.save();ctx.translate(x,y);
  halo(ctx,0,0,(30+37*reach)*size,color,alpha*alpha*.65);
  ring(ctx,0,0,(11+(reduced?17:56)*reach)*size,ink(accent,alpha*.79),1+alpha*2);
  if(!reduced){
   ring(ctx,0,0,(8+47*reach)*size,ink(color,alpha*.52),1.8);
   if(contact)halo(ctx,0,contact*coreRadii[Number(mini)],(9+20*reach)*size,silver,alpha*alpha*.49);
   ctx.rotate(angle);ctx.scale(size,size);
   for(let index=0;index<13;index++){
    const direction=index*2.39996,travel=(19+(index*29)%61)*reach+4;
    const dx=Math.cos(direction)*travel,dy=Math.sin(direction)*travel;
    const shard=3.8+index%4;
    ctx.save();ctx.translate(dx,dy);ctx.rotate(direction+progress*(index%3-1)*4);
    line(ctx,[[-shard*3,0],[0,0]],ink(color,alpha*.47),1.4);
    polygon(ctx,[[shard*alpha,0],[-shard*alpha,2.4],[-shard*alpha,-1.7]],ink(index%4===0?gold:accent,alpha*.83));
    ctx.restore();
   }
  }
  ctx.restore();
 }
 return {wake,ship,pop};
}
