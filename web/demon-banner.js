import {luckForRoll} from './luck-setting.js';
import {cardRarities,cardRarity} from './card-rarity.js';
import {finishLabels,finishPercent,finishVersion,rollFinish} from './card-finishes.js';
import {bonusChance,cardCategories,packOddsVersion,packRerollChance,randomBelow} from './pack-engine.js';
import {bannerLuckWeight,effectiveLuckLevel,effectiveLuckPercent} from './luck-setting.js';
import {rankOddsVersion} from './card-economy.js';
import {defaultOpeningXp,playerProgress} from './player-progression.js';
import {featureLevel} from './level-access.js';
import {vaultTickets,impossibleCategory} from './impossible-cards.js';
import {difficulties,difficultyDropScale,dropAccess,dropAccessSummary,dropEligible,dropUnlocks,proportionalWeights,rarityDropScale} from './drop-access.js';


export const demonBanners={
 standard:{id:'standard',name:'Standard',level:0,cost:1,packId:'legendary',xp:defaultOpeningXp,pityStep:0},
 special:{id:'special',name:'Special',level:featureLevel('demonSpecial'),cost:2,packId:'mythic',xp:defaultOpeningXp,pityStep:1},
 pro:{id:'pro',name:'Pro',level:featureLevel('demonPro'),cost:5,packId:'godly',xp:defaultOpeningXp,pityStep:4}
};
export const demonPity={legendary:50,mythic:200};
export const bannerPrice=(id,count)=>demonBanners[id]?.cost*count;
const legendaryIndex=4,impossibleIndex=12;
// Keep the existing integer precision for the regular pools and for featured draws.
const tickets=72_000_000;
const sharedWeights=[
 {Auto:194_000,Easy:176_000,Normal:158_000},{Hard:150_000,Harder:135_000},
 {Insane:86_000,'Easy Demon':40_000},{'Medium Demon':26_000,'Hard Demon':16_810},
 {'Insane Demon':15_625,'Extreme Demon':3_333}
];
const baseWeights=[...sharedWeights.map(group=>Object.values(group).reduce((a,b)=>a+b,0)),2_150,700,300,100,55,22,8];
const regularWeight=baseWeights.slice(0,legendaryIndex).reduce((sum,weight)=>sum+weight,0);
function bannerDifficultyWeight(index,category,level){
 const weight=sharedWeights[index]?.[category];
 if(weight===undefined)return 1;
 return level===undefined?weight:Math.round(weight*difficultyDropScale(difficulties.indexOf(category),level));
}
export const featuredOddsMultiplier=20;
export const bannerSlideDifficulties=Object.freeze(difficulties.slice(1));
export const keyBannerLevelCap=100;
export const proOddsMultiplier=10;
export const bannerLevelMultiplier=level=>1+Math.max(0,Math.min(keyBannerLevelCap,level))*.006;

export function bannerGuarantees(id){
 const banner=demonBanners[id];
 // Keep the two stored counters so existing savings carry over to the higher floors.
 return Object.entries(demonPity).map(([counter,limit],step)=>{
  const rarity=cardRarities[legendaryIndex+banner.pityStep+step];
  const unlock=dropUnlocks.find(access=>access.rarity>=rarity.index).level;
  return {counter,limit,rarity,unlock};
 });
}

