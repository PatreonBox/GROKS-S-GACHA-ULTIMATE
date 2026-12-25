import {routines} from './arena-defaults.js';
import {routineVersion} from './arena-loadout.js';
import {arenaCharge,arenaMoveContents,arenaOrb} from './arena-stage.js';
import {gdText} from './gd-text.js';
import {combatLogText} from './display-numbers.js';
import {battleLoadout,enemyIntent,tacticDescription,forecastMove,liveOrb,linkOrbs,liveRiposte,riposteBonus} from './battle-engine.js';
import {arenaSkillsFor,technique,hasOpening,signatureDetail,mirroredSkill,execution} from './card-skills.js';
import {moveArt,moveArts,skillArtwork} from './combat-arts.js';
import {stat} from './card-economy.js';
import {ico} from './icons.js';
import {cardMoveDetails} from './card-move-details.js';

function commands(b,actor,target){
 const a=b.allies[actor],intent=enemyIntent(b),victim=b.enemies[target];
 const orb=liveOrb(victim,b.seq),linked=orb&&orb.owner!==a.id;
 const riposte=liveRiposte(victim,b.seq),ripostePct=riposte?Math.round(riposte.boost*100):0;
 const coverPct=Math.round(riposteBonus(intent.charged)*100);
 const title=name=>name.startsWith(a.name+' · ')?name.slice(a.name.length+3):name;
 const moves=battleLoadout(b,a).filter(move=>move.level<=(a.level??1)).map(({id,label,key})=>{
  const {kit,cost,wait}=tacticDescription(b,a,id);
  if(id==='strike')return {id,key,charge:0,label,name:title(kit.basicName),art:kit.basicArt,
   artwork:skillArtwork(kit,'basic'),reason:'',bonus:!!riposte,note:riposte?'+'+ripostePct+'% riposte · +1 charge':'+1 charge',
   detail:technique(kit,kit.basic).text+' If the enemy survives, primes the '+linkOrbs[a.role].name+' for two turns.'};
  const borrowed=mirroredSkill(kit,victim,u=>arenaSkillsFor(u,0,b.movesVersion>=routineVersion)),boost=hasOpening(kit.trigger,a,victim,b.enemies);
  return {id,key,charge:cost,cooldown:wait,ultimate:id==='ultimate',label,name:title(kit.signatureName),art:kit.signatureArt,
   artwork:skillArtwork(kit,'signature'),
   reason:wait?'Cooldown: '+wait+(wait===1?' Turn':' Turns'):b.charge<cost?'Needs '+cost+' charge':'',
   note:cost+' charge'+(linked?' · Orb link':borrowed?' · Mirror':boost?' · +20% opening':''),
   detail:(borrowed?'Copies '+borrowed.signatureName+'. '+signatureDetail(borrowed):signatureDetail(kit))+
    (linked?' Triggers the '+linkOrbs[orb.role].name+'.':'')+' Special attacks share this card’s cooldown.'};
 });
 moves.push(
  {id:'break',key:4,charge:1,label:'Disrupt',name:'Break cast',art:'disrupt',reason:!intent.charged?'No charged cast':b.charge<1?'Needs 1 charge':'',
   note:'Auto-targets the caster · 1 charge',detail:'Stops '+b.enemies[intent.index].name+'’s announced charged move and seals that card’s signatures for three turns.'},
  {id:'guard',key:5,charge:0,label:'Cover',name:'Protect ally',art:'shield',reason:'',note:'Heal · +1 charge',
   detail:'Heal '+b.allies[intent.aim].name+' for '+(b.remix===10565740?'22':'12')+'% of max HP and cut incoming damage by 71%. Gain 1 charge. If the ally survives, your next attack on the caster gains '+coverPct+'% damage.'}
 );
 for(const m of moves){
  m.color=routines.get(m.artwork?.routine)?.ink||moveArts[m.art].color;
  if(!m.reason)m.preview=forecastMove(b,m.id,m.id==='break'?intent.index:target);
 }
 return moves;
}

export function lockCommands(command){
 command.classList.add('is-resolving');
 command.setAttribute('aria-busy','true');
 command.querySelectorAll('button').forEach(button=>button.disabled=true);
}

