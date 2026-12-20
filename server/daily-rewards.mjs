import {earnGems} from '../web/card-economy.js';
import {gemTenths,gemBalance} from '../web/card-economy.js';
import {earnCoins,coinLimit,roundCoins} from '../web/coin-economy.js';
import {prepareDemonPull,rollDemonBanner} from '../web/demon-banner.js';
import {demonKeyRestockMs,initDemonKeys,rewardDemonKeys,rewardSpecialKeys} from '../web/demon-keys.js';
import {saveDemonOpening} from '../web/game-rules.js';
import {mineEarnings,settleMine} from '../web/mine-economy.js';

import {dailyPrizes as rewards} from '../web/daily-prizes.js';
import {byId} from '../web/plaza/catalog.js';

// Give stronger luck priority without burning any remaining purchased minutes.
function grantLuck(wallet,reward,now){
 const id=reward.luck===3?'jackpot':'double',others=[],pending=new Map([[id,reward.minutes*60000]]);
 for(const b of wallet.rhythm||[]){
  if(byId[b.id]?.effect!=='luck'){others.push(b);continue}
  const ms=b.until-Math.max(b.from,now);
  if(ms>0)pending.set(b.id,(pending.get(b.id)||0)+ms);
 }
 let from=now;
 for(const [key,ms] of [...pending].sort(([a],[b])=>byId[b].mult-byId[a].mult)){
  others.push({id:key,from,until:from+ms});
  from+=ms;
 }
 wallet.rhythm=others;
}

function progress(wallet,now){
 const {claimed=0,lastClaimDay=-1}=wallet.dailyRewards??{};
 const day=Math.max(lastClaimDay,Math.floor(now/demonKeyRestockMs));
 return {claimed,day,claimedToday:lastClaimDay===day};
}

function coinBonus(balance,percent){
 const rounded=Math.round(balance*percent/10)/10;
 return roundCoins(Math.min(coinLimit-balance,rounded));
}

export async function restoreDailyReceipts(db,playerId,wallet){
 const daily=wallet.dailyRewards;
 if(!daily?.claimed||daily.receipts)return;
 const {results}=await db.prepare(`SELECT json_extract(result,'$.result') AS prize FROM game_requests
  WHERE player_id=? AND json_extract(result,'$.action')='daily.reward.claim' ORDER BY created_at`).bind(playerId).all();
 daily.receipts={};
 for(const {prize} of results){
  const reward=JSON.parse(prize);
  if(reward?.day>0&&reward.day<=daily.claimed)daily.receipts[reward.day]=reward;
 }
}

export function dailyRewardView(wallet,now=Date.now()){
 const {claimed,day,claimedToday}=progress(wallet,now),total=rewards.length;
 const complete=claimed===total,currentDay=claimedToday?claimed:claimed+1;
 const reward=rewards[currentDay-1];
 const status=complete?'complete':claimedToday?'claimed':'ready';
 const nextAt=claimedToday&&!complete?(day+1)*demonKeyRestockMs:null;
 const current=complete?null:{day:currentDay,...reward};
 const next=complete||currentDay===total?null:{day:currentDay+1,...rewards[currentDay]};
 if(current?.coinPercent){
  const balance=roundCoins(Math.min(coinLimit,wallet.coins+mineEarnings(wallet,now).coins));
  current.coins=claimedToday?(wallet.dailyRewards.receipts?.[currentDay]?.coins??wallet.dailyRewards.coins):coinBonus(balance,current.coinPercent);
 }
 const history=rewards.slice(0,claimed).map((prize,index)=>{
  const day=index+1,received=wallet.dailyRewards?.receipts?.[day];
  const past={day,...prize,...received};
  if(prize.coinPercent&&!Number.isFinite(past.coins)&&Number.isFinite(wallet.dailyRewards?.coins))past.coins=wallet.dailyRewards.coins;
  return past;
 });
 return {now,claimed,total,current,next,status,nextAt,history};
}

export async function prepareDailyReward(args,getPool){
 const {day}=args;
 const reward=Number.isSafeInteger(day)&&day>=1?rewards[day-1]:null;
 if(!reward||Object.keys(args).length!==1)throw Error('Choose an available daily reward.');
 const banner=reward.banner||'pro';
 const opening=reward.draws?await prepareDemonPull({banner},getPool):null;
 return {cards:Boolean(opening),apply(wallet,records,changes,now,_online,mintSerial){
  const {claimed,day:today,claimedToday}=progress(wallet,now);
  if(day!==claimed+1)throw Error('Check the current day in Daily Rewards.');
  if(claimedToday)throw Error('Your next reward unlocks at the daily reset.');
  initDemonKeys(wallet);
  settleMine(wallet,now);
  const result={day};
  if(reward.keys)result.keys=rewardDemonKeys(wallet,reward.keys);
  if(reward.specialKeys)result.specialKeys=rewardSpecialKeys(wallet,reward.specialKeys);
  if(reward.luck){
   grantLuck(wallet,reward,now);
   result.luck=reward.luck;
   result.minutes=reward.minutes;
  }
  if(reward.gems){
   const balance=gemTenths(wallet.gems);
   const before=wallet.gems;
   earnGems(wallet,gemTenths(reward.gems));
   result.gems=roundCoins(wallet.gems-before);
  }
  if(reward.coinPercent)result.coins=earnCoins(wallet,coinBonus(wallet.coins,reward.coinPercent));
  if(opening){
   const pull=rollDemonBanner(banner,reward.draws,wallet,opening);
   saveDemonOpening(wallet,records,changes,{...pull,keyCost:0,dailyRewardDay:day},now,mintSerial);
   result.draws=reward.draws;
  }
  const receipts={...wallet.dailyRewards?.receipts};
  if(claimed>=5&&Number.isFinite(wallet.dailyRewards?.coins)&&!receipts[5])receipts[5]={coins:wallet.dailyRewards.coins};
  receipts[day]=result;
  wallet.dailyRewards={claimed:day,lastClaimDay:today,receipts};
  return result;
 }};
}
