import {finishOf,hasCopy,copySnapshot,picksToSpend,takeCopies,receiveCopies,editionOf} from '../web/card-copies.js';
import {statsFor} from '../web/battle-engine.js';
import {arenaLoadout,arenaMoveSummary} from '../web/arena-loadout.js';
import {finishOrder} from '../web/card-finishes.js';
import {cardSerials} from '../web/card-serials.js';
import {impossibleTier} from '../web/impossible-cards.js';
import {cardCategories} from '../web/pack-engine.js';
import {copiesByFinish,tradeCardLimit,tradeKey} from '../web/trade-rules.js';
import {combatPower} from './player-rankings.mjs';
import {reject} from './game-http.mjs';

export const tradePageSize=12;
export const validFinish=value=>typeof value==='string'&&Object.hasOwn(finishOrder,value);
export const validCardId=value=>Number.isSafeInteger(value)&&value>0;

export function readBundle(bundle){
 if(!Array.isArray(bundle)||!bundle.length||bundle.length>tradeCardLimit){
  reject('Choose between 1 and '+tradeCardLimit+' cards on each side.');
 }
 const keys=new Set();
 let total=0;
 return bundle.map(item=>{
  const {id,finish,count,keys:chosen}=item||{};
  const key=tradeKey({id,finish});
  if(!validCardId(id)||!validFinish(finish)||!Number.isSafeInteger(count)||count<1||count>tradeCardLimit||keys.has(key)){
   reject('Choose a valid quantity and finish for each card.');
  }
  if(chosen!==undefined&&(!Array.isArray(chosen)||chosen.length!==count||new Set(chosen).size!==count||
    chosen.some(key=>typeof key!=='string'||key.length>44||finishOf(key)!==finish))){
   reject('Choose a different physical copy for each slot.');
  }
  total+=count;
  if(total>tradeCardLimit)reject('You can exchange up to '+tradeCardLimit+' cards per side.');
  keys.add(key);
  return {id,finish,count,...(chosen?{keys:chosen}:{})};
 });
}

function lockedForTrade(wallet,id,now){
 if((wallet.injuries?.[id]||0)>now)return 'Recovering';
 if(wallet.battle?.status==='active'&&wallet.battle.allies.some(unit=>unit.id===id))return 'In battle';
 return '';
}

export function tradeCard(row,finish,wallet,progress=wallet?.training?.[row[0]],condition){
 const id=row[0],difficulty=row[6],tier=cardCategories.indexOf(difficulty);
 const base=statsFor(row),stats=statsFor(row,progress,undefined,finish,condition);
 const moves=arenaLoadout(row).map(slot=>({id:slot.id,label:slot.label,...arenaMoveSummary(slot)}));
 return {id,title:row[1],creator:row[2]||'',difficulty,tier,finish,rank:tier>=10?row[10]||0:0,
  attack:stats.attack,hp:stats.maxHp,level:stats.level,role:stats.role,basePower:combatPower(base),
  moves,basic:moves[0].name,signature:moves[1].name,signatureDetail:moves[1].detail};
}

function unavailableCopies(card,finish){
 const blocked=new Set(card.lockedCopies?.filter(key=>finishOf(key)===finish));
 for(const [key,mark] of Object.entries(card.prints||{})){
  if(mark.condition===3&&finishOf(key)===finish&&hasCopy(card,key))blocked.add(key);
 }
 return blocked;
}
function rippedCopies(card,finish){
 return new Set(Object.entries(card.prints||{}).filter(([key,mark])=>finishOf(key)===finish&&mark.condition===3&&hasCopy(card,key)).map(([key])=>key));
}
export function tradableCopies(card,finish){
 return card?copiesByFinish(card)[finish]-unavailableCopies(card,finish).size:0;
}
export function snapshotBundle(bundle,cards,wallet,minimum,now,reserved){
 return bundle.map(({id,finish,count,keys:chosen},index)=>{
  const record=cards.get(id);
  if(!record||copiesByFinish(record)[finish]<count)reject('A card or finish is no longer available in this quantity.',409);
  const held=reserved?.[index]?.paperCopies?.map(p=>p.key)??chosen;
  const ripped=rippedCopies(record,finish);
  if(held?.some(key=>record.lockedCopies?.includes(key))||count>tradableCopies(record,finish)&&record.lockedCopies?.some(key=>finishOf(key)===finish))reject('A favorite copy is locked. Choose a different copy.',409);
  const keys=held??picksToSpend(record,finish,count,{excluded:ripped});
  if(keys.length!==count||keys.some(key=>ripped.has(key)))reject('Ripped copies cannot be traded.',409);
  if(new Set(keys).size!==count||keys.some(key=>finishOf(key)!==finish||!hasCopy(record,key)))reject('The selected copy is no longer available. Create a new offer.',409);
  const paperCopies=keys.map(key=>copySnapshot(record,wallet,key));
  const card=tradeCard(record.row,finish,wallet,paperCopies[0]?.training||{});
  if(card.tier<minimum)reject('Every card received must be '+cardCategories[minimum]+(minimum===cardCategories.length-1?'':'+')+'.',409);
  if(lockedForTrade(wallet,id,now))reject(card.title+' is in battle or recovering. Try again when it is available.',409);
  const serials=keys.map(editionOf).filter(Boolean);
  return {...card,count,paperCopies,...(serials.length?{serials}:{} )};
 });
}

