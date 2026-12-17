import {contactTicks,laneMove} from './lane-feedback.js';
import {combatEffects,combatTraceContact,prepareArenaSprites} from './combat-fx.js';
import {activeRivals,laneCard,laneLength,laneHz} from './lane-battle.js';
import {backdropSource} from './army-battle.js';
import {cardImageSources} from './level-art.js';
import {cardFace,cardStockEdges} from './card-print.js';
import {playableCard} from './card-frame.js';
import {difficulties} from './drop-access.js';
import {cardRarity} from './card-rarity.js';
import {moveArts} from './combat-arts.js';
import {stat} from './card-economy.js';
import {drawDrillBlock} from './drill-block.js';

const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
const accents=['#62fff8','#ff6075'];

// Project the supplied block mesh once, keeping its white bevel around the blue face.
function floorBlock(texture){
 const tile=document.createElement('canvas'),size=224;
 tile.width=tile.height=size;
 const g=tile.getContext('2d');
 g.fillStyle='#041331';g.fillRect(0,0,size,size);
 drawDrillBlock({surface(points,color){
  if(points.some(p=>p[1]<.9))return;
  g.beginPath();
  for(const [x,,z] of points)g.lineTo(x,size-z);
  g.closePath();g.fillStyle=g.strokeStyle=color;g.fill();g.stroke();
  if(texture&&color==='#083572'){
   g.save();g.clip();g.drawImage(texture,0,0,size,size);g.restore();
  }
 }},112,0,112,219,2,219,false,false,{colors:['#c9f4ff','#083572','#ffffff']});
 return tile;
}

