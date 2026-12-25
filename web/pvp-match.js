import {routines} from './arena-defaults.js';
import {technique} from './card-skills.js';
import {pvpLesson} from './pvp-tutorial.js';
import {debuffBadges,shieldBadge,syncFallenCard,upNext} from './arena-vitals.js';
import {combatTarget,weakDamagePercent} from './combat-status.js';
import {shieldRatio} from './combat-shield.js';
import {defeatMode,fallenMarkup} from './arena-defeat.js';
import {createTutorialPointer} from './tutorial-pointer.js';
import {compactStat,combatLogText} from './display-numbers.js';
import {gdText} from './gd-text.js';
import {arenaCharge,arenaDeck,arenaMoveContents,bindArenaCamera,cameraTools,cardChassis} from './arena-stage.js';
import {arenaScenery,pvpScene} from './arena-scenes.js';
import {prepareArenaSprites} from './combat-fx.js';
import {playCardTurn} from './card-combat.js';
import {moveArts,schoolArt,skillArtwork} from './combat-arts.js';
import {ico} from './icons.js';
import {arenaRank,trophyIcon} from './pvp-ranks.js';
import {showPvpRankUp} from './pvp-rank-up.js';
import {duelPreview,myPilotTurn,duelMoves,fixedDuelMovesVersion,previewDuelGuard,previewDuelStrike} from './pvp-rules.js';
import {stat} from './card-economy.js';
import {frameTint,playableCard} from './card-frame.js';
import {features} from './level-access.js';
import {arenaAttackScene} from './arena-move-catalog.js';

const signed=n=>(n>0?'+':'')+compactStat(n);
const heading=actor=>name=>name?.startsWith(actor.name+' · ')?name.slice(actor.name.length+3):name;
const signatureNotes={chain:'Hits all other rivals',siphon:'Heals the most injured ally',ward:'Shields the most injured ally',
 rupture:'Mark draws the next attack and increases its damage by 20%',vortex:'Weak increases the next hit taken by '+weakDamagePercent+'%',
 surge:'Deals 16% more above 70% HP',shatter:'Removes 65% of target shield',lance:'Deals 45% more to marked rivals'};
const keys={1:'strike',2:'signature',3:'ultimate',4:'guard'};
const rankUpStorage='gdlb-arena-rank-up';

function rankUpSeen(){
 try{return sessionStorage.getItem(rankUpStorage);}catch{return null;}
}

function unitTile(unit,index,side,{selected,active,upcoming,enabled,enc,coverSource}){
 const enemy=side==='enemies',down=unit.hp===0,tint=frameTint(unit.difficulty);
 const tag=enemy?'button':'div';
 const style='--unit:'+tint+';--hp-ratio:'+(unit.hp/unit.maxHp)+';--shield-ratio:'+shieldRatio(down?0:unit.shield,unit.maxHp);
 const target=enemy?'data-target="'+index+'" aria-pressed="'+selected+'" aria-label="'+enc('Target '+unit.name+', '+unit.hp+' of '+unit.maxHp+' HP')+'"'+(enabled&&!down?'':' disabled'):active?' aria-current="true"':'';
 return '<div class="arena-slot" style="--unit:'+tint+'"><i class="arena-socket" aria-hidden="true"></i>'+
  upNext(upcoming&&!down)+'<div class="arena-card-body card-stock"'+fallenMarkup(unit)+'>'+cardChassis(unit)+
  playableCard(unit,coverSource,{tag,live:true,eager:true,classes:'fighter full-card'+(selected?(enemy?' targeted':' pvp-selected-ally'):'')+(active?' acting':'')+(down?' down':''),
   attrs:'data-unit="'+side+'-'+index+'" style="'+style+'" '+target,
   after:'<span class="fighter-state">'+shieldBadge(down?0:unit.shield)+(down?'':unit.lock?' <b>LOCK</b>':unit.evade?' <b>EVADE</b>':unit.stagger?' <b>DAZED</b>':'')+'</span>'})+
   debuffBadges(unit,'pvp-'+side+'-'+index)+'</div></div>';
}

