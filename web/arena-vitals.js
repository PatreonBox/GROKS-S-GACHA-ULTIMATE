import {stat} from './card-economy.js';
import {gdText,setGdText} from './gd-text.js';
import {shieldRatio} from './combat-shield.js';
import {combatSpriteStyle} from './arena-sprites.js';

export const upNext=visible=>'<span class="arena-up-next"'+(visible?'':' hidden')+'>'+gdText('Up next','gold')+'</span>';
export const greenKey='<span class="arena-green-key" role="img" aria-label="Green key" title="Green key" style="'+combatSpriteStyle('key')+'"></span>';

export function syncFallenCard(card,fresh){
 const body=card.closest('.arena-card-body'),next=fresh.closest('.arena-card-body');
 const down=next.hasAttribute('data-fallen');
 body.toggleAttribute('data-fallen',down);
 if(down)body.dataset.defeat=next.dataset.defeat;else delete body.dataset.defeat;
 const slot=body.parentElement,newSlot=next.parentElement;
 slot.querySelector('.arena-up-next').hidden=newSlot.querySelector('.arena-up-next').hidden;
 const key=slot.querySelector('.arena-green-key'),nextKey=newSlot.querySelector('.arena-green-key');
 if(key&&!nextKey)key.remove();else if(!key&&nextKey)slot.insertBefore(nextKey,body);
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
