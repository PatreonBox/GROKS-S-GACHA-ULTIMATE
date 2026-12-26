import {boost,weighted} from './plaza/rates.js';
import {achievementBoost} from './achievement-boosts.js';
import {gemBalance,gemTenths} from './card-economy.js';
import {earnCoins,changeCoins,coinDivisor,coinLimit,coinPrice,roundCoins} from './coin-economy.js';
import {mineIcon,mineSkills,scratchArt} from './mine-skills.js';

export {mineSkills};

export const mineCheckpointMs=20_000;
export const mineAwayLimit=5*60*60*1000;
export const mineLevelCap=400;
export const mineMilestone=20;
export const mineTapBatch=24;
const doubleMilestones=3;
const latePriceStarts=75;
const latePriceTransition=20;
const earlyPriceGrowth=1.13;
const latePriceGrowth=1.025;
const mineProductionVersion=6;
const priorMaxRate=2_000_000_000;
const priorPeriodMs=2000,currentPeriodMs=2200;
const unitsPerTenth=22_000; // Common multiple of both periods, in milliseconds.
export const mineIncomeRatio=priorPeriodMs/currentPeriodMs;
const expandedMaxRate=4_400_000_000;
export const maxMineRate=expandedMaxRate*mineIncomeRatio;
// Soft progression from 24 million to a fully upgraded mine including badges.
const bendAt=24_000_000;
const exponent=Math.log(priorMaxRate/bendAt)/Math.log(107_297_450_431.2/bendAt);
const machinePriceMultiplier=5,machineOutputMultiplier=4;
export const mineVersion=mine=>mine?.productionVersion||1;
const minePrice=base=>Math.ceil(coinPrice(base)*13/10);

export const mineMachines=[
 {id:'cursor',name:'Auto Cursor',price:1.5,rate:.05,xp:2,color:'#8deef1',art:mineIcon('hand'),action:'The only auto clicker allowed here. Every 4 add about 0.09 coins per tap, up to 80.'},
 {id:'press',name:'Saw Press',plural:'Saw Presses',price:14,rate:.6,xp:4,color:'#ffca7e',art:'/assets/training/saw-1-9.webp',action:'That saw hitbox finally did something useful. Stamps coins nonstop.',after:12},
 {id:'spider',name:'Spider Grab',price:72,rate:2.2,xp:6,color:'#d5aaff',art:'/card-art/backs/spider.webp',action:'One click, straight to the ceiling. Grabs coins on both sides.',after:10},
 {id:'mint',name:'Shopkeeper',price:280,rate:6.5,xp:8,color:'#ff9faf',art:mineIcon('shopkeeper'),action:'He still wants 500 diamonds. At least he pays you coins now.',after:10},
 {id:'scratch',name:'Scratch',plural:'Scratch units',price:1650,rate:27.5,xp:10,color:'#7fe3dd',art:scratchArt,action:'You found the secret shop! Scratch makes coins while you’re out.',after:12},
 {id:'reactor',name:'Crystal Reactor',price:10500,rate:145,xp:14,color:'#7cf5c3',art:mineIcon('crystal'),action:'All those blue orbs and you still missed the timing. Powers your tap upgrades.',after:12},
 {id:'foundry',name:'Demon Foundry',plural:'Demon Foundries',price:1100000,rate:7500,xp:20,color:'#ff9091',art:'/assets/faces/demon-extreme.webp',action:'Melts your 99% fails into coins. Unlocks late mine skills.',after:14},
 {id:'stream',name:"Doggie's Stream",plural:"Doggie's Streams",price:8_800_000,rate:55_000,xp:26,color:'#ffaa77',art:'/assets/mine/doggie.webp',action:'One more attempt, chat. Earns coins live and unlocks Zoink’s Furry at 40.',after:55},
 {id:'furry',name:"Zoink's Furry",plural:"Zoink's Furries",price:1_600_000_000,rate:525_000,xp:32,color:'#92ccff',art:'/assets/mine/zoinks-furry.webp',action:'Heliopolis in paws? Chat is losing it. Earns coins every second, even AFK.',after:40}
].map(machine=>({...machine,legacyRate:machine.rate,rate:machine.rate*machineOutputMultiplier*mineIncomeRatio}));

// Finish an interval that began on the previous balance at its original rates.
const legacyRateBoosts={clockwork:25,redial:10,shifts:50,relay:20,receipts:30,overdrive:125,
 resonance:35,swarm:40,nightshift:100,embercrew:65,refraction:150,archive:250,vaultseal:200};
