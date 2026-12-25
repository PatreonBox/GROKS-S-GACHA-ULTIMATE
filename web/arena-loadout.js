import {arenaDemonUltimate,arenaSkillsFor,arenaSignatureFor,signatureDetail,technique} from './card-skills.js';
import {cardLevelCap} from './card-growth.js';
import {impossibleCategory} from './impossible-cards.js';
import {authoredArenaSignatures} from './arena-move-catalog.js';
import {skillArtwork} from './combat-arts.js';

export const fixedMoveVersion=1,routineVersion=2;

export function arenaLoadout(card,{includeUltimate=false,modern=true}={}){
 const basic=arenaSkillsFor(card,0,modern),difficulty=card.difficulty??card[6];
 const extreme=difficulty==='Extreme Demon'||difficulty===impossibleCategory;
 const insane=difficulty==='Insane Demon';
 const cap=cardLevelCap(difficulty);
 const signature=arenaSignatureFor(card,basic);
 const levelTechnique=basic.native?.levelTechnique;
 const ultimate=extreme&&(!levelTechnique||basic.seed%5!==0)||insane&&basic.seed%3===0;
 const moves=[
  {id:'strike',key:1,label:'Attack',kit:basic,level:1},
  {id:'pulse',key:2,label:'Signature',kit:extreme||insane?signature:{...signature,cost:Math.min(2,signature.cost)},level:extreme?Math.ceil(cap*.40):1}
 ];
 if(ultimate||includeUltimate){
  const authored=authoredArenaSignatures.has(basic.card)&&!basic.native?.legacy;
  const kit=!ultimate||insane||levelTechnique?arenaDemonUltimate(card,basic):basic;
  moves.push({
  id:'ultimate',key:3,label:'Ultimate',level:Math.ceil(cap*.75),
  kit:{...kit,cost:3,arenaSlot:'ultimate',power:authored||kit.native?.levelTechnique?kit.power:Math.max(1.64,kit.power)}
  });
 }
 return moves;
}

export function arenaMoveSummary({id,kit,level}){
 const basic=id==='strike',kind=basic?'basic':'signature';
 return {
  name:kit[kind+'Name'],art:kit[kind+'Art'],artwork:skillArtwork(kit,kind),level,
  detail:basic?technique(kit,kit.basic).text:signatureDetail(kit),
  ...(!basic?{charge:kit.cost,cooldown:kit.cooldown}:{})
 };
}
