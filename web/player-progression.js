import {boost} from './plaza/rates.js';
export const defaultOpeningXp=5;
const perPack={common:defaultOpeningXp,uncommon:defaultOpeningXp,rare:defaultOpeningXp,'super-rare':defaultOpeningXp,
 epic:defaultOpeningXp,legendary:defaultOpeningXp,mythic:10,godly:15};
export const packPlayerXp=id=>perPack[id]||0;
export const packXpLimit=50;
const packXpWindowMs=60*60*1000;
const recentPackOpenings=(wallet,now)=>(wallet?.packXpOpenings||[]).filter(at=>at>now-packXpWindowMs);

export function packXpAllowance(wallet,now=Date.now()){
 const recent=recentPackOpenings(wallet,now);
 return {
  remaining:packXpLimit-recent.length,
  nextAt:recent.length?Math.min(...recent)+packXpWindowMs:0
 };
}

export function awardPackXp(wallet,packId,count,now,perDraw=packPlayerXp(packId)){
 const recent=recentPackOpenings(wallet,now);
 const packs=Math.min(count,packXpLimit-recent.length);
 let xp=packs*perDraw;
 if(xp>0){
  wallet.packXpOpenings=recent.concat(Array(packs).fill(now));
  xp=awardPlayerXp(wallet,xp)??xp;
 }
 return {xp,capped:count-packs};
}

// Level 1 stays at 100. The same integer transform migrates saves in 0038.
const originalGoal=level=>Math.ceil((120*level+17*level*(level-1)+level*(level-1)*(2*level-1)/3)*5/6);
export function playerXpAtLevel(level){
 const xp=originalGoal(level);
 return xp<=100?xp:100+Math.ceil((xp-100)*13/10);
}
export function playerProgress(totalXp){
 const total=Number.isSafeInteger(totalXp)&&totalXp>0?totalXp:0;
 let low=0,high=1;
 while(playerXpAtLevel(high)<=total)high*=2;
 while(high-low>1){
  const mid=Math.floor((low+high)/2);
  if(playerXpAtLevel(mid)<=total)low=mid;else high=mid;
 }
 const xp=total-playerXpAtLevel(low),goal=playerXpAtLevel(low+1)-playerXpAtLevel(low);
 return {level:low,xp,goal,total,ratio:xp/goal};
}
export const maxPlayerLevel=playerProgress(Number.MAX_SAFE_INTEGER).level;

export function awardPlayerXp(wallet,amount){
 amount*=boost(wallet,'xp');
 if(!(amount>0))return;
 const lesson=wallet.tutorial;
 if(lesson&&['pull','squad','battle','tour'].includes(lesson.phase)){
  lesson.pendingXp=Math.min(Number.MAX_SAFE_INTEGER,(lesson.pendingXp||0)+Math.floor(amount));
  return;
 }
 if(wallet.clanBonus?.xp){
  const extra=Math.floor(amount)*wallet.clanBonus.xp+(wallet.clanXpCarry||0);
  wallet.clanXpCarry=extra%100;
  amount+=Math.floor(extra/100);
 }
 wallet.playerXp=Math.min(Number.MAX_SAFE_INTEGER,(wallet.playerXp||0)+Math.floor(amount));
 return Math.floor(amount);
}

export function minePlayerXp(wallet,taps,now){
 if(!taps)return;
 const day=Math.floor(now/86_400_000),previous=wallet.minePlayerXp;
 const state=previous?.day===day?previous:{day,taps:0};
 const prior=Math.floor(state.taps/32);
 state.taps=Math.min(36*32,state.taps+taps);
 wallet.minePlayerXp=state;
 awardPlayerXp(wallet,Math.floor(state.taps/32)-prior);
}