export function bannerOdds(id,level=0,{luck=0,base=false,allRarities=false,groups,luckOverride}={}){
 if(!Object.hasOwn(demonBanners,id))throw Error('Choose a Demon banner.');
 const luckPercent=base?0:Number.isFinite(luckOverride)?luckOverride:packRerollChance(luck)*100;
 const multiplier=base?1:Math.min(8_000_000,bannerLevelMultiplier(level)*bannerLuckWeight(luckPercent));
 const access=dropAccess(level),maximum=allRarities?impossibleIndex:access.rarity;
 const unit=tickets/1_000_000;
 const weights=baseWeights.map((weight,i)=>{
  if(i>maximum||groups&&!groups[i].length)return 0;
  if(!allRarities){
   weight=sharedWeights[i]?Object.keys(sharedWeights[i]).reduce((sum,category)=>
    sum+bannerDifficultyWeight(i,category,level),0):Math.round(weight*rarityDropScale(i,level));
  }
  return unit*(i<legendaryIndex||!weight?weight:Math.max(1,Math.round(weight*multiplier))*(id==='pro'?proOddsMultiplier:1));
 });
 weights.push(maximum===impossibleIndex&&(!groups||groups[impossibleIndex].length)?vaultTickets(tickets,id,luckPercent):0);
 let premium=weights.slice(legendaryIndex).reduce((sum,weight)=>sum+weight,0);
 const ceiling=Math.floor(tickets*.99),rebalance=premium>ceiling;
 if(id==='pro'||maximum<impossibleIndex||rebalance||groups?.some(group=>!group.length)){
  // Huge overrides keep an ordinary draw pool and preserve the separate Vault cap.
  if(rebalance){
   const scaled=proportionalWeights(weights.slice(legendaryIndex,impossibleIndex),ceiling-weights[impossibleIndex]);
   weights.splice(legendaryIndex,scaled.length,...scaled);
   premium=ceiling;
  }
  const regular=unit*regularWeight;
  const withheld=regular-weights.slice(0,legendaryIndex).reduce((sum,weight)=>sum+weight,0);
  // Give withheld Rare and Epic tickets to starter groups, never to other early unlocks.
  weights[1]+=withheld*weights[1]/(weights[0]+weights[1]||1);
  for(let i=1;i<legendaryIndex;i++)weights[i]=Math.floor(weights[i]*(tickets-premium)/regular);
 }
 weights[0]=tickets-weights.slice(1).reduce((sum,weight)=>sum+weight,0);
 return cardRarities.map((rarity,i)=>({...rarity,weight:weights[i],percent:weights[i]*100/tickets}));
}

export function bannerPity(wallet,id){
 const pity=wallet?.demonBanner?.pity?.[id];
 return {legendary:pity?.legendary||0,mythic:pity?.mythic||0};
}

export const bannerDrawLimit=200;
const specialBalance=(wallet,id)=>id==='special'?(wallet?.specialKeys||0):0;
export function bannerPayment(wallet,id,count){
 const specialKeyCost=Math.min(count,specialBalance(wallet,id));
 return {specialKeyCost,keyCost:bannerPrice(id,count-specialKeyCost)};
}
export function maxBannerDraws(wallet,id){
 if(!Object.hasOwn(demonBanners,id))return 0;
 const cap=playerProgress(wallet.playerXp).level>=featureLevel('bulk')?bannerDrawLimit:10;
 return Math.max(0,Math.min(cap,specialBalance(wallet,id)+Math.floor((wallet.demonKeys||0)/demonBanners[id].cost)));
}

const catalogueCache=new WeakMap();
// Choose a difficulty by its authored chance before choosing a level within it.
// Adding more levels to the Card Index must not make that difficulty easier to roll.
function difficultyPools(groups,level){
 return groups.map((group,index)=>{
  const pools=new Map();
  for(const row of group){
   const category=row[6];
   if(!pools.has(category))pools.set(category,{category,weight:bannerDifficultyWeight(index,category,level),rows:[]});
   pools.get(category).rows.push(row);
  }
  const parts=[...pools.values()],total=parts.reduce((sum,part)=>sum+part.weight,0);
  return {pools,parts,total};
 });
}
const featuredPageSize=24;
const levelNameOrder=new Intl.Collator('en',{sensitivity:'base',numeric:true});
export function demonCatalogue(getPool){
 let load=catalogueCache.get(getPool);
 if(!load){
  load=Promise.all(cardCategories.map(getPool)).then(pools=>{
   const levels=new Map(),names=[];
   const groups=cardRarities.map(()=>[]);
   for(const row of pools.flat()){
    if(levels.has(row[0]))continue;
    levels.set(row[0],row);names.push({row,name:row[1].toLowerCase()});
    groups[cardRarity(row,row[10]||0).index].push(row);
   }
   if(groups.some(group=>!group.length))throw Error('The Demon banner catalog is incomplete.');
   const byName=[...names].sort((a,b)=>levelNameOrder.compare(a.name,b.name)||a.row[0]-b.row[0]);
   const featured=byName.filter(({row})=>row[6]!==impossibleCategory);
   return {groups,buckets:difficultyPools(groups),levels,names,byName,featured,filtered:new Map()};
  }).catch(error=>{catalogueCache.delete(getPool);throw error;});
  catalogueCache.set(getPool,load);
 }
 return load;
}

