// The decorative clock follows the castle layout. Time itself comes from the
// access response in menu.js, never from rendered frames or the device clock.
const el=id=>document.getElementById(id);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const tau=2*Math.PI;
const colors={ice:['#50faff','#78baff','#cafaff'],hour:['#ffad39','#ffde68','#ffeabb'],
 minute:['#ff493f','#ff7a28','#ffe98d'],final:['#ff1646','#ff4726','#fff9b2']};

function surface(canvas){
 const ctx=canvas.getContext('2d');
 function fit(){
  const dpr=Math.min(devicePixelRatio||1,1.65);
  canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 fit();
 return {ctx,fit};
}
function star(c,x,y,r){
 c.beginPath();
 for(let k=0;k<8;k++){
  const a=k*tau/8,s=k%2?r*.25:r;
  c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);
 }
 c.closePath();c.fill();
}
function hoop(c,r,w,alpha,dash=[]){
 c.lineWidth=w;c.globalAlpha=alpha;c.setLineDash(dash);
 c.beginPath();c.arc(0,0,r,0,tau);c.stroke();c.setLineDash([]);
}
function ring(c,x,y,r,t,phase,seconds){
 const [main,lite,hot]=colors[phase],urgent=phase!=='ice',fast=phase==='minute'||phase==='final';
 const speed=fast?.36:urgent?.18:.08;
 c.save();c.translate(x,y);
 const glow=c.createRadialGradient(0,0,r*.58,0,0,r*1.55);
 glow.addColorStop(0,main+'14');glow.addColorStop(.45,main+'39');glow.addColorStop(1,main+'00');
 c.fillStyle=glow;c.fillRect(-r*1.6,-r*1.6,r*3.2,r*3.2);
 c.rotate(t*speed);
 c.strokeStyle=main;
 hoop(c,r*.955,1,.6);
 hoop(c,r,Math.max(2,r*.018),.72,[r*.34,r*.018,r*.015,r*.018]);
 hoop(c,r*1.16,1,.35);
 c.rotate(t*-1.6*speed);
 for(let i=0;i<60;i++){
  c.rotate(tau/60);c.fillStyle=i%5?lite:hot;
  c.globalAlpha=i%5?.65:.96;
  c.fillRect(r*1.03,-1,i%5?r*.032:r*.075,i%5?1.5:3);
  if(i%5===0){
   c.save();c.translate(r*1.16,0);c.rotate(Math.PI/4);
   const w=r*.055;c.fillStyle='#0d1843';c.fillRect(-w,-w,w*2,w*2);
   c.lineWidth=1.5;c.strokeStyle=lite;c.strokeRect(-w,-w,w*2,w*2);
   c.fillStyle=hot;c.fillRect(-w*.52,-w*.52,w*1.04,w*1.04);c.restore();
  }
 }
 c.rotate(t*speed*2);c.strokeStyle=hot;
 for(let i=0;i<4;i++){
  c.rotate(tau/4);
  for(let j=0;j<9;j++){
   c.globalAlpha=.9-j*.095;c.lineWidth=3-j*.27;c.beginPath();
   c.arc(0,0,r*1.24,-.055*(j+1),-.055*j);c.stroke();
  }
  c.globalAlpha=1;c.fillStyle=hot;star(c,r*1.24,0,r*.061);
 }
 c.restore();
 if(fast){
  c.save();c.translate(x,y);c.lineCap='round';c.strokeStyle=lite;c.lineWidth=4;
  c.beginPath();c.arc(0,0,r*1.32,-Math.PI/2,-Math.PI/2+tau*seconds/60);c.stroke();c.restore();
 }
}

