import {ico} from './icons.js';
import {unlockIcon} from './level-lock.js';
import {levelCue,unlockedBetween} from './level-access.js';
import {gdText} from './gd-text.js';
import {rewardParticles} from './reward-panel.js';
import {currentPlayerProgress,playerXpIsAnimating,setPlayerXpCharging} from './player-progress-view.js';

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
 function renderCharge(batch){
  const {from,to}=batch,items=unlockedBetween(from,to),cue=levelCue(from,to);
  const newest=items.at(-1)?.level;
  batch.primary=items.find(item=>item.level===newest);
  dialog.dataset.milestone=String(cue==='levelMilestone');
  dialog.dataset.multi=String(to-from>1);
  const progress=currentPlayerProgress();
  const meter=progress?.level===to?'<div class="level-up-meter"><div class="xp-track" role="progressbar" aria-label="XP to level '+(to+1)+
   '" aria-valuemin="0" aria-valuemax="'+progress.goal+'" aria-valuenow="'+progress.xp+'" style="--xp-fill:'+progress.ratio*100+'%"><i></i></div>'+
   '<span>'+Math.floor(progress.ratio*100)+'%</span></div>':'';
  const contents='<div class="level-up-heading"><img class="level-up-emblem" src="/assets/ui/player-xp.webp" alt="">'+
   '<h2 id="levelUpTitle">'+gdText('Level up!')+'</h2><strong class="level-up-number" aria-label="Level '+to+'">'+gdText(to,'gold')+'</strong></div>'+meter+
   (items.length?'<h3 class="gd-table-title" id="levelUnlockTitle">'+gdText('Unlocked')+'</h3>'+
    '<div class="level-rewards" role="region" aria-labelledby="levelUnlockTitle" tabindex="0">'+items.map((item,i)=>
    '<button type="button" class="level-reward" data-reward="'+i+'" data-open-section="'+item.href+'">'+
    unlockIcon(item)+'<span><b>'+item.name+'</b><small>'+item.detail+'</small></span>'+ico('right')+'</button>'
   ).join('')+'</div>':'')+
   '<button class="primary level-up-continue" type="button" data-continue-level>'+gdText('Continue')+'</button>';
  if(batch.rendered){
   dialog.querySelector('.level-up-content').innerHTML=contents;
  }else{
   dialog.innerHTML='<div class="level-up-panel gd-reward-box"><div class="level-light" aria-hidden="true"></div>'+
    '<div class="level-up-content">'+contents+'</div>'+rewardParticles+'<span class="level-up-shine" aria-hidden="true"></span></div>';
   batch.rendered=true;
  }
  const rewards=dialog.querySelector('.level-rewards');
  if(rewards)rewards.inert=true;
  dialog.querySelector('[data-continue-level]').disabled=true;
  return items.length?'unlockGauntlet':cue;
 }
 async function show(){
  timer=0;
  if(!pending||active||document.hidden||document.body.dataset.account!=='ready')return;
  if(playerXpIsAnimating()||document.querySelector('dialog[open],[data-fusion-pending]')){schedule(140);return}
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
   const arrival=dialog.querySelector('.level-up-panel')?.getAnimations?.().find(animation=>animation.animationName==='level-panel-arrive');
   let hasAudioMarker=false;
   await sound.playLevelCharge(cue,delay=>{
    hasAudioMarker=true;
    if(!arrival||delay<=24)return;
    const remaining=arrival.effect.getTiming().duration-(arrival.currentTime||0);
    if(remaining>0)arrival.updatePlaybackRate(remaining/delay);
   });
   if(!hasAudioMarker&&arrival&&!document.hidden)await arrival.finished.catch(()=>{});
  }finally{
   if(active===batch&&dialog.open){
    dialog.dataset.phase='ready';
    setPlayerXpCharging(false);
    const rewards=dialog.querySelector('.level-rewards');
    const next=dialog.querySelector('[data-continue-level]');
    if(rewards)rewards.inert=false;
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
 dialog.addEventListener('click',event=>{
  const link=event.target.closest('[data-open-section]');
  if(link||!event.target.closest('.level-rewards'))continueTo(link?.dataset.openSection);
 });
 dialog.addEventListener('cancel',event=>{event.preventDefault();continueTo()});
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  setPlayerXpCharging(false);
  active=null;
  if(!pending)delete document.documentElement.dataset.levelUpPending;
  schedule();
 });
}
