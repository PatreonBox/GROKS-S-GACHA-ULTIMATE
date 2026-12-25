import {palette,levelPalette,films} from './arena-palettes.js';
import {lowDetail,ultraPerformance} from './render-quality.js';

const pi=Math.PI,tau=pi*2,clamp=n=>Math.min(1,Math.max(n,0));
const wave=new Set(['wave','ice','grief','circles','blood']);
const arc=new Set(['meteor','scythe','comet','lunar']);
const bounce=new Set(['robot','cube','bone']);
const spin=new Set(['saw','blood','scythe','gear','keys','honey']);
const dark=new Set(['abyss','grief','lunar','eye']);
const stampKey=(t,frames)=>frames[Math.floor(t*frames.length*2)%frames.length];
let atlas;
export const choreographySheet=()=>atlas?.naturalWidth?atlas:null;
export function prepareChoreography(){
 if(atlas||ultraPerformance())return;
 const image=new Image();
 image.decoding='async';
 image.onload=()=>{atlas=image};
 atlas=image;
 image.onerror=()=>{atlas=null};
 image.src='/interface-art/arena/arena-v131.webp';
}
export function castPalette(event){
 const id=Number(event.sourceCard??event.arenaScene)||0;
 const kind=levelPalette[id]??(Object.hasOwn(palette,event.art)?event.art:'pulse');
 const seed=Math.imul(id,2654435761)>>>0;
 const tint=channel(palette[kind].color,levelPalette[id]?0:seed%13-6);
 return {kind,...palette[kind],id,seed,...tint,finisher:!!event.ultimate,
  shieldOnly:id===109780665&&event.ultimate,copy:event.copied};
}

