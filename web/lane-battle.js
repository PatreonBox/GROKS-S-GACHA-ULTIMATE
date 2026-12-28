import {impossibleCategory} from './impossible-cards.js';
import {arenaSkillsFor,skillsFor} from './card-skills.js';
import {equipEncounterAbility,armyEncounterVersion} from './army-encounters.js';
import {armyStats,lanePeriod,resolveLaneMove} from './army-battle.js';
import {armySeries,armyTrialIds,beginArmyRun,findArmySeries,seriesUnlocked} from './army-trilogy.js';
import {difficulties} from './drop-access.js';

// The opening AlterGame stage teaches Easy. Subsequent groups use the
// existing strength bands, including Hexagon Hyperdrive as the Normal opener.
export const laneTier=series=>series.challenge.order===1?1:series.challenge.tier;
export function laneGroups(wallet){
 let open=true;
 return Array.from({length:10},(_,i)=>{
  const tier=i+1,list=armySeries.filter(s=>laneTier(s)===tier);
  const complete=list.filter(s=>(wallet?.armySeries?.[s.key]&7)===7).length;
  const needed=Math.ceil(list.length*.3);
  const group={tier,list,complete,needed,open};
  open=open&&complete>=needed;
  return group;
 });
}
export const laneUnlocked=(wallet,series,chapter)=>seriesUnlocked(wallet,series.key,chapter)&&laneGroups(wallet)[laneTier(series)-1].open;

// Follow the actual unlock rule, including partial trilogies and optional replays.
export function nextArmyStage(wallet,current){
 const groups=laneGroups(wallet),tier=laneTier(current);
 function next(series){
  const chapter=series.stages.findIndex((_,i)=>!((wallet?.armySeries?.[series.key]||0)&(1<<i)));
  if(chapter>=0&&seriesUnlocked(wallet,series.key,chapter))return {series,chapter,tier:laneTier(series)};
 }
 if(!groups[tier-1].open)return;
 const stage=next(current);
 if(stage)return stage;
 const eligible=groups.filter(g=>g.open&&g.complete<g.list.length);
 // When a difficulty opens, show its first unfinished trilogy. If still
 // short of the threshold, stay in this group. Never recommend a locked tab.
 const group=eligible.find(g=>g.tier>tier)||eligible.find(g=>g.tier===tier)||eligible.at(-1);
 if(!group)return;
 const options=group.list.filter(s=>(wallet?.armySeries?.[s.key]&7)!==7);
 return next(options.find(s=>wallet?.armySeries?.[s.key]&7)||options[0]);
}

