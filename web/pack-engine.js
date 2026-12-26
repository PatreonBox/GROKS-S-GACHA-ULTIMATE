import {luckForRoll} from './luck-setting.js';
import {earnGems} from './card-economy.js';
import {coinPackNames} from './coin-pack-tiers.js';
export {applyFeeding} from './card-feeding.js';
import {pickExtreme,extremeOdds,compareMergeStrength,mergeOdds,mergeRollTickets,mergeRewardTenths,extremeTable,gemTenths,gemBalance,rankOddsVersion} from './card-economy.js';
import {cardRarity,rarityGroupLabel} from './card-rarity.js';
import {impossibleCategory,impossibleCount,impossibleTier,impossiblePercent,vaultTickets} from './impossible-cards.js';
import {finishVersion,finishPercent,rollFinish,bestFinish,finishAt,finishOrder} from './card-finishes.js';
import {anchorCopy,takeCopies,availableCount,availableStock} from './card-copies.js';
import {gameRead,gameCommand} from './game-client.js';
import {changeCoins,coinLimit,normalizeCoinWallet} from './coin-economy.js';
import {packStockLimit} from './pack-stock.js';
import {dropAccess,dropEligible,difficulties,difficultyDropScale,proportionalWeights} from './drop-access.js';
import {playerProgress} from './player-progression.js';
import {packLevels} from './level-access.js';
import {effectiveLuckLevel,luckCap,luckStep} from './luck-setting.js';
export {onOtherTab} from './game-client.js';
export {difficulties} from './drop-access.js';

export const cardCategories=[...difficulties,impossibleCategory];
// Percentages follow the same Auto-to-Extreme order as difficulties.
export const packs=[
 {id:'common',price:75,color:'#82eddf',dark:'#144c58',
  base:[33.33,28,22,13,3.67,0,0,0,0,0,0]},
 {id:'uncommon',price:525,color:'#adf06a',dark:'#365730',
  base:[0,23,33.33,25,16,2.67,0,0,0,0,0]},
 {id:'rare',price:6000,color:'#65baff',dark:'#1c477e',
  base:[0,0,30,33.33,30,6.27,.4,0,0,0,0]},
 {id:'super-rare',price:75000,color:'#ef97ff',dark:'#603278',
  base:[0,0,0,32.6,32.8,33,1.584,.016,0,0,0]},
 {id:'epic',price:450000,color:'#ffcb65',dark:'#805124',
  base:[0,0,0,0,19,22,33.33,25.63,.04,0,0]},
 {id:'legendary',price:2250000,color:'#cbabff',dark:'#53457a',
  base:[0,0,0,0,0,29,30,33.33,7.653,.017,0]},
 {id:'mythic',price:45000000,color:'#efac7e',dark:'#7a4226',
  base:[0,0,0,0,0,0,26,29,33.33,11.58,.09]},
 {id:'godly',price:675000000,color:'#ffedaa',dark:'#8a652e',
  base:[0,0,0,0,0,0,0,29.7,33.16,33.33,3.81]},
].map(pack=>({...pack,name:coinPackNames[pack.id]}));

const progressivePackOddsVersion=12;
export const packOddsVersion=16;
export const coinPackCards=4;
// Older openings can still reconstruct odds if they predate stored per-card probabilities.
const packBasesV14={
 'common':[59,23,12,4.75,1,.234,.0144,.0016,0,0,0],
 'uncommon':[8,25,43,16,5.5,2.38,.112,.008,0,0,0],
 'rare':[.5,3,15.5,49,25,6.6,.384,.016,0,0,0],
 'super-rare':[0,0,1,8,25,64.4,1.584,.016,0,0,0],
 'epic':[0,0,0,0,2,36,56,5.96,.04,0,0],
 'legendary':[0,0,0,0,0,16,18.7,58.5,6.783,.017,0],
 'mythic':[0,0,0,0,0,10,.9,18,62.1,8.91,.09],
 'godly':[0,0,0,0,0,5,0,.95,21.85,68.39,3.81],
};
const packBasesV13={
 'common':[59,23,12,4.75,1,.23,.018,.002,0,0,0],
 'uncommon':[8,25,43,16,5.5,2.35,.14,.01,0,0,0],
 'rare':[.5,3,15.5,49,25,6.5,.48,.02,0,0,0],
 'super-rare':[0,0,1,8,25,64,1.98,.02,0,0,0],
 'epic':[0,0,0,0,2,24,67,6.95,.05,0,0],
 'legendary':[0,0,0,0,0,1,22,69,7.98,.02,0],
 'mythic':[0,0,0,0,0,0,1,20,69,9.9,.1],
 'godly':[0,0,0,0,0,0,0,1,23,71.99,4.01],
};
const packBasesV4={
 'common':[50,28,14,5.75,1.9,.30,.045,.005,0,0,0],
 'uncommon':[8,21,32,23,11,4.75,.23,.02,0,0,0],
 'rare':[.5,3.5,12,32,31,17,3.8,.2,0,0,0],
 'super-rare':[0,0,0,2,12,24,48,13.98,.02,0,0],
 'epic':[0,0,0,0,0,6,28,47,18.98,.02,0],
 'legendary':[0,0,0,0,0,0,3,20,65,11.98,.02],
 'mythic':[0,0,0,0,0,0,0,3,19,72,6],
 'godly':[0,0,0,0,0,0,0,0,12,53,35],
};
const packBasesV3={
 'common':[40,30,18,8,3,.88,.115,.005,0,0,0],
 'uncommon':[5,15,26,28,17,8.5,.47,.03,0,0,0],
 'rare':[.25,1.75,5,20,30,35,7,1,0,0,0],
 'super-rare':[0,0,0,0,2,8,58,31.95,.05,0,0],
 'epic':[0,0,0,0,0,1,7,57,34.95,.05,0],
 'legendary':[0,0,0,0,0,0,.5,5.5,63,30.95,.05],
 'mythic':[0,0,0,0,0,0,0,0,2,88,10],
 'godly':[0,0,0,0,0,0,0,0,0,0,100],
};
const mythicBaseV2=[0,0,0,0,0,0,0,0,0,40,60];
const mythicExtremeCapV3=15;
const legacyPackBases={
 'common':[40,30,18,8,3,.76,.18,.05,.008,.0018,.0002],
 'uncommon':[.4,.8,2,38.4,28.8,19.2,6.72,2.88,.6,.18,.02],
 'rare':[.12,.33,.65,1.5,3.3,38,27,18,8.5,2.5,.10],
 'super-rare':[.05,.1,.2,.45,1,2.2,38,29,20.75,7.5,.75],
 'epic':[.02,.04,.08,.16,.35,.85,3.5,40,33,19.75,2.25],
 'legendary':[.01,.02,.04,.08,.15,.4,1.3,3,54,35.5,5.5],
 'mythic':[.003,.006,.009,.012,.02,.05,.12,.78,7,32,60],
 'godly':[.0002,.0004,.0006,.0008,.001,.002,.005,.02,.1,.87,99],
};

