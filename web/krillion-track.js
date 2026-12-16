import {gdText} from './gd-text.js';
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

// One local world-space camera. The screen spans 108 feet, even if a
// different lane is thousands of feet ahead. Players never share a zoom.
export function courseWindow(height,focusFt){
 const scale=height/108,anchor=height*.75;
 return {scale,y:ft=>anchor+(focusFt-ft)*scale};
}
export function focusLane(players,you){
 const mine=players.findIndex(p=>p.id===you);
 if(mine!==-1)return mine;
 let leader=0;
 players.forEach((p,i)=>{if(!p.out&&(players[leader].out||p.ft>players[leader].ft))leader=i});
 return leader;
}
const clamp=t=>Math.min(1,Math.max(0,t));
const charge=105;
export const flightTime=gain=>gain?charge+385+Math.sqrt(gain)*52:0;
export function jumpFrame({from,to,gain},ms){
 const duration=flightTime(gain);
 if(!gain||ms>=duration){
  const landing=gain?clamp((ms-duration)/270):1;
  const bounce=landing===1?0:Math.sin(landing*Math.PI*2)*(1-landing);
  return {feet:to,focus:to,angle:0,stretch:1-.22*bounce,landing,air:false};
 }
 if(ms<=charge)return {feet:from,focus:from,angle:0,stretch:1-.19*clamp(ms/charge),air:false};
 const t=(ms-charge)/(duration-charge),overshoot=4+gain*.065;
 // Solve the parabola with a fixed apex above the destination and
 // different launch/landing elevations. The camera ignores the overshoot.
 const speed=Math.sqrt(gain+overshoot)+Math.sqrt(overshoot);
 const feet=from+t*gain+speed*speed*t*(1-t);
 const turns=gain===100?3:gain>=60?2:1;
 return {feet,focus:from+gain*t*(2-t),angle:Math.PI*2*turns*t,
  stretch:1+.11*(1-clamp(t*4)),air:true};
}
export function lanePosition(camera,feet,focusFeet,h,size){
 const y=camera.y(feet),gap=Math.round(feet)-Math.round(focusFeet);
 const edge=y<0?'above':y-size>h?'below':null;
 return {y,edge,gap};
}

