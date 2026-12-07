import {achievementBoost} from './achievement-boosts.js';
import {changeCoins,coinDivisor,coinLimit,coinPrice,coinRewardRatio,roundCoins} from './coin-economy.js';

export const mineRateCap=500_000_000;
export const mineCheckpointMs=20_000;
export const mineAwayLimit=5*60*60*1000;
export const mineLevelCap=200;
export const mineMilestone=20;
export const mineTapBatch=24;
export const minePerTapProductionCap=25_000;
const doubleMilestones=3;
const latePriceStarts=75;
const latePriceTransition=20;
const earlyPriceGrowth=1.13;
const latePriceGrowth=1.04;
const mineProductionVersion=2;
export const usesLegacyMineRate=mine=>(mine?.productionVersion||0)<mineProductionVersion;
const minePrice=base=>Math.ceil(coinPrice(base)*13/10);

export const mineMachines=[
 {id:'cursor',name:'Auto Cursor',price:1.5,rate:0.1,color:'#8deef1',art:'/assets/mine/pointer.png',action:'Earns coins and strengthens taps every 4 cursors up to 80.'},
 {id:'press',name:'Saw Press',plural:'Saw Presses',price:14,rate:1.2,color:'#ffca7e',art:'/assets/training/saw-1-9.webp',action:'Cuts and stamps fresh coins.',after:8},
 {id:'spider',name:'Spider Grab',price:72,rate:4.4,color:'#d5aaff',art:'/card-art/backs/spider.webp',action:'Picks coins off the press and drops them into your tray.',after:6},
 {id:'mint',name:'Shopkeeper',price:280,rate:13,color:'#ff9faf',art:'/interface-art/mine/shopkeeper.webp',action:'Sells coins from your stash and unlocks mint skills.',after:6},
 {id:'scratch',name:'Scratch',plural:'Scratch units',price:1650,rate:55,color:'#7fe3dd',art:'/assets/mine/shopkeeper.webp',action:'Polishes loose metal into coins for the shop.',after:6},
 {id:'reactor',name:'Crystal Reactor',price:10500,rate:290,color:'#7cf5c3',art:'/assets/mine/crystal-reactor.webp',action:'Powers the advanced tap and production skills.',after:6},
 {id:'foundry',name:'Demon Foundry',plural:'Demon Foundries',price:1100000,rate:15000,color:'#ff9091',art:'/assets/faces/demon-extreme.webp',action:'Mints massive batches and opens the final skill branches.',after:6}
].map(machine=>({...machine,rate:machine.rate/2}));

