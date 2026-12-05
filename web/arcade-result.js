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
 let stop;
 return {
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
   stop?.();stop=null;panel.hidden=true;cleared.hidden=true;best.hidden=true;
  }
 };
}
