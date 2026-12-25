// One pass per cast. The travel axis is local +X, so the same moves work for
// either team and on portrait boards. All paths terminate on the damage tick.
import {choreographySheet} from './arena-choreography.js';
import {lowDetail,ultraPerformance} from './render-quality.js';

const pi=Math.PI,tau=pi*2;
const cap=x=>Math.max(0,Math.min(1,x));
const ease=x=>x*x*(3-2*x);
const tri=x=>2/pi*Math.asin(Math.sin(x));
const inkCache=new Map();
const colored=new Set([8,10,24,28,29,47,51,52,53,96]);
function mask(sheet,cell,ink){
 const key=cell+ink;
 if(inkCache.has(key))return inkCache.get(key);
 if(!globalThis.document?.createElement)return;
 const image=document.createElement('canvas');
 image.width=image.height=68;
 const c=image.getContext('2d');
 if(!c)return;
 c.drawImage(sheet,(cell%14)*72+2,Math.floor(cell/14)*72+2,68,68,0,0,68,68);
 c.globalCompositeOperation='source-in';c.fillStyle=ink;c.fillRect(0,0,68,68);
 if(inkCache.size>=96)inkCache.delete(inkCache.keys().next().value);
 inkCache.set(key,image);
 return image;
}
function point(path,t,L,h,dir){
 const x=t*L,z=pi*t,b=Math.sin(z),a=dir*h;
 switch(path){
  case 'pads':return [x,-a*Math.abs(Math.sin(3*z))*.58];
  case 'hops':return [x,-a*Math.abs(Math.sin(2*z))];
  case 'leap':return [L*t*t,-a*1.4*b];
  case 'rush':return [L*t*t,0];
  case 'bank':return [x,-a*(.7*b+.38*Math.sin(2*z))];
  case 'skip':return [x,-a*(.55*b+.44*Math.abs(Math.sin(4*z)))];
  case 'swing':return [x,a*Math.sin(2*z)];
  case 'zig':return [x,a*tri(5*z)];
  case 'braid':return [x,a*Math.sin(z*3)*.74];
  case 'flip':return [x,a*cap(b*6)*Math.tanh(6*Math.sin(3*z))*.75];
  case 'snap':return [x,a*cap(b*14)*(Math.floor(t*4)%2?-1:1)*.64];
  case 'gate':return [x,t<.5?-a*t*1.12:a*(1-t)*1.12];
  case 'steps':return [x,a*Math.round(2.2*Math.sin(z*2))*.42];
  case 'cross':return [x,a*tri(z)*.93];
  case 'sawtooth':return [x,a*tri(z*8)*.6];
  case 'hitch':return [L*(t-Math.sin(tau*3*t)/(tau*3)),0];
  case 'wheel':return [x,a*b*.61];
  case 'fort':return [x,-a*cap(Math.min(t,1-t)*5)*.76];
  case 'rail':return [L*ease(t),0];
  case 'zap':return [x,a*tri(z*7)*(.44+.32*Math.cos(tau*3*t))];
  case 'lunge':return [L*t**3-a*.36*b,a*.45*Math.sin(tau*t)];
  case 'rain':return [x,-a*1.25*b*(.33+t)];
  case 'surf':return [x,a*Math.sin(3*z)*(.35+t*.55)];
  case 'coil':return [x,a*b*Math.sin(5*z)*.88];
  case 'swirl':return [x+a*b*Math.cos(4*z)*.8,a*b*Math.sin(4*z)];
  case 'fan':return [x,a*b];
  case 'arc':return [x,-a*1.15*b];
  default:return [x,0];
 }
}
const paired=new Set(['cross','braid','fan']);
const spin=new Set(['gear','tdSaw','retry','magicSpiral','pinkSpiral','crystalBloom','rainbowShard','violetRing']);
const upright=new Set(['robot','ufo','heart','note','star','eye','key-gold','skull','flowerOrb','volcano','shield','thorns']);
const quick=new Set(['rush','rail','zap','snap','lunge','gate','hitch']);