export function consoleView(b,actor,target,enc){
 const a=b.allies[actor],victim=b.enemies[target],moves=commands(b,actor,target);
 const orb=liveOrb(victim,b.seq),link=linkOrbs[orb?.role??a.role];
 const orbLine=orb?(orb.owner===a.id?'Teammate can link '+link.name:'Signature links '+link.name)+' · '+(orb.expires-b.seq)+'T':moves[0].name+' primes the '+link.name;
 const deck=moves.map(m=>{
  const f=m.preview;
  const impact=m.reason||(m.id==='guard'?(f.incoming?'~'+stat(f.incoming)+' incoming':'Safe this turn'):'~'+stat(f.dealt)+' DMG'+(f.knockouts?' · KO':''));
  const answer=f?(f.stopsCast?'Stops the enemy cast':f.injuries?'An ally may fall':'Enemy reply ~'+stat(f.incoming)+' DMG'):'';
  const key=String(m.key);
  const cooldown=m.cooldown?'<span class="move-cooldown" aria-hidden="true">'+gdText(m.reason)+'</span>':'';
  return '<button class="console-move'+(m.bonus?' has-riposte':'')+'" data-move="'+m.id+'" data-charge="'+m.charge+'"'+(m.ultimate?' data-ultimate':'')+
   (m.cooldown?' data-cooldown="'+m.cooldown+'"':'')+' style="--move:'+m.color+'" '+(m.reason?'disabled ':'')+
   'title="'+enc((m.cooldown?m.reason+'. ':'')+m.detail+(answer?' '+answer+'.':''))+'" aria-label="'+enc(m.label+' · '+m.name+'. '+impact+'. '+m.note+'. '+m.detail)+'">'+
   arenaMoveContents({...m,art:m.id==='guard'?'cover':m.art,impact:m.cooldown?'':impact,key},enc)+cooldown+'</button>';
 }).join('');
 return '<section class="command live-console" aria-label="Turn controls"><div class="console-heading"><h2>'+gdText('Turn controls')+'</h2>'+arenaCharge(b.charge,3)+'</div><div class="command-matchup"><span class="cmd-names"><b title="'+enc(a.name)+'">'+enc(a.name)+'</b><span class="aim-symbol" aria-hidden="true">›</span><strong title="'+enc(victim.name)+'">'+enc(victim.name)+'</strong></span><button class="outline move-library-button" data-move-library>'+ico('list')+' '+gdText('Moves')+'</button></div><div class="command-rack">'+deck+'</div><div class="command-foot"><p class="link-readout" style="--orb:'+link.color+'">'+arenaOrb(link.sprite)+enc(orbLine)+'</p></div></section>';
}

export function intentView(b,actor,target,enc){
 const intent=enemyIntent(b),from=b.enemies[intent.index],to=b.allies[intent.aim];
 const f=forecastMove(b,'strike',target);
 const reply=intent.staggered?'Misses this attack':f.stopsCast?'Attack stops this cast':f.injuries?'Ally at risk on attack':'After attack ~'+stat(f.incoming)+' squad damage';
 const brief=intent.staggered?'Misses attack':f.stopsCast?'Attack stops cast':f.injuries?'Ally at risk':'Reply ~'+stat(f.incoming);
 const name=intent.name.startsWith(from.name+' · ')?intent.name.slice(from.name.length+3):intent.name;
 const artwork=intent.staggered?null:skillArtwork(arenaSkillsFor(from,0,b.movesVersion>=routineVersion),intent.charged?'signature':'basic');
 return '<div class="live-intent '+(intent.charged?'is-charged':'')+'"><div class="intent-glyph">'+moveArt(intent.staggered?'disrupt':intent.art,artwork)+'</div><div class="intent-copy"><small>'+(intent.charged?'Charged enemy cast':'Enemy intent')+'</small><strong>'+enc(name)+'</strong><span>'+enc(from.name)+(intent.staggered?' is recovering':' targets <b>'+enc(to.name)+'</b>')+'</span></div><div class="intent-answer"><span data-brief="'+enc(brief)+'">'+enc(reply)+'</span></div></div>';
}

