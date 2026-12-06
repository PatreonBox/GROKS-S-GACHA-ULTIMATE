import {createGeometry,rendererFor,viewMatrix,rgba} from './scene-gl.js';
import {updateGraphicsNotice} from './graphics-view.js';
import {moveArts} from './combat-arts.js';
import {paintArmyCast} from './combat-scene.js';

import {playableCard} from './card-frame.js';
import {cardStockEdges,cardBackMark} from './card-print.js';
import {cardRarity} from './card-rarity.js';
import {stat} from './card-economy.js';
const tau=Math.PI*2;
const team=['#77f9ed','#ff9b78'];
const limit=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
const mix=(a,b,q)=>a+(b-a)*q;
const bright={light:1};
export const armyCameraPitch=.94;

const themes={
 'ultraviolet-shoals':['#101d46','#263657','#465d9e','#226e97','#59d7ed','#6f76f5','crystal'],
 'prism-harbor':['#121d38','#293850','#455e86','#256381','#79e8ee','#89a5ff','crystal'],
 'molten-circuit':['#291927','#3d2930','#8a4844','#9a452e','#ff9f61','#f36649','forge'],
 'ember-foundry':['#321518','#3f292e','#98514d','#9c492f','#ffc46d','#f86c43','forge'],
 'blue-grid':['#122743','#284769','#4377a5','#3284c2','#7df0ff','#579cff','circuit'],
 'amethyst-cave':['#241934','#3b294d','#6a4c89','#704f9b','#e9aaff','#aa7af4','crystal'],
 stormfall:['#172439','#313c52','#4d5f7a','#35698a','#9dd9ff','#73abf5','circuit'],
 'sunlit-surf':['#153640','#2a4f54','#548987','#387c7c','#8df3e3','#fbc17d','coast'],
 'orbital-void':['#171a32','#272c48','#534a82','#4e4292','#b7b1ff','#7c8cf1','orbital'],
 'golden-temple':['#38291b','#574733','#82613a','#946734','#ffcf77','#f0a74b','coast'],
 'purple-factory':['#23182c','#3d294b','#684058','#8a407d','#f5aadc','#bd65e2','forge']
};
const paint=(a,b,amount)=>rgba(a).slice(0,3).map((value,i)=>mix(value,rgba(b)[i],amount));

export function armyOrbit(pitch,yaw,zoom=1){
 const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.cos(pitch),q=Math.sin(pitch);
 return {right:[c*zoom,-s*zoom,0],down:[s*p*zoom,c*p*zoom,-q*zoom],depth:[s*q*zoom,c*q*zoom,p*zoom]};
}

