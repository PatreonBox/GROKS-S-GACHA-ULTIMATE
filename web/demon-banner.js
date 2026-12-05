import {cardRarities,cardRarity} from './card-rarity.js';
import {finishLabels,finishPercent,finishVersion,rollFinish} from './card-finishes.js';
import {bonusChance,cardCategories,packOddsVersion,randomBelow} from './pack-engine.js';
import {rankOddsVersion} from './card-economy.js';
import {defaultOpeningXp,playerProgress} from './player-progression.js';
import {featureLevel} from './level-access.js';
import {bannerImpossibleOneIn,impossibleCategory} from './impossible-cards.js';
import {difficulties,dropAccess,dropAccessSummary,dropEligible,dropUnlocks,proportionalWeights} from './drop-access.js';


export const demonBanners={
 standard:{id:'standard',name:'Standard',level:0,cost:1,packId:'legendary',xp:defaultOpeningXp,pityStep:0},
 special:{id:'special',name:'Special',level:featureLevel('demonSpecial'),cost:2,packId:'mythic',xp:defaultOpeningXp,pityStep:1},
 pro:{id:'pro',name:'Pro',level:featureLevel('demonPro'),cost:5,packId:'godly',xp:defaultOpeningXp,pityStep:2}
};
export const demonPity={legendary:50,mythic:200};
export const bannerPrice=(id,count)=>demonBanners[id]?.cost*count;
const legendaryIndex=4,impossibleIndex=12;
const tickets=bannerImpossibleOneIn;
// The ordinary rarity weights are authored per million. Impossible has its own fixed ticket.
const baseWeights=[528000,285000,126000,42810,15000,2000,700,300,100,55,22,8];
export const featuredOddsMultiplier=10;
export const bannerSlideDifficulties=Object.freeze(difficulties.slice(1));
export const keyBannerLevelCap=100;
export const proOddsMultiplier=20;
export const bannerLuckCap=500;
export const bannerLuckBonus=luck=>Math.max(0,Math.min(bannerLuckCap,luck))*.001;
export function bannerGuarantees(id){
 const banner=demonBanners[id];
 // Keep the two stored counters so existing savings carry over to the higher floors.
 return Object.entries(demonPity).map(([counter,limit],step)=>{
  const rarity=cardRarities[legendaryIndex+banner.pityStep+step];
  const unlock=dropUnlocks.find(access=>access.rarity>=rarity.index).level;
  return {counter,limit,rarity,unlock};
 });
}

export function bannerOdds(id,level=0,{luck=0,allRarities=false,groups}={}){
 if(!Object.hasOwn(demonBanners,id))throw Error('Choose a Demon banner.');
 const levelBonus=Math.max(0,Math.min(keyBannerLevelCap,level))*.006;
 const luckBonus=bannerLuckBonus(luck);
 const multiplier=(1+levelBonus)*(1+luckBonus);
 const maximum=allRarities?impossibleIndex:dropAccess(level).rarity;
 const unit=tickets/1_000_000;
 const weights=baseWeights.map((weight,i)=>i>maximum||groups&&!groups[i].length?0:
  unit*(i<legendaryIndex?weight:Math.round(weight*multiplier)*(id==='pro'?proOddsMultiplier:1)));
 weights.push(maximum===impossibleIndex&&(!groups||groups[impossibleIndex].length)?1:0);
 if(id==='pro'||maximum<impossibleIndex||groups?.some(group=>!group.length)){
  const regular=weights.slice(0,legendaryIndex).reduce((sum,weight)=>sum+weight,0);
  const premium=weights.slice(legendaryIndex).reduce((sum,weight)=>sum+weight,0);
  for(let i=1;i<legendaryIndex;i++)weights[i]=Math.floor(weights[i]*(tickets-premium)/regular);
 }
 weights[0]=tickets-weights.slice(1).reduce((sum,weight)=>sum+weight,0);
 return cardRarities.map((rarity,i)=>({...rarity,weight:weights[i],percent:weights[i]*100/tickets}));
}

export function bannerPity(wallet,id){
 const pity=wallet?.demonBanner?.pity?.[id];
 return {legendary:pity?.legendary||0,mythic:pity?.mythic||0};
}

export function maxBannerDraws(wallet,id){
 if(!Object.hasOwn(demonBanners,id))return 0;
 const cap=playerProgress(wallet.playerXp).level>=featureLevel('bulk')?50:49;
 return Math.max(0,Math.min(cap,Math.floor((wallet.demonKeys||0)/demonBanners[id].cost)));
}

