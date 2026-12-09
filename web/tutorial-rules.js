import {playerProgress,playerXpAtLevel,awardPlayerXp} from './player-progression.js';
import {rewardDemonKeys} from './demon-keys.js';

export const tutorialDraws=10;
export const tutorialTourLength=8;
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
 const attack=Math.min(...battle.allies.map(card=>card.attack));
 const hp=Math.min(...battle.allies.map(card=>card.maxHp));
 for(const [index,card] of battle.enemies.entries()){
  const scale=index===0?1.4:.83;
  card.hp=card.maxHp=Math.max(1,Math.min(card.maxHp,Math.round(attack*scale)));
  card.attack=Math.max(1,Math.min(card.attack,Math.round(hp*.075)));
  if(index===1)card.shield=Math.round(card.maxHp*.12);
 }
}

export function tutorialVictory(wallet,battle){
 if(!battle.tutorial||battle.status!=='won'||wallet.tutorial?.phase!=='battle')return;
 const levelOne=playerXpAtLevel(1),needed=Math.max(0,levelOne-(wallet.playerXp||0));
 const pendingXp=Math.max(0,(wallet.tutorial.pendingXp||0)-needed);
 wallet.playerXp=Math.max(wallet.playerXp||0,levelOne);
 wallet.tutorial={phase:'tour',step:0,pendingXp};
}

export function finishTutorialStep(wallet,index){
 const tutorial=wallet.tutorial;
 if(tutorial?.phase!=='tour'||tutorial.step!==index)throw Error('Open the current tutorial step first.');
 if(index+1<tutorialTourLength){tutorial.step++;return}
 wallet.tutorial={phase:'done'};
 awardPlayerXp(wallet,tutorial.pendingXp||0);
}

export function skipTutorial(wallet){
 if(!wallet.tutorial&&!tutorialEligible(wallet))throw Error('The starter tutorial is unavailable.');
 if(wallet.tutorial?.phase==='done'||wallet.tutorial?.phase==='skipped')return;
 if(wallet.battle?.tutorial&&wallet.battle.status==='active')wallet.battle=null;
 const pendingXp=wallet.tutorial?.pendingXp||0;
 wallet.tutorial={phase:'skipped'};
 awardPlayerXp(wallet,pendingXp);
}