// Ground markers and split portal rims preview where the next jump or flip lands.
function guides(path,L,h,t,s,cell,sprite,stroke,ink,rim,advanced){
 if(path==='gate'){
  for(const i of [-1,1]){
   const x=L*(.5+i*.115),y=i*h*.43;
   cell(96,x,y,s*1.24,.94,i<0?0:pi,ink);
   cell(29,x+i*s*.1,y,s*1.06,.96,i<0?pi:0,rim);
   for(let j=0;j<3;j++)cell(69,x+i*(s*.26+j*3),y+Math.sin(t*tau+j*2)*s*.47,4,.88,t*4,rim);
  }
 }else if(path==='pads'||path==='hops'||path==='skip'){
  const n=path==='pads'?3:path==='hops'?2:4;
  for(let j=0;j<n;j++){
   const u=j/n,[x,y]=point(path,u,L,h,1),k=cap(1-Math.abs(u-t)*8);
   if(path==='pads'){
    cell(10,x,y+s*.42,s*(.64+.27*k),.6+.4*k,0,ink);
    stroke([[x-s*.3,y+s*.68],[x+s*.34,y+s*.68]],rim,2.4,.86);
   }else if(path==='hops')sprite('greenOrb',x,y+s*.21,s*.44,.7+.3*k);
   else cell(70,x,y+s*.39,s*.47,.69+k*.31,0,rim);
  }
 }else if(['swing','flip','snap'].includes(path)){
  for(let j=1;j<=2;j++){
   const x=L*j/3,d=j%2?1:-1;
   if(path==='snap')cell(121,x,d*h*.68,s*.45,.65,0,rim);
   else sprite(j===1?'blueOrb':'yellowOrb',x,d*h*.89,s*.5,.9);
  }
 }else if(path==='rail'||path==='hitch'){
  for(let j=1;j<=3;j++){
   const x=j*L/4;
   stroke([[x-s*.08,-s*.28],[x+s*.08,s*.28]],j===2?ink:rim,2,.72);
   if(advanced)cell(16,x,0,s*.81,.46,t*tau,rim);
  }
 }else if(path==='wheel'||path==='fort'){
  for(let j=1;j<=4;j++){
   const x=j*L/5,d=cap((t-j/5)*9);
   cell(path==='fort'?41:35,x,(path==='fort'?-1:1)*h*.28,s*(.45+.2*d),.34+d*.56,d*pi/2,rim);
  }
 }else if(path==='rush'||path==='zig'||path==='sawtooth'){
  for(let j=1;j<=3;j++)cell(path==='rush'?8:76,L*j/4,0,s*.54,.5,pi*.5*(path!=='rush'),rim);
 }else if(advanced&&['leap','arc','rain','bank','surf'].includes(path)){
  for(let j=1;j<=7;j++){
   const [x,y]=point(path,j/8,L,h,1);
   cell(69,x,y,s*.18,.52,pi/4,j%2?ink:rim);
  }
 }
}

