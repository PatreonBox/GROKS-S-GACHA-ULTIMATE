import {boost} from './plaza/rates.js';
import {currencyLimit} from './display-numbers.js';
export const coinEconomyVersion=1;
export const coinDivisor=10;
export const startingCoins=150;
export const coinLimit=currencyLimit;
export const roundCoins=value=>Number(value.toFixed(1));
export const coinRewardRatio=5/6;
export const coinReward=amount=>roundCoins(amount*coinRewardRatio);
export const validCoinAmount=value=>Number.isFinite(value)&&value>=0&&value<=coinLimit&&roundCoins(value)===value;
export {compactStat as formatCoins} from './display-numbers.js';

// Rewards only. Trades, refunds, admin grants and stored AFK balances are exact.
export function earnCoins(wallet,amount,category='coins'){
 if(amount>0)amount*=boost(wallet,category);
 if(wallet.clanBonus?.coins&&amount>0){
  const extra=Math.round(amount*coinDivisor)*wallet.clanBonus.coins+(wallet.clanCoinCarry||0);
  wallet.clanCoinCarry=extra%100;
  amount+=Math.floor(extra/100)/coinDivisor;
 }
 return changeCoins(wallet,amount);
}

// Track gross receipts during a verified command, even if it also spends coins.
// Only server-tracked wallets have an entry. Never persist this counter.
const receipts=new WeakMap();
export function trackCoinReceipts(wallet){
 receipts.set(wallet,0);
 return ()=>roundCoins(receipts.get(wallet));
}
export function changeCoins(wallet,amount){
 const before=wallet.coins||0;
 wallet.coins=roundCoins(Math.min(coinLimit,before+amount));
 const credited=roundCoins(wallet.coins-before);
 if(credited>0&&receipts.has(wallet))receipts.set(wallet,receipts.get(wallet)+credited);
 return credited;
}

export const coinsFromSalePoints=units=>Math.max(.1,roundCoins(units/1000));

export const oldCoinAmount=value=>Math.floor(Math.max(0,value)/coinDivisor);
const coinPriceMultiplier=1.5;
export const coinPrice=amount=>Math.ceil(amount*coinPriceMultiplier);
export const previousCoinPrice=amount=>Math.floor(amount/coinPriceMultiplier);

function rescale(record,fields){
 if(!record)return;
 for(const key of fields)if(Number.isFinite(record[key]))record[key]=oldCoinAmount(record[key]);
}

function rescaleLegacyWallet(wallet){
 rescale(wallet,['coins']);
 if(wallet.achievementProgress)rescale(wallet.achievementProgress,['mine']);
 for(const stage of Object.values(wallet.campaign||{}))rescale(stage,['clearPrize','masteryPrize']);
 rescale(wallet.armyReceipt?.result,['coins']);
 const kingdom=wallet.kingdom;
 for(const group of ['houses','forges','gemMines','defences','storage']){
  for(const building of kingdom?.[group]||[])rescale(building,['price']);
 }
 const battle=wallet.battle;
 if(battle){
  rescale(battle,['earned']);
  for(const enemy of battle.enemies||[])rescale(enemy,['bounty']);
  for(const event of battle.events||[]){
   if(event.kind==='knockout')rescale(event,['amount']);
  }
  if(Array.isArray(battle.log)){
   battle.log=battle.log.map(line=>line.replace(/ · \+([0-9,]+) coins\.$/u,(_,value)=>
    ' · +'+oldCoinAmount(Number(value.replaceAll(',',''))).toLocaleString('en-US')+' coins.'));
  }
  rescale(battle.campaignReceipt,['coins','clearPrize','masteryPrize','bountyBonus']);
 }
 // The legacy mine remainder was recorded in thousandths of an old coin.
 // Its integer also equals the new remainder in ten-thousandths of a coin.
 wallet.coinEconomyVersion=coinEconomyVersion;
}

export function needsCoinNormalization(wallet){
 return (wallet.coinEconomyVersion||0)<coinEconomyVersion||Object.hasOwn(wallet,'coinTapRemainder')||
  Object.hasOwn(wallet,'mineTapSixths')||Object.hasOwn(wallet,'cardSaleUnits');
}

export function normalizeCoinWallet(wallet){
 if(!wallet)return wallet;
 if((wallet.coinEconomyVersion||0)<coinEconomyVersion)rescaleLegacyWallet(wallet);
 if(Object.hasOwn(wallet,'coinTapRemainder')){
  changeCoins(wallet,(wallet.coinTapRemainder||0)/coinDivisor);
  delete wallet.coinTapRemainder;
 }
 if(Object.hasOwn(wallet,'mineTapSixths')){
  // Taps now settle in whole tenths. Credit any final partial tenth once.
  if(wallet.mineTapSixths>0)changeCoins(wallet,1/coinDivisor);
  delete wallet.mineTapSixths;
 }
 if(Object.hasOwn(wallet,'cardSaleUnits')){
  if(wallet.cardSaleUnits>0)changeCoins(wallet,coinsFromSalePoints(wallet.cardSaleUnits));
  delete wallet.cardSaleUnits;
 }
 return wallet;
}

export function normalizeCoinReceipt(action,result){
 if(typeof action!=='string')return result;
 if(action==='mine.code')rescale(result,['amount']);
 if(action==='mine.tap')rescale(result,['gain']);
 if(action==='mine.machine')rescale(result,['cost']);
 if(action==='mine.collect')rescale(result?.receipt,['coins']);
 if(action==='army.finish')rescale(result,['coins']);
 if(action==='cube.equip')rescale(result?.cube,['price']);
 if(action==='admin.adjust'&&result?.field==='coins')rescale(result,['value']);
 if(action==='admin.kingdom.finish'||action.startsWith('kingdom.')){
  rescale(result,['price']);
  for(const key of ['tower','house','forge','building','spike-shooter'])rescale(result?.[key],['price']);
 }
 return result;
}
