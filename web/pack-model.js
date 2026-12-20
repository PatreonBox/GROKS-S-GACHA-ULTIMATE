import {startCardTurntable} from './card-turntable.js';
import {coinPackPoster,coinPackAsset,coinPackIcon} from './coin-pack-tiers.js';
import {tintedPackBackPoster} from './pack-back-color.js';
import {touchCardSurfaces} from './card-flip-light.js';
export {cardFace,cardBackMark} from './card-print.js';

export const packArt=pack=>coinPackIcon(pack.id);
const maxPacksBehind=10;

export function wrapper(pack,mode='sealed'){
 return '<span class="mesh-pack" data-model-mode="'+mode+'" data-rarity="'+pack.name.toLowerCase()+
  '" aria-hidden="true" style="--pack-poster:url('+coinPackPoster(pack.id)+');--pack-reverse:url('+coinPackPoster(pack.id,true)+');--shape:'+(pack.id==='godly'?'.53':'.61')+';--lip:'+(pack.id==='godly'?'18%':'7.7%')+'">'+
  '<span class="pack-poster-stack"></span><span class="pack-photo"><i class="pack-photo-inner"></i><i class="pack-photo-body"></i><i class="pack-photo-seal"></i><i class="pack-photo-strip pack-photo-strip-left"></i><i class="pack-photo-strip pack-photo-strip-right"></i>'+
  (pack.id==='godly'?'<i class="pack-photo-halo"></i>':'')+'</span>'+
  (mode==='sealed'?'<i class="pack-foil-glint"></i>':'')+'</span>';
}

// Shop and opening share one WebGL canvas. The topmost live view owns it.
const views=[];
let world,pending,queued=false;
function refresh(){
 if(queued)return;
 queued=true;
 queueMicrotask(()=>{
  queued=false;
  const current=views.at(-1);
  if(!current){world?.show(null);return}
  if(world){world.show(current);return}
  pending??=import('/pack-world.js').then(module=>{
   world=module.packStudio();refresh();
  }).catch(()=>{pending=null});
 });
}
export function mountPack(element,pack,mode='preview',count=1,cardCount=0){
 const state={element,asset:coinPackAsset(pack.id),mode,count:0,cardCount,cardsLeft:cardCount,yaw:mode==='preview'?-12:-4,pitch:mode==='preview'?8:4,
  progress:mode==='open'?1:0,leftTear:0,rightTear:0,direction:1,releasedAt:0};
 if(mode==='preview')tintedPackBackPoster(state.asset,coinPackPoster(pack.id,true))?.then(poster=>{
  if(poster&&element.isConnected)element.style.setProperty('--pack-reverse','url("'+poster+'")');
 });
 if(!touchCardSurfaces()){views.push(state);refresh();}
 function update(next){
  Object.assign(state,next);
  if(views.at(-1)===state)refresh();
 }
 function setStack(total){
  const behind=Math.min(maxPacksBehind,Math.max(0,total-1)),visible=behind+1;
  if(state.count===visible)return;
  const step=Math.min(6,22/Math.max(1,behind));
  element.dataset.stack=visible;
  element.style.setProperty('--pile-step',step+'%');
  element.style.setProperty('--pile-spread',behind*step+'%');
  element.querySelector('.pack-poster-stack').innerHTML=Array.from({length:behind},(_,i)=>
   '<i style="--pile-index:'+(behind-i)+'"></i>').join('');
  update({count:visible});
 }
 function setCardsLeft(left){
  const cardsLeft=Math.max(0,Math.min(cardCount,left));
  element.dataset.cardsLeft=cardsLeft;element.style.setProperty('--cards-left',cardsLeft);
  update({cardsLeft});
 }
 setStack(count);setCardsLeft(cardCount);
 return {
  rotate(yaw,pitch,highlight=null){
   const back=Math.cos(yaw*Math.PI/180)<0;
   element.toggleAttribute('data-back-facing',back);
   element.style.setProperty('--poster-yaw',(back?yaw-180:yaw)+'deg');
   element.style.setProperty('--poster-pitch',(mode==='preview'?pitch:-pitch)+'deg');
   update({yaw,pitch,highlight});
  },
  setCardsLeft,
  stack:setStack,
  tear(leftTear,rightTear,fromRight,pull){
   const progress=leftTear+rightTear;
   element.style.setProperty('--peel',progress);
   element.style.setProperty('--left-tear',leftTear);
   element.style.setProperty('--right-tear',rightTear);
   element.dataset.tearSide=fromRight?'right':'left';
   element.style.setProperty('--pull-sweep',pull.sweep);
   element.style.setProperty('--pull-rise',pull.rise);
   element.style.setProperty('--pull-force',pull.force);
   update({progress,leftTear,rightTear,direction:fromRight?-1:1,pull,pullAt:performance.now()});
  },
  releaseSeal(){element.classList.add('strip-released');update({releasedAt:performance.now()})},
  dispose(){const index=views.indexOf(state);if(index>=0){views.splice(index,1);refresh()}}
 };
}