function arenaGeometry(g,map,backdrop){
 g.reset();
 const d=map.depth+43;
 const [hull,floor,edging,trace,accent,feature,type]=themes[backdrop]||themes[map.backdrop];
 const tiles=[paint(floor,edging,.19),paint(floor,hull,.19)];
 g.box(0,0,-75,1265,2*d+116,18,hull);
 g.box(0,0,-46,1152,2*d+22,44,hull);
 g.box(0,0,-22,1170,2*d+25,8,edging);
 g.box(0,0,-11,1176,2*d+28,13,hull);
 g.box(0,0,-3.5,1150,2*d,5,floor);
 for(let col=-5;col<=5;col++){
  const x=col*103;
  for(let row=-2;row<=2;row++){
   const y=row*d*.38;
   if(!col&&row===0)continue;
   const tile=tiles[Number((row+col)%3!==0)];
   g.box(x,y,-.84,100,d*.38-2,1.1,tile);
  }
  for(const sign of [-1,1]){
   g.box(x,sign*d,-8,91,21,13,edging);
   g.box(x,sign*d,-.5,76,4,1.6,accent,{light:.77});
   g.box(x,sign*(d+13),-28,60,4,3.4,trace,bright);
  }
 }
 for(const side of [-1,1]){
  const color=team[(side+1)/2];
  for(const y of [-d*.62,d*.62]){
   g.beam([side*30,y,-.1],[side*555,y,-.1],2.8,trace,{light:.88});
   g.beam([side*330,y,-.05],[side*552,y,-.05],3.2,color,{light:.82});
  }
  for(let i=0;i<4;i++){
   const x=side*(328+i*46),r=12+i*2;
   g.surface([[x-r,-22,.1],[x,0,.1],[x-r,22,.1],[x+r*.2,22,.1],[x+r,0,.1],[x+r*.2,-22,.1]],edging);
   g.box(x,-d+19,-.35,22,8,1,trace);
  }
 }
 g.ring(0,0,.1,66,63,.6,edging,{segments:12,yaw:Math.PI/12});
 g.ring(0,0,.38,45,43,.6,accent,{segments:8,yaw:Math.PI/8,light:.9});
 g.box(0,0,1,21,21,1,accent,{yaw:Math.PI/4,light:.8});
 for(const sign of [-1,1]){
  const y=sign*(d+22);
  g.beam([-589,y,-17],[589,y,-17],6,trace,{light:.87});
  g.beam([-591,y+sign*3,-14],[591,y+sign*3,-14],1.8,accent,bright);
  for(const [index,x] of [-550,-385,402,557].entries()){
   const h=41+(index*17+sign*9+28)%51,rotation=(index-2)*.4;
   g.box(x,y,-10,39,30,15,edging,{yaw:rotation});
   if(type==='crystal'){
    g.pyramid(x,y,h*.41,34,27,h,feature,{yaw:rotation,pitch:.12});
    g.pyramid(x+4,y-8,h*.27,16,24,h*.74,accent,{yaw:rotation-.15,light:.82});
   }else if(type==='orbital'){
    g.box(x,y,15,13,13,36,edging);
    g.ring(x,y,h*.72,27,23,4,feature,{segments:10,yaw:rotation,pitch:.86,light:.9});
    g.pyramid(x,y,h*.65,17,17,21,accent,{yaw:rotation});
   }else{
    const width=type==='coast'?23:29;
    g.box(x,y,h*.32,width,26,h*.83,hull,{yaw:rotation});
    g.box(x,y+sign*14,h*.32,3,3,h*.63,feature,bright);
    g.box(x,y,h*.81,width+8,33,9,edging,{yaw:rotation});
    g.pyramid(x,y,h*.92,width+8,30,14,accent,{yaw:rotation});
   }
  }
 }
}

// Project the same physical card corners for the DOM print, the paper edge and pointer hit testing.
export function armyPrintMatrix(m,width,height,face){
 const origin=face(-34,50,0);
 const column=(position,isPoint)=>{
  const [x,y,z]=position.map((v,i)=>isPoint?v:v-origin[i]);
  const w=isPoint?1:0;
  const clip=[0,1,2,3].map(i=>m[i]*x+m[4+i]*y+m[8+i]*z+m[12+i]*w);
  return [(clip[3]+clip[0])*width/2,(clip[3]-clip[1])*height/2,-clip[2]*1000,clip[3]];
 };
 return [...column(face(-34+68/160,50,0),false),...column(face(-34,50-100/220,0),false),
  ...column(face(-34,50,70/160),false),...column(origin,true)];
}

export function projectArmyPoint(m,w,h,[x,y,z]){
 if(!m)return null;
 const depth=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
 if(!(depth>0&&depth<5.55))return null;
 return {
  x:(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*depth)*w*.5,
  y:(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*depth)*h*.5,
  depth:(m[2]*x+m[6]*y+m[10]*z+m[14])*depth
 };
}

function contains(quad,x,y,slop){
 let direction=0;
 for(let i=0;i<quad.length;i++){
  const a=quad[i],b=quad[(i+1)%quad.length],dx=b.x-a.x,dy=b.y-a.y;
  const cross=dx*(y-a.y)-dy*(x-a.x);
  if(Math.abs(cross)<=slop*Math.hypot(dx,dy))continue;
  if(direction&&direction!==Math.sign(cross))return false;
  direction=Math.sign(cross);
 }
 return true;
}

