import {compactStat} from './display-numbers.js';
import {houseResidentCapacity,houseResidents,validHouseRoomCell} from './kingdom-house-layout.js';
import {changeCoins} from './coin-economy.js';
import {equippedCube} from './cube-catalog.js';
import {visitorAvailable,visitorSlots} from './kingdom-visitor-catalog.js';

export const computerCost={coins:30_000,mana:60};
export const computerUpgradeCost={coins:45_000,mana:90};
export const computerCosts=[computerCost,computerUpgradeCost,{coins:90_000,mana:180,towerLevel:5}];
export const computerHz=level=>[30,60,120][level-1]||30;
export const computerInvestment=pc=>pc?computerCosts.slice(0,pc.construction?.level||pc.level||1).reduce((sum,t)=>sum+t.coins,0):0;
export const computerStorageMinutes=1800;
const computerStorageMs=computerStorageMinutes*60_000;
const workPerStar=600_000*100;
const housesOf=wallet=>wallet?.kingdom?.houses??[];
const allHouses=wallet=>[...housesOf(wallet),...(wallet?.kingdom?.storage??[]).filter(b=>(b.kind||'house')==='house')];
export const computerHouses=wallet=>allHouses(wallet).filter(house=>house.computer);
export const computerLimit=(towerLevel,kingdom)=>kingdom?.trailerMode?5:towerLevel>=5?3:towerLevel>=3?2:1;
export const computerResident=house=>house?.computer?.resident??house?.resident??house?.roommate??null;
export const visitorResident=slot=>'visitor:'+slot;
export function computerRoomSummary(computer){
 if(!computer)return 'No furniture installed';
 const {level,construction,broken}=computer;
 const condition=construction?(construction.level===level?'Installing':'Upgrading to Level '+construction.level):
  broken?'Needs repair':'';
 return 'Computer · Level '+level+' · '+computerHz(level)+' Hz'+(condition?' · '+condition:'');
}

