import {boost} from './plaza/rates.js';
import {difficulties} from './drop-access.js';
import {impossibleCategory} from './impossible-cards.js';

export const legacyCardLevelCap=20;
export const trainingLevelCap=50;
const caps=new Map(difficulties.map((difficulty,tier)=>[difficulty,[5,20,20,20,25,25,30,35,40,45,50][tier]]));
caps.set(impossibleCategory,50);
export const cardLevelCap=difficulty=>caps.get(difficulty)??50;
export const xpAt=level=>25*(level-1)*level/2;
export const drillCardXpPerClear=6;
const fuel=[10,15,25,40,65,100,155,240,360,550,825,1200];

export const savedCardXP=progress=>Math.min(xpAt(cardLevelCap()),Math.max(0,Math.floor(Number(progress?.xp)||0)));
export function cardGrowth(progress,difficulty,legacy=false){
 const cap=legacy?legacyCardLevelCap:cardLevelCap(difficulty),xpCap=xpAt(cap);
 const xp=Math.min(xpCap,savedCardXP(progress));
 const level=Math.min(cap,Math.floor((1+Math.sqrt(1+8*xp/25))/2)),maxed=level===cap;
 const stepXP=xp-xpAt(level),stepSize=xpAt(level+1)-xpAt(level);
 return {xp,level,cap,maxed,room:xpCap-xp,stepXP,stepSize,
  remaining:maxed?0:stepSize-stepXP,ratio:maxed?1:stepXP/stepSize};
}

export const feedXP=tier=>fuel[tier]||fuel[0];
// Spare standard copies can go into training. A level keeps a copy and all foil finishes.
export function spareCopies(record){
 return Math.max(0,record.copies-Math.max(1,(record.holoCopies||0)+(record.antimatterCopies||0)));
}

export function addCardXP(progress,amount,difficulty){
 const prior=cardGrowth(progress,difficulty),earned=Math.min(prior.room,amount);
 if(earned>0)progress.xp=prior.xp+earned;
 return {before:prior.level,after:cardGrowth(progress,difficulty).level,xp:earned};
}

// Keep fractional Training XP across short drills.
export function trainingXP(wallet,xp){
 xp*=boost(wallet,'training');
 const bonus=wallet.clanBonus?.training;
 if(!bonus||!xp)return xp;
 const credit=xp*bonus+(wallet.clanTrainingCarry||0);
 wallet.clanTrainingCarry=credit%100;
 return xp+Math.floor(credit/100);
}