function cardPose(u,time,reduced,entry){
 const down=!u.hp,q=down?(reduced?1:limit((time-u.downAt)/.72)):0;
 const cast=u.pending,charge=cast?limit((time-cast.started)/(cast.hit-cast.started)):0;
 const recoil=reduced?0:limit(1-(time-u.hitAt)*9);
 const toward=cast?Math.sign(cast.target.x-u.x)||1:u.side===0?1:-1;
 const close=cast?.event.melee,windup=reduced?0:Math.sin(charge*Math.PI);
 const forward=down?u.lean*q*37:windup*toward*(close?20:9);
 const arrival=(1-entry)**2;
 const x=u.x+forward+u.lean*recoil*6+(u.side?1:-1)*arrival*52;
 const bob=reduced?0:Math.sin(time*5.5+u.index*.79)*2.4;
 const z=down?mix(55,12,q):57+bob+windup*(close?12:5)+recoil*3+arrival*38;
 return {x,y:u.y,z,q,yaw:(u.side===0?-.12:.12)+toward*charge*(close?.35:.12),
  pitch:down?-q*1.5:recoil*.18,charge,recoil,close};
}

function standingCard(g,u,time,scale,selected,reduced,entry){
 const {x,y,z,q,yaw,pitch,charge,recoil,close}=cardPose(u,time,reduced,entry);
 if(q>=1)return;
 const tint=team[u.side];
 const fear=!reduced&&u.scaredUntil>time?Math.sin(time*29)*.17:0;
 const alpha=Math.min(1,1-q*.93),roll=reduced?0:-Math.sin(charge*Math.PI)*(u.side===0?1:-1)*(close?.24:.12)+u.lean*recoil*.22+fear;
 const w=77,h=w*11/8,c=Math.cos(yaw),s=Math.sin(yaw),p=Math.cos(pitch),t=Math.sin(pitch),r=Math.cos(roll),v=Math.sin(roll);
 const face=(a,b,d=0)=>{
  // Scale the 68 by 100 artwork and hit area with the card body.
  const horizontal=a*w/68,vertical=b*h/100;
  const rx=c*horizontal-s*d,ry=s*horizontal+c*d,rz=t*ry+p*vertical;
  return [x+(r*rx+v*rz)*scale,y+(p*ry-t*vertical)*scale,z+(r*rz-v*rx)*scale];
 };
 const quad=(left,right,bottom,top,depth)=>[face(left,top,depth),face(right,top,depth),face(right,bottom,depth),face(left,bottom,depth)];
 if(!q){
  g.surface([[x-30,y-17,.6],[x+25,y-17,.6],[x+32,y+10,.6],[x-25,y+20,.6]],'#060b17',{alpha:.45});
  g.ring(x,y,1,30,27,.7,tint,{segments:10,light:.8,alpha:.85});
  if(entry>.52&&entry<1){
   const land=(entry-.52)/.48,radius=25+land*26;
   g.ring(u.x,u.y,2,radius,radius-2,1,tint,{segments:12,light:1,alpha:1-land});
  }
  if(selected)g.ring(x,y,2,42,36,2,'#f0fff9',{segments:12,light:1,alpha:.92});
  if(u.captain)g.ring(x,y,2,38,33,1.5,'#ffcc6d',{segments:12,light:1,alpha:.90});
 }
 if(u.hp){
  if(u.marked)g.pyramid(x,y+6,z+60,11,11,14,'#ff82ca',{yaw:time*2,light:1});
  if(u.pending?.event.signature){
   const color=moveArts[u.pending.event.art]?.color||tint;
   g.ring(x,y,z+52,8+12*charge,6+12*charge,2,color,{segments:9,yaw:time*4,pitch:time,light:1});
  }
 }
 return {face,alpha,quad:quad(-34,34,-50,50,0)};
}