function moveButton({id,label,title,art,artwork,impact,note,detail,key,charge,disabled,enc}){
 const color=routines.get(artwork?.routine)?.ink||moveArts[art]?.color||'#8ce6f2';
 return '<button type="button" class="console-move" data-pvp="'+id+'" data-charge="'+charge+'"'+(label==='Ultimate'?' data-ultimate':'')+' style="--move:'+color+'" '+
  (disabled?'disabled ':'')+'title="'+enc(label+' · '+title+' · '+impact+' · '+note+(detail?' · '+detail:''))+'">'+
  arenaMoveContents({label,name:title,art:id==='guard'?'guard':art,artwork,impact,note,key},enc)+'</button>';
}

function moves(match,target,disabled,status,enc){
 const home=match.sides[match.seat],away=match.sides[1-match.seat],actor=home.cards[home.cursor],victim=away.cards[target];
 const name=heading(actor),canAct=!disabled&&myPilotTurn(match);
 const deck=duelMoves(actor,match.statsVersion).filter(skill=>skill.level<=(actor.level??1)).map(skill=>{
  const {id,key,label,art,school,cost,kit}=skill;
  const sim=duelPreview(match,match.seat,id,target),locked=actor.lock>0&&cost;
  const damage=sim?.damage??previewDuelStrike(actor,victim,id,match.statsVersion);
  const impact=locked?'Locked':home.energy<cost?'Needs '+cost+' charge':
   (damage?stat(Math.min(damage,victim.hp))+' DMG'+(damage>=victim.hp?' · KO':''):sim?.shield?stat(sim.shield)+' shield':'Blocked')+
   (sim?.count>1?' · '+sim.count+' foes':'');
  const effect=skill.rule?skill.rule.detail.split('. ')[1]?.replace(/\.$/,''):
   skill.modern?technique(kit,school).text:skill.area?'Hits all other rivals for '+Math.round(skill.area*100)+'% ATK':signatureNotes[school];
  const note=cost?cost+' charge'+(effect?' · '+effect:''):'+1 charge'+(skill.modern&&effect?' · '+effect:'');
  const artwork=kit?skillArtwork(kit,skill.kind):{level:actor.id,kind:cost?'signature':'basic',ranked:true};
  return {id,key,label,art,artwork,title:name(skill.name),impact,note,detail:skill.rule?.detail,
   charge:cost,disabled:!canAct||locked||home.energy<cost,enc};
 });
 deck.push({id:'guard',charge:0,label:'Defense',title:'Guard',art:'shield',impact:'+'+stat(previewDuelGuard(actor,match.statsVersion))+' shield',
  note:actor.role==='Tank'?'+2 charge · self + injured ally':'+2 charge · shields self',disabled:!canAct,key:4,enc});
 return '<section class="command live-console" aria-label="Turn controls"><div class="console-heading"><h2>'+gdText('Turn controls')+'</h2>'+arenaCharge(home.energy,4)+'</div>'+
  '<p class="pvp-command-status">'+enc(status)+'</p>'+
  '<div class="command-matchup"><span class="cmd-names"><b title="'+enc(actor.name)+'">'+enc(actor.name)+(actor.role?' · '+actor.role:'')+'</b><span class="aim-symbol" aria-hidden="true">›</span>'+
  '<strong title="'+enc(victim.name)+'">'+enc(victim.name)+'</strong></span></div>'+
  '<div class="command-rack">'+deck.map(moveButton).join('')+'</div></section>';
}

