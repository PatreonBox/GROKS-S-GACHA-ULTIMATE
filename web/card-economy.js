import {compactStat,currencyLimit} from './display-numbers.js';
import {cardRarity} from './card-rarity.js';
import {dropChanceMaturity,dropUnlocks,rarityDropScale} from './drop-access.js';
export const stat=n=>compactStat(Number(n)||0);
export {holoPercent} from './card-finishes.js';
import {impossibleTier,impossibleGems} from './impossible-cards.js';
export const bandFor=rank=>rank<=10?0:rank<=50?1:rank<=150?2:rank<=500?3:4;
export const bandNames=['#1–10','#11–50','#51–150','#151–500','#501+'];
export const stageNames=['Stage V','Stage IV','Stage III','Stage II','Stage I'];
export const rankOddsVersion=5;
const tablesByVersion=new Map();
const baseGodlyExtremeTickets=990000;
const topTickets=version=>version>=5?160:200;
const extremeTier={difficulty:'Extreme Demon'};
const extremeUnlock=dropUnlocks.find(step=>step.name===extremeTier.difficulty).level;
const extremeMaturity=dropUnlocks.findLast(step=>step.name===extremeTier.difficulty).level+dropChanceMaturity;
const rankScale=(rank,level)=>level===undefined?1:level<extremeUnlock?0:rarityDropScale(cardRarity(extremeTier,rank||0).index,level);
const extremeHp=[
 [1,10,300_000_000,82_000_000],[11,50,45_000_000,22_000_000],[51,150,13_000_000,7_000_000],
 [151,500,4_200_000,1_800_000],[501,1629,1_050_000,500_000]
];

export function extremeStage(rank){
 const place=rank>0?rank:Infinity,band=bandFor(place),[first,last,maxHp,minHp]=extremeHp[band];
 const position=Math.min(1,(place-first)/(last-first));
 const hp=Math.round(maxHp*(minHp/maxHp)**position);
 const legacyPosition=band===4?501/place:1-position;
 const legacyStrength=.84+.16*(4-band+.70*legacyPosition)/4.70;
 return {name:stageNames[band],range:bandNames[band],hp,legacyStrength,strongerBandHp:extremeHp[band-1]?.[3]};
}
function rankWeight(rank,last,version){
 const place=Math.max(0,Math.min(1,((rank||last)-1)/Math.max(1,last-1)));
 if(version===2)return 450000+Math.round(550000*Math.pow(place,.57));
 const base=410000+Math.round(590000*Math.pow(place,.60));
 if(version===3)return base;
 // Ease the first few dozen positions into the standard rank curve.
 const previous=base*(1-.79*Math.exp(-((rank||last)-1)/24));
 const highRankAdjustment=version>=5?.78+.22*Math.min(1,(rank||last)/160):1;
 return Math.round(previous*highRankAdjustment);
}
export function extremeTable(rows,version=rankOddsVersion,playerLevel){
 const level=playerLevel>=extremeMaturity?undefined:playerLevel;
 const key=level===undefined?version:version+':'+level;
 let cache=tablesByVersion.get(key);
 if(!cache){cache=new WeakMap();tablesByVersion.set(key,cache)}
 if(cache.has(rows))return cache.get(rows);
 const last=rows.reduce((n,r)=>Math.max(n,r[10]||0),1);
 const top=[],weighted=[],ends=[],bands=[0,0,0,0,0];
 let total=0;
 for(const row of rows){
  const scale=rankScale(row[10],level);
  if(!scale)continue;
  if(version>=4&&row[10]===1){top.push(row);continue}
  const weight=Math.round(rankWeight(row[10],last,version)*scale);
  total+=weight;ends.push(total);weighted.push(row);bands[bandFor(row[10]||Infinity)]+=weight;
 }
 const table={weighted,top,ends,total,bands,last,version,level,topWeight:Math.round(topTickets(version)*rankScale(1,level))};
 cache.set(rows,table);return table;
}
function topShare(table,referenceTickets){
 if(!table.top.length)return 0;
 if(!table.total)return 1;
 return table.top.length*table.topWeight/(3*referenceTickets);
}
export function pickExtreme(rows,random,referenceTickets=baseGodlyExtremeTickets,playerLevel){
 const {weighted,top,ends,total,topWeight}=extremeTable(rows,rankOddsVersion,playerLevel);
 if(!weighted.length)return top[random(top.length)];
 if(top.length){
  const ticket=random(3*referenceTickets);
  if(ticket<top.length*topWeight)return top[Math.floor(ticket/topWeight)];
 }
 const ticket=random(total);
 let lo=0,hi=weighted.length-1;
 while(lo<hi){const mid=(lo+hi)>>>1;if(ticket<ends[mid])hi=mid;else lo=mid+1}
 return weighted[lo];
}
export function extremeOdds(rank,table,tierPercent,referenceTickets=baseGodlyExtremeTickets){
 const share=topShare(table,referenceTickets);
 if(table.version>=4&&rank===1)return table.top.length?tierPercent*share/table.top.length:0;
 const weight=Math.round(rankWeight(rank,table.last,table.version)*rankScale(rank,table.level));
 return table.total?tierPercent*(1-share)*weight/table.total:0;
}
export function extremeBandOdds(index,table,tierPercent,referenceTickets){
 const share=topShare(table,referenceTickets);
 return tierPercent*((index===0?share:0)+(table.total?(1-share)*table.bands[index]/table.total:0));
}
// The ledger uses tenths for every price and credit; balances stay compatible with existing saves.
export const gemTenths=amount=>Math.round(amount*10);
export const gemBalance=tenths=>Math.min(currencyLimit,tenths/10);
export const validGemAmount=amount=>Number.isFinite(amount)&&amount>=0&&amount<=currencyLimit&&
 (amount>=Number.MAX_SAFE_INTEGER/10||amount===gemBalance(gemTenths(amount)));