const skies=[
 // altitude, name, zenith, horizon, accent, rear layer, foreground
 [0,'Launch Pad','#052c94','#138def','#64f6ff',6,11],
 [75,'Cloud Nine','#2536a5','#00bced','#a3ffdd',7,4],
 [175,'Afterglow','#381282','#ef566b','#ffce74',6,5],
 [300,'Moonrise','#130d54','#5921c1','#aeabff',8,14],
 [500,'Starfall','#060b38','#164786','#50eaff',10,15],
 [800,'Vortex','#21074b','#a41595','#ff83ff',9,10],
 [1200,'Inferno','#220424','#d22627','#ffae2d',8,12],
 [1800,'Overdrive','#070931','#3d2fd1','#57fff8',10,8],
 [2500,'Zenith','#2d1453','#df7928','#ffdf5f',9,15]
];
export const skyline=ft=>skies.findLast(s=>ft>=s[0])||skies[0];
const ready=im=>im.complete&&im.naturalWidth>0;
function sprite(ctx,sheet,id,x,y,size,angle=0){
 if(!ready(sheet))return;
 ctx.save();ctx.translate(x,y);if(angle)ctx.rotate(angle);
 ctx.drawImage(sheet,id%4*192,Math.floor(id/4)*192,192,192,-size/2,-size/2,size,size);
 ctx.restore();
}
function backdrop(ctx,art,w,h,view,seconds){
 const sky=skyline(view),index=skies.indexOf(sky),next=skies[index+1];
 const blend=next?clamp((view-next[0]+24)/24):0;
 const unit=Math.min(w,h),rise=view*h/108;
 function layer(theme,alpha){
  const [, ,top,bottom,accent,rear,front]=theme;
  const gradient=ctx.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,top);gradient.addColorStop(.82,bottom);gradient.addColorStop(1,accent);
  ctx.globalAlpha=alpha;ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
  if(ready(art.tiles)){
   ctx.globalAlpha=alpha*.34;ctx.globalCompositeOperation='screen';
   const side=Math.max(w,h)*1.28;
   const y=-side+(rise*.12)%side;
   ctx.drawImage(art.tiles,0,y,side,side);ctx.drawImage(art.tiles,0,y+side-1,side,side);
   ctx.globalCompositeOperation='source-over';
  }
  // Two layers drift at different speeds. The world scrolls down as you climb.
  for(let i=0;i<7;i++){
   const d=unit*(.33+.15*(i%3)),x=(w*(.16+i*.381)+seconds*2)%(w+d)-d*.5;
   const y=(i*h*.428+rise*.24)%(h+d)-d*.5;
   ctx.globalAlpha=alpha*(rear===6||rear===7?.27:.12);
   sprite(ctx,art.sheet,rear,x,y,d,rear===6||rear===7?0:seconds*.13*(i%2?1:-1));
  }
  const celestial=front===14||front===15;
  if(celestial){
   const x=w*.79,y=h*.239+Math.sin(seconds*.85)*unit*.012;
   ctx.globalAlpha=alpha*.87;
   sprite(ctx,art.sheet,front,x,y,unit*.235,Math.sin(seconds*.7)*.105);
  }
  if(front===11||front===12){
   const width=unit*.22;
   ctx.globalAlpha=alpha*.24;
   for(let i=0;i*width<w+width;i++)
    sprite(ctx,art.sheet,front,width*(i+.5),h-width*.23-(i*19%5)*unit*.018,width+2);
  }else{
   for(let i=0;i<5;i++){
    const id=celestial?5:front,d=unit*(.26+.12*(i%3));
    const x=(w*(i*.317+.23)+seconds*6)%(w+d)-d*.5;
    const y=(h*(i*.61+.52)+rise*.46)%(h+d)-d*.5;
    ctx.globalAlpha=alpha*(id===4||id===5?.4:.19);
    sprite(ctx,art.sheet,id,x,y,d,id===8||id===10?seconds*.27:0);
   }
  }
 }
 layer(sky,1);if(blend)layer(next,blend);
 for(let i=0;i<Math.min(75,Math.ceil(w*h/2900)+10);i++){
  const x=(i*123.27+13)%w,y=(i*i*27.82+rise*.67+seconds*(5+i%7))%(h+20)-10;
  const strength=.55+.32*Math.sin(seconds*2+i*8.63);
  ctx.globalAlpha=strength;
  if(i%6===0)sprite(ctx,art.sheet,3,x,y,unit*(.024+.028*strength),seconds*.37);
  else{ctx.fillStyle=i%2?'white':sky[4];ctx.fillRect(x,y,2+i%2,2+i%2)}
 }
 ctx.globalAlpha=1;
}
function ruler(ctx,camera,focus,w,h,left){
 const interval=h<245?20:10;
 ctx.fillStyle='#0308389e';ctx.fillRect(0,0,left,h);
 ctx.font='800 '+(h<245?10:12)+'px system-ui';ctx.textAlign='right';
 for(let ft=Math.max(0,Math.floor((focus-27)/interval)*interval);ft<=focus+81;ft+=interval){
  const y=Math.round(camera.y(ft));
  if(y<10||y>h-7)continue;
  ctx.fillStyle=ft%100?'#d0ecff':'#ffdd6b';ctx.fillText(ft,left-10,y+4);
  ctx.fillRect(left-6,y-1,6,2);
  ctx.fillStyle=ft%100?'#c5efff2b':'#ffec8c85';ctx.fillRect(left,y,w-left,1);
 }
}
function ledge(ctx,art,x,y,width,color,alpha,pad){
 const side=width/3;
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#051253';ctx.fillRect(x-width/2,y,width,side);
 for(let i=-1;i<=1;i++)paintSprite(ctx,art.block,x+i*side,y+side/2,side+.6);
 const tint=ctx.createLinearGradient(0,y,0,y+side);
 tint.addColorStop(0,color+'91');tint.addColorStop(1,color+'22');
 ctx.fillStyle=tint;ctx.fillRect(x-width/2,y,width,side);
 ctx.lineWidth=1.5;ctx.strokeStyle=color;ctx.strokeRect(x-width/2,y,width,side);
 ctx.shadowBlur=9;ctx.shadowColor=color;ctx.fillStyle='white';ctx.fillRect(x-width/2,y-1,width,2);
 if(pad!==null)sprite(ctx,art.sheet,pad,x,y-width*.055,width*.68);
 ctx.restore();
}
function burst(ctx,x,y,color,radius,t){
 if(t>=1)return;
 ctx.save();ctx.globalAlpha=(1-t)*.9;ctx.strokeStyle=color;ctx.lineWidth=3*(1-t);
 ctx.beginPath();ctx.ellipse(x,y,radius*(.25+t),radius*(.1+t*.22),0,0,Math.PI*2);ctx.stroke();
 for(let j=0;j<15;j++){
  ctx.fillStyle=j%2?'white':color;
  const particle=(1-t)*(j%3+2);
  ctx.fillRect(x+Math.cos(4*j)*t*radius,y-Math.abs(Math.sin(4*j))*t*(1-t)*radius*2.3,particle,particle);
 }
 ctx.restore();
}
function badge(ctx,x,y,text,width,color,fontSize=12){
 ctx.save();
 ctx.font='900 '+fontSize+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const size=Math.min(width,Math.ceil(ctx.measureText(text).width)+14);
 ctx.fillStyle='#010934e3';ctx.strokeStyle=color;ctx.lineWidth=1.25;
 ctx.beginPath();ctx.roundRect(x-size/2,y-10,size,20,6);ctx.fill();ctx.stroke();
 ctx.fillStyle=color;ctx.fillText(text,x,y+.4,Math.max(1,size-7));ctx.restore();
}
function drawRunner(ctx,art,run,frame,camera,focus,x,lane,size,h,ms){
 const {from,to,self,color,gain,portrait,tag}=run;
 const {feet,angle,stretch,air,landing}=frame;
 const {y,edge,gap}=lanePosition(camera,feet,focus,h,size);
 const width=Math.min(lane-9,size*2.1);
 if(edge){
  const arrow=edge==='above'?'▲':'▼',cy=edge==='above'?14:h-14;
  const diff=(gap>0?'+':'')+gap;
  if(lane<94){
   badge(ctx,x,cy,arrow+' '+tag,lane-5,color,11);
   badge(ctx,x,cy+(edge==='above'?22:-22),diff+' ft',lane-5,color,11);
  }else badge(ctx,x,cy,arrow+' '+tag+' '+diff+' ft',lane-5,color);
  return;
 }
 const going=gain&&landing==null;
 if(going){
  ledge(ctx,art,x,camera.y(from),width,color,air?.77:1,gain>=80?1:gain>=45?2:0);
  if(air){
   const pop=clamp((ms-charge)/300);
   if(pop<1){
    ctx.save();ctx.globalAlpha=.72*(1-pop);
    sprite(ctx,art.sheet,13,x,camera.y(from)-size*.55,size*1.65,Math.PI);
    ctx.restore();
   }
   burst(ctx,x,camera.y(from),color,size,pop);
   const bottom=Math.min(h,camera.y(from)),top=y-size*.5;
   const tail=ctx.createLinearGradient(0,top,0,Math.max(top+1,bottom));
   tail.addColorStop(0,color+'d4');tail.addColorStop(1,color+'00');
   ctx.fillStyle=tail;ctx.fillRect(x-size*.24,top,size*.48,bottom-top);
   for(let j=5;j>=1;j--){
    const ghost=jumpFrame(run,ms-32*j);
    if(!ghost.air)continue;
    ctx.save();ctx.globalAlpha=(6-j)*.06;ctx.translate(x,camera.y(ghost.feet)-size*.5);
    ctx.rotate(ghost.angle);paintSprite(ctx,portrait,0,0,size*(1-j*.055));ctx.restore();
   }
  }
 }
 if(!going||gain>8)ledge(ctx,art,x,camera.y(to),width,color,going?.18+.6*clamp((ms-charge)/flightTime(gain)):1,null);
 if(landing<1)burst(ctx,x,y,color,size*1.14,landing);
 const cy=y-size*.5*stretch-2;
 ctx.save();ctx.translate(x,cy);ctx.rotate(angle);ctx.scale(1/stretch,stretch);
 ctx.shadowBlur=self?15:6;ctx.shadowColor=color;paintSprite(ctx,portrait,0,0,size);ctx.restore();
 const label=tag+' · '+Math.round(feet)+' ft';
 const labelY=y-size-17;
 badge(ctx,x,labelY<11?Math.max(12,y+width/3+14):labelY,label,lane-4,color,lane<94?11:13);
}
export function courseMarkup(r,you,animate){
  const lane=focusLane(r.players,you),run=climb(r)[lane],height=run.to;
  const completed=r.history?.length||0;
  const average=completed?height/completed:0;
  const reveal=r.phase==='reveal',watcher=!r.players.some(p=>p.id===you);
  const [,area,,,accent]=skyline(height),changed=skyline(run.from)[1]!==area;
  const landing=animate&&run.gain&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  return `<div class="kr-course${landing?' kr-jump':''}${changed?' kr-new-zone':''}" style="--sky:${accent};--flight:${flightTime(run.gain)}ms">
   <div class="kr-height" role="status">
    <span class="kr-altitude">${gdText(area)}</span>
    <strong>${watcher?'P'+(lane+1)+' · ':''}${gdText(height+' ft','gold')}</strong>
   </div>
   <canvas aria-label="Total height in feet. ${r.players.map((p,i)=>(p.id===you?'You':'P'+(i+1))+' '+p.ft).join(', ')}"></canvas>
   <div class="kr-average">${completed?zone(average)+' · '+Number(average.toFixed(1))+' ft average':'Every jump adds to your height'}
    ${reveal&&run.gain?'<b class="kr-gained">'+gdText('+'+run.gain+' ft','gold')+'</b>':''}
   </div>
  </div>`;
}

