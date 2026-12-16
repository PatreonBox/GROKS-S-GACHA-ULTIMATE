import {levelRating,levelFaceMarkup,levelDifficultyMarkup,levelTierInk} from './level-ratings.js';
import {paperScars} from './paper-scars.js';
import {extremeStage,stat} from './card-economy.js';
import {compactCombatStat} from './display-numbers.js';
import {ico,ratingIcon,ratingLabel} from './icons.js';
import {impossibleCategory} from './impossible-cards.js';
import {cardFace,cardPrintSurface} from './card-print.js';
import {cardRarity,displayCardRank,rarityBadge} from './card-rarity.js';
import {bestFinish,finishClass,finishLabels} from './card-finishes.js';
import {firstCardSerial} from './card-serials.js';
import {cardImageSources,nextLevelImage} from './level-art.js';
import {cardFrontInk,paintCardFront} from './card-front-art.js';
import {gdText} from './gd-text.js';

export {cardFace};

const colors={
 Auto:'#88d9c8',Easy:'#68d4ff',Normal:'#a9e981',Hard:'#ffcb65',Harder:'#ff9166',Insane:'#ff87ad',
 'Easy Demon':'#b29bff','Medium Demon':'#f98fce','Hard Demon':'#ff8264','Insane Demon':'#f9669c',
 'Extreme Demon':'#ffb149',[impossibleCategory]:'#d6adff'
};
const rankFormat=new Intl.NumberFormat('en-US');
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export const frameTint=difficulty=>colors[difficulty]||colors.Easy;

export function cardStatIcon(kind){
 const art=kind==='hp'?'heart':'sword';
 return '<img class="game-card-stat-icon '+art+'" src="/card-art/'+art+'.webp" alt="" width="16" height="16">';
}

export function cardStat(kind,value,{maxHp,live=false}={}){
 const hp=kind==='hp',unit=hp?' HP':' ATK',tag=live?'small':'span';
 const vital=maxHp!==undefined;
 const title=vital?'Maximum HP '+rankFormat.format(maxHp):rankFormat.format(value)+unit;
 return '<'+tag+' class="game-card-stat'+(hp?'':' fighter-atk')+'" title="'+title+'"><span class="game-card-stat-line">'+cardStatIcon(kind)+
  '<span class="game-card-stat-value"><span'+(vital?' data-vital':'')+'>'+(live?stat(value):compactCombatStat(value))+'</span>'+
  '<span class="game-card-stat-unit">'+unit+'</span></span></span></'+tag+'>';
}

// Allow for the wider Kingdom Print glyphs when the same card is used in different panels.
const statRoom=text=>Array.from(text).reduce((room,char)=>room+(/[0-9]/.test(char)?.87:'.,'.includes(char)?.29:.94),0);
export function cardStats({hp,maxHp,attack}){
 const live=hp!==undefined;
 const format=live?stat:compactCombatStat,health=format(maxHp);
 const hpRoom=live&&maxHp>=1000?Math.max(statRoom(health),statRoom('999.9'+health.replace(/^[\d.,]+/,''))):statRoom(health);
 const textRoom=Math.max(hpRoom+1.7,statRoom(format(attack))+2.54);
 const fit=(100/(1.39+textRoom)).toFixed(2);
 return '<span class="game-card-stats'+(live?' fighter-numbers':'')+'" style="--stat-fit:'+fit+'cqw">'+
  cardStat('hp',live?hp:maxHp,{maxHp:live?maxHp:undefined,live})+cardStat('attack',attack,{live})+'</span>';
}

export function frameRank(difficulty,rank,stars,platformer){
 if(rank>0){
  if(difficulty===impossibleCategory)return 'ILL #'+rankFormat.format(rank);
  if(difficulty==='Extreme Demon')return extremeStage(rank).name+' · #'+rankFormat.format(rank);
 }
 return ratingLabel(stars,platformer);
}

function collectibleRank(difficulty,rank,stars,platformer){
 const ranked=rank>0&&(difficulty==='Extreme Demon'||difficulty===impossibleCategory);
 if(!ranked&&!Number.isFinite(stars))return '';
 const label=ranked?frameRank(difficulty,rank):stars+' '+(platformer?'moon':'star')+(stars===1?'':'s');
 const printed=ranked?(difficulty===impossibleCategory?'ILL ':'')+'#'+stat(rank):stars;
 return '<span class="game-card-rank collectible-rank" aria-label="'+escape(label)+'" title="'+escape(label)+'">'+
  gdText(printed,'gold')+(ranked?'':ratingIcon(platformer))+'</span>';
}

export function cardQuantity(count,css='card-action-tag'){
 return count>1?'<span class="'+css+'" title="'+rankFormat.format(count)+' copies">×'+stat(count)+'</span>':'';
}