export const laneHz=20, laneLength=1920, laneTimeout=laneHz*210, flowSlot=10;
// Server and client replay the exact economy captured when the run started.
export const laneVersion=8;
// Range still controls movement and target selection. Styles specialize each basic move.
// Replays carry their rule version so a deployment never changes a battle in progress.
export const armyStyles={
 shatter:['Sunderer','+10% march speed',{speed:1.10}],
 lance:['Lancer','+9% reach',{reach:1.09}],
 siphon:['Field Medic','8% faster respawn',{cooldown:.92}],
 chain:['Arclight','+5% reach, +4% march speed',{reach:1.05,speed:1.04}],
 ward:['Bulwark','+6% reach, 3% faster respawn',{reach:1.06,cooldown:.97}],
 rupture:['Scout','+14% march speed',{speed:1.14}],
 surge:['Vanguard','+8% march speed, 4% faster respawn',{speed:1.08,cooldown:.96}],
 vortex:['Hexer','+4% reach, 5% faster respawn',{reach:1.04,cooldown:.95}]
};
const orderLimit=version=>version>=5?2000:300;
const bank={
 caps:[550,1100,1750,2450,3300,4250,5500],
 rates:[70,90,115,145,180,220,260],
 costs:[280,540,860,1250,1740,2350]
};
const oldBank={
 caps:[450,950,1650,2450,3300,4250,5500],
 rates:[44,62,83,110,145,185,235],
 costs:[380,725,1210,1720,2300,3050]
};
const bankFor=version=>version>=8?bank:oldBank;
export const startCash=(version=laneVersion)=>version>=8?bank.caps[0]:version===1?350:version===2?225:300;
export const cashPerSecond=(level,version=laneVersion)=>version>=5?bankFor(version).rates[level-1]:version===1?40+18*(level-1):version===2?40+20*(level-1):80+35*(level-1);
export const flowCost=(level,version=laneVersion)=>level>=7?Infinity:version>=5?bankFor(version).costs[level-1]:version===1?110+level*85:version===2?130+80*(level-1):200+115*(level-1);
export const cashLimit=(level,version=laneVersion)=>version===1?1700+level*400:version===2?275+200*(level-1):version===3?6000:bankFor(version).caps[level-1];
export function requiredFlow(cost,version){
 let level=1;
 while(level<7&&cost>cashLimit(level,version))level++;
 return level;
}
// A collection containing only expensive Demons still needs an opener.
// Trial prints exist only in the battle roster, never in the inventory.
export function armyTrialSlots(owned,wallet,now){
 const healthy=id=>(wallet.injuries?.[id]||0)<=now;
 if(!owned.length)return armyTrialIds;
 const available=owned.filter(c=>healthy(c.id));
 if(!available.length||available.some(c=>{
  const tier=difficulties.indexOf(c.row[6]);
  return tier>=0&&tier<=5;
 }))return [];
 return armyTrialIds.filter(id=>healthy(id)&&!owned.some(c=>c.id===id)).slice(0,1);
}
// Each base print has stable handling, even across reconnects.
function pricePrint(row,stats,premium,version){
 const {tier,level,style}=stats;
 const vault=row[6]===impossibleCategory;
 const rank=Math.max(1,row[10]||2000),ranged=style==='Ranged';
 const seed=Math.imul(row[0],2654435761)>>>0;
 const handling=seed%17;
 const ranked=tier===10?Math.round(1200*Math.max(0,1-Math.log10(rank)/3.2)):0;
 const price=vault?4000+(10-Math.min(10,rank))*52+10*(level-1):
  [100,135,185,250,330,430,550,700,880,1090,1370][tier]+
  (6+tier*2)*(level-1)+ranked+handling*3+(ranged?25:0);
 // Training a non-Demon should never remove a player's opening defender.
 const cost=Math.min(version>=8&&tier<=5?startCash(version):Infinity,5*Math.round((price+premium)/5));
 const cooldown=2*Math.round(14+cost/28+(ranged?4:0)+((seed>>>8)%13));
 return {cost,cooldown};
}
// Player-only bonuses. The enemy roster still uses its own stage scaling.
// Each entry is [minimum Flow, HP %, attack %].
const demonBonuses=[[2,8,8],[2,18,18],[2,32,32],[3,50,50]];
function eliteBoost(row,tier,version){
 if(version>=8){
  if(row[6]===impossibleCategory)return [7,160,165];
  if(tier<10)return demonBonuses[tier-6]||[1,0,0];
  const rank=row[10]>0?row[10]:Infinity;
  return rank<=10?[6,140,145]:rank<=150?[5,130,135]:[4,120,125];
 }
 if(row[6]===impossibleCategory)return [7,10,15];
 if(row[6]!=='Extreme Demon')return [1,0,0];
 const rank=row[10]>0?row[10]:Infinity;
 return rank<=10?[6,8,12]:rank<=150?[5,5,8]:[4,3,5];
}
export function laneCard(card,version=laneVersion,player=true){
 const {row,training,finish,condition}=card;
 const kit=version>=5&&(row[6]==='Extreme Demon'||row[6]===impossibleCategory)?arenaSkillsFor(row,0,false):skillsFor(row);
 const stats=armyStats(row,training,kit,undefined,finish,condition);
 if(version!==1&&card.statReference){
  const reference=armyStats(card.statReference,training);
  stats.maxHp=reference.maxHp;stats.attack=reference.attack;
 }
 const {tier,level,style}=stats,ranged=style==='Ranged';
 // Keep level and rating costs linear even for vault cards. Compress the
 // arena stat curve so trained units can still be stopped by a group.
 const rarity=row[6]==='Impossible Demon'?5:tier===10&&row[10]>0?Math.max(0,4-Math.floor(Math.log10(row[10]+1))):0;
 const grade=Math.max(.25,Math.log2(stats.maxHp/420));
 const power=(1+.32*grade+.12*(level-1))*(version>=3&&row[6]===impossibleCategory?1.18:1);
 const oldCooldown=36+tier*6+Math.floor((level-1)*1.5);
 const premium=version===1?0:(finish==='antimatter'?30:finish==='holo'?15:0);
 const vault=version!==1&&row[6]===impossibleCategory?Math.max(0,61-Math.max(1,row[10]||1)):0;
 const oldCost=80+45*tier+12*(level-1)+60*rarity+premium+vault;
 const {cost,cooldown}=version>=3?pricePrint(row,stats,premium,version):{cost:oldCost,cooldown:oldCooldown};
 const hp=Math.round((ranged?155:239)*power),attack=Math.round((ranged?51:43)*(power+Math.log2(stats.attack/stats.maxHp*3.2)*.38));
 const unit={id:row[0],name:row[1],row,art:kit.basicArt,finish,condition,edition:card.edition,paper:card.paper,tier,level,style,cost,cooldown,hp,maxHp:hp,attack,
  speed:3.8+(row[0]%7)*.25,reach:version===1?(ranged?215:53):(ranged?278:122),period:ranged?27:21};
 const [minimum,hpBonus,attackBonus]=version>=6&&player?eliteBoost(row,tier,version):[1,0,0];
 unit.flow=Math.max(minimum,requiredFlow(cost,version));
 if(attackBonus){
  unit.hp=unit.maxHp=Math.round(hp*(100+hpBonus)/100);
  unit.attack=Math.round(attack*(100+attackBonus)/100);
  unit.boost={hp:hpBonus,attack:attackBonus};
 }
 if(version>=5){
  Object.assign(unit,{kit,role:stats.role,ready:0,next:0,locked:0,kills:0,y:0,vx:0,vy:0,shield:0});
  unit.period=Math.round(lanePeriod(unit)*laneHz);
  if(version>=7&&player&&armyStyles[kit.basic]){
   const [name,perk,bonus]=armyStyles[kit.basic];
   unit.combatStyle=name;
   unit.stylePerk=perk;
   unit.speed*=bonus.speed??1;
   unit.reach=Math.round(unit.reach*(bonus.reach??1));
   unit.cooldown=Math.round(unit.cooldown*(bonus.cooldown??1));
  }
 }
 return unit;
}
export function makeLane(run){
 const series=findArmySeries(run.seriesKey);
 const difficulty=series?laneTier(series):run.tier;
 const towerLevel=Math.min(5,Math.max(1,run.towerLevel||1));
 const base=(x,hp)=>({x,hp,maxHp:hp,hit:0});
 const version=run.laneVersion??laneVersion;
 // Stacked late waves hit together. Spread out their arrival so a cheaper
 // line can buy time for a trained damage dealer.
 const spacing=version>=3?Math.max(0,difficulty-5):0;
 const pressure=(.68+.055*difficulty+.105*run.chapter+(series?.challenge.fraction||0)*.3)*(1-spacing*(.038+.009*run.chapter));
 // Leave time to fund a front line. The first three Demon supports ramp
 // up to full strength, while early groups get a gentler stage multiplier.
 const stageScale=version>=8 ? .83+.017*difficulty : 1;
 const openingRelief=version>=8?Math.max(0,difficulty-6)*.025:0;
 const waveGap=Math.round((5.75-.12*difficulty-.1*run.chapter)*laneHz);
 const firstWave=(3+Math.max(0,difficulty-5))*laneHz;
 const deck=run.players.map(card=>laneCard(card,version));
 const enemies=run.rivals.map((card,i)=>{
  const boss=i===run.rivals.length-1,unit=laneCard(card,version,false);
  const strength=pressure*stageScale*(boss?1:1-Math.max(0,3-i)*openingRelief);
  const hp=Math.round(unit.hp*strength*(boss?2.55:1));
  return {...unit,hp,maxHp:hp,boss,side:1,x:laneLength-40,speed:unit.speed*.79,
   attack:Math.round(unit.attack*strength*(boss?1.36:.94)),timer:0,hit:0,
   spawn:(version>=8?firstWave+i*waveGap:12+i*(100-4*difficulty+spacing*5))+(boss?26:0)};
 });
 const s={id:run.id,tick:0,series,difficulty,chapter:run.chapter,towerLevel,status:'fighting',orders:[],
  version,cash:startCash(version),flow:1,ready:deck.map(()=>0),deck,enemies,units:[],next:0,
  towers:[base(0,1700+550*(towerLevel-1)),base(laneLength,740+220*difficulty+225*run.chapter)],
  effects:[],kills:0};
 if(version>=5){
  const captain=enemies.at(-1),ability=series?.stages[run.chapter].ability;
  if(ability){
   equipEncounterAbility(captain,ability,run.chapter);
   captain.reach=captain.style==='Melee'?122:278;
   captain.period=Math.round(lanePeriod(captain)*laneHz);
  }
  // Snapshot before any combat. Every following wave starts at full health
  // with no inherited statuses, cooldowns or bounties from the first wave.
  Object.assign(s,{flowReady:(version>=8?3:5)*laneHz,templates:enemies.map(e=>({...e})),extra:[],
   nextBoss:captain.spawn,bossInterval:(28-Math.min(10,difficulty)-2*run.chapter)*laneHz,
   nextFoot:captain.spawn+5*laneHz,footIndex:0,bosses:0});
  if(version>=8)Object.assign(s,{waveGap,regularLimit:difficulty<=5?3:4});
 }
 return s;
}
export function canOrder(s,slot){
 if(s.status!=='fighting'||s.orders.length>=orderLimit(s.version)||!Number.isInteger(slot))return false;
 if(slot===flowSlot)return (s.version<5||s.tick>=s.flowReady)&&s.cash>=flowCost(s.flow,s.version);
 return slot>=0&&slot<s.deck.length&&s.ready[slot]<=s.tick&&s.cash>=s.deck[slot].cost&&s.deck[slot].flow<=s.flow&&s.deck[slot].cost<=cashLimit(s.flow,s.version)&&s.units.length<20;
}
export function laneOrder(s,slot){
 if(!canOrder(s,slot))return false;
 if(slot===flowSlot){
  s.cash-=flowCost(s.flow,s.version);
  if(s.version>=5)s.flowReady=s.tick+(s.version>=8?4+s.flow:6+2*s.flow)*laneHz;
  s.flow++;
 }
 else{
  const card=s.deck[slot];
  s.cash-=card.cost;s.ready[slot]=s.tick+card.cooldown;
  s.units.push({...card,x:40,side:0,timer:0,hit:0,slot});
 }
 s.orders.push([s.tick,slot]);
 return true;
}
export function stepLane(s,animate=false){
 if(s.status!=='fighting')return;
 s.tick++;
 s.cash=Math.min(cashLimit(s.flow,s.version),s.cash+cashPerSecond(s.flow,s.version)/laneHz);
 const next=s.enemies[s.next];
 if(s.version<8&&next&&s.tick>=next.spawn)s.next++;
 if(s.version>=5)return stepSiege(s,animate);
 if(animate)s.effects=s.effects.filter(f=>s.tick-f.at<9);
 const rivals=s.enemies.slice(0,s.next).filter(e=>e.hp>0);
 // On the shared lane, every ready unit chooses its target before damage
 // lands. Lethal blows can trade and a downed card pays out only once.
 const strikes=[];
 function strike(u,target,tower){
    u.timer=u.period;
    u.fire=s.tick;
    const alive=target.hp>0;
    target.hit=s.tick;
    const advantage=target.tier==null?0:(u.tier-target.tier)*.043+((u.level||1)-(target.level||1))*.006;
    const damage=Math.round(u.attack*(1+Math.max(-.45,Math.min(.45,advantage))));
    target.hp=Math.max(0,target.hp-damage);
    if(alive&&!target.hp&&target.side===1){
     s.kills++;
     s.cash=Math.min(cashLimit(s.flow,s.version),s.cash+65+9*target.tier);
    }
    const signature=u.boss&&s.tick>=(u.nextSignature||0)&&s.series?.stages[s.chapter].ability;
    if(signature)u.nextSignature=s.tick+Math.round(signature.cooldown*laneHz);
    if(animate)s.effects.push({source:u,victim:target,at:s.tick,from:u.x,to:target.x,side:u.side,damage,
     sourceCard:u.id,art:signature?.art||u.art,signature:signature?.name,
     ranged:u.style==='Ranged',boss:!!u.boss,ko:alive&&!target.hp,tower:target===tower,
     bounty:alive&&!target.hp&&target.side===1?65+9*target.tier:0});
 }
 const fight=(party,opponents,dir)=>{
  let leader=null;
  for(const u of party){
   if(!u.hp)continue;
   if(u.timer)u.timer--;
   const tower=s.towers[1-u.side];
   let target=tower;
   for(const other of opponents)if(other.hp&&(other.x-target.x)*dir<0)target=other;
   const dist=(target.x-u.x)*dir;
   if(dist>u.reach){
    // Retain the previous formation spacing only for old replays.
    const limit=s.version<3&&leader?Math.max(0,(leader.x-u.x)*dir-(s.version===1?35:101)):Infinity;
    u.x+=dir*Math.min(u.speed,dist-u.reach,limit);
   }else if(!u.timer&&!(target===s.towers[1]&&s.next<s.enemies.length)){
    if(s.version>=3)strikes.push([u,target,tower]);
    else strike(u,target,tower);
   }
   leader=u;
  }
 };
 // Front-to-back order with separate files for close and long range cards
 // allows the vanguard to pass ranged cards when a formation stalls.
 const side=(party,other,dir)=>{
  party.sort((a,b)=>(b.x-a.x)*dir);
  if(s.version>=3)return fight(party,other,dir);
  fight(party.filter(u=>u.reach<100),other,dir);
  fight(party.filter(u=>u.reach>=100),other,dir);
 };
 side(s.units,rivals,1);
 side(rivals,s.units,-1);
 for(const args of strikes)strike(...args);
 s.units=s.units.filter(u=>u.hp);
 if(!s.towers[0].hp)s.status='lost';
 else if(!s.towers[1].hp&&s.kills===s.enemies.length)s.status='won';
 else if(s.tick>=laneTimeout)s.status='draw';
}
export function recoverLane(run,orders,ticks){
 const version=run.laneVersion??laneVersion;
 if(!Number.isSafeInteger(ticks)||ticks<0||(version<5&&ticks>laneTimeout)||!Array.isArray(orders)||orders.length>orderLimit(version))
  throw Error('Invalid Army replay.');
 const s=makeLane(run);
 let i=0;
 for(;;){
  while(i<orders.length&&orders[i]?.[0]===s.tick){
   const command=orders[i++];
   if(!Array.isArray(command)||command.length!==2||!laneOrder(s,command[1]))throw Error('Invalid deployment or cash order.');
  }
  if(s.tick===ticks)break;
  if(s.status!=='fighting')throw Error('This battle already ended.');
  stepLane(s);
 }
 if(i!==orders.length)throw Error('Invalid Army timeline.');
 return s;
}

