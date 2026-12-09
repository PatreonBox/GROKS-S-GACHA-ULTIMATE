import {arenaCharge,arenaMoveContents,arenaOrb} from './arena-stage.js';
import {gdText} from './gd-text.js';
import {combatLogText} from './display-numbers.js';
import {enemyIntent,tacticDescription,forecastMove,liveOrb,linkOrbs,liveRiposte,riposteBonus} from './battle-engine.js';
import {arenaSkillsFor,technique,hasOpening,techniquesFor,techniqueStyles,signatureCost,signatureDetail,mirroredSkill,execution} from './card-skills.js';
import {topDemonAttacks} from './top-demon-attacks.js';
import {arenaUltimates} from './arena-ultimates.js';
import {moveArt,moveArts,skillArtwork} from './combat-arts.js';
import {stat} from './card-economy.js';
import {ico} from './icons.js';
import {personalSignatureGroup} from './extreme-signatures.js';

function commands(b,actor,target){
 const a=b.allies[actor],intent=enemyIntent(b),victim=b.enemies[target];
 const {kit,cost,wait}=tacticDescription(b,a),orb=liveOrb(victim,b.seq);
 const linked=orb&&orb.owner!==a.id,boost=hasOpening(kit.trigger,a,victim,b.enemies);
 const riposte=liveRiposte(victim,b.seq),ripostePct=riposte?Math.round(riposte.boost*100):0;
 const coverPct=Math.round(riposteBonus(intent.charged)*100);
 const enabledBreak=intent.charged&&b.charge>0;
 const title=name=>name.startsWith(a.name+' · ')?name.slice(a.name.length+3):name;
 const borrowed=mirroredSkill(kit,victim,arenaSkillsFor),signature=borrowed||kit;
 const ultimate=arenaUltimates.has(kit.signatureScene)||kit.cost>=3||cost>=3;
 const details=borrowed?'Copies '+borrowed.signatureName+'. '+signatureDetail(borrowed):signatureDetail(kit);
 const moves=[
  {id:'strike',charge:0,label:'Attack',name:title(kit.basicName),art:kit.basicArt,artwork:skillArtwork(kit,'basic'),reason:'',bonus:!!riposte,note:riposte?'+'+ripostePct+'% riposte · +1 charge':'+1 charge',detail:technique(kit,kit.basic).text+' Primes the '+linkOrbs[a.role].name+' for two turns.'+(riposte?' Uses the open riposte for +'+ripostePct+'% damage.':'')},
  {id:'pulse',charge:cost,ultimate,label:ultimate?'Ultimate':'Signature',name:title(kit.signatureName),art:signature.signatureArt,artwork:skillArtwork(kit,'signature'),reason:wait?'Ready in '+wait+(wait===1?' turn':' turns'):b.charge<cost?'Needs '+cost+' charge':'',note:cost+' charge'+(linked?' · Orb link':borrowed?' · Copy':boost?' · +20% opening':''),detail:details+(linked?' Triggers '+linkOrbs[orb.role].name+'.':'')},
  {id:'break',charge:1,label:'Disrupt',name:'Break cast',art:'disrupt',reason:enabledBreak?'':intent.charged?'Needs 1 charge':'No charged cast',note:'1 charge · 3T seal',detail:'Auto-aim at '+b.enemies[intent.index].name+', cancel its charged attack, and seal its signature for three turns.'},
  {id:'guard',charge:0,label:'Cover',name:'Protect ally',art:'shield',reason:'',note:intent.staggered?'Heal · +1 charge':'Sets +'+coverPct+'% riposte',detail:'Restore '+(b.remix===10565740?'22':'12')+'% HP to '+b.allies[intent.aim].name+' and reduce incoming damage by 71%. Gain one charge. If the protected ally survives the cast, the next basic hit on its caster gains +'+coverPct+'% damage for three turns.'}
 ];
 for(const m of moves){
  m.color=moveArts[m.art].color;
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
 const deck=moves.map((m,i)=>{
  const f=m.preview;
  const impact=m.reason||(m.id==='guard'?(f.incoming?'~'+stat(f.incoming)+' incoming':'Safe this turn'):'~'+stat(f.dealt)+' DMG'+(f.knockouts?' · KO':''));
  const answer=f?(f.stopsCast?'Stops the enemy cast':f.injuries?'An ally may fall':'Enemy reply ~'+stat(f.incoming)+' DMG'):'';
  const key=String(i+1);
  return '<button class="console-move'+(m.bonus?' has-riposte':'')+'" data-move="'+m.id+'" data-charge="'+m.charge+'"'+(m.ultimate?' data-ultimate':'')+' style="--move:'+m.color+'" '+(m.reason?'disabled ':'')+'title="'+enc(m.detail+(answer?' '+answer+'.':''))+'" aria-label="'+enc(m.label+' · '+m.name+'. '+impact+'. '+m.note+'. '+m.detail)+'">'+arenaMoveContents({...m,art:m.id==='guard'?'cover':m.art,impact,key},enc)+'</button>';
 }).join('');
 return '<section class="command live-console" aria-label="Turn controls"><div class="console-heading"><h2>'+gdText('Turn controls')+'</h2>'+arenaCharge(b.charge,3)+'</div><div class="command-matchup"><span class="cmd-names"><b title="'+enc(a.name)+'">'+enc(a.name)+'</b><span class="aim-symbol" aria-hidden="true">›</span><strong title="'+enc(victim.name)+'">'+enc(victim.name)+'</strong></span><button class="outline move-library-button" data-move-library>'+ico('list')+' '+gdText('Moves')+'</button></div><div class="command-rack">'+deck+'</div><div class="command-foot"><p class="link-readout" style="--orb:'+link.color+'">'+arenaOrb(link.sprite)+enc(orbLine)+'</p></div></section>';
}

export function intentView(b,actor,target,enc){
 const intent=enemyIntent(b),from=b.enemies[intent.index],to=b.allies[intent.aim];
 const f=forecastMove(b,'strike',target);
 const reply=intent.staggered?'Misses this attack':f.stopsCast?'Attack stops this cast':f.injuries?'Ally at risk on attack':'After attack ~'+stat(f.incoming)+' squad damage';
 const brief=intent.staggered?'Misses attack':f.stopsCast?'Attack stops cast':f.injuries?'Ally at risk':'Reply ~'+stat(f.incoming);
 const name=intent.name.startsWith(from.name+' · ')?intent.name.slice(from.name.length+3):intent.name;
 const artwork=intent.staggered?null:skillArtwork(arenaSkillsFor(from),intent.charged?'signature':'basic');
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
  '<header class="orders-head"><h2 id="battleOrdersTitle">'+gdText(active?'Tactics & log':'Battle log')+'</h2><button type="button" class="outline" data-close-orders>'+ico('x')+' '+gdText('Close')+'</button></header>'+
  (active?'<nav class="order-tabs" aria-label="Battle notes">'+
   '<button type="button" class="outline" data-orders-pane="log" aria-controls="ordersLog" aria-pressed="true">Battle log · '+b.seq+'</button>'+
   '<button type="button" class="outline" data-orders-pane="tactics" aria-controls="ordersTactics" aria-pressed="false">Tactics</button></nav>':'')+
  '<div class="orders-body"><section data-orders-panel="log" id="ordersLog"><p>'+b.seq+' '+(b.seq===1?'turn':'turns')+' played</p>'+log+'</section>'+tactics+'</div></dialog>';
}

export const namedTechniqueForms=['Level moves',personalSignatureGroup,'Bonus moves'];

export function techniqueView(b,actor,enc){
 const card=b.allies[actor],options=techniquesFor(card),base=options[0];
 const equipped=b.techniques?.[card.id]||0,activeStyle=options.find(m=>m.choice===equipped)?.style||0;
 const groups=new Map(namedTechniqueForms.map(name=>[name,[]]));
 for(const option of options){
  const name=option.group||'Level moves';
  if(!groups.has(name))groups.set(name,[]);
  groups.get(name).push(option);
 }
 const groupList=[...groups.keys()].filter(n=>groups.get(n).length);
 const ordered=[...groups.values()].flat();
 const entries=ordered.map(m=>{
  const group=m.group||'Level moves',active=equipped===m.choice,style=m.style||0;
  const prefix=card.name+' · ',name=m.signatureName.startsWith(prefix)?m.signatureName.slice(prefix.length):m.signatureName;
  const ranked=!m.choice&&m.native?.rank,scene=topDemonAttacks.get(m.signatureScene);
  return '<article class="technique-card'+(ranked||group===personalSignatureGroup?' list-signature':'')+'" data-form="'+group+'" data-style="'+style+'" '+(style===activeStyle?'':'hidden ')+'style="--move:'+moveArts[m.signatureArt].color+'">'+
   moveArt(m.signatureArt,skillArtwork(m,'signature'))+'<div><small>'+enc(ranked?'Main List #'+ranked:group===personalSignatureGroup?'Personal signature':m.group||(!m.choice?'Signature':'Alternate signature'))+' · '+signatureCost(b,m)+' charge</small>'+
   '<strong>'+enc(name)+'</strong>'+(scene?'<p class="technique-quip">'+enc(scene.quip)+'</p>':'')+'<p>'+enc(signatureDetail(m))+'</p></div>'+
   '<button type="button" class="outline" data-technique-choice="'+m.choice+'" '+(active?'disabled':'')+' aria-label="'+enc((active?'Equipped ':'Equip ')+name)+'">'+(active?'Equipped':'Equip')+'</button></article>';
 }).join('');
 const basic=base.basicName.startsWith(card.name+' · ')?base.basicName.slice(card.name.length+3):base.basicName;
 const passive=card.id===execution.id?'<p class="steal-rule"><b>'+execution.name+'</b> '+enc(execution.rule)+'</p>':'';
 return '<dialog class="orders-sheet signature-library" aria-label="'+enc(card.name+' move library')+'"><div class="orders-head"><div><small>'+enc(card.name)+' · '+options.length+' signatures</small><h2>'+gdText('Move library')+'</h2></div><button class="outline" data-close-orders>'+ico('x')+' '+gdText('Close')+'</button></div>'+
  '<div class="technique-summary">'+moveArt(base.basicArt,skillArtwork(base,'basic'))+'<div><small>Basic attack</small><b>'+enc(basic)+'</b></div>'+
  '<div class="technique-filters"><label>Style <select data-technique-style>'+
  techniqueStyles.map((n,i)=>'<option value="'+i+'" '+(i===activeStyle?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
  '<label>Signature form <select data-technique-filter><option value="">All forms</option>'+
  groupList.map(n=>'<option '+(activeStyle&&namedTechniqueForms.includes(n)?'disabled':'')+'>'+n+'</option>').join('')+'</select></label></div></div>'+passive+
  '<div class="technique-grid">'+entries+'</div></dialog>';
}
