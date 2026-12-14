// Timing in seconds, measured against opening-victory.mp3. Each row sets an
// impact, its horizontal and vertical position, radius and palette index.
const cues=[
 [.055,.50,.37,.33,0],
 [.405,.12,.40,.15,1],[.534,.88,.40,.15,2],[.654,.23,.22,.17,2],[.783,.77,.22,.17,1],
 [1.536,.17,.30,.25,0],[1.536,.83,.30,.25,0],
 [1.910,.06,.50,.13,3],[2.035,.94,.48,.15,4],[2.160,.27,.14,.15,4],[2.285,.73,.14,.15,3],
 [3.033,.18,.27,.255,1],[3.033,.86,.41,.178,2],[3.412,.85,.18,.17,0],
 [3.781,.82,.26,.255,2],[3.781,.14,.46,.18,1],[4.161,.12,.17,.17,0],
 [4.530,.26,.30,.25,4],[4.530,.74,.30,.25,3],[4.784,.50,.32,.33,0],
 [5.155,.09,.42,.14,1],[5.155,.91,.42,.14,2],
 [5.532,.29,.14,.155,1],[5.657,.71,.14,.155,2],
 [5.787,.15,.29,.245,0],[5.787,.85,.29,.245,0],[5.787,.50,.34,.42,0]
];
const tau=Math.PI*2;
const palette=[['#fff6a4','#ffac32'],['#a5ffff','#2aafff'],['#ffbde4','#f546aa'],['#dfc7ff','#915aff'],['#c5ff8c','#16efc5']];
const el=id=>document.getElementById(id);
const clamp=x=>Math.min(1,Math.max(0,x));
const rnd=i=>{const v=Math.sin(i*124.514+32)*35673;return v-Math.floor(v)};

// Absolute positions, rather than incremental frame velocities, keep the show
// in step after dropped frames, resizing or an inactive tab.
export function impact(time){
 let hit=0;
 for(const [at,,,size] of cues){
  const dt=time-at;
  if(dt>=0&&dt<.42)hit=Math.max(hit,Math.min(1,size*3.85)*Math.exp(-dt*9.5));
 }
 return hit;
}
function glow(c,x,y,r,color,alpha){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color+'00');
 c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function spark(c,x,y,r){
 c.beginPath();c.moveTo(x-r,y);
 c.lineTo(x-r*.18,y-r*.18);c.lineTo(x,y-r*1.35);
 c.lineTo(x+r*.18,y-r*.18);c.lineTo(x+r,y);
 c.lineTo(x+r*.18,y+r*.18);c.lineTo(x,y+r*1.35);
 c.lineTo(x-r*.18,y+r*.18);c.closePath();c.fill();
}
function burst(c,cue,id,t,w,h,s){
 const [at,px,py,radius,color]=cue,age=t-at;
 if(age<-.62||age>2.62)return;
 const tall=w<h*.94;
 const x=px*w,y=py*h*(tall?.81:1),r=radius*s;
 const [hot,base]=palette[color];
 if(age<0){
  const progress=1+age/.62;
  c.lineWidth=2;c.strokeStyle=hot;
  for(let j=0;j<11;j++){
   const a=clamp(progress-j*.021),b=clamp(progress-(j+1)*.021);
   c.globalAlpha=(1-j/11)*.72;c.beginPath();
   c.moveTo(x+(.5-px)*w*.38*(1-a),y+(h*.94-y)*(1-a)**1.5);
   c.lineTo(x+(.5-px)*w*.38*(1-b),y+(h*.94-y)*(1-b)**1.5);c.stroke();
  }
  return;
 }
 const fade=clamp(1-age/2.6),spread=1-Math.exp(-age*2.75);
 glow(c,x,y,r*(.6+spread),base,fade*fade*.58);
 glow(c,x,y,.29*r,hot,.9*Math.exp(-age*6));
 const count=radius>.22?96:54;
 const drag=1-Math.exp(-Math.max(0,age-.088)*2.75);
 for(let i=0;i<count;i++){
  const z=rnd(i+id*300),a=tau*(i/count+z*.006)+id;
  const life=1.32+z*1.13;
  if(age>life)continue;
  const size=r*(i%3===0?.48+z*.25:.82+z*.19),dx=Math.cos(a)*size,dy=Math.sin(a)*size;
  const fall=s*(.048+.026*z),u=x+dx*spread,v=y+dy*spread+age*age*fall;
  const opacity=clamp((life-age)*1.45)*(.72+.28*Math.cos(29*age+i));
  c.globalAlpha=opacity;c.strokeStyle=i%3?base:hot;c.lineWidth=Math.max(.88,s*.0026)*fade;
  c.beginPath();c.moveTo(x+dx*drag,y+dy*drag+Math.max(0,age-.088)**2*fall);
  c.lineTo(u,v);c.stroke();
  c.fillStyle=i%2?hot:'#ffffff';
  if(i%9===0)spark(c,u,v,Math.max(1.8,s*.006)*opacity);
  else c.fillRect(u-1,v-1,2,2);
 }
}

