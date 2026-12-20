import {compactStat} from './display-numbers.js';
import {gemTenths} from './card-economy.js';
import {campaignStages,stageCleared} from './campaign.js';

export const starterDemonKeys=30;
export const demonKeyPrice=15;
export const demonKeyDailyStock=50;
export const demonKeyRestockMs=24*60*60*1000;
export const keyLimit=Number.MAX_SAFE_INTEGER;
export const legacyCampaignKeyReward=10;
export const demonKeyDiscordBonus=15;
export const boosterKeys=50;

export function initDemonKeys(wallet){
 if(wallet.demonBanner){
  // Earlier Arena payouts were included in both counters. Split that balance only once.
  if(!wallet.specialKeys||wallet.demonBanner.splitKeys)return false;
  wallet.demonKeys=Math.max(0,wallet.demonKeys-wallet.specialKeys);
  wallet.demonBanner.splitKeys=true;
  return true;
 }
 const cleared=campaignStages.filter(stage=>stageCleared(wallet,stage.id)).length;
 wallet.demonKeys=starterDemonKeys+cleared*legacyCampaignKeyReward;
 wallet.demonBanner={};
 return true;
}

export function rewardDemonKeys(wallet,count){
 if(!Number.isSafeInteger(count)||count<0)throw Error('Invalid Demon Key reward.');
 initDemonKeys(wallet);
 const prior=wallet.demonKeys;
 wallet.demonKeys=prior+Math.min(keyLimit-prior,count);
 return wallet.demonKeys-prior;
}

export function releaseAchievementKeys(wallet){
 if(wallet.pending||!wallet.demonKeysToClaim)return 0;
 const keys=rewardDemonKeys(wallet,wallet.demonKeysToClaim);
 wallet.demonKeysToClaim-=keys;
 if(!wallet.demonKeysToClaim)delete wallet.demonKeysToClaim;
 wallet.achievementKeysPaid=(wallet.achievementKeysPaid||0)+keys;
 return keys;
}

export function claimDemonKeys(wallet){
 if(wallet.pending)throw Error('Finish your current opening to receive your achievement keys.');
 const keys=releaseAchievementKeys(wallet);
 if(!keys)throw Error('There are no achievement keys ready to add.');
 return {keys};
}

export function demonKeyStock(wallet,now=Date.now()){
 const saved=wallet?.demonBanner?.keyShop;
 const day=Math.max(Math.floor(now/demonKeyRestockMs),saved?.day??0);
 const purchased=saved?.day===day?saved.purchased:0;
 return {day,remaining:Math.max(0,demonKeyDailyStock-purchased),restocksAt:(day+1)*demonKeyRestockMs};
}

export function buyDemonKeys(wallet,args,now){
 const {quantity}=args;
 if(Object.keys(args).length!==1||!Number.isSafeInteger(quantity)||quantity<1||quantity>demonKeyDailyStock)
  throw Error('Choose between 1 and '+demonKeyDailyStock+' Demon Keys.');
 initDemonKeys(wallet);
 const {day,remaining}=demonKeyStock(wallet,now);
 if(quantity>remaining)throw Error(remaining?'You can buy '+remaining+' more Demon '+(remaining===1?'Key':'Keys')+' today.':
  'Today’s Demon Keys are sold out. Check the restock timer.');
 const gems=quantity*demonKeyPrice,cost=gemTenths(gems),balance=gemTenths(wallet.gems);
 if(cost>balance)throw Error('You need '+compactStat(gems)+' gems for these Demon Keys.');
 if(quantity>keyLimit-wallet.demonKeys)throw Error('Your Demon Key balance is full.');
 wallet.gems=(balance-cost)/10;
 rewardDemonKeys(wallet,quantity);
 wallet.demonBanner.keyShop={day,purchased:demonKeyDailyStock-remaining+quantity};
 return {keys:quantity,gems};
}

export function rewardSpecialKeys(wallet,count){
 if(!Number.isSafeInteger(count)||count<0)throw Error('Invalid Special Key reward.');
 initDemonKeys(wallet);
 const prior=wallet.specialKeys||0;
 wallet.specialKeys=prior+Math.min(keyLimit-prior,count);
 wallet.demonBanner.splitKeys=true;
 return wallet.specialKeys-prior;
}

export function spendKeys(wallet,amount){
 if(!Number.isSafeInteger(amount)||amount<0||wallet.demonKeys<amount)throw Error('Invalid key cost.');
 wallet.demonKeys-=amount;
}
