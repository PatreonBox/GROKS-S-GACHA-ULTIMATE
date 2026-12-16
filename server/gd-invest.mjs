import {one,reject,isUuid} from './game-http.mjs';
import {listings,marketInterval,marketSamples,eventMinutes,eventDirections,eventStrengths,orderTotal,positionLimit,portfolio} from '../web/invest-rules.js';
import {skillOwned,settleMine} from '../web/mine-economy.js';
import {changeCoins} from '../web/coin-economy.js';
import {advanceMarket} from './market-motion.mjs';

// Keep every old 30-second close and the most recent fill price. Interpolate
// only the historical graph, never fills, unit counts or cost bases.
function restore(quotes,tick){
 if(!quotes.GDK)return null;
 if(quotes.GDK.stepMs===marketInterval)return tick;
 const multiple=30000/marketInterval;
 for(const {symbol} of listings){
  const q=quotes[symbol],prev=q.prices;
  q.prices=[prev[0]];
  for(let i=1;i<prev.length;i++)for(let j=1;j<=multiple;j++)
   q.prices.push(Math.round(prev[i-1]+(prev[i]-prev[i-1])*j/multiple));
 }
 return tick*multiple;
}

// Compare the quotes too. An owner event can be saved between two reads
// without changing the current price or invalidating a pending order.
export async function exchange(db,now=Date.now(),command=null){
 const tick=Math.floor(now/marketInterval);
 for(let tries=0;tries<6;tries++){
  const row=await one(db,'SELECT tick,quotes FROM game_market WHERE id=1');
  const quotes=row?JSON.parse(row.quotes):{};
  const previous=row?restore(quotes,row.tick):null;
  if(!command&&previous!==null&&previous>=tick&&quotes.GDK.stepMs===marketInterval)
   return {tick:previous,quotes};
  const current=Math.max(previous??tick,tick);
  const steps=previous===null?marketSamples-1:Math.min(marketSamples,current-previous);
  if(steps){
   const {results}=await db.prepare('SELECT symbol,sum(units) AS units FROM game_market_holdings GROUP BY symbol').bind().all();
   advanceMarket(quotes,current-steps+1,steps,Object.fromEntries(results.map(r=>[r.symbol,r.units])));
  }
  quotes.GDK.stepMs=marketInterval;
  if(command){
   const {symbol,direction,strength,minutes,requestId,revision}=command;
   const q=quotes[symbol];
   if(q.revision!==requestId){
    if(revision!==(q.revision??null))reject('This listing changed. Refresh the market controls.',409);
    if(direction==='clear')delete q.event;
    else q.event={direction,strength,start:current,end:current+minutes*60000/marketInterval};
    q.revision=requestId;
   }
  }
  const json=JSON.stringify(quotes);
  const result=row?await db.prepare('UPDATE game_market SET tick=?,quotes=? WHERE id=1 AND tick=? AND quotes=?').bind(current,json,row.tick,row.quotes).run():
   await db.prepare('INSERT OR IGNORE INTO game_market(id,tick,quotes) VALUES(1,?,?)').bind(current,json).run();
  if(result.meta.changes===1)return {tick:current,quotes};
 }
 reject('Market refreshing. Try again.',409);
}

export async function marketControls(db,input){
 if(input!==undefined){
  if(!input||typeof input!=='object'||Array.isArray(input))reject('Choose a market event.');
  const {symbol,direction,minutes,strength,requestId,revision}=input;
  const clear=direction==='clear';
  const allowed=clear?['symbol','direction','requestId','revision']:['symbol','direction','requestId','revision','minutes','strength'];
  if(!listings.some(item=>item.symbol===symbol)||!isUuid(requestId)||!(revision===null||isUuid(revision))||
     !clear&&(typeof direction!=='string'||!Object.hasOwn(eventDirections,direction)||!eventMinutes.includes(minutes)||
      !Number.isInteger(strength)||strength<0||strength>=eventStrengths.length)||
     Object.keys(input).some(k=>!allowed.includes(k)))reject('Choose a listing, direction, strength and duration.');
 }
 const {tick,quotes}=await exchange(db,Date.now(),input);
 return {tick,rows:listings.map(({symbol})=>{
  const {prices,revision,event}=quotes[symbol];
  return {symbol,price:prices.at(-1),revision:revision??null,event};
 })};
}
function checkAccess(w){
 if(!skillOwned(w.mine,'gdInvest'))reject('Unlock GDInvest upgrade!',403);
}
export async function marketView(db,w){
 checkAccess(w);
 const {tick,quotes}=await exchange(db);
 const now=Date.now();settleMine(w,now);
 return {tick,now,next:(tick+1)*marketInterval,quotes:Object.fromEntries(listings.map(({symbol})=>{
  const {prices,held,event}=quotes[symbol];return [symbol,{prices,held,event}];
 })),coins:w.coins,book:w.invest||{}};
}
export async function profilePortfolio(db,w){
 if(!skillOwned(w.mine,'gdInvest'))return {locked:true};
 return portfolio(w.invest,(await exchange(db)).quotes);
}
export async function fillOrder(db,w,args,now){
 checkAccess(w);
 const {symbol,units,side,tick}=args;
 if(!listings.some(s=>s.symbol===symbol)||!['sell','buy'].includes(side)||!Number.isSafeInteger(units)||
    units<1||units>positionLimit||Object.keys(args).some(k=>!['symbol','units','side','tick'].includes(k)))reject('Choose an asset and a whole number of units.');
 const current=await exchange(db,now);
 if(tick!==current.tick)reject('Quote expired. Review the new price and try again.',409);
 const price=current.quotes[symbol].prices.at(-1);
 if(!Number.isSafeInteger(price)||price<=0)reject("Market unavailable.",503);
 const {fee,total}=orderTotal(side,price,units);
 const book=w.invest??={positions:{},realized:0,orders:0,history:[]};
 if(book.history[0]?.at>now-1000)reject('Wait one second between orders.',429);
 settleMine(w,now);
 const lot=book.positions[symbol]??={units:0,cost:0};
 let profit=0;
 if(side==='buy'){
  if(w.coins<total)reject('You need more coins.');
  if(lot.units+units>positionLimit)reject('Position limit reached.');
  lot.cost+=total;lot.units+=units;
 }else{
  if(lot.units<units)reject('You do not own that many units.');
  const basis=units===lot.units?lot.cost:Math.round(lot.cost*(units/lot.units));
  profit=total-basis;
  book.realized+=profit;lot.cost-=basis;lot.units-=units;
  if(!lot.units)delete book.positions[symbol];
 }
 const delta=side==='buy'?-total:total;
 if(!Number.isSafeInteger(book.realized)||changeCoins(w,delta)!==delta)reject('This trade exceeds the exact coin balance limit.');
 const receipt={at:now,tick,symbol,units,side,price,fee,total,profit};
 book.orders++;
 book.history.unshift(receipt);book.history.length=Math.min(24,book.history.length);
 return receipt;
}
