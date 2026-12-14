const defaultColor='#65f6e1';
const accents=new Map();

function accent(color){
 if(!accents.has(color)){
  const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  const light=rgb[0]*.21+rgb[1]*.72+rgb[2]*.07>198?24:255;
  accents.set(color,'#'+rgb.map(channel=>Math.round(channel*.58+light*.42).toString(16).padStart(2,'0')).join(''));
 }
 return accents.get(color);
}

export function flightPalette(skin){
 const palette=skin?.palette;
 const primary=palette?.primary??skin?.color??defaultColor;
 return {primary,secondary:palette?.secondary??accent(primary),glow:palette?.glowEnabled?palette.glow:null};
}

// Apply the selected glow before drawing any component, including cockpit riders.
// Canvas shadow radii use device pixels, independent of the current transform.
export function applyIconGlow(ctx,skin){
 const {glow}=flightPalette(skin);
 if(!glow)return;
 const matrix=ctx.getTransform?.();
 const scale=matrix?Math.hypot(matrix.a,matrix.b):1;
 ctx.shadowColor=glow;
 ctx.shadowBlur=Math.min(22,Math.max(5,scale*5));
}

export function drawFlightTrail(ctx,points,{skin,scroll,length,width,tip,fadeLength=length,sharp=false,opacity=1}){
 if(!points.length||tip[0]<=points[0][0])return;
 const [headX]=tip,tailX=Math.max(points[0][0],headX-length);
 let i=points.length-1;
 while(i>0&&points[i][0]>tailX)i--;
 const [ax,ay]=points[i],next=points[i+1]??tip;
 const tailY=ay+(next[1]-ay)*(tailX-ax)/(next[0]-ax||1);
 const {primary,secondary,glow}=flightPalette(skin);
 const ink=color=>{
  const fade=ctx.createLinearGradient(tailX,0,Math.min(headX,tailX+fadeLength),0);
  fade.addColorStop(0,color+'00');fade.addColorStop(.42,color+'56');fade.addColorStop(1,color);
  return fade;
 };
 ctx.save();ctx.translate(-scroll,0);ctx.globalAlpha*=opacity;
 ctx.lineCap=sharp?'butt':'round';ctx.lineJoin=sharp?'miter':'round';ctx.miterLimit=3;
 ctx.beginPath();ctx.moveTo(tailX,tailY);
 for(let j=i+1;j<points.length;j++)ctx.lineTo(...points[j]);
 const last=points.at(-1);
 if(last[0]!==tip[0]||last[1]!==tip[1])ctx.lineTo(...tip);
 if(glow){ctx.shadowColor=glow;ctx.shadowBlur=width*2.3;}
 ctx.strokeStyle=ink(primary);ctx.lineWidth=width;ctx.stroke();
 ctx.shadowBlur=0;
 ctx.strokeStyle=ink(secondary);ctx.lineWidth=width*.46;ctx.stroke();
 ctx.restore();
}

export const arcadeDeathDuration=.48;
export const arcadeClearDuration=1.04;
const fraction=n=>Math.max(0,Math.min(1,n));
const smooth=n=>n*n*(3-2*n);

export function arcadeExitPose(state,portalX,portalY,age,reduced){
 const entry=smooth(fraction(age/.24));
 const flight=fraction((age-.24)/(arcadeClearDuration-.24));
 const center=Math.max(state.x,portalX)+8;
 const opacity=reduced?0:1-smooth(fraction((flight-.45)/.55));
 return {...state,
  x:state.x+(center-state.x)*entry+172*flight**1.35,
  y:state.y+(portalY-state.y)*entry-26*flight,
  angle:state.angle*(1-entry)-.16*flight,opacity};
}

export function drawArcadeClear(ctx,x,y,age,color,reduced){
 const time=age-(reduced?0:.18);
 if(time<0||time>.71)return;
 const progress=time/.71,reach=1-(1-progress)**2;
 ctx.save();
 for(let i=0;i<3;i++){
  const radius=14+reach*(reduced?9:60)+i*10;
  ctx.beginPath();ctx.ellipse(x,y,radius*.74,radius,0,0,Math.PI*2);
  ctx.globalAlpha=(1-progress)**2*(i===0?.88:.42);
  ctx.strokeStyle=i===1?color:'#fff5da';ctx.lineWidth=i===0?3.8:1.5;ctx.stroke();
 }
 ctx.restore();
}

const motes=Array.from({length:30},(_,i)=>{
 const angle=i*2.39996,reach=28+i*29%63;
 return {x:Math.cos(angle)*reach,y:Math.sin(angle)*reach,radius:1.4+i*13%14*.25,accent:i%5===0};
});

export function drawArcadeDeath(ctx,{x,y,age,skin,scale=1,reduced=false}){
 if(age<0||age>=arcadeDeathDuration)return;
 const progress=age/arcadeDeathDuration,reach=1-(1-progress)**2,fade=1-progress;
 const {primary,secondary}=flightPalette(skin),opacity=ctx.globalAlpha;
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 ctx.globalAlpha=opacity*fade**2;
 ctx.fillStyle=primary;
 const flash=(reduced?7:12)*fade;ctx.fillRect(-flash,-flash,2*flash,2*flash);
 if(!reduced){
  ctx.globalAlpha=opacity*fade**.68;
  for(const [i,mote] of motes.entries()){
   const size=mote.radius*(1+fade),px=mote.x*reach,py=mote.y*reach+12*progress**2;
   ctx.fillStyle=mote.accent?secondary:i%3===0?'#fff':primary;
   ctx.fillRect(Math.round(px-size/2),Math.round(py-size/2),size,size);
  }
 }
 ctx.restore();
}
