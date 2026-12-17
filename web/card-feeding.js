import {compactStat} from './display-numbers.js';
import {combatPower,statsFor} from './battle-engine.js';
import {addCardXP,trainingXP,cardGrowth,feedXP,spareCopies} from './card-growth.js';
import {availableStock,isLocked,finishOf,leadCopy,takeCopies} from './card-copies.js';
import {cardRarities,cardRarity} from './card-rarity.js';
import {difficulties} from './drop-access.js';
import {impossibleCategory,impossibleTier} from './impossible-cards.js';
import {copiesByFinish} from './trade-rules.js';

export const feedWarningPercent=250;
export const feedValue=row=>combatPower(statsFor(row));
const legendaryIndex=cardRarities.find(rarity=>rarity.id==='legendary').index;

export function feedQuote(source,targetValue){
 const value=feedValue(source.row);
 const tier=source.row[6]===impossibleCategory?impossibleTier:difficulties.indexOf(source.row[6]);
 const eligible=tier>=0;
 const raritySteps=source.row[6]==='Extreme Demon'?cardRarity(source.row,source.row[10]||0).index-legendaryIndex:0;
 const baseXP=Math.round(feedXP(tier)*(1+.05*raritySteps));
 const ratio=Math.min(1,value/targetValue);
 // Relative combat power drives close matches. A small tier-based share gives
 // weaker cards some value while low-tier copies can still be worth zero.
 const original=eligible?Math.floor(baseXP*(ratio**2+.044*(1-ratio)**2)):0;
 // Increase the previous per-copy award by 20%, including its rounding.
 const xp=Math.round(Math.round(original*1.25)*1.2);
 return {eligible,value,xp,available:Math.min(spareCopies(source),copiesByFinish(availableStock(source)).standard),valuable:value*100>=targetValue*feedWarningPercent};
}

// Army and drill run snapshots are private. The picker only needs the slots in use.
export function activeFeedCopies(wallet){
 const active=new Map();
 for(const unit of Array.isArray(wallet.armyRun?.players)?wallet.armyRun.players:[]){
  const id=unit?.row?.[0];
  if(Number.isSafeInteger(id))active.set(id,(active.get(id)||0)+1);
 }
 for(const drill of Object.values(wallet.drills||{})){
  if(Number.isSafeInteger(drill?.id)&&!active.has(drill.id))active.set(drill.id,1);
 }
 return [...active];
}
function reservedCopies(wallet,targetId,now){
 const reserved=new Map([[targetId,1]]);
 for(const id of wallet.squad||[])reserved.set(id,1);
 if(wallet.battle?.status==='active')for(const unit of wallet.battle.allies||[])reserved.set(unit.id,1);
 for(const [id,end] of Object.entries(wallet.injuries||{}))if(end>now)reserved.set(Number(id),1);
 for(const [id,count] of wallet.feedReservations||activeFeedCopies(wallet))reserved.set(id,Math.max(reserved.get(id)||0,count));
 return reserved;
}

export function feedingOptions(records,wallet,target,onlySpares=true,now=Date.now()){
 const targetValue=feedValue(target.row),reserved=reservedCopies(wallet,target.id,now),ranking=[];
 const options=[];
 for(const card of records){
  if(!(card.copies>0))continue;
  const quote=feedQuote(card,targetValue),training=wallet.training?.[card.id];
  ranking.push({id:card.id,power:combatPower(statsFor(card.row,training,undefined,finishOf(leadCopy(card))))});
  const keep=Math.max(onlySpares?1:0,reserved.get(card.id)||0);
  const trainingStandard=card.id===target.id&&finishOf(leadCopy(target))==='standard'&&!isLocked(card,leadCopy(target))?1:0;
  quote.available=Math.max(0,Math.min(copiesByFinish(availableStock(card)).standard-trainingStandard,card.copies-keep));
  if(quote.eligible&&quote.available)options.push({id:card.id,card,quote});
 }
 ranking.sort((a,b)=>b.power-a.power||a.id-b.id);
 const ranks=new Map(ranking.slice(0,15).map(({id},i)=>[id,i+1]));
 for(const option of options)option.rank=ranks.get(option.id);
 return options.sort((a,b)=>a.quote.value-b.quote.value||a.id-b.id);
}