// Impact shapes are local to the struck card. Only damage recipients get them.
function contact(kind,q,s,ink,rim,cell,sprite,stroke,arc,detail){
 const f=1-q,drop=1-f*f,g=s*(.22+drop*.86),a=cap(f*1.4);
 const ray=(x,y,r,c,w=2)=>stroke([[x*Math.cos(r),x*Math.sin(r)],[y*Math.cos(r),y*Math.sin(r)]],c,w,a);
 for(const sign of [-1,1]){
  const flip=sign<0?pi:0,d=sign*g;
  switch(kind){
   case 'speed':
    cell(10,d*.54,0,s*.88,a,0,ink);ray(s*.36,s*1.34,flip,rim);break;
   case 'cut':
    for(const r of [flip-.66,flip+.66])ray(drop*s*.55,g*1.42,r,r<flip?ink:rim,3*f+.8);break;
   case 'pixels':
    for(let j=0;j<3;j++)cell(j===0?41:69,d*(.58+j*.2),g*(j-1),s*(.26+.1*f),a,q*pi/2,j%2?rim:ink);break;
   case 'quake':
    stroke([[0,0],[d*.4,g*.18],[d*.5,-g*.08],[d*.8,g*.22],[d*1.33,g*.21]],ink,2.3,a);
    cell(46,d*.68,-g*.12,s*.84,a,0,rim);break;
   case 'engine':
    sprite('ember'+(sign<0?1:3),d*.43,sign*g*.45,s*.59,a,sign*.65);
    ray(g*.47,g*1.36,flip+.38,rim,3);break;
   case 'beam':
    for(let j=-1;j<=1;j++)stroke([[d*.24,j*g*.18],[d*(j?1:1.51),j*g*.24]],j?ink:rim,j?1.6:3,a);break;
   case 'flip':
    arc(g,flip+drop*pi,pi*.79,sign>0?ink:rim,a);
    sprite(sign>0?'yellowOrb':'blueOrb',d*Math.cos(pi*drop),d*Math.sin(pi*drop),s*.45,a);break;
   case 'twins':
    cell(21,d*.6,0,s*(.4+.73*drop),a,sign*q,sign===1?ink:rim);break;
   case 'stitch':
    for(let j=0;j<3;j++)ray(.08*s,g,flip+j*pi/3,ink,1.45);
    cell(125,0,0,g*(sign>0?1.53:.85),a,0,rim);break;
   case 'shutters':
    cell(96,sign*(1-drop)*s*.48,0,s*(1.27-.34*drop),a,flip);
    stroke([[0,d*.18],[0,d*1.25]],rim,2.5*f+1,a);break;
   case 'key':
    sprite(sign<0?'key-teal':'key-amber',d*.85,sign*g*.29,s*.63,a,flip-drop*.5);
    if(sign===1)sprite('lock',0,-g*.38,s*.65,a,drop*.42);break;
   case 'circles':
    arc(g,flip+.3+q,pi*.8,rim,a);arc(g*.66,flip-.4-q,pi*.78,ink,a);break;
   case 'scope':
    cell(90,0,0,sign>0?s*(.6+drop):s*(1.55-.7*drop),a,sign*q*pi,sign>0?ink:rim);break;
   case 'grind':
    cell(35,d*.4,0,s,a,q*tau+flip,sign>0?rim:ink);cell(35,d*.4,0,s,a,q*tau+flip+pi,ink);break;
   case 'build':
    for(let j=-1;j<=1;j++)cell(41,d*.51,g*j*.69,s*.57,a,0,j===0?rim:ink);break;
   case 'teeth':
    for(let j=-1;j<=1;j++)cell(76,j*s*.4,sign*s*(.26+.39*f*f),s*(.54-j*j*.15),a,flip,j?ink:rim);break;
   case 'fork':
    for(let j=-1;j<=1;j++)stroke([[0,0],[d*.43,g*(j*.29+.19)],[d*.5,g*(j*.49-.1)],[d*1.22,j*g*.67]],j?ink:rim,2,a);break;
   case 'frost':
    cell(60,d*.36,0,s*(.44+.64*drop),a,sign*drop,sign>0?ink:rim);
    sprite('iceShard',d*.88,sign*g*.5,s*.54,a,sign*1.2);break;
   case 'spray':
    cell(25,d*.48,-g*.33,s,a,sign*.62,ink);
    if(detail)cell(26,d*.86,g*.44,s*.77,a,flip,rim);break;
   case 'gust':
    for(let j=0;j<3;j++)arc(g*(1-j*.19),flip-q*4+j*.42,1.49,j===1?rim:ink,a);break;
   case 'bloom':
    for(let j=-1;j<=1;j++){
     const r=flip+j*pi/3+q;
     cell(94,Math.cos(r)*g*.62,Math.sin(r)*g*.62,s*.58,a,r+pi/4,j?ink:rim);
    }break;
   case 'rays':
    for(let j=0;j<6;j++)ray(g*.44,g*(j%2?.88:1.26),flip+j*pi/6+q*.43,j%2?ink:rim,j%2?1.6:2.6);break;
   case 'clock':
    for(let j=0;j<6;j++)ray(g*.63,g*.8,flip+j*pi/6,rim);
    ray(0,g*(sign>0?.75:.54),sign>0?drop*tau:flip-drop*pi,ink,2.4);break;
   case 'notes':
    cell(64,d*.6,-drop*s*.62,s*.66,a,sign*.22,sign>0?rim:ink);
    arc(g,flip-.49,.98,ink,a);break;
  }
 }
}