// Precompute the HSV channel and contact pulse once per shot. A small hue
// offset distinguishes shared casts while authored themes keep their hue.
function channel(hex,shift){
 const v=parseInt(hex.slice(1),16);
 const [r,g,b]=[v>>16,(v>>8)&255,v&255].map(c=>c/255);
 const hi=Math.max(r,g,b),d=hi-Math.min(r,g,b),sat=hi?d/hi:0;
 const hue=!d?0:hi===r?(g-b)/d:hi===g?(b-r)/d+2:(r-g)/d+4;
 const render=t=>{
  const h=(hue+6+shift/60+.11*t)%6,s=sat*(1-.62*t),value=hi+(1-hi)*t;
  const rgb=[5,3,1].map(i=>{
   const k=(i+h)%6;
   return Math.round(255*value*(1-s*Math.max(0,Math.min(k,4-k,1))));
  });
  return '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
 };
 return {color:render(0),flash:render(1)};
}
export function paintChoreography(ctx,stamp,item,u){
 if(!atlas?.naturalWidth||ultraPerformance()||!item.look?.id)return;
 const {a,b,at,angle,large,look}=item;
 const {kind:k,tiles,dust,seed,color,icon,finisher}=look;
 const low=lowDetail(),s=item.size*(large?.81:.86),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
 if(len<4)return;
 const pre=clamp(u/at),q=clamp((u-at)/(1-at)),fade=clamp(pre*4)*clamp((1-q)*2.4);
 const t=pre*pre*(3-2*pre),nx=-dy/len,ny=dx/len,dir=seed%2?1:-1;
 const pulse=clamp((pre-.76)/.2)*clamp((.55-q)/.43);
 const bright=look.flash;
 const fx=(frame,x,y,w,h=w,alpha=1,rot=0)=>{
  if(!Number.isInteger(frame)||w<=0||h<=0||alpha<=0)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha*=clamp(alpha);
  ctx.drawImage(atlas,frame%14*72+2,Math.floor(frame/14)*72+2,68,68,-w/2,-h/2,w,h);ctx.restore();
 };
 const ray=(x,y,X,Y,w,c,alpha)=>{
  ctx.save();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.globalAlpha*=alpha;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();ctx.restore();
 };
 const path=v=>{
  let along=v,side=0,vertical=0;
  if(wave.has(k)){
   const cycles=k==='circles'?5:k==='wave'?3:4;
   side=dir*Math.asin(Math.sin(v*cycles*tau))*2/pi*Math.min(s*.56,len/(4*cycles));
  }else if(bounce.has(k)){
   const j=Math.min(2,Math.floor(v*3)),f=v*3-j;
   vertical=-4*f*(1-f)*s*(j===2?.87:.33);
  }else if(arc.has(k))side=dir*Math.sin(pi*v)*s*(k==='meteor'?1.1:.67);
  else if(k==='orb'||k==='halo')side=Math.sin(v*tau)*s*.47;
  else if(k==='echo'||k==='storm')side=Math.sin(v*16*pi)*Math.sin(v*pi)*s*.29;
  else if(k==='drop'){along=clamp(v/.48);vertical=-s*1.5*(v<.48?v/.48:1-((v-.48)/.52)**2)}
  else if(k==='portal')side=Math.sign(.5-v)*Math.sin(pi*v)*s*.36;
  else if(k==='switch')side=Math.sin(Math.floor(v*6)*pi*.5)*Math.sin(pi*v)*s*.37;
  return [a.x+dx*along+nx*side,a.y+dy*along+ny*side+vertical];
 };
 const [x,y]=path(t);
 ctx.save();ctx.globalAlpha*=fade*(large?1:.78);ctx.lineJoin='bevel';
 if(k==='bullet'||k==='jaw'||k==='cube'||k==='circles'){
  const count=low?3:k==='jaw'?7:5;
  const gap=s*(k==='jaw'?.67-.46*t:k==='bullet'?.54-.33*clamp(pre*1.8):.39);
  for(let j=0;j<count;j++){
   const v=.22+j*.68/count;
   for(const sign of [-1,1]){
    if(k==='cube'&&sign<0)continue;
    const px=a.x+dx*v+nx*gap*sign,py=a.y+dy*v+ny*gap*sign;
    fx(palette.robot.tiles[0],px,py,s*.23,s*.28,.45+.35*(j/count<t),angle+(sign<0?pi:0));
   }
  }
  if(k==='bullet'){
   fx(tiles[0],b.x,b.y,s*.57,s*.74,.92,angle);
   fx(tiles[2],a.x+dx*.27,a.y+dy*.27,s*.42,s*.48,.82,angle);
  }
 }
 if(k==='portal'||k==='grief'){
  for(const v of [.43,.57]){
   const [px,py]=path(v);
   fx(tiles[v<.5?0:1],px,py,s*.27,s*1.03,.85,angle);
  }
 }
 if(k==='keys'&&large&&!low){
  for(let i=0;i<8;i++){
   const v=.22+(.54/3)*((i+Math.floor(pre*4))%4);
   const off=(i<4?-1:1)*s*.4*Math.cos(t*tau);
   fx(tiles[0],a.x+v*dx+nx*off,a.y+v*dy+ny*off,s*.23,s*.23,.9*(1-t),angle);
  }
 }
 if(!low&&pre<1){
  const parts=large?14:7;
  ctx.beginPath();
  for(let i=0;i<=parts;i++){
   const v=clamp(t-(1-i/parts)*.33),p=path(v);
   if(i&&!(k==='portal'&&Math.abs(.5-v)<.04))ctx.lineTo(...p);else ctx.moveTo(...p);
  }
  ctx.globalCompositeOperation='lighter';
  ctx.lineWidth=s*(k==='bullet'?.105:.068);ctx.strokeStyle=color;ctx.stroke();
  if(pulse>.01){
   ctx.save();ctx.globalAlpha*=pulse*.76;ctx.lineWidth*=1.8;ctx.strokeStyle=bright;ctx.stroke();ctx.restore();
  }
  ctx.lineWidth=Math.max(1,s*.022);ctx.strokeStyle='#fff';ctx.stroke();
  ctx.globalCompositeOperation='source-over';
 }
 if(k==='magma'&&finisher&&pre<1){
  const r=clamp(pre*1.45)*.99;
  ctx.fillStyle='#290d16';ctx.fillRect(a.x-s*.59,a.y-s*.72,s*1.18,s*.11);
  ctx.fillStyle=bright;ctx.fillRect(a.x-s*.57,a.y-s*.70,s*1.14*r,s*.07);
  if(r>=.99){ctx.font='900 '+Math.max(12,s*.24)+'px sans-serif';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText('99%',a.x,a.y-s*.77)}
 }
 if(k==='switch'||k==='gear'||k==='drop'||k==='chalk'||k==='bone'){
  for(let i=1;i<=5;i++){
   const [X,Y]=path(i/6);
   fx(k==='gear'?tiles[1]:k==='bone'?tiles[2]:tiles[0],X,Y+s*.26+q*q*s*(k==='drop'?2:0),s*.25,s*.15,t>i/6?.86:.25,angle);
  }
 }
 if(k==='orb'||k==='shield'||k==='halo'||k==='pulse'||k==='echo'||k==='bloop'){
  const rings=low?1:3;
  for(let j=0;j<rings;j++){
   const v=(pre*1.7+j/rings)%1,r=s*(.36+v*.69);
   fx(tiles[j%tiles.length],j?b.x:x,j?b.y:y,r,r,.56*(1-v),angle+v);
  }
 }
 if(dark.has(k)){
  ctx.save();ctx.lineWidth=Math.max(1.25,s*.022);ctx.globalAlpha*=fade*.82;
  for(let h=0;h<2;h++){
   ctx.strokeStyle=h?bright:color;
   const start=u*tau*dir+h*pi;
   ctx.beginPath();ctx.arc(b.x,b.y,s*(.19+.13*t)*(1-q),start,start+pi*.67);ctx.stroke();
  }
  ctx.restore();
 }
 if(k==='crystal'||k==='ice'||k==='prism'||k==='thorns'){
  for(let i=-2;i<=2;i++){
   const h=s*clamp((pre-.49)*2.7-Math.abs(i)*.14)*(1-q);
   const d=k==='ice'?-1:1;
   fx(tiles[0],b.x+i*s*.21,b.y+d*(s*.5-h*.35),s*.2,h,.75,i*.15+(d<0?pi:0));
  }
 }
 if(t<1&&!(k==='portal'&&Math.abs(t-.5)<.07)){
  const radius=s*(large?.54:.65),rotation=bounce.has(k)?(k==='cube'?t*1.5*pi:0):spin.has(k)?t*2*tau:angle;
  if(k==='meteor'||k==='magma')fx(stampKey(u,films.fireball_02),x,y,radius,radius,1,angle);
  else if(spin.has(k)&&k!=='keys')fx(tiles[0],x,y,radius,radius,1,rotation);
  else stamp(icon,x,y,radius,.94,rotation);
 }
 const recipients=large?[b,...(item.targets||[])]:[b];
 for(const [j,p] of recipients.entries()){
  const z=s*(j?.72:1);
  if(k==='magma'){
   const h=z*1.38*clamp((pre-.77)*4.8)*(1-q**2);
   const bottom=p.y+z*.56;
   fx(stampKey(u,films.lava_top_color),p.x,bottom,z*1.05,z*.24,.98);
   fx(stampKey(u,films.lava_top),p.x,bottom,z*1.05,z*.24,.8);
   if(h>1){
    const flame=ctx.createLinearGradient(p.x,bottom,p.x,bottom-h);
    flame.addColorStop(0,'#ffe360');flame.addColorStop(.46,'#ff4806c8');flame.addColorStop(1,'#ff2c0000');
    ctx.fillStyle=flame;ctx.fillRect(p.x-z*.39,bottom-h,z*.78,h);
    for(const n of [-1,0,1])fx(stampKey(u+n*.03+.03,films.fireball_02),p.x+n*z*.22,bottom-h*(n?.52:.72),z*.28,h*.72,.85,-pi/2);
   }
  }
  if(k==='wave'||k==='bloop')fx(stampKey(u,films.d_animWave_02),p.x,p.y+z*.48-z*q*.42,z*1.18,z*.37,.91);
  if(pre>=.96){
   if(j&&!look.shieldOnly)ray(b.x,b.y,p.x,p.y,z*.042,bright,(1-q)*.69);
   const ring=z*(.4+q*1.29);
   if(pulse>.01&&!low){
    ctx.save();ctx.strokeStyle=bright;ctx.lineWidth=Math.max(1,z*.033);ctx.globalAlpha*=pulse*.77;
    ctx.beginPath();ctx.arc(p.x,p.y,ring*.46,0,tau);ctx.stroke();ctx.restore();
   }
   fx(palette.pulse.tiles[1],p.x,p.y+(k==='robot'&&!j?z*.4:0),ring,k==='robot'&&!j?ring*.35:ring,.88*(1-q),u*pi);
   if(look.shieldOnly)for(const sign of [-1,1])fx(tiles[1],p.x+z*q*.52*sign,p.y,z*.51,z*.79,1-q,sign*q);
   if(k==='storm'||k==='prism')fx(tiles[0],p.x,p.y,z*.94,z*1.2,1-q,angle);
  }
 }
 if(!low){
  const count=large?12:5;
  for(let j=0;j<count;j++){
   const f=((seed+Math.imul(j,1597334677))>>>0)/4294967296;
   const theta=f*tau+u*(dark.has(k)?3:.35);
   const r=s*(q?.14+q*(.46+f):dark.has(k)?.65-.53*t:.19*(.65+f));
   const g=(k==='magma'||k==='halo'?-1:1)*s*q*q*.67;
   const p=recipients[j%recipients.length];
   const x0=q||dark.has(k)?p.x:x,y0=q||dark.has(k)?p.y:y;
   const sz=s*(.054+.115*f)*(1-.65*q);
   fx(dust[j%4],x0+Math.cos(theta)*r,y0+Math.sin(theta)*r+g,sz,sz,.88,theta+q*2);
  }
 }
 ctx.restore();
}