function result(match,busy,enc){
 const won=match.winner===match.seat;
 if(match.tutorial)return '<section class="command live-console pvp-match-result" aria-label="Tutorial result">'+
  '<h2>'+gdText(won?'PvP lesson complete':'Practice finished','gold')+'</h2><p>'+enc(match.reason)+'</p>'+
  '<button type="button" data-pvp="dismiss" class="bt-primary">'+gdText('Back to Arena')+'</button></section>';
 if(match.friendly)return '<section class="command live-console pvp-match-result'+(won?' pvp-victory':'')+'" aria-label="Friendly match result">'+
  ico('pvp')+'<h2>'+gdText(won?'Victory':'Defeat',won?'gold':'white')+'</h2><p>'+enc(match.reason)+'</p><strong>'+gdText(match.sandboxPractice?'Admin test fight':match.sameClan?'Same clan · 0 Elo':match.team?'Team battle':'Friendly card battle')+'</strong>'+
  '<p>Rank and placements stay unchanged.</p>'+(match.privateRoom?'<button type="button" data-pvp="rematch" '+(busy?'disabled':'')+'>'+gdText('Rematch')+'</button>':'')+'<button type="button" class="bt-primary" data-pvp="dismiss" '+(busy?'disabled':'')+'>'+
  ico('exit')+' '+gdText(match.sandboxPractice?'Back to test lobby':'Back to arena')+'</button></section>';
 const rating=match.ratings[match.seat],rank=arenaRank(rating.after);
 return '<section class="command live-console pvp-match-result'+(won?' pvp-victory':'')+'" aria-label="Match result">'+
  trophyIcon(rank)+'<h2>'+gdText(won?'Victory':'Defeat',won?'gold':'white')+'</h2><p>'+enc(match.reason)+'</p>'+
  '<strong class="pvp-result-elo">'+signed(rating.delta)+' Elo</strong>'+
  '<p>'+compactStat(rating.before)+' → '+compactStat(rating.after)+' · '+rank.name+'</p>'+
  '<dl><div><dt>Match result</dt><dd>'+signed(rating.result)+'</dd></div><div><dt>Fight performance</dt><dd>'+signed(rating.performance)+'</dd></div>'+
  (rating.limit?'<div><dt>Rating limit</dt><dd>'+signed(rating.limit)+'</dd></div>':'')+'</dl>'+
  '<button type="button" class="bt-primary" data-pvp="dismiss" '+(busy?'disabled aria-busy="true"':'')+'>'+
  ico('exit')+' '+gdText(busy?'Returning to arena…':'Back to arena')+'</button></section>';
}

