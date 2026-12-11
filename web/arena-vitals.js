import {stat} from './card-economy.js';
import {gdText,setGdText} from './gd-text.js';
import {shieldRatio} from './combat-shield.js';
import {combatSpriteStyle} from './arena-sprites.js';
import {weakDamagePercent} from './combat-status.js';

export const upNext=visible=>'<span class="arena-up-next"'+(visible?'':' hidden')+'>'+gdText('Up next','gold')+'</span>';
export const greenKey='<span class="arena-green-key" role="img" aria-label="Green key" title="Green key" style="'+combatSpriteStyle('key')+'"></span>';

export function debuffBadges(unit,id){
 const badge=(effect,name,icon,description)=>{
  const tip=id+'-'+effect;
  return '<span class="arena-debuff-item"><button type="button" class="arena-debuff" data-effect="'+effect+'" aria-describedby="'+tip+'">'+
   '<span class="arena-debuff-icon"><img src="/interface-art/arena/'+icon+'.png" alt="" draggable="false"></span>'+
   gdText(name,effect==='marked'?'gold':'white')+'</button>'+
   '<span class="arena-debuff-tip" id="'+tip+'" role="tooltip">'+gdText(description)+'</span></span>';
 };
 const marked=unit.hp&&unit.marked?badge('marked','Marked','marked-star','This card will be targeted'):'';
 const weak=unit.hp&&(unit.weak||unit.weakened)?badge('weak','Weak','weak-dislike','Takes '+weakDamagePercent+'% more damage from the next hit'):'';
 return '<span class="arena-debuffs"'+(marked||weak?'':' hidden')+'>'+marked+weak+'</span>';
}

export function syncFallenCard(card,fresh){
 const body=card.closest('.arena-card-body'),next=fresh.closest('.arena-card-body');
 const down=next.hasAttribute('data-fallen');
 body.toggleAttribute('data-fallen',down);
 if(down)body.dataset.defeat=next.dataset.defeat;else delete body.dataset.defeat;
 const slot=body.parentElement,newSlot=next.parentElement;
 slot.querySelector('.arena-up-next').hidden=newSlot.querySelector('.arena-up-next').hidden;
 const key=slot.querySelector('.arena-green-key'),nextKey=newSlot.querySelector('.arena-green-key');
 if(key&&!nextKey)key.remove();else if(!key&&nextKey)slot.insertBefore(nextKey,body);
 const debuffs=body.querySelector('.arena-debuffs'),nextDebuffs=next.querySelector('.arena-debuffs');
 if(debuffs&&nextDebuffs&&debuffs.outerHTML!==nextDebuffs.outerHTML)debuffs.replaceWith(nextDebuffs);
}

export function shieldBadge(shield){
 return '<span class="fighter-shield" data-fighter-shield'+(shield?'':' hidden')+'>'+
  '<img src="/interface-art/arena/shield-badge.webp" alt="" width="20" height="20" draggable="false">'+
  '<span>'+gdText('Shield '+stat(shield||0))+'</span></span>';
}

export function updateShield(el,shield,maxHp){
 el.style.setProperty('--shield-ratio',shieldRatio(shield,maxHp));
 const badge=el.querySelector('[data-fighter-shield]');
 if(badge){
  badge.hidden=!shield;
  if(shield)setGdText(badge.lastElementChild,'Shield '+stat(shield));
 }
}