export function createLaneField(canvas,coverSource,redraw){
 const stage=canvas.parentElement,layer=stage.querySelector('.lane-prints'),fx=stage.querySelector('.lane-effects');
 let arena;
 const played=new WeakSet(),landed=new WeakSet(),motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let lastDraw=0,origin;
 const ctx=canvas.getContext('2d'),sparks=fx.getContext('2d'),cards=new Map();
 let world,portrait,evil,homeLevel,awayLevel,backdrop,preview,closed=false,road=floorBlock(),lastScene='',hadEffects=false;
 let focus=0,follow=true,wide=true,span=2240,drag;
 const texture=new Image();
 texture.onload=()=>{if(!closed){road=floorBlock(texture);lastScene='';redraw()}};
 texture.src='/army-art/gd-block.png';
 import('/lane-world.js').then(module=>{
  if(closed)return;
  world=module;lastScene='';redraw();
 }).catch(()=>{if(!closed)redraw()});

 function background(series){
  const id=series.stages[2].row[0];
  if(backdrop?.id===id)return;
  if(backdrop)backdrop.img.onload=backdrop.img.onerror=null;
  const img=new Image(),sources=cardImageSources(id,'arena',coverSource(id));
  backdrop={id,img};
  const set=src=>{
   if(!closed&&backdrop.img===img)canvas.style.backgroundImage='linear-gradient(#080b2bb0, #12103444 40%, #0c102da6 86%),url("'+src+'")';
  };
  set(backdropSource(series.backdrop));
  img.decoding='async';
  img.onload=()=>set(img.src);
  img.onerror=()=>{if(!closed&&backdrop.img===img&&sources.length)img.src=sources.shift()};
  img.src=sources.shift();
 }
 function move(delta){
  wide=false;follow=false;focus=limit(focus+delta,0,laneLength);redraw();
 }
 canvas.addEventListener('pointerdown',e=>{
  drag={x:e.clientX};
  canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=drag.x-e.clientX;
  if(Math.abs(dx)<1)return;
  drag.x=e.clientX;move(dx*span/canvas.clientWidth);
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null});

 // Use the same layered print, finish and local/high-res art fallbacks as the collection.
 // Only the front and stock edges can face this camera.
 function mount(unit){
  const element=document.createElement('div');
  element.className='army-print-plane'+(unit.boss?' lane-boss':'');
  element.style.setProperty('--lane-emblem','url('+cardFace(difficulties[Math.min(10,unit.tier)])+')');
  element.style.setProperty('--side',unit.boss?'#ffd83f':accents[unit.side]);
  element.dataset.cardRarity=cardRarity(unit).id;
  element.innerHTML='<div class="army-paper card-stock" data-finish="'+(unit.finish||'standard')+'">'+cardStockEdges+
   playableCard(unit,coverSource,{live:true,eager:true,classes:'army-print-front'})+'</div>'+
   '<div class="lane-bar"><i></i></div>'+(unit.boss?'<img class="lane-crown" src="/assets/ui/crown.webp" alt="">':'');
  layer.append(element);
  const print={element,paper:element.firstElementChild,vital:element.querySelector('[data-vital]'),bar:element.querySelector('.lane-bar i')};
  cards.set(unit,print);
  return print;
 }
 function snapshot(){
  for(const [u,p] of cards)p.oldX=u.x;
 }
 function drawCards(units,x,w,base,height,tick,fraction,dt,list){
  const live=new Set(units),pendingDamage=new Map(),reduced=motion?.matches;
  // A dying card stays in its last visible slot through the projectile's
  // flight. This is visual only. It is already gone from the simulation.
  for(const f of list){
   if(f.label)continue;
   const source=cards.get(f.source),victim=cards.get(f.victim);
   const contact=f.at+contactTicks(f);
   if(source&&(!source.shot||source.shot.at<f.at))source.shot=f;
   if(victim){
    if(f.ko)victim.fall=contact;
    if(tick>=contact)victim.hit=Math.max(victim.hit??0,contact);
    else pendingDamage.set(victim,(pendingDamage.get(victim)||0)+f.damage);
   }
  }
  for(const [u,p] of cards)if(!live.has(u)){
   const fade=(tick-p.fall)/(reduced?2:6);
   if(!list.length||p.fall==null||fade>=1){p.element.remove();cards.delete(u);continue}
   if(fade>=0){
    p.element.style.opacity=1-fade;
    p.element.classList.toggle('is-hit',fade<.34);
    if(!reduced)p.paper.style.transform='rotateZ('+((u.side?1:-1)*fade*25)+'deg) scale('+(1-.32*fade)+')';
   }
  }
  // Fan out teammates on screen without separating their hit positions.
  const edge=[-Infinity,-Infinity];
  const progress=u=>u.side?laneLength-u.x:u.x;
  for(const u of units.slice().sort((a,b)=>progress(b)-progress(a))){
   let p=cards.get(u);
   const old=p?.oldX??u.x,center=x(old+(u.x-old)*fraction),dir=u.side?-1:1;
   const gap=Math.min(height*.78,Math.max(0,edge[u.side]+height*.145+center*dir));
   edge[u.side]=gap-center*dir;
   const offset=p?.gap==null?gap:p.gap+(gap-p.gap)*(1-Math.exp(-dt*19));
   const cx=center-offset*dir;
   const ch=height*(u.boss?1.22:1),cw=ch*8/11;
   if(cx<-cw||cx>w+cw){if(p)p.element.hidden=true;continue}
   if(!p)p=mount(u);
   p.gap=offset;
   const el=p.element;
   if(el.hidden)el.hidden=false;
   const hitAge=tick-(p.hit??-20),hurt=hitAge>=0&&hitAge<3;
   const visibleHp=Math.min(u.maxHp,u.hp+(pendingDamage.get(p)||0));
   if(p.hp!==visibleHp){
    p.hp=visibleHp;p.vital.textContent=stat(visibleHp);p.bar.style.transform='scaleX('+visibleHp/u.maxHp+')';
    el.style.setProperty('--hp',100*visibleHp/u.maxHp+'%');
   }
   const t=p.shot?(tick-p.shot.at)/contactTicks(p.shot):2;
   const lunge=t<1?Math.sin(t*Math.PI/2)**2:Math.max(0,2-t)**2;
   const recoil=hitAge<4?Math.sin(Math.PI*hitAge/4):0;
   const strike=reduced?0:lunge*(p.shot?.ranged ? .58 : 1)-recoil*.63;
   p.cx=cx+dir*strike*cw*.12;
   const left=p.cx-cw/2;
   if(p.left!==left||p.base!==base||p.height!==ch){
    el.style.transform='translate3d('+left+'px,'+(base-ch+1)+'px,0) scale('+ch/220+')';
    p.left=left;p.base=base;p.height=ch;
   }
   const z=u.boss?3000:Math.max(1,Math.round(progress(u)-offset));
   if(p.z!==z){el.style.zIndex=z;p.z=z}
   const state=u.shield?'ward':u.marked||u.weak?'marked':u.fury?'charged':'';
   if(state!==p.state){el.dataset.status=state;p.state=state}
   if(p.strike!==strike){
    p.paper.style.transform='skewX('+(-dir*strike*7)+'deg) rotateY('+dir*(9+strike*10)+'deg)';
    p.strike=strike;
   }
   if(p.hurt!==hurt){el.classList.toggle('is-hit',hurt);p.hurt=hurt}
  }
 }
 function effects(list,tick,x,w,h,base,height){
  if(!list.length&&!hadEffects)return;
  sparks.clearRect(0,0,w,h);hadEffects=!!list.length;
  const g=sparks;
  g.textAlign='center';g.font='normal '+limit(height*.15,13,24)+'px "Kingdom Print",sans-serif';
  const hits=new Map();
  for(const f of list){
   const from=cards.get(f.source)?.cx??x(f.from),to=cards.get(f.victim)?.cx??x(f.to);
   const age=tick-f.at,delay=contactTicks(f);
   if(Math.min(from,to)>w+100||Math.max(from,to)<-100)continue;
   const y=base-height*.52,a={x:from,y},b={x:to,y};
   if(!played.has(f)&&age<delay){
    played.add(f);
    arena??=combatEffects(stage,{lane:true});
    const move=laneMove(f),travel=delay*1000/laneHz;
    if(f.signature)arena?.cast(a,b,move,{duration:780,at:travel/780},height*.68);
    else arena?.launch(a,b,move,travel/combatTraceContact);
   }
   if(age<delay)continue;
   if(!landed.has(f)&&age-delay<5){
    landed.add(f);
    arena??=combatEffects(stage,{lane:true});
    if(!f.label||f.kind==='shield'||f.kind==='heal')arena?.impact(b,laneMove(f),height*.68,a);
   }
   const key=(f.at+delay)+'/'+Math.round(f.to/55)+'/'+f.side+'/'+(f.label||'');
   const prior=hits.get(key);
   if(prior&&!f.label){
    prior.damage+=f.damage;prior.bounty+=f.bounty||0;prior.ko||=f.ko;prior.signature||=f.signature;
   }else hits.set(key,{...f,delay,tx:to,bounty:f.bounty||0});
  }
  const printed=new Map();
  for(const f of hits.values()){
   const age=tick-f.at-f.delay,t=age/((f.signature?21:12)-f.delay),tx=limit(f.tx,55,w-55);
   const key=Math.round(tx/110),row=printed.get(key)||0;
   if(row>=3)continue;
   printed.set(key,row+1);
   g.globalAlpha=limit((1-t)*2,0,1);
   const label=f.label||(f.bounty?'+'+f.bounty+' GD':f.shield&&!f.damage?'Blocked':'−'+stat(f.damage));
   const ty=Math.max(55,base-height*1.12-age*2.4-row*24);
   g.lineWidth=4;g.strokeStyle='#06061d';g.fillStyle=f.label?'#80ffe0':f.bounty?'#ffe352':f.signature?moveArts[f.art]?.color||'#affaff':'#fff';
   g.strokeText(label,tx,ty,170);g.fillText(label,tx,ty,170);
  }
  g.globalAlpha=1;
 }

 function draw(s,series,tower,chapter,subtick=0){
  if(closed||!canvas.clientWidth)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2,2350/w);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=fx.width=Math.round(w*ratio);canvas.height=fx.height=Math.round(h*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);sparks.setTransform(ratio,0,0,ratio,0,0);lastScene='';
  }
  background(series);
  // On a narrow screen, keep the home tower in sight before the first deployment.
  const now=performance.now(),dt=limit((now-lastDraw)/1000,0,.1);lastDraw=now;
  const fraction=limit(subtick,0,1),tick=(s?.tick||0)+subtick;
  const target=s?.units.length?Math.max(...s.units.map(u=>{
   const old=cards.get(u)?.oldX??u.x;return old+(u.x-old)*fraction;
  })):0;
  if(follow&&!wide)focus+=limit((target+65-focus)*(1-Math.exp(-dt*12)),-440*dt,440*dt);
  span=wide?2240:limit(w/h*435,690,1450);
  const mid=wide?960:limit(focus,span/2-150,laneLength+150-span/2);
  const x=a=>(a-mid)*w/span+w*.5;
  const zero=x(0);
  if(arena&&origin!==zero)arena.shift(zero-origin);
  origin=zero;
  const size=limit(w/span,.35,1.45),base=Math.round(h*.82);
  const away=Math.min(5,1+Math.floor((series.challenge.tier+chapter)/3));
  if(world&&(homeLevel!==tower||awayLevel!==away)){
   homeLevel=tower;awayLevel=away;
   portrait=world.towerPortrait(tower,false);evil=world.towerPortrait(away,true);
  }
  const scene=[w,h,mid,span,away,tower,follow].join('/');
  if(lastScene!==scene){
   lastScene=scene;
   stage.dataset.camera=wide?'wide':follow?'follow':'pan';
   canvas.style.backgroundPosition=(mid/laneLength*100)+'% center';
   ctx.clearRect(0,0,w,h);
   const block=Math.ceil(Math.max(h-base,Math.min(96,102*size)));
   for(let i=Math.round(x(-280))%block-block;i<w;i+=block)ctx.drawImage(road,i,base,block,block);
   for(let i=0;i<2;i++){
    const cx=wide&&w<650?(i?w-36:36):x(i?laneLength:0),level=i?away:tower,pic=i?evil:portrait;
    if(cx<-180||cx>w+180)continue;
    const th=Math.min(h*(.56+.032*level),475*size,wide?w*.32:Infinity),tw=th*4/7;
    ctx.save();ctx.translate(cx,base+th*.006);
    ctx.shadowColor=i?'#ff4365':'#27fff7';ctx.shadowBlur=9;
    if(pic)ctx.drawImage(pic,-tw/2,-th,tw,th);
    else{
     ctx.fillStyle=i?'#5f2c53':'#dfceae';ctx.fillRect(-tw*.27,-th*.68,tw*.54,th*.68);
     ctx.fillStyle=i?'#ed3956':'#29e7ea';ctx.beginPath();ctx.moveTo(-tw*.42,-th*.67);ctx.lineTo(0,-th*.96);ctx.lineTo(tw*.42,-th*.67);ctx.fill();
    }
    ctx.restore();
   }
  }
  const part=series.stages[chapter];
  if(preview?.id!==part.row[0])preview={...laneCard(part,undefined,false),boss:true,side:1};
  preview.x=laneLength-(w<650?480:270);
  const group=s?[...s.units,...activeRivals(s)]:[preview];
  const height=Math.min(h*.44,limit(171*size,wide?62:90,210));
  drawCards(group,x,w,base,height,tick,fraction,dt,s?.effects||[]);
  if(!s&&arena){arena.stop();arena=null}
  effects(s?.effects||[],tick,x,w,h,base,height);
 }
 return {draw,move,snapshot,prepare:prepareArenaSprites,autopan(full=false){wide=full;focus=0;follow=true;redraw()},dispose(){
  arena?.stop();closed=true;texture.onload=null;
  if(backdrop)backdrop.img.onerror=backdrop.img.onload=null;
  cards.clear();layer.replaceChildren();
 }};
}