function skyline(c,w,h,s){
 // Snow ridges and the illuminated ramparts of the kingdom.
 for(let layer=0;layer<2;layer++){
  const count=Math.ceil(w/s*8),base=h-s*(layer?.023:.065);
  c.beginPath();c.moveTo(-1,h);
  for(let i=0;i<=count;i++){
   const x=i/count*w,edge=Math.abs(i/count-.5)*2;
   c.lineTo(x,base-s*(.035+(.09+rnd(i+layer*21)*.13)*edge*edge));
  }
  c.lineTo(w+1,h);c.closePath();
  c.fillStyle=layer?'#0b1348':'#31267e';c.fill();
  c.strokeStyle=layer?'#477cde':'#b798ff';c.lineWidth=2;c.stroke();
 }
 for(const side of [0,1]){
  c.save();c.translate(side?w:0,h);if(side)c.scale(-1,1);
  for(let i=0;i<3;i++){
   const x=(i*.105+.032)*s,top=-[.298,.205,.128][i]*s,b=s*(.066-i*.007);
   c.fillStyle='#060e35';c.fillRect(x-b*.5,top,b,-top);
   c.fillRect(x-b*.65,top,b*1.3,b*.22);
   c.beginPath();c.moveTo(x-b*.72,top);c.lineTo(x,top-b);c.lineTo(x+b*.72,top);c.fill();
   c.strokeStyle='#68cbff';c.lineWidth=2;c.stroke();
   c.fillStyle='#ffca4c';c.fillRect(x-1,top-b*1.48,2,b*.55);
   c.fillStyle=i%2?'#23efee':'#fd558d';c.beginPath();c.moveTo(x,top-b*1.46);
   c.lineTo(x+b*.56,top-b*1.33);c.lineTo(x,top-b*1.2);c.fill();
   for(let j=0;j<3;j++){
    c.fillStyle='#ffdd80';c.fillRect(x-b*.24+j*b*.19,top+b*.38,b*.098,b*.19);
   }
  }
  c.restore();
 }
 c.fillStyle='#060e35';c.fillRect(0,h-.045*s,w,.045*s);
 for(let x=0;x<w;x+=s*.037)c.fillRect(x,h-.06*s,.022*s,.022*s);
 c.fillStyle='#28dce6';c.fillRect(0,h-4,w,4);
}

