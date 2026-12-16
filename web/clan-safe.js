// Each goal is the cumulative deposit balance, in whole coins.
export const safeLevels=[
 ['Player XP +3%','playerXp',{xp:3}],
 ['Card attack +1%','attack',{attack:1}],
 ['Card health +4%','health',{health:4}],
 ['Gem gains +3%','gem',{gems:3}],
 ['1 Demon Key every 3 hours','demonKey',{keys:true}],
 ['Training XP +5%','training',{training:5}],
 ['Card attack 1% → 5%','attack',{attack:5}],
 ['Coin gains +10%','coin',{coins:10}],
 ['Gacha luck +5%','luck',{luck:5}],
 ['Merge promotion luck +10%','merge',{merge:10}],
 ['Card attack 5% → 15%','attack',{attack:15}],
 ['Gacha luck 5% → 25%','luck',{luck:25}]
].map(([name,icon,bonus],i)=>({name,icon,bonus,goal:10n**BigInt(i+6)}));
export const safeLimit=safeLevels.at(-1).goal;
export const safeTier=coins=>safeLevels.findLastIndex(item=>BigInt(coins)>=item.goal)+1;
export const safePerks=level=>Object.assign({},...safeLevels.slice(0,level).map(item=>item.bonus));
export const safeKeyMs=3*60*60*1000;
