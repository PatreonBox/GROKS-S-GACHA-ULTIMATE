import {achievements,achievementChallenge,achievementMaterial} from './progression-rules.js';

export const cardShowcaseLimit=4;
export const badgeShowcaseLimit=5;
const difficultyOrder=['Easy','Normal','Hard','Harder','Insane','Demon','Easy Demon','Medium Demon','Hard Demon','Insane Demon','Extreme Demon'];

export function earnedProfileBadges(wallet){
 const earned=wallet.achievements||{};
 const badges=[];
 for(const definition of achievements){
  const stage=definition.stages.findLast(stage=>Object.hasOwn(earned,stage.id));
  if(!stage)continue;
  badges.push({id:definition.id,name:definition.name,symbol:definition.symbol,icon:definition.icon,
   stage:stage.stage,challenge:achievementChallenge(stage),material:stage.material??achievementMaterial(stage.stage,definition.stages.length)});
 }
 return badges.sort((a,b)=>difficultyOrder.indexOf(b.challenge)-difficultyOrder.indexOf(a.challenge)||b.stage-a.stage||a.name.localeCompare(b.name));
}
export function selectedProfileBadges(wallet,earned=earnedProfileBadges(wallet)){
 if(wallet.shareBadges===false)return [];
 const byId=new Map(earned.map(badge=>[badge.id,badge]));
 const selected=(wallet.showcaseBadges||[]).map(id=>byId.get(id)).filter(Boolean);
 return selected.length?selected.slice(0,badgeShowcaseLimit):earned.slice(0,1);
}
export function saveShowcaseIds(wallet,key,ids,available,limit){
 if(!Array.isArray(ids)||ids.length>limit||new Set(ids).size!==ids.length||!ids.every(id=>available.has(id))){
  throw Error('Choose up to '+limit+' different '+(key==='showcaseCards'?'owned cards.':'earned badges.'));
 }
 if(ids.length)wallet[key]=[...ids];else delete wallet[key];
}
