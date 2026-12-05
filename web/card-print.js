import {cardRarity,displayCardRank} from './card-rarity.js';

const art='/card-art/backs/';
const modes=new Map([['Cube','cube'],['Ship','ship'],['Wave','wave'],['Ball','ball'],['Spider','spider'],
 ['Robot','robot'],['UFO','ufo'],['Old Swing','swing'],['New Swing','swing'],['Swing','swing'],['Jetpack','jetpack']]);
const cardModes=new Map();
const modeArt=id=>cardModes.get(id)?art+cardModes.get(id)+'.webp':'/assets/gd-star.png';

export function indexCardModes(records){
 cardModes.clear();
 for(const {id,tags} of records){
  const tagged=new Set((Array.isArray(tags)?tags:[]).map(tag=>modes.get(tag)).filter(Boolean));
  const mode=tagged.size===1&&!tags.includes('Overall')?[...tagged][0]:null;
  // Regular and two-player list entries can point to the same collectible.
  cardModes.set(id,cardModes.has(id)&&cardModes.get(id)!==mode?null:mode);
 }
 // Profiles and old openings can be viewed while the level catalogue refreshes.
 for(const img of document.querySelectorAll('[data-card-mode-id]')){
  const src=modeArt(Number(img.dataset.cardModeId));
  if(img.getAttribute('src')!==src)img.src=src;
 }
}

export function cardFace(category){
 const file=category.endsWith(' Demon')?'demon-'+category.split(' ')[0]:category;
 return '/assets/faces/'+file.toLowerCase()+'.webp';
}

function paper(difficulty,rarity,rank){
 if(difficulty==='Extreme Demon'){
  if(!rank||rank>=1500)return 'extreme';
  if(rank>=800)return 'mythic';
  if(rank>=400)return 'ancient';
  return rank>=75?'exotic':'elite';
 }
 return rarity.id==='impossible'?'elite':rarity.id;
}

export function cardBackMark(card,rarity,rank){
 if(typeof card==='string')card={difficulty:card};
 rarity??=cardRarity(card);rank??=displayCardRank(card);
 const id=Number(card.id)||0,difficulty=card.difficulty||'Auto';
 return '<span class="gd-card-back-mark" data-card-rarity="'+rarity.id+'" aria-hidden="true" style="--print-paper:url('+art+'paper-'+paper(difficulty,rarity,rank)+'.webp)">'+
  '<img class="gd-card-back-brand" src="'+art+'kingdom.webp" alt="">'+
  '<img class="gd-card-back-face" src="'+cardFace(difficulty)+'" alt="">'+
  '<img class="gd-card-back-mode" data-card-mode-id="'+id+'" src="'+modeArt(id)+'" alt=""></span>';
}

export const cardStockEdges=['left','right','top','bottom'].map(side=>
 '<i aria-hidden="true" class="card-stock-edge stock-'+side+'"></i>').join('');