export const indexBaseTenths=[0,2,5,10,15,20,25,40,80,120,130];
export function levelRewardTenths(tier,rank,lastRank){
 if(tier===impossibleTier)return gemTenths(impossibleGems);
 let base=indexBaseTenths[tier]??0;
 if(tier===10&&rank>0&&lastRank>1){
  const standing=Math.max(0,Math.min(1,(lastRank-rank)/(lastRank-1)));
  base=130+Math.round(170*standing);
 }
 return Math.round(base/(tier>=8?1.8:1.5));
}
const mergeRewards=[0,1,2,3,4,5,7,8,10,12];
const extremeMergeRewards=[30,26,22,18,14];
export function mergeRewardTenths(tier,rank){
 return tier===10?extremeMergeRewards[bandFor(rank>0?rank:Infinity)]:mergeRewards[tier]??0;
}
export const mergeRollTickets=1000;
export function mergeOdds({next,twoAhead},promotion=0){
 const one=next.length?50*(100+promotion)/100:0,two=twoAhead?.length?8*(100+promotion)/100:0;
 return {same:mergeRollTickets-one-two,one,two};
}
const duration={Tiny:0,Short:1,Medium:2,Long:3,XL:4,Platformer:2};
// Listed placements take priority. Untied community ratings follow, then a stable game order.
export function compareChallenge(a,b){
 const rank=row=>row[6]==='Extreme Demon'||row[6]==='Impossible'?row[10]:row[12];
 const ra=rank(a),rb=rank(b);
 return ((ra||Infinity)-(rb||Infinity))||((b[11]??-1)-(a[11]??-1))||((duration[b[8]]??0)-(duration[a[8]]??0))||b[0]-a[0];
}
export function compareMergeStrength(a,b,diffs){
 const tier=diffs.indexOf(a[6]),other=diffs.indexOf(b[6]);
 return other-tier||(tier<6?b[7]-a[7]:0)||compareChallenge(a,b);
}

// A batch reuses sorted groups and promotion pools for every pair it processes.
export function createMergePlanner(pools,diffs){
 const groups=pools.map((rows,tier)=>{
  const byStars=new Map();
  for(const row of rows){
   const key=tier<6?row[7]:0;
   if(!byStars.has(key))byStars.set(key,[]);
   byStars.get(key).push(row);
  }
  return byStars;
 });
 const positions=new Map();
 groups.forEach(byStars=>byStars.forEach(group=>{
  group.sort(compareChallenge);
  group.forEach((row,index)=>positions.set(row[0],{group,index}));
 }));
 const promotions=pools.map(rows=>rows.toSorted((a,b)=>b[7]-a[7]||compareChallenge(a,b))
  .slice(-Math.max(5,Math.ceil(rows.length*.05))));
 const ranks=new Map();
 for(const row of pools[10]){
  if(!ranks.has(row[10]))ranks.set(row[10],[]);
  ranks.get(row[10]).push(row);
 }
 const cache=new Map();
 return row=>{
  if(cache.has(row[0]))return cache.get(row[0]);
  const tier=diffs.indexOf(row[6]),place=positions.get(row[0]);
  if(tier<0||!place)return {near:[],next:[],twoAhead:[],position:0};
  const {group,index}=place,rank=group[index][10];
  const near=tier===10?Array.from({length:5},(_,i)=>ranks.get(rank-5+i)||[]).flat()
   :group.slice(Math.max(0,index-5),index);
  const routes={near,next:promotions[tier+1]||[],twoAhead:promotions[tier+2]||[],position:tier===10?rank:index+1,total:group.length};
  cache.set(row[0],routes);
  return routes;
 };
}

const planners=new WeakMap();
export function mergeRoutes(row,pools,diffs){
 if(!planners.has(pools))planners.set(pools,createMergePlanner(pools,diffs));
 return planners.get(pools)(row);
}

// Rewards only. Keep sub-tenth gem gains until they can be paid.
export function earnGems(w,tenths){
 const rate=w.clanBonus?.gems;
 if(rate&&tenths>0){
  const extra=tenths*rate+(w.clanGemCarry||0);
  w.clanGemCarry=extra%100;
  tenths+=Math.floor(extra/100);
 }
 w.gems=gemBalance(gemTenths(w.gems||0)+tenths);
 return tenths;
}
