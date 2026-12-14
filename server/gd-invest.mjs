import {one,reject} from './game-http.mjs';
import {listings,marketInterval,orderTotal,positionLimit,portfolio} from '../web/invest-rules.js';
import {skillOwned,settleMine} from '../web/mine-economy.js';
import {changeCoins} from '../web/coin-economy.js';

const samples=241;
function advance(quotes,steps,held){
 // Server-only shocks, a common market factor, momentum and soft mean reversion.
 // Even all the holders together can shift fair value by at most 4%.
 const words=crypto.getRandomValues(new Uint32Array(steps*(listings.length*2+1)));
 let i=0;
 const noise=()=>words[i++]/2**31-1;
 for(let t=0;t<steps;t++){
  const market=noise();
  for(const {symbol,base,volatility} of listings){
   const q=quotes[symbol]??={prices:[base],momentum:0};
   const prev=q.prices.at(-1);
   q.held=held[symbol]||0;
   const anchor=base*(1+.04*Math.tanh(q.held/(positionLimit*4)));
   q.momentum=q.momentum*.82+volatility*noise()*.26;
   const shift=(anchor/prev-1)*.022+q.momentum+volatility*(.45*market+.9*noise());
   const limit=volatility*2;
   q.prices.push(Math.max(Math.round(.55*base),Math.min(Math.round(1.6*base),Math.round(prev*(1+Math.max(-limit,Math.min(limit,shift)))))));
  }
 }
 for(const q of Object.values(quotes))q.prices=q.prices.slice(-samples);
}

// One persisted series for every account. A tick needs no timer or open app.
// Competing readers discard their candidate unless they win the compare-and-swap.
export async function exchange(db,now=Date.now()){
 const tick=Math.floor(now/marketInterval);
 for(let tries=0;tries<4;tries++){
  const row=await one(db,'SELECT tick,quotes FROM game_market WHERE id=1');
  const quotes=row?JSON.parse(row.quotes):{};
  if(row&&row.tick>=tick)return {tick:row.tick,quotes};
  const {results}=await db.prepare('SELECT symbol,sum(units) AS units FROM game_market_holdings GROUP BY symbol').bind().all();
  advance(quotes,row?Math.min(samples,tick-row.tick):samples-1,Object.fromEntries(results.map(r=>[r.symbol,r.units])));
  const json=JSON.stringify(quotes);
  const result=row?await db.prepare('UPDATE game_market SET tick=?,quotes=? WHERE id=1 AND tick=?').bind(tick,json,row.tick).run():
   await db.prepare('INSERT OR IGNORE INTO game_market(id,tick,quotes) VALUES(1,?,?)').bind(tick,json).run();
  if(result.meta.changes===1)return {tick,quotes};
 }
 reject('Market refreshing. Try again.',409);
}
function checkAccess(w){
 if(!skillOwned(w.mine,'gdInvest'))reject('Unlock GDInvest upgrade!',403);
}
export async function marketView(db,w){
 checkAccess(w);
 const {tick,quotes}=await exchange(db);
 const now=Date.now();settleMine(w,now);
 return {tick,now,next:(tick+1)*marketInterval,quotes:Object.fromEntries(listings.map(({symbol})=>{
  const {prices,held}=quotes[symbol];return [symbol,{prices,held}];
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
