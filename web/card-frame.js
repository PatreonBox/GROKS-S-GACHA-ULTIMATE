import {extremeStage,stat} from './card-economy.js';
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

export function cardStatIcon(kind){
 const art=kind==='hp'?'heart':'sword';
 return '<img class="game-card-stat-icon '+art+'" src="/card-art/'+art+'.webp" alt="" width="16" height="16">';
}

export function cardStat(kind,value,{maxHp,live=false}={}){
 const hp=kind==='hp',unit=hp?' HP':' ATK',tag=live?'small':'span';
 const vital=maxHp!==undefined;
 const label=vital?stat(value)+' / '+stat(maxHp):stat(value);
 return '<'+tag+' class="game-card-stat'+(hp?'':' fighter-atk')+'"'+
  (vital?'':' title="'+rankFormat.format(value)+unit+'"')+'>'+cardStatIcon(kind)+
  '<span class="game-card-stat-value"><span'+(vital?' data-vital':'')+'>'+label+'</span>'+
  '<span class="game-card-stat-unit">'+unit+'</span></span></'+tag+'>';
}

export function cardStats({hp,maxHp,attack}){
 if(hp!==undefined)return '<span class="fighter-numbers">'+
  cardStat('hp',hp,{maxHp,live:true})+cardStat('attack',attack,{live:true})+'</span>';
 return '<span class="game-card-stats">'+cardStat('hp',maxHp)+cardStat('attack',attack)+'</span>';
}

export function frameRank(difficulty,rank,stars,platformer){
 if(rank>0){
  if(difficulty===impossibleCategory)return 'ILL #'+rankFormat.format(rank);
  if(difficulty==='Extreme Demon')return extremeStage(rank).name+' · #'+rankFormat.format(rank);
 }
 return ratingLabel(stars,platformer);
}