const TICKETS=1000000;
// Versions 1–5 set aside 100 tickets per million. Saved pulls keep that table.
const godlySecretTickets=version=>version<6?100:Math.round(impossiblePercent*TICKETS/100);
export const packQuantities=[1,10,packStockLimit];
export const upgradeVersion=1;
export const upgrades={
 luck:{name:'Gacha Luck',max:luckCap/luckStep,price:10,total:15000},
 bonus:{name:'Extra Gacha Card',max:320,price:20,total:10000},
 starHealth:{name:'Card Health',max:400,price:1,total:15000,stars:true},
 starAttack:{name:'Card Attack',max:300,price:1,total:15000,stars:true},
};
// Keep a running total in tenths so buying in batches never changes the price.
const upgradeCosts=Object.fromEntries(Object.entries(upgrades).map(([key,{price,total,max}])=>{
 const first=gemTenths(price),last=2*gemTenths(total)/max-first,costs=[0];
 // For linear Star prices, award rounding tenths to the largest fractions.
 // This preserves the exact advertised total and keeps each step monotone.
 const line=Array.from({length:max},(_,i)=>first+(last-first)*i/(max-1));
 const prices=line.map(Math.round);
 if(upgrades[key].stars){
  const floor=line.map(Math.floor),extra=gemTenths(total)-floor.reduce((a,b)=>a+b,0);
  const order=line.map((v,i)=>({i,f:v-floor[i]})).sort((a,b)=>b.f-a.f||b.i-a.i);
  for(const {i} of order.slice(0,extra))floor[i]++;
  prices.splice(0,max,...floor);
 }
 for(let i=0;i<max;i++)costs.push(costs[i]+prices[i]);
 return [key,costs];
}));
const percentPerLevel=luckStep;
export function upgradePercent(key,level=0){
 const n=Math.max(0,Math.min(upgrades[key].max,Number(level)||0));
 return upgrades[key].stars?n/10:n*percentPerLevel;
}
export const bonusChance=level=>upgradePercent('bonus',level);
export const packRerollChance=level=>Math.min(luckCap+25,Math.max(0,(level||0)*luckStep))/100;