// Stop at the XP cap, even for a selection spanning thousands of different cards.
export function planFeeding(room,lines){
 let remaining=room,consumed=0;
 const items=[];
 for(const {id,count,quote,card,rank} of lines){
  if(remaining<=0)break;
  if(!quote?.xp)continue;
  const used=Math.min(count,Math.ceil(remaining/quote.xp));
  remaining-=used*quote.xp;
  consumed+=used;
  items.push({id,count:used,valuable:quote.valuable,rank,last:used===card?.copies});
 }
 return {xp:room-Math.max(0,remaining),wasted:Math.max(0,-remaining),consumed,items};
}

export const allFeedLines=options=>options.filter(option=>option.quote.xp>0).map(option=>({...option,count:option.quote.available}));
export const topFeedItems=plan=>plan.items.filter(item=>item.rank).sort((a,b)=>a.rank-b.rank);
export const topFeedKey=plan=>topFeedItems(plan).map(({id,rank,count})=>[rank,id,count].join('.')).join(',');
// Exact, compact representation of the preview, including last copies and the actual XP.
export const feedPlanKey=plan=>[plan.xp,plan.wasted,...plan.items.map(({id,count,last})=>
 id.toString(36)+'.'+count.toString(36)+(last?'!':''))].join(',');

export function applyFeeding(wallet,records,args,changes=new Map(),now=Date.now()){
 const {targetId,sourceId,count,sources,expectedXP,confirmedWaste,confirmedTop,expectedPlan}=args;
 const inventory=new Map(records.map(card=>[card.id,card]));
 const target=inventory.get(targetId);
 if(!target||!(target.copies>0))throw Error('Choose a card you own to level up.');
 if(args.targetCopy!==undefined&&args.targetCopy!==leadCopy(target))throw Error('The active copy changed. Review your training selection.');
 const difficulty=target.row[6],progress={...wallet.training?.[targetId]},growth=cardGrowth(progress,difficulty);
 if(growth.maxed)throw Error('This card is at max level.');
 if(expectedXP!==undefined&&expectedXP!==growth.xp)throw Error('This card’s XP changed. Review the feed again.');
 const onlySpares=args.onlySpares!==false,all=args.all===true;
 const legacy=!all&&sources===undefined;
 const options=feedingOptions(records,wallet,target,onlySpares,now);
 let selection;
 if(all){
  if(sources!==undefined||sourceId!==undefined)throw Error('Choose one feeding mode.');
  selection=allFeedLines(options);
 }else{
  const lines=legacy?[{id:sourceId,count}]:sources;
  if(!Array.isArray(lines)||!lines.length||lines.length>inventory.size)throw Error('Choose available cards to feed.');
  const byId=new Map(options.map(option=>[option.id,option])),seen=new Set();
  selection=lines.map(line=>{
   const option=byId.get(line?.id),quantity=line?.count;
   if(!option||seen.has(option.id)||!Number.isSafeInteger(quantity)||quantity<1||quantity>option.quote.available)
    throw Error('That quantity is unavailable. Check your copies and the Only spare cards setting.');
   if(!option.quote.xp)throw Error('This card gives 0 XP and stays in your collection.');
   seen.add(option.id);
   return {...option,count:quantity};
  });
 }
 const plan=planFeeding(growth.room,selection);
 if(!plan.consumed)throw Error('No available cards to feed.');
 if((all||!onlySpares||expectedPlan!==undefined)&&expectedPlan!==feedPlanKey(plan))
  throw Error('Available cards changed. Review the feed again.');
 const top=topFeedKey(plan);
 if(top&&confirmedTop!==top)throw Error('Review and confirm the cards from your top 15 before feeding.');
 if(plan.items.some(item=>item.valuable)&&confirmedWaste!==plan.wasted)
  throw Error('Confirm this high-value feed with '+compactStat(plan.wasted)+' XP over the level cap.');
 for(const {id,count:used} of plan.items){
  const source=inventory.get(id);
  takeCopies(source,wallet,'standard',used,{protect:id===targetId?leadCopy(source):null});
  changes.set(id,source);
 }
 const xp=addCardXP(progress,trainingXP(wallet,plan.xp),difficulty);
 wallet.training??={};
 wallet.training[targetId]=progress;
 wallet.trainingRevision=(wallet.trainingRevision||0)+1;
 return {consumed:plan.consumed,wasted:plan.wasted,...xp,...(legacy?{source:inventory.get(sourceId)}:{})};
}
