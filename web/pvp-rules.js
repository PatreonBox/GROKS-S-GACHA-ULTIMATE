import {arenaLoadout} from './arena-loadout.js';
import {bloopId} from './bloop-breach.js';
import {wardShield} from './combat-shield.js';
import {combatTarget,weakDamageBonus} from './combat-status.js';
import {defeatFromHit} from './arena-defeat.js';
import {statsFor} from './battle-engine.js';
import {arenaSkillsFor} from './card-skills.js';
import {ratingChange} from './pvp-ranks.js';
import {authoredArenaSignatures} from './arena-move-catalog.js';
import {allyEffects,castConditions,effectTargets,signatureProfile} from './signature-rules.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export const turnMs=180000;
const nativeStatsVersion=1;
const pvpSignatureSplash=new Map([[bloopId,.24],[86407629,.28]]);
const duelEffects=new Set(['hit','mark','weak','strip','heal','mend','drain','shield','steal','purge','fury','charge']);
const sweepTargets=new Set(['allOthers','allEnemies','neighbors','markedOthers','shieldedOthers','weakOthers']);
export const fixedDuelMovesVersion=3;
export const duelStatsVersion=4;
export function arenaCard(row,training,loan=false,finish,condition){
 const stats=statsFor(row,training,undefined,finish,condition),kit=arenaSkillsFor(row);
 const {maxHp,attack,level,stage}=stats;
 return {id:row[0],name:row[1],creator:row[2],difficulty:row[6],stars:row[7],platformer:row[8]==='Platformer',
  rank:row[10]||0,level,stage,statsVersion:duelStatsVersion,hp:maxHp,maxHp,attack,shield:0,loan,
  basic:kit.basicName,special:kit.signatureName,school:kit.signature,
  basicSchool:kit.basic,basicArt:kit.basicArt,signatureArt:kit.signatureArt};
}
export const arenaPower=card=>card.maxHp+3*card.attack;
export function squadStrength(cards){
 const powers=cards.map(arenaPower);
 // A single high-rank card can carry a squad, so compare its power as well as the squad average.
 return Math.round((Math.max(...powers)+powers.reduce((sum,power)=>sum+power,0)/powers.length)/2);
}
export function newDuel(sides,first){
 return {statsVersion:duelStatsVersion,sides:sides.map(side=>({...side,energy:1,cursor:0})),
  turn:first,turns:0,log:[],actions:[],winner:null};
}
const survivors=side=>side.cards.filter(card=>card.hp>0);
const vitality=side=>side.cards.reduce((n,c)=>n+c.hp/c.maxHp,0)/side.cards.length;
export function duelResult(state,winner,reason){
 state.winner=winner;state.reason=reason;
 if(state.friendly)return state;
 state.ratings=state.sides.map((side,i)=>{
  const foe=state.sides[1-i];
  const performance=(vitality(side)+1-vitality(foe))/2;
  return ratingChange(side.elo,foe.elo,winner===i,performance,state.placementSeats?.[i]??state.placement);
 });
 return state;
}
export function duelMoves(actor,version){
 if(!(version>=fixedDuelMovesVersion))return [
  {id:'strike',key:1,label:'Attack',name:actor.basic,art:actor.basicArt,school:actor.basicSchool,level:1,cost:0,power:1},
  {id:'signature',key:2,label:'Signature',name:actor.special,art:actor.signatureArt,school:actor.school,level:1,cost:2,power:1.78}
 ];
 return arenaLoadout(actor).map(({id,key,label,level,kit})=>{
  const basic=id==='strike',kind=basic?'basic':'signature';
  const profile=kit.native;
  const native=!basic&&(authoredArenaSignatures.has(kit.card)||profile?.levelTechnique)&&profile&&!profile.legacy?profile:null;
  const rule=native&&signatureProfile([native.rank,kit.card,native.name,native.art,native.pose,kit.power,
   native.effects.filter(([type])=>duelEffects.has(type)),{pierce:native.pierce}]);
  return {id:id==='pulse'?'signature':id,key,label,level,kind,kit,
   name:kit[kind+'Name'],art:kit[kind+'Art'],school:kit[kind],
   cost:basic?0:id==='ultimate'?Math.max(3,kit.cost):2,
   power:basic?1:id==='ultimate'&&!rule?Math.max(1.85,kit.power):kit.power,
   area:!basic&&!rule&&pvpSignatureSplash.get(kit.signatureScene),rule,
   arenaScene:basic?actor.id:kit.signatureScene};
 });
}
export function legalMove(state,move){
 if(state.winner!==null||!move)return false;
 const side=state.sides[state.turn];
 if(move.kind==='guard')return true;
 if(!Number.isInteger(move.target))return false;
 const actor=side.cards[side.cursor],skill=duelMoves(actor,state.statsVersion).find(item=>item.id===move.kind);
 return Boolean(skill&&(actor.level??1)>=skill.level&&side.energy>=skill.cost&&
  combatTarget(state.sides[1-state.turn].cards,move.target)===move.target);
}
const damageTaken=(card,raw)=>Math.round(raw*(card.weakened?1+weakDamageBonus:1));
function hit(card,raw,event){
 const amount=damageTaken(card,raw);
 if(amount>0)card.weakened=false;
 const absorbed=Math.min(card.shield,Math.round(amount*(1-(event.pierce||0))));card.shield-=absorbed;
 const damage=Math.min(card.hp,amount-absorbed);card.hp-=damage;
 if(!card.hp)card.defeat=defeatFromHit(event,amount-absorbed-damage,card.maxHp);
 return {damage,amount,absorbed};
}
function strikePower(actor,target,skill){
 const special=skill.cost>0;
 let power=actor.attack*skill.power;
 if(actor.fury)power*=1+actor.fury;
 if(target.marked)power*=1+(typeof target.marked==='number'?target.marked:!skill.rule&&special&&skill.school==='lance'?.45:.20);
 if(!skill.rule&&special&&skill.school==='surge'&&target.hp>target.maxHp*.70)power*=1.16;
 return Math.round(power);
}
function remainingShield(target,skill){
 return !skill.rule&&skill.cost&&skill.school==='shatter'?Math.round(target.shield*.35):target.shield;
}
export function previewDuelStrike(actor,target,kind,version){
 const id=kind===true?'signature':kind===false?'strike':kind;
 const skill=duelMoves(actor,version).find(item=>item.id===id);
 if(!skill)return 0;
 const power=damageTaken(target,strikePower(actor,target,skill));
 return Math.max(0,power-Math.min(remainingShield(target,skill),Math.round(power*(1-(skill.rule?.pierce||0)))));
}
function shieldTotal(card,gained,version){
 // Matches created before native stats keep their original guard rules.
 const cap=version>=nativeStatsVersion?Math.round(card.maxHp*.32):55;
 return Math.min(cap,card.shield+Math.round(gained));
}
export function previewDuelGuard(actor,version){
 const amount=version>=fixedDuelMovesVersion?wardShield(actor,.40):actor.attack*.95;
 return Math.max(0,shieldTotal(actor,amount,version)-actor.shield);
}
function nextCard(side,from){
 for(let i=1;i<=side.cards.length;i++){const index=(from+i)%side.cards.length;if(side.cards[index].hp>0)return index;}
 return 0;
}
const cardStates=state=>state.sides.flatMap((side,i)=>side.cards.map((card,index)=>({
 side:i,index,hp:card.hp,shield:card.shield,marked:card.marked||false,weakened:card.weakened||false,fury:card.fury||0,
 ...(card.defeat?{defeat:card.defeat}:{})
})));

