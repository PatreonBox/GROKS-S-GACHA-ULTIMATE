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
// The track and the scoreboard both use the server's cumulative height.
// Only a new reveal animates. Returning to the room shows the settled ledges.
export function climb(r){
 const latest=r.phase==='reveal'?r.history.at(-1).scores:[];
 return r.players.map(p=>{
  const gain=latest.find(s=>s.id===p.id)?.distance||0;
  return {from:p.ft-gain,to:p.ft,gain};
 });
}
function windowFor(heights){
 const low=Math.max(0,Math.min(...heights)-300);
 return {low,high:Math.max(low+145,Math.max(...heights)+35)};
}
export function drawCourse(canvas,r,you,animate){
 const ctx=canvas.getContext('2d'),start=performance.now();
 const jumping=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let step=0,stopped=false;
 const repaint=()=>{if(!step&&!stopped)step=requestAnimationFrame(paint)};
 const block=new Image();block.onload=repaint;block.src='/arcade-art/normal-block.webp';
 const runners=climb(r).map((run,i)=>({
  ...run,portrait:arcadeCubePortrait(r.players[i].cube,repaint),color:accents[i],self:r.players[i].id===you
 }));
 const begin=windowFor(runners.map(p=>p.from)),end=windowFor(runners.map(p=>p.to));
 const duration=500+Math.max(...runners.map(p=>p.gain))*6;
 function paint(now){
  step=0;
  if(stopped||!canvas.isConnected)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const pixel=Math.min(1.5,window.devicePixelRatio||1);
  if(canvas.width!==Math.round(w*pixel)||canvas.height!==Math.round(h*pixel)){
   canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
  }
  ctx.setTransform(pixel,0,0,pixel,0,0);ctx.clearRect(0,0,w,h);
  const elapsed=jumping?(now-start)/duration:2,t=Math.max(0,Math.min(1,elapsed));
  const progress=1-(1-t)**3;
  const mix=(a,b)=>a+(b-a)*progress;
  const low=mix(begin.low,end.low),high=mix(begin.high,end.high);
  const lane=(w-44)/runners.length,size=Math.min(w<355?32:50,h*.152,lane*.6);
  const bottom=h-21,top=size+34,range=high-low,scale=(bottom-top)/range;
  const y=ft=>bottom-(ft-low)*scale;
  const interval=[10,20,25,50,100,200,250,500,1000].find(n=>scale*n>=36)||1000;
  // Distant stars and floating blocks move more slowly than the platforms.
  const altitude=Math.max(...runners.map(p=>mix(p.from,p.to)));
  const space=Math.min(1,altitude/450);
  ctx.save();ctx.globalAlpha=space;
  const sky=ctx.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#01061b');sky.addColorStop(.65,'#11205a');sky.addColorStop(1,'#2f327b');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  if(altitude>165){
   const px=w*.75,py=h*.76-Math.min(.6,(altitude-165)/750)*h,rad=Math.min(w,h)*.115;
   const plan=ctx.createRadialGradient(px-rad*.37,py-rad*.46,1,px,py,rad);
   plan.addColorStop(0,'#f1c5ff');plan.addColorStop(.62,'#995ed5');plan.addColorStop(1,'#311b66');
   ctx.fillStyle=plan;ctx.beginPath();ctx.arc(px,py,rad,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#f5c1ff';ctx.lineWidth=3;
   ctx.beginPath();ctx.ellipse(px,py,rad*1.64,rad*.25,-.36,-.4,Math.PI+.4);ctx.stroke();
  }
  ctx.restore();
  for(let i=0;i<46+space*130;i++){
   const x=(i*173.74)%w,v=(i*i*17.21+low*.27)%h,a=i%4?2:3;
   ctx.fillStyle=i%3?'#ffffff8f':'#9afaffbe';ctx.fillRect(x,v,a,a);
   if(i%11===0){ctx.fillRect(x-3,v+1,8,1);ctx.fillRect(x+1,v-3,1,8)}
  }
  ctx.globalAlpha=.14*(1-space);
  for(let i=0;i<11;i++)paintSprite(ctx,block,(i*141.3)%w,(i*77.4+low*.53)%(h+58)-29,22+i%3*14);
  ctx.globalAlpha=1;
  ctx.fillStyle='#070c3675';ctx.fillRect(0,0,40,h);
  ctx.font='bold 11px system-ui';ctx.textAlign='right';
  for(let ft=Math.ceil(low/interval)*interval;ft<=high;ft+=interval){
   const v=Math.round(y(ft));
   ctx.fillStyle='#c1f8ff';ctx.fillText(ft,30,v+4);ctx.fillRect(34,v-1,6,2);
   ctx.fillStyle='#b5efff40';ctx.fillRect(40,v,w-40,1);
  }
  ctx.fillStyle='#adfbff';ctx.fillText('FT',28,16);
  function ledge(x,v,width,color,alpha){
   ctx.save();ctx.globalAlpha=alpha;
   ctx.fillStyle='#111653';ctx.fillRect(x-width/2,v,width,18);
   for(let i=-1;i<2;i++)paintSprite(ctx,block,x+i*width/3,v+width/6,width/3);
   ctx.fillStyle=color+'86';ctx.fillRect(x-width/2,v,width,width/3);
   ctx.shadowBlur=12;ctx.shadowColor=color;ctx.fillStyle=color;ctx.fillRect(x-width/2-1,v,width+2,4);
   ctx.fillStyle='white';ctx.fillRect(x-width/2,v,width,1.6);ctx.restore();
  }
  runners.forEach(({portrait,from,to,self,color,gain},i)=>{
   const x=42+lane*(i+.5),height=mix(from,to),v=y(height),width=Math.min(lane-5,size*2);
   const flying=gain>0&&t<1;
   const arc=flying?4*t*(1-t)*Math.min(27,h*.07):0;
   const cy=v-size/2-2-arc;
   if(flying){
    ledge(x,y(from),width,color,1-progress);
    const tail=ctx.createLinearGradient(x,cy,x,Math.max(cy+1,y(from)));
    tail.addColorStop(0,color+'cb');tail.addColorStop(1,color+'00');
    ctx.fillStyle=tail;ctx.fillRect(x-size*.29,cy,size*.58,y(from)-cy);
    for(let j=0;j<18;j++){
     ctx.fillStyle=j%2?'white':color;
     ctx.fillRect(x+Math.sin(17*j)*size*.55,cy+(j/19)*(y(from)-cy),3,3);
    }
   }else if(gain&&elapsed<1.32){
    const k=(elapsed-1)/.32;
    ctx.fillStyle=color;
    for(let j=0;j<18;j++)ctx.fillRect(x+Math.cos(4*j)*k*width*.68,v-Math.abs(Math.sin(4*j))*k*(1-k)*98,5*(1-k),5*(1-k));
   }
   ledge(x,y(to),width,color,flying ? .12+progress*.8 : 1);
   ctx.save();ctx.translate(x,cy);if(flying)ctx.rotate(Math.PI*2*t*(gain>60?2:1));
   ctx.shadowBlur=self?16:6;ctx.shadowColor=color;paintSprite(ctx,portrait,0,0,size);ctx.restore();
   const label=(self?'You':'P'+(i+1))+' · '+Math.round(height)+' ft';
   ctx.textAlign='center';ctx.font='900 '+(lane<95?11:14)+'px system-ui';
   ctx.strokeStyle='#0b093c';ctx.lineWidth=4;ctx.lineJoin='round';ctx.fillStyle=color;
   ctx.strokeText(label,x,cy-size/2-10,lane-3);ctx.fillText(label,x,cy-size/2-10,lane-3);
  });
  if(elapsed<1.32)repaint();
 }
 const observer=new ResizeObserver(repaint);observer.observe(canvas);repaint();
 return ()=>{stopped=true;observer.disconnect();cancelAnimationFrame(step)};
}
