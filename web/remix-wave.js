import {drawFlightTrail,flightPalette} from './arcade-effects.js';

const outerTail=[[-5,-10],[-21,-12],[-16,0],[-21,12],[-5,10],[1,0]];
const outerBody=[[23,0],[-12,17],[-17,16],[-10,0],[-17,-16],[-12,-17]];
const outerPoints=[...outerTail,...outerBody];
const miniScale=.62;
export const waveIconScale=.59;
export const waveRunwaySeconds=1.15;

export const waveRise=(speed,held,mini=false)=>(held?-1:1)*speed*(mini?2:1);
export const waveAngle=(held,mini)=>Math.atan(waveRise(1,held,mini));
export const coastsOnRunway=(course,state,held=state.held,x=state.x)=>
 x<course.waveRunway&&!state.waveSteered&&!held;

export function waveVerticalOffsets(held,mini){
 const angle=waveAngle(held,mini), sin=Math.sin(angle), cos=Math.cos(angle);
 const size=mini?miniScale:1;
 const ys=outerPoints.map(([x,y])=>(x*sin+y*cos)*size);
 return [Math.min(...ys),Math.max(...ys)];
}

export function keepWavePoint(points,x,y,screenX){
 const tip=points.at(-1),corner=points.at(-2);
 if(tip?.[0]===x&&tip[1]===y)return;
 const straight=corner&&tip[0]>corner[0]&&x>tip[0]&&
  Math.abs((tip[1]-corner[1])*(x-tip[0])-(y-tip[1])*(tip[0]-corner[0]))<.00001;
 if(straight){
  tip[0]=x;tip[1]=y;
 }else points.push([x,y]);
 // Keep the segment that crosses the left edge, including when it spans several frames.
 const offscreen=x-screenX-30;
 while(points.length>2&&points[1][0]<offscreen)points.shift();
}

function polygon(ctx,points,color){
 ctx.beginPath();ctx.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
 ctx.closePath();ctx.fillStyle=color;ctx.fill();
}

export function drawWave(ctx,{x,y,angle=0,mini=false,skin,scale=waveIconScale,sprite}){
 const {primary,secondary,glow}=flightPalette(skin);
 const size=scale*(mini?miniScale:1);
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
 if(glow){ctx.shadowColor=glow;ctx.shadowBlur=10*size;}
 if(sprite?.width){
  const width=46,height=width*sprite.height/sprite.width;
  ctx.drawImage(sprite,-width/2,-height/2,width,height);
 }else{
  polygon(ctx,outerTail,'#071120');
  polygon(ctx,[[-7,-7],[-17,-8],[-13,0],[-17,8],[-7,7],[-2,0]],secondary);
  polygon(ctx,outerBody,'#071120');
  polygon(ctx,[[18,0],[-11,13],[-6,0],[-11,-13]],primary);
 }
 ctx.restore();
}

export function drawWaveTrail(ctx,points,{skin,mini=false,scale=waveIconScale,scroll=0,tip}){
 const length=tip[0]-scroll;
 drawFlightTrail(ctx,points,{skin,scroll,tip,sharp:true,width:scale*(mini?4.2:7.4),
  length,fadeLength:Math.min(58*scale,length*.4)});
}
