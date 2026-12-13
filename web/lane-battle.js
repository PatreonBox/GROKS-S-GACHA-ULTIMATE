import {impossibleCategory} from './impossible-cards.js';
import {skillsFor} from './card-skills.js';
import {armyStats} from './army-battle.js';
import {armySeries,beginArmyRun,findArmySeries,seriesUnlocked} from './army-trilogy.js';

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

export const laneHz=20, laneLength=1920, laneTimeout=laneHz*210, flowSlot=10;
// Server and client replay the exact economy captured when the run started.
export const startCash=version=>version===1?350:225;
export const cashPerSecond=(level,version)=>version===1?40+18*(level-1):40+20*(level-1);
export const flowCost=(level,version)=>level>=7?Infinity:version===1?110+level*85:130+80*(level-1);
export const cashLimit=(level,version)=>version===1?1700+level*400:275+200*(level-1);
export function requiredFlow(cost,version){
 let level=1;
 while(level<7&&cost>cashLimit(level,version))level++;
 return level;
}
export function laneCard(card,version=2){
 const {row,training,finish,condition}=card;
 const kit=skillsFor(row);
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
 const power=1+.32*grade+.12*(level-1);
 const cooldown=36+tier*6+Math.floor((level-1)*1.5);
 const premium=version===1?0:(finish==='antimatter'?30:finish==='holo'?15:0);
 const vault=version!==1&&row[6]===impossibleCategory?Math.max(0,61-Math.max(1,row[10]||1)):0;
 const cost=80+45*tier+12*(level-1)+60*rarity+premium+vault;
 const hp=Math.round((ranged?155:239)*power),attack=Math.round((ranged?51:43)*(power+Math.log2(stats.attack/stats.maxHp*3.2)*.38));
 return {id:row[0],name:row[1],row,art:kit.basicArt,finish,condition,edition:card.edition,paper:card.paper,tier,level,style,cost,cooldown,hp,maxHp:hp,attack,
  speed:3.8+(row[0]%7)*.25,reach:version===1?(ranged?215:53):(ranged?278:122),period:ranged?27:21};
}
export function makeLane(run){
 const series=findArmySeries(run.seriesKey);
 const difficulty=series?laneTier(series):run.tier;
 const towerLevel=Math.min(5,Math.max(1,run.towerLevel||1));
 const base=(x,hp)=>({x,hp,maxHp:hp,hit:0});
 const pressure=.68+.055*difficulty+.105*run.chapter+(series?.challenge.fraction||0)*.3;
 const version=run.laneVersion??2;
 const deck=run.players.map(card=>laneCard(card,version));
 const enemies=run.rivals.map((card,i)=>{
  const boss=i===run.rivals.length-1,unit=laneCard(card,version);
  const hp=Math.round(unit.hp*pressure*(boss?2.55:1));
  return {...unit,hp,maxHp:hp,boss,side:1,x:laneLength-40,speed:unit.speed*.79,
   attack:Math.round(unit.attack*pressure*(boss?1.36:.94)),timer:0,hit:0,
   spawn:12+i*(100-4*difficulty)+(boss?26:0)};
 });
 return {id:run.id,tick:0,series,difficulty,chapter:run.chapter,towerLevel,status:'fighting',orders:[],
  version,cash:startCash(version),flow:1,ready:deck.map(()=>0),deck,enemies,units:[],next:0,
  towers:[base(0,1700+550*(towerLevel-1)),base(laneLength,740+220*difficulty+225*run.chapter)],
  effects:[],kills:0};
}
export function canOrder(s,slot){
 if(s.status!=='fighting'||s.orders.length>=300||!Number.isInteger(slot))return false;
 if(slot===flowSlot)return s.cash>=flowCost(s.flow,s.version);
 return slot>=0&&slot<s.deck.length&&s.ready[slot]<=s.tick&&s.cash>=s.deck[slot].cost&&s.deck[slot].cost<=cashLimit(s.flow,s.version)&&s.units.length<20;
}
export function laneOrder(s,slot){
 if(!canOrder(s,slot))return false;
 if(slot===flowSlot){s.cash-=flowCost(s.flow,s.version);s.flow++}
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
 if(next&&s.tick>=next.spawn)s.next++;
 if(animate)s.effects=s.effects.filter(f=>s.tick-f.at<9);
 const rivals=s.enemies.slice(0,s.next).filter(e=>e.hp>0);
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
    // Leave room for the units in front while keeping one combat line.
    const limit=leader?Math.max(0,(leader.x-u.x)*dir-(s.version===1?35:101)):Infinity;
    u.x+=dir*Math.min(u.speed,dist-u.reach,limit);
   }else if(!u.timer&&!(target===s.towers[1]&&s.next<s.enemies.length)){
    u.timer=u.period;
    u.fire=s.tick;
    target.hit=s.tick;
    const advantage=target.tier==null?0:(u.tier-target.tier)*.043+((u.level||1)-(target.level||1))*.006;
    const damage=Math.round(u.attack*(1+Math.max(-.45,Math.min(.45,advantage))));
    target.hp=Math.max(0,target.hp-damage);
    if(!target.hp&&target.side===1){
     s.kills++;
     s.cash=Math.min(cashLimit(s.flow,s.version),s.cash+65+9*target.tier);
    }
    const signature=u.boss&&s.tick>=(u.nextSignature||0)&&s.series?.stages[s.chapter].ability;
    if(signature)u.nextSignature=s.tick+Math.round(signature.cooldown*laneHz);
    if(animate)s.effects.push({at:s.tick,from:u.x,to:target.x,side:u.side,damage,
     sourceCard:u.id,art:signature?.art||u.art,signature:signature?.name,
     ranged:u.style==='Ranged',boss:!!u.boss,ko:!target.hp,tower:target===tower,
     bounty:!target.hp&&target.side===1?65+9*target.tier:0});
   }
   leader=u;
  }
 };
 // Front-to-back order with separate files for close and long range cards
 // allows the vanguard to pass ranged cards when a formation stalls.
 const side=(party,other,dir)=>{
  party.sort((a,b)=>(b.x-a.x)*dir);
  fight(party.filter(u=>u.reach<100),other,dir);
  fight(party.filter(u=>u.reach>=100),other,dir);
 };
 side(s.units,rivals,1);
 side(rivals,s.units,-1);
 s.units=s.units.filter(u=>u.hp);
 if(!s.towers[0].hp)s.status='lost';
 else if(!s.towers[1].hp&&s.kills===s.enemies.length)s.status='won';
 else if(s.tick>=laneTimeout)s.status='draw';
}
export function recoverLane(run,orders,ticks){
 if(!Number.isInteger(ticks)||ticks<0||ticks>laneTimeout||!Array.isArray(orders)||orders.length>300)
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
 battle.teams[1].forEach((unit,i)=>{if(!s.enemies[i].hp)unit.hp=0});
 return battle;
}