export async function demonTargetSearch(getPool,query,{category,impossible=false,playerLevel}={}){
 const {levels,names,groups}=await demonCatalogue(getPool);
 const term=query.trim().toLowerCase().slice(0,80),exact=/^\d+$/.test(term);
 const access=playerLevel===undefined?null:dropAccess(playerLevel);
 const qualifies=row=>row&&(impossible?row[6]==='Impossible':row[6]!=='Impossible')&&(!category||row[6]===category)&&(!access||dropEligible(row,access));
 if(exact){
  const row=levels.get(Number(term));
  return qualifies(row)?[row]:[];
 }
 if(impossible)return groups[impossibleIndex].filter(row=>qualifies(row)&&row[1].toLowerCase().includes(term));
 if(term.length<2)return [];
 const starts=[],other=[];
 for(const {row,name} of names){
  if(!qualifies(row)||!name.includes(term))continue;
  if(name.startsWith(term)){
   starts.push(row);
   if(starts.length===18)break;
  }else if(other.length<18)other.push(row);
 }
 return starts.concat(other).slice(0,18);
}

export async function browseDemonTargets(getPool,{query='',category,page=1,playerLevel,includeImpossible=false}={}){
 const {featured,byName,levels}=await demonCatalogue(getPool);
 const term=query.trim().slice(0,80).toLowerCase();
 const access=playerLevel===undefined?null:dropAccess(playerLevel);
 const options=includeImpossible?byName:featured;
 const exact=includeImpossible&&/^\d+$/.test(term)&&levels.get(Number(term));
 const matches=options.filter(({name,row})=>(!category||row[6]===category)&&
  (exact?row===exact:name.includes(term))&&(!access||dropEligible(row,access)));
 const total=matches.length,pages=Math.max(1,Math.ceil(total/featuredPageSize));
 const current=Math.min(pages,Number.isSafeInteger(page)?Math.max(1,page):1);
 const start=(current-1)*featuredPageSize;
 return {rows:matches.slice(start,start+featuredPageSize).map(({row})=>row),page:current,pages,total,start};
}

export async function prepareDemonPull({banner,targetId},getPool){
 if(typeof banner!=='string'||!Object.hasOwn(demonBanners,banner))throw Error('Choose a Demon banner.');
 const catalogue=await demonCatalogue(getPool),{levels}=catalogue;
 let target;
 if(targetId!==undefined){
  target=Number.isSafeInteger(targetId)&&levels.get(targetId);
  if(banner!=='special'||!target||cardRarity(target,target[10]||0).index===impossibleIndex)throw Error('Choose a valid Special focus card.');
 }
 return {catalogue,target};
}

export async function prepareDemonTest(args,getPool){
 const {category,levelId,finish}=args;
 if(category!==undefined&&!cardCategories.includes(category))throw Error('Choose a card difficulty.');
 if(finish!==undefined&&(typeof finish!=='string'||!Object.hasOwn(finishLabels,finish)))throw Error('Choose Standard, Holo, or Antimatter.');
 const prepared=await prepareDemonPull(args,getPool),{levels}=prepared.catalogue;
 const card=levelId===undefined?null:levels.get(levelId);
 if(levelId!==undefined&&(!card||category&&card[6]!==category))throw Error('Choose a level in that difficulty.');
 const candidates=!card&&category?[...levels.values()].filter(row=>row[6]===category):null;
 if(candidates&&!candidates.length)throw Error('No cards in that difficulty.');
 return {...prepared,selection:{card,candidates,finish}};
}

function availableBannerGroups(catalogue,level){
 const access=dropAccess(level);
 if(access.fullList)return catalogue;
 const cache=catalogue.filtered??=new Map();
 if(!cache.has(level)){
  const groups=catalogue.groups.map(group=>group.filter(row=>dropEligible(row,access)));
  cache.set(level,{groups,buckets:difficultyPools(groups,level)});
 }
 return cache.get(level);
}

