import {arcadeCubePortrait} from './arcade-cube-art.js';

const tiers=[
 [0,'Easy','easy','#43dfff'],[10,'Normal','normal','#6df74b'],[20,'Hard','hard','#ffcb32'],
 [30,'Harder','harder','#ff793a'],[40,'Insane','insane','#ff6ae3'],[50,'Easy Demon','demon-easy','#bc88ff'],
 [58,'Medium Demon','demon-medium','#fc54b3'],[66,'Hard Demon','demon-hard','#ff3e5f'],
 [73,'Insane Demon','demon-insane','#fc834a'],[80,'Extreme Demon','demon-extreme','#ff314f']
];
const tier=ft=>tiers.findLast(t=>t[0]<=ft);
export function zone(ft){
 const [,name,image]=tier(ft);
 return '<span class="kr-zone"><img src="/assets/faces/'+image+'.webp" alt="">'+name+'</span>';
}
export const jumps=['gdkninja','gdkretro','gdkpad','gdkboing','gdkhigh','gdklegend'];
export const cue=ft=>!ft?'gdDeath':jumps[Math.floor(ft/20)];
export function jumpName(ft){
 return ft===100?'1 in Geodashillion':ft>=80?'Demon legend':ft>=60?'Secret hunter':ft>=40?'Rare rider':ft>=20?'Clever cube':ft?'Crowd favorite':'No jump';
}
const accents=['#fff760','#59ecff','#fc83eb','#9cfa62'];
function paintSprite(ctx,im,x,y,size){
 if(im.complete&&im.naturalWidth)ctx.drawImage(im,x-size/2,y-size/2,size,size);
}
export function drawCourse(canvas,r,you,animate){
 const ctx=canvas.getContext('2d'),start=performance.now();
 const jumping=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let step=0,stopped=false;
 const repaint=()=>{if(!step&&!stopped)step=requestAnimationFrame(paint)};
 function sprite(path){
  const img=new Image();img.onload=repaint;img.src=path;return img;
 }
 const faces=tiers.map(t=>sprite('/assets/faces/'+t[2]+'.webp')),block=sprite('/arcade-art/normal-block.webp');
 const last=r.history?.at(-1),end=['finished','duel'].includes(r.phase);
 const runners=r.players.map((p,i)=>({
  portrait:arcadeCubePortrait(p.cube,repaint),color:accents[i],self:p.id===you,
  distance:end?p.ft/(r.history.length||1):r.phase==='reveal'?last.scores.find(s=>s.id===p.id)?.distance||0:0
 }));
 function paint(now){
  step=0;
  if(stopped||!canvas.isConnected)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const pixel=Math.min(2,window.devicePixelRatio||1);
  if(canvas.width!==Math.round(w*pixel)||canvas.height!==Math.round(h*pixel)){
   canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
  }
  ctx.setTransform(pixel,0,0,pixel,0,0);ctx.clearRect(0,0,w,h);
  const floor=h-51,pad=Math.min(w*.06,38),pos=d=>pad+(w-2*pad)*d/100;
  // A still skyline, giving the particles and the player sprites a clear silhouette.
  for(let i=0;i<85;i++){
   const a=1+i%3;
   ctx.fillStyle=i%3?'#ffffff83':'#8ffaffb0';
   ctx.fillRect((i*137.49)%w,(i*i*17.2)%floor,a,a);
  }
  for(let i=0;i<Math.ceil(w/29);i++){
   const y=floor-11-43*(Math.sin(31.2*i)+1)*.43;
   ctx.fillStyle='#120a466b';ctx.fillRect(i*29,y,27,floor-y);
   ctx.fillStyle='#a9beff58';ctx.fillRect(i*29,y,27,2);
  }
  tiers.forEach(([a,,face,color],i)=>{
   const x=i?pos(a):0,b=tiers[i+1]?.[0],right=b?pos(b):w;
   ctx.fillStyle=color+'6d';ctx.fillRect(x,floor,right-x,51);
   ctx.fillStyle=color;ctx.fillRect(x,floor,right-x,4);
   const middle=(x+right)/2;
   paintSprite(ctx,faces[i],middle,floor+18,Math.min(25,right-x-1));
   ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold '+(w<440?10:12)+'px system-ui';
   ctx.fillText(a+(i===9?' +': ''),middle,h-5);
  });
  ctx.globalAlpha=.16;
  for(let x=0;x<w;x+=48)paintSprite(ctx,block,x+24,floor+27,48);
  ctx.globalAlpha=1;
  ctx.fillStyle='#fff';ctx.fillRect(0,floor-1,w,1.5);
  const size=Math.min(w<480?25:35,Math.floor((floor-7)/runners.length)-3);
  runners.forEach(({portrait,distance:d,self,color},i)=>{
   const t=jumping&&d?Math.max(0,Math.min(1,(now-start-i*88)/(410+9*d))):1;
   const horizontal=v=>pos(d*v),vertical=v=>floor-size/2-3-i*(size+3)-4*v*(1-v)*(floor-(size+3)*runners.length)*(.2+d/140);
   const x=horizontal(t),y=vertical(t);
   if(t<1){
    ctx.lineWidth=4;ctx.strokeStyle=color;ctx.beginPath();
    for(let j=0;j<=20;j++){const k=Math.max(0,t-.2+j*.01);ctx.lineTo(horizontal(k),vertical(k))}
    ctx.stroke();
    for(let j=0;j<13;j++){
     const k=Math.max(0,t-.01*j);
     ctx.fillStyle=j%2?'white':color;
     ctx.fillRect(horizontal(k)-4,vertical(k)+Math.sin(24*j+now*.007)*10,4,4);
    }
    repaint();
   }
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI*2*t*(d>60?2:1));
   ctx.shadowBlur=self?12:4;ctx.shadowColor=color;paintSprite(ctx,portrait,0,0,size);ctx.restore();
   ctx.fillStyle=color;ctx.textAlign=x>w*.71?'right':'left';ctx.font='bold 12px system-ui';
   const side=x>w*.71?-1:1;
   ctx.strokeStyle='#071234';ctx.lineWidth=3;
   const tag=(self?'You':'P'+(i+1))+(t===1&&d?' · '+(+d.toFixed(1))+' ft':'');
   ctx.strokeText(tag,x+side*(size/2+4),y+4);ctx.fillText(tag,x+side*(size/2+4),y+4);
  });
 }
 const observer=new ResizeObserver(repaint);observer.observe(canvas);repaint();
 return ()=>{stopped=true;observer.disconnect();cancelAnimationFrame(step)};
}
