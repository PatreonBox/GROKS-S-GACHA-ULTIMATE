import {stat} from './card-economy.js';
import {gdText,setGdText} from './gd-text.js';
import {shieldRatio} from './combat-shield.js';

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
