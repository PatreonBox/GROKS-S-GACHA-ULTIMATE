import {cardRarity} from './card-rarity.js';
import {protectedChestRarity} from './chest-motion.js';
import {rareTiers,revealTier} from './rare-reveal-tiers.js';

// Settings may suppress playback locally, but never change whether the roll qualifies.
export function pullTier(item,minimum){
 const tier=revealTier(item.rollPercent??item.percent,minimum);
 const rarity=cardRarity(item.row,item.row[10]||0).id;
 if(!protectedChestRarity(rarity)||tier&&!tier.buildup)return tier;
 return rareTiers[rarity==='secret'?3:rarity==='divine'?4:5];
}

export function shareablePull(run,item){
 if(!item||run?.banner!=='standard'||run.adminTest||run.dailyRewardDay)return false;
 if(item.fresh&&item.rarityIndex>=2)return true;
 const tier=pullTier(item);
 return Boolean(tier&&!tier.buildup);
}