export const needsUpgradeMigration=wallet=>(wallet.upgradeVersion||0)<upgradeVersion;
const oldCostTenths=(start,step,first,count)=>count*(start+step*first)+step*count*(count-1)/2;
export function normalizeWallet(wallet){
 if(wallet&&needsUpgradeMigration(wallet)){
  const luck=wallet.luck||0,bonus=Math.min(wallet.bonus||0,100);
  let refund=0;
  // Values above the former purchasable limit came from the owner's override.
  if(luck<=500){
   wallet.luck=Math.min(luck,upgrades.luck.max);
   refund=Math.max(0,oldCostTenths(25,6,0,luck)-gemTenths(wallet.luck*75 /* historical conversion rate */));
  }
  // The previous bonus curve started at 5%. Round up to preserve its effect.
  const priorChance=bonus>0&&bonus<=50?Math.round((5+(bonus-1)*45/49)*100)/100:bonus;
  wallet.bonus=Math.min(upgrades.bonus.max,Math.ceil(priorChance/percentPerLevel));
  if(bonus>80)refund+=oldCostTenths(32,8,80,Math.min(bonus,90)-80);
  if(bonus>90)refund+=oldCostTenths(20,5,90,bonus-90);
  if(refund)wallet.gems=gemBalance(gemTenths(wallet.gems||0)+refund);
  wallet.upgradeVersion=upgradeVersion;
 }
 return normalizeCoinWallet(wallet);
}
export const upgradeBalance=(wallet,key)=>upgrades[key].stars?wallet.kingdom?.stars||0:wallet.gems;
export function quoteUpgrade(key,level,gems,mode=1){
 if(!Object.hasOwn(upgrades,key)||![1,10,'max'].includes(mode)||!Number.isSafeInteger(level)||level<0)return {count:0,cost:0,affordable:false};
 const remaining=Math.max(0,upgrades[key].max-level),budget=gemTenths(gems),prices=upgradeCosts[key];
 const costFor=count=>count?prices[level+count]-prices[level]:0;
 let count=Math.min(remaining,mode==='max'?remaining:mode);
 if(mode==='max'){
  let lowest=0;
  while(lowest<count){
   const middle=Math.ceil((lowest+count)/2);
   if(costFor(middle)<=budget)lowest=middle;else count=middle-1;
  }
 }
 const cost=costFor(count);
 return {count,cost:cost/10,affordable:count>0&&cost<=budget};
}

// Limit concentration after level gates and Luck. Keep the rare end of the
// distribution intact wherever possible, with the vault reserved separately.
function spreadPackOdds(odds,total){
 const active=odds.filter((tier,i)=>tier.weight>0&&i!==impossibleTier);
 const cap=Math.ceil(total/3);
 if(active.length<3||active.every(tier=>tier.weight<=cap))return odds;
 let remaining=total-(odds[impossibleTier]?.weight||0),overflow=0;
 for(let i=active.length-1;i>=0;i--){
  const tier=active[i],wanted=tier.weight+overflow;
  // Leave one ticket per lower tier and never more than they can hold.
  tier.weight=Math.max(remaining-i*cap,Math.min(wanted,cap,remaining-i));
  tier.percent=tier.weight/(total/100);
  overflow=wanted-tier.weight;
  remaining-=tier.weight;
 }
 return odds;
}

// Earned Luck adds at most one roll. Admin overrides can add more or keep the lower roll.
// Older openings used their own conversion from upgrade levels to extra rolls.
// Quantize the cumulative probabilities, keeping a ticket for each eligible difficulty.
// The UI and sampler use the same integer table, including at maximum luck.
export function oddsFor(pack,luckLevel=0,{secrets=true,version=packOddsVersion,playerLevel,luckOverride}={}){
 const base=version===1?legacyPackBases[pack.id]:version===2&&pack.id==='mythic'?mythicBaseV2:version<=3?packBasesV3[pack.id]:
  version===4?packBasesV4[pack.id]:version<=13?packBasesV13[pack.id]:version===14?packBasesV14[pack.id]:pack.base;
 const extra=version<=3?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Number(luckLevel)||0))/100:
  version<=8?Math.max(0,Math.min(500,Number(luckLevel)||0))/500:
  version>=10&&Number.isFinite(luckOverride)?luckOverride/100:
  version<16?upgradePercent('luck',luckLevel)/100:packRerollChance(luckLevel);
 const rerolls=Math.abs(extra),whole=Math.floor(rerolls),fraction=rerolls-whole;
 const pickSide=cdf=>cdf**whole*(1-fraction*(1-cdf));
 const boosted=version>=13&&secrets&&pack.id==='godly';
 const total=boosted?9*TICKETS:TICKETS;
 const reserved=boosted?vaultTickets(total,'godly',extra*100):secrets&&pack.id==='godly'?godlySecretTickets(version):0;
 let baseCdf=0,prior=0,remaining=base.filter(pct=>pct>0).length;
 const odds=base.map((pct,index)=>{
  const category=difficulties[index];
  if(pct===0)return {category,weight:0,percent:0};
  remaining--;
  baseCdf+=Math.round(pct*total/100);
  const cdf=baseCdf/total;
  const adjusted=extra<0?total*(1-(1-cdf)*pickSide(1-cdf)):baseCdf*pickSide(cdf);
  const threshold=Math.min(total-remaining-(remaining?reserved:0),Math.max(prior+1,Math.round(adjusted)));
  const weight=threshold-prior;
  prior=threshold;
  return {category,weight,percent:weight/(total/100)};
 });
 if(version===3&&pack.id==='mythic'){
  const insane=odds[9],extreme=odds[10],overflow=Math.max(0,extreme.weight-mythicExtremeCapV3*10000);
  insane.weight+=overflow;insane.percent=insane.weight/(total/100);
  extreme.weight-=overflow;extreme.percent=extreme.weight/(total/100);
 }
 if(reserved){
  const extreme=odds[10];
  extreme.weight-=reserved;extreme.percent=extreme.weight/(total/100);
  odds.push({category:impossibleCategory,weight:reserved,percent:100*reserved/total});
 }
 const finish=table=>version>=15&&extra>=0&&(extra<=1||version>=16&&!Number.isFinite(luckOverride))?spreadPackOdds(table,total):table;
 if(playerLevel!==undefined){
  const {tier}=dropAccess(playerLevel,version);
  if(version>=progressivePackOddsVersion){
   const scales=odds.map((_,i)=>i===impossibleTier?Number(i<=tier):difficultyDropScale(i,playerLevel));
   const available=odds.map(({weight},i)=>weight&&scales[i]?Math.max(1,Math.round(weight*scales[i])):0);
   const reserve=total-available.reduce((sum,weight)=>sum+weight,0);
   if(!reserve)return finish(odds);
   // Route the unearned tickets to established difficulties without amplifying a new unlock.
   const established=available.map((weight,i)=>scales[i]===1&&i!==impossibleTier?weight:0);
   const existing=established.reduce((sum,weight)=>sum+weight,0);
   const weights=existing
    ?proportionalWeights(established,existing+reserve).map((weight,i)=>weight||available[i])
    :proportionalWeights(available,total);
   // Odds can be requested for a pack the player cannot purchase yet.
   if(!available.some(Boolean))weights[tier]=total;
   return finish(odds.map(({category},i)=>({category,weight:weights[i],percent:weights[i]/(total/100)})));
  }
  if(tier<odds.length-1){
   const allowed=odds.map(({weight},i)=>i<=tier?weight:0);
   if(!allowed.some(Boolean))allowed[tier]=total;
   const weights=proportionalWeights(allowed,total);
   return odds.map(({category},i)=>({category,weight:weights[i],percent:weights[i]/(total/100)}));
  }
 }
 return finish(odds);
}

