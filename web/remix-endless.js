import {creditArcadeKeys,arcadeKeysLeft} from './arcade-keys.js';
import {awardPlayerXp} from './player-progression.js';
import {arcadeBalanceVersion,endlessPickupInterval,endlessPickupLimit,remixPhysicsVersion,remixStep} from './remix-physics.js';

export const endlessKeyLimit=endlessPickupLimit;
export const endlessKeyResetHours=6;
const endlessKeyWindowMs=endlessKeyResetHours*60*60*1000;

export const endlessKeyInterval=(remix,version=remixPhysicsVersion)=>version>=arcadeBalanceVersion?
 endlessPickupInterval:30-Math.round(20*Math.max(0,Math.min(9,remix.tier-1))/9);
export const endlessSeconds=(ticks,remix,version)=>Math.floor(ticks*remixStep(remix,version)+1e-7);
export const endlessMilestones=(ticks,remix,version)=>Math.floor(
 endlessSeconds(ticks,remix,version)/endlessKeyInterval(remix,version));

export function endlessKeyStatus(wallet,now=Date.now(),id){
 const tally=wallet.remixEndlessKeyWindow;
 if(id!=null){
  const global=endlessKeyStatus(wallet,now),left=arcadeKeysLeft(wallet,id,now);
  return {...global,keysRemaining:Math.min(left,global.keysRemaining)};
 }
 if(!tally||tally.resetsAt<=now)return {keysRemaining:endlessKeyLimit,resetsAt:null};
 return {keysRemaining:Math.max(0,endlessKeyLimit-tally.keys),resetsAt:tally.resetsAt};
}

export function rewardEndlessRemix(wallet,run,remix,{ticks,status,pickedKeys=0},now){
 const previous=run.checkedTicks||0;
 const version=run.version??2;
 const survivedSeconds=endlessSeconds(ticks,remix,version),previousSeconds=endlessSeconds(previous,remix,version);
 const {keysRemaining,resetsAt}=endlessKeyStatus(wallet,now);
 const pickups=run.version>=arcadeBalanceVersion;
 const earned=pickups?pickedKeys-(run.checkedPickups||0):
  endlessMilestones(ticks,remix,version)-endlessMilestones(previous,remix,version);
 if(pickups)run.checkedPickups=pickedKeys;
 const demonKeys=earned>0&&keysRemaining?creditArcadeKeys(wallet,remix.id,Math.min(earned,keysRemaining),now):0;
 if(demonKeys)wallet.remixEndlessKeyWindow={
  keys:endlessKeyLimit-keysRemaining+demonKeys,resetsAt:resetsAt??now+endlessKeyWindowMs
 };
 const xp=seconds=>Math.floor(seconds*(4+remix.tier)*(run.rewardVersion>=2?10:13)/208);
 const playerXpEarned=xp(survivedSeconds)-xp(previousSeconds);
 if(playerXpEarned)awardPlayerXp(wallet,playerXpEarned);
 const best=wallet.remixEndlessBest?.[remix.id]||0;
 if(survivedSeconds>best)(wallet.remixEndlessBest??={})[remix.id]=survivedSeconds;
 run.checkedTicks=ticks;
 return {mode:'endless',verifiedTicks:ticks,survivedSeconds,demonKeys,playerXpEarned,...endlessKeyStatus(wallet,now,remix.id),terminal:Boolean(status)};
}
