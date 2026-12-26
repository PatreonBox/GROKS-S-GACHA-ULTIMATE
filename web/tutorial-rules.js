import {playerProgress,playerXpAtLevel,awardPlayerXp} from './player-progression.js';
import {rewardDemonKeys} from './demon-keys.js';

export const tutorialDraws=10;
export const tutorialTourLength=7;
// Older saves beyond My Cards resume at the Index, before the mine unlock.
export const tourStep=t=>t.version===2?t.step:Math.min(2,t.step);
export const tutorialTaps=3;
export const tutorialRetreatMessage='This tutorial doesn’t allow you to retreat :)';

export function tutorialEligible(wallet){
 return Boolean(wallet&&!wallet.tutorial&&playerProgress(wallet.playerXp).level===0&&
  wallet.battle?.status!=='active'&&!wallet.activePvpMatch);
}

export function startTutorial(wallet){
 if(wallet.tutorial?.phase==='pull')return;
 if(!tutorialEligible(wallet))throw Error('The starter tutorial is for Level 0 players.');
 rewardDemonKeys(wallet,tutorialDraws);
 wallet.tutorial={phase:'pull',draws:0};
}

export function tutorialPull(wallet,banner,count){
 const tutorial=wallet.tutorial;
 if(tutorial?.phase!=='pull'||banner!=='standard')return;
 tutorial.draws=Math.min(tutorialDraws,tutorial.draws+count);
 if(tutorial.draws===tutorialDraws)tutorial.phase='squad';
}

export function prepareTutorialBattle(wallet,battle,isFirstStage){
 if(!isFirstStage||!['squad','battle'].includes(wallet.tutorial?.phase))return;
 wallet.tutorial.phase='battle';
 battle.tutorial=true;
}

export function tutorialVictory(wallet,battle){
 if(!battle.tutorial||battle.status!=='won'||wallet.tutorial?.phase!=='battle')return;
 const levelOne=playerXpAtLevel(1),needed=Math.max(0,levelOne-(wallet.playerXp||0));
 const pendingXp=Math.max(0,(wallet.tutorial.pendingXp||0)-needed);
 wallet.playerXp=Math.max(wallet.playerXp||0,levelOne);
 wallet.tutorial={phase:'tour',version:2,step:0,pendingXp};
}

export function finishTutorialStep(wallet,index){
 const tutorial=wallet.tutorial;
 if(tutorial?.phase!=='tour'||tutorial.step!==index)throw Error('Open the current tutorial step first.');
 const step=tourStep(tutorial);
 if(step===3&&!(tutorial.taps>=tutorialTaps))throw Error('Tap the big coin three times first.');
 if(step===5&&!tutorial.packed)throw Error('Open your first coin pack.');
 if(step===2){
  // The first victory unlocks this lesson. Apply banked XP first, then
  // cover any gap to Level 3 so every starter can actually enter the mine.
  const needed=Math.max(0,playerXpAtLevel(3)-(wallet.playerXp||0));
  wallet.playerXp=(wallet.playerXp||0)+needed;
  tutorial.pendingXp=Math.max(0,(tutorial.pendingXp||0)-needed);
 }
 if(step+1<tutorialTourLength){tutorial.version=2;tutorial.step=step+1;return}
 wallet.tutorial={phase:'done'};
 awardPlayerXp(wallet,tutorial.pendingXp||0);
}

export function skipTutorial(wallet){
 if(!wallet.tutorial){
  if(!tutorialEligible(wallet))throw Error('The starter tutorial is unavailable.');
  startTutorial(wallet);
 }
 if(wallet.tutorial?.phase==='done'||wallet.tutorial?.phase==='skipped')return;
 if(wallet.battle?.tutorial&&wallet.battle.status==='active')wallet.battle=null;
 const pendingXp=wallet.tutorial?.pendingXp||0;
 wallet.tutorial={phase:'skipped'};
 awardPlayerXp(wallet,pendingXp);
}