export function bindOpeningFollow(target,model,reduced){
 const theater=target.closest('.opening-theater');
 const wrapper=target.firstElementChild,events=new AbortController(),options={signal:events.signal};
 let frame=0,position=null;
 const limit=value=>Math.max(-1,Math.min(1,value));
 function paint(){
  frame=0;
  let x=0,y=0;
  if(position&&!reduced()){
   const bounds=target.getBoundingClientRect();
   x=limit((position.x-bounds.left-bounds.width/2)/Math.max(120,bounds.width*.9));
   y=limit((position.y-bounds.top-bounds.height/2)/Math.max(120,bounds.height*.74));
  }
  model.rotate(-4+x*15,4+y*11,reduced()?null:{x,y});
  wrapper.style.setProperty('--glint-x',50+x*35+'%');
  wrapper.style.setProperty('--glint-y',50+y*30+'%');
 }
 function follow(point){
  position=point;
  if(!frame)frame=requestAnimationFrame(paint);
 }
 theater.addEventListener('pointermove',event=>{
  if(event.pointerType==='mouse'&&!event.buttons&&!reduced())follow({x:event.clientX,y:event.clientY});
 },options);
 theater.addEventListener('pointerleave',()=>follow(null),options);
 paint();
 return ()=>{events.abort();cancelAnimationFrame(frame)};
}

export function bindTurntable(stage,item='pack',onTurn){
 const model=stage.querySelector('.package-float'),handle=stage.querySelector('.turn-handle');
 let yaw=-15,pitch=6,active=null,lastX,lastY;
 function rotate(horizontal,vertical,automatic=false){
  yaw=horizontal;pitch=Math.max(-85,Math.min(85,vertical));
  model.style.setProperty('--yaw',yaw+'deg');model.style.setProperty('--pitch',pitch+'deg');
  onTurn?.(yaw,pitch);
  const angle=((Math.round(yaw)%360)+360)%360;
  const reflection=Math.sin((yaw+pitch*.55)*Math.PI/180);
  model.style.setProperty('--foil-reflection',(reflection*20).toFixed(1)+'%');
  if(!automatic)handle.setAttribute('aria-label','Rotate '+item+'. Horizontal angle '+angle+' degrees, vertical angle '+Math.round(pitch)+' degrees. Use arrow keys or drag.');
 }
 function reset(){rotate(item==='card'?0:-15,item==='card'?0:6)}
 handle.onpointerdown=e=>{
  if(active!==null||e.button!==0)return;
  active=e.pointerId;lastX=e.clientX;lastY=e.clientY;
  handle.setPointerCapture(active);stage.classList.add('dragging');
 };
 handle.onpointermove=e=>{
  if(e.pointerId!==active)return;
  rotate(yaw+(e.clientX-lastX)*.75,pitch-(e.clientY-lastY)*.58);
  lastX=e.clientX;lastY=e.clientY;
 };
 handle.onlostpointercapture=()=>{active=null;stage.classList.remove('dragging')};
 handle.onpointerup=handle.onpointercancel=e=>{if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId)};
 handle.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home')reset();
  else rotate(yaw+(e.key==='ArrowRight'?15:e.key==='ArrowLeft'?-15:0),pitch+(e.key==='ArrowDown'?-10:e.key==='ArrowUp'?10:0));
 };
 stage.querySelector('[data-reset-view]').onclick=reset;
 reset();
 if(item==='card'){
  const flip=stage.querySelector('[data-turn]');
  if(flip)flip.onclick=()=>rotate(Math.round(yaw/180)*180+180,0);
  // Shared cards stay readable until the viewer chooses to flip or drag.
  const stop=startCardTurntable(model,angle=>rotate(flip?12*Math.sin(angle*Math.PI/90):angle,0,true));
  for(const event of ['pointerdown','keydown','click'])stage.addEventListener(event,stop,{capture:true,once:true});
 }
}
