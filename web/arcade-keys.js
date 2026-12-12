import {rewardDemonKeys} from './demon-keys.js';

export const dailyArcadeLimit=5;
export const puzzlePayout={easy:1,normal:2,hard:3};
const utcDay=now=>Math.floor(now/86400000);

export function arcadeKeysLeft(wallet,game,now=Date.now()){
 const daily=wallet.arcadeKeys;
 return daily?.day===utcDay(now)?Math.max(0,dailyArcadeLimit-(daily.earned[game]||0)):dailyArcadeLimit;
}
export function creditArcadeKeys(wallet,game,amount,now){
 const left=arcadeKeysLeft(wallet,game,now);
 const keys=rewardDemonKeys(wallet,Math.min(amount,left));
 if(keys){
  if(wallet.arcadeKeys?.day!==utcDay(now))wallet.arcadeKeys={day:utcDay(now),earned:{}};
  wallet.arcadeKeys.earned[game]=dailyArcadeLimit-left+keys;
 }
 return keys;
}
