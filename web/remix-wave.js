const defaultColor='#65f6e1';
const accents=new Map();
const outerTail=[[-5,-10],[-21,-12],[-16,0],[-21,12],[-5,10],[1,0]];
const outerBody=[[23,0],[-12,17],[-17,16],[-10,0],[-17,-16],[-12,-17]];
const outerPoints=[...outerTail,...outerBody];
const miniScale=.62;
export const waveIconScale=.59;
export const waveBurstDuration=.32;

function accent(color){
 if(!accents.has(color)){
  const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  const light=rgb[0]*.21+rgb[1]*.72+rgb[2]*.07>198?24:255;
  const value=rgb.map(channel=>Math.round(channel*.58+light*.42).toString(16).padStart(2,'0'));
  accents.set(color,'#'+value.join(''));
 }
 return accents.get(color);
}

export function wavePalette(skin){
 const palette=skin?.palette;
 const primary=palette?.primary??skin?.color??defaultColor;
 return {primary,secondary:palette?.secondary??skin?.secondaryColor??accent(primary),glow:palette?.glowEnabled?palette.glow:null};
}

export const waveRise=(speed,held,mini=false)=>(held?-1:1)*speed*(mini?2:1);
export const waveAngle=(held,mini)=>Math.atan(waveRise(1,held,mini));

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
 const {primary,secondary,glow}=wavePalette(skin);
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

export function drawWaveTrail(ctx,points,{skin,mini=false,faded=false,scale=waveIconScale,scroll=0,tip}={}){
 if(points.length<2&&(!points.length||!tip))return;
 const {primary,secondary,glow}=wavePalette(skin);
 const width=scale*(mini?4.2:7.4);
 const start=points[0][0],length=(tip||points.at(-1))[0]-start;
 function ink(color){
  if(start<scroll||length<=0)return color;
  const fade=ctx.createLinearGradient(start,0,start+Math.min(52*scale,length*.62),0);
  fade.addColorStop(0,'transparent');fade.addColorStop(1,color);
  return fade;
 }
 ctx.save();if(scroll)ctx.translate(-scroll,0);
 ctx.globalAlpha*=faded?.42:1;
 ctx.lineCap='square';ctx.lineJoin='miter';ctx.miterLimit=3;
 ctx.beginPath();ctx.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
 if(tip)ctx.lineTo(...tip);
 if(glow){ctx.shadowColor=glow;ctx.shadowBlur=9*scale;}
 ctx.strokeStyle=ink(primary);ctx.lineWidth=width;ctx.stroke();
 ctx.shadowBlur=0;
 ctx.strokeStyle=ink(secondary);ctx.lineWidth=width*.45;ctx.stroke();
 ctx.restore();
}

export function drawWaveBurst(ctx,{x,y,age,mini=false,skin,scale=waveIconScale,reduced=false,duration=waveBurstDuration}){
 if(age<0||age>=duration)return;
 const progress=age/duration,alpha=1-progress,size=scale*(mini?miniScale:1);
 const {primary,secondary}=wavePalette(skin);
 ctx.save();
 ctx.translate(x,y);
 ctx.scale(size,size);
 ctx.globalAlpha*=alpha*alpha;
 ctx.lineWidth=3.8-2.4*progress;
 ctx.strokeStyle=primary;
 ctx.beginPath();
 ctx.arc(0,0,8+(reduced?9:37)*progress,0,Math.PI*2);
 ctx.stroke();
 if(!reduced){
  for(let i=0;i<8;i++){
   const angle=2.39996*i+.29,reach=(18+i%3*9)*progress+8;
   ctx.save();
   ctx.rotate(angle);
   ctx.translate(reach,0);
   const fragment=(5+i%4)*alpha;
   polygon(ctx,[[fragment,0],[-fragment*.6,fragment*.64],[-fragment*.6,-fragment*.64]],i%3?primary:secondary);
   ctx.restore();
  }
 }
 ctx.restore();
}
