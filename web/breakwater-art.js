import {breakwaterBlock,breakwaterColor,breakwaterCourse,breakwaterRadius,breakwaterSawY} from './breakwater-course.js';
import {drawWave,drawWaveTrail} from './remix-wave.js';
import {arcadeExitPose,drawArcadeClear,drawArcadeDeath} from './arcade-effects.js';

const amber='#ffd18e';
const hitboxInk='#fffaa4';
const tau=2*Math.PI;
function polygon(ctx,points){
 ctx.beginPath();ctx.moveTo(...points[0]);
 for(const point of points.slice(1))ctx.lineTo(...point);
 ctx.closePath();
}
function disk(ctx,x,y,radius){
 ctx.beginPath();ctx.arc(x,y,radius,0,tau);
}
function line(ctx,x,y,toX,toY){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(toX,toY);ctx.stroke();
}

export function createBreakwaterArt(ctx,skin,playerLimit,blade){
 const {ceiling,floor,height,end,hazards,waveRunway}=breakwaterCourse;
 let viewHeight=0,sky;
 const tiles=ctx.createLinearGradient(0,ceiling,0,floor);
 tiles.addColorStop(0,'#263d45');tiles.addColorStop(.5,'#192b35');tiles.addColorStop(1,'#263d45');
 const block=document.createElement('canvas'),unit=2*breakwaterBlock;
 block.width=block.height=unit;
 const ink=block.getContext('2d');
 ink.fillStyle='#0003';ink.fillRect(1,1,unit-2,unit-2);
 ink.strokeStyle='#82b7c248';ink.lineWidth=1;ink.strokeRect(.5,.5,unit-1,unit-1);
 ink.strokeStyle='#d7f7ff36';ink.lineWidth=1.5;line(ink,2,unit-3,2,2);line(ink,2,2,unit-2,2);
 const blocks=ctx.createPattern(block,'repeat');

 function backdrop(width,tall,top,scroll,time){
  if(viewHeight!==tall){
   viewHeight=tall;sky=ctx.createLinearGradient(0,0,0,tall);
   sky.addColorStop(0,'#0b1522');sky.addColorStop(.47,'#172b34');sky.addColorStop(1,'#071319');
  }
  ctx.fillStyle=sky;ctx.fillRect(0,0,width,tall);
  const spacing=270,shift=((scroll*.28)%spacing+spacing)%spacing;
  for(let x=-shift-spacing;x<width+spacing;x+=spacing){
   polygon(ctx,[[x+36,0],[x+146,0],[x+254,tall],[x+185,tall]]);
   ctx.fillStyle='#3f656e21';ctx.fill();
   ctx.strokeStyle='#61939722';ctx.lineWidth=1.3;ctx.stroke();
   ctx.strokeStyle='#8fddcb1c';line(ctx,x+139,0,x+247,tall);
   ctx.fillStyle='#71b7a34a';
   ctx.fillRect(x+113,top+77,18,2);ctx.fillRect(x+195,top+height-80,18,2);
  }
  ctx.strokeStyle='#8db4b00e';ctx.lineWidth=1;
  for(let y=top+66;y<top+height-40;y+=33)line(ctx,0,y,width,y);
  for(let i=0;i<24;i++){
   const y=top+61+i*59%(height-122),x=((i*137-scroll*.4-time*(i%3)*12)%width+width)%width;
   ctx.fillStyle=i%5?'#9ee9cf36':'#dfedd976';ctx.fillRect(x,y,i%4?2:3,i%4?2:3);
  }
 }

 function outerRails(left,width,top,tall){
  const start=Math.max(0,waveRunway-left);
  if(start>=width)return;
  ctx.fillStyle='#0b1721';
  ctx.fillRect(start,-top,width-start,ceiling+top);ctx.fillRect(start,floor,width-start,tall-top-floor);
  ctx.strokeStyle='#88b8a366';ctx.lineWidth=1.5;
  line(ctx,start,ceiling,width,ceiling);line(ctx,start,floor,width,floor);
  ctx.fillStyle='#6ea29863';
  for(let x=Math.ceil((left+start)/44)*44-left;x<width;x+=44){
   ctx.fillRect(x,ceiling-7,12,2);ctx.fillRect(x,floor+5,12,2);
  }
 }

 function ramp(obstacle,left,debug){
  const points=obstacle.points.map(([x,y])=>[x-left,y]);
  const edge=obstacle.kind==='floor'?breakwaterColor:'#a9c5ff';
  polygon(ctx,points);
  ctx.fillStyle=tiles;ctx.fill();
  ctx.save();ctx.clip();
  ctx.save();ctx.translate(-left%unit,obstacle.kind==='floor'?floor:ceiling);
  ctx.fillStyle=blocks;ctx.fillRect(obstacle.left-left+left%unit,-height,obstacle.right-obstacle.left,height*2);ctx.restore();
  polygon(ctx,points);ctx.strokeStyle=edge+'42';ctx.lineWidth=9;ctx.stroke();
  ctx.restore();
  ctx.strokeStyle=edge;ctx.lineWidth=2.5;ctx.stroke();
  if(debug){
   polygon(ctx,points);ctx.strokeStyle=hitboxInk;ctx.lineWidth=1.2;ctx.stroke();
   ctx.fillStyle=hitboxInk;
   for(const [x,y] of points)ctx.fillRect(x-1.7,y-1.7,3.4,3.4);
  }
 }

 function rotor(saw,left,time,reduced,debug){
  const x=saw.x-left,y=breakwaterSawY(saw,time),r=saw.radius;
  ctx.strokeStyle='#dac6a542';ctx.lineWidth=1.4;
  line(ctx,x,saw.y-saw.travel,x,saw.y+saw.travel);
  const glow=ctx.createRadialGradient(x,y,r*.5,x,y,r*1.65);
  glow.addColorStop(0,'#ffc37448');glow.addColorStop(1,'#ffc37400');
  disk(ctx,x,y,r*1.65);ctx.fillStyle=glow;ctx.fill();
  if(blade?.naturalWidth){
   ctx.save();ctx.translate(x,y);ctx.rotate(reduced?0:time*3.8+saw.x*.013);
   // The source is 191×192 and its outer tooth tips sit 96 pixels from the hub.
   const scale=r/96;
   ctx.drawImage(blade,-blade.naturalWidth*scale/2,-blade.naturalHeight*scale/2,blade.naturalWidth*scale,blade.naturalHeight*scale);
   ctx.restore();
  }
  if(debug){disk(ctx,x,y,r);ctx.strokeStyle=hitboxInk;ctx.lineWidth=1.2;ctx.stroke();}
 }

 function exit(width,left){
  const x=end-left;
  if(x<0||x>width+42)return;
  ctx.strokeStyle='#fff0ba65';ctx.lineWidth=1.5;ctx.setLineDash([5,8]);
  line(ctx,x,ceiling+15,x,floor-15);ctx.setLineDash([]);
  const y=(ceiling+floor)/2;
  polygon(ctx,[[x-18,y-85],[x+18,y-85],[x+33,y-66],[x+33,y+66],[x+18,y+85],[x-18,y+85],[x-33,y+66],[x-33,y-66]]);
  ctx.fillStyle='#ffdd7819';ctx.fill();ctx.strokeStyle=amber;ctx.lineWidth=3;ctx.stroke();
 }

 return (s,{phase,particles,reduced,width,height:tall,hitboxes=false,deathAge,clearAge})=>{
  const player=Math.min(playerLimit,width*.22),left=s.x-player,top=(tall-height)/2;
  backdrop(width,tall,top,left,reduced?0:s.time);
  ctx.save();ctx.translate(0,top);ctx.lineJoin='bevel';
  outerRails(left,width,top,tall);
  for(const hazard of hazards){
   if(hazard.left>left+width+30)break;
   if(hazard.right<left-30)continue;
   if(hazard.kind==='saw')rotor(hazard,left,s.time,reduced,hitboxes);
   else ramp(hazard,left,hitboxes);
  }
  exit(width,left);
  if(phase==='lost')drawArcadeDeath(ctx,{x:player,y:s.y,age:deathAge,skin,scale:.74,reduced});
  else{
   const cleared=phase==='won',portalY=(ceiling+floor)/2;
   const pose=cleared?arcadeExitPose(s,end,portalY,clearAge,reduced):s;
   if((pose.opacity??1)>0){
    ctx.save();ctx.globalAlpha=pose.opacity??1;
    drawWaveTrail(ctx,s.trace,{skin,scroll:left,tip:[pose.x,pose.y]});
    drawWave(ctx,{x:pose.x-left,y:pose.y,angle:pose.angle,skin});
    ctx.restore();
   }
   if(cleared)drawArcadeClear(ctx,end-left,portalY,clearAge,breakwaterColor,reduced);
  }
  if(hitboxes){
   ctx.strokeStyle=hitboxInk;
   ctx.lineWidth=1.2;
   const start=Math.max(0,waveRunway-left);
   if(start<width){line(ctx,start,ceiling,width,ceiling);line(ctx,start,floor,width,floor);}
   if(phase==='running'||phase==='paused'||phase==='ready'){disk(ctx,player,s.y,breakwaterRadius);ctx.stroke();}
  }
  for(const particle of particles){
   ctx.globalAlpha=particle.life/particle.max;ctx.fillStyle=particle.color;
   ctx.fillRect(particle.x-left,particle.y,particle.size,particle.size);
  }
  ctx.restore();
 };
}