function resolveDuelEffects(state,side,foe,actor,skill,event,conditions,opening){
 const target=foe.cards[event.to];
 for(const [type,aim,amount,condition] of skill.rule.effects){
  if(condition&&!conditions[condition])continue;
  const ally=allyEffects.has(type),cards=ally?side.cards:foe.cards;
  const indices=effectTargets(aim,cards,ally?side.cursor:event.to);
  for(const index of indices){
   const card=cards[index];
   switch(type){
    case 'hit':{
     const reply=hit(card,Math.round(actor.attack*amount),{...event,pierce:0});
     if(card===target){event.amount+=reply.damage;event.rawDamage+=reply.amount;event.absorbed+=reply.absorbed;}
     else if(sweepTargets.has(aim))event.area=true;
     break;
    }
    case 'mark':card.marked=Math.max(card.marked===true?.20:card.marked||0,amount);break;
    case 'weak':card.weakened=true;break;
    case 'strip':card.shield=Math.round(card.shield*(1-amount));break;
    case 'heal':case 'mend':case 'drain':{
     const base=type==='heal'?actor.attack:type==='mend'?card.maxHp:opening;
     card.hp=Math.min(card.maxHp,card.hp+Math.round(base*amount));break;
    }
    case 'shield':card.shield=shieldTotal(card,wardShield(card,amount),state.statsVersion);break;
    case 'steal':{
     const before=actor.shield;
     actor.shield=shieldTotal(actor,card.shield*amount,state.statsVersion);
     card.shield-=actor.shield-before;
     break;
    }
    case 'purge':card.marked=false;card.weakened=false;break;
    case 'fury':card.fury=Math.max(card.fury||0,amount);break;
    case 'charge':side.energy=Math.min(4,side.energy+amount);break;
   }
  }
 }
}
export function applyMove(state,move,record=true){
 if(!legalMove(state,move))throw Error('Choose an available move and a surviving target.');
 const i=state.turn,side=state.sides[i],foe=state.sides[1-i],actor=side.cards[side.cursor];
 const guard=move.kind==='guard',skill=guard?null:duelMoves(actor,state.statsVersion).find(item=>item.id===move.kind);
 const special=!!skill?.cost,ultimate=move.kind==='ultimate';
 const before=record?cardStates(state):null;
 const name=guard?'Guard':skill.name;
 const event={side:i,from:side.cursor,to:guard?side.cursor:move.target,guard,signature:special,ultimate,sourceCard:actor.id,
  school:guard?'ward':skill.school,art:guard?'shield':skill.art,amount:0,name,
  ...(skill?.arenaScene?{arenaScene:skill.arenaScene}:{}),
  ...(skill?.kit?.arenaSlot?{moveSlot:skill.kit.arenaSlot}:{}),
  ...(skill?.kit?.native&&special?{visual:skill.kit.native.visual}:{})};
 let line;
 if(guard){
  actor.shield+=previewDuelGuard(actor,state.statsVersion);
  side.energy=Math.min(4,side.energy+2);line=actor.name+' guarded and charged the squad.';
 }else{
  const target=foe.cards[move.target],power=strikePower(actor,target,skill);
  const conditions=skill.rule&&castConditions({...actor,weak:actor.weakened},{...target,weak:target.weakened},
   move.target===foe.cursor&&foe.energy>=2);
  if(actor.fury)delete actor.fury;
  if(target.marked)target.marked=false;
  target.shield=remainingShield(target,skill);
  const pierce=skill.rule?.pierce||0;
  if(pierce)event.pierce=pierce;
  const {damage,amount,absorbed}=hit(target,power,event);
  event.amount=damage;event.rawDamage=amount;event.absorbed=absorbed;
  side.energy=clamp(side.energy+(special?-skill.cost:1),0,4);
  if(conditions){
   conditions.knockout=!target.hp;
   event.area=false;
   resolveDuelEffects(state,side,foe,actor,skill,event,conditions,damage);
  }else if(special){
   const weakest=survivors(side).reduce((a,b)=>a.hp/a.maxHp<=b.hp/b.maxHp?a:b);
   const splash=skill.area||(skill.school==='chain'?(ultimate?.28:.18):0);
   if(splash){
    event.area=true;
    for(const other of foe.cards)if(other!==target&&other.hp>0)hit(other,Math.round(actor.attack*splash),event);
   }
   switch(skill.school){
    case 'siphon': weakest.hp=Math.min(weakest.maxHp,weakest.hp+Math.round(damage*(ultimate?.36:.28)));break;
    case 'ward':{
     const amount=state.statsVersion>=fixedDuelMovesVersion?wardShield(weakest,ultimate?1:.55):actor.attack*.58;
     weakest.shield=shieldTotal(weakest,amount,state.statsVersion);break;
    }
    case 'rupture': target.marked=true;break;
    case 'vortex': target.weakened=true;break;
   }
  }
  event.knockout=!target.hp;
  const moveName=name.startsWith(actor.name+' · ')?name.slice(actor.name.length+3):name;
  line=actor.name+' used '+moveName+' on '+target.name+' · '+event.amount+' damage'+(target.hp?'':', knockout')+'.';
 }
 state.turns++;
 if(record){
  event.turn=state.turns;
  event.changes=cardStates(state).filter((card,index)=>{
   const previous=before[index];
   return card.hp!==previous.hp||card.shield!==previous.shield||card.marked!==previous.marked||
    card.weakened!==previous.weakened||card.fury!==previous.fury;
  });
  const actions=state.actions??(state.lastAction?[state.lastAction]:[]);
  state.actions=[...actions.slice(-5),event];
  state.lastAction=event;state.log=[...state.log.slice(-3),line];
 }
 side.cursor=nextCard(side,side.cursor);
 if(!survivors(foe).length)return duelResult(state,i,'Squad defeated');
 if(state.turns>=100){
  const a=vitality(state.sides[0]),b=vitality(state.sides[1]);
  return duelResult(state,a===b?(state.tiebreak??0):Number(b>a),'Turn limit');
 }
 if(!foe.cards[foe.cursor].hp)foe.cursor=nextCard(foe,foe.cursor);
 state.turn=1-i;
 return state;
}
function choices(state){
 const moves=[{kind:'guard'}],side=state.sides[state.turn],actor=side.cards[side.cursor];
 const usable=duelMoves(actor,state.statsVersion).filter(skill=>skill.level<=(actor.level??1)&&skill.cost<=side.energy);
 state.sides[1-state.turn].cards.forEach((card,target)=>{
  if(combatTarget(state.sides[1-state.turn].cards,target)===target)for(const {id:kind} of usable)moves.push({kind,target});
 });
 return moves;
}
function evaluate(state,seat){
 if(state.winner!==null)return state.winner===seat?1000:-1000;
 const shieldValue=card=>state.statsVersion>=nativeStatsVersion?35*card.shield/card.maxHp:.26*card.shield;
 const score=side=>side.cards.reduce((sum,c)=>sum+100*c.hp/c.maxHp+(c.hp?32:0)+shieldValue(c),0)+side.energy*5;
 return score(state.sides[seat])-score(state.sides[1-seat]);
}
export function placementMove(state,random=Math.random){
 const seat=state.turn;
 let best,highest=-Infinity;
 for(const move of choices(state)){
  const next=applyMove(structuredClone(state),move,false);
  const value=next.winner!==null?evaluate(next,seat):Math.min(...choices(next).map(reply=>
   evaluate(applyMove(structuredClone(next),reply,false),seat)));
  const score=value+random()*1.3;
  if(score>highest){highest=score;best=move;}
 }
 return best;
}
