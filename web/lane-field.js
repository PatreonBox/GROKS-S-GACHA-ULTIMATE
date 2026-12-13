import {laneCard,laneLength} from './lane-battle.js';
import {backdropSource} from './army-battle.js';
import {cardImageSources} from './level-art.js';
import {cardStockEdges} from './card-print.js';
import {playableCard} from './card-frame.js';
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
 function drawCards(units,x,w,base,height,tick){
  const live=new Set(units);
  for(const [u,p] of cards)if(!live.has(u)){p.element.remove();cards.delete(u)}
  // Fan out teammates on screen without separating their hit positions.
  const edge=[-Infinity,-Infinity];
  const progress=u=>u.side?laneLength-u.x:u.x;
  for(const u of units.slice().sort((a,b)=>progress(b)-progress(a))){
   const center=x(u.x),dir=u.side?-1:1;
   const offset=Math.min(height*.78,Math.max(0,edge[u.side]+height*.145+center*dir));
   edge[u.side]=offset-center*dir;
   const cx=center-offset*dir;
   const ch=height*(u.boss?1.22:1),cw=ch*8/11;
   let p=cards.get(u);
   if(cx<-cw||cx>w+cw){if(p)p.element.hidden=true;continue}
   if(!p)p=mount(u);
   const el=p.element;
   if(el.hidden)el.hidden=false;
   const strike=Math.max(0,1-(tick-(u.fire??-20))/6);
   const hurt=u.hit>0&&tick-u.hit<3;
   if(p.hp!==u.hp){
    p.hp=u.hp;p.vital.textContent=stat(u.hp);p.bar.style.transform='scaleX('+u.hp/u.maxHp+')';
    el.style.setProperty('--hp',100*u.hp/u.maxHp+'%');
   }
   // Translate on X only during a lunge. The DOM transform and contact shadow
   // share the same baseline for ranged, close-range and boss units.
   const left=cx-cw/2+dir*strike*cw*.09;
   el.style.transform='translate3d('+left+'px,'+(base-ch+1)+'px,0) scale('+ch/220+')';
   const z=u.boss?3000:Math.max(1,Math.round((u.side?laneLength-u.x:u.x)-offset));
   if(p.z!==z){el.style.zIndex=z;p.z=z}
   if(p.strike!==strike){
    p.paper.style.transform='skewX('+(-dir*strike*5)+'deg) rotateY('+dir*(9+strike*10)+'deg)';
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
   const key=f.at+'/'+f.to+'/'+f.side;
   const prior=hits.get(key);
   if(prior){prior.damage+=f.damage;prior.bounty+=f.bounty;prior.ko||=f.ko;prior.signature||=f.signature;prior.count++}
   else hits.set(key,{...f,count:1});
  }
  for(const f of hits.values()){
   const from=x(f.from),to=x(f.to),age=tick-f.at,t=age/9,dir=f.side?-1:1;
   if(Math.min(from,to)>w+100||Math.max(from,to)<-100)continue;
   const y=base-height*.55,accent=moveArts[f.art]?.color||accents[f.side],cx=to-dir*height*.27;
   g.globalAlpha=1-t;
   if(f.ranged&&age<4){
    const head=from+(cx-from)*Math.min(1,(age+1)/3);
    g.strokeStyle=accent;g.lineWidth=7;g.beginPath();g.moveTo(from,y);g.lineTo(head,y);g.stroke();
    g.strokeStyle='white';g.lineWidth=2;g.stroke();g.fillStyle='white';g.fillRect(head-5,y-5,10,10);
   }else if(!f.ranged&&age<4){
    g.beginPath();g.moveTo(cx-dir*height*.23,y-height*.3);
    g.quadraticCurveTo(cx+dir*height*.36,y,cx-dir*height*.06,y+height*.25);
    g.strokeStyle=accent;g.lineWidth=7;g.stroke();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();
   }
   if(f.ranged&&age<2)continue;
   if(f.signature){
    g.save();g.translate(cx,y);g.rotate(t*2);
    for(let j=0;j<2;j++){
     const r=height*(.17+t*.52)*(1-.3*j);
     g.rotate(Math.PI*.25);g.strokeStyle=j?'white':accent;g.lineWidth=4-j*2;g.strokeRect(-r,-r,r*2,r*2);
    }
    g.restore();
   }
   const n=f.ko||f.signature?16:7;
   for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n+f.at,r=height*(.08+t*(f.ko?.77:.41))*(i%2?.7:1);
    g.fillStyle=i%3?accent:'#fff';
    g.fillRect(cx+r*Math.cos(a),y+r*Math.sin(a)+12*t*t,4+4*(1-t),4+4*(1-t));
   }
   const label=f.bounty?'+'+f.bounty+' GD':'−'+stat(f.damage)+(f.count>1?' · '+f.count+' hits':'');
   const tx=limit(to,42,w-42),ty=Math.max(64,y-height*.69-age*3);
   g.lineWidth=4;g.strokeStyle='#06061d';g.fillStyle=f.bounty?'#ffe352':'#fff';
   g.strokeText(label,tx,ty);g.fillText(label,tx,ty);
  }
  g.globalAlpha=1;
 }

 function draw(s,series,tower,chapter){
  if(closed||!canvas.clientWidth)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2,2350/w);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=fx.width=Math.round(w*ratio);canvas.height=fx.height=Math.round(h*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);sparks.setTransform(ratio,0,0,ratio,0,0);lastScene='';
  }
  background(series);
  // On a narrow screen, keep the home tower in sight before the first deployment.
  const target=s?.units.length?Math.max(...s.units.map(u=>u.x)):0;
  if(follow&&!wide)focus+=limit(target+65-focus,-22,22);
  span=wide?2240:limit(w/h*435,690,1450);
  const mid=wide?960:limit(focus,span/2-150,laneLength+150-span/2);
  const x=a=>(a-mid)*w/span+w*.5;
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
  if(preview?.id!==part.row[0])preview={...laneCard(part),boss:true,side:1};
  preview.x=laneLength-(w<650?480:270);
  const group=s?[...s.units,...s.enemies.slice(0,s.next).filter(u=>u.hp)]:[preview];
  const height=Math.min(h*.44,limit(171*size,wide?62:90,210));
  drawCards(group,x,w,base,height,s?.tick||0);
  effects(s?.effects||[],s?.tick||0,x,w,h,base,height);
 }
 return {draw,move,autopan(full=false){wide=full;focus=0;follow=true;redraw()},dispose(){
  closed=true;texture.onload=null;
  if(backdrop)backdrop.img.onerror=backdrop.img.onload=null;
  cards.clear();layer.replaceChildren();
 }};
}
