import {coinPackPoster,coinPackAsset} from './coin-pack-tiers.js';
export {cardFace,cardBackMark} from './card-print.js';

export const packArt=pack=>coinPackPoster(pack.id);

export function wrapper(pack,mode='sealed'){
 return '<span class="mesh-pack" data-model-mode="'+mode+'" data-rarity="'+pack.name.toLowerCase()+
  '" aria-hidden="true" style="--pack-poster:url('+packArt(pack)+');--shape:'+(pack.id==='godly'?'.53':'.61')+';--lip:'+(pack.id==='godly'?'18%':'7.7%')+'">'+
  '<span class="pack-photo"><i class="pack-photo-inner"></i><i class="pack-photo-body"></i><i class="pack-photo-seal"></i><i class="pack-photo-strip"></i></span></span>';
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
export function mountPack(element,pack,mode='preview',count=1){
 const state={element,asset:coinPackAsset(pack.id),mode,count,yaw:mode==='preview'?-12:-4,pitch:mode==='preview'?8:4,
  progress:mode==='open'?1:0,direction:1,releasedAt:0};
 views.push(state);refresh();
 function update(next){
  Object.assign(state,next);
  if(views.at(-1)===state)refresh();
 }
 return {
  rotate(yaw,pitch){
   element.style.setProperty('--poster-yaw',yaw+'deg');element.style.setProperty('--poster-pitch',pitch+'deg');
   update({yaw,pitch});
  },
  stack(count){if(count!==state.count)update({count})},
  tear(progress,fromRight){
   element.style.setProperty('--peel',progress);element.toggleAttribute('data-from-right',fromRight);
   update({progress,direction:fromRight?-1:1});
  },
  releaseSeal(){element.classList.add('strip-released');update({releasedAt:performance.now()})},
  dispose(){const index=views.indexOf(state);if(index>=0){views.splice(index,1);refresh()}}
 };
}

export function bindTurntable(stage,item='pack',onTurn){
 const model=stage.querySelector('.package-float'),handle=stage.querySelector('.turn-handle');
 let yaw=-15,pitch=6,active=null,startX,startY,startYaw,startPitch;
 function rotate(horizontal,vertical){
  yaw=horizontal;pitch=Math.max(-85,Math.min(85,vertical));
  model.style.setProperty('--yaw',yaw+'deg');model.style.setProperty('--pitch',pitch+'deg');
  onTurn?.(yaw,pitch);
  const angle=((Math.round(yaw)%360)+360)%360;
  const reflection=Math.sin((yaw+pitch*.55)*Math.PI/180);
  model.style.setProperty('--foil-reflection',(reflection*20).toFixed(1)+'%');
  handle.setAttribute('aria-label','Rotate '+item+'. Horizontal angle '+angle+' degrees. Use arrow keys or drag.');
 }
 function reset(){rotate(-15,6)}
 handle.onpointerdown=e=>{
  if(active!==null||e.button!==0)return;
  active=e.pointerId;startX=e.clientX;startY=e.clientY;startYaw=yaw;startPitch=pitch;
  handle.setPointerCapture(active);stage.classList.add('dragging');
 };
 handle.onpointermove=e=>{
  if(e.pointerId!==active)return;
  rotate(startYaw+(e.clientX-startX)*.75,startPitch-(e.clientY-startY)*.58);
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
}
