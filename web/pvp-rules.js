import {arenaLoadout} from './arena-loadout.js';
import {bloopId} from './bloop-breach.js';
import {wardShield} from './combat-shield.js';
import {combatTarget,weakDamageBonus} from './combat-status.js';
import {defeatFromHit} from './arena-defeat.js';
import {statsFor} from './battle-engine.js';
import {arenaSkillsFor,mirroredSkill,technique} from './card-skills.js';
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
export const duelStatsVersion=6;
const routineVersion=6;
export function arenaCard(row,training,loan=false,finish,condition){
 const stats=statsFor(row,training,undefined,finish,condition),kit=arenaSkillsFor(row);
 const {maxHp,attack,level,stage}=stats;
 return {id:row[0],name:row[1],creator:row[2],difficulty:row[6],stars:row[7],platformer:row[8]==='Platformer',
  rank:row[10]||0,level,stage,statsVersion:duelStatsVersion,hp:maxHp,maxHp,attack,shield:0,loan,
  basic:kit.basicName,special:kit.signatureName,school:kit.signature,
  basicSchool:kit.basic,basicArt:kit.basicArt,signatureArt:kit.signatureArt};
}
// Arena uses its own scale. Preserve training and finish growth without importing
// the campaign's multi-order-of-magnitude gap into a four-seat duel.
export function arenaRole(row){
 const id=row[0]??row.id;
 if(id===142896409)return 'Burst';
 if(id===109780665)return 'Breaker';
 if(id===126242564||id===86407629)return 'Area';
 const kit=arenaSkillsFor(row),fx=kit.native?.effects||[];
 if(kit.basic==='ward'||kit.signature==='ward')return 'Tank';
 if(kit.basic==='chain'||kit.signature==='chain'||fx.some(([t,a])=>t==='hit'&&a!=='target'))return 'Area';
 if(kit.basic==='siphon'||fx.some(([t])=>['heal','mend','purge','haste'].includes(t)))return 'Support';
 if(['shatter','vortex'].includes(kit.basic)||fx.some(([t])=>t==='lock'||t==='strip'))return 'Breaker';
 return 'Burst';
}
const profiles={Tank:[1.19,.84],Area:[1,.94],Support:[1.06,.91],Breaker:[1.04,.98],Burst:[.91,1.12]};
export function arenaStats(row,stats){
 const role=arenaRole(row),[health,offense]=profiles[role];
 const scale=n=>1+.018*clamp(Math.log2(Math.max(1,n)),0,25);
 const maxHp=Math.round(9500*scale(stats.maxHp/300)*health);
 const attack=Math.round(2620*scale(stats.attack/100)*offense);
 return {...stats,role,maxHp,hp:maxHp,attack};
}
export function arenaBuild(row,...args){return arenaStats(row,arenaCard(row,...args))}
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
 return arenaLoadout(actor,{modern:version>=routineVersion}).map(({id,key,label,level,kit})=>{
  const basic=id==='strike',kind=basic?'basic':'signature';
  const profile=kit.native;
  const native=!basic&&(version>=5||authoredArenaSignatures.has(kit.card)||profile?.levelTechnique)&&profile&&!profile.legacy?profile:null;
  const rule=native&&signatureProfile([native.rank,kit.card,native.name,native.art,native.pose,kit.power,
   version>=5?native.effects:native.effects.filter(([type])=>duelEffects.has(type)),{pierce:native.pierce,copy:version>=5&&native.copy}]);
  if(version>=5&&rule){
    rule.detail=rule.detail.replace(/Shortens the signature cooldown of .*? turns?\./g,'Gives the squad 1 charge.')
     .replace(/Staggers .*? skipped\./g,'Reduces the next basic attack by half.')
     .replace(' Locking an announced caster cancels its signature.','');
   }
   return {modern:version>=5,id:id==='pulse'?'signature':id,key,label,level,kind,kit,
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
 return Boolean(skill&&(actor.level??1)>=skill.level&&!(skill.cost&&actor.lock)&&side.energy>=skill.cost&&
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
 if(skill.modern){
  if(!special&&actor.stagger)power*=.5;
  if(target.evade)power*=1-target.evade;
  if(!skill.rule){
   const mult=technique(skill.kit,skill.school).mult;
   if((skill.school==='shatter'&&target.shield)||(skill.school==='lance'&&target.marked)||
      (skill.school==='surge'&&target.hp>target.maxHp*.70))power*=1+mult;
   if(special&&target.hp<target.maxHp*.4&&['finisher','encore'].includes(skill.kit.rider))power*=1.45;
  }
  return Math.round(power);
 }
 if(!skill.rule&&special&&skill.school==='surge'&&target.hp>target.maxHp*.70)power*=1.16;
 return Math.round(power);
}
function remainingShield(target,skill){
 if(skill.modern&&!skill.rule&&skill.school==='shatter')return 0;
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
 ...(card.statsVersion>=5?{evade:card.evade||0,lock:card.lock||0,stagger:card.stagger||0}:{}),
 ...(card.defeat?{defeat:card.defeat}:{})
})));

