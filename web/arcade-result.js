import {gdText} from './gd-text.js';
import {playRewardParticles,rewardParticles} from './reward-panel.js';

export function mountArcadeResult(viewport){
 const dialog=viewport.closest('dialog'),key='gdlb.arcadeAutoRetry';
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='arcade-auto-retry';toggle.setAttribute('role','switch');
 toggle.setAttribute('aria-label','Auto retry');
 toggle.innerHTML=gdText('Auto retry')+'<b class="retry-state" aria-hidden="true"></b>';
 let enabled=false,pending=null,timer=0,skullTimer=0,skull=null;
 try{enabled=localStorage.getItem(key)==='on';}catch{}
 const sync=()=>{
  toggle.setAttribute('aria-checked',String(enabled));
  toggle.querySelector('.retry-state').textContent=enabled?'On':'Off';
 };
 function syncActions(){if(placeholder)actions.hidden=Boolean(enabled&&pending);}
 function cancelRetry(){clearTimeout(timer);pending=null;syncActions();}
 function arm(){
  clearTimeout(timer);
  syncActions();
  if(!enabled||!pending||document.hidden||!document.hasFocus())return;
  timer=setTimeout(()=>{
   if(!dialog.open||document.hidden)return;
   if(Array.from(document.querySelectorAll('dialog[open]')).at(-1)!==dialog){
    pending.at=performance.now();arm();return;
   }
   const action=pending.action;pending=null;action();
  },Math.max(0,pending.at+3000-performance.now()));
 }
 toggle.addEventListener('click',()=>{
  enabled=!enabled;
  try{localStorage.setItem(key,enabled?'on':'off');}catch{}
  if(pending)pending.at=performance.now();
  sync();arm();
 });
 sync();dialog.querySelector('.minigame-actions').prepend(toggle);
 const suspend=()=>{clearTimeout(timer);};
 const resume=()=>{if(pending){pending.at=performance.now();arm();}};
 const hide=()=>{if(document.hidden)suspend();else resume();};
 document.addEventListener('visibilitychange',hide);
 window.addEventListener('focus',resume);
 window.addEventListener('blur',suspend);
 dialog.addEventListener('close',()=>{
  document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',suspend);window.removeEventListener('focus',resume);
  cancelRetry();clearTimeout(skullTimer);
 },{once:true});
 const panel=document.createElement('div');
 panel.className='runner-result';
 panel.hidden=true;
 panel.setAttribute('role','status');
 panel.innerHTML=rewardParticles+'<div class="runner-result-copy"><img class="runner-result-clear" src="/assets/arcade/level-complete.webp" alt="Level complete!" hidden>'+
  '<div class="runner-result-best" hidden><img src="/assets/arcade/new-best.webp" alt="New best!"><b></b></div></div>';
 viewport.append(panel);
 const cleared=panel.querySelector('.runner-result-clear'),best=panel.querySelector('.runner-result-best');
 const canvas=panel.querySelector('canvas');
 const intro=document.createElement('div');
 intro.className='arcade-attempt-intro';intro.setAttribute('aria-hidden','true');intro.hidden=true;
 viewport.append(intro);
 let stop,attempt=0,actions,placeholder;
 function restoreActions(){
  if(placeholder){actions.hidden=false;placeholder.replaceWith(actions);actions.classList.remove('arcade-result-actions');placeholder=null;}
 }

 return {
  retryOnCrash(action,at=performance.now()){pending={action,at};arm();},
  showCrash(label){
   clearTimeout(skullTimer);skull=label;skull.setAttribute('data-crashed','');
   skullTimer=setTimeout(()=>skull?.removeAttribute('data-crashed'),405);
  },
  attempt(){
   intro.innerHTML=gdText('Attempt '+(++attempt));intro.hidden=false;
   intro.getAnimations().forEach(animation=>animation.cancel());
   if(intro.animate){
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animation=intro.animate(reduced?[{opacity:1},{opacity:1}]:[
     {opacity:1,transform:'translateX(0)',offset:0},{opacity:1,transform:'translateX(-4%)',offset:.56},
     {opacity:0,transform:'translateX(-24%)',offset:1}
    ],{duration:1050});
    animation.onfinish=()=>{intro.hidden=true;};
   }
  },
  controls(group){
   if(placeholder)return;
   intro.hidden=true;actions=group;placeholder=document.createComment('end-of-run controls');
   actions.replaceWith(placeholder);actions.classList.add('arcade-result-actions');viewport.append(actions);syncActions();
   // A Space release from the last jump must land on the playfield, never on Replay.
   viewport.querySelector('canvas[tabindex]')?.focus({preventScroll:true});
  },
  clear(){
   if(!cleared.hidden)return;
   panel.hidden=false;cleared.hidden=false;
   stop?.();stop=playRewardParticles(canvas,'clear');
  },
  best(label){
   if(!best.hidden)return;
   panel.hidden=false;best.querySelector('b').innerHTML=gdText(label);best.hidden=false;
   if(cleared.hidden){stop?.();stop=playRewardParticles(canvas,'best')}
  },
  reset(){
   cancelRetry();clearTimeout(skullTimer);skull?.removeAttribute('data-crashed');skull=null;
   restoreActions();intro.getAnimations().forEach(animation=>animation.cancel());intro.hidden=true;
   stop?.();stop=null;panel.hidden=true;cleared.hidden=true;best.hidden=true;
  }
 };
}

export function arcadeExitSound(dialog,sound){
 sound.prepareGame('gdPlay');sound.prepareGame('gdQuit');
 let played=false;
 function play(){
  if(played)return;
  played=true;
  sound.playGameReady('gdQuit',{level:.65,recordedOnly:true});
 }
 dialog.addEventListener('cancel',play);
 dialog.addEventListener('close',play,{once:true});
 return ()=>{play();dialog.close();};
}
