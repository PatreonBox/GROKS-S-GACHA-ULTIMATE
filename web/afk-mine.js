import {achievementBoost} from './achievement-boosts.js';
import {changeCoins,coinLimit,roundCoins} from './coin-economy.js';
import {checkpointProduction,mineAwayLimit,mineEarnings,mineMachineRate,mineMachines,mineRate,mineVersion} from './mine-economy.js';

export function machineStorage(wallet,coins=0,version){
 const mine=wallet.mine;
 const machines=mineMachines.filter(machine=>mine?.machines?.[machine.id]>0);
 const weights=machines.map(machine=>mineMachineRate(mine,machine.id,version));
 const weight=weights.reduce((sum,n)=>sum+n,0);
 // The server has already capped the interval at five hours. Include any
 // fraction carried from the preceding interval in the last payable tenth.
 const limit=mineRate(mine,achievementBoost(wallet,'mine'),version)*mineAwayLimit/1000;
 const capacity=Math.max(coins,roundCoins(limit));
 let cumulative=0,allocated=0,storage=0;
 return machines.map((machine,index)=>{
  cumulative+=weights[index];
  const fraction=cumulative/weight;
  // Split the payout using the rounded capacities so no row clips a tenth.
  const nextStorage=roundCoins(capacity*fraction);
  const next=capacity?roundCoins(coins*(nextStorage/capacity)):0;
  const row={id:machine.id,coins:roundCoins(next-allocated),capacity:roundCoins(nextStorage-storage)};
  allocated=next;storage=nextStorage;
  return row;
 });
}

// Only the server's outstanding production interval can be reserved. The browser
// can shorten the offline portion when a page was suspended before it closed.
export function reserveAwayMine(wallet,now,reportedAway){
 const mine=wallet.mine;
 if(!mine?.collectedAt)return {reserved:0};
 const since=Math.max(0,now-mine.collectedAt);
 const away=Number.isSafeInteger(reportedAway)&&reportedAway>=0?Math.min(since,reportedAway):since;
 const total=mineEarnings(wallet,now);
 const onlineDuration=Math.max(0,total.elapsed-away);
 const online=mineEarnings(wallet,mine.collectedAt+onlineDuration).coins;
 const offline=roundCoins(total.coins-online);
 const version=mineVersion(mine);
 // Advance the normal checkpoint with its original fractional remainder.
 checkpointProduction(wallet,now,total,{online:false});
 changeCoins(wallet,online);
 if(!offline)return {reserved:0};
 const machineRows=machineStorage(wallet,offline,version);
 const previous=mine.afk?.pending;
 const rows=machineRows.map(row=>{
  const stored=previous?.rows?.find(item=>item.id===row.id)?.coins||0;
  return {...row,coins:Math.max(stored,Math.min(row.capacity,roundCoins(stored+row.coins)))};
 });
 const coins=roundCoins(rows.reduce((sum,row)=>sum+row.coins,0));
 mine.afk??={};
 mine.afk.pending={coins,rows,awayMs:Math.min(Number.MAX_SAFE_INTEGER,(previous?.awayMs||0)+away),returnedAt:now};
 return {reserved:roundCoins(coins-(previous?.coins||0))};
}

export function claimAwayMine(wallet,now){
 const afk=wallet.mine?.afk;
 const stored=afk?.pending;
 if(!stored?.coins)throw Error('There are no AFK coins to collect.');
 if(stored.coins>coinLimit-wallet.coins)throw Error('Spend some coins to make room for this collection.');
 const coins=changeCoins(wallet,stored.coins);
 afk.last={...stored,claimedAt:now};
 delete afk.pending;
 return {coins};
}
