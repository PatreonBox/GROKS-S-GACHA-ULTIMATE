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
function crystal(c){
 const gem=[0,-89,54,-45,69,10,0,90,-69,10,-54,-45];
 poly(c,gem,'#ffa215',ink,17);poly(c,gem,null,'#fffab7',6);
 poly(c,[0,-83,21,-38,4,76,-23,-39],'#ffed6e');
 poly(c,[-63,9,-52,-40,-21,-39,0,83],'#ff7627');
 poly(c,[64,10,53,-40,20,-39,0,83],'#da462b');
 poly(c,[-53,-44,0,-80,-21,-38],'#fff');
 poly(c,[-72,-17,0,6,72,-17,72,18,0,39,-72,18],'#7a3206',ink,8);
 poly(c,[-73,-17,0,6,73,-17,73,2,0,25,-73,2],'#fed436','#fffba7',4);
 disc(c,0,6,34,ink,'#fffbb4',5);disc(c,0,6,25,grad(c,-18,32,'#fff9ea','#ffae00','#f94916'));
 sparkle(c,0,6,20);sparkle(c,-31,-51,13);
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
 return {lantern:sprite(142,beacon),shell:sprite(196,conch),ball:sprite(196,beachBall),core:sprite(256,crystal),
  reef:sprite(360,c=>cutwork(c,false)),sunReef:sprite(360,c=>cutwork(c,true)),
  palm:sprite(368,palm),flashStar:sprite(132,c=>{shine(c,0,0,93,'#ffe13e');sparkle(c,0,0,59,ink);sparkle(c,0,0,48,'#ffbb01');sparkle(c,0,0,32)})};
}
function blend(a,b,p){
 const channel=i=>((a>>i&255)*(1-p)+(b>>i&255)*p)|0;
 return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
}
function skiff(c,x,y,z){
 c.save();c.translate(x,y);c.rotate(sin(z*.81)*.067);
 poly(c,[-92,9,42,9,89,-10,64,26,-66,26],'#07245d','#a7feff',4);
 poly(c,[-5,0,-5,-107,2,-107,2,0],'#062056');
 poly(c,[8,-86,63,-3,8,-3],grad(c,-80,0,'#ffee88','#ff7336'),'#fffeaa',3);
 poly(c,[-9,-101,-9,0,-75,0],grad(c,-99,0,'#a6fcff','#0d86ef'),'#c0ffff',4);
 poly(c,[-12,-70,-25,-46,-12,-46],'white');
 for(let i=0;i<4;i++)disc(c,i*22-49,17,3.4,'#feec67');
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
export function oceanStage(c,left,right,top,bot,ground,phase,beat,quiet,decal){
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
 if(b>=12&&b<25||b>=50&&b<65){
  const travel=b<25?(b-12)/13:(b-50)/15;
  skiff(c,left-90+travel*(width+180),sea-30+4*sin(p*.87),p);
 }
 across(sea,ground-sea+9,grad(c,sea,ground,blend(0x0f69c2,0x1189e6,sky),blend(0x031c64,0x05ccf4,sky),blend(0x021b49,0x6ffddf,sky)));
 across(sea-1,3+beat*3,'#d0fcff98');
 for(let j=0;j<80;j++){
  const y=wrap(j*37,151),x=left+wrap(j*421-(.6+y*.032)*p,width);
  const light=Math.abs(x-sunX)<y+38;
  c.fillStyle=light?'#fffedd9e':'#b5feff55';
  c.fillRect(x,sea+y+2*sin(p+j),14+(j%6)*6,1+y/80);
 }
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
 for(let j=0;j<2;j++){
  c.beginPath();c.moveTo(left,ground+1);
  for(let x=left;x<right+21;x+=16)c.lineTo(x,ground-23+j*10+(5+3*beat)*sin(x*.021+p*.5+j)+6*sin(x*.05+p*.72));
  c.lineTo(right,ground+3);c.closePath();shape(c,j?'#89f9ff':'#22e3ffb8',j?'#dfffff':'#77ffff',4);
 }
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

