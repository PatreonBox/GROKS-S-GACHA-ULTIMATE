import {ico} from './icons.js';
import {unlockIcon} from './level-lock.js';
import {levelCue,unlockedBetween} from './level-access.js';
import {gdText} from './gd-text.js';
import {playerXpIsAnimating,setPlayerXpCharging} from './player-progress-view.js';

function afterChargePaint(){
 return new Promise(resolve=>{
  let frame;
  function finish(){
   cancelAnimationFrame(frame);
   document.removeEventListener('visibilitychange',finish);
   resolve();
  }
  document.addEventListener('visibilitychange',finish,{once:true});
  frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(finish)});
 });
}

export function setupLevelUps(dialog,sound){
 let pending,active,timer=0;
 function continueTo(href){
  if(!active||dialog.dataset.phase!=='ready')return;
  const target=href||active.primary?.href;
  active=null;
  if(!pending)delete document.documentElement.dataset.levelUpPending;
  dialog.close();
  if(target&&target!==location.hash){location.hash=target;window.scrollTo({top:0,behavior:'instant'})}
  schedule();
 }
 function scheduleShine(batch){
  if(batch.impactAt===undefined)return;
  const contents=dialog.querySelector('.level-up-details'),shine=dialog.querySelector('.level-up-shine');
  // Pin the compositor animations to the sound's impact, including if the first frame is late.
  const reveal=contents.animate?.([{opacity:0},{opacity:1}],{duration:1,fill:'both'});
  if(reveal)reveal.startTime=batch.impactAt;
  if(shine.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const flash=shine.animate([{opacity:.76},{opacity:0}],{duration:460,easing:'ease-out'});
   flash.startTime=batch.impactAt;
  }
 }
 function renderCharge(batch){
  const {from,to}=batch;
  const items=unlockedBetween(from,to);
  const newest=items.at(-1)?.level;
  batch.primary=items.find(item=>item.level===newest);
  const cue=levelCue(from,to);
  dialog.dataset.milestone=String(cue==='levelMilestone');
  dialog.dataset.multi=String(to-from>1);
  dialog.innerHTML='<div class="level-up-panel"><div class="level-light" aria-hidden="true"></div>'+
   '<span class="level-wing level-wing-left" aria-hidden="true"></span><span class="level-wing level-wing-right" aria-hidden="true"></span>'+
   '<div class="level-up-emblem" aria-hidden="true"><img src="/assets/ui/player-xp.webp" alt=""></div>'+
   '<h2 id="levelUpTitle">'+gdText('Level up!')+'</h2><div class="level-up-details"><strong class="level-up-number" aria-label="Level '+to+'">'+gdText(to,'gold')+'</strong>'+
   (items.length?'<h3>'+gdText('Unlocked')+'</h3><div class="level-rewards">'+items.map((item,i)=>
    '<button type="button" class="level-reward" data-reward="'+i+'" data-open-section="'+item.href+'">'+
    unlockIcon(item)+'<span><b>'+item.name+'</b><small>'+item.detail+'</small></span>'+ico('right')+'</button>'
   ).join('')+'</div>':'')+
   '<button class="level-up-continue" type="button" data-continue-level>Click anywhere to continue</button></div><span class="level-up-shine" aria-hidden="true"></span></div>';
  const rewards=dialog.querySelector('.level-rewards');
  const next=dialog.querySelector('[data-continue-level]');
  if(rewards)rewards.inert=true;
  next.disabled=true;
  scheduleShine(batch);
  return items.length?'unlockGauntlet':cue;
 }
 async function show(){
  timer=0;
  if(!pending||active||document.hidden||document.body.dataset.account!=='ready')return;
  if(playerXpIsAnimating()||document.querySelector('dialog[open]')){schedule(140);return}
  const batch=active=pending;
  pending=null;
  dialog.dataset.phase='charging';
  dialog.tabIndex=-1;
  const cue=renderCharge(batch);
  dialog.showModal();
  dialog.focus({preventScroll:true});
  setPlayerXpCharging(true);
  try{
   if(typeof requestAnimationFrame==='function'&&!document.hidden)await afterChargePaint();
   if(active!==batch||!dialog.open)return;
   await sound.playLevelCharge(cue,delay=>{
    batch.impactAt=performance.now()+delay;
    scheduleShine(batch);
   });
  }finally{
   if(active===batch&&dialog.open){
    dialog.dataset.phase='ready';
    // Muting or suspending audio releases the panel immediately.
    dialog.querySelector('.level-up-details').getAnimations?.().forEach(animation=>animation.cancel());
    setPlayerXpCharging(false);
    const rewards=dialog.querySelector('.level-rewards');
    const next=dialog.querySelector('[data-continue-level]');
    if(rewards)rewards.inert=false;
    if(batch.impactAt===undefined||batch.impactAt-performance.now()>35){
     const shine=dialog.querySelector('.level-up-shine');
     shine?.getAnimations?.().forEach(animation=>animation.cancel());
     if(shine?.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      shine.animate([{opacity:.63},{opacity:0}],{duration:350,easing:'ease-out'});
    }
    next.disabled=false;
    next.focus({preventScroll:true});
   }
  }
 }
 function schedule(delay=0){
  if(timer||!pending||active)return;
  timer=setTimeout(show,delay);
 }
 document.addEventListener('gdlb-level-up',event=>{
  const {from,to}=event.detail;
  if(active&&dialog.dataset.phase==='charging'){
   active.from=Math.min(active.from,from);
   active.to=Math.max(active.to,to);
   renderCharge(active);
   return;
  }
  if(pending){
   pending.from=Math.min(pending.from,from);
   pending.to=Math.max(pending.to,to);
  }else pending={from,to};
  document.documentElement.dataset.levelUpPending='true';
  schedule();
 });
 document.addEventListener('visibilitychange',()=>schedule());
 dialog.addEventListener('click',event=>continueTo(event.target.closest('[data-open-section]')?.dataset.openSection));
 dialog.addEventListener('cancel',event=>{event.preventDefault();continueTo()});
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  setPlayerXpCharging(false);
  active=null;
  if(!pending)delete document.documentElement.dataset.levelUpPending;
  schedule();
 });
}