const legacyMachineBoosts={dies:['press'],network:['mint'],cooling:['reactor'],swarm:['cursor'],
 prismdies:['press','mint'],fusion:['reactor','foundry'],parallel:['foundry']};

const skillsById=new Map(mineSkills.map(node=>[node.id,node]));
export const mineSkill=id=>skillsById.get(id);
const byId=new Map(mineMachines.map((machine,i)=>[machine.id,{...machine,parent:mineMachines[i-1]}]));
export const machineOwned=(mine,id)=>mine?.machines?.[id]||0;
export const skillOwned=(mine,id)=>mine?.skills?.[id]===true;
const boughtSkills=mine=>mineSkills.filter(skill=>skillOwned(mine,skill.id));
function tapBonusTenths(mine){
 const skills=boughtSkills(mine);
 const crew=Math.min(20,Math.floor(machineOwned(mine,'cursor')/4));
 const flat=skills.reduce((sum,skill)=>sum+Math.round((skill.tap||0)*coinDivisor),crew);
 const production=skills.reduce((sum,skill)=>sum+(skill.tapRateBp||0),0);
 // The entire tap, including its production component, is scaled just once.
 const fromProduction=production?baseMineRate(mine,0,mineProductionVersion)*production/10_000:0;
 return flat+Math.floor(fromProduction*coinDivisor);
}
export const mineTapBonus=mine=>tapBonusTenths(mine)/11;
export const mineTapPower=mine=>(coinDivisor+tapBonusTenths(mine))/11;
export function creditMineTaps(wallet,count){
 if(!count)return 0;
 // Carry fractions of a tenth so eleven single taps pay the same as a batch.
 const credit=count*(coinDivisor+tapBonusTenths(wallet.mine))*10+(wallet.mineTapCarry||0);
 wallet.mineTapCarry=credit%11;
 return earnCoins(wallet,Math.floor(credit/11)/coinDivisor,'tap');
}
const ownRequirement=(machine,count)=>'Own '+count+' '+(count===1?machine.name:machine.plural||machine.name+'s');

export function mineMilestoneMultiplier(count){
 const milestones=Math.floor(count/mineMilestone);
 return 2**Math.min(milestones,doubleMilestones)+2*Math.max(0,milestones-doubleMilestones);
}
export function mineMilestoneProgress(count){
 if(count>=mineLevelCap)return null;
 const target=(Math.floor(count/mineMilestone)+1)*mineMilestone;
 return {count,target,ratio:count/target,bonus:mineMilestoneMultiplier(target)/mineMilestoneMultiplier(count)};
}
function machineOutput(mine,machine,skills,version){
 const count=machineOwned(mine,machine.id);
 const doubles=skills.filter(skill=>(version<3?legacyMachineBoosts[skill.id]:skill.doubles)?.includes(machine.id)).length;
 const milestone=version<2?2**Math.floor(count/mineMilestone):mineMilestoneMultiplier(count);
 return machine.legacyRate*(version<3?1:machineOutputMultiplier)*count*milestone*2**doubles;
}
export function mineMachineRate(mine,id,version=mineProductionVersion){
 return machineOutput(mine,byId.get(id),boughtSkills(mine),version)*(version<5?1:mineIncomeRatio);
}
function baseMineRate(mine,boost,version){
 if(!mine)return 0;
 const skills=boughtSkills(mine);
 const ratesPerSecond=mineMachines.reduce((sum,machine)=>sum+Math.round(machineOutput(mine,machine,skills,version)*2*coinDivisor),0);
 const bonus=skills.reduce((sum,skill)=>sum+((version<3?legacyRateBoosts[skill.id]:skill.rate)||0),0);
 const raw=ratesPerSecond*(100+bonus)/100*(100+boost)/100/(2*coinDivisor);
 // Keep all previous rates through the old ceiling. Only new production intervals use the extension.
 const adjusted=raw<=bendAt?raw:bendAt*(raw/bendAt)**exponent;
 const extended=version>=6&&adjusted>priorMaxRate?
  priorMaxRate*(1+0.68*Math.log(adjusted/priorMaxRate)):adjusted;
 return Math.min(version>=6?expandedMaxRate:priorMaxRate,Math.floor((extended+1e-7)*2*coinDivisor)/(2*coinDivisor));
}
export function mineRate(mine,boost=0,version=mineProductionVersion){
 return baseMineRate(mine,boost,version)*(version<5?1:mineIncomeRatio);
}
export const mineWalletRate=wallet=>boost(wallet,"mine")*mineRate(wallet.mine,achievementBoost(wallet,'mine'))*((100+(wallet.clanBonus?.coins||0))/100);
export function mineUnlockProgress(mine){
 const machine=mineMachines.find(item=>!machineOwned(mine,item.id));
 if(!machine)return null;
 const required=byId.get(machine.id).parent||null,need=machine.after||0;
 const owned=required?machineOwned(mine,required.id):0;
 return {machine,required,owned,need,cost:machinePriceAt(machine,0),ready:owned>=need};
}
export function mineMachineLock(mine,id){
 const machine=byId.get(id);
 if(!machineOwned(mine,id)&&machine.parent&&machineOwned(mine,machine.parent.id)<machine.after)return ownRequirement(machine.parent,machine.after);
 return '';
}
export function mineWorkLabel(milliseconds){
 const total=Math.floor(milliseconds/60_000);
 const hours=Math.floor(total/60),minutes=total%60;
 return hours?(hours+'h'+(minutes?' '+minutes+'m':'')):minutes+'m';
}
export function mineSkillRequirements(mine,id){
 const skill=skillsById.get(id),missing=[];
 const needed=skill.parents.filter(parent=>!skillOwned(mine,parent)).map(parent=>skillsById.get(parent).name);
 if(needed.length)missing.push('Unlock '+needed.join(' and '));
 const [machine,count]=skill.requires;
 if(machineOwned(mine,machine)<count)missing.push(ownRequirement(byId.get(machine),count));
 const work=mine?.workMs||0;
 if(skill.workMs>work)missing.push('Machine time online: '+mineWorkLabel(work)+' / '+mineWorkLabel(skill.workMs));
 return missing;
}
export const mineSkillLock=(mine,id)=>mineSkillRequirements(mine,id)[0]||'';

