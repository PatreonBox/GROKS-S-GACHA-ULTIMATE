import {markGuide,seenGuide} from './guide-progress.js';
import {confirmTutorialSkip} from './starter-tutorial.js';
import {tutorialRetreatMessage} from './tutorial-rules.js';
import {newPvpTutorial,pvpTutorialGuide,pvpTutorialIntro,pvpTutorialMove} from './pvp-tutorial.js';
import {compactStat} from './display-numbers.js';
import {gdText} from './gd-text.js';
import {openDuelFriends,arenaRequest,onOtherTab,broadcastArenaState} from './game-client.js';
import {seasonStatus} from './arena-season.js';
import {arenaRank,arenaRanks,eloCap,placementCount,trophyIcon} from './pvp-ranks.js';
import {battleNavigation} from './battle-navigation.js';
import {createPvpLobbyTools,seasonBanner} from './pvp-lobby-tools.js';
import {createPvpMatch} from './pvp-match.js';
import {ico} from './icons.js';
import {playableCard} from './card-frame.js';
import {features} from './level-access.js';
import {createTutorialPointer} from './tutorial-pointer.js';
import {combatTarget} from './combat-status.js';

const number=n=>compactStat(Number(n));
const searchCount=n=>Number.isSafeInteger(n)?number(n)+(n===1?' player searching':' players searching'):'Live count unavailable';
export function createPvpRoom({root,sound,coverSource,enc,getLevel,getTraining,onBattleChange}){
 let open=false,version=0,pending='',listen,joining=false,timer,clock,data,target=0,confirmForfeit=false,offset=0,message='',reconnecting=false;
 let lessonLobby,intro;
 const matchView=createPvpMatch(root,{enc,coverSource,sound,onPaint:tick});
 const routeLocked=()=>joining||data?.status==='battle';
 const tools=createPvpLobbyTools({coverSource,enc,getTraining,onSave:next=>{
  data=next;draw();root.querySelector('[data-pvp="edit"]')?.focus({preventScroll:true});
 }});
 const action=(key,label,primary=false,disabled=false)=>'<button type="button" class="'+(primary?'pvp-primary':'outline')+'" data-pvp="'+key+'" '+(disabled||pending?'disabled':'')+'>'+label+'</button>';
 function card(c){
  return playableCard(c,coverSource,{classes:'pvp-card',flags:'<span class="card-action-tag">'+enc(c.role||'Card')+(c.loan?' · Loan':'')+'</span>'});
 }
 function standing(stats){
  const rank=arenaRank(stats.elo),next=arenaRanks[arenaRanks.indexOf(rank)+1],end=next?.start??eloCap;
  return '<div class="pvp-season-label">'+seasonBanner()+'</div><div class="pvp-standing">'+trophyIcon(rank)+'<div><strong>'+gdText(rank.name)+'</strong><span>'+number(stats.elo)+' Elo</span></div>'+
   '<button type="button" class="outline pvp-rank-info" data-pvp="ranks" aria-haspopup="dialog" aria-label="Ranks and Elo">'+ico('info')+'<span>'+gdText('Ranks')+'</span></button></div>'+
   '<progress class="pvp-rating-bar" max="'+(end-rank.start)+'" value="'+(stats.elo-rank.start)+'" aria-label="Arena rank progress"></progress>'+
   '<div class="pvp-rank-caption"><span>'+number(stats.wins)+' wins · '+number(stats.losses)+' losses</span><span>'+number(end)+' · '+(next?.name||'Maximum Elo')+'</span></div>';
 }
 function practiceLobby(){
  const team=(title,deck)=>'<section class="pvp-panel squad-station gd-list-board"><div class="bt-title"><h2>'+
   ico('players')+gdText(title,'gold')+'</h2><span>'+gdText(deck.length+' / 4 ready')+'</span></div><div class="pvp-grid">'+deck.map(card).join('')+'</div></section>';
  return '<div class="pvp-lobby pvp-practice-lobby"><div class="pvp-lobby-main"><div class="pvp-emblem" aria-hidden="true">'+ico('pvp')+'</div>'+
   '<h1>'+gdText('Max-level PvP test','gold')+'</h1><p>Every collectible card is available on both sides at max level and full drill mastery. Each squad starts with 4 charge.</p>'+
   '<div class="pvp-lobby-actions">'+action('practice',ico('pvp')+gdText('Start test fight'),true)+
    action('edit',ico('players')+gdText('Edit your squad'))+action('edit-rival',ico('players')+gdText('Edit rival squad'))+'</div></div></div>'+
   team('Your squad',data.deck)+team('Test rival',data.rivalDeck);
 }
 function roomPanel(){
  const {members,code,size,seat,rematch}=data.room,me=members.find(m=>m.seat===seat);
  const teams=['Cyan','Gold'].map((color,i)=>`<div class="duel-team"><b>${color}</b>${Array.from({length:size/2},(_,j)=>{
   const member=members.find(m=>m.seat===i+j*2);
   return member?`<p>${enc(member.alias)}${member===me?' (you)':''}<small>${member.ready?'Ready':'Waiting'}</small></p>`:'<p>Open seat</p>';
  }).join('')}</div>`).join('');
  return `<section class="duel-room"><h2>${gdText(rematch?'Rematch':size===4?'2v2 Team battle':'Private duel','gold')}</h2>
   ${rematch?'<p>Waiting for the same players</p>':'<p>Share this code with your friends</p><strong class="room-code">'+enc(code)+'</strong>'}
   <div class="room-teams" aria-live="polite">${teams}</div>
   <p>${size===4?'Play your first two cards. Teammates alternate as their cards act and share charge.':'Bring your four equipped cards.'} Everyone must be ready. No Elo changes.</p>
   <div class="duel-ready">${action('room-ready',gdText(me.ready?'Unready':'Ready'),!me.ready)}${action('room-leave',gdText('Leave room'))}</div></section>`;
 }
 function privateButtons(){
  return `<details class="duel-options"><summary class="outline">${ico('roomSeats')}${gdText('Play with friends')}<b>1v1 / 2v2</b>${ico('down')}</summary>
    <div class="duel-setup">
    <p>1v1 a friend or create a 2v2 room. Both are unranked.</p>
    <div class="duel-host">${action('duel',ico('players')+gdText('1v1 Friends'))}${action('teams',ico('roomSeats')+gdText('Create 2v2'))}</div>
    <div class="room-join"><input aria-label="Room code" data-room-code maxlength="6" placeholder="Room code" autocomplete="off" spellcheck="false" autocapitalize="characters" enterkeyhint="go">
    <select data-room-side aria-label="Team"><option value="-1">Any team</option><option value="0">Cyan</option><option value="1">Gold</option></select>
    ${action('room-enter',gdText('Join'),true)}</div><small role="status" class="duel-error"></small></div></details>`;
 }
 function lobby(){
  if(data.room)return roomPanel();
  if(data.sandboxPractice)return practiceLobby();
  const queued=data.status==='queued',incomplete=data.deck.length!==4,s=data.stats,placing=s.placements<placementCount;
  const play=queued?action('leave',gdText('Cancel search')):action('join',pending==='join'?gdText('Joining search…'):ico('pvp')+gdText('Find a player'),true,incomplete);
  const edit='<button type="button" class="outline pvp-edit-action" data-pvp="edit" aria-haspopup="dialog" '+
   (queued?'disabled title="Cancel matchmaking to edit your squad"':pending?'disabled':'')+'>'+ico('players')+gdText('Edit squad')+'</button>';
  return '<div class="pvp-lobby"><div class="pvp-lobby-main"><div class="pvp-emblem" aria-hidden="true">'+ico('pvp')+'</div><h1>'+gdText(features.pvp.name,'gold')+'</h1>'+
   '<div class="pvp-play"><div class="pvp-lobby-status"><strong>'+(placing?'Placement '+(s.placements+1)+' of '+placementCount:'Ranked matchmaking')+'</strong>'+
   '<div class="pvp-queue-count"'+(data.searching>0?' data-active':'')+'><span data-pvp-queue-count role="status">'+searchCount(data.searching)+'</span></div></div>'+
   (queued?'<strong class="pvp-search" role="status">Searching for a rival…</strong><p>Matching by Elo and squad strength.</p>':'')+
   '<div class="pvp-lobby-actions">'+play+edit+
   (!queued?action('learn',ico('info')+gdText('Learn PvP'))+
    (placing?action('practice',ico('battle')+gdText(pending==='practice'?'Starting…':'Practice'),false,incomplete):''):'')+'</div>'+
   (!queued?privateButtons()+'<small class="pvp-placement-help">'+(placing?'Practice counts toward placements. ':'')+'Clanmates play for 0 Elo.</small>':'')+
   '</div></div><aside>'+standing(s)+'</aside></div><section class="pvp-panel squad-station gd-list-board"><div class="bt-title"><h2>'+ico('players')+gdText('Your squad','gold')+'</h2><span>'+gdText(data.deck.length+' / 4 ready')+'</span></div>'+
   '<div class="pvp-grid">'+data.deck.map(card).join('')+
   '</div><p>'+(queued?'Cancel matchmaking to edit your squad.':incomplete?'Equip four different cards to play PvP.':data.deck.some(card=>card.loan)?'Starter loans are available until you save your own team.':'Cards take turns in this order.')+'</p></section>';
 }
 function tick(){
  const season=root.querySelector('.pvp-season-label time');
  if(season){
   const text=seasonStatus(Date.now()+offset);
   if(season.textContent!==text)season.textContent=text;
  }
  const item=root.querySelector('[data-clock]');
  if(!item||!data?.match)return;
  const seconds=Math.max(0,Math.ceil((data.match.deadline-Date.now()-offset)/1000));
  item.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  item.parentElement.toggleAttribute('data-urgent',seconds<=15);
 }
 function draw(){
  if(!open)return;
  if(data?.match){
   tools.close();
   const rival=data.match.sides[1-data.match.seat];
   target=combatTarget(rival.cards,target);
   matchView.render(data.match,{target,pending,confirm:confirmForfeit,message,reconnecting});
   return;
  }
  matchView.close();
  const active=root.contains(document.activeElement)?document.activeElement:null;
  const focus=active?.dataset;
  const previous=root.querySelector('.duel-options');
  root.innerHTML=battleNavigation('pvp',getLevel())+(data?lobby():'<h1>'+gdText(features.pvp.name)+'</h1>')+
   '<p class="pvp-message" role="status"></p>';
  const options=root.querySelector('.duel-options');
  if(previous&&options){
   options.open=previous.open;
   for(const selector of ['[data-room-code]','[data-room-side]']){
    const field=options.querySelector(selector),old=previous.querySelector(selector);
    field.value=old.value;
    if(old===active)field.focus({preventScroll:true});
   }
   if(active===previous.querySelector('summary'))options.querySelector('summary').focus({preventScroll:true});
  }
  const status=options?.open?options.querySelector('.duel-error'):root.querySelector('.pvp-message');
  status.textContent=message||(!data?'Connecting to the arena…':'');
  if(focus?.pvp)root.querySelector('[data-pvp="'+CSS.escape(focus.pvp)+'"]')?.focus({preventScroll:true});
 }
 function schedule(delay){
  clearTimeout(timer);
  if(open&&!document.hidden&&!data?.sandboxPractice)timer=setTimeout(()=>refresh(),delay);
 }
 function cancelListen(){
  clearTimeout(timer);
  listen?.abort();listen=null;
 }
 function updateSearchCount(searching){
  if(data.searching===searching)return;
  data.searching=searching;
  const label=root.querySelector('[data-pvp-queue-count]');
  if(!label)return;
  label.textContent=searchCount(searching);
  label.parentElement.toggleAttribute('data-active',searching>0);
 }
 async function refresh(body,immediate=false){
  if(!open||pending||lessonLobby||(!body&&listen))return;
  if(body)cancelListen();
  const generation=version,controller=body?null:new AbortController(),startedAt=performance.now();
  if(controller)listen=controller;
  pending=body?.action||'';
  clearTimeout(timer);
  if(['join','practice','room-ready'].includes(body?.action))joining=true;
  if(body)draw();
  const match=!immediate&&!body&&!reconnecting&&data?.status==='battle'?data.match:null;
  const queue=!immediate&&!body&&!reconnecting&&data?.status==='idle';
  const current=()=>open&&generation===version&&(!controller||listen===controller);
  try{
   const next=await arenaRequest(body,{match:match?.id,after:match?.revision,queue,signal:controller?.signal});
   if(!current())return;
   listen=null;
   if(queue){updateSearchCount(next.searching);schedule(3000);return;}
   joining=false;
   const changed=message||reconnecting||!data||data.status!==next.status||data.stats.elo!==next.stats.elo||
    JSON.stringify(data.room)!==JSON.stringify(next.room)||data.match?.id!==next.match?.id||data.match?.revision!==next.match?.revision;
   if(data?.match?.id!==next.match?.id){target=0;confirmForfeit=false;}
   if(!body&&!changed&&!next.match)updateSearchCount(next.searching);
   const wasActive=data?.status==='battle';
   data=next;if(Number.isFinite(next.match?.now))offset=next.match.now-Date.now();
   pending='';message='';reconnecting=false;
   const active=data.status==='battle';
   onBattleChange?.(active);
   if(!next.sandboxPractice&&wasActive!==active)broadcastArenaState();
   if(body||changed)draw();
   if(next.status==='idle'&&!next.sandboxPractice){offerLesson();schedule(3000)}
   if(next.status==='room')schedule(1800);
   if(next.status==='queued')schedule(1000);
   if(next.status==='battle')schedule(match&&performance.now()-startedAt<150&&!changed?300:40);
  }catch(error){
   if(!current())return;
   listen=null;joining=false;pending='';
   if(queue){updateSearchCount(undefined);schedule(3000);return;}
   reconnecting=!body||error.name==='TimeoutError'||error instanceof TypeError;
   message=reconnecting?'Connection interrupted. Reconnecting…':error.message;
   draw();schedule(reconnecting?900:40);
  }
 }
 async function startLesson(){
  const previous=data,current=version;
  cancelListen();pending='tutorial';draw();
  try{
   const match=await newPvpTutorial();
   if(!open||version!==current)return;
   lessonLobby=previous;target=0;message='';confirmForfeit=false;
   data={...previous,match,status:'battle'};
   onBattleChange?.(true);
  }catch(error){message=error.message}
  finally{if(open&&version===current){pending='';draw();if(!lessonLobby)schedule(1500)}}
 }
 function endLesson(){
  if(!lessonLobby)return;
  markGuide(pvpTutorialGuide);
  data=lessonLobby;lessonLobby=null;message='';target=0;
  onBattleChange?.(false);draw();schedule(200);
 }
 function offerLesson(manual=false){
  if(!open||!data||data.sandboxPractice||data.status!=='idle'||intro?.open||document.querySelector('dialog[open]'))return;
  const {wins,losses,placements}=data.stats;
  if(!manual&&(seenGuide(pvpTutorialGuide)||wins||losses||placements))return;
  intro=pvpTutorialIntro();document.body.append(intro);
  intro.querySelector('[data-start-pvp-tutorial]').onclick=()=>{intro.close();startLesson()};
  intro.querySelector('[data-skip-pvp-tutorial]').onclick=async()=>{
   if(await confirmTutorialSkip()){markGuide(pvpTutorialGuide);intro?.close();}
  };
  intro.addEventListener('cancel',event=>{
   event.preventDefault();intro.querySelector('[data-skip-pvp-tutorial]').click();
  });
  const pointer=createTutorialPointer();
  intro.addEventListener('close',()=>{pointer.hide();intro.remove();intro=null},{once:true});
  intro.showModal();
  pointer.update(intro.querySelector('[data-start-pvp-tutorial]'),intro);
 }
 root.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&!event.isComposing&&event.target.matches('[data-room-code]')){
   event.preventDefault();
   root.querySelector('[data-pvp="room-enter"]')?.click();
  }
 });
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!open||pending||!button||button.disabled)return;
  if(button.hasAttribute('data-target')){target=Number(button.dataset.target);draw();return;}
  const cmd=button.dataset.pvp,m=data?.match;
  if(!cmd)return;
  if(cmd==='duel'){
   if(!openDuelFriends()){message='Sign in to challenge a friend.';draw()}
   return;
  }
  if(cmd==='teams')return refresh({action:'room-create',size:4});
  if(cmd==='room-enter')return refresh({action:cmd,code:root.querySelector('[data-room-code]').value,team:Number(root.querySelector('[data-room-side]').value)});
  if(cmd==='room-ready'||cmd==='room-leave'){
   const r=data.room;return refresh({action:cmd,code:r.code,ready:!r.members.find(m=>m.seat===r.seat).ready});
  }
  if(cmd==='learn'){offerLesson(true);return;}
  if(lessonLobby){
   if(cmd==='dismiss'){endLesson();return;}
   if(cmd==='skip-tutorial'){confirmTutorialSkip().then(skip=>{if(skip)endLesson()});return;}
   if(cmd==='confirm'){message=tutorialRetreatMessage;draw();return;}
   try{
    sound.unlock?.();
    data.match=pvpTutorialMove(m,{kind:cmd,target});
    data.status=data.match.winner===null?'battle':'finished';
    message='';
   }catch(error){message=error.message}
   draw();return;
  }
  if(cmd==='ranks'){tools.openRanks(data.stats);return;}
  if(cmd==='edit'||cmd==='edit-rival'&&data.sandboxPractice){
   const rival=cmd==='edit-rival';
   tools.openSquad(rival?data.rivalDeck:data.deck,{practice:data.sandboxPractice,rival});return;
  }
  if(cmd==='confirm'||cmd==='cancel'){confirmForfeit=cmd==='confirm';draw();return;}
  sound.unlock?.();
  if(['strike','signature','ultimate','guard'].includes(cmd))refresh({action:'move',match:m.id,revision:m.revision,move:{kind:cmd,target}});
  else refresh({action:cmd,...(m?{match:m.id,revision:m.revision}:{})});
 });
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelListen();matchView.snap();}
  else if(open)refresh(undefined,true);
 });
 function refreshLobby(){
  if(!open||data?.status!=='idle'||pending)return;
  cancelListen();refresh(undefined,true);
 }
 document.addEventListener('gdlb-arena-rating-changed',refreshLobby);
 document.addEventListener('gdlb-friendly-ready',refreshLobby);
 onOtherTab(event=>{if(['arena-rating','admin-cards'].includes(event.data))refreshLobby();});
 return {
  refreshLobby,
  get routeLocked(){return routeLocked();},
  show(next){
   if(next===open||!next&&routeLocked())return;
   open=next;version++;pending='';cancelListen();clearInterval(clock);root.hidden=!next;
   if(!next){
    tools.close();matchView.close();intro?.close();
    if(data?.status==='room')arenaRequest({action:'room-leave',code:data.room.code}).then(next=>{
     if(!open&&next.status==='battle')location.hash='#battle/pvp';
    }).catch(()=>{});
    if(data?.status==='queued')arenaRequest({action:'leave'}).then(state=>{
     if(!open&&state.status==='battle')location.hash='#battle/pvp';
    }).catch(()=>{});
    return;
   }
   data=null;message='';reconnecting=false;draw();refresh();clock=setInterval(tick,250);
  }
 };
}