export function verifyTradeSerials(saved,current){
 for(const [i,item] of current.entries()){
  if(saved[i].paperCopies&&JSON.stringify(saved[i].paperCopies)!==JSON.stringify(item.paperCopies))reject('The copies or their condition changed. Create a new offer.',409);
  if(!saved[i].paperCopies&&item.paperCopies.some(p=>p.condition))reject('A card in this offer has been damaged. Create a new offer.',409);
  if((saved[i].serials||[]).join(',')!==(item.serials||[]).join(',')){
   reject('The numbered copies in this offer changed. Create a new offer.',409);
  }
 }
}

export async function browseCollection(db,playerId,wallet,{term,minimum,difficulty,finish,page,now,secretIds,copyPage}){
 const tier="CASE json_extract(card,'$.row[6]') "+cardCategories.map((name,i)=>"WHEN '"+name+"' THEN "+i).join(' ')+' ELSE -1 END';
 const copies="CAST(json_extract(card,'$.copies') AS INTEGER)",holo="COALESCE(json_extract(card,'$.holoCopies'),0)";
 const anti="COALESCE(json_extract(card,'$.antimatterCopies'),0)";
 const filters=[copies+'>0'];
 if(copyPage!==undefined&&(!Number.isSafeInteger(copyPage)||copyPage<0||copyPage>1_000_000||!validCardId(Number(term))||!finish)){
  reject('Choose a valid copy page.');
 }
 if(copyPage!==undefined)filters.push('level_id=CAST(? AS INTEGER)');
 if(finish==='standard')filters.push(`${copies}>${holo}+${anti}`);
 if(finish==='holo')filters.push(holo+'>0');
 if(finish==='antimatter')filters.push(anti+'>0');
 const {results}=await db.prepare(`WITH owned AS (
  SELECT card,level_id,${tier} AS tier FROM game_cards WHERE player_id=? AND ${filters.join(' AND ')}
 ) SELECT card FROM owned WHERE tier>=? AND (? IS NULL OR tier=?)
  AND (tier<>? OR level_id IN (SELECT value FROM json_each(?))) AND (instr(lower(json_extract(card,'$.row[1]')),lower(?))>0
  OR instr(lower(json_extract(card,'$.row[2]')),lower(?))>0 OR CAST(level_id AS TEXT)=?)
 ORDER BY tier DESC,CASE WHEN tier>=10 THEN json_extract(card,'$.row[10]') END ASC,
  json_extract(card,'$.row[1]') COLLATE NOCASE,level_id LIMIT ? OFFSET ?`)
  .bind(playerId,...(copyPage===undefined?[]:[term]),minimum,difficulty,difficulty,impossibleTier,JSON.stringify(secretIds),term,term,term,tradePageSize+1,page*tradePageSize).all();
 const cards=results.slice(0,tradePageSize).flatMap(({card:saved})=>{
  const card=JSON.parse(saved),locked=lockedForTrade(wallet,card.id,now);
  return Object.entries(copiesByFinish(card)).flatMap(([type,count])=>{
   if(!count||finish&&type!==finish)return [];
   const excluded=unavailableCopies(card,type),owned=count-excluded.size;
   if(owned<=0)return [];
   const keys=picksToSpend(card,type,tradeCardLimit,{excluded,skip:(copyPage||0)*tradeCardLimit});
   const paperCopies=keys.map(key=>copySnapshot(card,wallet,key));
   const serials=cardSerials(card,type).filter(number=>!excluded.has(type+':s'+number));
   const copyStats=Object.fromEntries(paperCopies.map(copy=>{
    const {attack,maxHp:hp,level}=statsFor(card.row,copy.training,undefined,type,copy.condition);
    return [copy.key,{attack,hp,level}];
   }));
   return [{...tradeCard(card.row,type,wallet,paperCopies[0]?.training||{},paperCopies[0]?.condition),owned,locked,paperCopies,copyStats,...(serials.length?{serials}:{})}];
  });
 });
 return {cards,more:results.length>tradePageSize};
}

export function exchangeCards(wallet,collection,give,receive,now){
 const changes=new Map();
 function change(item,offset){
  const old=changes.get(item.id)||collection.get(item.id);
  const card=old?{...old}:{id:item.id,row:item.row,copies:0,holoCopies:0,antimatterCopies:0};
  const counts=copiesByFinish(card);
  counts[item.finish]+=offset;
  const copies=counts.standard+counts.holo+counts.antimatter;
  if(!Number.isSafeInteger(copies))reject('One collection is at its copy limit.',409);
  const keys=item.paperCopies?.map(p=>p.key);
  if(offset<0)takeCopies(card,wallet,item.finish,item.count,{keys});
  else receiveCopies(card,wallet,item.finish,item.paperCopies||[],item.serials||[],item.count);
  if(offset>0){
   card.last=now;
   if(item.finish==='holo')card.everHolo=true;
   if(item.finish==='antimatter')card.everAntimatter=true;
  }
  changes.set(item.id,card);
 }
 for(const item of give)change(item,-item.count);
 for(const item of receive)change(item,item.count);
 const lost=new Set([...changes].filter(([,card])=>!card.copies).map(([id])=>id));
 if(lost.size){
  if(wallet.squad)wallet.squad=wallet.squad.filter(id=>!lost.has(id));
  for(const [token,drill] of Object.entries(wallet.drills||{}))if(lost.has(drill.id))delete wallet.drills[token];
 }
 return changes;
}