function matchMarkup(match,{target,pending,playing,reconnecting,sound,enc,coverSource}){
 const {seat,turn,turns,placement}=match,home=match.sides[seat],away=match.sides[1-seat],finished=match.winner!==null;
 const columns=Math.max(home.cards.length,away.cards.length);
 const mode=match.tutorial?'PVP TUTORIAL':match.sandboxPractice?'ADMIN TEST · UNRATED':match.sameClan?'SAME CLAN · 0 ELO':match.team?'2v2 · UNRATED':match.friendly?'UNRATED • FRIENDLY CARD BATTLE':placement?'PRACTICE PLACEMENT':match.placementSeats?.[seat]?'LIVE PLACEMENT MATCH':'LIVE RANKED MATCH';
 const busy=Boolean(pending||playing||reconnecting);
 const stageTurn=playing?.side??turn;
 const title=finished?'Match finished':reconnecting?'Reconnecting…':pending==='move'?'Sending move…':
  playing?'Resolving '+(playing.side===seat?'your move':'rival move'):viewerTurnLabel(match);
 const status=reconnecting?'Moves pause while the game reconnects.':pending==='move'?'Waiting for the server to confirm.':
  playing?'The move is playing out.':match.team&&!myPilotTurn(match)?'Waiting for '+match.sides[turn].pilots[match.sides[turn].cursor%2]+'.':turn===seat?(away.cards.some(card=>card.hp&&card.marked)?'Marked rivals take priority. Choose a move.':'Select a rival and choose a move.'):'Waiting for '+away.alias+' to choose a move.';
 const selectedAlly=playing?.side===seat?playing.from:home.cursor;
 const viewerTurn=myPilotTurn(match),side=(team,enemy)=>'<div class="battle-side" data-team="'+(enemy?'enemies':'allies')+'"><h3><span>'+(enemy?'Opposing squad':'Your squad')+'</span>'+
  '<small title="'+enc(team.alias)+'">'+enc(team.alias)+(match.friendly?'':' · '+compactStat(team.elo)+' Elo')+'</small></h3>'+
  '<div class="formation">'+team.cards.map((unit,index)=>unitTile(unit,index,enemy?'enemies':'allies',{
   selected:!finished&&unit.hp>0&&index===(enemy?target:selectedAlly),
   active:!finished&&(stageTurn===seat)!==enemy&&index===(playing?.from??team.cursor),
   upcoming:!finished&&enemy&&index===(playing?.side===1-seat?playing.from:team.cursor),
   enabled:!finished&&!busy&&(!enemy||combatTarget(team.cards,index)===index),enc,coverSource
  })).join('')+'</div></div>';
 const buttonBusy=pending==='dismiss'||pending==='rematch';
 const clock=match.tutorial||match.sandboxPractice?'<b>'+gdText('Practice')+'</b>':finished?'<b>Turn '+turns+'</b>':playing||pending==='move'||reconnecting||placement&&!viewerTurn?
  '<span class="pvp-sync-dots" aria-hidden="true"><i></i><i></i><i></i></span>':
  '<span class="pvp-clock"><b data-clock aria-label="Time remaining"></b> <small>to move</small></span>';
 return '<div class="live-arena pvp-live"><div class="arena-mast">'+
  '<span class="arena-home"><img class="brand-emblem" src="/interface-art/branding/winter-icon.png" width="96" height="96" alt=""></span>'+
  '<div class="mast-title"><small>'+mode+(match.balanced?' · SQUADS BALANCED':'')+'</small><h1 id="pvpMatchTitle">'+gdText(match.sandboxPractice?'Max-level PvP test':match.tutorial?'PvP practice':match.friendly?'Friendly Card Battle':features.pvp.name)+'</h1></div>'+
  '<div class="mast-tools"><button type="button" class="iconbtn" data-pvp-audio aria-label="Battle audio" aria-pressed="'+sound.enabled+'">'+ico(sound.enabled?'volume':'muted')+'</button></div></div>'+
  '<div class="arena-grid"><div class="live-intent pvp-turn'+(viewerTurn?' pvp-your-turn':'')+(playing?' pvp-resolving':'')+
  (pending==='move'?' pvp-sending':'')+'"'+(reconnecting?' data-pvp-offline':'')+'>'+
  '<span class="intent-glyph">'+ico(finished?'crown':viewerTurn?'battle':'pvp')+'</span><div class="intent-copy">'+
  '<small>'+ (finished?'MATCH RESULT':viewerTurn?'YOUR MOVE':turn===seat?'TEAMMATE MOVE':'RIVAL MOVE')+'</small><strong>'+
  enc(title)+'</strong>'+
  '<span data-cast>'+enc(playing?.name||combatLogText(match.log.at(-1)||''))+'</span></div><div class="intent-answer">'+
  clock+'</div></div>'+
  '<div class="arena-board" style="--arena:#79cbdc">'+arenaScenery(pvpScene(match))+arenaDeck+'<div class="battlefield live-field" style="--board-columns:'+columns+'"><div class="battle-lanes arena-view">'+
  '<div class="arena-world">'+side(away,true)+'<div class="versus"><span>TURN '+Math.max(1,turns+(finished?0:1))+
  '</span></div>'+side(home,false)+'</div></div></div></div>'+
  '<div class="pvp-rail">'+(match.tutorial?pvpLesson(match):'')+
  (finished?result(match,buttonBusy,enc):moves(match,target,busy,status,enc))+'</div>'+
  '<div class="console-toolbar"><div class="arena-actions"><button type="button" class="outline" data-pvp-log data-orders>'+
  ico('list')+' '+gdText('Battle log')+'</button>'+(finished?'':'<button type="button" class="outline" data-pvp="confirm" data-retreat'+(match.tutorial?' data-tutorial-retreat':'')+'>'+ico('exit')+' '+gdText('Retreat')+'</button>')+'</div>'+
  '<p class="pvp-match-message"></p><span class="pvp-match-announcer" role="status"></span>'+cameraTools+'</div></div></div>';
}

