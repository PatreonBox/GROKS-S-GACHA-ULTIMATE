import {gemTenths} from '../web/card-economy.js';
import {changeCoins,coinLimit,roundCoins} from '../web/coin-economy.js';
import {prepareDemonPull,rollDemonBanner} from '../web/demon-banner.js';
import {demonKeyRestockMs,initDemonKeys,rewardDemonKeys} from '../web/demon-keys.js';
import {saveDemonOpening} from '../web/game-rules.js';
import {mineEarnings,settleMine} from '../web/mine-economy.js';

const rewards=[
 {keys:10,gems:50},
 {keys:15,gems:100},
 {keys:20,gems:100},
 {draws:10},
 {coinPercent:30},
 {keys:25,gems:150},
 {keys:30,gems:200}
];

function progress(wallet,now){
 const {claimed=0,lastClaimDay=-1}=wallet.dailyRewards??{};
 const day=Math.max(lastClaimDay,Math.floor(now/demonKeyRestockMs));
 return {claimed,day,claimedToday:lastClaimDay===day};
}

function coinBonus(balance,percent){
 const rounded=Math.round(balance*percent/10)/10;
 return roundCoins(Math.min(coinLimit-balance,rounded));
}

export function dailyRewardView(wallet,now=Date.now()){
 const {claimed,day,claimedToday}=progress(wallet,now),total=rewards.length;
 const complete=claimed===total,currentDay=claimedToday?claimed:claimed+1;
 const reward=rewards[currentDay-1];
 const pending=wallet.pending?(wallet.pending.dailyRewardDay?'daily':'other'):null;
 const status=complete?'complete':claimedToday?'claimed':reward.draws&&pending?'finish-opening':'ready';
 const nextAt=claimedToday&&!complete?(day+1)*demonKeyRestockMs:null;
 const current=complete?null:{day:currentDay,...reward};
 const next=complete||currentDay===total?null:{day:currentDay+1,...rewards[currentDay]};
 if(current?.coinPercent){
  const balance=roundCoins(Math.min(coinLimit,wallet.coins+mineEarnings(wallet,now).coins));
  current.coins=claimedToday?wallet.dailyRewards.coins:coinBonus(balance,current.coinPercent);
 }
 return {now,claimed,total,current,next,status,nextAt,pending};
}

export async function prepareDailyReward(args,getPool){
 const {day}=args;
 const reward=Number.isSafeInteger(day)&&day>=1?rewards[day-1]:null;
 if(!reward||Object.keys(args).length!==1)throw Error('Choose an available daily reward.');
 const opening=reward.draws?await prepareDemonPull({banner:'pro'},getPool):null;
 return {cards:Boolean(opening),opensChests:Boolean(opening),apply(wallet,records,changes,now,_online,mintSerial){
  const {claimed,day:today,claimedToday}=progress(wallet,now);
  if(day!==claimed+1)throw Error('Check the current day in Daily Rewards.');
  if(claimedToday)throw Error('Your next reward unlocks at the daily reset.');
  if(opening&&wallet.pending)throw Error('Finish your current opening first.');
  initDemonKeys(wallet);
  settleMine(wallet,now);
  const result={day};
  if(reward.keys)result.keys=rewardDemonKeys(wallet,reward.keys);
  if(reward.gems){
   const balance=gemTenths(wallet.gems);
   const paid=Math.min(Number.MAX_SAFE_INTEGER-balance,gemTenths(reward.gems));
   wallet.gems=(balance+paid)/10;
   result.gems=paid/10;
  }
  if(reward.coinPercent)result.coins=changeCoins(wallet,coinBonus(wallet.coins,reward.coinPercent));
  if(opening){
   const pull=rollDemonBanner('pro',reward.draws,wallet,opening);
   saveDemonOpening(wallet,records,changes,{...pull,keyCost:0,dailyRewardDay:day},now,mintSerial);
   result.draws=reward.draws;
  }
  wallet.dailyRewards={claimed:day,lastClaimDay:today,...(reward.coinPercent?{coins:result.coins}:{})};
  return result;
 }};
}
