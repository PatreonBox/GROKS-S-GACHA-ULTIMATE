import {unlockIcon} from './level-lock.js';
import {levelCue,unlockedBetween} from './level-access.js';
import {gdText} from './gd-text.js';
import {playRewardParticles,rewardParticles} from './reward-panel.js';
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
 let pending,active,timer=0,stopParticles;
 function continueLevel(){
  if(!active||dialog.dataset.phase!=='ready')return;
  active=null;
  stopParticles?.();
  if(!pending)delete document.documentElement.dataset.levelUpPending;
  dialog.close();
  schedule();
 }
 function renderCharge(batch){
  const {from,to}=batch,items=unlockedBetween(from,to),cue=levelCue(from,to);
  dialog.dataset.milestone=String(cue==='levelMilestone');
  dialog.dataset.multi=String(to-from>1);
  const progress=currentPlayerProgress();
  const meter=progress?.level===to?'<div class="level-up-meter"><div class="xp-track" role="progressbar" aria-label="XP to level '+(to+1)+
   '" aria-valuemin="0" aria-valuemax="'+progress.goal+'" aria-valuenow="'+progress.xp+'" style="--xp-fill:'+progress.ratio*100+'%"><i></i></div>'+
   '<span>'+gdText(Math.floor(progress.ratio*100)+'%')+'</span></div>':'';
  const contents='<div class="level-up-heading"><img class="level-up-emblem" src="/assets/ui/player-xp.webp" alt="">'+
   '<h2 id="levelUpTitle">'+gdText('Level up!')+'</h2><strong class="level-up-number" aria-label="Level '+to+'">'+gdText(to,'gold')+'</strong></div>'+meter+
   (items.length?'<h3 class="level-unlock-title" id="levelUnlockTitle">'+gdText('Unlocked')+'</h3>'+
    '<ul class="level-rewards" aria-labelledby="levelUnlockTitle" tabindex="0">'+items.map(item=>
    '<li class="level-reward">'+unlockIcon(item)+'<span><b>'+gdText(item.name)+'</b><small>'+item.detail+'</small></span></li>'
   ).join('')+'</ul>':'')+
   '<button class="primary level-up-continue" type="button" data-continue-level>'+gdText('Continue')+'</button>';
  if(batch.rendered){
   dialog.querySelector('.level-up-content').innerHTML=contents;
  }else{
   dialog.innerHTML='<div class="level-up-charge" aria-hidden="true">'+rewardParticles+'</div><div class="level-up-panel gd-reward-box"><div class="level-light" aria-hidden="true"></div>'+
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
  if(playerXpIsAnimating()||document.querySelector('dialog[open],[data-fusion-pending],.arena-view.camera-locked')){schedule(140);return}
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
   stopParticles=playRewardParticles(dialog.querySelector('.level-up-charge canvas'),'charge');
   let audioStarted=false;
   const began=performance.now();
   const windup=typeof requestAnimationFrame==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?650:0;
   await sound.playLevelCharge(cue,()=>{audioStarted=true},windup);
   if(!audioStarted&&windup&&!document.hidden){
    const remaining=windup-(performance.now()-began);
    if(remaining>0)await new Promise(resolve=>setTimeout(resolve,remaining));
   }
  }finally{
   if(active===batch&&dialog.open){
    stopParticles?.();
    dialog.dataset.phase='ready';
    stopParticles=playRewardParticles(dialog.querySelector('.level-up-panel>canvas'),'level');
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
  if(event.target.closest('[data-continue-level]'))continueLevel();
 });
 dialog.addEventListener('cancel',event=>event.preventDefault());
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  stopParticles?.();
  setPlayerXpCharging(false);
  active=null;
  if(!pending)delete document.documentElement.dataset.levelUpPending;
  schedule();
 });
}