const tap='#ffdb82',auto='#87eff7',forge='#c7adff',core='#ffa3dd';
const mineArt=name=>'/assets/mine/'+name+'.webp';
const machineArt=id=>mineMachines.find(machine=>machine.id===id).art;
const icons={
 coin:'/assets/packs/coin.png',gem:'/assets/packs/gem.png',cursor:mineMachines[0].art,
 press:machineArt('press'),keeper:machineArt('mint'),crystal:machineArt('reactor'),foundry:machineArt('foundry'),
 robot:mineArt('forge-robot'),wave:mineArt('quick-wave'),ship:mineArt('clockwork-ship'),
 orb:'/assets/battle/orbits/orb-2.webp',key:mineArt('gold-key'),core:mineArt('core')
};
export const mineSkills=[
 {id:'pick',name:'Prospector’s Pick',x:49,y:6,art:icons.coin,color:'#fff0ad',price:3,requires:['cursor',1],tap:0.1,description:'+0.1 coins per tap'},
 {id:'grip',name:'Weighted Tap',x:20,y:15,art:icons.cursor,color:tap,parents:['pick'],price:5,requires:['cursor',3],tap:0.4,description:'+0.4 coins per tap'},
 {id:'spring',name:'Spring Load',x:82,y:6,art:icons.wave,color:tap,parents:['pick'],price:14,requires:['cursor',4],tap:0.2,description:'+0.2 coins per tap'},
 {id:'clockwork',name:'Clockwork',x:49,y:15,art:icons.ship,color:auto,parents:['pick'],price:28,requires:['cursor',8],rate:25,description:'+25% passive income'},
 {id:'redial',name:'Turbo Cursor',x:34,y:15,art:icons.ship,color:auto,parents:['clockwork'],price:550,requires:['cursor',20],tap:0.8,rate:10,description:'+0.8 coins per tap and +10% passive income'},
 {id:'dies',name:'Reinforced Dies',x:82,y:15,art:icons.press,color:forge,parents:['pick'],price:450,requires:['press',10],doubles:['press'],description:'2× Saw Press output'},
 {id:'hammer',name:'Forge Hammer',x:13,y:27,art:icons.robot,color:tap,parents:['grip'],price:175,requires:['press',5],tap:1.5,tapRateBp:20,description:'+1.5 coins per tap'},
 {id:'quickstrike',name:'Quick Strike',x:35,y:26,art:icons.wave,color:tap,parents:['grip'],price:220,requires:['cursor',15],tap:1.2,description:'+1.2 coins per tap'},
 {id:'shifts',name:'Extra Shift',x:53,y:28,art:icons.keeper,color:auto,parents:['clockwork'],price:1400,requires:['mint',5],rate:50,description:'+50% passive income'},
 {id:'relay',name:'Relay Switch',x:71,y:27,art:icons.orb,color:auto,parents:['clockwork','dies'],price:1200,requires:['press',15],rate:20,description:'+20% passive income'},
 {id:'network',name:'Mint Network',x:90,y:29,art:icons.keeper,color:forge,parents:['dies'],price:6600,requires:['mint',10],doubles:['mint'],description:'2× Shopkeeper output'},
 {id:'receipts',name:'Golden Receipts',x:66,y:39,art:icons.keeper,color:forge,parents:['network'],price:11000,requires:['mint',12],tap:4.5,rate:30,description:'+4.5 coins per tap and +30% passive income'},
 {id:'diamond',name:'Diamond Pick',x:24,y:40,art:icons.gem,color:tap,parents:['hammer'],price:9500,requires:['mint',8],tap:15,tapRateBp:30,description:'+15 coins per tap'},
 {id:'overdrive',name:'Overdrive',x:50,y:41,art:icons.orb,color:auto,parents:['shifts'],price:180000,requires:['reactor',10],rate:125,description:'+125% passive income'},
 {id:'cooling',name:'Crystal Cooling',x:82,y:40,art:icons.crystal,color:forge,parents:['relay','network'],price:115000,requires:['reactor',6],doubles:['reactor'],description:'2× Crystal Reactor output'},
 {id:'resonance',name:'Crystal Resonance',x:72,y:49,art:icons.crystal,color:auto,parents:['cooling'],price:260000,requires:['reactor',12],tap:10,rate:35,description:'+10 coins per tap and +35% passive income'},
 {id:'titan',name:'Titan Hammer',x:17,y:50,art:icons.robot,color:tap,parents:['diamond','quickstrike'],price:380000,requires:['reactor',10],tap:90,tapRateBp:35,description:'+90 coins per tap'},
 {id:'prismtap',name:'Prism Strike',x:11,y:60,art:icons.wave,color:tap,parents:['titan'],price:1150000,requires:['reactor',14],tap:35,description:'+35 coins per tap'},
 {id:'swarm',name:'Cursor Swarm',x:36,y:52,art:icons.cursor,color:auto,parents:['quickstrike','shifts'],price:780000,requires:['cursor',50],doubles:['cursor'],rate:40,description:'2× Auto Cursor output and +40% passive income'},
 {id:'nightshift',name:'Night Shift',x:56,y:53,art:icons.ship,color:auto,parents:['overdrive'],price:2900000,requires:['foundry',8],rate:100,description:'+100% passive income'},
 {id:'prismdies',name:'Prism Dies',x:89,y:52,art:icons.crystal,color:forge,parents:['cooling'],price:3600000,requires:['foundry',12],doubles:['press','mint'],description:'2× Saw Press and Shopkeeper output'},
 {id:'fusion',name:'Fusion Core',x:74,y:61,art:icons.core,color:core,parents:['network','overdrive'],price:4750000,requires:['foundry',4],doubles:['reactor','foundry'],description:'2× Reactor and Foundry output'},
 {id:'embercrew',name:'Ember Crew',x:89,y:63,art:icons.foundry,color:forge,parents:['fusion','prismdies'],price:16500000,requires:['foundry',18],rate:65,description:'+65% passive income'},
 {id:'pulsedriver',name:'Pulse Driver',x:22,y:69,art:icons.wave,color:tap,parents:['titan','swarm'],price:10500000,requires:['reactor',25],tap:400,tapRateBp:40,description:'+400 coins per tap'},
 {id:'refraction',name:'Refraction',x:47,y:74,art:icons.crystal,color:auto,parents:['nightshift','fusion'],price:26500000,requires:['reactor',35],rate:150,description:'+150% passive income'},
 {id:'parallel',name:'Parallel Foundry',x:77,y:74,art:icons.foundry,color:forge,parents:['fusion','prismdies'],price:47500000,requires:['foundry',25],doubles:['foundry'],description:'2× Demon Foundry output'},
 {id:'archive',name:'Golden Archive',x:49,y:85,art:icons.key,color:core,parents:['pulsedriver','refraction','parallel'],price:250000000,requires:['foundry',45],tap:1000,rate:250,description:'+1,000 coins per tap and +250% passive income'},
 {id:'vaultseal',name:'Royal Reserve',x:49,y:95,art:icons.key,color:core,parents:['archive'],price:1200000000,requires:['foundry',60],tap:600,rate:200,description:'+600 coins per tap and +200% passive income'}
].map(skill=>{
 const description=skill.tap?skill.description.replace(/^\+[\d.,]+ coins per tap/,
  '+'+(skill.tap*coinRewardRatio).toLocaleString('en-US')+' coins per tap'):skill.description;
 return {...skill,price:minePrice(skill.price),purchaseXp:10+Math.floor(6*Math.log10(skill.price*coinDivisor)),
  description:description+(skill.tapRateBp?' + '+skill.tapRateBp/100+'% of base production per tap':'')};
});

