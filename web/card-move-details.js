import {linkOrbs} from './battle-engine.js';
import {levelElement} from './demon-techniques.js';
import {arenaLoadout,arenaMoveSummary} from './arena-loadout.js';
import {execution} from './card-skills.js';
import {moveArt} from './combat-arts.js';
import {stat} from './card-economy.js';
import {arenaAttackScene} from './arena-move-catalog.js';
import {gdText} from './gd-text.js';

export function cardMoveDetails(card,enc,{loadout=arenaLoadout(card),cost=slot=>slot.kit.cost}={}){
 const name=move=>move.startsWith(card.name+' · ')?move.slice(card.name.length+3):move;
 const entries=loadout.map(slot=>{
  const {kit,id,label,level}=slot,basic=id==='strike',summary=arenaMoveSummary(slot);
  const locked=(card.level??1)<level,damage=stat(Math.round(card.attack*(basic?kit.basicPower:kit.power)))+' base damage';
  const info=basic?damage+' · +1 charge':damage+' · '+cost(slot)+' charge · '+kit.cooldown+'-turn cooldown';
  const orb=linkOrbs[card.role];
  const description=summary.detail+(basic&&orb?' Primes the '+orb.name+' for a teammate’s special attack.':'');
  const quip=!basic&&arenaAttackScene(kit.signatureScene,kit.arenaSlot)?.quip;
  const unlock=level>1?' · '+(locked?'Unlocks at Lv '+level:'Unlocked at Lv '+level):'';
  return '<article class="card-move-detail'+(locked?' is-locked':'')+'" data-move-slot="'+id+'">'+
   moveArt(summary.art,summary.artwork)+
   '<div><small>'+gdText(label+unlock)+'</small><strong>'+gdText(name(summary.name))+'</strong>'+
   (quip?'<p class="technique-quip">'+enc(quip)+'</p>':'')+'<p class="card-move-meta">'+enc(info)+'</p><p>'+enc(description)+'</p></div></article>';
 }).join('');
 const passive=Number(card.id)===execution.id?'<p class="steal-rule"><b>'+execution.name+'</b> '+enc(execution.rule)+'</p>':'';
 return '<section class="card-kit"><h3>'+gdText(levelElement(loadout[0].kit,card.name??card[1])+' · Attacks and abilities')+'</h3><div class="card-moves">'+entries+'</div>'+passive+'</section>';
}