export function paintRoutine(ctx,sprite,item,phase){
 const {routine:r,a,b,large,finish,at,follow}=item;
 const {path,ink,rim}=r,dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);
 if(L<1||phase>=1)return;
 const angle=Math.atan2(dy,dx),lite=lowDetail(),tiny=ultraPerformance();
 const sheet=choreographySheet(),detail=!lite&&!follow;
 const s=Math.min(finish?53:large?43:follow?19:29,item.size*(large?.54:.78),L*.34);
 const h=Math.min(L*.21,s*(finish?1.53:large?1.23:.96));
 const p=cap(phase/at),q=cap((phase-at)/(1-at));
 const lead=large?(quick.has(path)?.39:.3):0;
 const t=cap((p-lead)/(1-lead));
 const head=follow?r.head:finish?r.finish:large?r.skill:r.head;
 const cell=(i,x,y,w,alpha,rot=0,color=ink)=>{
  if(w<=.2||alpha<=0||!sheet)return;
  const image=colored.has(i)?null:mask(sheet,i,color);
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha*=cap(alpha);
  if(image)ctx.drawImage(image,-w/2,-w/2,w,w);
  else if(colored.has(i))ctx.drawImage(sheet,i%14*72+2,Math.floor(i/14)*72+2,68,68,-w/2,-w/2,w,w);
  ctx.restore();
 };
 const stroke=(points,color,width,alpha)=>{
  ctx.save();ctx.globalAlpha*=cap(alpha);ctx.strokeStyle=color;ctx.lineWidth=width;
  ctx.beginPath();
  let move=true;
  for(const [x,y] of points){
   if(x===undefined){move=true;continue}
   if(move)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   move=false;
  }
  ctx.stroke();ctx.restore();
 };
 const arc=(radius,angle,span,color,alpha)=>{
  ctx.save();ctx.globalAlpha*=cap(alpha);ctx.strokeStyle=color;ctx.lineWidth=Math.max(1.2,s*.052);
  ctx.beginPath();ctx.arc(0,0,radius,angle,angle+span);ctx.stroke();ctx.restore();
 };
 ctx.save();ctx.translate(a.x,a.y);ctx.rotate(angle);ctx.lineJoin='round';ctx.lineCap='round';
 if(p<1){
  if(large&&p<lead){
   const wind=ease(p/lead),radius=s*(1.1-wind*.74);
   const span=path==='gate'?2:finish?5:3;
   for(let j=0;j<span;j++){
    const u=j*tau/span+wind*1.4;
    cell(r.particle,Math.cos(u)*radius,Math.sin(u)*radius,s*(.32-.12*wind),cap(wind*3),u,j%2?rim:ink);
    arc(radius*.84,u+.1,pi/span,ink,.84*wind);
   }
   cell(45,0,0,s*1.48,wind*.48,0,ink);
   sprite(r.head,0,0,s*(.54+.29*wind),cap(wind*3),spin.has(r.head)?wind*pi:-angle);
  }
  if(!follow&&!tiny&&p>=lead*.5){
   ctx.save();ctx.globalAlpha*=cap((p-lead*.5)*7)*cap((1-t)*5);
   guides(path,L,h,t,s,cell,sprite,stroke,ink,rim,large&&!lite);
   ctx.restore();
  }
  if(p>=lead){
   const tracks=paired.has(path)&&!follow?(path==='fan'&&large?[-1,0,1]:[-1,1]):[1];
   const gap=v=>path==='gate'&&sheet&&!tiny&&!follow&&v>.388&&v<.612;
   for(const dir of tracks){
    const trail=[],base=path==='rail'?0:Math.max(0,t-(large?.39:.29));
    const steps=lite?10:24;
    for(let j=0;j<=steps;j++){
     const u=base+(t-base)*j/steps;
     if(gap(u)){if(trail.at(-1)?.length)trail.push([]);continue}
     trail.push(point(path,u,L,h,dir));
    }
    const core=dir<0?rim:ink;
    if(trail.length){
     if(detail)stroke(trail,core,s*.30,.18);
     stroke(trail,core,Math.max(2,s*.118),.95);
     if(!tiny)stroke(trail,'#f3ffff',Math.max(.85,s*.04),.9);
    }
    if(detail||large&&!tiny){
     for(let j=1;j<=(detail?6:3);j++){
      const u=t-j*.053;
      if(u<0||gap(u))continue;
      const [x,y]=point(path,u,L,h,dir);
      cell(r.particle,x,y+s*Math.sin(t*10+j*2)*j*.087,s*(.37-j*.032),1-j*.12,t*3+j*.8,j%2?rim:ink);
     }
    }
    if(gap(t))continue;
    const [x,y]=point(path,t,L,h,dir),[x0,y0]=point(path,Math.max(0,t-.016),L,h,dir);
    const rot=spin.has(head)?t*tau*1.33:path==='hops'?t*pi:upright.has(head)?-angle:Math.atan2(y-y0,x-x0);
    const w=s*(tracks.length===1?1:.79);
    cell(45,x,y,w*1.64,.63,0,core);
    if(!tiny&&['cube','robot','ship','lightShip','ufo','swing','note'].includes(head)){
     // Colored socket behind the classic white mode icons, with no solid fill.
     ctx.save();ctx.translate(x,y);arc(w*.5,rot-.86,1.7,ink,.96);arc(w*.5,rot+2.28,1.7,rim,.96);ctx.restore();
    }
    sprite(dir<0?(large?r.head:r.skill):head,x,y,w,1,rot);
   }
  }
 }
 if(large&&item.targets.length&&t>.5&&q<.44){
  const spread=cap((t-.5)*2);
  ctx.save();ctx.rotate(-angle);
  for(const point of item.targets){
   const x=point.x-a.x,y=point.y-a.y;
   const startX=dx*.52,startY=dy*.52;
   const x1=startX+(x-startX)*spread,y1=startY+(y-startY)*spread;
   const alpha=cap((.44-q)*3);
   stroke([[startX,startY],[x1,y1]],rim,2.4,alpha*.76);
   if(q===0)sprite(r.head,x1,y1,s*.54,.96,Math.atan2(y-startY,x-startX));
   else cell(r.particle,x,y,s*(.46+q),alpha,q*3,rim);
  }
  ctx.restore();
 }
 if(phase>=at){
  ctx.translate(L,0);
  const f=1-q,spread=1-f*f;
  cell(45,0,0,s*(1.1+spread*.55),.81*f*f,0,ink);
  if(q<.33)cell(50,0,0,s*(.64+q),1-q*3,.27,rim);
  if(!tiny)contact(r.contact,q,s,ink,rim,cell,sprite,stroke,arc,detail);
  else for(let j=0;j<2;j++)arc(s*(.32+spread*.43),pi*j,2.37,j?ink:rim,f);
  const n=tiny?0:lite||follow?3:finish?12:large?8:5;
  for(let j=0;j<n;j++){
   const v=j*tau/n+.31+q*.33,range=s*(.23+spread*(.87+.43*(j%3)/2));
   const x=range*Math.cos(v),y=range*Math.sin(v)+q*q*s*.38;
   cell(j%3?r.particle:150,x,y,s*(.15+f*.17),cap(f*1.4),v+q,j%2?ink:rim);
  }
 }
 ctx.restore();
}