export async function bannerShowcaseLevels(getPool,hasArt,wallet){
 const level=playerProgress(wallet?.playerXp).level;
 const available=availableBannerGroups(await demonCatalogue(getPool),level),{groups}=available;
 const luck=effectiveLuckLevel(wallet),options={groups,luck,luckOverride:luckForRoll(wallet)};
 const standard=bannerDistribution(bannerOdds('standard',level,options),available);
 const pro=bannerDistribution(bannerOdds('pro',level,options),available);
 const slides=new Map(bannerSlideDifficulties.map(difficulty=>[difficulty,[]]));
 for(const [index,group] of groups.entries()){
  if(!standard.weights[index])continue;
  for(const row of group){
   if(!slides.has(row[6])||!hasArt(row[0]))continue;
   slides.get(row[6]).push({id:row[0],name:row[1],standardWeight:standard.chance(index,row)*tickets/100,proWeight:pro.chance(index,row)*tickets/100});
  }
 }
 return [...slides.values()];
}

// A row in the odds sheet is one rarity and one difficulty (or AREDL band).
// Quoting and drawing use this same ticket table, including a Special focus or a pity floor.
function bannerDistribution(odds,{buckets},target=null,floor=0){
 const focus=target?cardRarity(target,target[10]||0).index:-1;
 const focused=target?buckets[focus].pools.get(target[6]):null;
 const focusSize=focused?.rows.length||0,focusIndex=focused?focused.rows.indexOf(target):-1;
 const scale=focusSize>0&&focusSize<featuredOddsMultiplier?focusSize:1;
 const extra=focusSize>0&&focusSize<featuredOddsMultiplier?(featuredOddsMultiplier-1)*odds[focus].weight:0;
 const donor=extra?odds.findIndex(tier=>tier.index>=floor&&tier.index<focus&&tier.weight*scale>=extra):-1;
 const boosted=donor>=0;
 let weights=odds.map(({index,weight})=>index<floor?0:weight*scale+
  (boosted&&index===focus?extra:0)-(index===donor?extra:0));
 if(floor&&weights[impossibleIndex]){
  const fixed=weights[impossibleIndex];
  weights=[...proportionalWeights(weights.slice(0,impossibleIndex),tickets*scale-fixed),fixed];
 }
 const total=weights.reduce((sum,weight)=>sum+weight,0);
 const focusPool=focusSize+(boosted?featuredOddsMultiplier-1:0),focusTickets=Math.min(featuredOddsMultiplier,focusPool);
 const targetShare=focusPool?focusTickets/focusPool:0;
 const groupPercents=weights.map((weight,i)=>{
  const shares={};
  if(!weight||!total)return shares;
  const bucket=buckets[i];
  for(const part of bucket.parts)shares[part.category]=(100*weight/total)*(part.weight/bucket.total);
  return shares;
 });
 function chance(i,row){
  const part=buckets[i].pools.get(row[6]);
  const share=part!==focused?1/part.rows.length:row===target?targetShare:(1-targetShare)/Math.max(1,focusSize-1);
  return (groupPercents[i][row[6]]||0)*share;
 }
 function pickRow(i,random){
  const bucket=buckets[i];
  let part=bucket.parts[0];
  if(bucket.parts.length>1){
   let ticket=random(bucket.total);
   for(const candidate of bucket.parts){
    part=candidate;
    if(ticket<part.weight)break;
    ticket-=part.weight;
   }
  }
  if(part!==focused)return part.rows[random(part.rows.length)];
  if(random(focusPool)<focusTickets)return target;
  const at=random(focusSize-1);
  return part.rows[at+Number(at>=focusIndex)];
 }
 const difficultyPercents={};
 for(const part of groupPercents)for(const [category,percent] of Object.entries(part)){
  difficultyPercents[category]=(difficultyPercents[category]||0)+percent;
 }
 return {weights,total,groupPercents,difficultyPercents,chance,pickRow};
}

