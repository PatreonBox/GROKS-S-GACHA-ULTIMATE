import {buildingPlacementError,buildingSpecs,kingdomStats,lastLandLevel,maxTowerLevel,forgeLimit,forgePlan,
 houseUpgrades,campfireUpgrades,settleKingdomConstruction} from '../web/kingdom-rules.js';
import {spikeKind,spikeDamage} from '../web/kingdom-defences.js';
import {stopHouseSession,playHouseComputer,visitorResident,computerPlan,collectHouseStars,settleHouseComputers,
 setComputerRage,prepareMaxComputer} from '../web/kingdom-computer.js';
import {availableVisitorSlots,visitorEligible} from '../web/kingdom-visitor-catalog.js';
import {settleKingdomVisitors} from './kingdom-visitors.mjs';

// Prefer the current layout. Move only if a larger footprint no longer fits.
function place(building,placed,plot,primary){
 const fits=spot=>!buildingPlacementError(placed,spot,plot.land.bounds,plot.trees);
 const at=(x,z)=>({...building,x,z,rotation:0});
 if(!fits(building)){
  let spot=at(...primary);
  if(!fits(spot)){
   spot=null;
   for(let radius=3;!spot&&radius<36;radius++){
    for(let i=-radius;!spot&&i<=radius;i++){
     spot=[at(i,-radius),at(i,radius),at(-radius,i),at(radius,i)].find(fits);
    }
   }
  }
  if(!spot)throw Error('No safe building position found.');
  Object.assign(building,spot);
 }
 placed.push(building);
}

export function maxKingdom(wallet,now){
 const kingdom=wallet.kingdom??={};
 settleKingdomConstruction(wallet,now);
 kingdom.towerLevel=maxTowerLevel;
 kingdom.landLevel=lastLandLevel;
 kingdom.trailerMode=true;
 delete kingdom.towerConstruction;
 const plot=kingdomStats(wallet,now),placed=[];
 const targets=[
  ['houses','house',plot.tower.limit,houseUpgrades.length+1,[[-7,-7],[0,-7],[7,-7],[8,0]]],
  ['forges','forge',forgeLimit(maxTowerLevel),2,[[-8,-1],[-8,4]]],
  ['gemMines','gem-mine',1,1,[[3.5,0]]],
  ['campfires','campfire',1,campfireUpgrades.length+1,[[0,4]]],
  ['defences',spikeKind,plot.tower.defenceLimit,spikeDamage.length,[[-10,8],[-4,8],[4,8],[10,8]]]
 ];
 const storage=kingdom.storage??=[];
 for(const [field,kind,cap,level,positions] of targets){
  const records=kingdom[field]??=[];
  while(records.length<cap){
   const index=storage.findIndex(b=>(b.kind||'house')===kind);
   const item=index<0?{id:crypto.randomUUID(),kind,price:buildingSpecs[kind].price,builtAt:now}:storage.splice(index,1)[0];
   if(kind==='forge'||kind==='gem-mine')item.collectedAt=now;
   records.push(item);
  }
  for(const [i,item] of records.entries()){
   if(kind==='forge'){
    item.storedMana=forgePlan(item,now).stored;item.collectedAt=now;
   }
   if(kind==='house')stopHouseSession(item,now,wallet);
   delete item.upgrade;
   Object.assign(item,{kind,level});
   place(item,placed,plot,positions[i]||[0,0]);
  }
 }
 const {stars,houses}=kingdomStats(wallet,now);
 const schedule=kingdom.visitorSchedule??=[];
 for(const slot of availableVisitorSlots){
  if(visitorEligible(slot,stars,kingdom.earnedStars||0))schedule[slot.slot]=Math.min(schedule[slot.slot]??now,now);
 }
 settleKingdomVisitors(wallet,now);
 const residents=new Set(['cube',...kingdom.stayingVisitorSlots.map(visitorResident)]);
 // Fill the desks first and keep each resident in their own house where possible.
 for(const home of houses){
  if(!home.resident&&home.roommate){home.resident=home.roommate;delete home.roommate}
  if(home.resident)residents.delete(home.resident);
 }
 for(const home of houses){
  if(!home.resident){
   const next=residents.values().next().value;
   if(!next)throw Error('Not enough available residents.');
   for(const other of houses)if(other.roommate===next)delete other.roommate;
   home.resident=next;residents.delete(next);
  }
  prepareMaxComputer(home,now,kingdom.rageEnabled!==false);
  const args={houseId:home.id};
  if(computerPlan(home,now).full)collectHouseStars(wallet,args,now);
  playHouseComputer(wallet,{...args,resident:home.resident,playing:true},now);
 }
 return {buildings:placed.length,computers:houses.length};
}

export function toggleKingdomRage(wallet,enabled,now){
 if(typeof enabled!=='boolean')throw Error('Choose whether to allow rage.');
 settleHouseComputers(wallet,now);
 setComputerRage(wallet,enabled,now);
 return {enabled};
}
