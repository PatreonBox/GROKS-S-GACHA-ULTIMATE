import {laneLength} from './lane-battle.js';
import {backdropSource} from './army-battle.js';

const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
export function createLaneField(canvas,coverSource,redraw){
 const ctx=canvas.getContext('2d',{alpha:true});
 const cards=new Map(),images=new Map(),road=document.createElement('canvas');
 let world,portrait,evil,homeLevel,awayLevel,key,closed=false;
 let focus=0,follow=true,wide=true,span=2240,drag;
 import('/lane-world.js').then(module=>{
  if(closed)return;
  world=module;redraw();
 }).catch(()=>{if(!closed)redraw()});
 road.width=96;road.height=96;
 const g=road.getContext('2d');
 g.fillStyle='#070f27';g.fillRect(0,0,96,96);
 g.fillStyle='#4267a8';g.fillRect(1,1,94,94);
 g.fillStyle='#162a53';g.fillRect(4,4,88,88);
 g.fillStyle='#213e70';g.fillRect(5,6,85,32);
 g.fillStyle='#0f1b40';g.fillRect(5,51,85,40);
 g.fillStyle='#4c78b0';g.beginPath();g.moveTo(34,16);g.lineTo(59,40);g.lineTo(34,65);g.lineTo(46,65);g.lineTo(71,40);g.lineTo(46,16);g.fill();
 function move(delta){
  wide=false;follow=false;focus=limit(focus+delta,0,laneLength);redraw();
 }
 canvas.addEventListener('pointerdown',e=>{
  drag={x:e.clientX,y:e.clientY};
  canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=drag.x-e.clientX;
  if(Math.abs(dx)<1)return;
  drag.x=e.clientX;move(dx*span/canvas.clientWidth);
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null});
 function print(card){
  const k=card.id+'/'+card.side+'/'+Boolean(card.boss);
  if(cards.has(k))return cards.get(k);
  const block=document.createElement('canvas');block.width=240;block.height=306;
  const c=block.getContext('2d'),accent=card.boss?'#ffcc3d':card.side?'#ff6884':'#66ffeb';
  const pic=new Image();images.set(k,pic);
  const paint=()=>{
   c.fillStyle='#071025';c.fillRect(0,0,240,306);
   c.strokeStyle=accent;c.lineWidth=10;c.strokeRect(8,8,224,290);
   const gradient=c.createLinearGradient(0,20,205,212);
   gradient.addColorStop(0,card.side?'#7e1942':'#115e86');
   gradient.addColorStop(1,'#171338');
   c.fillStyle=gradient;c.fillRect(17,17,206,206);
   c.fillStyle=accent;c.textAlign='center';c.font='bold 100px sans-serif';
   c.fillText(card.boss?'♛':card.name[0],120,177,165);
   if(pic.naturalWidth&&!pic.src.endsWith('/player-cube.png')){
    const size=Math.min(pic.naturalWidth,pic.naturalHeight);
    c.drawImage(pic,(pic.naturalWidth-size)/2,(pic.naturalHeight-size)/2,size,size,17,17,206,206);
   }
   c.fillStyle='#06152ddd';c.fillRect(17,17,206,40);
   c.textAlign='center';c.font='900 26px sans-serif';c.fillStyle=accent;
   c.fillText(card.boss?'BOSS':card.style.toUpperCase(),120,46,190);
   c.font='bold 29px sans-serif';c.fillStyle='#fff';c.fillText(card.name,120,269,201);
  };
  paint();pic.onload=()=>{if(!closed){paint();redraw()}};
  pic.src=coverSource(card.id);
  cards.set(k,block);return block;
 }
 function draw(s,series,tower,chapter){
  if(closed||!canvas.clientWidth)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,1.5,2000/w);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  if(key!==series.backdrop){
   key=series.backdrop;
   canvas.style.backgroundImage='linear-gradient(#04123180, #07133118 52%, #070b2188),url("'+backdropSource(key)+'")';
  }
  const target=s?.units.length?Math.max(...s.units.map(u=>u.x)):s?.enemies.slice(0,s.next).filter(u=>u.hp).reduce((v,u)=>Math.min(v,u.x),460)??960;
  if(follow&&!wide)focus+=limit(target+65-focus,-22,22);
  span=wide?2240:limit(w/h*435,690,1450);
  const mid=wide?960:limit(focus,span/2-150,laneLength+150-span/2);
  const x=a=>(a-mid)*w/span+w*.5;
  const size=limit(w/span,.44,1.3),base=h*.855;
  canvas.style.backgroundPosition=(mid/laneLength*100)+'% center';
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  const block=limit(92*size,42,98);
  for(let i=x(-288);i<w;i+=block)if(i>-block)ctx.drawImage(road,i,base,block+1,Math.max(h-base,block));
  ctx.fillStyle='#8ff8ff';ctx.fillRect(0,base,w,3);
  ctx.fillStyle='#1bd9ff';ctx.fillRect(0,base+3,w,3);
  const away=Math.min(5,1+Math.floor((series.challenge.tier+chapter)/3));
  if(world&&(homeLevel!==tower||awayLevel!==away)){
   homeLevel=tower;awayLevel=away;
   portrait=world.towerPortrait(tower,false);
   evil=world.towerPortrait(away,true);
  }
  for(let i=0;i<2;i++){
   const cx=wide&&w<650?(i?w-42:42):x(i?laneLength:0),level=i?away:tower,pic=i?evil:portrait;
   if(cx<-180||cx>w+180)continue;
   const th=Math.min(h*(.56+.036*level),580*size),tw=th*4/7;
   ctx.save();ctx.translate(cx,base);
   ctx.shadowColor=i?'#ff4365':'#27fff7';ctx.shadowBlur=10;
   if(pic)ctx.drawImage(pic,-tw/2,-th,tw,th);
   else{
    ctx.fillStyle=i?'#5f2c53':'#dfceae';ctx.fillRect(-tw*.27,-th*.68,tw*.54,th*.68);
    ctx.fillStyle=i?'#ed3956':'#29e7ea';ctx.beginPath();ctx.moveTo(-tw*.42,-th*.67);ctx.lineTo(0,-th*.96);ctx.lineTo(tw*.42,-th*.67);ctx.fill();
   }
   ctx.restore();
  }
  const tick=s?.tick||0;
  const group=s?[...s.units,...s.enemies.slice(0,s.next).filter(u=>u.hp)]:
   [{id:series.stages[chapter].row[0],name:series.stages[chapter].name,x:laneLength-(w<650?365:255),boss:true,side:1,hp:1,maxHp:1}];
  group.sort((a,b)=>Number(!!a.boss)-Number(!!b.boss));
  for(const u of group){
   const cx=x(u.x),dir=u.side?-1:1;
   if(cx<-100||cx>w+100)continue;
   const strike=Math.max(0,1-(tick-(u.fire??-20))/6),phase=tick*.42+u.id;
   const ch=Math.min(h*.44,limit(123*size,45,150)*(u.boss?1.42:1)),cw=ch*.78;
   const cy=base-ch/2-4-Math.abs(Math.sin(phase))*4-(u.style==='Ranged'?ch*.19:0);
   const art=print(u);
   ctx.fillStyle='#091028a8';ctx.beginPath();ctx.ellipse(cx,base-1,cw*.58,5,0,0,Math.PI*2);ctx.fill();
   if(world)world.drawCard(ctx,art,cx+strike*dir*9,cy,cw,ch,dir*(.18+strike*.33),-dir*strike*.23+.05*Math.sin(phase));
   else ctx.drawImage(art,cx-cw/2,cy-ch/2,cw,ch);
   const top=cy-ch*.5-12;
   ctx.fillStyle='#060c20';ctx.fillRect(cx-cw/2-2,top-2,cw+4,8);
   ctx.fillStyle=u.side?'#ff6170':'#74ffab';ctx.fillRect(cx-cw/2,top,cw*u.hp/u.maxHp,4);
  }
  for(const f of s?.effects||[]){
   const age=tick-f.at,from=x(f.from),to=x(f.to),y=base-size*67;
   ctx.globalAlpha=1-age/9;ctx.strokeStyle=f.side?'#ff5f87':'#54f8ff';ctx.lineWidth=4;
   ctx.beginPath();ctx.moveTo(from,y);ctx.lineTo(to,y-3);ctx.stroke();
   ctx.textAlign='center';ctx.font='900 17px sans-serif';ctx.fillStyle='#fff';
   ctx.lineWidth=4;ctx.strokeStyle='#0c0c1b';ctx.strokeText('−'+f.damage,to,y-56-3*age);ctx.fillText('−'+f.damage,to,y-56-3*age);ctx.globalAlpha=1;
  }
 }
 return {draw,move,autopan(full=false){wide=full;focus=0;follow=true;redraw()},dispose(){
  closed=true;for(const img of images.values())img.onload=null;
  cards.clear();images.clear();
 }};
}