export async function bannerOddsBreakdown(getPool,wallet,id,targetId,{details=false}={}){
 const {catalogue,target}=await prepareDemonPull({banner:id,targetId},getPool);
 const level=playerProgress(wallet.playerXp).level,access=dropAccess(level);
 const available=availableBannerGroups(catalogue,level),{groups}=available;
 const luck=effectiveLuckLevel(wallet),focus=target&&dropEligible(target,access)?target:null;
 const raw=bannerDistribution(bannerOdds(id,level,{base:true,groups}),available);
 const adjusted=bannerDistribution(bannerOdds(id,level,{luck,groups,luckOverride:luckForRoll(wallet)}),available,focus);
 const rows=raw.groupPercents.flatMap((categories,index)=>cardCategories.filter(category=>Object.hasOwn(categories,category)).map(category=>({
  index,category,base:categories[category],adjusted:adjusted.groupPercents[index][category]||0
 })));
 if(!details)return rows;
 const pity=bannerPity(wallet,id),index=focus?cardRarity(focus,focus[10]||0).index:null;
 return {rows,level,luckPercent:effectiveLuckPercent(wallet),luckOverride:luckForRoll(wallet)??null,
  levelMultiplier:bannerLevelMultiplier(level),
  featured:focus?{name:focus[1]?.trim()||'Level #'+focus[0],base:raw.chance(index,focus),adjusted:adjusted.chance(index,focus)}:null,
  guarantees:bannerGuarantees(id).map(({counter,rarity,limit,unlock})=>({
   index:rarity.index,limit,unlock,remaining:level<unlock?null:Math.max(1,limit-pity[counter])
  }))};
}

export async function standardCardBaseOdds(getPool,id){
 const catalogue=await demonCatalogue(getPool),row=catalogue.levels.get(id);
 if(!row)return null;
 const odds=bannerOdds('standard',0,{base:true,allRarities:true,groups:catalogue.groups});
 // The showcase uses the Standard rate sheet, before selecting a particular level.
 return bannerDistribution(odds,catalogue).groupPercents[cardRarity(row,row[10]||0).index][row[6]];
}

// A single Insane in the first chest, even when the ten draws are split
// across visits. Keep the starter distribution out of all regular banners.
function starterCards(catalogue,first,random){
 const common=[],insane=[];
 for(const row of catalogue.levels.values()){
  if(row[6]==='Insane')insane.push(row);
  else if(['Auto','Easy','Normal'].includes(row[6]))common.push(row);
 }
 if(!common.length||!insane.length)throw Error('Starter cards are unavailable. Please retry.');
 const special=first?random(5):-1;
 const counts=new Map();
 for(const row of common)counts.set(row[6],(counts.get(row[6])||0)+1);
 return index=>{
  const rare=index===special,pool=rare?insane:common;
  const row=pool[random(pool.length)],percent=first&&index<5?(rare?20:80):100;
  return {row,chance:percent/pool.length,difficulty:rare?percent:percent*counts.get(row[6])/pool.length};
 };
}

