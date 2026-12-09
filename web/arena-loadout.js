import {arenaSkillsFor} from './card-skills.js';
import {cardLevelCap} from './card-growth.js';

export const fixedMoveVersion=1;

export function arenaLoadout(card){
 const basic=arenaSkillsFor(card),difficulty=card.difficulty??card[6];
 const extreme=difficulty==='Extreme Demon';
 const cap=cardLevelCap(difficulty);
 const signature=extreme?arenaSkillsFor(card,300):basic;
 const moves=[
  {id:'strike',key:1,label:'Attack',kit:basic,level:1},
  {id:'pulse',key:2,label:'Signature',kit:signature,level:extreme?Math.ceil(cap*.40):1}
 ];
 if(extreme)moves.push({
  id:'ultimate',key:3,label:'Ultimate',level:Math.ceil(cap*.75),
  kit:{...basic,cost:Math.max(3,basic.cost),power:Math.max(1.64,basic.power)}
 });
 return moves;
}
