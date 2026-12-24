import {curtains} from './levels.js';

const tau=Math.PI*2,{sin,cos}=Math;
const sat=x=>Math.max(0,Math.min(1,x));
function ramp(x,a,b){const p=sat((x-a)/(b-a));return p*p*(3-2*p)}
const wrap=(x,n)=>x-n*Math.floor(x/n);
function grad(c,y,b,...stops){
 const g=c.createLinearGradient(0,y,0,b);
 stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
}
function shape(c,color,stroke,w=2){
 if(color){c.fillStyle=color;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function poly(c,points,...style){
 c.beginPath();
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 c.closePath();shape(c,...style);
}
function disc(c,x,y,r,...style){
 c.beginPath();c.arc(x,y,r,0,tau);shape(c,...style);
}
function shine(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 disc(c,x,y,r,g);
}
function sprite(size,draw){
 const cv=document.createElement('canvas');cv.width=cv.height=size;
 const c=cv.getContext('2d');c.translate(size/2,size/2);c.scale(size/200,size/200);
 c.lineJoin='round';c.lineCap='round';draw(c);return cv;
}
const ink='#021335';
function sparkle(c,x,y,r,fill='#fff'){
 poly(c,[x-r,y,x-r*.21,y-r*.24,x,y-r*1.32,x+r*.21,y-r*.24,x+r,y,x+r*.21,y+r*.24,x,y+r*1.32,x-r*.21,y+r*.24],fill);
}
function conch(c){
 for(const [edge,w] of [[ink,17],['#ffdfb6',6]]){
  for(let i=-3;i<=3;i++){
   c.save();c.translate(0,57);c.rotate(i*.34);
   c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(-35,-86,-15,-120+i*i*5);
   c.quadraticCurveTo(0,-138+i*i*5,15,-120+i*i*5);
   c.quadraticCurveTo(35,-86,0,5);
   shape(c,grad(c,-119,7,'#fff4d3','#ff727e','#c02a83'),edge,w);c.restore();
  }
 }
 disc(c,0,49,31,'#9d346e',ink,7);disc(c,0,43,24,grad(c,16,69,'white','#ffe2f2','#9d8afc'),'#ffe9e9',5);
 sparkle(c,-13,30,11);
}
function beachBall(c){
 const colors=['#ff4437','#fff8dc','#fcc526','#fff8dc','#00ceee','#fff8dc'];
 disc(c,0,0,80,'white',ink,14);
 const origin=[-23,-36];
 for(let i=0;i<6;i++){
  const a=i*tau/6;
  c.beginPath();c.moveTo(...origin);c.lineTo(80*cos(a),80*sin(a));
  c.arc(0,0,80,a,a+tau/6);shape(c,colors[i]);
 }
 disc(c,...origin,19,'#fff','#192960',4);
 const g=c.createRadialGradient(-32,-38,10,-10,-12,98);
 g.addColorStop(0,'#fff9');g.addColorStop(.54,'#fff0');g.addColorStop(.97,'#06185c92');disc(c,0,0,80,g);
 disc(c,0,0,77,null,'#fff7',4);sparkle(c,-41,-44,13);
}
function cutwork(c,gold){
 const rim=gold?'#fff596':'#84ffff',deep=gold?'#662353':'#052582';
 const body=grad(c,-95,90,deep,gold?'#ffbc29':'#007ef1',deep);
 const shell=[-96,-70,-18,-70,64,0,-18,70,-96,70,-23,0];
 poly(c,shell,body,ink,8);poly(c,shell,null,rim,4);
 for(let i=0;i<2;i++){
  c.save();if(i)c.scale(1,-1);
  for(let j=0;j<4;j++){
   c.save();c.translate(-6+j*19,-62+j*16.5);c.rotate(.713);
   poly(c,[0,-2,8,-20,16,-2],deep,rim,2);poly(c,[6,-4,8,-11,10,-4],rim);c.restore();
  }
  poly(c,[-78,-63,-26,-63,42,0,-11,0],null,rim+'ae',1.2);
  for(let j=0;j<3;j++){
   const x=-43+j*19,y=-50+j*17;
   poly(c,[x-8,y,x,y-7,x+8,y,x,y+7],deep,rim,1.7);
   disc(c,x,y,2,'white');
  }
  c.restore();
 }
 shine(c,31,0,38,rim);sparkle(c,31,0,9);
}
function beacon(c){
 const points=[];
 for(let j=0;j<24;j++){
  const a=j*tau/24,r=j%2?59:89;
  points.push(r*cos(a),r*sin(a));
 }
 poly(c,points,'#031b47','#71faff',5);
 shine(c,0,0,66,'#17eaff');
 disc(c,0,0,28,'#76fbff','#002352',4);
 disc(c,0,0,19,'#ebffff');
}
function palm(c){
 poly(c,[-12,99,5,99,19,25,12,-8,-4,-39,0,-5,1,30],'#062c55');
 c.translate(-4,-36);
 for(let i=0;i<7;i++){
  c.save();c.rotate(i*.84+.31);
  const k=i%2?.85:1;c.scale(k,k);
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(40,-49,91,5);
  for(const [x,y] of [[60,-2],[51,-10],[54,0],[38,-2],[28,-9],[32,0],[0,0]])c.lineTo(x,y);
  shape(c,i%2?'#0f5b78':'#00315b');c.restore();
 }
}
// Baking the patterned edges avoids constructing hundreds of paths every frame.
export function makeCargo(){
 return {lantern:sprite(142,beacon),shell:sprite(196,conch),ball:sprite(196,beachBall),
  reef:sprite(360,c=>cutwork(c,false)),sunReef:sprite(360,c=>cutwork(c,true)),
  palm:sprite(368,palm),flashStar:sprite(132,c=>{shine(c,0,0,93,'#ffe13e');sparkle(c,0,0,59,ink);sparkle(c,0,0,48,'#ffbb01');sparkle(c,0,0,32)})};
}
function blend(a,b,p){
 const channel=i=>((a>>i&255)*(1-p)+(b>>i&255)*p)|0;
 return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
}
// Distance compresses the ripples at the horizon. Each band travels at a
// different speed and follows the song clock, including after pause/resume.
function surface(c,left,width,sea,ground,p,sky,sunset,sunX,beat){
 const depth=ground-sea;
 const horizon=sky===1?blend(0x56eafa,0xffc479,sunset):blend(0x1278ca,0x56eafa,sky);
 c.fillStyle=grad(c,sea,ground,horizon,blend(0x095cb2,0x008ed6,sky),blend(0x073680,0x00bade,sky),blend(0x061d5c,0x5df2d6,sky));
 c.fillRect(left,sea,width,depth+2);
 c.fillStyle='#e9ffffb0';c.fillRect(left,sea-1,width,2+beat);
 c.save();
 // A broad band of light under the moving sun, broken by the wave faces.
 const light=c.createLinearGradient(sunX-235,0,sunX+235,0);
 light.addColorStop(0,'#ffdd6b00');light.addColorStop(.5,sunset>.3?'#ffb04583':'#fffed46a');light.addColorStop(1,'#ffdd6b00');
 c.globalAlpha=sky;
 c.fillStyle=light;c.fillRect(sunX-235,sea,470,depth);
 c.globalAlpha=1;
 for(let layer=0;layer<3;layer++){
  const step=9+layer*7,span=76+layer*40;
  const facets=new Path2D();
  for(let i=0;i<6;i++){
   const d=(i+layer*6+1)/19;
   const y=sea+depth*d*d;
   const drift=p*(1.5+8*d);
   const start=left-span-wrap(drift+247*i,span);
   for(let x=start;x<left+width+span;x+=span){
    const t=(x+drift)*.023+i*4.2;
    const h=y+step*.22*sin(p*.52+t),s=span*(.5+.29*cos(t*2+p*.39));
    const lift=(1+3*d)*sin(t-p*.68);
    facets.moveTo(x,h);
    facets.quadraticCurveTo(x+s*.35,h-1.3-layer+lift,x+s,h);
    facets.quadraticCurveTo(x+s*.58,h+1.8+layer*1.2+lift,x,h);
   }
  }
  c.fillStyle='#022a7733';c.fill(facets);
  c.save();c.translate(3,-1.6-layer);c.fillStyle='#acfff966';c.fill(facets);c.restore();
 }
 c.globalAlpha=sky*.77+.12;
 c.fillStyle=sunset>.3?'#ffe986':'#e0fffb';
 for(let i=0;i<39;i++){
  const u=i/39,d=u*u,t=p*.76+i*4.17;
  const x=sunX+(39+d*132)*sin(i*7.81)+15*cos(t);
  const y=sea+3+depth*d+2*d*sin(t);
  const r=(6+22*u)*(.73+.37*sin(t));
  c.beginPath();c.ellipse(x,y,r,.9+d,0,0,tau);c.fill();
  if(i%7===3)sparkle(c,x+r*.25,y,(1+2*u)*(1+sin(t*1.8)));
 }
 c.restore();
}

// Use the game's two-colour cube mask. Its white centre floats in a clear
// opening, so the sea and reflections remain visible through the frame.
export function makeSpeedboat(hull,pilot){
 const cv=document.createElement('canvas');
 cv.width=800;cv.height=381;
 const c=cv.getContext('2d');
 c.save();c.translate(230,24);c.scale(1.46,1.46);
 c.drawImage(pilot,0,0,120,120);
 const shade=c.createLinearGradient(10,10,100,100);
 shade.addColorStop(0,'#00374b76');shade.addColorStop(.38,'#00586800');
 shade.addColorStop(.62,'#00586800');shade.addColorStop(1,'#00374b76');
 c.globalCompositeOperation='source-atop';c.fillStyle=shade;c.fillRect(11,11,98,98);
 c.beginPath();c.moveTo(4,116);c.lineTo(31,89);c.moveTo(89,31);c.lineTo(116,4);
 shape(c,null,'#02050b',5.2);c.restore();
 c.drawImage(hull,0,0,cv.width,cv.height);
 return cv;
}

// One continuous pass during Full Sail. The same beat is used on every
// difficulty and never wraps back to the other edge of the screen.
export function boatPass(phase){
 const progress=(phase-52*4)/(9*4);
 return progress>=0&&progress<1?progress:null;
}
function speedboat(c,left,width,ground,phase,quiet,decal){
 const u=boatPass(phase);
 if(u===null)return;
 const p=quiet?0:phase;
 const x=left+width*(quiet ? .72 : u);
 const w=Math.min(244,width*.235),y=ground-44+3.4*sin(p*1.43)+1.3*cos(p*2.1);
 const tilt=quiet?0:.034*sin(p*1.43+.62)-.028;
 c.save();
 c.globalAlpha=ramp(u,0,.06)*(1-ramp(u,.92,1));
 c.translate(x,y);c.scale(w/244,w/244);
 // Compress the reflection vertically. The propeller sits below the water.
 c.save();c.scale(1,-.38);decal('speedboat',0,-36,244,117,tilt,.26);c.restore();
 c.beginPath();c.ellipse(-18,1,112,6,0,0,tau);shape(c,'#003b7882');
 const foam=c.createLinearGradient(-306,0,-80,0);
 foam.addColorStop(0,'#a5ffff00');foam.addColorStop(1,'#d8ffffee');
 c.beginPath();c.moveTo(-64,2);
 for(let j=0;j<=32;j++){
  const v=j/32;
  c.lineTo(-84-225*v,(-9-10*sin(v*28+p*2)-6*sin(v*52+p))*(1-v)+6*v);
 }
 c.lineTo(-213,12);c.lineTo(-54,5);shape(c,foam);
 decal('speedboat',0,-36,244,117,tilt);
 c.beginPath();c.moveTo(-126,2);
 for(let i=0;i<=30;i++){
  const x=i*6-120;
  c.lineTo(x,1+2*sin(i*.65+p*2)-4*cos(i*.95+p)*Math.abs(x/119));
 }
 c.quadraticCurveTo(84,-12,87,-5);c.quadraticCurveTo(71,-2,68,4);
 c.lineTo(-128,7);shape(c,'#85edffcc','#ecffff',1.6);
 for(let i=0;i<18;i++){
  const v=wrap(i*.618+p*.69,1);
  disc(c,-91-v*(62+6*i),3-4*v*(1-v)*(12+i%6*6),1.2+(i%4)*(1-v),'#f0ffffdc');
 }
 c.restore();
}
function shore(c,left,right,ground,p,beat){
 c.save();
 for(let j=0;j<3;j++){
  const crest=x=>ground-32+j*12+(6+2*beat)*sin(x*.022+p*(.46+.09*j)+j*1.26)
   +3.6*sin(x*.052+p*.82+j*2.47)+1.6*sin(x*.101+p*.64);
  c.beginPath();c.moveTo(left,ground+2);
  for(let x=left;x<=right+9;x+=8)c.lineTo(x,crest(x));
  c.lineTo(right+10,ground+2);c.closePath();
  const tint=['#0bbfe6bb','#48eff6de','#b7fff9'][j];
  shape(c,grad(c,ground-43+j*12,ground,tint,'#018bd4'),['#74ffff9b','#b3ffffda','#f6ffff'][j],2.6);
  if(j!==1)continue;
  c.fillStyle='#eaffffc4';c.beginPath();
  for(let i=0;i<48;i++){
   const t=i*2.71+p*.66,x=left+wrap(i*357-10*p,right-left);
   const y=crest(x)-Math.max(0,7*sin(t));
   c.moveTo(x+2,y);c.arc(x,y,1.45+.74*sin(t*.58),0,tau);
  }
  c.fill();
 }
 c.restore();
}

// A wave covers the approach for the second of two identical measures.
// Leave the glove, score and time readouts clear.
export function breaker(c,phase,target,right,ground,decal){
 const bar=curtains.find(k=>phase>k*4-1.85&&phase<k*4+3.85);
 if(!bar)return;
 const u=phase-bar*4,amount=ramp(u,-1.85,-.13)*(1-ramp(u,3.08,3.85));
 const front=target+25+(right-target)*(1-amount);
 const water=grad(c,142,ground,'#e3ffff','#31e9ff','#088bec','#063ea7');
 c.save();
 c.beginPath();c.moveTo(front,ground+29);
 c.bezierCurveTo(front+205,362,front+103,191,front-56,263);
 c.bezierCurveTo(front+24,67,front+220,175,right+90,142);
 c.lineTo(right+90,ground+29);c.closePath();shape(c,water,'#a7ffff',10);
 c.clip();
 for(let i=0;i<14;i++){
  const x=front+72+i*65,y=233+21*sin(i*.6+phase);
  c.beginPath();c.moveTo(x-50,y);c.quadraticCurveTo(x+155,y+41,x-21,ground+28);shape(c,null,'#abefff72',4);
 }
 c.restore();
 for(let i=0;i<16;i++){
  const v=i/15,y=231-67*sin(v*1.6)+13*sin(i+phase*3),x=front-31+(right-front+61)*v;
  disc(c,x,y,20+10*sin(i*5+phase),'#dbffff');
 }
 decal('spray',front+66,215,302,230,-.4+phase*.15,.99);
}

export function oceanCamera(phase,beat){
 const bar=phase/4;
 const bass=Math.max(...[[24,40],[64,104]].map(([a,b])=>ramp(bar,a-.4,a)*(1-ramp(bar,b,b+.38))));
 const lift=(1.7+9*bass)*beat;
 return {pan:sin(phase*.3927)*(4+bass*11),tilt:sin(phase*.7854)*(.002+.017*bass),
  zoom:.007+(.009+.043*bass)*beat+.01*bass,lift};
}
export function oceanStage(c,left,right,top,bot,ground,phase,beat,quiet,decal,withBoat=false){
 const b=phase/4,width=right-left,sea=ground-161;
 const sky=ramp(b,10,26),day=ramp(b,39,53),gold=ramp(b,70,81),sand=ramp(b,87,105);
 const p=quiet?0:phase;
 const across=(y,h,color)=>{c.fillStyle=color;c.fillRect(left,y,width,h)};
 const sunset=ramp(b,73,80)*(1-ramp(b,88,97));
 const skyTop=sky===1?blend(0x0074eb,0xff6d16,sunset):blend(0x010318,0x0074eb,sky);
 const skyMid=sky===1?blend(0x21ceff,0xffce30,sunset):blend(0x030e2f,0x21ceff,sky);
 const horizon=sky===1?blend(0xe2fffd,0xfff886,sunset):blend(0x074087,0xe2fffd,sky);
 across(top,sea-top+3,grad(c,Math.min(top*.2,-25),sea,skyTop,skyMid,horizon));
 const sunX=left+width*(.31+.27*sky+.13*sin(p*.013)),sunY=sea+115-193*sky-65*gold;
 c.save();c.globalAlpha=sky;
 shine(c,sunX,sunY,275,'#fffac0');
 disc(c,sunX,sunY,64+35*gold+beat*2,grad(c,sunY-77,sunY+78,'#fffda1','#ffe34a','#ff955e'));
 for(let j=0;j<10;j++){
  const x=left-170+wrap(549*j-p*(1.6+j%3),width+345),y=sea-62-36*sin(j*7)-j%4*48;
  decal('cloud',x,y,266+(j%3)*44,137,0,.25+(j%3)*.09);
 }
 c.restore();
 // Fans of light refract from the surface into the first chamber.
 c.save();c.globalAlpha=.13-.07*sky;
 for(let j=0;j<12;j++){
  const x=left+width*j/10;
  poly(c,[x-51,top,x+51,top,x+219+79*sin(.05*p+j),sea,x+64,sea],j%2?'#96ffff':'#3899ff');
 }
 c.restore();
 for(let j=0;j<17;j++){
  const x=left-200+wrap(j*254-p*3,width+400),y=sea-37-49*(1+sin(j));
  poly(c,[x-198,sea,x,y,x+217,sea],sky>.64?'#0087bd4f':'#085fc361');
  poly(c,[x,y,x+217,sea,x+28,sea],'#0a48862f');
 }
 surface(c,left,width,sea,ground,p,sky,sunset,sunX,beat);
 // Saw-toothed overhangs, lit from the inside. Fade into the open beach.
 c.save();c.globalAlpha=1-.83*sand;
 const lip=61+37*(1-sky)+9*sin(p*.15);
 across(top,lip-top-20,grad(c,top,lip,ink,'#011938'));
 for(let i=0,x=left-205-wrap(p*11,193);x<=right+120;x+=193,i++){
  const j=i+Math.floor(p*11/193),y=lip-25+20*sin(j*5);
  poly(c,[x-109,lip-50,x+115,lip-50,x+96,y,x,y+75,x-96,y],grad(c,lip-50,y+75,ink,'#052e65'),null);
  const color=blend(0x50eaff,0xfff295,gold);
  poly(c,[x-85,y+13,x,y+76,x+85,y+13,x,y+85],color);
  decal('reef',x,y,184,184,Math.PI*.5,.96);
  if(j%2)decal('sunReef',x,y,184,184,Math.PI*.5,gold);
  if(j%2===0){
   shine(c,x+94,y+40,55,color);
   decal('lantern',x+94,y+40,77+beat*5,77+beat*5,p*.128,.91);
  }
 }
 c.restore();
 if(day>0){
  c.save();c.globalAlpha=day*.86;
  for(let j=0;j<4;j++){
   const side=j%2===0?1:-1,size=j<2?257:169;
   const x=(side>0?left:right)+side*((j<2?178:342)+16*sin(p*.017));
   decal('palm',x,ground-size/2,size,size,.07*side+.02*sin(.13*p));
  }
  c.restore();
 }
 for(let j=0;j<40;j++){
  const x=left+wrap(419*j-p*5,width),y=82+wrap(107*j-2.5*p,398);
  if(j%3===0)sparkle(c,x,y,3+2*sin(p+j),'#ffffffae');
  else disc(c,x,y,2+j%4,null,'#92faff8c',1.5);
 }
 if(!sky){
  const opacity=1-ramp(b,3,10);
  across(top,ground-top,'rgba(0,6,34,'+opacity*.43+')');
 }
 if(withBoat)speedboat(c,left,width,ground,phase,quiet,decal);
 shore(c,left,right,ground,p,beat);
 across(ground,bot-ground+20,grad(c,ground,ground+303,blend(0x0d83e3,0xffec90,sand),blend(0x002665,0xffb745,sand),blend(0x020a33,0xf17d38,sand)));
 const rim=blend(0x64f8ff,0xffee62,gold);
 across(ground-4,6,ink);across(ground-4,3,'#fff');across(ground+3,5,rim);
 c.save();c.globalAlpha=1-sand;
 for(let x=left-225-wrap(p*22,206),i=0;x<right+230;x+=206,i++){
  decal('reef',x,ground+117,218,218,-Math.PI/2);
  if((i+Math.floor(p*22/206))%2)decal('sunReef',x,ground+117,218,218,-Math.PI/2,gold);
  for(let j=0;j<3;j++)poly(c,[x+62+25*j,ground+16,x+71+25*j,ground+27,x+62+25*j,ground+38,x+53+25*j,ground+27],ink,rim,2);
 }
 c.restore();
 if(sand>0){
  c.save();c.globalAlpha=sand;
  for(let i=0;i<33;i++){
   const x=left+wrap(317*i-13*p,width),y=ground+19+wrap(93*i,201);
   c.fillStyle='#ac4a1747';c.fillRect(x,y,i%3+9,4);
   if(i%8===0)decal('shell',x,y,32,32,.23,.69);
  }
  c.restore();
 }
}