export function extremeReferenceTickets(luck=0,{secrets=true,version=packOddsVersion}={}){
 // Preserve the conditional odds of each rank so a rarer Extreme draw also makes rank #1 rarer.
 if(version>=4)return TICKETS-(secrets?godlySecretTickets(version):0);
 return oddsFor(packs.at(-1),luck,{secrets,version})[10].weight;
}
export const mostLikelyDifficulty=odds=>odds.reduce((best,tier)=>tier.weight>best.weight?tier:best);
// Probability of one exact level and finish, expressed as a percentage per dealt card.
export function cardDrawPercent(row,levels,tierPercent,{
 holo=false,finish=holo?'holo':'standard',hasFinishRoll=true,finishOddsVersion=finishVersion,version=rankOddsVersion,reference=extremeReferenceTickets(),playerLevel
}={}){
 const size=row[6]===impossibleCategory?impossibleCount:levels?.length;
 if(!size||!Number.isFinite(tierPercent))return null;
 const level=row[6]==='Extreme Demon'&&version>=2
  ?extremeOdds(row[10],extremeTable(levels,version,playerLevel),tierPercent,reference)
  :tierPercent/size;
 return level*finishPercent(finish,hasFinishRoll?finishOddsVersion:0)/100;
}
// The coin pack sampler weights individual ranks (including a separate #1 ticket).
// Sum those probabilities into the same rarity rows used by banners and profiles.
const groupCache=new WeakMap();
export function extremeGroupShares(table,reference=extremeReferenceTickets()){
 const cached=groupCache.get(table);
 if(cached?.reference===reference)return cached.shares;
 const shares={};
 for(const row of [...table.top,...table.weighted]){
  const i=cardRarity(row,row[10]||0).index;
  shares[i]=(shares[i]||0)+extremeOdds(row[10],table,1,reference);
 }
 groupCache.set(table,{reference,shares});
 return shares;
}
function coinGroupOdds(drop,row,base,shares,finishVersion){
 const i=cardRarity(row,row[10]||0).index;
 const share=shares?.[i]??1;
 const finishShare=drop.finish==='standard'?1:finishPercent(drop.finish,finishVersion)/100;
 // Preserve the exact rank as a tie breaker and in the details, never as the group rate.
 if(drop.rank&&drop.difficultyPercent>0){
  drop.adjustedCardPercent=drop.percent;
  drop.baseCardPercent=drop.percent*base/drop.difficultyPercent;
 }
 drop.rollPercent=drop.difficultyPercent*share*finishShare;
 drop.basePercent=base*share*finishShare;
 drop.groupLabel=shares?.[i]!=null?rarityGroupLabel(i,row[6]):row[6];
 return drop;
}
function rarityOdds(row,difficultyPercent,finish,exactPercent,finishOddsVersion){
 const category=row[6],finishRate=finishPercent(finish,finishOddsVersion)/100;
 const rank=exactPercent>0&&(category==='Extreme Demon'||category===impossibleCategory)?row[10]:null;
 const grouped=Number.isFinite(difficultyPercent)?difficultyPercent*(finish==='standard'?1:finishRate):null;
 // Standard cards describe the underlying pull across all finishes. A foil is an extra roll.
 const percent=rank?(finish==='standard'?exactPercent/finishRate:exactPercent):grouped;
 return {category,rank,finish,difficultyPercent,percent};
}

