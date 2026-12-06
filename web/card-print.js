import {cardRarities,cardRarity,displayCardRank} from './card-rarity.js';

const art='/card-art/backs/';
const firstVarnishedTier=cardRarities.find(rarity=>rarity.id==='rare').index;
const modes=new Map([['Cube','cube'],['Ship','ship'],['Wave','wave'],['Ball','ball'],['Spider','spider'],
 ['Robot','robot'],['UFO','ufo'],['Old Swing','swing'],['New Swing','swing'],['Swing','swing'],['Jetpack','jetpack']]);
const cardModes=new Map();
const cardMode=id=>cardModes.get(id)||'star';
const modeArt=mode=>art+mode+(mode==='star'?'.png':'.webp');
// The horns and transparent corners make demon faces look smaller at equal widths.
const faceWidths=new Map([['Demon',40],['Easy Demon',39],['Medium Demon',40],['Hard Demon',40],
 ['Insane Demon',42],['Extreme Demon',43],['Impossible',39]]);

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
  const mode=cardMode(Number(img.dataset.cardModeId));
  if(img.dataset.cardMode===mode)continue;
  img.dataset.cardMode=mode;
  img.src=modeArt(mode);
 }
}

export function cardFace(category){
 const file=category.endsWith(' Demon')?'demon-'+category.split(' ')[0]:category;
 return '/assets/faces/'+file.toLowerCase()+'.webp';
}

export function cardPrintSurface(rarity){
 return '<span class="card-print-surface'+(rarity.index>=firstVarnishedTier?' varnished':'')+'" aria-hidden="true"></span>';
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
 const id=Number(card.id)||0,difficulty=card.difficulty||'Auto',mode=cardMode(id);
 return '<span class="gd-card-back-mark" data-card-rarity="'+rarity.id+'" aria-hidden="true" style="--print-paper:url('+art+'paper-'+paper(difficulty,rarity,rank)+'.webp);--back-face-width:'+(faceWidths.get(difficulty)||37)+'%">'+
  '<span class="gd-card-back-print"><span class="gd-card-back-artwork">'+
  '<img class="gd-card-back-mode" data-card-mode-id="'+id+'" data-card-mode="'+mode+'" src="'+modeArt(mode)+'" alt="">'+
  '<svg class="gd-card-back-brand" viewBox="0 0 512 704" aria-hidden="true">'+
   '<image href="'+art+'kingdom.webp" width="512" height="704" filter="url('+art+'kingdom-ink.svg#castle)"/></svg>'+
  '<img class="gd-card-back-face" src="'+cardFace(difficulty)+'" alt=""></span></span></span>';
}

const stockEdges=['left','right','top','bottom'].map(side=>
 '<i aria-hidden="true" class="card-stock-edge stock-'+side+'"></i>');
const cornerFacets=['nw','ne','sw','se'].flatMap(corner=>['shallow','steep'].map(angle=>
 '<i aria-hidden="true" class="card-stock-edge stock-facet stock-'+corner+' '+angle+'"></i>'));
export const cardStockEdges=[...stockEdges,...cornerFacets].join('');
