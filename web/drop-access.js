import {impossibleCategory} from './impossible-cards.js';

export const difficulties=Object.freeze(['Auto','Easy','Normal','Hard','Harder','Insane','Easy Demon','Medium Demon','Hard Demon','Insane Demon','Extreme Demon']);
const tierIndex=new Map(difficulties.map((category,index)=>[category,index]));
// Keep the original availability when reconstructing saved coin-pack odds.
const previousSteps=Object.freeze([
 {level:0,tier:4,rarity:1,name:'Harder'},
 {level:3,tier:6,rarity:2,name:'Easy Demon'},
 {level:6,tier:7,rarity:3,name:'Medium Demon'},
 {level:8,tier:8,rarity:3,name:'Hard Demon'},
 {level:10,tier:9,rarity:4,name:'Insane Demon'},
 {level:13,tier:10,rarity:7,name:'Extreme Demon',rankFloor:151},
 {level:15,tier:11,rarity:12,name:'Extreme Demon',fullList:true}
].map(Object.freeze));

const version7Steps=Object.freeze([
 {level:0,tier:4,rarity:1,name:'Harder',label:'Common and Uncommon'},
 {level:3,tier:9,rarity:4,name:'Insane Demon',label:'Legendary'},
 {level:5,tier:10,rarity:5,name:'Extreme Demon',rankFloor:800,label:'Mythic'},
 {level:7,tier:10,rarity:6,name:'Extreme Demon',rankFloor:400,label:'Ancient'},
 {level:9,tier:10,rarity:11,name:'Extreme Demon',label:'Exotic through Apex'},
 {level:15,tier:11,rarity:12,name:'Impossible',label:'Impossible',fullList:true}
].map(Object.freeze));
const version8Steps=Object.freeze([
 {level:0,tier:4,rarity:1,name:'Harder',label:'Common and Uncommon'},
 {level:1,tier:5,rarity:2,name:'Insane',label:'Rare · Insane'},
 {level:2,tier:6,rarity:2,name:'Easy Demon',label:'Rare · Easy Demon'},
 {level:3,tier:7,rarity:3,name:'Medium Demon',label:'Epic · Medium Demon'},
 {level:4,tier:8,rarity:3,name:'Hard Demon',label:'Epic · Hard Demon'},
 {level:5,tier:9,rarity:4,name:'Insane Demon',label:'Legendary · Insane Demon'},
 {level:6,tier:10,rarity:4,name:'Extreme Demon',rankFloor:1500,label:'Legendary · Extreme Demon'},
 {level:7,tier:10,rarity:5,name:'Extreme Demon',rankFloor:800,label:'Mythic'},
 {level:8,tier:10,rarity:6,name:'Extreme Demon',rankFloor:400,label:'Ancient'},
 {level:9,tier:10,rarity:7,name:'Extreme Demon',rankFloor:151,label:'Exotic'},
 {level:10,tier:10,rarity:8,name:'Extreme Demon',rankFloor:76,label:'Celestial'},
 {level:11,tier:10,rarity:9,name:'Extreme Demon',rankFloor:30,label:'Secret'},
 {level:12,tier:10,rarity:11,name:'Extreme Demon',label:'Divine and Apex'},
 {level:15,tier:11,rarity:12,name:'Impossible',label:'Impossible',fullList:true}
].map(Object.freeze));
// The new ladder adds a level to every gap. Old receipts keep the table they rolled with.
export const dropAccessVersion=11;
const steps=Object.freeze(version8Steps.map((step,index)=>Object.freeze({...step,level:step.level+index})));
export const dropUnlocks=steps.slice(1);
const chanceScales=[.1,.22,.42,.68,1];
export const dropChanceMaturity=chanceScales.length-1;
const difficultyUnlockLevels=difficulties.map((_,tier)=>steps.find(step=>step.tier>=tier).level);
const rarityUnlockLevels=Array.from({length:steps.at(-1).rarity+1},(_,rarity)=>steps.find(step=>step.rarity>=rarity).level);
function unlockedChance(level,unlock){
 if(level<unlock)return 0;
 if(unlock===0)return 1;
 return chanceScales[Math.min(dropChanceMaturity,Math.floor(level)-unlock)];
}
export const difficultyDropScale=(tier,level)=>unlockedChance(level,difficultyUnlockLevels[tier]);
export const rarityDropScale=(rarity,level)=>unlockedChance(level,rarityUnlockLevels[rarity]);
export const dropAccess=(level,version=dropAccessVersion)=>{
 const table=version<7?previousSteps:version===7?version7Steps:version<dropAccessVersion?version8Steps:steps;
 return table.findLast(step=>level>=step.level)||table[0];
};
export const nextDropAccess=level=>steps.find(step=>step.level>level);
export function dropEligible(row,access){
 if(row[6]===impossibleCategory)return access.fullList===true;
 const tier=tierIndex.get(row[6]);
 if(tier===undefined||tier>access.tier)return false;
 const rank=Number(row[10]);
 return tier!==10||!access.rankFloor||!(rank>0)||rank>=access.rankFloor;
}
export function dropAccessName(access){
 return access.label||access.name;
}
export function dropAccessSummary(level){
 const access=dropAccess(level),next=nextDropAccess(level);
 return 'Your rolls can reach '+dropAccessName(access)+(next?'. Level '+next.level+' unlocks '+dropAccessName(next):'')+'.';
}
export function nextRarityUnlockText(level){
 const next=nextDropAccess(level);
 return next?'Level '+next.level+' unlocks '+dropAccessName(next)+'.':'All card rarities unlocked.';
}

export function proportionalWeights(weights,total){
 const source=weights.reduce((sum,weight)=>sum+weight,0);
 if(!source)return weights;
 let sum=0,prior=0,remaining=weights.filter(weight=>weight>0).length;
 return weights.map(weight=>{
  if(!weight)return 0;
  remaining--;sum+=weight;
  const next=Math.min(total-remaining,Math.max(prior+1,Math.round(sum*total/source)));
  const scaled=next-prior;prior=next;
  return scaled;
 });
}