export function replayLane(run,orders,ticks,withdrawn,now){
 if(typeof withdrawn!=='boolean'||ticks*1000/laneHz>now-run.started+500)throw Error('This Army result cannot be verified.');
 const s=recoverLane(run,orders,ticks);
 if(withdrawn&&s.status==='fighting')s.status='retreated';
 if(s.status==='fighting')throw Error('Finish the Army battle first.');
 const battle=beginArmyRun(run);
 battle.status=s.status;
 if(s.version>=5){
  battle.towerDestroyed=s.status==='won'&&s.towers[1].hp===0;
  battle.laneKills=s.kills;
 }
 battle.teams[1].forEach((unit,i)=>{if(!s.enemies[i].hp)unit.hp=0});
 return battle;
}

export function activeRivals(s){
 return s.enemies.slice(0,s.next).concat(s.extra||[]).filter(u=>u.hp>0);
}
// A full lane pauses the opening queue. Never release the backlog in a burst.
// After the first wave, both kinds of reinforcement share a minimum spawn gap.
function advanceWave(s,spawn){
 const next=s.enemies[s.next];
 if(next&&s.tick<next.spawn)return;
 const boss=next?next.boss:s.nextBoss!==null&&s.tick>=s.nextBoss;
 if(!next&&!boss){
  if(s.tick<s.nextFoot||s.templates.length===1)return;
  // Leave the last three seconds clear without delaying the announced return.
  if(s.nextBoss!==null&&s.nextBoss-s.tick<3*laneHz)return;
 }
 if(!boss&&activeRivals(s).filter(u=>!u.boss).length>=s.regularLimit){
  if(next){
   for(let i=s.next;i<s.enemies.length;i++)s.enemies[i].spawn+=laneHz;
   s.nextBoss+=laneHz;
  }else s.nextFoot=s.tick+laneHz;
  return;
 }
 if(next)s.next++;
 else if(boss)spawn(s.templates.at(-1));
 else spawn(s.templates[s.footIndex++%(s.templates.length-1)]);
 s.nextFoot=s.tick+s.waveGap;
 if(boss){
  s.bosses++;
  s.lastBoss=s.tick;
  s.nextBoss=null;
 }
}
function reinforce(s){
 s.extra=s.extra.filter(u=>u.hp>0);
 const spawn=template=>{
  const power=1+Math.max(0,s.tick/laneHz-180)/40;
  s.extra.push({...template,spawn:s.tick,attack:Math.round(template.attack*power)});
 };
 if(s.version>=8)return advanceWave(s,spawn);
 // Older runs allowed overlapping bosses on independent clocks.
 if(s.tick>=s.nextBoss){
  if(s.bosses)spawn(s.templates.at(-1));
  s.bosses++;
  s.lastBoss=s.tick;
  s.nextBoss+=s.bossInterval;
 }
 if(s.tick>=s.nextFoot&&s.templates.length>1){
  spawn(s.templates[s.footIndex++%(s.templates.length-1)]);
  s.nextFoot+=Math.round((5.5-.12*s.difficulty-.25*s.chapter)*laneHz);
 }
}
function stepSiege(s,animate){
 reinforce(s);
 if(animate)s.effects=s.effects.filter(f=>s.tick-f.at<(f.signature?21:12));
 const teams=[s.units,activeRivals(s)],strikes=[],time=s.tick/laneHz;
 for(const [side,team] of teams.entries()){
  const dir=side?-1:1;
  team.sort((a,b)=>(b.x-a.x)*dir);
  team.forEach((u,i)=>{u.index=i});
 }
 for(const [side,team] of teams.entries()){
  const tower=s.towers[1-side],dir=side?-1:1,other=teams[1-side];
  for(const u of team){
   if(u.timer>0)u.timer--;
   if(time<u.next)continue;
   // Once in range of a tower, a newly spawned defender cannot make it invulnerable.
   let target=tower;
   if((tower.x-u.x)*dir>u.reach){
    for(const foe of other)if((foe.x-u.x)*dir>=0&&(target.x-foe.x)*dir>0)target=foe;
   }
   const dist=(target.x-u.x)*dir;
   if(dist>u.reach)u.x+=dir*Math.min(u.speed,dist-u.reach);
   else if(!u.timer)strikes.push({u,target,tower:target===tower});
  }
 }
 const battle={teams,time,lane:true,encounterVersion:armyEncounterVersion,tacticsVersion:0,random:()=>.5};
 for(const {u,target,tower} of strikes){
  if(!target.hp)continue;
  u.timer=u.period;u.fire=s.tick;
  const base={source:u,at:s.tick,from:u.x,side:u.side,sourceCard:u.id,ranged:u.style==='Ranged',boss:!!u.boss};
  if(tower){
   const damage=Math.min(target.hp,u.attack);
   target.hit=s.tick;target.hp-=damage;
   if(animate)s.effects.push({...base,to:target.x,damage,art:u.art,tower:true,ko:!target.hp});
   continue;
  }
  const tierEdge=s.version>=8 ? .06 : .043;
  battle.advantage=1+Math.max(-.45,Math.min(.45,(u.tier-target.tier)*tierEdge+(u.level-target.level)*.006));
  const {event,events}=resolveLaneMove(u,target,battle);
  let named=event.signature?event.name:null;
  for(const e of events){
   if(e.kind==='ko'){
    if(e.target.side===1){
     if(s.version>=8&&e.target.boss)s.nextBoss=s.tick+s.bossInterval;
     s.kills++;
     s.cash=Math.min(cashLimit(s.flow,s.version),s.cash+65+9*e.target.tier);
    }
   }else if(e.kind==='hit'){
    e.target.hit=s.tick;
    if(animate)s.effects.push({...base,victim:e.target,to:e.x,damage:e.amount,art:e.art,signature:named,visual:event.visual,
     scene:event.scene,slot:event.moveSlot,cinematic:event.cinematic,seed:event.seed,shield:e.shield,ko:!e.target.hp&&e.amount>0,bounty:!e.target.hp&&e.target.side===1?65+9*e.target.tier:0});
    named=null;
   }else if(animate){
    const label=e.kind==='heal'?'+'+e.amount+' HP':e.kind==='shield'?'+'+e.amount+' Shield':e.name;
    if(label)s.effects.push({...base,to:e.unit.x,side:e.unit.side,label,kind:e.kind});
   }
  }
 }
 s.units=s.units.filter(u=>u.hp);
 if(!s.towers[0].hp)s.status='lost';
 else if(!s.towers[1].hp)s.status='won';
}
