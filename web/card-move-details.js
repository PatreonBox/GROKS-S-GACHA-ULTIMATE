import {linkOrbs} from './battle-engine.js';
import {arenaSkillsFor,execution,signatureDetail,technique} from './card-skills.js';
import {moveArt,skillArtwork} from './combat-arts.js';
import {stat} from './card-economy.js';
import {topDemonAttacks} from './top-demon-attacks.js';
import {arenaUltimates} from './arena-ultimates.js';

export function cardMoveDetails(card,enc,{kit=arenaSkillsFor(card),cost=kit.cost,wait=0}={}){
 const name=move=>move.startsWith(card.name+' · ')?move.slice(card.name.length+3):move;
 const damage=power=>stat(Math.round(card.attack*power))+' base damage';
 const turns=n=>n+' '+(n===1?'turn':'turns');
 const move=(kind,label,id,title,info,description,quip)=>'<article class="card-move-detail">'+moveArt(id,skillArtwork(kit,kind))+
  '<div><small>'+enc(label)+'</small><strong>'+enc(name(title))+'</strong>'+
  (quip?'<p class="technique-quip">'+enc(quip)+'</p>':'')+'<p class="card-move-meta">'+enc(info)+'</p><p>'+enc(description)+'</p></div></article>';
 const basic=move('basic','Basic attack',kit.basicArt,kit.basicName,damage(kit.basicPower)+' · +1 charge',
  technique(kit,kit.basic).text+(linkOrbs[card.role]?' Primes the '+linkOrbs[card.role].name+' for a teammate’s signature.':''));
 const signature=move('signature',arenaUltimates.has(kit.signatureScene)?'Ultimate':'Signature',kit.signatureArt,kit.signatureName,damage(kit.power)+' · '+cost+' charge · '+turns(kit.cooldown)+' cooldown'+
  (wait?' · Ready in '+turns(wait):''),signatureDetail(kit),topDemonAttacks.get(kit.signatureScene)?.quip);
 const passive=Number(card.id)===execution.id?'<p class="steal-rule"><b>'+enc(execution.name)+'</b> '+enc(execution.rule)+'</p>':'';
 return '<section class="card-kit"><h3>Attacks and abilities</h3><div class="card-moves">'+basic+signature+'</div>'+passive+'</section>';
}