export function rollDemonBanner(id,quantity,wallet,{catalogue,target,selection,starter=false},random=randomBelow){
 const banner=demonBanners[id],level=playerProgress(wallet.playerXp).level,access=dropAccess(level);
 if(target&&!dropEligible(target,access))throw Error('That featured level is locked. '+dropAccessSummary(level));
 if(selection?.card&&!dropEligible(selection.card,access))throw Error('This card is locked. '+dropAccessSummary(level));
 if(selection?.candidates){
  const candidates=selection.candidates.filter(row=>dropEligible(row,access));
  if(!candidates.length)throw Error('This difficulty is locked. '+dropAccessSummary(level));
  selection={...selection,candidates};
 }
 const available=availableBannerGroups(catalogue,level),{groups}=available;
 const luck=effectiveLuckLevel(wallet),pity=bannerPity(wallet,id);
 const odds=bannerOdds(id,level,{luck,groups,luckOverride:luckForRoll(wallet)});
 const rawTable=bannerDistribution(bannerOdds(id,level,{base:true,groups}),available);
 const base=bannerDistribution(odds,available,target);
 const tables=new Map([[0,base]]);
 const goals=bannerGuarantees(id).filter(goal=>{
  if(level<goal.unlock)return false;
  const table=bannerDistribution(odds,available,target,goal.rarity.index);
  if(!table.total)return false;
  tables.set(goal.rarity.index,table);
  return true;
 });
 const rows=[],sizes=[],holos=[],antimatters=[],drawPercents=[],drawDifficultyPercents=[],drawRarityPercents=[],drawBaseGroupPercents=[],drawGroupPercents=[],drawBaseCardPercents=[],guarantees=[];
 const pickStarter=starter&&starterCards(catalogue,wallet.tutorial.draws===0,random);
 const bonus=starter?0:Math.round(bonusChance(wallet.bonus)*100);
 for(let draw=0;draw<quantity;draw++){
  const size=bonus>0&&random(10000)<bonus?6:5;
  let topIndex=0;
  const due=goals.findLast(goal=>pity[goal.counter]+1>=goal.limit),floor=due?.rarity.index??0;
  if(due&&!starter)guarantees.push({draw,tier:due.rarity.id});
  sizes.push(size);
  for(let slot=0;slot<size;slot++){
   if(pickStarter){
    const {row,chance,difficulty}=pickStarter(rows.length);
    const rank=cardRarity(row,row[10]||0).index;
    topIndex=Math.max(topIndex,rank);
    rows.push(row);
    drawPercents.push(chance);
    drawBaseCardPercents.push(chance);
    drawDifficultyPercents.push(difficulty);
    drawRarityPercents.push(row[6]==='Insane'?20:draw===0&&wallet.tutorial.draws===0?80:100);
    drawGroupPercents.push(difficulty);drawBaseGroupPercents.push(difficulty);
    continue;
   }
   const first=slot===0,min=first?floor:0,table=tables.get(min),{weights,total}=table;
   let ticket=random(total),tier=odds[min];
   for(const candidate of odds.slice(min)){
    tier=candidate;
    const weight=weights[tier.index];
    if(ticket<weight)break;
    ticket-=weight;
   }
   const i=tier.index,row=table.pickRow(i,random);
   const rarityPercent=weights[i]*100/total;
   const chance=table.chance(i,row);
   topIndex=Math.max(topIndex,cardRarity(row,row[10]||0).index);
   const finish=rollFinish(random(10000));
   rows.push(row);
   if(finish==='holo')holos.push(rows.length-1);
   if(finish==='antimatter')antimatters.push(rows.length-1);
   drawPercents.push(chance*finishPercent(finish,finishVersion)/100);
   drawBaseCardPercents.push(rawTable.chance(i,row));
   drawDifficultyPercents.push(table.difficultyPercents[row[6]]);
   drawBaseGroupPercents.push(rawTable.groupPercents[i][row[6]]);
   drawGroupPercents.push(table.groupPercents[i][row[6]]);
   drawRarityPercents.push(rarityPercent);
  }
  for(const {counter,rarity} of goals)pity[counter]=topIndex>=rarity.index?0:pity[counter]+1;
 }
 if(selection?.card||selection?.candidates||selection?.finish){
  const {card,candidates,finish}=selection;
  const selected=card||(candidates&&candidates[random(candidates.length)]);
  const rolledFinish=holos[0]===0?'holo':antimatters[0]===0?'antimatter':'standard';
  const selectedFinish=finish||rolledFinish;
  let chance=drawPercents[0]*100/finishPercent(rolledFinish);
  if(selected){
   const rarity=cardRarity(selected,selected[10]||0).index,category=selected[6];
   drawRarityPercents[0]=base.weights[rarity]*100/base.total;
   drawDifficultyPercents[0]=base.difficultyPercents[category]||0;
   drawBaseGroupPercents[0]=rawTable.groupPercents[rarity][category];
   drawBaseCardPercents[0]=rawTable.chance(rarity,selected);
   drawGroupPercents[0]=base.groupPercents[rarity][category]||0;
   chance=base.chance(rarity,selected);
   rows[0]=selected;
   if(guarantees[0]?.draw===0)guarantees.shift();
  }
  if(holos[0]===0)holos.shift();
  if(antimatters[0]===0)antimatters.shift();
  if(selectedFinish==='holo')holos.unshift(0);
  if(selectedFinish==='antimatter')antimatters.unshift(0);
  drawPercents[0]=chance*finishPercent(selectedFinish)/100;
 }
 return {...(starter?{starter:true}:{}),packId:banner.packId,banner:id,quantity,rows,sizes,holos,antimatters,drawPercents,drawDifficultyPercents,drawRarityPercents,drawBaseGroupPercents,drawGroupPercents,drawBaseCardPercents,
  finishVersion,packOddsVersion,oddsVersion:rankOddsVersion,luckAtPurchase:luck,luckOverrideAtPurchase:luckForRoll(wallet),
  keyCost:bannerPrice(id,quantity),targetId:target?.[0],playerLevelAtPurchase:level,pity,guarantees};
}