function viewerTurnLabel(match){
 return myPilotTurn(match)?'Your turn':match.turn===match.seat?'Teammate’s turn':match.placement?'Training rival’s turn':'Rival’s turn';
}

function syncBoard(current,next){
 const oldLesson=current.querySelector('.pvp-tutorial-lesson'),newLesson=next.querySelector('.pvp-tutorial-lesson');
 if(oldLesson&&newLesson){if(oldLesson.innerHTML!==newLesson.innerHTML)oldLesson.replaceWith(newLesson);}
 else if(oldLesson)oldLesson.remove();
 else if(newLesson)current.querySelector('.pvp-rail').prepend(newLesson);
 for(const selector of ['.live-intent','.live-console']){
  current.querySelector(selector).replaceWith(next.querySelector(selector));
 }
 current.querySelector('.versus span').textContent=next.querySelector('.versus span').textContent;
 if(!next.querySelector('.arena-actions button[data-retreat]'))current.querySelector('.arena-actions button[data-retreat]')?.remove();
 for(const fresh of next.querySelectorAll('[data-unit]')){
  const old=current.querySelector('[data-unit="'+fresh.dataset.unit+'"]');
  old.className=fresh.className;
  old.style.setProperty('--hp-ratio',fresh.style.getPropertyValue('--hp-ratio'));
  if(old.tagName==='BUTTON'){
   old.disabled=fresh.disabled;
   old.setAttribute('aria-label',fresh.getAttribute('aria-label'));old.setAttribute('aria-pressed',fresh.getAttribute('aria-pressed'));
  }
  syncFallenCard(old,fresh);
  if(fresh.hasAttribute('aria-current'))old.setAttribute('aria-current','true');else old.removeAttribute('aria-current');
  old.style.setProperty('--shield-ratio',fresh.style.getPropertyValue('--shield-ratio'));
  old.querySelector('[data-vital]').textContent=fresh.querySelector('[data-vital]').textContent;
  old.querySelector('.fighter-state').replaceWith(fresh.querySelector('.fighter-state'));
 }
}

