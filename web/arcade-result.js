import {gdText} from './gd-text.js';
import {playRewardParticles,rewardParticles} from './reward-panel.js';

export function mountArcadeResult(viewport){
 const dialog=viewport.closest('dialog'),key='gdlb.arcadeAutoRetry',delayKey='gdlb.arcadeRetrySeconds';
 const delays=[0,.25,.5,1,2,3,4,5];
 const settings=document.createElement('div');
 settings.className='arcade-retry-settings';
 const delay=document.createElement('select');
 delay.className='arcade-retry-delay';delay.setAttribute('aria-label','Auto retry delay');delay.title='Auto retry delay';
 for(const seconds of delays)delay.add(new Option(seconds===0?'Instant':seconds+' s',String(seconds)));
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='arcade-auto-retry';toggle.setAttribute('role','switch');
 toggle.setAttribute('aria-label','Auto retry');
 toggle.innerHTML=gdText('Auto retry')+'<b class="retry-state" aria-hidden="true"></b>';
 const countdown=document.createElement('div');
 countdown.className='arcade-retry-clock';countdown.hidden=true;
 countdown.innerHTML='<b>'+gdText('Retry in')+' <time></time></b><div class="xp-track" role="progressbar" aria-label="Time until retry" aria-valuemin="0"><i></i></div>';
 viewport.append(countdown);
 const time=countdown.querySelector('time'),meter=countdown.querySelector('.xp-track');
 let seconds=1,enabled=false,pending=null,timer=0,clockFrame=0,skullTimer=0,skull=null;
 try{
  enabled=localStorage.getItem(key)==='on';
  const saved=localStorage.getItem(delayKey);
  if(saved!==null&&delays.map(String).includes(saved))seconds=Number(saved);
 }catch{}
 delay.value=String(seconds);
 const topDialog=()=>Array.from(document.querySelectorAll('dialog[open]')).at(-1);
 const sync=()=>{
  toggle.setAttribute('aria-checked',String(enabled));
  toggle.querySelector('.retry-state').textContent=enabled?'On':'Off';
 };
 function suspend(){clearTimeout(timer);cancelAnimationFrame(clockFrame);countdown.hidden=true;}
 function cancelRetry(){suspend();pending=null;}
 function arm(){
  suspend();
  if(!enabled||!pending||document.hidden||!document.hasFocus()||topDialog()!==dialog)return;
  const due=pending.at+seconds*1000;
  function tick(){
   const left=Math.max(0,due-performance.now()),remaining=Math.ceil(left/100)/10;
   const label=remaining.toFixed(1)+'s';
   if(time.textContent!==label){
    time.textContent=label;meter.setAttribute('aria-valuenow',String(remaining));
   }
   meter.style.setProperty('--xp-fill',(left/(seconds*10))+'%');
   if(left>0)clockFrame=requestAnimationFrame(tick);
  }
  if(seconds&&due>performance.now()){
   countdown.hidden=false;meter.setAttribute('aria-valuemax',String(seconds));tick();
  }
  timer=setTimeout(()=>{
   suspend();
   if(!dialog.open||document.hidden||!document.hasFocus()||!pending)return;
   if(topDialog()!==dialog)return;
   const action=pending.action;pending=null;action();
  },Math.max(0,due-performance.now()));
 }
 toggle.addEventListener('click',()=>{
  enabled=!enabled;
  try{localStorage.setItem(key,enabled?'on':'off');}catch{}
  if(pending)pending.at=performance.now();
  sync();arm();
 });
 delay.addEventListener('change',()=>{
  seconds=Number(delay.value);
  try{localStorage.setItem(delayKey,delay.value);}catch{}
  arm();
 });
 settings.append(toggle,delay);
 sync();dialog.querySelector('.minigame-actions').prepend(settings);
 const resume=()=>{if(pending){pending.at=performance.now();arm();}};
 const hide=()=>{if(document.hidden)suspend();else resume();};
 const resumeFromDialog=event=>{if(event.target!==dialog&&dialog.open&&pending)resume();};
 document.addEventListener('close',resumeFromDialog,true);
 document.addEventListener('visibilitychange',hide);
 window.addEventListener('focus',resume);
 window.addEventListener('blur',suspend);
 dialog.addEventListener('close',()=>{
  document.removeEventListener('close',resumeFromDialog,true);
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
 const preparing=document.createElement('div');
 preparing.className='arcade-preparing';preparing.hidden=true;
 preparing.innerHTML='<strong></strong><div class="xp-track" role="progressbar"><i></i></div>';
 viewport.append(preparing);
 const caption=preparing.querySelector('strong'),progress=preparing.querySelector('[role="progressbar"]');
 function loading(text=''){
  if(text)cancelRetry();
  preparing.hidden=!text;
  viewport.setAttribute('aria-busy',String(Boolean(text)));
  if(text){caption.innerHTML=gdText(text);progress.setAttribute('aria-label',text);}
 }
 let stop,attempt=0,actions,placeholder;
 function restoreActions(){
  if(placeholder){actions.hidden=false;placeholder.replaceWith(actions);actions.classList.remove('arcade-result-actions');placeholder=null;}
 }

 return {
  loading,
  cancelRetry,pauseRetry:suspend,
  retryOnCrash(action,at=performance.now()){pending={action,at};arm();},
  showCrash(label){
   clearTimeout(skullTimer);skull=label;skull.setAttribute('data-crashed','');
   skullTimer=setTimeout(()=>skull?.removeAttribute('data-crashed'),405);
  },
  attempt(){
   loading();intro.innerHTML=gdText('Attempt '+(++attempt));intro.hidden=false;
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
   actions.replaceWith(placeholder);actions.classList.add('arcade-result-actions');viewport.append(actions);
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
   loading();cancelRetry();clearTimeout(skullTimer);skull?.removeAttribute('data-crashed');skull=null;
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
 dialog.addEventListener('close',play,{once:true});
 return ()=>{play();dialog.close();};
}