export function inventoryOdds(extremes,packId,luck=0,playerLevel,luckOverride){
 const reference=extremeReferenceTickets(),ranks=new Map(extremes.map(row=>[row[0],row]));
 const packSet=packs.filter(pack=>(packId==='all'||pack.id===packId)&&(playerLevel===undefined||playerLevel>=packLevels[pack.id]));
 const access=playerLevel===undefined?null:dropAccess(playerLevel);
 function averageRates(luckLevel,override){
  const rates=cardCategories.map(()=>0);
  for(const pack of packSet)oddsFor(pack,luckLevel,{playerLevel,luckOverride:override}).forEach((tier,i)=>{rates[i]+=tier.percent/packSet.length});
  return rates;
 }
 const rates=averageRates(luck,luckOverride),base=luck||luckOverride?averageRates(0):rates;
 return card=>{
  const tier=cardCategories.indexOf(card.row[6]),finish=bestFinish(card);
  const row=tier===10?ranks.get(card.id):card.row;
  if(!row||!rates[tier]||access&&!dropEligible(row,access))return {...rarityOdds(card.row,0,finish,null,finishVersion),basePercent:0};
  const exact=tier>=10?cardDrawPercent(row,extremes,rates[tier],{finish,reference,playerLevel}):null;
  const drop=rarityOdds(row,rates[tier],finish,exact,finishVersion);
  const shares=tier===10?extremeGroupShares(extremeTable(extremes,rankOddsVersion,playerLevel),reference):null;
  return coinGroupOdds(drop,row,base[tier],shares,finishVersion);
 };
}
const baseHandSize=run=>!run.banner&&run.packOddsVersion>=5?coinPackCards:5;
export const openingHandSize=(run,index)=>run.sizes?.[index]??baseHandSize(run);
export const openingHandOffset=(run,index)=>run.sizes?run.sizes.slice(0,index).reduce((sum,n)=>sum+n,0):index*baseHandSize(run);
export function handFor(run,index){
 const first=openingHandOffset(run,index);
 return run.rows.slice(first,first+openingHandSize(run,index));
}
async function readCatalog(path) {
 const response = await fetch(path);
 if (!response.ok) throw Error('Card catalog could not load.');
 return response.json();
}

export function createCardPool(read = readCatalog) {
 const pools = new Map();
 return async function getPool(category) {
  if (!cardCategories.includes(category)) throw Error('Unknown card difficulty.');
  if (!pools.has(category)) {
   const request = (async () => {
    if (category === impossibleCategory) {
     const rows = await read('/data/impossible.json');
     if (rows.length !== impossibleCount) throw Error('The Impossible level pool is incomplete.');
     return rows;
    }
    if (category === 'Extreme Demon') {
     const main = (await read('/data/demons.json')).filter(d=>d.status==='MainList')
      .sort((a,b)=>Number(a.twoPlayer)-Number(b.twoPlayer)||a.position-b.position);
     const levels = new Map();
     for (const d of main) {
      if (levels.has(d.id)) continue;
      const [player,downloads,likes,stars,length,coins]=d.stats||[0,null,null,10,'',0];
      levels.set(d.id,[d.id,d.name,d.publisher||'',player,downloads,likes,category,stars,length,coins,d.position]);
     }
     return [...levels.values()];
    }
    const [tier,kind] = category.toLowerCase().split(' ');
    return read('/data/' + (kind ? 'lists/' : 'stars/') + tier + '.json');
   })().catch(error => { pools.delete(category); throw error; });
   pools.set(category, request);
  }
  return pools.get(category);
 };
}
export const pool = createCardPool();

// Rejection sampling keeps every integer in the requested range equally likely.
export function randomBelow(limit){
 const ceiling=0x100000000-(0x100000000%limit);
 const word=new Uint32Array(1);
 do{crypto.getRandomValues(word)}while(word[0]>=ceiling);
 return word[0]%limit;
}
export function rollPacks(pack,quantity,wallet,pools,random=randomBelow){
 if(!packs.includes(pack)||!Number.isSafeInteger(quantity)||quantity<1||quantity>packStockLimit)throw Error('Choose a valid pack quantity.');
 const playerLevel=playerProgress(wallet.playerXp).level;
 const luck=effectiveLuckLevel(wallet),odds=oddsFor(pack,luck,{playerLevel,luckOverride:luckForRoll(wallet)}),bonus=Math.round(bonusChance(wallet.bonus)*100);
 const referenceTickets=extremeReferenceTickets();
 const rows=[],sizes=[],holos=[],antimatters=[],drawPercents=[],drawDifficultyPercents=[];
 for(let i=0;i<quantity;i++){
  const size=coinPackCards+Number(bonus>0&&random(10000)<bonus);
  sizes.push(size);
  for(let j=0;j<size;j++){
   let ticket=random(odds.reduce((n,t)=>n+t.weight,0)),index=0;
   while(ticket>=odds[index].weight){ticket-=odds[index].weight;index++}
   const levels=pools[index];
   if(!levels?.length)throw Error('This card pack has no unlocked levels for that difficulty.');
   const row=index===10?pickExtreme(levels,random,referenceTickets,playerLevel):levels[random(levels.length)];
   const finish=rollFinish(random(10000));
   rows.push(row);
   if(finish==='holo')holos.push(rows.length-1);
   if(finish==='antimatter')antimatters.push(rows.length-1);
   drawPercents.push(cardDrawPercent(row,levels,odds[index].percent,{finish,reference:referenceTickets,playerLevel}));
   drawDifficultyPercents.push(odds[index].percent);
  }
 }
 // Snapshot the small band table once. Later rank changes must not alter a receipt.
 const extremeShares=rows.some(row=>row[6]==='Extreme Demon')?
  extremeGroupShares(extremeTable(pools[10],rankOddsVersion,playerLevel),referenceTickets):null;
 return {packId:pack.id,quantity,rows,sizes,holos,antimatters,drawPercents,drawDifficultyPercents,...(extremeShares?{extremeShares}:{}),luckAtPurchase:luck,
  luckOverrideAtPurchase:luckForRoll(wallet),playerLevelAtPurchase:playerLevel,
  finishVersion,packOddsVersion,oddsVersion:rankOddsVersion};
}