export function drawCourse(canvas,r,you,animate){
 const ctx=canvas.getContext('2d'),start=performance.now();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const focus=focusLane(r.players,you);
 let step=0,stopped=false,visible=true,lastPaint=-Infinity;
 const repaint=()=>{if(!step&&!stopped&&visible&&!document.hidden)step=requestAnimationFrame(paint)};
 function image(file){
  const im=new Image();im.decoding='async';im.onload=repaint;im.src='/arcade-art/'+file+'.webp';return im;
 }
 const art={sheet:image('krillion-atlas'),tiles:image('circuit-backdrop'),block:image('normal-block')};
 const runners=climb(r).map((run,i)=>{
  const self=r.players[i].id===you;
  return {...run,portrait:arcadeCubePortrait(r.players[i].cube,repaint),color:accents[i],self,tag:self?'You':'P'+(i+1)};
 });
 const finish=animate?Math.max(...runners.map(run=>flightTime(run.gain)))+280:0;
 function paint(now){
  step=0;
  if(stopped||!canvas.isConnected||!visible||document.hidden)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ms=animate&&!reduced.matches?Math.max(0,now-start):Infinity;
  // Full rate during the jump, 20 fps for drifting scenery, still when requested.
  if(!reduced.matches&&ms>finish&&now-lastPaint<48){repaint();return}
  lastPaint=now;
  const pixel=Math.min(2,window.devicePixelRatio||1);
  if(canvas.width!==Math.round(w*pixel)||canvas.height!==Math.round(h*pixel)){
   canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
  }
  ctx.setTransform(pixel,0,0,pixel,0,0);
  const frames=runners.map(run=>jumpFrame(run,ms)),local=frames[focus];
  const camera=courseWindow(h,local.focus),left=w<360?36:44;
  const lane=(w-left-4)/runners.length,size=Math.min(62,h*.163,lane*.54);
  backdrop(ctx,art,w,h,local.focus,reduced.matches?0:now/1000);
  ruler(ctx,camera,local.focus,w,h,left);
  runners.forEach((run,i)=>drawRunner(ctx,art,run,frames[i],camera,local.feet,left+lane*(i+.5),lane,size,h,ms));
  if(!reduced.matches)repaint();
 }
 const observer=new ResizeObserver(repaint);observer.observe(canvas);
 const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;repaint()});
 visibility.observe(canvas);
 document.addEventListener('visibilitychange',repaint);reduced.addEventListener('change',repaint);repaint();
 return ()=>{
  stopped=true;observer.disconnect();visibility.disconnect();cancelAnimationFrame(step);
  document.removeEventListener('visibilitychange',repaint);reduced.removeEventListener('change',repaint);
  for(const im of [...Object.values(art),...runners.map(run=>run.portrait)])im.onload=null;
 };
}
