import {tradeKey} from '../web/trade-rules.js';

const wanted=`WITH wanted AS (
 SELECT json_extract(value,'$.holder') AS holder,json_extract(value,'$.id') AS id,
  json_extract(value,'$.finish') AS finish,json_extract(value,'$.keys') AS keys FROM json_each(?)
)`;
const party="CASE i.side WHEN 'offered' THEN t.recipient_id ELSE t.sender_id END";
const papers="json_extract(line.value,'$.paperCopies')";
const fromPending=`FROM wanted w JOIN game_trade_items i ON i.level_id=w.id AND i.finish=w.finish
 JOIN game_trades t ON t.trade_id=i.trade_id
 JOIN json_each(CASE i.side WHEN 'offered' THEN t.offered ELSE t.requested END) line
  ON json_extract(line.value,'$.id')=i.level_id AND json_extract(line.value,'$.finish')=i.finish
 WHERE t.status='pending' AND t.expires_at>? AND t.expires_at>unixepoch('now','subsec')*1000 AND t.trade_id<>?
  AND (i.side='offered' AND t.sender_id=w.holder OR i.side='requested' AND t.recipient_id=w.holder)`;

// Copy keys are local to a level and its owner. Never expose the other parties' identities.
async function pendingLinks(db,holder,cards,now,except){
 if(!cards.length)return new Map();
 const cardsToCheck=JSON.stringify(cards.map(({id,finish})=>({holder,id,finish})));
 const {results}=await db.prepare(`${wanted} SELECT i.level_id AS id,i.finish,${party} AS party,${papers} AS copies ${fromPending}`)
  .bind(cardsToCheck,now,except??'').all();
 const links=new Map();
 for(const row of results){
  const key=tradeKey(row),matches=links.get(key)??[];
  const copies=JSON.parse(row.copies);
  matches.push({party:row.party,keys:copies?.length?new Set(copies.map(copy=>copy.key)):null});
  links.set(key,matches);
 }
 return links;
}

export async function annotateTradeOverlaps(db,holder,cards,now,except,selected=false){
 const links=await pendingLinks(db,holder,cards,now,except);
 return cards.map(card=>{
  let matches=links.get(tradeKey(card));
  if(!matches)return card;
  const keys=card.paperCopies?.map(copy=>copy.key)||[];
  if(selected&&keys.length)matches=matches.filter(match=>!match.keys||keys.some(key=>match.keys.has(key)));
  if(!matches.length)return card;
  const copyTradingParties=Object.fromEntries(keys.map(key=>[key,
   new Set(matches.filter(match=>!match.keys||match.keys.has(key)).map(match=>match.party)).size]).filter(([,count])=>count));
  return {...card,tradingParties:new Set(matches.map(match=>match.party)).size,copyTradingParties};
 });
}

// Reuse this query in the write transaction so concurrent offers cannot bypass confirmation.
const matchingCopies=`${fromPending}
  AND (COALESCE(json_array_length(${papers}),0)=0 OR EXISTS(
   SELECT 1 FROM json_each(${papers}) p JOIN json_each(w.keys) k ON json_extract(p.value,'$.key')=k.value
  ))`;
export function tradeOverlapCheck(holders,bundles,now,except){
 const selected=bundles.flatMap((bundle,index)=>bundle.map(({id,finish,paperCopies})=>({
  holder:holders[index],id,finish,keys:paperCopies.map(copy=>copy.key)
 })));
 // Two overlapping legs between these same two players count as one competing pairing.
 const matches=[JSON.stringify(selected),now,except??''];
 return {sql:`${wanted} SELECT COUNT(DISTINCT CASE ${party} WHEN ? THEN ? ELSE ${party} END) AS parties ${matchingCopies}`,
  params:[matches[0],holders[1],holders[0],now,except??''],matches};
}

// The acceptance guard must have succeeded in THIS transaction. Paper keys are scoped
// by holder, level and finish, so other copies (including the other player's) stay valid.
export function closeCompetingTrades(db,overlap,now,winner,writeId){
 return db.prepare(`UPDATE game_trades SET status='cancelled',closed_reason='late',resolved_at=?
  WHERE trade_id IN (${wanted} SELECT t.trade_id ${matchingCopies})
   AND EXISTS(SELECT 1 FROM game_trades WHERE trade_id=? AND status='completed' AND resolution_id=?)`)
  .bind(now,...overlap.matches,winner,writeId);
}