export function ordersView(b,actor,target,enc,objectives=[]){
 const active=b.status==='active',moves=active?commands(b,actor,target):[],victim=b.enemies[target],ally=b.allies[actor],orb=liveOrb(victim,b.seq);
 const forecast=moves.map(m=>{
  const f=m.preview;
  const response=f?.stopsCast?'Cast stopped':f?.incoming?'Enemy reply ≈ '+stat(f.incoming)+' damage':'No enemy damage';
  const outcome=f?[(f.dealt?'Deals ≈ '+stat(f.dealt)+' damage':''),response,f.injuries?'Ally at risk':''].filter(Boolean).join(' · '):m.reason;
  return '<li><b>'+m.label+' · '+enc(m.name)+'</b><span>'+enc(m.detail)+'</span><small>'+enc(outcome)+'</small></li>';
 }).join('');
 const rules=Object.values(linkOrbs).map(o=>'<li style="--orb:'+o.color+'">'+arenaOrb(o.sprite)+'<b>'+o.name+'</b> '+o.rule+'.</li>').join('');
 const log=b.log.length?'<ol class="turn-history">'+b.log.map(x=>'<li>'+enc(combatLogText(x))+'</li>').join('')+'</ol>':'<p>No turns played yet.</p>';
 const passive=b.allies.some(u=>u.hp&&u.id===execution.id)?'<p class="steal-rule"><b>'+execution.name+'</b> '+enc(execution.rule)+'</p>':'';
 const warned=b.enemies.some(u=>u.hp&&u.id===execution.id)?'<p class="steal-rule"><b>Enemy Kill Steal</b> KILLSTEALER executes an ally left below 20% HP.</p>':'';
 const tactics=active?'<section data-orders-panel="tactics" id="ordersTactics" hidden>'+
  (objectives.length?'<p class="order-objectives"><b>Stage objectives</b> · '+enc(objectives.join(' · '))+'</p>':'')+
  '<h3>'+enc(ally.name)+' → '+enc(victim.name)+'</h3><ul class="move-details">'+forecast+'</ul>'+passive+warned+
  '<h3>Jump orb links</h3><p>Attack to prime an enemy for two turns. Land a different teammate’s signature on that enemy to add 35% ATK damage and trigger the orb. Another basic attack replaces the orb.</p>'+
  '<ul class="orb-rules">'+rules+'</ul><p>'+(orb?'The selected target holds the '+linkOrbs[orb.role].name+'. ':'')+'Allies take turns in squad order. Select an enemy to aim your next move.</p></section>':'';
 return '<dialog class="orders-sheet battle-orders" aria-labelledby="battleOrdersTitle">'+
  '<header class="orders-head"><h2 id="battleOrdersTitle">'+gdText(active?'Tactics & log':'Battle log')+'</h2><button type="button" class="iconbtn" aria-label="Close" data-close-orders>'+ico('x')+'</button></header>'+
  (active?'<nav class="order-tabs" aria-label="Battle notes">'+
   '<button type="button" class="outline" data-orders-pane="log" aria-controls="ordersLog" aria-pressed="true">'+gdText('Battle log · '+b.seq)+'</button>'+
   '<button type="button" class="outline" data-orders-pane="tactics" aria-controls="ordersTactics" aria-pressed="false">'+gdText('Tactics')+'</button></nav>':'')+
  '<div class="orders-body"><section data-orders-panel="log" id="ordersLog"><p>'+b.seq+' '+(b.seq===1?'turn':'turns')+' played</p>'+log+'</section>'+tactics+'</div></dialog>';
}

export function techniqueView(b,actor,enc){
 const card=b.allies[actor],loadout=battleLoadout(b,card);
 return '<dialog class="orders-sheet signature-library" aria-label="'+enc(card.name+' move library')+'">'+
  '<div class="orders-head"><div><small>'+enc(card.name)+' · Card Lv '+card.level+'</small><h2>'+gdText('Move library')+'</h2></div>'+
  '<button class="iconbtn" aria-label="Close" data-close-orders>'+ico('x')+'</button></div>'+
  cardMoveDetails(card,enc,{loadout,cost:slot=>tacticDescription(b,card,slot.id).cost})+'</dialog>';
}