const catalogueCache=new WeakMap();
const featuredPageSize=24;
const levelNameOrder=new Intl.Collator('en',{sensitivity:'base',numeric:true});
export function demonCatalogue(getPool){
 let load=catalogueCache.get(getPool);
 if(!load){
  load=Promise.all(cardCategories.map(getPool)).then(pools=>{
   const levels=new Map(),names=[];
   const groups=cardRarities.map(()=>[]),groupCounts=cardRarities.map(()=>({}));
   for(const row of pools.flat()){
    if(levels.has(row[0]))continue;
    levels.set(row[0],row);names.push({row,name:row[1].toLowerCase()});
    const index=cardRarity(row,row[10]||0).index,category=row[6];
    groups[index].push(row);groupCounts[index][category]=(groupCounts[index][category]||0)+1;
   }
   if(groups.some(group=>!group.length))throw Error('The Demon banner catalog is incomplete.');
   const byName=[...names].sort((a,b)=>levelNameOrder.compare(a.name,b.name)||a.row[0]-b.row[0]);
   const featured=byName.filter(({row})=>row[6]!==impossibleCategory);
   return {groups,groupCounts,levels,names,byName,featured,filtered:new Map()};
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

function availableBannerGroups(catalogue,access){
 if(access.fullList)return catalogue;
 const cache=catalogue.filtered??=new Map();
 if(!cache.has(access.level)){
  const groups=catalogue.groups.map(group=>group.filter(row=>dropEligible(row,access)));
  const groupCounts=groups.map(group=>{
   const counts={};
   for(const row of group)counts[row[6]]=(counts[row[6]]||0)+1;
   return counts;
  });
  cache.set(access.level,{groups,groupCounts});
 }
 return cache.get(access.level);
}

export async function bannerShowcaseLevels(getPool,hasArt,wallet){
 const level=playerProgress(wallet?.playerXp).level;
 const {groups}=availableBannerGroups(await demonCatalogue(getPool),dropAccess(level));
 const luck=wallet?.luck||0,options={groups,luck};
 const standard=bannerOdds('standard',level,options),pro=bannerOdds('pro',level,options);
 const slides=new Map(bannerSlideDifficulties.map(difficulty=>[difficulty,[]]));
 for(const [index,group] of groups.entries()){
  if(!standard[index].weight)continue;
  const standardWeight=standard[index].weight/group.length,proWeight=pro[index].weight/group.length;
  for(const row of group){
   if(!slides.has(row[6])||!hasArt(row[0]))continue;
   slides.get(row[6]).push({id:row[0],name:row[1],standardWeight,proWeight});
  }
 }
 return [...slides.values()];
}

export function rollDemonBanner(id,quantity,wallet,{catalogue,target,selection},random=randomBelow){
 const banner=demonBanners[id],level=playerProgress(wallet.playerXp).level,access=dropAccess(level);
 if(target&&!dropEligible(target,access))throw Error('That featured level is locked. '+dropAccessSummary(level));
 if(selection?.card&&!dropEligible(selection.card,access))throw Error('This card is locked. '+dropAccessSummary(level));
 if(selection?.candidates){
  const candidates=selection.candidates.filter(row=>dropEligible(row,access));
  if(!candidates.length)throw Error('This difficulty is locked. '+dropAccessSummary(level));
  selection={...selection,candidates};
 }
 const {groups,groupCounts}=availableBannerGroups(catalogue,access),luck=wallet.luck||0;
 const odds=bannerOdds(id,level,{luck,groups}),pity=bannerPity(wallet,id),focus=target&&cardRarity(target,target[10]||0).index;
 const focusIndex=target?groups[focus].indexOf(target):-1;
 const focusSize=target?groups[focus].length:0;
 // Tiny rarity pools need additional rarity tickets to give the selected card the full boost.
 const smallPool=focusSize>0&&focusSize<featuredOddsMultiplier;
 const scale=smallPool?focusSize:1;
 const extra=smallPool?(featuredOddsMultiplier-1)*odds[focus].weight:0;
 function rollTable(floor){
  const donor=extra?odds.findIndex(tier=>tier.index>=floor&&tier.index<focus&&tier.weight*scale>=extra):-1;
  const boosted=donor>=0;
  let weights=odds.map(tier=>tier.index<floor?0:tier.weight*scale+
   (boosted&&tier.index===focus?extra:0)-(tier.index===donor?extra:0));
  if(floor&&weights[impossibleIndex]){
   // Pity redistributes the ordinary tickets. A guaranteed slot still has one Impossible ticket in 8M.
   const fixed=weights[impossibleIndex];
   weights=[...proportionalWeights(weights.slice(0,impossibleIndex),tickets*scale-fixed),fixed];
  }
  const total=weights.reduce((sum,weight)=>sum+weight,0);
  const focusPool=focusSize+(boosted?featuredOddsMultiplier-1:0),focusTickets=Math.min(featuredOddsMultiplier,focusPool);
  return {weights,total,focusPool,focusTickets};
 }
 const base=rollTable(0);
 const tables=new Map([[0,base]]);
 const goals=bannerGuarantees(id).filter(goal=>{
  if(level<goal.unlock)return false;
  const table=rollTable(goal.rarity.index);
  if(!table.total)return false;
  tables.set(goal.rarity.index,table);
  return true;
 });
 const targetShare=table=>table.focusPool?table.focusTickets/table.focusPool:0;
 const otherShare=(table,i)=>i===focus?(1-targetShare(table))/Math.max(1,groups[i].length-1):1/groups[i].length;
 const declaredWeights=Object.fromEntries(cardCategories.map(category=>[category,0]));
 for(const tier of odds){
  if(!tier.weight)continue;
  const focused=tier.index===focus;
  for(const [category,count] of Object.entries(groupCounts[tier.index])){
   const includesTarget=focused&&category===target[6];
   declaredWeights[category]+=100*base.weights[tier.index]/base.total*
    ((count-Number(includesTarget))*otherShare(base,tier.index)+(includesTarget?targetShare(base):0));
  }
 }

 const rows=[],sizes=[],holos=[],antimatters=[],drawPercents=[],drawDifficultyPercents=[],drawRarityPercents=[],guarantees=[];
 const bonus=Math.round(bonusChance(wallet.bonus)*100);
 for(let draw=0;draw<quantity;draw++){
  const size=bonus>0&&random(10000)<bonus?6:5;
  let topIndex=0;
  const due=goals.findLast(goal=>pity[goal.counter]+1>=goal.limit),floor=due?.rarity.index??0;
  if(due)guarantees.push({draw,tier:due.rarity.id});
  sizes.push(size);
  for(let slot=0;slot<size;slot++){
   const first=slot===0,min=first?floor:0,table=tables.get(min),{weights,total}=table;
   let ticket=random(total),tier=odds[min];
   for(const candidate of odds.slice(min)){
    tier=candidate;
    const weight=weights[tier.index];
    if(ticket<weight)break;
    ticket-=weight;
   }
   const i=tier.index,group=groups[i],focused=i===focus;
   let row;
   if(focused&&random(table.focusPool)<table.focusTickets)row=target;
   else{
    const index=random(group.length-Number(focused));
    row=group[index+Number(focused&&index>=focusIndex)];
   }
   const rarityPercent=weights[i]*100/total;
   const chance=(row===target?targetShare(table):otherShare(table,i))*rarityPercent;
   topIndex=Math.max(topIndex,cardRarity(row,row[10]||0).index);
   const finish=rollFinish(random(10000));
   rows.push(row);
   if(finish==='holo')holos.push(rows.length-1);
   if(finish==='antimatter')antimatters.push(rows.length-1);
   drawPercents.push(chance*finishPercent(finish,finishVersion)/100);
   drawDifficultyPercents.push(declaredWeights[row[6]]);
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
   if(base.weights[rarity]&&groups[rarity].includes(selected)){
    drawRarityPercents[0]=base.weights[rarity]*100/base.total;
    drawDifficultyPercents[0]=declaredWeights[category];
    chance=drawRarityPercents[0]*(selected===target?targetShare(base):otherShare(base,rarity));
   }else{
    // A forced test card can fall outside the featured weighting table.
    const full=bannerOdds(id,level,{luck,allRarities:true,groups:catalogue.groups});
    drawRarityPercents[0]=full[rarity].percent;
    drawDifficultyPercents[0]=full.reduce((sum,entry,i)=>sum+entry.percent*(catalogue.groupCounts[i][category]||0)/catalogue.groups[i].length,0);
    chance=drawRarityPercents[0]/catalogue.groups[rarity].length;
   }
   rows[0]=selected;
   if(guarantees[0]?.draw===0)guarantees.shift();
  }
  if(holos[0]===0)holos.shift();
  if(antimatters[0]===0)antimatters.shift();
  if(selectedFinish==='holo')holos.unshift(0);
  if(selectedFinish==='antimatter')antimatters.unshift(0);
  drawPercents[0]=chance*finishPercent(selectedFinish)/100;
 }
 return {packId:banner.packId,banner:id,quantity,rows,sizes,holos,antimatters,drawPercents,drawDifficultyPercents,drawRarityPercents,
  finishVersion,packOddsVersion,oddsVersion:rankOddsVersion,luckAtPurchase:wallet.luck,
  keyCost:bannerPrice(id,quantity),targetId:target?.[0],playerLevelAtPurchase:level,pity,guarantees};
}
