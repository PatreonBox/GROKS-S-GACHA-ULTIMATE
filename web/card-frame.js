import {extremeStage} from './card-economy.js';
import {ratingLabel} from './icons.js';
import {impossibleCategory} from './impossible-cards.js';

export {cardFace} from './pack-model.js';

const colors={
 Auto:'#88d9c8',Easy:'#68d4ff',Normal:'#a9e981',Hard:'#ffcb65',Harder:'#ff9166',Insane:'#ff87ad',
 'Easy Demon':'#b29bff','Medium Demon':'#f98fce','Hard Demon':'#ff8264','Insane Demon':'#f9669c',
 'Extreme Demon':'#ffb149',[impossibleCategory]:'#d6adff'
};
const rankFormat=new Intl.NumberFormat('en-US');

export const frameTint=difficulty=>colors[difficulty]||colors.Easy;

export function frameRank(difficulty,rank,stars,platformer){
 if(rank>0){
  if(difficulty===impossibleCategory)return 'ILL #'+rankFormat.format(rank);
  if(difficulty==='Extreme Demon')return extremeStage(rank).name+' · #'+rankFormat.format(rank);
 }
 return ratingLabel(stars,platformer);
}