function bladeArc(g,cast,q){
 const {unit,target,event,timing}=cast,art=moveArts[event.art]||moveArts.saw;
 const progress=limit((q-.25)/(timing.at-.25));
 const fade=(1-limit((q-timing.at)/(1-timing.at)))**1.2;
 if(progress<=0||fade<.03)return;
 const x=unit.x,y=unit.y,face=Math.atan2(target.y-y,target.x-x);
 const reach=event.signature?80:59,span=(event.signature?2.8:2.1)*progress;
 const segments=event.signature?9:6,lead=face+.9;
 function point(i,offset,z){
  const a=lead-span*(1-i/segments),r=reach+offset;
  return [x+Math.cos(a)*r,y+Math.sin(a)*r,z+Math.sin(a-face)*18];
 }
 for(let i=0;i<segments;i++){
  const low=point(i,-12,28),tip=point(i,8,40),nextTip=point(i+1,8,40);
  g.surface([low,tip,nextTip,point(i+1,-12,28)],art.color,{light:1,alpha:.61*fade});
  g.beam(tip,nextTip,4.5,'#fff3ed',{light:1,alpha:.84*fade});
 }
 if(event.signature)g.ring(unit.x,unit.y,3,reach,reach-3,2,art.color,{segments:12,alpha:.36*fade,light:1});
}

function castTrail(g,cast,q){
 const {unit,target,event,timing}=cast,art=moveArts[event.art]||moveArts.prism;
 const p=limit((q-.06)/(timing.at-.06)),fade=1-limit((q-timing.at)/(1-timing.at));
 const a=[unit.x,unit.y,42],b=[target.x,target.y,47];
 const v=[mix(a[0],b[0],p),mix(a[1],b[1],p),mix(a[2],b[2],p)];
 if(p<1){
  const lead=Math.max(0,p-.19),tail=[mix(a[0],b[0],lead),mix(a[1],b[1],lead),mix(a[2],b[2],lead)];
  if(art.shape==='gear'){
   g.ring(...v,event.signature?19:12,4,4,art.color,{segments:12,yaw:p*18,pitch:1.4,light:1,teeth:true});
  }else if(art.shape==='wave'){
   for(const side of [-1,0,1])g.beam([tail[0],tail[1]+side*8,tail[2]],[v[0],v[1]+side*19,v[2]+(1-Math.abs(side))*11],5,art.color,bright);
  }else g.pyramid(...v,event.signature?19:12,10,14,art.color,{yaw:p*8,pitch:.7,light:1});
  g.beam(tail,v,event.signature?7:4,'#f5fcff',{light:1,alpha:.75});
 }else{
  const radius=(1-fade)*(event.signature?54:27)+9;
  g.ring(b[0],b[1],4,radius,Math.max(1,radius-3),1.3,art.color,{segments:9,alpha:fade,light:1});
  g.beam([b[0],b[1],11],b,fade*6,art.color,{light:1,alpha:fade});
 }
}

function markSignatureTarget(g,cast,q){
 const {unit,target,timing}=cast;
 if(!target.hp||q>=timing.at)return;
 const charge=limit(q/timing.at),radius=mix(55,24,charge);
 const color=moveArts[cast.event.art]?.color||team[unit.side],alpha=.30+.55*charge;
 g.ring(target.x,target.y,3,radius,radius-2.5,1,color,{segments:12,light:1,alpha});
 const dx=target.x-unit.x,dy=target.y-unit.y,distance=Math.hypot(dx,dy);
 if(distance<80)return;
 const dxn=dx/distance,dyn=dy/distance;
 for(let i=0;i<2;i++){
  const t=(.19+i*.22)+charge*.22,x=unit.x+t*dx,y=unit.y+t*dy;
  g.surface([[x+dxn*8,y+dyn*8,5],[x-dxn*5-dyn*5,y-dyn*5+dxn*5,5],
   [x-dxn*5+dyn*5,y-dyn*5-dxn*5,5]],color,{light:1,alpha});
 }
}