export function quoteMineSkill(wallet,id,coins=wallet.coins){
 const skill=mineSkill(id);
 if(!skill)return null;
 const owned=skillOwned(wallet.mine,id),requirements=owned?[]:mineSkillRequirements(wallet.mine,id);
 const gemCost=skill.gemCost||0;
 const coinsShort=Math.max(0,roundCoins(skill.price-coins));
 const gemsShort=Math.max(0,gemTenths(gemCost)-gemTenths(wallet.gems||0))/10;
 return {skill,owned,requirements,gemCost,coinsShort,gemsShort,affordable:!owned&&!requirements.length&&!coinsShort&&!gemsShort};
}

// The same number of tenths now takes 2.2 seconds instead of 2. A shared
// denominator preserves fractional credit across the change in production rate.
export function mineEarnings(wallet,now=Date.now()){
 const mine=wallet.mine;
 if(!mine?.collectedAt)return {coins:0,elapsed:0,remainder:0};
 const elapsed=Math.min(mineAwayLimit,Math.max(0,now-mine.collectedAt));
 // Pay the already-started collection interval at its original rate once.
 const version=mineVersion(mine),periodMs=version<5?priorPeriodMs:currentPeriodMs;
 const rate=Math.round(baseMineRate(mine,achievementBoost(wallet,'mine'),version)*2*coinDivisor);
 const productive=weighted(wallet,mine.collectedAt,elapsed),periods=Math.floor(productive/periodMs);
 const unitsPerRemainder=unitsPerTenth/1000;
 const partial=rate*(productive%periodMs)*(unitsPerTenth/periodMs)+Math.round((mine.remainder||0)*unitsPerRemainder);
 const tenths=rate*periods+Math.floor(partial/unitsPerTenth);
 const extra=tenths*(wallet.clanBonus?.coins||0)+(mine.clanCarry||0);
 const coins=roundCoins(Math.min(coinLimit-wallet.coins,(tenths+Math.floor(extra/100))/coinDivisor));
 return {coins,elapsed,...(extra?{clanCarry:extra%100}:{}),remainder:(partial%unitsPerTenth)/unitsPerRemainder};
}
export function checkpointProduction(wallet,now,receipt,{online=true}={}){
 const mine=wallet.mine;
 if(mine&&now>=(mine.collectedAt||0)){
  if(online&&receipt.elapsed>0&&receipt.elapsed<=3*mineCheckpointMs&&mineMachines.some(machine=>machineOwned(mine,machine.id)>0)){
   mine.workMs=Math.min(Number.MAX_SAFE_INTEGER,(mine.workMs||0)+receipt.elapsed);
  }
  mine.collectedAt=now;
  mine.remainder=receipt.remainder;
  if(receipt.clanCarry!==undefined)mine.clanCarry=receipt.clanCarry;
  mine.productionVersion=mineProductionVersion;
 }
}
export function settleMine(wallet,now=Date.now()){
 const receipt=mineEarnings(wallet,now);
 if(receipt.coins)changeCoins(wallet,receipt.coins);
 checkpointProduction(wallet,now,receipt);
 return receipt;
}
export function mineState(wallet,now){
 const mine=wallet.mine??={collectedAt:now,remainder:0,productionVersion:mineProductionVersion};
 mine.machines??={};
 mine.skills??={};
 return mine;
}

