import {combatPower,statsFor} from './battle-engine.js';
import {addCardXP,cardGrowth,cardLevelCap,feedXP,spareCopies,xpAt} from './card-growth.js';
import {spendCardSerials} from './card-serials.js';
import {cardRarities,cardRarity} from './card-rarity.js';
import {difficulties} from './drop-access.js';
import {impossibleCategory,impossibleTier} from './impossible-cards.js';

export const feedMinimumPercent=40;
export const feedValue=row=>combatPower(statsFor(row));
const legendaryIndex=cardRarities.find(rarity=>rarity.id==='legendary').index;
export function feedQuote(source,targetValue){
 const value=feedValue(source.row);
 const tier=source.row[6]===impossibleCategory?impossibleTier:difficulties.indexOf(source.row[6]);
 const eligible=tier>=0&&value*100>=targetValue*feedMinimumPercent;
 // A ranked Extreme has a rarity within its difficulty, from Legendary through Apex.
 const raritySteps=source.row[6]==='Extreme Demon'?cardRarity(source.row,source.row[10]||0).index-legendaryIndex:0;
 const baseXP=Math.round(feedXP(tier)*(1+.05*raritySteps));
 const xp=eligible?Math.max(1,Math.floor(baseXP*Math.min(1,value/targetValue))):0;
 return {eligible,value,xp,available:spareCopies(source)};
}

export function applyFeeding(wallet,records,{targetId,sourceId,count,sources},changes=new Map()){
 const inventory=new Map(records.map(card=>[card.id,card]));
 const target=inventory.get(targetId);
 if(!target||!(target.copies>0))throw Error('Choose a card you own to level up.');
 const progress={...wallet.training?.[targetId]},growth=cardGrowth(progress);
 if(growth.maxed)throw Error('This card is at max level.');
 const legacy=sources===undefined;
 const lines=legacy?[{id:sourceId,count}]:sources;
 if(!Array.isArray(lines)||!lines.length||lines.length>inventory.size)throw Error('Choose owned spare copies to feed.');
 const targetValue=feedValue(target.row),seen=new Set(),spend=[];
 let remaining=xpAt(cardLevelCap)-growth.xp,consumed=0;
 for(const line of lines){
  const source=inventory.get(line?.id),quantity=line?.count;
  if(!source||seen.has(source.id)||!Number.isSafeInteger(quantity)||quantity<1||quantity>spareCopies(source)){
   throw Error('Choose owned spare copies to feed. Your last copy and foil cards are protected.');
  }
  seen.add(source.id);
  const quote=feedQuote(source,targetValue);
  if(!quote.eligible)throw Error(source.row[1]+' is below 40% of this card’s base value.');
  const used=Math.min(quantity,Math.ceil(remaining/quote.xp));
  if(used){
   spend.push({source,used});
   consumed+=used;
   remaining=Math.max(0,remaining-used*quote.xp);
  }
 }
 // Validate the entire selection before spending any copies.
 for(const {source,used} of spend){
  spendCardSerials(source,'standard',used);
  source.copies-=used;
  changes.set(source.id,source);
 }
 const xp=addCardXP(progress,xpAt(cardLevelCap)-remaining-growth.xp);
 wallet.training??={};
 wallet.training[targetId]=progress;
 wallet.trainingRevision=(wallet.trainingRevision||0)+1;
 return {consumed,...xp,...(legacy?{source:spend[0].source}:{})};
}
