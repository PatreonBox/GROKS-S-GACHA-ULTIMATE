import {cardShowcaseLimit} from '../web/profile-showcase-rules.js';
import {computerPlan,computerResident,visitorResident} from '../web/kingdom-computer.js';
import {houseResidentCapacity} from '../web/kingdom-house-layout.js';
import {statsFor} from '../web/battle-engine.js';
import {bestFinish} from '../web/card-finishes.js';
import {cardSerials} from '../web/card-serials.js';
import {schools,skillsFor} from '../web/card-skills.js';
import {equippedCube} from '../web/cube-catalog.js';
import {campfirePlan,forgePlan,housePlan,kingdomStats} from '../web/kingdom-rules.js';
import {spikeKind,spikePlan} from '../web/kingdom-defences.js';
import {discoveredVisitors} from './kingdom-visitors.mjs';
import {combatPower} from './player-rankings.mjs';

export function kingdomShowcase(wallet,clock=Date.now()){
 const plot=kingdomStats(wallet,clock);
 const cube=equippedCube(wallet);
 const visitors=discoveredVisitors(wallet,clock).filter(guest=>guest.visiting);
 const residents=new Set(['cube',...visitors.map(guest=>visitorResident(guest.slot))]);
 return {
  clock,cube:cube.id,cubeColors:cube.palette,stars:plot.stars,landLevel:plot.land.level,
  towerLevel:plot.tower.level,construction:plot.tower.construction,removedTrees:plot.removedTrees,trail:plot.trail,
  buildings:plot.buildings.map(({id,x,z,rotation,kind='house',...details})=>{
   const level=kind==='house'?housePlan(details,clock).level:
    kind==='campfire'?campfirePlan(details,clock).level:kind==='forge'?forgePlan(details,clock).level:kind===spikeKind?spikePlan(details,clock).level:1;
   const resident=residents.delete(details.resident)?details.resident:null;
   const roommate=houseResidentCapacity(level)>1&&residents.delete(details.roommate)?details.roommate:null;
   const player=computerResident(details),playing=player&&(player===resident||player===roommate)&&computerPlan(details,clock)?.playing;
   return {
    id,x,z,rotation,kind,level,...(resident?{resident}:{}),...(roommate?{roommate}:{}),
    ...(playing?{computer:{playing:true,resident:player}}:{}),
    ...(details.upgrade?.endsAt>clock?{upgrade:{startedAt:details.upgrade.startedAt,endsAt:details.upgrade.endsAt,level:details.upgrade.level??2},upgradeEndsAt:details.upgrade.endsAt,upgradeLevel:details.upgrade.level??2}:{})
   };
  }),
  visitors:visitors.map(({id,slot,cube,kit,palette,name,arrivedAt})=>({id,slot,cube,kit,palette,name,arrivedAt}))
 };
}

export function showcaseCards(records,wallet){
 const entries=records.filter(card=>card.copies>0&&Array.isArray(card.row)).map(card=>{
  const stats=statsFor(card.row,wallet.training?.[card.id]);
  return {card,stats,power:combatPower(stats)};
 });
 const byId=new Map(entries.map(entry=>[entry.card.id,entry]));
 const pinned=(wallet.showcaseCards||[]).map(id=>byId.get(id)).filter(Boolean);
 const ordered=pinned.length?pinned:entries.sort((a,b)=>b.power-a.power||a.card.id-b.card.id);
 return ordered.slice(0,cardShowcaseLimit).map(cardDetails);
}

function cardDetails({card,power,stats:{attack,maxHp,level,stage,role}}){
 const [id,title,creator]=card.row,kit=skillsFor(card.row),finish=bestFinish(card);
 const serials=cardSerials(card,finish);
 return {
  id,title,creator,difficulty:card.row[6],stars:card.row[7],platformer:card.row[8]==='Platformer',rank:card.row[10]||0,
  finish,power,attack,maxHp,level,stage,role,...(serials.length?{serials}:{}),
  basic:{name:kit.basicName,art:kit.basicArt,detail:schools[kit.basic].text},
  signature:{name:kit.signatureName,art:kit.signatureArt,detail:kit.detail,charge:kit.cost,cooldown:kit.cooldown}
 };
}

export const bestCardShowcase=(records,wallet)=>showcaseCards(records,wallet)[0]??null;