export const readWallet = () => gameRead('wallet');
export const readIndex = () => gameRead('cards');
export async function readCollection(){return (await readIndex()).filter(c=>c.copies>0)}
const walletFrom = async (action,args,notice) => (await gameCommand(action,args,notice)).wallet;
const resultFrom = async (action,args,notice) => {
 const {wallet,result} = await gameCommand(action,args,notice);
 return {wallet,...result};
};
export const collectMineIncome = (returning=false) => resultFrom('mine.collect',{returning},null);
export const mineCoin = count => resultFrom('mine.tap',{count},'mine');
export const purchaseMineMachine = (id,mode) => resultFrom('mine.machine',{id,mode},'mine');
export const purchaseMineSkill = id => walletFrom('mine.skill',{id},'mine');
export const redeemCoinCode = code => resultFrom('mine.code',{code});
export const buyPack = (pack,quantity) => gameCommand('pack.buy',{packId:pack.id,quantity});
export const purchaseUpgrade = (key,expectedLevel,mode=1) => walletFrom('upgrade.buy',{key,expectedLevel,mode});
export const feedLevelCard = options => resultFrom('card.feed',options);
export const claimIndex = (tier,ids) => resultFrom('card.claim',{tier,ids});
export const claimAllIndex = () => resultFrom('card.claim',{all:true});
export const mergeDuplicates = (options={}) => resultFrom('card.merge',options);

export function grantCoinCode(wallet,code){
 if(code.trim().toLowerCase()!=='john')throw Error('Unknown code.');
 if(wallet.redeemedCodes?.john)throw Error('You’ve already redeemed john.');
 const amount=Math.min(4_999_999,Math.max(1_000,Math.floor(wallet.coins/10)),coinLimit-wallet.coins);
 if(!amount)throw Error('Your coin balance is full.');
 wallet.redeemedCodes??={};wallet.redeemedCodes.john=true;
 return changeCoins(wallet,amount);
}
export function comparePullRarity(a,b){
 return b.rarityIndex-a.rarityIndex||finishOrder[b.finish]-finishOrder[a.finish]||
  (a.percent||Infinity)-(b.percent||Infinity)||0;
}

