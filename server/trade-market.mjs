import {impossibleTier} from '../web/impossible-cards.js';
import {cardCategories} from '../web/pack-engine.js';
import {marketDays,marketMinPairs,tradeKey,tradeUnits} from '../web/trade-rules.js';
import {tradeCard,tradePageSize} from './trade-cards.mjs';

const day=86_400_000;
const valueAnchor=card=>tradeUnits(card)/1000;
const marketRows=`FROM game_trade_items i JOIN game_trades t ON t.trade_id=i.trade_id`;
const matches=`JOIN wanted w ON i.level_id=w.level_id AND i.finish=w.finish`;
const demandActivity=`t.market_eligible=1 AND (t.status='completed' AND t.resolved_at>=?
 OR t.status='pending' AND t.expires_at>? AND i.side='requested')`;
const interested=`CASE WHEN i.side='offered' THEN t.recipient_id ELSE t.sender_id END`;

export function tradeSamples(offered,requested){
 const reference=card=>card.market?.value>0?card.market.value:valueAnchor(card);
 const total=cards=>cards.reduce((sum,card)=>sum+reference(card)*card.count,0);
 const ratio=total(requested)/total(offered);
 const estimate=(cards,side,exchangeRate)=>cards.map(card=>({
  side,id:card.id,finish:card.finish,sample:reference(card)*Math.min(8,Math.max(.125,exchangeRate))
 }));
 return [...estimate(offered,'offered',ratio),...estimate(requested,'requested',1/ratio)];
}

function marketAverage(samples,now){
 if(samples.length<marketMinPairs)return null;
 const sorted=samples.map(row=>row.sample).sort((a,b)=>a-b),middle=Math.floor(sorted.length/2);
 const median=sorted.length%2?sorted[middle]:(sorted[middle]+sorted[middle-1])/2;
 let total=0,weights=0;
 for(const {sample,resolved_at} of samples){
  const weight=2**(-(now-resolved_at)/(6*day));
  total+=Math.min(median*3.5,Math.max(median/3.5,sample))*weight;
  weights+=weight;
 }
 return Math.round(total/weights*10)/10;
}

export async function marketQuotes(db,cards,now){
 if(!cards.length)return new Map();
 const keys=[...new Map(cards.map(card=>[tradeKey(card),{id:card.id,finish:card.finish}])).values()];
 const args=JSON.stringify(keys),since=now-marketDays*day;
 const wanted=`wanted AS (SELECT json_extract(value,'$.id') AS level_id,json_extract(value,'$.finish') AS finish FROM json_each(?))`;
 const [demand,observations]=await Promise.all([
  db.prepare(`WITH ${wanted} SELECT i.level_id,i.finish,COUNT(DISTINCT ${interested}) AS demand
   ${marketRows} ${matches} WHERE ${demandActivity} GROUP BY i.level_id,i.finish`).bind(args,since,now).all(),
  db.prepare(`WITH ${wanted}, by_pair AS (
    SELECT i.level_id,i.finish,i.sample,t.resolved_at,ROW_NUMBER() OVER (
     PARTITION BY i.level_id,i.finish,MIN(t.sender_id,t.recipient_id),MAX(t.sender_id,t.recipient_id)
     ORDER BY t.resolved_at DESC,t.trade_id DESC) AS position
    ${marketRows} ${matches} WHERE t.market_eligible=1 AND t.status='completed' AND t.resolved_at>=? AND i.sample IS NOT NULL
   ), recent AS (
    SELECT *,ROW_NUMBER() OVER (PARTITION BY level_id,finish ORDER BY resolved_at DESC) AS recent_position
    FROM by_pair WHERE position=1
   ) SELECT level_id,finish,sample,resolved_at FROM recent WHERE recent_position<=64`).bind(args,since).all()
 ]);
 const key=row=>tradeKey({id:row.level_id,finish:row.finish});
 const interest=new Map(demand.results.map(row=>[key(row),row.demand]));
 const samples=new Map();
 for(const row of observations.results){
  const id=key(row);
  if(!samples.has(id))samples.set(id,[]);
  samples.get(id).push(row);
 }
 return new Map(keys.map(card=>{
  const id=tradeKey(card),sales=samples.get(id)||[];
  return [id,{value:marketAverage(sales,now),demand:interest.get(id)||0,samples:sales.length}];
 }));
}

export async function addMarketQuotes(db,cards,now){
 const quotes=await marketQuotes(db,cards,now);
 return cards.map(card=>({...card,market:quotes.get(tradeKey(card))}));
}

export async function browseMarket(db,getPool,{term,tier,finish,page,now,secretIds,sort='demand'}){
 const categories=tier==null?(secretIds.length?cardCategories:cardCategories.slice(0,impossibleTier)):[cardCategories[tier]];
 const secrets=new Set(secretIds),q=term.toLowerCase();
 const found=(await Promise.all(categories.map(getPool))).reverse().flat().filter(row=>
  (row[6]!==cardCategories[impossibleTier]||secrets.has(row[0]))&&
  (!q||String(row[0])===q||row[1].toLowerCase().includes(q)));
 // Only priced or requested cards can outrank a zero. Avoid one quote per level in the catalog.
 if(sort==='value'||sort==='demand'){
  const {results}=await db.prepare(`SELECT DISTINCT i.level_id ${marketRows}
   WHERE i.finish=? AND ${demandActivity}`).bind(finish,now-marketDays*day,now).all();
  const active=new Set(results.map(r=>r.level_id));
  const quoted=await marketQuotes(db,found.filter(row=>active.has(row[0])).map(row=>({id:row[0],finish})),now);
  const weight=row=>quoted.get(tradeKey({id:row[0],finish}))?.[sort]??-1;
  found.sort((a,b)=>weight(b)-weight(a));
 }else if(sort==='name')found.sort((a,b)=>a[1].localeCompare(b[1],'en')||a[0]-b[0]);
 else found.sort((a,b)=>(a[10]||Infinity)-(b[10]||Infinity));
 const start=page*tradePageSize,end=start+tradePageSize;
 const cards=await addMarketQuotes(db,found.slice(start,end).map(row=>tradeCard(row,finish)),now);
 return {cards,more:found.length>end,total:found.length,pages:Math.ceil(found.length/tradePageSize)};
}