export function collectibleFront({id,title,byline,difficulty,rank,stars,platformer,rarity,level,maxHp,attack,edition,
 artSize='small',artClass='unit-cover',localCover='',eager=false,flags='',finishes='',odds='',hp,collection=false,protection=null}){
 const name=String(title??''),titleSize=Math.min(10.6,116/Math.max(1,Array.from(name).length));
 const serial=Number.isSafeInteger(edition)&&edition>0?
  '<span class="collectible-serial" title="Serial #'+edition+'"><span class="collectible-serial-caption">Serial</span>'+
   gdText('#'+edition)+'</span>':'';
 const levelId=Number(id);
 const source=levelId>0?cardImageSources(levelId,artSize,localCover)[0]:'';
 const image=source?' src="'+escape(source)+'" data-id="'+levelId+'" data-art-size="'+escape(artSize)+
  '" data-local-cover="'+escape(localCover)+'" alt="" decoding="async"':'';
 const shot=image?'<img class="'+escape(artClass)+'" data-card-artwork'+image+' loading="'+(eager?'eager':'lazy')+'">':'';
 const status='<span class="card-art-status" aria-hidden="true">'+(shot?
  '<span>Loading artwork</span><span>Artwork unavailable</span>':'Artwork unavailable')+'</span>';
 const badge=collectibleRank(difficulty,rank,stars,platformer);
 const rating=levelRating(levelId,difficulty,rank);
 const face=levelFaceMarkup(rating)||'<img class="rated-level-fallback" src="'+cardFace(difficulty)+'" alt="">';
 const tierLabel=rating.demon?(rating.tier?'GDDL tier '+rating.tier:'GDDL tier pending'):'';
 const tierMark=tierLabel?'<span class="printed-gddl-tier" style="--tier-ink:'+levelTierInk(rating.tier)+
  '" title="'+tierLabel+'" aria-label="'+tierLabel+'">'+gdText(rating.tier||'?')+'</span>':'';
 const pinLabel=protection==='star'?'Favorite':protection==='lock'?'Locked':'';
 const pin=collection&&pinLabel?'<span class="favorite-pin" role="img" aria-label="'+pinLabel+'" title="'+pinLabel+'">'+ico(protection)+'</span>':'';
 return '<span class="game-card-type">'+face+'<span>'+levelDifficultyMarkup(rating,gdText,escape)+'</span>'+pin+'</span>'+
  '<span class="card-art game-card-art">'+shot+status+cardPrintSurface(rarity)+
  (finishes||badge?'<span class="game-card-art-foot">'+finishes+badge+'</span>':'')+
  (flags||serial?'<span class="game-card-flags">'+flags+serial+'</span>':'')+'</span>'+
  '<span class="game-card-copy'+(tierMark?' has-gddl-tier':'')+'">'+tierMark+'<strong class="game-card-name" title="'+escape(name)+
  '" style="--printed-title-size:'+(tierMark?titleSize*.83:titleSize)+'cqw">'+gdText(name)+'</strong>'+
  (byline?'<small class="game-card-byline" title="'+escape(byline)+'">'+escape(byline)+'</small>':'')+
  odds+'<span class="collectible-footer"><span class="game-card-meta">'+rarityBadge(rarity)+
  '<small class="game-card-level">'+gdText('Lv '+level)+'</small></span>'+
  (hp===undefined?'':'<span class="hp" aria-hidden="true"><i></i><i class="hp-shield"></i></span>')+cardStats({hp,maxHp,attack})+'</span></span>'+cardFrontInk(levelId,collection);
}

export function readyCardArtwork(image){
 if(!image.naturalWidth)return;
 image.hidden=false;image.classList.add('ready');paintCardFront(image);
}

if(typeof document!=='undefined'){
 document.addEventListener('load',event=>{
  const img=event.target;
  if(img.matches?.('[data-card-artwork]'))readyCardArtwork(img);
 },true);
 document.addEventListener('error',event=>{
  const img=event.target;
  if(!img.matches?.('[data-card-artwork]'))return;
  const sources=cardImageSources(Number(img.dataset.id),img.dataset.artSize,img.dataset.localCover);
  if(!nextLevelImage(img,sources))img.hidden=true;
 },true);
}
// All playable views print the same face as the binder. Controls and live HP belong to the view.
export function playableCard(card,cover,{stats=card,owned=card,live=false,tag='div',classes='',attrs='',flags='',after='',eager=false,artSize=live?'arena':'small'}={}){
 const row=card.row,id=row?.[0]??card.id,difficulty=row?.[6]??card.difficulty;
 const title=row?.[1]??card.title??card.name,creator=row?.[2]??card.creator;
 const rank=displayCardRank(card),rarity=cardRarity(card,rank);
 const damage=paperScars(card.paper??card.paperCopies?.[0]);
 const finish=Object.hasOwn(finishLabels,card.finish)?card.finish:bestFinish(owned);
 const edition=card.edition??firstCardSerial(Array.isArray(owned?.serials)?owned.serials:owned?.serials?.[finish]);
 const finishes=finish==='standard'?'':'<span class="finish-labels"><span class="'+finish+'-label">'+ico(finish)+' '+finishLabels[finish]+'</span></span>';
 return '<'+tag+(tag==='button'?' type="button"':'')+' class="level-card game-card collectible-card '+finishClass(finish)+' '+classes+
  '" data-card-rarity="'+rarity.id+'" data-finish="'+finish+'" '+attrs+damage.attrs+'>'+
  collectibleFront({id,title,byline:creator?'by '+creator:'',difficulty,rank,stars:row?.[7]??card.stars,
   platformer:row?row[8]==='Platformer':card.platformer,rarity,level:stats.level??1,maxHp:stats.maxHp??stats.hp,
   hp:live?stats.hp:undefined,attack:stats.attack,artSize,localCover:cover(id),eager,edition,finishes,flags})+damage.art+after+'</'+tag+'>';
}
