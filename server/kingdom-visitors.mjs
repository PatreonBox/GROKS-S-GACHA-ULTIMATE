import {kingdomDefences,kingdomHouses,kingdomHousingCapacity,kingdomRating,housePlan} from '../web/kingdom-rules.js';
import {computerResident,stopHouseSession,visitorResident} from '../web/kingdom-computer.js';
import {houseResidentCapacity} from '../web/kingdom-house-layout.js';
import {availableVisitorSlots,visitorEligible} from '../web/kingdom-visitor-catalog.js';
import {kingdomCreators} from './kingdom-creator-catalog.mjs';

const visitWindow=3_000_000;
function hash(value){
 let result=2166136261;
 for(const char of value)result=Math.imul(result^char.charCodeAt(0),16777619);
 return result>>>0;
}

function firstArrival(seed,slot,start){
 for(let cycle=0;cycle<=5;cycle++){
  const key=seed+':'+slot+':'+cycle;
  if((slot===0&&cycle===0)||cycle===5||hash(key)%100<55)
   return start+cycle*visitWindow+600_000+hash(key+':time')%1_200_001;
 }
}

function visitorPlan(wallet,now,newEligibility=false){
 const houses=kingdomHouses(wallet),prior=wallet.kingdom?.visitorSchedule;
 const schedule=prior?.slice()??[],rating=kingdomRating(houses,now,kingdomDefences(wallet));
 const capacity=Math.max(0,kingdomHousingCapacity(houses,now)-1);
 const lifetimeStars=wallet.kingdom?.earnedStars||0;
 const residences=houses.toSorted((a,b)=>(a.builtAt||0)-(b.builtAt||0));
 const seed=residences[0]?.id||'kingdom',eligible=availableVisitorSlots.filter(spec=>visitorEligible(spec,rating,lifetimeStars));
 const eligibleSlots=new Set(eligible.map(spec=>spec.slot));
 let nextAt=null;
 for(const {slot,stars,earnedStars} of availableVisitorSlots){
  const known=schedule[slot],canArrive=eligibleSlots.has(slot);
  if(!canArrive){
   if(known>now)schedule[slot]=null;
   continue;
  }
  if(known==null){
   const home=residences[Math.min(residences.length-1,Math.ceil(stars/.30-1e-6)-1)];
   // Calendar progress from older houses remains relevant for the basic rating-only guests.
   const start=prior||newEligibility||earnedStars?now:home?.builtAt;
   schedule[slot]=start===undefined?0:firstArrival(seed,slot,start);
  }
  if(schedule[slot]>now&&(nextAt===null||schedule[slot]<nextAt))nextAt=schedule[slot];
 }
 // A working resident keeps their seat while they still meet the requirements. Vacancies
 // favor the highest requirement so stronger arrivals can live in a small Kingdom.
 const working=new Set(houses.filter(h=>h.computer?.playing||h.computer?.waitingForClaim).map(computerResident));
 const staying=eligible.filter(({slot})=>schedule[slot]!=null&&schedule[slot]<=now)
  .sort((a,b)=>Number(working.has(visitorResident(b.slot)))-Number(working.has(visitorResident(a.slot)))||b.stars-a.stars||a.slot-b.slot)
  .slice(0,capacity).map(({slot})=>slot).sort((a,b)=>a-b);
 return {houses,schedule,eligibleSlots,staying,nextAt};
}

export function settleKingdomVisitors(wallet,now,newEligibility=false){
 const kingdom=wallet.kingdom;
 if(!kingdom)return false;
 const {houses,schedule,staying}=visitorPlan(wallet,now,newEligibility);
 let changed=JSON.stringify(kingdom.visitorSchedule)!==JSON.stringify(schedule)||
  JSON.stringify(kingdom.stayingVisitorSlots)!==JSON.stringify(staying);
 kingdom.visitorSchedule=schedule;kingdom.stayingVisitorSlots=staying;
 const allowed=new Set(['cube',...staying.map(visitorResident)]),assigned=new Set();
 for(const house of houses){
  const capacity=houseResidentCapacity(housePlan(house,now).level),player=computerResident(house);
  const slots=capacity===2?['resident','roommate']:['resident'];
  const keep=new Set();
  for(const field of slots){
   const id=house[field];
   if(!id||!allowed.has(id)||assigned.has(id))continue;
   keep.add(field);assigned.add(id);
  }
  const playerKeepsHome=slots.some(field=>keep.has(field)&&house[field]===player);
  if(house.computer&&player&&!playerKeepsHome){
   stopHouseSession(house,now,wallet);delete house.computer.resident;changed=true;
  }
  for(const field of ['resident','roommate']){
   if(house[field]&&!keep.has(field)){delete house[field];changed=true;}
  }
 }
 return changed;
}

export function kingdomVisitors(wallet,now=Date.now()){
 const {schedule,eligibleSlots,staying,nextAt}=visitorPlan(wallet,now);
 const active=new Set(staying);
 const visitors=availableVisitorSlots.filter(({slot})=>schedule[slot]!=null&&schedule[slot]<=now).map(({slot,skillBonus})=>({
  ...kingdomCreators[slot],slot,skillBonus,arrivedAt:schedule[slot],
  visiting:active.has(slot),eligible:eligibleSlots.has(slot)
 }));
 return {discoveredVisitors:visitors,visitorRefreshAt:nextAt};
}

export const discoveredVisitors=(wallet,now)=>kingdomVisitors(wallet,now).discoveredVisitors;