function residentSlot(resident){
 return typeof resident==='string'&&resident.startsWith('visitor:')?
  visitorSlots.find(slot=>resident===visitorResident(slot.slot)):undefined;
}
export function residentBonus(resident){return residentSlot(resident)?.skillBonus??0}
function arrived(wallet,resident){
 if(resident==='cube')return true;
 const slot=residentSlot(resident);
 return visitorAvailable(slot)&&Boolean(wallet.kingdom?.stayingVisitorSlots?.includes(slot.slot));
}
function houseOnPlot(wallet,id){
 const house=housesOf(wallet).find(item=>item.id===id);
 if(!house)throw Error('Choose a GD House on your plot.');
 return house;
}
function installed(house){
 if(!house.computer)throw Error('There is no computer in this house.');
 return house.computer;
}
function pay(wallet,cost){
 if(wallet.coins<cost.coins||wallet.kingdom.mana<cost.mana||wallet.kingdom.mana==null)
  throw Error('You need '+compactStat(cost.coins)+' coins and '+compactStat(cost.mana)+' Mana.');
 changeCoins(wallet,-cost.coins);
 wallet.kingdom.mana-=cost.mana;
}
function cellPosition(house,cell,rotation){
 if(!validHouseRoomCell(house.level,cell)||!Number.isInteger(rotation)||rotation<0||rotation>3)
  throw Error('Choose a cell and a quarter-turn on the house floor.');
 return {cell,rotation};
}
export const computerBuildMs=[100_000,200_000,400_000];
export const smashChance=.001;
export function repairCost(level){
 const cost=computerCosts[level-1];
 return {coins:cost.coins/5,mana:cost.mana/5};
}
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32;
// Sampling the first successful ten-minute interval once preserves the odds across reloads, pauses and offline play.
function newDamageClock(pc){
 pc.safeMs=(1+Math.floor(Math.log1p(-random())/Math.log1p(-smashChance)))*600_000;
}
const actorKey=(wallet,resident)=>resident==='cube'?'cube:'+equippedCube(wallet).id:resident;
const cool=(mood,now)=>Math.max(0,(mood?.value||0)-Math.max(0,now-(mood?.at??now))/18_000);
function sessionRage(pc,now){
 if(pc.calm)return 0;
 const seconds=Math.max(0,now-pc.sessionStart)/1000;
 const phase=(pc.sessionSeed||0)%23;
 const wave=t=>53+28*Math.sin(t/17+phase)+15*Math.sin(t/5.8+phase);
 return Math.round(Math.min(99,Math.max(0,wave(seconds)+(pc.startRage-wave(0))*Math.exp(-seconds/40))));
}
export function residentRage(wallet,resident,now=Date.now()){
 if(!resident)return 0;
 const key=actorKey(wallet,resident),house=housesOf(wallet).find(h=>h.computer?.playing&&h.computer.actor===key),pc=house?.computer;
 if(wallet.kingdom?.residentMoods?.[key]?.burstUntil>now)return 100;
 if(pc?.playing&&pc.actor===key&&Number.isFinite(pc.sessionStart)){
  const plan=computerPlan(house,now);
  if(plan.stopAt!==null&&now>=plan.stopAt){
   const value=plan.stopAt===pc.since+pc.safeMs?100:sessionRage(pc,plan.stopAt);
   return Math.round(cool({value,at:plan.stopAt},now));
  }
  return sessionRage(pc,now);
 }
 return Math.round(cool(wallet?.kingdom?.residentMoods?.[key],now));
}
function startSession(wallet,house,now,resident=computerResident(house)){
 const pc=house.computer,key=actorKey(wallet,resident);
 pc.resident=resident;pc.calm=false;
 pc.actor=key;pc.startRage=cool(wallet.kingdom.residentMoods?.[key],now);
 pc.sessionStart=now;pc.sessionSeed=Math.floor(random()*2**30);pc.playing=true;pc.since=now;
}
export function computerPlan(house,now=Date.now(),resident=computerResident(house)){
 const pc=house?.computer;
 if(!pc)return null;
 const bonus=residentBonus(resident),base=pc.level===3?3:pc.level===2?2:1,unitsPerMs=base*(100+bonus);
 const active=Boolean(resident&&pc.playing&&!pc.construction&&!pc.broken&&Number.isFinite(pc.since));
 const capacityWork=computerStorageMs*unitsPerMs;
 const savedWork=(pc.stored||0)*workPerStar+(pc.work||0);
 const limitMs=Math.max(0,Math.ceil((capacityWork-savedWork)/unitsPerMs));
 const safeMs=pc.calm?Infinity:pc.safeMs??Infinity;
 const playableMs=Math.min(safeMs,limitMs);
 const elapsed=active?Math.min(playableMs,Math.max(0,now-pc.since)):0;
 // Preserve any Stars previously earned at a higher rate or before storage was limited.
 const work=Math.min(Math.max(savedWork,capacityWork),savedWork+elapsed*unitsPerMs);
 const full=work>=capacityWork,playing=active&&elapsed<playableMs;
 const remainder=work%workPerStar,stored=Math.floor(work/workPerStar);
 return {level:base,bonus,rate:unitsPerMs/100,playing,stored,remainder,progress:remainder/workPerStar,
  capacity:Math.floor(capacityWork/workPerStar),full,elapsed,
  stopAt:active?pc.since+playableMs:null,
  remainingMs:playing?Math.ceil((workPerStar-remainder)/unitsPerMs):null};
}
function saveRage(wallet,pc,at,value=sessionRage(pc,at)){
 if(pc.actor&&Number.isFinite(value))(wallet.kingdom.residentMoods??={})[pc.actor]={at,value};
}
function bank(wallet,house,now){
 const pc=house.computer,plan=computerPlan(house,now);
 if(pc.playing&&!pc.calm&&Number.isFinite(pc.safeMs)){
  const at=pc.since+plan.elapsed;
  pc.safeMs=Math.max(0,pc.safeMs-plan.elapsed);
  if(!pc.safeMs&&!pc.broken){
   const seed=Math.floor(random()*2**30);
   pc.broken={at,seed,damage:seed%2?'screen':'keyboard',resident:computerResident(house),actor:pc.actor,level:pc.level};
   saveRage(wallet,pc,at,100);
   pc.playing=false;delete pc.waitingForClaim;
  }
 }
 if(pc.playing&&plan.full){
  saveRage(wallet,pc,pc.since+plan.elapsed);
  pc.playing=false;pc.waitingForClaim=true;
 }
 Object.assign(pc,{stored:plan.stored,work:plan.remainder,since:now});
}
export function stopHouseSession(house,now,wallet){
 const pc=house.computer;
 if(!pc)return;
 if(pc.playing){
  bank(wallet,house,now);
  if(pc.playing)saveRage(wallet,pc,now);
  pc.playing=false;
 }
 delete pc.waitingForClaim;
}
export function settleHouseComputers(wallet,now){
 const changed=[];
 // Retire the old test switch. Bank protected time before normal play resumes.
 if(wallet.kingdom&&Object.hasOwn(wallet.kingdom,'rageEnabled')){
  for(const home of computerHouses(wallet)){
   const pc=home.computer;
   if(!pc.calm)continue;
   if(pc.playing){bank(wallet,home,now);pc.startRage=0;pc.sessionStart=now;}
   pc.calm=false;changed.push(home.id);
  }
  delete wallet.kingdom.rageEnabled;
 }
 for(const house of housesOf(wallet)){
  const pc=house.computer;
  if(!pc)continue;
  if(!Number.isFinite(pc.safeMs)){
   bank(wallet,house,now);newDamageClock(pc);
   if(pc.playing&&computerResident(house))startSession(wallet,house,now);
   changed.push(house.id);
  }
  if(pc.construction?.endsAt<=now){
   pc.level=pc.construction.level;delete pc.construction;
   changed.push(house.id);
  }
  const stopAt=computerPlan(house,now).stopAt;
  if(stopAt!==null&&stopAt<=now){bank(wallet,house,now);changed.push(house.id);}
 }
 return changed;
}
function ready(pc){
 if(pc.construction)throw Error('The builders are still working on this computer.');
 if(pc.broken)throw Error('Repair the damaged computer first.');
}
export function placeHouseComputer(wallet,{houseId,cell,rotation=0,sourceHouseId},now){
 const house=houseOnPlot(wallet,houseId),spot=cellPosition(house,cell,rotation);
 if(house.upgrade)throw Error('Finish the house upgrade before furnishing it.');
 if(sourceHouseId!==undefined){
  const source=houseOnPlot(wallet,sourceHouseId);
  if(!source.computer)throw Error('The computer moved. Reopen the house.');
  if(source.computer.construction)throw Error('Finish construction before moving the computer.');
  if(source!==house){
   if(house.computer)throw Error('This house already has a computer.');
   stopHouseSession(source,now,wallet);
   house.computer=source.computer;delete house.computer.resident;delete source.computer;
  }
  Object.assign(house.computer,spot);
 }else{
  if(house.computer)throw Error('This house already has a computer.');
  const limit=computerLimit(wallet.kingdom?.towerLevel,wallet.kingdom);
  if(computerHouses(wallet).length>=limit)
   throw Error(limit===1?'One computer available. Tower Level 3 opens a second slot.':limit===2?'Both computer slots are filled. Tower Level 5 opens a third.':'All computer slots are filled.');
  pay(wallet,computerCost);
  house.computer={...spot,level:1,playing:false,since:now,work:0,stored:0,construction:{level:1,startedAt:now,endsAt:now+computerBuildMs[0]}};
  newDamageClock(house.computer);
 }
 return {houseId,cell,level:house.computer.level};
}
export function assignHouseResident(wallet,{houseId,resident,slot='resident'},now){
 const house=houseOnPlot(wallet,houseId);
 if(slot!=='resident'&&(slot!=='roommate'||houseResidentCapacity(house.level)<2))
  throw Error('This house does not have that resident slot.');
 if(resident!==null){
  if(!arrived(wallet,resident))throw Error('Choose a resident staying in your Kingdom.');
  if(allHouses(wallet).some(other=>other!==house&&houseResidents(other).includes(resident))||
   house[slot==='resident'?'roommate':'resident']===resident)
   throw Error('That resident already has a housing slot.');
 }
 const previous=house[slot]??null;
 if(previous!==resident){
  if(house.computer&&computerResident(house)===previous){
   stopHouseSession(house,now,wallet);delete house.computer.resident;
  }
  if(resident===null)delete house[slot];else house[slot]=resident;
 }
 return {houseId,resident,slot};
}
export function enterHouse(wallet,{houseId,resident},now){
 const house=houseOnPlot(wallet,houseId);
 if(!resident||!arrived(wallet,resident))throw Error('This resident is not staying in your Kingdom.');
 if(houseResidents(house).length>=houseResidentCapacity(house.level)||
  allHouses(wallet).some(home=>houseResidents(home).includes(resident)))return {houseId,resident,claimed:false};
 const slot=house.resident?'roommate':'resident';
 return {...assignHouseResident(wallet,{houseId,resident,slot},now),claimed:true};
}
export function playHouseComputer(wallet,{houseId,playing,resident},now){
 const house=houseOnPlot(wallet,houseId),pc=installed(house);
 if(typeof playing!=='boolean')throw Error('Choose Play GD or Stop playing.');
 if(playing&&(!resident||!houseResidents(house).includes(resident)||!arrived(wallet,resident)))
  throw Error('Assign an available resident to this house first.');
 if(playing){
  ready(pc);
  if(pc.playing&&computerResident(house)!==resident)throw Error('Stop the current player first.');
  if(pc.waitingForClaim||computerPlan(house,now,resident).full)throw Error('Collect the stored Stars first.');
  if(!pc.playing)startSession(wallet,house,now,resident);
 }else stopHouseSession(house,now,wallet);
 return {houseId,playing};
}
export function upgradeHouseComputer(wallet,{houseId},now){
 const house=houseOnPlot(wallet,houseId),pc=installed(house);
 ready(pc);
 if(house.upgrade)throw Error('Finish the house upgrade before starting this one.');
 const next=computerCosts[pc.level],level=pc.level+1;
 if(!next)throw Error('This computer is already at its maximum level.');
 if(next.towerLevel&&(wallet.kingdom.towerLevel||1)<next.towerLevel)throw Error('Requires Tower Level '+next.towerLevel+'.');
 pay(wallet,next);stopHouseSession(house,now,wallet);
 pc.construction={level,startedAt:now,endsAt:now+computerBuildMs[level-1]};
 return {houseId,level};
}
export function repairHouseComputer(wallet,{houseId,at},now){
 const pc=installed(houseOnPlot(wallet,houseId));
 if(!pc.broken||pc.broken.at!==at)throw Error('This repair has already been handled. Reopen the computer.');
 pay(wallet,repairCost(pc.level));delete pc.broken;
 pc.since=now;pc.playing=false;newDamageClock(pc);
 return {houseId,level:pc.level};
}
export function collectHouseStars(wallet,{houseId},now){
 const house=houseOnPlot(wallet,houseId),pc=installed(house),earned=computerPlan(house,now).stored;
 if(!earned)throw Error('The next Star is still in progress.');
 const kingdom=wallet.kingdom,tenths=Math.round((kingdom.stars||0)*10)+earned*10,total=(kingdom.earnedStars||0)+earned;
 if(!Number.isSafeInteger(tenths)||!Number.isSafeInteger(total))throw Error('The Star balance is full.');
 bank(wallet,house,now);pc.stored=0;kingdom.stars=tenths/10;kingdom.earnedStars=total;
 if(pc.waitingForClaim&&computerResident(house)&&!pc.broken&&!pc.construction){
  delete pc.waitingForClaim;startSession(wallet,house,now);
 }
 return {houseId,earned};
}

export function prepareMaxComputer(house,now){
 const pc=house.computer??={cell:1,rotation:0,work:0,stored:0};
 if(pc.broken||!Number.isFinite(pc.safeMs)||!pc.safeMs)newDamageClock(pc);
 delete pc.broken;delete pc.construction;delete pc.waitingForClaim;
 Object.assign(pc,{level:computerCosts.length,playing:false,since:now,calm:false});
}
// Admin action only. Rage changes mood, never the damage clock or Stars.
export function maxResidentRage(wallet,{houseId,resident},now){
 const home=houseOnPlot(wallet,houseId);
 if(!arrived(wallet,resident))throw Error('Choose a current resident.');
 const assigned=housesOf(wallet).find(h=>houseResidents(h).includes(resident));
 if(assigned&&assigned!==home)throw Error('That resident lives in another house.');
 settleHouseComputers(wallet,now);
 const key=actorKey(wallet,resident),pc=home.computer;
 (wallet.kingdom.residentMoods??={})[key]={at:now,value:100,burstUntil:now+4000};
 if(pc?.playing&&pc.actor===key){
  pc.startRage=100;pc.sessionStart=now;
 }
 return {houseId,resident,rage:100};
}