function machinePriceAt(machine,owned){
 // Start close to the price of stream #41. Taper at milestones to keep
 // the last 200 purchases within reach of a capped mine.
 if(machine.id==='furry'){
  const first=Math.min(40,owned),middle=Math.min(80,owned-first);
  const growth=1.085**first*1.029**middle*1.006**(owned-first-middle);
  return machinePriceMultiplier*minePrice(Math.ceil(machine.price*growth));
 }
 const early=Math.min(owned,latePriceStarts),late=Math.max(0,owned-latePriceStarts);
 const transition=Math.min(late,latePriceTransition);
 // Keep the first 200 legacy prices untouched, easing into 0.6% growth for the long final stretch.
 const tail=Math.max(0,owned-(machine.id==='stream'?145:200)),ramp=Math.min(24,tail);
 const finalSteps=tail-ramp*(1-ramp/48);
 // Ease the purchase-to-purchase growth from 13% to 2.5% across the transition.
 const earlyGrowthRemaining=transition*(1-transition/(2*latePriceTransition));
 const growth=earlyPriceGrowth**early*latePriceGrowth**(late-finalSteps)*1.006**finalSteps*(earlyPriceGrowth/latePriceGrowth)**earlyGrowthRemaining;
 return machinePriceMultiplier*minePrice(Math.ceil(machine.price*growth));
}

export function quoteMachine(wallet,id,mode=1){
 const machine=byId.get(id),owned=machineOwned(wallet.mine,id);
 if(!machine||![1,10,'max'].includes(mode))return {count:0,cost:0,affordable:false};
 const limit=Math.min(mineLevelCap-owned,mode==='max'?mineLevelCap:mode);
 let count=0,cost=0;
 for(;count<limit;count++){
  const price=machinePriceAt(machine,owned+count);
  if(mode==='max'&&price>wallet.coins-cost)break;
  cost+=price;
 }
 return {count,cost,affordable:count>0&&cost<=wallet.coins};
}

export function buyMineMachine(wallet,id,mode,now=Date.now()){
 if(!byId.has(id))throw Error('Choose a mine machine.');
 const lock=mineMachineLock(wallet.mine,id);
 if(lock)throw Error(lock+' to unlock this machine.');
 const {count,cost,affordable}=quoteMachine(wallet,id,mode);
 if(!affordable)throw Error(machineOwned(wallet.mine,id)>=mineLevelCap?'This machine is at its limit.':'You need more coins.');
 const mine=mineState(wallet,now);
 mine.machines[id]=machineOwned(mine,id)+count;
 changeCoins(wallet,-cost);
 return {count,cost};
}

export function buyMineSkill(wallet,id,now=Date.now()){
 const quote=quoteMineSkill(wallet,id);
 if(!quote)throw Error('Choose a mine skill.');
 const {skill,owned,requirements,gemCost,coinsShort,gemsShort}=quote;
 if(owned)throw Error('You already unlocked '+skill.name+'.');
 if(requirements.length)throw Error(requirements[0]+' first.');
 if(coinsShort)throw Error('You need more coins.');
 if(gemsShort)throw Error('You need '+gemsShort+' more '+(gemsShort===1?'gem.':'gems.'));
 const mine=mineState(wallet,now);
 changeCoins(wallet,-skill.price);
 if(gemCost)wallet.gems=gemBalance(gemTenths(wallet.gems)-gemTenths(gemCost));
 mine.skills[id]=true;
 return skill;
}

// Reveal two silhouettes beyond the furthest machine the player can use.
// Visibility follows single purchases even when the bulk selector is active.
export function mineDiscovery(wallet){
 const {mine,coins}=wallet;
 let last=-1;
 const states=mineMachines.map((machine,i)=>{
  const {id}=machine,owned=machineOwned(mine,id),cost=machinePriceAt(machine,0);
  const parent=byId.get(id).parent;
  const progress=parent?machineOwned(mine,parent.id)/machine.after:1;
  const known=!!owned||progress>=1&&(machine.id==='furry'||coins>=cost);
  if(known)last=i;
  return {known,cost,near:!known&&progress>=.8&&coins>=cost*.8};
 });
 return states.map((state,i)=>({...state,visible:i<=last+2}));
}