const skillsById=new Map(mineSkills.map(node=>[node.id,node]));
export const mineSkill=id=>skillsById.get(id);
const byId=new Map(mineMachines.map((machine,i)=>[machine.id,{...machine,parent:mineMachines[i-1]}]));
export const machineOwned=(mine,id)=>mine?.machines?.[id]||0;
export const skillOwned=(mine,id)=>mine?.skills?.[id]===true;
const boughtSkills=mine=>mineSkills.filter(skill=>skillOwned(mine,skill.id));
function tapBonusTenths(mine,skills){
 const crew=Math.min(20,Math.floor(machineOwned(mine,'cursor')/4));
 const productionBonus=skills.reduce((sum,skill)=>sum+(skill.tapRateBp||0),0);
 if(!productionBonus)return crew;
 const coins=Math.min(minePerTapProductionCap,mineRate(mine)*productionBonus/10_000);
 return crew+Math.floor(coins*coinDivisor/coinRewardRatio);
}
function tapTenths(mine){
 const skills=boughtSkills(mine);
 return 1+tapBonusTenths(mine,skills)+skills.reduce((sum,skill)=>sum+Math.round((skill.tap||0)*coinDivisor),0);
}
export const mineTapBonus=mine=>tapBonusTenths(mine,boughtSkills(mine))*coinRewardRatio/coinDivisor;
export const mineTapPower=mine=>tapTenths(mine)*coinRewardRatio/coinDivisor;
export function creditMineTaps(wallet,count){
 // Carry sixths of a tenth across requests so every tap earns the same amount.
 const credit=count*tapTenths(wallet.mine)*5+(wallet.mineTapSixths||0);
 wallet.mineTapSixths=credit%6;
 return changeCoins(wallet,Math.floor(credit/6)/coinDivisor);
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
export function mineMachineRate(mine,id,legacy=false){
 const machine=byId.get(id);
 const count=machineOwned(mine,id);
 const doubles=boughtSkills(mine).filter(skill=>skill.doubles?.includes(id)).length;
 const milestone=legacy?2**Math.floor(count/mineMilestone):mineMilestoneMultiplier(count);
 return machine.rate*count*milestone*2**doubles;
}
export function mineRate(mine,boost=0,legacy=false){
 if(!mine)return 0;
 const ratesPerSecond=mineMachines.reduce((sum,machine)=>sum+Math.round(mineMachineRate(mine,machine.id,legacy)*2*coinDivisor),0);
 const bonus=boughtSkills(mine).reduce((sum,skill)=>sum+(skill.rate||0),0);
 return Math.min(mineRateCap,Math.floor(ratesPerSecond*(100+bonus)/100*(100+boost)/100)/(2*coinDivisor));
}
export const mineWalletRate=wallet=>mineRate(wallet.mine,achievementBoost(wallet,'mine'));
export function mineSavingsGoal(wallet,target,coins=wallet.coins){
 if(!Number.isSafeInteger(target)||target<1)return null;
 const remaining=Math.max(0,roundCoins(target-coins)),rate=mineWalletRate(wallet);
 const seconds=remaining===0?0:rate?Math.ceil(Math.round(remaining*coinDivisor)*2/Math.round(rate*2*coinDivisor)):null;
 return {remaining,seconds};
}
export function mineUnlockProgress(mine){
 const machine=mineMachines.find(item=>!machineOwned(mine,item.id));
 if(!machine)return null;
 const required=byId.get(machine.id).parent||null,need=machine.after||0;
 const owned=required?machineOwned(mine,required.id):0;
 return {machine,required,owned,need,cost:machinePriceAt(machine,0),ready:owned>=need};
}
export function mineNextMachine(mine){
 const unlock=mineUnlockProgress(mine);
 if(unlock)return unlock.ready?unlock.machine:unlock.required;
 return mineMachines.findLast(machine=>machineOwned(mine,machine.id)<mineLevelCap);
}
export function mineMachineLock(mine,id){
 const machine=byId.get(id);
 if(!machineOwned(mine,id)&&machine.parent&&machineOwned(mine,machine.parent.id)<machine.after)return ownRequirement(machine.parent,machine.after);
 return '';
}
export function mineSkillRequirements(mine,id){
 const skill=skillsById.get(id), missing=[];
 const needed=skill.parents?.filter(parent=>!skillOwned(mine,parent)).map(parent=>skillsById.get(parent).name);
 if(needed?.length)missing.push('Unlock '+needed.join(' and '));
 const [machine,count]=skill.requires;
 if(machineOwned(mine,machine)<count)missing.push(ownRequirement(byId.get(machine),count));
 return missing;
}
export const mineSkillLock=(mine,id)=>mineSkillRequirements(mine,id)[0]||'';

// Rates use twentieths of a coin. Two seconds convert that rate to tenths,
// and a half-step remainder preserves both the smaller rates and old saves.
export function mineEarnings(wallet,now=Date.now()){
 const mine=wallet.mine;
 if(!mine?.collectedAt)return {coins:0,elapsed:0,remainder:0};
 const elapsed=Math.min(mineAwayLimit,Math.max(0,now-mine.collectedAt));
 // Pay the already-started collection interval at its original rate once.
 const legacy=usesLegacyMineRate(mine);
 const rate=Math.round(mineRate(mine,achievementBoost(wallet,'mine'),legacy)*2*coinDivisor);
 const periods=Math.floor(elapsed/2000);
 const partial=rate*(elapsed%2000)+2*(mine.remainder||0);
 const tenths=rate*periods+Math.floor(partial/2000);
 const coins=roundCoins(Math.min(coinLimit-wallet.coins,tenths/coinDivisor));
 return {coins,elapsed,remainder:(partial%2000)/2};
}
export function checkpointProduction(wallet,now,receipt){
 if(wallet.mine&&now>=(wallet.mine.collectedAt||0)){
  wallet.mine.collectedAt=now;
  wallet.mine.remainder=receipt.remainder;
  wallet.mine.productionVersion=mineProductionVersion;
 }
}
export function settleMine(wallet,now=Date.now()){
 const receipt=mineEarnings(wallet,now);
 if(receipt.coins)changeCoins(wallet,receipt.coins);
 checkpointProduction(wallet,now,receipt);
 return receipt;
}
function mineState(wallet,now){
 const mine=wallet.mine??={collectedAt:now,remainder:0,productionVersion:mineProductionVersion};
 mine.machines??={};
 mine.skills??={};
 return mine;
}

function machinePriceAt(machine,owned){
 const early=Math.min(owned,latePriceStarts),late=Math.max(0,owned-latePriceStarts);
 const transition=Math.min(late,latePriceTransition);
 // Ease the purchase-to-purchase growth from 13% to 4% across the transition.
 const earlyGrowthRemaining=transition*(1-transition/(2*latePriceTransition));
 const growth=earlyPriceGrowth**early*latePriceGrowth**late*(earlyPriceGrowth/latePriceGrowth)**earlyGrowthRemaining;
 return minePrice(Math.ceil(machine.price*growth));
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
 const skill=skillsById.get(id);
 if(!skill)throw Error('Choose a mine skill.');
 if(skillOwned(wallet.mine,id))throw Error('You already unlocked '+skill.name+'.');
 const lock=mineSkillLock(wallet.mine,id);
 if(lock)throw Error(lock+' first.');
 if(wallet.coins<skill.price)throw Error('You need more coins.');
 const mine=mineState(wallet,now);
 mine.skills[id]=true;changeCoins(wallet,-skill.price);
 return skill;
}
