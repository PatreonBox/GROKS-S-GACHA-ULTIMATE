import {statsFor} from './battle-engine.js';
import {arenaSkillsFor} from './card-skills.js';
import {ratingChange} from './pvp-ranks.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export const turnMs=180000;
const nativeStatsVersion=1;
export const duelStatsVersion=2;
export function arenaCard(row,training,loan=false,finish){
 const stats=statsFor(row,training,undefined,finish),kit=arenaSkillsFor(row);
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
export function legalMove(state,move){
 if(state.winner!==null||!move)return false;
 const side=state.sides[state.turn];
 if(move.kind==='guard')return true;
 if(!['strike','signature'].includes(move.kind)||!Number.isInteger(move.target))return false;
 return (move.kind!=='signature'||side.energy>=2)&&state.sides[1-state.turn].cards[move.target]?.hp>0;
}
function hit(card,amount){
 const absorbed=Math.min(card.shield,amount);card.shield-=absorbed;
 const damage=Math.min(card.hp,amount-absorbed);card.hp-=damage;
 return damage;
}
function strikePower(actor,target,special){
 let power=actor.attack*(special?1.78:1);
 if(actor.weakened)power*=.72;
 if(target.marked)power*=special&&actor.school==='lance'?1.45:1.2;
 if(special&&actor.school==='surge'&&target.hp>target.maxHp*.70)power*=1.16;
 return Math.round(power);
}
function remainingShield(actor,target,special){
 return special&&actor.school==='shatter'?Math.round(target.shield*.35):target.shield;
}
export function previewDuelStrike(actor,target,special){
 return Math.max(0,strikePower(actor,target,special)-remainingShield(actor,target,special));
}
function shieldTotal(card,gained,version){
 // Matches created before native stats keep their original guard rules.
 const cap=version>=nativeStatsVersion?Math.round(card.maxHp*.32):55;
 return Math.min(cap,card.shield+Math.round(gained));
}
export function previewDuelGuard(actor,version){
 return Math.max(0,shieldTotal(actor,actor.attack*.95,version)-actor.shield);
}
function nextCard(side,from){
 for(let i=1;i<=side.cards.length;i++){const index=(from+i)%side.cards.length;if(side.cards[index].hp>0)return index;}
 return 0;
}
const cardStates=state=>state.sides.flatMap((side,i)=>side.cards.map((card,index)=>({
 side:i,index,hp:card.hp,shield:card.shield,marked:Boolean(card.marked),weakened:Boolean(card.weakened)
})));
export function applyMove(state,move,record=true){
 if(!legalMove(state,move))throw Error('Choose an available move and a surviving target.');
 const i=state.turn,side=state.sides[i],foe=state.sides[1-i],actor=side.cards[side.cursor];
 const guard=move.kind==='guard',special=move.kind==='signature';
 const before=record?cardStates(state):null;
 const name=guard?'Guard':special?actor.special:actor.basic;
 const event={side:i,from:side.cursor,to:guard?side.cursor:move.target,guard,signature:special,
  school:guard?'ward':special?actor.school:actor.basicSchool,art:guard?'shield':special?actor.signatureArt:actor.basicArt,amount:0,name};
 let line;
 if(guard){
  actor.shield=shieldTotal(actor,actor.attack*.95,state.statsVersion);
  side.energy=Math.min(4,side.energy+2);line=actor.name+' guarded and charged the squad.';
 }else{
  const target=foe.cards[move.target],power=strikePower(actor,target,special);
  if(actor.weakened)actor.weakened=false;
  if(target.marked)target.marked=false;
  target.shield=remainingShield(actor,target,special);
  event.absorbed=Math.min(target.shield,power);
  const damage=hit(target,power);
  event.amount=damage;event.rawDamage=power;event.knockout=!target.hp;
  side.energy=clamp(side.energy+(special?-2:1),0,4);
  if(special){
   const weakest=survivors(side).reduce((a,b)=>a.hp/a.maxHp<=b.hp/b.maxHp?a:b);
   switch(actor.school){
    case 'chain': for(const other of foe.cards)if(other!==target&&other.hp>0)hit(other,Math.round(actor.attack*.18));break;
    case 'siphon': weakest.hp=Math.min(weakest.maxHp,weakest.hp+Math.round(damage*.28));break;
    case 'ward': weakest.shield=shieldTotal(weakest,actor.attack*.58,state.statsVersion);break;
    case 'rupture': target.marked=true;break;
    case 'vortex': target.weakened=true;break;
   }
  }
  const moveName=name.startsWith(actor.name+' · ')?name.slice(actor.name.length+3):name;
  line=actor.name+' used '+moveName+' on '+target.name+' · '+damage+' damage'+(target.hp?'':', knockout')+'.';
 }
 state.turns++;
 if(record){
  event.turn=state.turns;
  event.changes=cardStates(state).filter((card,index)=>{
   const previous=before[index];
   return card.hp!==previous.hp||card.shield!==previous.shield||card.marked!==previous.marked||card.weakened!==previous.weakened;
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
 const moves=[{kind:'guard'}];
 state.sides[1-state.turn].cards.forEach((card,target)=>{
  if(card.hp){moves.push({kind:'strike',target});if(state.sides[state.turn].energy>=2)moves.push({kind:'signature',target});}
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
