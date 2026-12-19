// Client and room use the same list. The server determines all prices, stock and durations.
export const grades=['Common','Uncommon','Rare','Epic','Legendary'];
export const prices=[300,500,800,1200,2500],stock=[3,3,2,1,1],weights=[40,28,17,10,5];
export const effects={
 coins:['Coin income','Multiply mine production, taps and coin rewards.'],
 tap:['Coin taps','Multiply the coins from each mine tap.'],
 mine:['Machines','Increase machine output, including time away.'],
 training:['Training EXP','Increase card EXP from drills and feeding.'],
 xp:['Player EXP','Multiply account EXP from gameplay.'],
 gems:['Diamonds','Multiply the diamonds earned from card claims.'],
 luck:['Gacha luck','Multiply luck weight for packs and Demon banners.']
};
export const catalog=[
 ['encore',0,'coins',2,60,'Coin Encore'],
 ['tap',0,'tap',3,45,'Triple Tap'],
 ['warm',0,'training',2,20,'Warm Up'],
 ['drill',1,'training',3,60,'Training Rush'],
 ['machine',1,'mine',3,60,'Overdrive'],
 ['swing',1,'tap',5,45,'Swing Shift'],
 ['claim',1,'gems',2,15,'Gem Drop'],
 ['gold',2,'coins',4,60,'Gold Groove'],
 ['level',2,'xp',2,60,'Level Up'],
 ['solo',2,'mine',5,45,'Machine Solo'],
 ['spark',2,'luck',1.5,30,'Lucky Star'],
 ['bass',3,'coins',6,45,'Bass Boost'],
 ['focus',3,'training',5,60,'Full Focus'],
 ['double',3,'luck',2,30,'Double Clover'],
 ['shine',3,'gems',3,30,'Crystal Chorus'],
 ['jackpot',4,'luck',3,30,'Lucky Drop'],
 ['disco',4,'coins',10,60,'Gold Record'],
 ['legend',4,'xp',3,60,'Headliner']
].map(([id,tier,effect,mult,minutes,name])=>({id,tier,effect,mult,minutes,name,grade:grades[tier],price:prices[tier],stock:stock[tier],label:effects[effect][0],description:effects[effect][1]}));
export const byId=Object.fromEntries(catalog.map(item=>[item.id,item]));
export const duration=m=>m===60?'1 hour':m+' min';
export const dayMs=86400000;
