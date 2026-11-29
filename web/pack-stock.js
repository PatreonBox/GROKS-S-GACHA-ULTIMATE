export const packStockLimit=100;
export const packRestockMs=60_000;
export const offlinePackRestockMs=10*packRestockMs;
export const packPresenceMs=25_000;
export const pendingPackLimit=150; // Already purchased openings can be larger.
const previousSharedLimit=150;
const oldStockLimit=30;
const oldRestockMs=3*packRestockMs;
const activeWeight=offlinePackRestockMs/packRestockMs;
const stockVersion=2;

function oldQuantity(saved,limit,interval,now){
 if(!saved?.nextAt)return limit;
 const refill=now>=saved.nextAt?1+Math.floor((now-saved.nextAt)/interval):0;
 return Math.min(limit,saved.quantity+refill);
}
function legacyStock(stock,now){
 if(!stock)return null;
 if(Number.isInteger(stock.quantity)){
  return {quantity:Math.min(packStockLimit,stock.quantity),at:Math.min(now,(stock.nextAt||now+packRestockMs)-packRestockMs),progress:0,leases:{}};
 }
 const entries=Object.values(stock).filter(entry=>entry?.nextAt&&entry.quantity<oldStockLimit).map(entry=>({
  quantity:entry.quantity,nextAt:entry.nextAt+(entry.interval===oldRestockMs?0:oldRestockMs-packRestockMs)
 }));
 if(!entries.length)return null;
 const at=Math.min(now,Math.max(...entries.map(entry=>entry.nextAt-oldRestockMs)));
 const spent=entries.reduce((sum,entry)=>sum+oldStockLimit-oldQuantity(entry,oldStockLimit,oldRestockMs,at),0);
 return {quantity:Math.min(packStockLimit,Math.max(0,previousSharedLimit-spent)),at,progress:0,leases:{}};
}

function checkpoint(wallet,now){
 const original=wallet?.packStock;
 const stock=(original?.version===stockVersion?original:legacyStock(original,now))||
  {quantity:packStockLimit,at:now,progress:0,leases:{}};
 const at=Math.max(now,stock.at);
 const onlineUntil=Math.max(0,...Object.values(stock.leases));
 const elapsed=at-stock.at;
 const online=Math.max(0,Math.min(at,onlineUntil)-stock.at);
 const work=stock.progress+elapsed+online*(activeWeight-1);
 const quantity=Math.min(packStockLimit,stock.quantity+Math.floor(work/offlinePackRestockMs));
 const progress=quantity===packStockLimit?0:work%offlinePackRestockMs;
 const leases=Object.fromEntries(Object.entries(stock.leases).filter(([,until])=>until>at));
 return {version:stockVersion,quantity,at,progress,leases};
}

export function packAvailability(wallet,now=Date.now(),stayOnline=false){
 const {quantity,at,progress,leases}=checkpoint(wallet,now);
 if(quantity===packStockLimit)return {quantity,nextAt:0};
 const online=Math.max(0,...Object.values(leases))-at;
 const needed=offlinePackRestockMs-progress;
 if(stayOnline&&online>0)return {quantity,nextAt:at+Math.ceil(needed/activeWeight)};
 const onlineWork=Math.max(0,online)*activeWeight;
 const nextAt=needed<=onlineWork?at+Math.ceil(needed/activeWeight):at+Math.max(0,online)+needed-onlineWork;
 return {quantity,nextAt};
}

export const validPackTab=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
function keepOnline(stock,tab){
 // Several open tabs extend the same clock, so they cannot multiply stock.
 stock.leases[tab]=stock.at+packPresenceMs*2;
 const tabs=Object.keys(stock.leases);
 if(tabs.length>12)delete stock.leases[tabs.find(id=>id!==tab)];
}

export function recordPackPresence(wallet,tab,visible,now){
 const stock=checkpoint(wallet,now);
 if(stock.quantity===packStockLimit)return null;
 if(visible)keepOnline(stock,tab);
 else delete stock.leases[tab];
 return stock;
}

export function spendPackStock(wallet,count,now,tab){
 const stock=checkpoint(wallet,now),{quantity}=stock;
 if(count>quantity)throw Error('Only '+quantity+' packs are in shared stock.');
 if(validPackTab(tab))keepOnline(stock,tab);
 stock.quantity-=count;
 wallet.packStock=stock;
}
