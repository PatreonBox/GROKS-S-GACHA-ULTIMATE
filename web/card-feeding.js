import {combatPower,statsFor} from './battle-engine.js';
import {addCardXP,cardGrowth,feedXP,spareCopies} from './card-growth.js';
import {spendCardSerials} from './card-serials.js';
import {cardRarities,cardRarity} from './card-rarity.js';
import {difficulties} from './drop-access.js';
import {impossibleCategory,impossibleTier} from './impossible-cards.js';

export const feedMinimumPercent=5;
export const feedWarningPercent=250;
export const feedValue=row=>combatPower(statsFor(row));
const legendaryIndex=cardRarities.find(rarity=>rarity.id==='legendary').index;
export function feedQuote(source,targetValue){
 const value=feedValue(source.row);
 const tier=source.row[6]===impossibleCategory?impossibleTier:difficulties.indexOf(source.row[6]);
 const eligible=tier>=0&&value*100>=targetValue*feedMinimumPercent;
 // A ranked Extreme has a rarity within its difficulty, from Legendary through Apex.
 const raritySteps=source.row[6]==='Extreme Demon'?cardRarity(source.row,source.row[10]||0).index-legendaryIndex:0;
 const baseXP=Math.round(feedXP(tier)*(1+.05*raritySteps));
 const ratio=Math.min(1,value/targetValue);
 const xp=eligible?Math.max(1,Math.floor(baseXP*ratio**2)):0;
 return {eligible,value,xp,available:spareCopies(source),valuable:value*100>=targetValue*feedWarningPercent};
}

// Only the last copy that reaches the cap can overflow. Further copies stay in inventory.
export function planFeeding(room,lines){
 let remaining=room,consumed=0;
 const items=[];
 for(const {id,count,quote} of lines){
  if(remaining<=0)break;
  const used=Math.min(count,Math.ceil(remaining/quote.xp));
  const earned=used*quote.xp;
  remaining-=earned;
  consumed+=used;
  items.push({id,count:used,valuable:quote.valuable});
 }
 return {xp:room-Math.max(0,remaining),wasted:Math.max(0,-remaining),consumed,items};
}

export function applyFeeding(wallet,records,{targetId,sourceId,count,sources,expectedXP,confirmedWaste},changes=new Map()){
 const inventory=new Map(records.map(card=>[card.id,card]));
 const target=inventory.get(targetId);
 if(!target||!(target.copies>0))throw Error('Choose a card you own to level up.');
 const difficulty=target.row[6],progress={...wallet.training?.[targetId]},growth=cardGrowth(progress,difficulty);
 if(growth.maxed)throw Error('This card is at max level.');
 if(expectedXP!==undefined&&expectedXP!==growth.xp)throw Error('This card’s XP changed. Check the updated preview before feeding.');
 const legacy=sources===undefined;
 const lines=legacy?[{id:sourceId,count}]:sources;
 if(!Array.isArray(lines)||!lines.length||lines.length>inventory.size)throw Error('Choose owned spare copies to feed.');
 const targetValue=feedValue(target.row),seen=new Set();
 const selection=lines.map(line=>{
  const source=inventory.get(line?.id),quantity=line?.count;
  if(!source||seen.has(source.id)||!Number.isSafeInteger(quantity)||quantity<1||quantity>spareCopies(source)){
   throw Error('Choose owned spare copies to feed. Your last copy and foil cards are protected.');
  }
  seen.add(source.id);
  const quote=feedQuote(source,targetValue);
  if(!quote.eligible)throw Error(source.row[1]+' is below '+feedMinimumPercent+'% of this card’s base value.');
  return {id:source.id,count:quantity,quote};
 });
 const plan=planFeeding(growth.room,selection);
 if(plan.items.some(item=>item.valuable)&&confirmedWaste!==plan.wasted){
  throw Error('Confirm this high-value feed with '+plan.wasted.toLocaleString('en-US')+' XP wasted at the level cap.');
 }
 for(const {id,count:used} of plan.items){
  const source=inventory.get(id);
  spendCardSerials(source,'standard',used);
  source.copies-=used;
  changes.set(id,source);
 }
 const xp=addCardXP(progress,plan.xp,difficulty);
 wallet.training??={};
 wallet.training[targetId]=progress;
 wallet.trainingRevision=(wallet.trainingRevision||0)+1;
 return {consumed:plan.consumed,wasted:plan.wasted,...xp,...(legacy?{source:inventory.get(sourceId)}:{})};
}