function burst(g,fx,time){
 const q=limit((time-fx.at)/fx.life);
 if(q>=1)return;
 const {x=fx.unit.x,y=fx.unit.y}=fx,contact=fx.kind==='contact';
 const color=fx.art?(moveArts[fx.art]?.color||'#ead8ff'):
  fx.kind==='ko'?team[fx.unit.side]:fx.kind==='heal'?'#95ffd0':fx.kind==='shield'?'#7dbcff':'#e0a3ff';
 const fade=(1-q)**1.4,r=(fx.kind==='ko'?68:contact?62+fx.force*.05:40)*q+8;
 if(fx.kind==='shield'||fx.kind==='heal'){
  const radius=24+Math.sin(q*Math.PI)*12;
  g.ring(x,y,12+q*83,radius,radius-2,2,color,{segments:12,light:1,alpha:fade});
  if(fx.kind==='shield')g.ring(x,y,17+q*80,radius-3,radius-5,2,'#edfaff',{segments:12,light:1,alpha:fade*.7});
  return;
 }
 g.ring(x,y,2+r*.10,r,Math.max(1,r-3),2,color,{segments:12,light:1,alpha:fade});
 if(fx.impactShare>=.15||fx.kind==='ko'){
  const weight=fx.kind==='ko'?1:fx.impactShare;
  for(let i=0;i<4;i++){
   const a=(i+.5)*tau/4,dx=Math.cos(a),dy=Math.sin(a);
   const end=r+(1-q)*(12+22*weight);
   g.beam([x+dx*r,y+dy*r,17],[x+dx*end,y+dy*end,25+q*18],2.5,color,{light:1,alpha:fade});
  }
 }
 for(let i=0;i<(fx.kind==='ko'?10:5);i++){
  const a=i*2.399+fx.at,c=Math.cos(a),s=Math.sin(a);
  const z=42+Math.sin(q*Math.PI)*(33+i*7)-q*23;
  const side=(5+i%3)*(1-q*.45);
  g.box(x+c*r,y+s*r,z,side,2,side,i%4===0?'#fff':color,{yaw:a,pitch:q*2,light:1,alpha:fade});
 }
}