// Keep the original draw index so sorting never moves a bonus or new badge onto another card.
export function orderedPull(run,packIndex=null,legacyExtremes){
 const pack=packs.find(p=>p.id===run.packId);
 const options={secrets:run.finishVersion>=2,version:run.packOddsVersion??1,playerLevel:run.playerLevelAtPurchase};
 const odds=pack?oddsFor(pack,run.luckAtPurchase,{...options,luckOverride:run.luckOverrideAtPurchase}):[];
 const rawOdds=pack&&!run.banner?oddsFor(pack,0,options):[];
 const finishOddsVersion=run.finishVersion??(Array.isArray(run.holos)?1:0),rankVersion=run.oddsVersion??1;
 const reference=extremeReferenceTickets(run.luckAtPurchase,options);
 const access=dropAccess(run.playerLevelAtPurchase,options.version);
 const rankLevel=options.version>=progressivePackOddsVersion?run.playerLevelAtPurchase:undefined;
 const extremes=!run.drawPercents&&rankLevel===undefined&&access.rankFloor?legacyExtremes?.filter(row=>dropEligible(row,access)):legacyExtremes;
 let start=0;
 const holos=new Set(run.holos||[]),antimatters=new Set(run.antimatters||[]),bonuses=new Set(),newIds=new Set(run.newIds||[]);
 for(const size of run.sizes||[]){start+=size;if(size>baseHandSize(run))bonuses.add(start-1)}
 let offset=0,count=run.rows.length;
 if(packIndex!==null){
  offset=openingHandOffset(run,packIndex);
  count=openingHandSize(run,packIndex);
 }
 const entries=[];
 run.rows.forEach((row,i)=>{
  const fresh=newIds.delete(row[0]);
  if(i<offset||i>=offset+count)return;
  const tier=cardCategories.indexOf(row[6]),holo=holos.has(i),finish=antimatters.has(i)?'antimatter':holo?'holo':'standard';
  const difficultyPercent=run.drawDifficultyPercents?.[i]??odds[tier]?.percent,usesRank=tier===11||(tier===10&&rankVersion>=2);
  const exact=usesRank?(run.drawPercents?.[i]??cardDrawPercent(row,extremes,difficultyPercent,{
   finish,finishOddsVersion,version:rankVersion,reference,playerLevel:rankLevel
  })):null;
  const drop=rarityOdds(row,difficultyPercent,finish,exact,finishOddsVersion);
  if(run.banner&&Number.isFinite(run.drawRarityPercents?.[i])){
   drop.rollPercent=run.drawRarityPercents[i]*(finish==='standard'?1:finishPercent(finish,finishOddsVersion)/100);
   if(!drop.rank)drop.percent=drop.rollPercent;
   drop.groupLabel=drop.rarityLabel=cardRarity(row,row[10]||0).label;
  }
  if(run.banner&&Number.isFinite(run.drawBaseGroupPercents?.[i])){
   const finishShare=finish==='standard'?1:finishPercent(finish,finishOddsVersion)/100;
   drop.basePercent=run.drawBaseGroupPercents[i]*finishShare;
   drop.rollPercent=run.drawGroupPercents[i]*finishShare;
   if(Number.isFinite(run.drawBaseCardPercents?.[i])){
    drop.baseCardPercent=run.drawBaseCardPercents[i]*finishShare;
    drop.adjustedCardPercent=run.drawPercents[i]*finishShare/(finishPercent(finish,finishOddsVersion)/100);
   }
   drop.groupLabel=rarityGroupLabel(cardRarity(row,row[10]||0).index,row[6]);
   if(!drop.rank)drop.percent=drop.rollPercent;
  }else if(!run.banner&&difficultyPercent>0&&rawOdds[tier]&&(!drop.rank||options.version>=4)){
   const shares=tier===10&&rankVersion>=2?(run.extremeShares??(extremes&&extremeGroupShares(extremeTable(extremes,rankVersion,rankLevel),reference))):null;
   coinGroupOdds(drop,row,rawOdds[tier].percent,shares,finishOddsVersion);
  }else if(drop.rank&&drop.rollPercent==null&&difficultyPercent>0){
   // Old receipts without a band table still preserve their difficulty draw.
   drop.rollPercent=difficultyPercent*(finish==='standard'?1:finishPercent(finish,finishOddsVersion)/100);
   drop.groupLabel=row[6];
  }
  entries.push({row,tier,rarityIndex:cardRarity(row,row[10]||0).index,drawIndex:i,bonus:bonuses.has(i),holo,fresh,...drop,serial:run.serials?.[i]});
 });
 return entries.sort((a,b)=>{
  const priority=comparePullRarity(a,b);
  if(priority)return priority;
  if(a.tier!==b.tier)return b.tier-a.tier;
  if(a.tier>=10)return (a.row[10]||Infinity)-(b.row[10]||Infinity);
  return (b.row[7]-a.row[7])||((b.row[11]??-1)-(a.row[11]??-1))||((a.row[12]||Infinity)-(b.row[12]||Infinity));
 });
}

export function mergeBlocked(card,w,now=Date.now()){
 if(card.row[6]===impossibleCategory||availableCount(card)<2)return true;
 if((w.injuries?.[card.id]||0)>now)return true;
 return w.battle?.status==='active'&&w.battle.allies.some(u=>u.id===card.id);
}
export const strongestMergeFirst=(a,b)=>compareMergeStrength(a.row,b.row,cardCategories);

function fusePair(w,source,dest,promotionSteps,now,mintSerial){
 const spendable=availableStock(source);
 const first=finishAt(spendable,0),finish=finishAt(spendable,1);
 const consumingAll=source.copies===2;
 const legacyTraining=consumingAll?w.training?.[source.id]:null;
 if(first===finish)takeCopies(source,w,finish,2,{keepLegacyTraining:true});
 else{
  takeCopies(source,w,first,1,{keepLegacyTraining:true});
  takeCopies(source,w,finish,1,{keepLegacyTraining:true});
 }
 anchorCopy(dest,w);
 source.everHolo=!!(source.everHolo||source.holoCopies||first==='holo'||finish==='holo');
 source.everAntimatter=!!(source.everAntimatter||source.antimatterCopies||finish==='antimatter');
 dest.copies++;
 dest.holoCopies=(dest.holoCopies||0)+Number(finish==='holo');
 dest.antimatterCopies=(dest.antimatterCopies||0)+Number(finish==='antimatter');
 dest.everHolo=!!(dest.everHolo||dest.holoCopies);dest.everAntimatter=!!(dest.everAntimatter||dest.antimatterCopies);dest.last=now;
 if(!source.copies&&w.squad?.includes(source.id)){
  w.squad=w.squad.includes(dest.id)?w.squad.filter(id=>id!==source.id):w.squad.map(id=>id===source.id?dest.id:id);
 }
 if(!source.copies&&w.drills){
  for(const [token,drill] of Object.entries(w.drills))if(drill.id===source.id)delete w.drills[token];
 }
 if(!source.copies&&legacyTraining){
  const progress=w.training[dest.id]||{};
  for(const k of ['spike','saw','endurance','xp'])progress[k]=Math.max(progress[k]||0,legacyTraining[k]||0);
  w.training[dest.id]=progress;delete w.training[source.id];w.trainingRevision=(w.trainingRevision||0)+1;
 }
 return {from:source.row[1],source:source.row,row:dest.row,inputs:[first,finish],finish,holo:finish==='holo',
  promoted:promotionSteps>0,promotionSteps,serial:mintSerial?.(dest,finish)};
}

