import {lowDetail} from './render-quality.js';
// Short, capped compositor animations. No idle game loop or pointer tracking.
const active=new Set();
const calm=()=>lowDetail()||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches;
const colors=['#ffe45e','#a6ff4b','#6befff','#f9ffff'];
let last=-Infinity;
export function spark(target,layer=document.body){
 if(calm()||!target.isConnected||!target.animate||performance.now()-last<95||active.size>=28)return;
 const r=target.getBoundingClientRect(),outer=layer===document.body?{left:0,top:0}:layer.getBoundingClientRect();
 if(!r.width||!r.height)return;
 last=performance.now();
 const count=innerWidth<650?7:11;
 for(let i=0;i<count;i++){
  const dot=document.createElement('i'),a=2*Math.PI*(i+Math.random()*.5)/count,dist=18+Math.random()*34;
  const x=r.x-outer.left+r.width*(.5+.39*Math.cos(a)),y=r.y-outer.top+r.height*(.5+.34*Math.sin(a));
  const size=3+Math.random()*4;
  dot.setAttribute('aria-hidden','true');
  dot.style.cssText=`pointer-events:none;position:fixed;z-index:2147483000;left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${colors[i%4]};box-shadow:0 0 5px #b6eaff99;border-radius:1px;`;
  layer.append(dot);
  const dx=Math.cos(a)*dist,dy=Math.sin(a)*dist;
  const anim=dot.animate([{transform:'scale(.3)',opacity:.45},{transform:`translate(${.58*dx}px,${.58*dy-9}px) rotate(80deg)`,opacity:1,offset:.34},{transform:`translate(${dx}px,${dy+4}px) rotate(185deg) scale(.16)`,opacity:0}],{duration:340+Math.random()*200,easing:'ease-out'});
  active.add(anim);anim.onfinish=anim.oncancel=()=>{active.delete(anim);dot.remove()};
 }
}
export function installKingdomMotion(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function stop(){if(calm())for(const a of active)a.cancel()}
 document.addEventListener('visibilitychange',stop);
 reduced.addEventListener('change',stop);
 document.addEventListener('click',e=>{
  const el=e.target.closest?.('nav[aria-label="Main"] .tab,.game-quick-tools button,.daily-menu-entry,.menu-tile,.arcade-category');
  if(el&&!el.disabled&&!el.hasAttribute('aria-disabled'))spark(el);
 },true);
 // Tiny ice motes behind the featured level. They never cover the card title or intercept a click.
 const feature=document.getElementById('demonFeature');
 if(feature){
  const flakes=document.createElement('div');
  flakes.className='kingdomMotes';flakes.setAttribute('aria-hidden','true');
  for(let i=0;i<18;i++){
   const bit=document.createElement('i');
   bit.style.cssText='left:'+((i*41+31)%100)+'%;top:'+((i*37+11)%100)+'%;animation-delay:-'+(i*.79)+'s;animation-duration:'+(5+i%7)+'s;scale:'+(.52+.17*(i%5));
   flakes.append(bit);
  }
  feature.append(flakes);
  const pause=()=>{flakes.hidden=document.hidden||reduced.matches};
  document.addEventListener('visibilitychange',pause);reduced.addEventListener('change',pause);pause();
 }
 const xp=document.getElementById('playerXpTrack');
 if(xp){
  let previous=Number(xp.getAttribute('aria-valuenow'));
  new MutationObserver(()=>{
   const now=Number(xp.getAttribute('aria-valuenow'));
   if(previous>0&&now>previous&&!document.querySelector('dialog[open]'))spark(document.getElementById('playerLevel')||xp);
   previous=now;
  }).observe(xp,{attributeFilter:['aria-valuenow']});
 }
 const area=document.getElementById('gameMain');
 if(!area)return;
 const enter=new MutationObserver(changes=>{
  if(calm())return;
  for(const {target} of changes){
   if(target.parentElement!==area||target.hidden||target.matches('dialog,canvas,[popover],#kingdomRoom')||!target.animate)continue;
   target.animate([{opacity:.68},{opacity:1}],{duration:185,easing:'ease-out'});
  }
 });
 for(const section of area.children)enter.observe(section,{attributeFilter:['hidden']});
}