function display(motion,clock){
 const canvas=el('sparks'),c=canvas.getContext('2d'),emblem=el('gateEmblem'),ribbon=el('gateRibbon');
 const backdrop=document.createElement('canvas');
 let w,h,s,raf,prev=-100,ratio;
 function resize(){
  w=innerWidth;h=innerHeight;s=Math.min(w,h);
  ratio=Math.min(devicePixelRatio||1,1.5,2000/Math.max(w,h));
  for(const layer of [canvas,backdrop]){
   layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio);
   layer.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
  }
  const sky=backdrop.getContext('2d');
  for(let i=1;i<220;i++){
   sky.fillStyle=i%3?'#ffffff':'#56e9ff';sky.globalAlpha=.24+.64*rnd(i*3);
   spark(sky,w*rnd(i),h*rnd(i+777),i%13===0?3.7:1.3);
  }
  sky.globalAlpha=1;skyline(sky,w,h,s);
  prev=-100;request();
 }
 function request(){if(!raf)raf=requestAnimationFrame(render)}
 function render(now){
  raf=0;
  if(!motion.matches)request();
  if(now-prev<22)return;
  prev=now;
  const t=motion.matches?6.36:clock(),beat=motion.matches?0:impact(t);
  const enter=clamp(t/.51),lift=(1-enter)**3;
  emblem.style.transform=`translateY(${lift*10}vh) scale(${1-lift*.57+beat*.085})`;
  ribbon.style.transform=`scale(${1-.28*(1-clamp((t-.4)/.34))**2+.03*beat})`;
  ribbon.style.opacity=clamp((t-.4)/.24);
  c.clearRect(0,0,w,h);
  c.save();c.globalCompositeOperation='lighter';
  const cx=w/2,cy=h*(w<h?.43:.4);
  glow(c,cx,cy,s*(.45+beat*.08),'#36edff',.31+beat*.21);
  for(let i=0;i<16;i++){
   const a=i*tau/16+t*.116,len=s*(.43+.1*(i%2)+beat*.037);
   c.globalAlpha=.077;c.fillStyle='#9dfcff';c.beginPath();c.moveTo(cx,cy);
   c.lineTo(cx+len*Math.cos(a),cy+len*Math.sin(a));
   c.lineTo(cx+len*Math.cos(a+.14),cy+len*Math.sin(a+.14));c.fill();
  }
  for(let i=0;i<cues.length;i++)burst(c,cues[i],i,t,w,h,s);
  c.restore();
  c.drawImage(backdrop,0,0,w,h);
  for(let i=0;i<135;i++){
   const age=t-(i%2?1.54:4.54)-rnd(155+i)*1.29;
   if(age<0||age>6.3)continue;
   const f=rnd(i+1337),x=w*(.5+(i%4<2?1:-1)*(.17+.35*f))+Math.sin(i+t*2)*.053*s;
   const y=h*(age*(.135+.08*rnd(i*3))-.025);
   c.save();c.translate(x,y);c.rotate(i+age*3.5);
   c.fillStyle=palette[i%5][i%2];c.globalAlpha=clamp(6.3-age);
   c.fillRect(-s*.005,-s*.003,s*.013,s*.006*Math.cos(t*5+i));c.restore();
  }
 }
 addEventListener('resize',resize);motion.addEventListener('change',resize);resize();
 return ()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);motion.removeEventListener('change',resize)};
}

export function celebrate(level,motion,finish){
 const audio=el('victory'),unlock=el('cheerSound');
 let stopped=false,playing=false,started=performance.now(),timer,guard;
 // Use a silent timeline for muted players or if playback isn't permitted.
 const clock=()=>playing?audio.currentTime:(performance.now()-started)/1000;
 const stopDrawing=display(motion,clock);
 function run(){
  if(stopped)return;
  started=performance.now();clearTimeout(timer);clearTimeout(guard);
  unlock.hidden=true;playing=false;
  timer=setTimeout(finish,9352);
  if(!level)return;
  audio.currentTime=0;audio.volume=level;
  audio.onplaying=()=>{
   if(stopped)return;
   clearTimeout(timer);playing=true;unlock.hidden=true;
   clearTimeout(guard);guard=setTimeout(finish,Math.max(0,9.352-audio.currentTime)*1000+2500);
  };
  audio.onended=finish;
  audio.play().catch(error=>{
   if(!stopped&&error.name==='NotAllowedError')unlock.hidden=false;
  });
 }
 unlock.onclick=run;
 run();
 return ()=>{
  if(stopped)return;
  stopped=true;clearTimeout(timer);clearTimeout(guard);stopDrawing();
  audio.onended=audio.onplaying=unlock.onclick=null;unlock.hidden=true;
  audio.pause();audio.currentTime=0;
 };
}