export function fuseCollection(w,records,plan,{id,expectedCopies,pairs,expectedRevision,expectedReady,expectedSources}={},random=randomBelow,now=Date.now(),mintSerial){
 const collection=new Map(records.map(c=>[c.id,c])),changed=new Map(),outcomes=new Map();
 const groups=new Map(),selected=id==null?null:collection.get(id);
 if(expectedRevision!==undefined&&expectedRevision!==(w.cardsRevision||0))throw Error('Your cards changed. Review the merge again.');
 if(id!=null&&(!selected||selected.copies!==expectedCopies||!Number.isInteger(pairs)||pairs<1||pairs*2>availableCount(selected))){
  throw Error('Your duplicates changed. Choose the pair count again. Favorites stay locked.');
 }
 const ready=c=>c.copies>=2&&!mergeBlocked(c,w,now)&&plan(c.row).near.length;
 if(selected&&!ready(selected))throw Error('This pair cannot merge while it is recovering, in battle, or at the top of its group.');
 const queue=selected?[selected]:records.filter(ready).sort((a,b)=>strongestMergeFirst(b,a));
 if(!selected&&expectedReady!==undefined&&expectedReady!==queue.reduce((n,c)=>n+Math.floor(availableCount(c)/2),0)){
  throw Error('Your ready pairs changed. Review the merge again.');
 }
 const queued=new Set(queue.map(c=>c.id));
 if(!selected&&expectedSources!==undefined&&(!Array.isArray(expectedSources)||new Set(expectedSources).size!==queued.size||
    expectedSources.some(sourceId=>!queued.has(sourceId))))throw Error('Your ready cards changed. Review the merge again.');
 function enqueue(card){
  if(queued.has(card.id)||!ready(card))return;
  let lo=0,hi=queue.length;
  while(lo<hi){
   const mid=(lo+hi)>>>1;
   if(strongestMergeFirst(card,queue[mid])<0)lo=mid+1;
   else hi=mid;
  }
  queue.splice(lo,0,card);queued.add(card.id);
 }
 let count=0,earnedTenths=0,promotions=0,doublePromotions=0,best=null,preview;
 while(queue.length&&(!selected||count<pairs)){
  const source=queue.pop();queued.delete(source.id);
  const tier=difficulties.indexOf(source.row[6]),routes=plan(source.row);
  const multiplier=w.clanBonus?.merge?10:1;
  const {one,two}=mergeOdds(routes,w.clanBonus?.merge);
  const roll=one||two?random(mergeRollTickets*multiplier)/multiplier:mergeRollTickets;
  const promotionSteps=roll<two?2:roll<two+one?1:0;
  const choices=promotionSteps===2?routes.twoAhead:promotionSteps===1?routes.next:routes.near;
  const row=choices[random(choices.length)],dest=collection.get(row[0])||{id:row[0],row,copies:0,holoCopies:0};
  collection.set(dest.id,dest);
  const sourceRow=tier===10&&routes.position&&source.row[10]!==routes.position?source.row.with(10,routes.position):source.row;
  const input={row:sourceRow,copies:source.copies,holoCopies:source.holoCopies,antimatterCopies:source.antimatterCopies};
  const result=fusePair(w,source,dest,promotionSteps,now,mintSerial);
  changed.set(source.id,source);changed.set(dest.id,dest);
  const gemTenthsForPair=mergeRewardTenths(tier,routes.position||source.row[10]);
  result.source=sourceRow;
  result.row=row;
  const groupKey=[source.id,row[0],...result.inputs,promotionSteps].join(':');
  let group=groups.get(groupKey);
  if(!group){
   group={source:result.source,row,inputs:result.inputs,finish:result.finish,promotionSteps,count:0,gemTenths:0};
   groups.set(groupKey,group);
  }
  group.count++;group.gemTenths+=gemTenthsForPair;
  count++;earnedTenths+=gemTenthsForPair;
  promotions+=Number(result.promoted);doublePromotions+=Number(promotionSteps===2);
  const key=row[0]+':'+result.finish,receipt=outcomes.get(key);
  if(receipt)receipt.count++;
  else outcomes.set(key,{row,finish:result.finish,holo:result.holo,count:1});
  const strength=best?compareMergeStrength(result.row,best.row,cardCategories):-1;
  if(strength<0||(strength===0&&finishOrder[result.finish]>finishOrder[best.finish])){
   best=result;preview=input;
  }
  enqueue(source);
  if(!selected)enqueue(dest);
 }
 if(!count)throw Error('There are no eligible duplicate pairs.');
 const produced=[...outcomes.values()];
 const foilCount=produced.reduce((sum,item)=>sum+(item.finish!=='standard'?item.count:0),0);
 const highlights=produced.sort((a,b)=>strongestMergeFirst(a,b)||finishOrder[b.finish]-finishOrder[a.finish]).slice(0,12);
 earnedTenths=earnGems(w,earnedTenths);
 w.lastMerge={...best,gems:earnedTenths/10,count,promotions,doublePromotions,foilCount,highlights};
 return {changed,preview,groups:[...groups.values()]};
}
