import {ico} from './icons.js';
import {unlockIcon} from './level-lock.js';
import {levelCue,unlockedBetween} from './level-access.js';
import {gdText} from './gd-text.js';
import {playerXpIsAnimating,setPlayerXpCharging} from './player-progress-view.js';

export function setupLevelUps(dialog,sound){
 let pending,active,charging=false,timer=0;
 function continueTo(href){
  if(!active)return;
  const target=href||active.primary?.href;
  active=null;
  if(!pending)delete document.documentElement.dataset.levelUpPending;
  dialog.close();
  if(target&&target!==location.hash){location.hash=target;window.scrollTo({top:0,behavior:'instant'})}
  schedule();
 }
 async function show(){
  timer=0;
  if(!pending||active||charging||document.hidden||document.body.dataset.account!=='ready')return;
  if(playerXpIsAnimating()||document.querySelector('dialog[open]')){schedule(140);return}
  if(!pending.charged){
   const batch=pending;
   const hasUnlock=unlockedBetween(batch.from,batch.to).length>0;
   charging=true;
   setPlayerXpCharging(true);
   try{
    await sound.playLevelCharge(hasUnlock?'unlockGauntlet':levelCue(batch.from,batch.to));
   }finally{
    batch.charged=true;
    charging=false;
    setPlayerXpCharging(false);
    // A new XP award, a dialog, or a tab switch may have happened during playback.
    void show();
   }
   return;
  }
  const {from,to}=pending;
  pending=null;
  const items=unlockedBetween(from,to);
  const newest=items.at(-1)?.level;
  const primary=items.find(item=>item.level===newest);
  const cue=levelCue(from,to);
  active={primary};
  dialog.dataset.milestone=String(cue==='levelMilestone');
  dialog.dataset.multi=String(to-from>1);
  dialog.innerHTML='<div class="level-up-panel"><div class="level-light" aria-hidden="true"></div>'+
   '<span class="level-wing level-wing-left" aria-hidden="true"></span><span class="level-wing level-wing-right" aria-hidden="true"></span>'+
   '<div class="level-up-emblem" aria-hidden="true"><img src="/assets/gd-star.png" alt=""></div>'+
   '<h2 id="levelUpTitle">'+gdText('Level up!')+'</h2><strong class="level-up-number" aria-label="Level '+to+'">'+gdText(to,'gold')+'</strong>'+
   (items.length?'<h3>'+gdText('Unlocked')+'</h3><div class="level-rewards">'+items.map((item,i)=>
    '<button type="button" class="level-reward" data-reward="'+i+'" data-open-section="'+item.href+'">'+
    unlockIcon(item)+'<span><b>'+item.name+'</b><small>'+item.detail+'</small></span>'+ico('right')+'</button>'
   ).join('')+'</div>':'')+
   '<button class="level-up-continue" type="button" data-continue-level>Click anywhere to continue</button></div>';
  dialog.showModal();
  dialog.querySelector('[data-continue-level]').focus({preventScroll:true});
 }
 function schedule(delay=0){
  if(timer||!pending||active||charging)return;
  timer=setTimeout(show,delay);
 }
 document.addEventListener('gdlb-level-up',event=>{
  const {from,to}=event.detail;
  if(pending){
   pending.from=Math.min(pending.from,from);
   pending.to=Math.max(pending.to,to);
  }else pending={from,to,charged:false};
  document.documentElement.dataset.levelUpPending='true';
  schedule();
 });
 document.addEventListener('visibilitychange',()=>schedule());
 dialog.addEventListener('click',event=>continueTo(event.target.closest('[data-open-section]')?.dataset.openSection));
 dialog.addEventListener('cancel',event=>{event.preventDefault();continueTo()});
 dialog.addEventListener('close',()=>{
  active=null;
  if(!pending)delete document.documentElement.dataset.levelUpPending;
  schedule();
 });
}