export function festival(){
 const {ctx:c,fit}=surface(el('festival'));
 const logo=document.querySelector('main h1 img');
 const stars=Array.from({length:96},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
 let phase,seconds,updated=0,id=0,prev=-1e4,rect;
 function paint(now){
  id=0;
  if(!phase||document.hidden)return;
  if(now-prev>=32||motion.matches){
   prev=now;
   const t=motion.matches?0:now/1000,w=innerWidth,h=innerHeight;
   if(!rect||now-updated>250){rect=logo.getBoundingClientRect();updated=now}
   const cx=rect.x+rect.width*.5,cy=rect.y+rect.height*.54,r=Math.min(w*.38,rect.width*.385);
   c.clearRect(0,0,w,h);
   if(r>0)ring(c,cx,cy,r,t,phase,seconds);
   const hot=phase==='minute'||phase==='final',scale=phase==='final'?2:1;
   const palette=colors[phase];
   for(const [x,y,z,d] of stars){
    const offset=(y+t*(hot?.14:.028)*(.3+z)*scale)%1;
    const px=x*w+Math.sin(t*.55+d*22)*20,py=(hot?1-offset:offset)*h;
    c.globalAlpha=.6+Math.sin(t*2+d*44)*.32;c.fillStyle=palette[Math.floor(z*3)];
    if(z>.78)star(c,px,py,3+z*4);
    else {
     c.save();c.translate(px,py);c.rotate(d*30+t);const size=1+z*5;
     c.fillRect(0,0,size,size);c.restore();
    }
   }
   c.globalAlpha=1;
   if(!motion.matches&&seconds&&seconds<=10){
    const p=(now-beatTime)/940;
    if(p<1){c.save();c.globalAlpha=(1-p)*.86;c.strokeStyle=palette[1];c.lineWidth=3;
     c.beginPath();c.arc(cx,cy,r*(1.16+p*1.5),0,tau);c.stroke();c.restore()}
   }
  }
  if(!motion.matches)id=requestAnimationFrame(paint);
 }
 let beatTime=0;
 function draw(){if(!id&&phase)id=requestAnimationFrame(paint)}
 addEventListener('resize',()=>{fit();rect=null;draw()});
 logo.addEventListener('load',()=>{rect=null;draw()});
 motion.addEventListener('change',draw);
 document.addEventListener('visibilitychange',draw);
 return (next,s)=>{
  if(!next){
   phase='';cancelAnimationFrame(id);id=0;c.clearRect(0,0,innerWidth,innerHeight);
   return;
  }
  if(seconds!==s&&s<=10){
   beatTime=performance.now();
   if(!motion.matches)el('seconds').animate([{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:460,easing:'ease-out'});
  }
  if(phase!==next)rect=null;
  if(phase!==next&&!motion.matches)el('launch').animate([
   {opacity:.6,transform:'scale(.85)'},{opacity:1,transform:'scale(1.05)',offset:.6},{transform:'scale(1)'}
  ],{duration:550,easing:'ease-out'});
  phase=next;seconds=s;draw();
 };
}

function fireworks(){
 const {ctx:c,fit}=surface(el('sparks'));
 const palette=['#fef59f','#fff','#5ffffe','#ff67c0','#baff34','#ffb528'];
 const sparks=[];
 let frame=0,previous=performance.now(),next=0;
 function paint(now){
  const w=innerWidth,h=innerHeight,dt=Math.min(.045,(now-previous)/1000);
  previous=now;
  c.clearRect(0,0,w,h);
  if(now>=next){
   next=now+260;
   const x=w*(.07+Math.random()*.86),y=h*(.09+Math.random()*.57),i=Math.floor(Math.random()*6);
   for(let k=0;k<72;k++){
    const a=tau*k/72,v=(.08+Math.random()*.3)*Math.min(w,h);
    sparks.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),life:.7+Math.random()*.64,color:palette[k%3?i:(i+1)%6]});
   }
  }
  c.globalCompositeOperation='lighter';
  for(let i=sparks.length-1;i>=0;i--){
   const p=sparks[i];
   p.life-=dt;
   if(p.life<=0){sparks.splice(i,1);continue}
   p.vy+=155*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
   c.globalAlpha=Math.min(1,p.life*1.5);c.fillStyle=c.strokeStyle=p.color;
   c.lineWidth=1.8;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.052,p.y-p.vy*.052);c.stroke();
   star(c,p.x,p.y,3.6*p.life);
  }
  frame=requestAnimationFrame(paint);
 }
 if(!motion.matches)frame=requestAnimationFrame(paint);
 addEventListener('resize',fit);
 return ()=>{cancelAnimationFrame(frame);removeEventListener('resize',fit)};
}

export function premiere(music,src,preview,done){
 const dialog=el('premiere'),film=el('trailer'),welcome=el('welcome'),skip=el('skip');
 for(const prior of document.querySelectorAll('dialog[open]'))prior.close();
 dialog.showModal();welcome.hidden=false;film.hidden=skip.hidden=true;
 const stop=fireworks();
 let timer,deadline;
 const mark=()=>{
  if(!preview)try{sessionStorage.setItem('gdk.launch.film','seen')}catch{}
 };
 const close=()=>{if(dialog.open)dialog.close()};
 function play(){
  clearTimeout(timer);
  if(!src){close();return}
  stop();music.suspend(true);welcome.hidden=true;skip.hidden=film.hidden=false;
  film.src=src;film.volume=music.level();film.muted=!film.volume;
  film.onplaying=mark;film.onended=film.onerror=close;
  deadline=setTimeout(close,20000);
  film.oncanplay=()=>clearTimeout(deadline);
  film.play().catch(e=>{if(e.name!=='NotAllowedError')close()});
 }
 el('dismiss').textContent=src?'Play trailer':preview?'Back to preview':'Enter GDK';
 el('dismiss').onclick=play;
 skip.onclick=()=>{mark();close()};
 dialog.oncancel=()=>{if(!film.hidden)mark()};
 dialog.onclose=()=>{
  clearTimeout(timer);clearTimeout(deadline);stop();film.onplaying=film.onerror=film.onended=null;
  film.pause();film.removeAttribute('src');film.load();
  done();music.suspend(false);
 };
 music.fanfare();
 timer=setTimeout(play,motion.matches?1800:src?3900:5400);
}