// Use the same campaign effects and card movement with server-confirmed PvP damage.
function combatReplay(before,after,move){
 const team=side=>side===before.seat?'allies':'enemies';
 const defender=move.guard?move.side:1-move.side;
 const actor=before.sides[move.side].cards[move.from],rival=before.sides[defender].cards[move.to];
 const candidate=move.art||actor.basicArt||schoolArt[move.school];
 const art=Object.hasOwn(moveArts,candidate)?candidate:'prism';
 const name=move.name||(move.guard?'Guard':move.signature?actor.special:actor.basic);
 const sceneId=move.arenaScene??((before.statsVersion??0)<fixedDuelMovesVersion&&!move.guard?actor.id:null);
 const scene=arenaAttackScene(sceneId,move.moveSlot);
 const attack={native:before.statsVersion>=5,copied:move.copied,kind:move.guard?'guard':move.signature?'pulse':'strike',name,art,school:move.school,sourceCard:move.copiedId??move.sourceCard??actor.id,
  side:team(defender),index:move.to,from:move.guard?undefined:move.from,amount:move.amount,signature:move.signature,ultimate:move.ultimate,visual:move.visual,routine:move.routine,
  absorbed:move.absorbed,rawDamage:move.rawDamage,shield:after.sides[defender].cards[move.to].shield,castKey:move.turn,
  ...(scene?{arenaScene:sceneId,moveSlot:move.moveSlot,signatureRank:scene.rank}:{})};
 const events=[attack],knockouts=[];
 const area=move.area??(move.signature&&move.school==='chain');
 for(const [side,squad] of after.sides.entries())for(const [index,card] of squad.cards.entries()){
  const old=before.sides[side].cards[index],isTarget=side===defender&&index===move.to;
  const collateral=area&&side===defender&&!isTarget&&old.hp>0&&(old.hp>card.hp||old.shield>card.shield);
  if(collateral||!isTarget&&card.hp<old.hp)events.push({...attack,kind:'follow',side:team(side),index,amount:old.hp-card.hp,
   absorbed:Math.max(0,old.shield-card.shield),shield:card.shield,area:collateral});
  if(card.hp>old.hp)events.push({kind:'heal',side:team(side),index,amount:card.hp-old.hp});
  if(!collateral&&!isTarget&&card.hp===old.hp&&card.shield!==old.shield){
   events.push({kind:card.shield>old.shield?'shield':'status',side:team(side),index,
    amount:Math.abs(card.shield-old.shield),shield:card.shield,name:card.shield<old.shield?'Shield reduced':'Shield gained'});
  }
  if(before.statsVersion>=5&&card.hp&&card.hp===old.hp&&card.shield===old.shield){
   const name=card.lock&&!old.lock?'Signature sealed':card.stagger&&!old.stagger?'Dazed':
    card.evade&&!old.evade?'Evade ready':card.marked&&!old.marked?'Marked':card.weakened&&!old.weakened?'Weak':
    card.fury&&!old.fury?'Charged':'';
   if(name)events.push({kind:'status',side:team(side),index,name,amount:0});
  }
  if(!card.hp&&old.hp)knockouts.push({kind:'knockout',side:team(side),index,amount:0,sourceName:actor.name,castKey:move.turn,defeat:defeatMode(card)});
 }
 if(move.knockout&&rival.hp&&!knockouts.length)knockouts.push({kind:'knockout',side:team(defender),index:move.to,amount:0,sourceName:actor.name});
 return {before:{allies:before.sides[before.seat].cards,enemies:before.sides[1-before.seat].cards},events:[...events,...knockouts]};
}

function matchAfterMove(before,latest,move){
 if(move.turn===latest.turns)return latest;
 const sides=before.sides.map(side=>({...side,cards:side.cards.map(card=>({...card}))}));
 for(const {side,index,...change} of move.changes||[])Object.assign(sides[side].cards[index],change);
 return {...before,sides,turn:1-move.side,turns:move.turn};
}