export function createArmyWorld(container,coverSource){
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
 const graphicsNotice=document.createElement('p');
 graphicsNotice.className='scene-graphics-note';graphicsNotice.setAttribute('role','status');
 const draw=rendererFor(canvas,{onGraphicsChange(state){updateGraphicsNotice(graphicsNotice,state);}});
 if(!draw)return null;
 draw.canvas.className='army-canvas';container.prepend(draw.canvas,graphicsNotice);
 updateGraphicsNotice(graphicsNotice,draw.graphicsState);
 const printLayer=document.createElement('div');
 printLayer.className='army-prints';printLayer.setAttribute('aria-hidden','true');
 const fxCanvas=document.createElement('canvas');
 fxCanvas.className='army-canvas army-effects';fxCanvas.setAttribute('aria-hidden','true');
 const fxDraw=rendererFor(fxCanvas);
 draw.canvas.after(printLayer);
 if(fxDraw){fxDraw.canvas.className=fxCanvas.className;printLayer.after(fxDraw.canvas);}
 const floor=createGeometry(),cards=createGeometry(),effects=createGeometry();
 let hadEffects=false,mapKey='',projection,viewWidth=0,viewHeight=0,cameraStamp='',rotation;
 const targets=new Map(),prints=new Map();
 function printFor(unit){
  if(prints.has(unit))return prints.get(unit);
  const element=document.createElement('div'),rarity=cardRarity(unit);
  element.className='army-print-plane';element.dataset.cardRarity=rarity.id;
  element.innerHTML='<div class="army-paper card-stock" data-finish="'+(unit.finish||'standard')+'">'+cardStockEdges+
   '<div class="army-print-back gd-card-back">'+cardBackMark(unit,rarity)+'</div>'+
   playableCard(unit,coverSource,{live:true,eager:true,classes:'army-print-front'})+'</div>';
  printLayer.append(element);
  const print={element,paper:element.firstElementChild,vital:element.querySelector('[data-vital]'),hp:null};
  prints.set(unit,print);return print;
 }
 function prepare(teams){
  const current=new Set(teams.flat());
  for(const [unit,print] of prints)if(!current.has(unit)){print.element.remove();prints.delete(unit);}
  for(const unit of current)printFor(unit);
 }
 const project=point=>projectArmyPoint(projection,viewWidth,viewHeight,point);
 function cardAt(x,y,slop=0){
  let closest=null,depth=Infinity;
  for(const [unit,area] of targets){
   if(area.depth<depth&&contains(area.quad,x,y,slop)){closest=unit;depth=area.depth}
  }
  return closest;
 }
 function render({key,map,backdrop,teams,time,casts=[],bursts=[],view,selected,reduced=false,deploymentTime=null}){
  const terrain=key+':'+backdrop;
  if(mapKey!==terrain){arenaGeometry(floor,map,backdrop);mapKey=terrain}
  const width=container.clientWidth,height=container.clientHeight;
  if(!width||!height)return;
  const software=draw.kind==='software';
  const {zoom,x,y}=view,stamp=[key,width,height,zoom,x,y,draw.kind].join('|');
  if(cameraStamp!==stamp){
   viewWidth=width;viewHeight=height;cameraStamp=stamp;
   const dpr=software?Math.min(.94,680/width):Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1250000/(width*height)));
   const w=width<525?1160:1240,h=w*height/width;
   const pixelsX=Math.round(width*dpr),pixelsY=Math.round(height*dpr);
   for(const canvas of [draw.canvas,fxDraw?.canvas])if(canvas&&(canvas.width!==pixelsX||canvas.height!==pixelsY)){
    canvas.width=pixelsX;canvas.height=pixelsY;
   }
   const projectedDepth=(map.depth+68)*2*Math.cos(armyCameraPitch);
   const framing=Math.min(1,h*.81/(projectedDepth+92));
   rotation=armyOrbit(armyCameraPitch,0,zoom*framing);
   projection=viewMatrix({width:w,height:h,origin:[x,y,18],center:[w*.5,h*.57],vanish:[w*.5,h*.42],lens:1760,rot:rotation});
  }
  cards.reset();effects.reset();targets.clear();
  const scale=width<525?1.25:1.08;
  const active=teams.flat();
  if(prints.size!==active.length||active.some(unit=>!prints.has(unit)))prepare(teams);
  for(const unit of active){
   const entry=reduced||deploymentTime===null?1:limit((deploymentTime-unit.index*.045)/.60);
   const pose=standingCard(cards,unit,time,scale,unit===selected,reduced,entry),print=prints.get(unit);
   print.element.hidden=!pose;
   if(!pose)continue;
   const quad=pose.quad.map(project);
   if(!quad.every(Boolean)){print.element.hidden=true;continue;}
   const depth=quad.reduce((sum,p)=>sum+p.depth,0)/4;
   print.paper.style.transform='matrix3d('+armyPrintMatrix(projection,width,height,pose.face).join(',')+')';
   print.element.style.zIndex=String(Math.round(10000-depth*10000));
   print.element.style.opacity=String(pose.alpha);
   if(print.hp!==unit.hp){
    print.hp=unit.hp;print.vital.textContent=stat(unit.hp)+' / '+stat(unit.maxHp);
    print.element.style.setProperty('--hp',100*unit.hp/unit.maxHp+'%');
   }
   if(unit.hp)targets.set(unit,{quad,depth,x:(quad[0].x+quad[1].x)/2,y:Math.min(quad[0].y,quad[1].y)});
  }
  let full=0;
  const order=casts.slice().sort((a,b)=>Number(!!b.event.visual||!!b.event.cinematic)-Number(!!a.event.visual||!!a.event.cinematic));
  for(const cast of order){
   const q=(time-cast.started)/cast.length;
   if(q<0||q>=1)continue;
   if(!reduced&&cast.event.signature&&full<(software?1:4)){
    markSignatureTarget(effects,cast,q);
    paintArmyCast(effects,fxDraw||draw,rotation,cast,q);full++;
   }else if(!cast.event.melee)castTrail(effects,cast,q);
   if(cast.event.melee)bladeArc(effects,cast,q);
  }
  if(!reduced)for(const fx of bursts)burst(effects,fx,time);
  draw.render(projection,fxDraw?[floor,cards]:[floor,cards,effects],undefined,software?floor:null);
  const hasEffects=Boolean(order.length||bursts.length);
  if(hasEffects||hadEffects)fxDraw?.render(projection,[effects]);
  hadEffects=hasEffects;
 }
 return {render,prepare,get software(){return draw.kind==='software';},cardAt,locate:unit=>targets.get(unit),project,
  dispose(){draw.dispose(true);draw.canvas.remove();fxDraw?.dispose(true);fxDraw?.canvas.remove();graphicsNotice.remove();printLayer.remove();prints.clear();targets.clear()}};
}
