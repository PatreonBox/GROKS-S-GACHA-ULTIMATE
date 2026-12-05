import {gdText} from './gd-text.js';
import {playRewardParticles,rewardParticles} from './reward-panel.js';

export function mountArcadeResult(viewport){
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
  if(placeholder){placeholder.replaceWith(actions);actions.classList.remove('arcade-result-actions');placeholder=null;}
 }

 return {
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
  sound.playGame('gdQuit',{level:.65,recordedOnly:true});
 }
 dialog.addEventListener('cancel',play);
 dialog.addEventListener('close',play,{once:true});
 return ()=>{play();dialog.close();};
}