export function createPvpMatch(root,{enc,coverSource,sound,onPaint}){
 const dialog=document.createElement('dialog');
 dialog.className='pvp-match-view';dialog.setAttribute('aria-labelledby','pvpMatchTitle');
 const retreat=document.createElement('dialog');
 retreat.className='battle-retreat';retreat.setAttribute('aria-labelledby','pvpRetreatTitle');
 retreat.innerHTML='<h2 id="pvpRetreatTitle">'+gdText('Retreat from this match?')+'</h2><p>Retreat counts as a loss and ends the match for both players.</p>'+
  '<div><button type="button" class="outline" data-pvp="cancel" autofocus>'+gdText('Keep playing')+'</button> '+
  '<button type="button" class="outline" data-pvp="forfeit" data-withdraw>'+ico('exit')+' '+gdText('Retreat')+'</button></div>';
 const log=document.createElement('dialog');
 log.className='orders-sheet battle-orders';log.setAttribute('aria-labelledby','pvpLogTitle');
 log.innerHTML='<div class="orders-head"><h2 id="pvpLogTitle">'+gdText('Battle log')+'</h2>'+
  '<form method="dialog"><button type="submit" class="outline" aria-label="Close battle log">'+ico('x')+'</button></form></div>'+
  '<div class="orders-body"></div>';
 const camera={flat:true};
 let displayed,latest,settings,stopPlayback,outcomeSounded,rankUpDialog,lastRankUpMatch=rankUpSeen();
 const pointer=createTutorialPointer();
 let tutorialTargeted=false,tutorialLogSeen=false,pointerFrame=0;
 function paintPointer(scroll=false){
  if(!dialog.open||!displayed?.tutorial||displayed.winner!==null||stopPlayback||settings.pending){pointer.hide();return}
  const step=Math.floor(displayed.turns/2),host=log.open?log:dialog;
  const selector=log.open?'button[type=submit]':step===0&&!tutorialTargeted?'[data-target]:enabled':
   step===1?'[data-pvp=guard]':step===2?'[data-pvp=signature]':step>=3&&!tutorialLogSeen?'[data-pvp-log]':'[data-pvp=strike]';
  pointer.update(host.querySelector(selector),host,{scroll});
 }
 function queuePointer(){
  if(!dialog.open||!displayed?.tutorial||pointerFrame)return;
  pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;paintPointer()});
 }
 function showPromotion(match){
  if(match.friendly||document.hidden||match.winner!==match.seat||lastRankUpMatch===match.id)return;
  const rating=match.ratings?.[match.seat];
  if(!rating)return;
  const promotion=showPvpRankUp(rating,sound);
  if(!promotion)return;
  rankUpDialog=promotion;lastRankUpMatch=match.id;
  try{sessionStorage.setItem(rankUpStorage,match.id);}catch{}
  return promotion;
 }
 function paintAudio(){
  const button=dialog.querySelector('[data-pvp-audio]');
  if(!button)return;
  button.innerHTML=ico(sound.enabled?'volume':'muted');button.setAttribute('aria-pressed',String(sound.enabled));
 }
 function paint(match,playing,newMatch=false){
  const {target,pending,confirm,message,reconnecting}=settings;
  const rivals=match.sides[1-match.seat].cards;
  const selection=combatTarget(rivals,target);
  const template=document.createElement('template');
  template.innerHTML=matchMarkup(match,{target:selection,pending,playing,reconnecting,sound,enc,coverSource});
  const next=template.content.firstElementChild;
  const focus=dialog.contains(document.activeElement)?document.activeElement.dataset:null;
  if(newMatch){
   dialog.replaceChildren(next,retreat,log);
   if(!dialog.isConnected)root.append(dialog);
   if(!dialog.open)dialog.showModal();
   bindArenaCamera(dialog,camera);
   sound.preloadCampaignAttacks();sound.preloadCombatSupport();
   prepareArenaSprites();
   for(const img of dialog.querySelectorAll('.unit-cover'))if(img.complete&&img.naturalWidth)img.classList.add('ready');
  }else syncBoard(dialog.firstElementChild,next);
   dialog.querySelector('.pvp-match-message').textContent=message;
   const announcer=dialog.querySelector('.pvp-match-announcer');
   const announcement=message||dialog.querySelector('.pvp-turn strong').textContent;
   if(announcer.textContent!==announcement)announcer.textContent=announcement;
  log.querySelector('.orders-body').innerHTML=match.log.length?'<ol class="turn-history" start="'+Math.max(1,match.turns-match.log.length+1)+'">'+
   match.log.map(line=>'<li>'+enc(combatLogText(line))+'</li>').join('')+'</ol>':'<p>The first turn is underway.</p>';
  retreat.querySelector('p').textContent=match.friendly?'Retreat ends this friendly card battle. Both ranks stay unchanged.':'Retreat counts as a loss and ends the match for both players.';
  retreat.querySelector('[data-pvp=forfeit]').disabled=Boolean(pending);
  if(confirm&&!retreat.open&&match.winner===null)retreat.showModal();
  if((!confirm||match.winner!==null)&&retreat.open)retreat.close();
  if(focus?.pvp&&!retreat.open)dialog.querySelector('[data-pvp="'+CSS.escape(focus.pvp)+'"]')?.focus({preventScroll:true});
  if(focus?.target!==undefined)dialog.querySelector('[data-target="'+CSS.escape(focus.target)+'"]')?.focus({preventScroll:true});
  if(playing)pointer.hide();else paintPointer(true);
  const promotion=!playing&&showPromotion(match);
  if(!playing&&match.winner!==null&&!outcomeSounded){
   outcomeSounded=true;
   const won=match.winner===match.seat;
   if(won||!promotion)sound.playGameReady?.(won?'stageClear':'gameOver',{level:.7},()=>dialog.open&&displayed?.id===match.id);
  }
  onPaint?.();
 }
 function advance(){
  const upcoming=latest.actions?.find(action=>action.turn===displayed.turns+1)||
   (latest.lastAction?.turn===displayed.turns+1?latest.lastAction:null);
  if(!upcoming||document.hidden){
   displayed=latest;paint(displayed);return;
  }
  const after=matchAfterMove(displayed,latest,upcoming);
  const replay=combatReplay(displayed,after,upcoming);
  paint(displayed,upcoming);
  stopPlayback=playCardTurn(dialog,replay.before,replay,sound,()=>{
   stopPlayback=null;displayed=after;
   advance();
  });
 }
 function wakeBattleAudio(event){
  sound.unlock(event);
  sound.preloadCampaignAttacks();sound.preloadCombatSupport();
 }
 for(const event of ['pointerdown','keydown'])dialog.addEventListener(event,wakeBattleAudio,true);
 dialog.addEventListener('click',event=>{
  if(event.target.closest('[data-pvp-audio]')){sound.toggle?.();paintAudio();}
  if(event.target.closest('[data-target]:enabled'))tutorialTargeted=true;
  if(event.target.closest('[data-pvp-log]')&&!log.open){
   log.showModal();tutorialLogSeen=true;paintPointer();
  }
 });
 log.addEventListener('close',()=>paintPointer(true));
 dialog.addEventListener('scroll',queuePointer,true);
 window.addEventListener('resize',queuePointer);
 dialog.addEventListener('keydown',event=>{
  const command=keys[event.key];
  if(event.target.closest('.battle-retreat,.battle-orders')||!command||event.repeat||event.altKey||event.ctrlKey||event.metaKey)return;
  event.preventDefault();dialog.querySelector('[data-pvp="'+command+'"]:enabled')?.click();
 });
 dialog.addEventListener('cancel',event=>{if(event.target===dialog)event.preventDefault();});
 retreat.addEventListener('cancel',event=>{event.preventDefault();retreat.querySelector('[data-pvp=cancel]').click();});
 document.addEventListener('gdlb-game-sound',paintAudio);
 document.addEventListener('visibilitychange',()=>{
  if(dialog.open&&displayed&&!stopPlayback)showPromotion(displayed);
 });
 return {
  render(match,options){
   latest=match;settings=options;
   if(displayed?.id!==match.id){
    stopPlayback?.();stopPlayback=null;
    tutorialTargeted=false;tutorialLogSeen=false;
    displayed=match;outcomeSounded=match.winner!==null;paint(displayed,null,true);
   }else if(!stopPlayback)advance();
  },
  snap(){
   if(!dialog.open||!stopPlayback)return;
   stopPlayback();stopPlayback=null;displayed=latest;paint(displayed);
  },
  close(){
   if(!dialog.open)return;
   stopPlayback?.();stopPlayback=null;displayed=latest=null;
   rankUpDialog?.close();rankUpDialog=null;
   pointer.hide();retreat.close();log.close();dialog.close();dialog.remove();
  }
 };
}
