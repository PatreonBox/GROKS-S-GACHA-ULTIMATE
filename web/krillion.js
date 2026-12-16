import {mountRoomChat} from './room-chat.js';
import {roleDraw} from './role-draw.js';
import {gameConfirm} from './game-confirm.js';
import {seatKeys} from './arcade-receipt.js';
import {mountRace,raceGuide} from './word-race.js';
import {mountOrb,orbGuide} from './orb-table.js';
import {guessGuide,guessScene,guessGrid} from './level-guess.js';
import {arcadeSettingsButton,mountArcadeSettings} from './arcade-settings.js';
import {arcadeTrack} from './arcade-track.js';
import {setup,colorPortraits,scoreRows,roomRows,button,roster,lobby,picker,challenge,stats,results,recap,help} from './krillion-ui.js';
import {drawCourse,jumps,cue,climb,courseMarkup} from './krillion-track.js';
import {readWallet} from './pack-engine.js';
import {resetClock} from './arcade-hub.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
export {krillionFeature} from './krillion-ui.js';

const playing=r=>r&&['question','duel','reveal','choose','ask','reply','pulse','race','intermission'].includes(r.phase);
const endpoint='/api/krillion';
export function openKrillion({mode,sound,applyWallet,kind='krillion'}){
 let draft={text:'',page:0},watchCode='';
 let race,orbTable,index,boardId;
 const funTitle=()=>kind==='words'?'Geometry Wordle':kind==='orb'?'Orb Roulette':kind==='guess'?'Harder or Easier?':'GDKrillion';
 const guide=()=>kind==='words'?raceGuide:kind==='orb'?orbGuide:kind==='guess'?guessGuide:help;
 const dialog=document.createElement('dialog');
 dialog.className='kr-dialog gd-list-board';dialog.setAttribute('aria-label',funTitle());
 dialog.innerHTML=`<div class="kr-scroll"><header><div>${gdText(funTitle(),'gold')}</div><span class="kr-connection">Connecting</span>${arcadeSettingsButton}
  <button type="button" data-kr="close" aria-label="Close game">${ico('exit')}</button></header>
  <div class="kr-meta"></div><div class="kr-error" role="status"></div>
  <div class="kr-main"><p>Connecting…</p></div>
  <footer><span>${ico('demonKey')}<span class="kr-daily"></span></span> <span>Reset in <time></time></span></footer></div>`;
 document.body.append(dialog);dialog.showModal();
 if(kind==='orb')sound.prepareOrb();
 const chat=mountRoomChat(dialog,call);
 const revealRole=roleDraw(dialog,sound);
 let warmed=false;
 const find=sel=>dialog.querySelector(sel),main=find('.kr-main'),error=find('.kr-error');
 let data,dispose,offset=0,revisionKey='',pollController,again,waiting=false,page,term='',refreshed='',jumped='',busy=false;
 let focusState=false,lastSent=Promise.resolve(),tabAway=!document.hasFocus();
 let ping=0,retries=0;
 const time=()=>Date.now()+offset;
 const clockLabel=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 const music=arcadeTrack(kind==='words'?'puzzles':'fun',sound,kind);
 const settings=mountArcadeSettings(dialog,{music,sound,matchTime:()=>playing(data?.room)?clockLabel(Math.max(0,Math.ceil((data.room.deadline-time())/1000))):''});
 music.play();
 function clock(){
  if(document.hidden)return;
  const r=data?.room,remaining=find('.kr-seconds');
  if(remaining&&r){
   const wind=r.orb?.pending;
   const left=Math.max(0,(r.deadline-Math.max(time(),r.orb?.readyAt||0,r.draw?.until||0))/1000),sec=wind?'…':Math.ceil(left);
   if(remaining.dataset.seconds!==String(sec)){
    remaining.dataset.seconds=sec;
    remaining.innerHTML=gdText(wind?'...':clockLabel(sec),'gold');
    remaining.parentElement.classList.toggle('urgent',sec<=5);
   }
   const max=({question:25,reveal:9,lobby:600,duel:15,choose:600,ask:600,reply:600,pulse:35,race:r.minutes*60,intermission:5})[r.phase];
   remaining.parentElement.style.setProperty('--left',wind?Math.min(1,left*1000/(wind.endsAt-wind.startedAt)):Math.min(1,left/max));
  }
  const reset=find('time'),label=resetClock(time());
  if(reset.textContent!==label)reset.textContent=label;
 }
 const timer=setInterval(clock,250);clock();
 async function call(query='',body,signal){
  const loaded=data?.room?.guess;
  const known=loaded?.boardId&&(!loaded.legacy||loaded.cards)?loaded.boardId:'static-v2';
  query+=(query?'&':'?')+'knownBoard='+encodeURIComponent(known);
  const start=performance.now();
  const response=await fetch(endpoint+query,{method:body?'POST':'GET',cache:'no-store',signal,
   ...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  const packet=await response.json();
  if(!response.ok){
   const failure=new Error(packet.error||'Could not reach the room.');
   failure.closed=response.status===403||response.status===404;
   failure.invalidAnswer=response.status===422&&body?.action==='answer';
   failure.suggestion=packet.suggestion;
   throw failure;
  }
  if(packet.now&&!signal?.aborted&&dialog.open){
   const elapsed=Math.max(1,performance.now()-start-(packet.waited||0));
   ping=Math.round(ping ? .65*ping+.35*elapsed : elapsed);
   offset=packet.now+Math.min(1000,elapsed/2)-Date.now();
   find('.kr-connection').textContent=ping+' ms';
  }
  return packet;
 }
 function showError(e){error.textContent=e.message||String(e)}
 function clearAnswerIssue(){
  const note=find('.kr-answer-note');
  if(!note)return;
  note.hidden=true;note.querySelector('button')?.remove();
  find('[name=answer]')?.removeAttribute('aria-invalid');
 }
 function showAnswerIssue(e,submitted){
  const input=find('[name=answer]');
  if(!input||input.value.trim()!==submitted)return;
  clearAnswerIssue();
  const note=find('.kr-answer-note');
  input.setAttribute('aria-invalid','true');note.hidden=false;
  note.querySelector('[role=status]').textContent=e.message;
  if(typeof e.suggestion==='string'){
   const use=document.createElement('button');
   use.type='button';use.className='outline';use.dataset.kr='use-suggestion';
   use.dataset.answer=e.suggestion;use.textContent='Use '+e.suggestion;note.append(use);
  }
  input.focus({preventScroll:true});
 }
 function cancelPoll(){
  clearTimeout(again);pollController?.abort();pollController=null;
 }
 function poll(ms=0){
  cancelPoll();
  const r=data?.room;
  if(!dialog.open||waiting||!r||r.phase==='finished')return;
  again=setTimeout(async()=>{
   const controller=pollController=new AbortController();
   try{
    const packet=await call('?brief=1&after='+r.revision+'&code='+r.code+(watchCode?'&watch='+encodeURIComponent(watchCode):''),null,controller.signal);
    if(controller.signal.aborted||!dialog.open)return;
    retries=0;
    if(packet.unchanged){
     // Never treat an unchanged-room heartbeat as a lost seat.
     packet.room={...r,deadline:packet.deadline};
    }
    accept(packet);
    if(!packet.room&&r.phase==='lobby')error.textContent='Your lobby seat is no longer available. The host may have removed you or the room expired.';
    poll();
   }catch(e){
    if(controller.signal.aborted||!dialog.open)return;
    if(watchCode&&e.closed){showError(e);find('.kr-connection').textContent='Closed';return}
    find('.kr-connection').textContent='Reconnecting…';
    poll(Math.min(8000,1000*2**Math.min(retries++,3))+Math.random()*280);
   }
  },ms);
 }
 function status(){
  const {room:r,you}=data;
  const daily=find('.kr-daily');
  daily.textContent=data.keys+(kind==='words'?' / 10 keys left':' / 5 keys left')+(['words','guess'].includes(kind)?'':' · '+data.remaining+' / 3 wagers left');
  const info=find('.kr-meta');
  const label=r?.quick&&r.phase==='lobby'?'Matchmaking':r?.phase==='lobby'?'Lobby · '+r.players.length+'/'+(r.maxPlayers??(r.kind==='guess'?2:4)):
   r?.phase==='pulse'?'Stage '+r.orb.round+' / 3':r?.phase==='duel'?'Tiebreak':r?.phase==='finished'?'Results':r?.kind==='guess'?
   r.phase==='choose'?'Pick a level':(r.rounds-r.guess.clues.length-Number(r.phase==='reply'))+' questions left':
   r?.race?'Round '+r.race.round+' / '+r.rounds:r?'Jump '+(r.index+1)+' / '+r.rounds:'';
  if(info.dataset.label!==label){
   info.dataset.label=label;
   info.innerHTML=r?`<b>${gdText(data.spectator?'Watching':r.solo?'Solo':r.kind==='guess'?'Team':r.wager?'Card wager':'Friendly')}</b>
    <strong>${r.kind==='words'?ico(r.phase==='lobby'?'roomSeats':r.phase==='finished'?'goldCup':'roomFlag'):''}${gdText(label)}</strong>
    ${r.phase==='finished'||(r.quick&&r.phase==='lobby')?'':'<span class="kr-clock">' + ico('roomTime') + '<span class="kr-seconds"></span></span>'}`:'';
  }
  clock();
  const row=find('.kr-roster'),notice=find('.kr-notice');
  if(row&&r){row.innerHTML=roster(data);colorPortraits(row,r.players)}
  if(notice&&r){
   if(data.spectator){notice.textContent='Watching · Read only';return}
   const possible=r.wager&&r.players.some(p=>p.id!==you&&!p.out&&p.leaves>=4);
   notice.innerHTML=possible?button('void','Void wager · Keep cards'):r.wager?'Focus changes are visible. Leaving forfeits your card. Reconnect within 75 seconds if disconnected.':'';
  }
 }
 let boardRequest=0,browseRequest=0;
 async function board(range='today'){
  const target=find('[data-list]'),ticket=++boardRequest;
  if(!target)return;
  for(const btn of main.querySelectorAll('[data-kr=week],[data-kr=today]')){
   const selected=range===btn.dataset.kr;
   btn.className=selected?'primary':'outline';btn.setAttribute('aria-pressed',String(selected));
  }
  try{
   const packet=await call('?board='+range+'&kind='+kind);
   if(target.isConnected&&ticket===boardRequest)target.innerHTML=scoreRows(packet,kind==='guess');
  }catch(e){if(ticket===boardRequest)target.textContent=e.message}
 }
 async function browse(){
  const target=find('.fun-rooms'),ticket=++browseRequest;
  if(!target)return;
  try{
   const packet=await call('?browse='+mode+'&kind='+kind);
   if(target.isConnected&&ticket===browseRequest)target.innerHTML=roomRows(packet.rooms,mode==='watch');
  }catch(e){if(ticket===browseRequest)target.textContent=e.message}
 }
 function render(force=false){
  if(!dialog.open||!data)return;
  const {room:r,you}=data,me=r?.players.find(p=>p.id===you);
  const key=r?[r.code,r.phase,r.turn,(r.kind==='guess'||r.kind==='words')?r.revision:'',me?.answered,me?.next,r.phase==='lobby'&&!page?r.revision:0].join('/'):'setup'+mode;
  if(!force&&key===revisionKey){status();return}
  const sameScene=revisionKey.split('/').slice(0,3).join('/')===key.split('/').slice(0,3).join('/');
  revisionKey=key;
  dispose?.();dispose=null;
  if(!r?.race){race?.destroy();race=null}
  if(!r?.orb){orbTable?.destroy();orbTable=null}
  if(boardId&&boardId!==r?.guess?.boardId){index?.terminate();index=null;boardId=null}
  if(!r){
   main.innerHTML=data.forfeited?'<p>Your seat is closed until the result is settled.</p>'+button('close','Return to Fun'):setup(mode,data,kind==='guess',guide(),kind==='orb',kind==='words');status();if(!data.forfeited){if(kind!=='orb'&&kind!=='words')board();browse()}return;
  }
  if(r.phase!=='lobby')page=null;
  if(!sameScene&&!orbTable){find('.kr-scroll').scrollTop=0;error.textContent=''}
  if(page){main.innerHTML=picker(page,term);status();return}
  const active=playing(r),reveal=r.phase==='reveal';
  const row='<div class="kr-roster"></div>';
  const watcher=data.spectator;
  if(r.phase==='finished'&&!watcher&&refreshed!==r.code){
   refreshed=r.code;
   const keys=seatKeys(data),receipt=['room',you,r.code,r.deadline].join('/');
   readWallet().then(wallet=>{
    const origin=main.querySelector('.race-verdict,.kr-result,.orb-result,.guess-result')||main;
    applyWallet(wallet,keys,origin,receipt);
   }).catch(()=>{refreshed='';if(dialog.open)error.textContent='Match saved. Reopen Mini Games to update your balance.'});
  }
  const controls=watcher?button('close','Stop watching'):(r.wager?'':button('close','Minimize'))+button('forfeit',r.wager?'Forfeit wager':'Leave match');
  if(!sameScene)draft={...draft,text:'',chosen:null};
  if(r.phase==='lobby'){
   main.innerHTML=row+(watcher?'<p>Watching a lobby. Waiting for the host…</p>'+controls:lobby(data))+guide();status();return;
  }
  if(r.race){
   if(!race){
    main.innerHTML='<section data-race-root></section><div class="kr-extras"><span data-race-nav></span>'+raceGuide+'</div>';
    race=mountRace(find('[data-race-root]'),{send,sound});
   }
   find('[data-race-nav]').innerHTML=active?controls:'';
   race.update(data);status();
   return;
  }
  if(r.kind==='orb'&&r.orb){
   if(!orbTable){
    main.innerHTML='<section data-orb-root></section><div class="kr-notice"></div><div class="kr-extras"><span data-orb-nav></span>'+orbGuide+'</div>';
    orbTable=mountOrb(find('[data-orb-root]'),{send,sound});
   }
   find('[data-orb-nav]').innerHTML=active?controls:'';
   // Use the same transit-adjusted clock for the charge, 3D table and HUD.
   orbTable.update({...data,now:Math.max(data.now,time())});
   status();return;
  }
  if(r.kind==='guess'){
   main.innerHTML=row+guessScene(data,draft)+'<div class="kr-notice"></div><div class="kr-extras">'+(active?controls:'')+guessGuide+'</div>';
   if(active&&!index)updateGrid();
   status();return;
  }
  if(!watcher&&!warmed){
   warmed=true;
   jumps.forEach((name,i)=>setTimeout(()=>{if(dialog.open&&playing(data?.room))sound.prepareGame(name)},i*160+80));
  }
  const animate=reveal&&jumped!==r.turn;
  const course=courseMarkup(r,you,animate);
  {
   let body;
   if(watcher){
    if(r.phase==='finished')body='<h2>'+gdText(r.winner?r.players.find(p=>p.id===r.winner).name+' wins':'Draw','gold')+'</h2>'+controls;
    else if(reveal)body=stats(r.history.at(-1),r,you);
    else if(r.phase==='duel')body='<h2>'+gdText('Tiebreak')+'</h2>';
    else body='<h2>'+gdText(r.question.topic,'gold')+'</h2><p>'+r.question.text+'</p><p>Waiting for answers…</p>';
   }
   else if(r.phase==='finished')body=results(r,me);
   else if(reveal)body=stats(r.history.at(-1),r,you)+button('next',me.next?'Waiting…':r.index+1>=r.rounds?'See results':'Next jump',true,me.next);
   else body=challenge(r,me);
   main.innerHTML=`<div class="kr-stage">${course}<div class="kr-round">${body}</div></div>${r.solo?'':row}
    ${active?'<div class="kr-notice"></div>':watcher?'':recap(r,me)}
    <div class="kr-extras">${active&&r.solo?button('leave','End run'):active?controls:''}${help}</div>`;
   for(const entry of main.querySelectorAll('[data-history]')){
    entry.addEventListener('toggle',()=>{
     const h=r.history[+entry.dataset.history];
     if(entry.open&&!entry.querySelector('.kr-stats')){
      const q=document.createElement('p');q.textContent=h.prompt.text;entry.append(q);
      entry.insertAdjacentHTML('beforeend',stats(h,r,me.id));
     }
    });
   }
   dispose=drawCourse(find('.kr-course canvas'),r,you,animate);
   if(animate)jumped=r.turn;
   if(animate&&!watcher){
    const distance=climb(r)[r.players.indexOf(me)].gain;
    sound.playGameReady(cue(distance),{level:.78,recordedOnly:true},()=>dialog.open&&data?.room?.turn===r.turn);
   }
   if(!settings.open&&!matchMedia('(pointer: coarse)').matches){
    find('input[name="answer"]')?.focus({preventScroll:true});
   }
  }
  status();
 }
 function accept(packet){
  if(!dialog.open)return;
  const old=data?.room,r=packet.room;
  if(old&&r?.code===old.code&&r.revision<old.revision)return;
  chat(packet);
  if(r?.guess?.boardId&&old?.guess?.boardId===r.guess.boardId)r.guess.cards??=old.guess.cards;
  if(r?.code!==old?.code)draft={text:'',page:0};
  if(old&&r?.code===old.code&&old.revision===r.revision){
   const changed=data.keys!==packet.keys||data.remaining!==packet.remaining;
   data=packet;if(changed)status();else clock();return;
  }
  data=packet;
  if(r&&kind!==r.kind){
   kind=r.kind;find('header>div').innerHTML=gdText(funTitle(),'gold');dialog.setAttribute('aria-label',funTitle());
  }
  if(!packet.spectator&&r?.wager&&playing(r)&&(!old||!playing(old))){
   const p=r.players.find(p=>p.id===packet.you);
   focusState=p?.away||false;syncFocus();
  }
  render();revealRole(r,time());
 }
 async function send(action,extra={}){
  if(waiting||!dialog.open)return;
  cancelPoll();waiting=true;error.textContent='';
  const r=data?.room;
  try{
   let packet=await call('?kind='+kind,action?{action,kind,code:r?.code,turn:r?.turn,terms:r?.terms,...extra}:null);
   const previous=packet.room;
   if(!data&&!action&&previous&&(previous.kind!==kind||mode==='solo'||mode==='host'||mode==='watch')){
    if(!previous.solo&&previous.phase!=='finished'&&!await gameConfirm(previous.wager&&previous.phase!=='lobby'?'Changing games forfeits your wager. Leave the current match?':'Leave your current room to open this game?')){
     dialog.close();return;
    }
    const left=await call('',{action:'leave',code:previous.code,turn:previous.turn,confirm:true});
    if(left.room)throw Error('Your round just changed. Please reconnect.');
    packet=await call('?kind='+kind);
   }
   if(action==='stake')page=null;
   accept(packet);
   if(action==='leave'&&!packet.room&&!busy)dialog.close();
   return packet;
  }catch(e){
   if(e.invalidAnswer){
    if(dialog.open&&data?.room?.turn===r?.turn)showAnswerIssue(e,extra.answer);
    return;
   }
   if(!data){main.innerHTML=button('retry','Reconnect',true)}
   else if(r){
    try{accept(await call())}catch{}
   }
   showError(e);
  }finally{waiting=false;poll()}
 }
 async function selectCards(q,index){
  if(busy)return;
  busy=true;
  try{
   const result=await call('?cards=1&q='+encodeURIComponent(q)+'&page='+index);
   if(data.room?.phase==='lobby'){
    term=q;page=result;render(true);
   }
  }catch(e){showError(e)}
  finally{busy=false}
 }
 function recordFocus(away,closing=false){
  const r=data?.room;
  if(data?.spectator||!r?.wager||!playing(r)||focusState===away)return;
  focusState=away;
  // Order blur and focus messages so an unusually slow request cannot invert them.
  const body=JSON.stringify({action:'focus',code:r.code,away});
  lastSent=lastSent.then(async()=>{
   const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true});
   if(!res.ok)throw Error('Focus update failed.');
  }).catch(()=>{if(!closing&&dialog.open)showError('Could not send focus status. Check your connection.')});
 }
 function syncFocus(){recordFocus(document.hidden||tabAway);clock()}
 const blurred=()=>{tabAway=true;syncFocus()},focused=()=>{tabAway=false;syncFocus()};
 const listeners=[[window,'blur',blurred],[window,'focus',focused],[document,'visibilitychange',syncFocus],[window,'pagehide',blurred]];
 for(const [el,event,fn] of listeners)el.addEventListener(event,fn);
 dialog.addEventListener('cancel',event=>{
  if(!data?.spectator&&playing(data?.room)&&data.room.wager){
   event.preventDefault();find('[data-kr="close"]').click();
  }
 });
 dialog.addEventListener('cancel',event=>{
  if(data?.room?.quick&&data.room.phase==='lobby'){event.preventDefault();send('leave')}
 });
 dialog.addEventListener('close',()=>{
  race?.destroy();orbTable?.destroy();index?.terminate();music.destroy();recordFocus(true,true);dispose?.();clearInterval(timer);cancelPoll();
  for(const [el,event,fn] of listeners)el.removeEventListener(event,fn);
  dialog.remove();
 },{once:true});
 dialog.addEventListener('change',async e=>{
  if(e.target.matches('[data-tier-vote]'))return send('vote',{tier:Number(e.target.value)});
  if(e.target.name==='wager')find('[name=allowWatch]').checked=!e.target.checked;
  if(e.target.matches('[data-guess-page]')){draft.page=Number(e.target.value);return updateGrid()}
  if(e.target.matches('select[data-guess-filter]'))return updateGrid(e.target);
  if(!e.target.matches('[data-room-rounds]'))return;
  const select=e.target;
  select.disabled=true;
  await send('rounds',{rounds:Number(select.value)});
  if(select.isConnected){select.disabled=false;select.value=data.room.rounds}
 });
 function gridState(){
  const {filter,difficulty,length,initial,marked,page}=draft;
  return {filter,difficulty,length,initial,marked,page};
 }
 function updateGrid(input,change){
  if(!find('[data-guess-grid]'))return;
  if(input){draft[input.dataset.guessFilter]=input.value;draft.page=0}
  const state=gridState();
  if(index)return index.postMessage({state,change});
  const g=data.room.guess;
  boardId=g.boardId;
  const key='guess.marks.'+boardId;
  let actions=[];
  try{actions=JSON.parse(sessionStorage.getItem(key)||'[]')}catch{}
  const worker=index=new Worker('/guess-search.js?v=2',{type:'module'});
  worker.onmessage=({data:v})=>{
   if(index!==worker)return;
   if(v.save){try{sessionStorage.setItem(key,JSON.stringify(v.save))}catch{}return}
   draft.result=v;draft.page=v.page;
   const grid=find('[data-guess-grid]');
   if(grid)grid.innerHTML=guessGrid(data,draft);
  };
  worker.onerror=()=>worker.onmessage({data:{failed:true}});
  worker.postMessage({state,start:{tier:g.tier,legacy:g.legacy?g.cards:null,archive:g.archive,actions}});
 }
 function cross(change){
  if(draft.result?.loading)return;
  if(draft.chosen){draft.chosen=null;render(true)}
  updateGrid(null,change);
 }
 function toggleCard(el){
  cross({single:Number(el.dataset.guessId),mark:!el.classList.contains('crossed')});
 }
 dialog.addEventListener('contextmenu',e=>{
  const tile=e.target.closest('[data-guess-grid] [data-guess-id]');
  if(tile){e.preventDefault();toggleCard(tile)}
 });
 function rules(){
  if(kind==='words')return Object.fromEntries(['minutes','maxPlayers','rounds'].map(k=>[k,Number(find('[name='+k+']')?.value)]));
  return {rounds:Number(find('[name=rounds]')?.value||5),tier:Number(find('[name=tier]')?.value??-1),hostRole:kind==='guess'?'random':undefined};
 }
 dialog.addEventListener('error',event=>{
  const image=event.target;
  if(!image.matches?.('.guess-art[data-fallback]'))return;
  image.classList.add('no-shot');image.src=image.dataset.fallback;delete image.dataset.fallback;
 },true);
 dialog.addEventListener('input',event=>{
  if(event.target.matches('input[data-guess-filter]'))return updateGrid(event.target);
  if(event.target.matches('[data-kr-form=ask] input'))draft.text=event.target.value;
  if(event.target.matches('[data-kr-form=answer] [name=answer]'))clearAnswerIssue();
 });
 dialog.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.target,act=form.dataset.krForm;
  const value=form.querySelector('input').value.trim();
  if(act==='cards')return selectCards(value,0);
  if(act==='join')return send(act,{code:value});
  if(act==='ask')return send(act,{text:value});
  if(act==='watch'&&!waiting){
   waiting=true;error.textContent='';
   call('?watch='+encodeURIComponent(value)).then(packet=>{
    watchCode=packet.room.code;accept(packet);
   }).catch(showError).finally(()=>{waiting=false;poll()});
   return;
  }
  if(act==='answer'&&value)send(act,{answer:value});
 });
 dialog.addEventListener('click',async e=>{
  const open=e.target.closest('[data-open-room]');
  if(open){
   const form=find('form[data-kr-form]');
   form.querySelector('input').value=open.dataset.openRoom;form.requestSubmit();return;
  }
  const manage=e.target.closest('[data-manage]');
  if(manage&&!waiting&&!data?.spectator){
   const {manage:action,target}=manage.dataset;
   const member=data.room.players.find(p=>p.id===target);
   if(action==='unban'||await gameConfirm(action==='ban'?'Ban '+member.name+' from this room? They cannot join or watch.':'Kick '+member.name+' from this room? They can join again.'))
    return send(action,{target});
   return;
  }
  const op=e.target.closest('[data-cross]')?.dataset.cross;
  if(op){
   if(op==='retry'){index?.terminate();index=null;draft.result=null;return updateGrid()}
   if(op==='mode'){draft.cross=!draft.cross;return updateGrid()}
   if(op==='undo')return cross('undo');
   if(op==='reset')return cross({reset:true});
   return cross({...gridState(),mark:op==='mark'});
  }
  const tile=e.target.closest('[data-guess-grid] [data-guess-id]');
  if(tile&&(draft.cross||tile.classList.contains('crossed')))return toggleCard(tile);
  const choice=e.target.closest('[data-card-choice]');
  if(choice&&!waiting){
   draft.chosen=Number(choice.dataset.cardChoice);draft.choice=draft.result.cards.find(c=>c.id===draft.chosen);render(true);
   find('.guess-controls').scrollIntoView({block:'nearest'});return;
  }
  const btn=e.target.closest('button[data-kr]');
  if(!btn)return;
  const act=btn.dataset.kr,r=data?.room;
  if(act==='close'&&r?.quick&&r.phase==='lobby')return send('leave');
  if(act==='close'&&(data?.spectator||!(playing(r)&&r.wager))){dialog.close();return}
  if(act==='previous-levels'||act==='next-levels'){
   draft.page+=act==='previous-levels'?-1:1;return updateGrid();
  }
  if(data?.spectator)return;
  if(act==='forfeit'||act==='close'){
   if(await gameConfirm(r.wager?'Forfeit your card and leave? You cannot rejoin.':'Leave this match? You cannot rejoin.'))return send('leave',{confirm:true});
   return;
  }
  if(waiting||busy)return;
  switch(act){
   case 'retry':return initial();
   case 'cancel-pick':draft.chosen=null;return render(true);
   case 'choose':return send('choose',{cardId:draft.chosen});
   case 'guess':return send('guess',{cardId:draft.chosen});
   case 'reply-Yes':case 'reply-No':case 'reply-Maybe':return send('reply',{reply:act.slice(6)});
   case 'use-suggestion':{
    const input=find('[name=answer]');input.value=btn.dataset.answer;clearAnswerIssue();input.focus();return;
   }
   case 'switch':mode='host';return render(true);
   case 'copy':
    try{await navigator.clipboard.writeText(r.code);btn.innerHTML=gdText('Copied!')}catch{showError('Copy the seven characters above.')}
    return;
   case 'today':case 'week':return board(act);
   case 'browse':return browse();
   case 'host':case 'visibility':return send(act,{wager:!!find('[name=wager]')?.checked,listed:find('[name=listed]').checked,
    allowWatch:find('[name=allowWatch]').checked,friendsOnly:find('[name=friendsOnly]').checked,...rules()});
   case 'solo':return send(act,{bots:Number(find('[name=bots]')?.value||1),ai:find('[name=ai]')?.value,...rules()});
   case 'cards':return selectCards('',0);
   case 'prev':case 'more':return selectCards(term,page.page+(act==='prev'?-1:1));
   case 'back':page=null;return render(true);
   case 'ready':return send(act,{ready:!r.players.find(p=>p.id===data.you).ready});
   case 'rock':case 'paper':case 'scissors':return send('answer',{answer:act});
   case 'skip':return send('answer',{answer:''});
   case 'replay':{
    busy=true;const left=await send('leave');busy=false;
    if(left&&!left.room){mode='solo';render(true)}
    return;
   }
  }
  if(act.startsWith('pick-')){
   const [,i,j]=act.split('-'),c=page.cards[i];
   return send('stake',{card:{id:c.id,finish:c.finish,key:c.copies[j].key}});
  }
  return send(act);
 });
 async function initial(){
  await send();
 }
 initial();
 return dialog;
}