function resolveDuelEffects(state,side,foe,actor,skill,event,conditions,opening){
 const target=foe.cards[event.to];
 for(const [type,aim,amount,condition] of skill.rule.effects){
  if(condition&&!conditions[condition])continue;
  const ally=allyEffects.has(type),cards=ally?side.cards:foe.cards;
  const indices=effectTargets(aim,state.statsVersion>=5&&aim==='weakOthers'?cards.map(c=>({...c,weak:c.weakened})):cards,ally?side.cursor:event.to);
  for(const index of indices){
   const card=cards[index];
   if(state.statsVersion>=5&&!ally&&index!==event.to&&sweepTargets.has(aim))event.area=true;
   switch(type){
    case 'evade':card.evade=Math.max(card.evade||0,Math.min(1,amount));break;
    case 'lock':card.lock=Math.max(card.lock||0,amount);break;
    case 'stagger':card.stagger=1;break;
    case 'haste':if(index===indices[0])side.energy=Math.min(4,side.energy+1);break;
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
// Basic schools and legacy techniques keep the same recipients as campaign.
function resolveSchool(state,side,foe,actor,skill,event,conditions,damage){
 const school=skill.school, n=technique(skill.kit,school).mult;
 const rider=skill.cost&&skill.kit.rider,form=skill.cost&&skill.kit.form;
 const effects=[],add=(...args)=>effects.push(args);
 if(school==='chain')add('hit','next',damage*n/actor.attack);
 if(school==='siphon')add('drain','hurtAlly',n);
 if(school==='ward')add('shield','hurtAlly',n);
 if(school==='rupture'||rider==='expose'||rider==='watch')add('mark','target',school==='rupture'?n:.25);
 if(skill.cost&&skill.kit.style===3)add('drain','self',.18,'selfHalf');
 if(school==='vortex'||rider==='hive'||skill.cost&&skill.kit.style===2)add('weak','target',1);
 if(rider==='repair')add('heal','hurtAlly',.4);
 if(rider==='blood')add('heal','self',.55,'selfHalf');
 if(rider==='checkpoint')add('mend','hurtAlly',.14);
 if(rider==='hive'||rider==='barrier')add('shield','allAllies',.18);
 if(rider==='ricochet')add('hit','next',.42);
 if(rider==='tidal'||rider==='collapse')add('hit','allOthers',rider==='tidal'?.32:conditions.shielded?.52:.26);
 if(rider==='undertow')add('hit','lowestOther',.43);
 if(rider==='bloom'||form==='backline')add('hit','strongestOther',rider==='bloom'?.4:.32);
 if(form==='crossfire')add('hit','allOthers',.18);
 if(rider==='harvest')add('heal','self',.45,'knockout');
 if(rider==='flurry'||rider==='rings')for(let i=0;i<2;i++)add('hit','target',rider==='rings'?.36:.23);
 if(['refund','checkpoint','key'].includes(rider))add('charge','self',1);
 if(rider==='encore')add('charge','self',2,'knockout');
 if(['watch','interrupt','night','key'].includes(rider))add('lock','target',1,'charging');
 resolveDuelEffects(state,side,foe,actor,{rule:{effects}},event,conditions,damage);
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
  if(actor.role==='Tank'){
   const [i]=effectTargets('otherHurtAlly',side.cards,side.cursor),ally=side.cards[i];
   if(ally)ally.shield=shieldTotal(ally,ally.maxHp*.07,state.statsVersion);
  }
  side.energy=Math.min(4,side.energy+2);line=actor.name+' guarded and charged the squad.';
 }else{
  const target=foe.cards[move.target];
  if(skill.modern&&skill.rule?.copy){
   // Copy the base skill exactly as campaign does. An Arena signature may
   // be a separate move even when the default skill appears on the ultimate.
   const copied=mirroredSkill(skill.kit,target,u=>arenaSkillsFor(u,0,state.statsVersion>=routineVersion));
   if(copied){
    Object.assign(skill,{kit:copied,power:copied.power,school:copied.signature,
     rule:copied.native&&!copied.native.legacy?copied.native:null});
    event.copied=copied.signatureName;event.art=copied.signatureArt;event.school=copied.signature;
    event.copiedId=target.id;event.visual=copied.native?.visual;
   }
  }
  if(skill.kit?.routine)event.routine=skill.kit.routine;
  const power=strikePower(actor,target,skill);
  const context=skill.modern&&castConditions(actor,target,move.target===foe.cursor&&foe.energy>=2);
  if(skill.modern){delete target.evade;if(!special)delete actor.stagger}
  const conditions=skill.rule&&castConditions({...actor,weak:actor.weakened},{...target,weak:target.weakened},
   move.target===foe.cursor&&foe.energy>=2);
  if(actor.fury)delete actor.fury;
  if(target.marked)target.marked=false;
  target.shield=remainingShield(target,skill);
  const pierce=skill.modern&&special&&skill.kit.rider==='green'?.65:skill.rule?.pierce||0;
  if(pierce)event.pierce=pierce;
  const {damage,amount,absorbed}=hit(target,power,event);
  event.amount=damage;event.rawDamage=amount;event.absorbed=absorbed;
  side.energy=clamp(side.energy+(special?-skill.cost:1),0,4);
  if(conditions){
   conditions.knockout=!target.hp;
   event.area=false;
   resolveDuelEffects(state,side,foe,actor,skill,event,conditions,damage);
  }else if(skill.modern){
   context.knockout=!target.hp;
   event.area=false;
   resolveSchool(state,side,foe,actor,skill,event,context,damage);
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
  line=actor.name+(event.copied?' mirrored '+event.copied:' used '+moveName)+' on '+target.name+' · '+event.amount+' damage'+(target.hp?'':', knockout')+'.';
 }
 if(actor.lock)actor.lock--;
 state.turns++;
 if(record){
  event.turn=state.turns;
  event.changes=cardStates(state).filter((card,index)=>{
   const previous=before[index];
   return card.hp!==previous.hp||card.shield!==previous.shield||card.marked!==previous.marked||
    card.weakened!==previous.weakened||card.fury!==previous.fury||card.evade!==previous.evade||card.lock!==previous.lock||card.stagger!==previous.stagger;
  });
  if(state.statsVersion>=5&&!guard){
   const others=event.changes.filter(c=>c.side!==i&&c.index!==event.to);
   if(others.length)line=line.slice(0,-1)+' · '+others.length+' more affected.';
  }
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
 const usable=duelMoves(actor,state.statsVersion).filter(skill=>!(actor.lock&&skill.cost)&&skill.level<=(actor.level??1)&&skill.cost<=side.energy);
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


// Use the exact server resolver for area, shields, HP and conditional follow-ups.
export function duelPreview(match,seat,kind,target){
 if(!(match.statsVersion>=5))return null;
 const state=structuredClone({statsVersion:match.statsVersion,sides:match.sides,turn:seat,turns:match.turns,winner:null,friendly:true});
 const move={kind,target};
 if(!legalMove(state,move))return null;
 const before=match.sides[1-seat].cards;
 const after=applyMove(state,move,false).sides[1-seat].cards;
 const hits=after.map((c,i)=>({damage:before[i].hp-c.hp,shield:before[i].shield-c.shield}));
 return {...hits[target],count:hits.filter(h=>h.damage||h.shield).length,total:hits.reduce((a,b)=>a+b.damage,0)};
}
export const myPilotTurn=m=>m.turn===m.seat&&(!m.team||m.pilot===(m.sides[m.seat].cursor%2));
