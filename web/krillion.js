import {arcadeSettingsButton,mountArcadeSettings} from './arcade-settings.js';
import {arcadeTrack} from './arcade-track.js';
import {setup,button,roster,lobby,picker,challenge,stats,results,recap,help} from './krillion-ui.js';
import {drawCourse,jumps,cue,zone} from './krillion-track.js';
import {readWallet} from './pack-engine.js';
import {resetClock} from './arcade-hub.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
export {krillionFeature} from './krillion-ui.js';

const playing=r=>r&&['question','duel','reveal'].includes(r.phase);
const endpoint='/api/krillion';
export function openKrillion({mode,sound,applyWallet}){
 const dialog=document.createElement('dialog');
 dialog.className='kr-dialog gd-list-board';dialog.setAttribute('aria-label','GDKrillion');
 dialog.innerHTML=`<div class="kr-scroll"><header><div>${gdText('GDKrillion','gold')}</div><span class="kr-connection">Connecting</span>${arcadeSettingsButton}
  <button type="button" data-kr="close" aria-label="Close GDKrillion">${ico('exit')}</button></header>
  <div class="kr-meta"></div><div class="kr-error" role="status"></div>
  <div class="kr-main"><p>Loading the jump course…</p></div>
  <footer><span>${ico('demonKey')}<span class="kr-daily"></span></span> <span>Reset in <time></time></span></footer></div>`;
 document.body.append(dialog);dialog.showModal();
 for(const name of jumps)sound.prepareGame(name);
 const find=sel=>dialog.querySelector(sel),main=find('.kr-main'),error=find('.kr-error');
 let data,dispose,offset=0,revisionKey='',pollController,again,waiting=false,page,term='',refreshed='',jumped='',busy=false;
 let focusState=false,lastSent=Promise.resolve(),tabAway=!document.hasFocus();
 let ping=0;
 const time=()=>Date.now()+offset;
 const clockLabel=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 const music=arcadeTrack('music/holy-place-3',sound);
 const settings=mountArcadeSettings(dialog,{music,sound,matchTime:()=>playing(data?.room)?clockLabel(Math.max(0,Math.ceil((data.room.deadline-time())/1000))):''});
 music.play();
 function clock(){
  const r=data?.room,remaining=find('.kr-seconds');
  if(remaining&&r){
   const left=Math.max(0,(r.deadline-time())/1000),sec=Math.ceil(left);
   if(remaining.dataset.seconds!==String(sec)){
    remaining.dataset.seconds=sec;
    remaining.innerHTML=gdText(clockLabel(sec),'gold');
    remaining.parentElement.classList.toggle('urgent',sec<=5);
   }
   const max=({question:25,reveal:9,lobby:600,duel:15})[r.phase];
   remaining.parentElement.style.setProperty('--left',Math.min(1,left/max));
  }
  find('time').textContent=resetClock(time());
 }
 const timer=setInterval(clock,250);clock();
 async function call(query='',body,signal){
  const start=performance.now();
  const response=await fetch(endpoint+query,{method:body?'POST':'GET',cache:'no-store',signal,
   ...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  const packet=await response.json();
  if(!response.ok)throw Error(packet.error||'Could not reach the room.');
  if(packet.now){
   const elapsed=Math.max(1,performance.now()-start-(packet.waited||0));
   ping=Math.round(ping ? .65*ping+.35*elapsed : elapsed);
   offset=packet.now+elapsed/2-Date.now();
   find('.kr-connection').textContent=ping+' ms';
  }
  return packet;
 }
 function showError(e){error.textContent=e.message||String(e)}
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
    const packet=await call('?after='+r.revision+'&code='+r.code,null,controller.signal);
    if(controller.signal.aborted||!dialog.open)return;
    accept(packet);poll();
   }catch(e){
    if(controller.signal.aborted||!dialog.open)return;
    find('.kr-connection').textContent='Reconnecting…';poll(1300);
   }
  },ms);
 }
 function status(){
  const {room:r,you}=data;
  const daily=find('.kr-daily');
  daily.textContent=data.keys+' / 5 keys left · '+data.remaining+' / 3 wagers left';
  const info=find('.kr-meta');
  const label=r?.phase==='lobby'?'Lobby · '+r.players.length+'/4':r?.phase==='duel'?'Tiebreak':r?.phase==='finished'?'Results':r?'Jump '+(r.index+1)+' / '+r.rounds:'';
  if(info.dataset.label!==label){
   info.dataset.label=label;
   info.innerHTML=r?`<b>${gdText(r.solo?'Solo':r.wager?'Card wager':'Friendly')}</b>
    <strong>${gdText(label)}</strong>
    ${r.phase==='finished'?'':'<span class="kr-clock"><img src="/assets/ui/history-clock.webp" alt=""><span class="kr-seconds"></span></span>'}`:'';
  }
  clock();
  const row=find('.kr-roster'),notice=find('.kr-notice');
  if(row&&r)row.innerHTML=roster(data);
  if(notice&&r){
   const possible=r.wager&&r.players.some(p=>p.id!==you&&p.leaves>=4);
   notice.innerHTML=possible?button('void','Void wager · Keep cards'):r.wager?'Focus changes are visible to the room. Leaving won’t pause the match.':'';
  }
 }
 function render(force=false){
  if(!dialog.open||!data)return;
  const {room:r,you}=data,me=r?.players.find(p=>p.id===you);
  const key=r?[r.code,r.phase,r.turn,me?.answered,me?.next,r.phase==='lobby'&&!page?r.revision:0].join('/'):'setup'+mode;
  if(!force&&key===revisionKey){status();return}
  const sameScene=revisionKey.split('/').slice(0,3).join('/')===key.split('/').slice(0,3).join('/');
  revisionKey=key;
  dispose?.();dispose=null;
  if(!r){
   main.innerHTML=setup(mode,data);status();return;
  }
  if(r.phase!=='lobby')page=null;
  if(!sameScene){find('.kr-scroll').scrollTop=0;error.textContent=''}
  if(page){main.innerHTML=picker(page,term);status();return}
  const active=playing(r),reveal=r.phase==='reveal';
  const row='<div class="kr-roster"></div>';
  const completed=r.history?.length||0;
  const average=completed?me.ft/completed:0;
  const course=`<div class="kr-course">
   <div class="kr-height"><span>${gdText('Total')}</span> <strong>${gdText(me.ft+' ft','gold')}</strong></div>
   <canvas aria-label="Total height in feet. ${r.players.map((p,i)=>(p.id===you?'You':'P'+(i+1))+' '+p.ft).join(', ')}"></canvas>
   <div class="kr-average">${completed?zone(average)+' · '+Number(average.toFixed(1))+' ft average':'Every jump adds to your height'}</div>
  </div>`;
  if(r.phase==='lobby')main.innerHTML=row+lobby(data)+help;
  else{
   let body;
   if(r.phase==='finished')body=results(r,me);
   else if(reveal)body=stats(r.history.at(-1),r,you)+button('next',me.next?'Waiting…':r.index+1>=r.rounds?'See results':'Next jump',true,me.next);
   else body=challenge(r,me);
   main.innerHTML=`<div class="kr-stage">${course}<div class="kr-round">${body}</div></div>${r.solo?'':row}
    ${active?'<div class="kr-notice"></div>':recap(r,me)}
    <div class="kr-extras">${active&&r.solo?button('leave','End run'):active?button('close','Minimize'):''}${help}</div>`;
   for(const entry of main.querySelectorAll('[data-history]')){
    entry.addEventListener('toggle',()=>{
     const h=r.history[+entry.dataset.history];
     if(entry.open&&!entry.querySelector('.kr-stats')){
      const q=document.createElement('p');q.textContent=h.prompt.text;entry.append(q);
      entry.insertAdjacentHTML('beforeend',stats(h,r,me.id));
     }
    });
   }
   const animate=reveal&&jumped!==r.turn;
   dispose=drawCourse(find('canvas'),r,you,animate);
   if(animate){
    jumped=r.turn;
    const distance=r.history.at(-1).scores.find(s=>s.id===you).distance;
    sound.playGameReady(cue(distance),{level:.78,recordedOnly:true},()=>dialog.open&&data?.room?.turn===r.turn);
   }
   if(r.phase==='finished'&&refreshed!==r.code){
    refreshed=r.code;
    readWallet().then(applyWallet).catch(()=>{});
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
  if(old&&r?.code===old.code&&old.revision===r.revision){
   const changed=data.keys!==packet.keys||data.remaining!==packet.remaining;
   data=packet;if(changed)status();else clock();return;
  }
  data=packet;
  if(r?.wager&&playing(r)&&(!old||!playing(old))){
   const p=r.players.find(p=>p.id===packet.you);
   focusState=p?.away||false;syncFocus();
  }
  render();
 }
 async function send(action,extra={}){
  if(waiting||!dialog.open)return;
  cancelPoll();waiting=true;error.textContent='';
  const r=data?.room;
  try{
   const packet=await call('',action?{action,code:r?.code,turn:r?.turn,terms:r?.terms,...extra}:null);
   if(action==='stake')page=null;
   accept(packet);
   if(action==='leave'&&!packet.room&&!busy)dialog.close();
   return packet;
  }catch(e){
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
  if(!r?.wager||!playing(r)||focusState===away)return;
  focusState=away;
  // Order blur and focus messages so an unusually slow request cannot invert them.
  const body=JSON.stringify({action:'focus',code:r.code,away});
  lastSent=lastSent.then(async()=>{
   const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true});
   if(!res.ok)throw Error('Focus update failed.');
  }).catch(()=>{if(!closing&&dialog.open)showError('Could not send focus status. Check your connection.')});
 }
 function syncFocus(){recordFocus(document.hidden||tabAway)}
 const blurred=()=>{tabAway=true;syncFocus()},focused=()=>{tabAway=false;syncFocus()};
 const listeners=[[window,'blur',blurred],[window,'focus',focused],[document,'visibilitychange',syncFocus],[window,'pagehide',blurred]];
 for(const [el,event,fn] of listeners)el.addEventListener(event,fn);
 dialog.addEventListener('close',()=>{
  music.destroy();recordFocus(true,true);dispose?.();clearInterval(timer);cancelPoll();
  for(const [el,event,fn] of listeners)el.removeEventListener(event,fn);
  dialog.remove();
 },{once:true});
 dialog.addEventListener('change',async e=>{
  if(!e.target.matches('[data-room-rounds]'))return;
  const select=e.target;
  select.disabled=true;
  await send('rounds',{rounds:Number(select.value)});
  if(select.isConnected){select.disabled=false;select.value=data.room.rounds}
 });
 dialog.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.target,act=form.dataset.krForm;
  const value=form.querySelector('input').value.trim();
  if(act==='cards')return selectCards(value,0);
  if(act==='join')return send(act,{code:value});
  if(act==='answer'&&value)send(act,{answer:value});
 });
 dialog.addEventListener('click',async e=>{
  const btn=e.target.closest('button[data-kr]');
  if(!btn)return;
  const act=btn.dataset.kr,r=data?.room;
  if(act==='close'){dialog.close();return}
  if(waiting||busy)return;
  switch(act){
   case 'retry':return initial();
   case 'switch':mode='host';return render(true);
   case 'copy':
    try{await navigator.clipboard.writeText(r.code);btn.innerHTML=gdText('Copied!')}catch{showError('Copy the seven characters above.')}
    return;
   case 'host':return send(act,{wager:find('[name=wager]').checked,rounds:Number(find('[name=rounds]').value)});
   case 'cards':return selectCards('',0);
   case 'prev':case 'more':return selectCards(term,page.page+(act==='prev'?-1:1));
   case 'back':page=null;return render(true);
   case 'ready':return send(act,{ready:!r.players.find(p=>p.id===data.you).ready});
   case 'rock':case 'paper':case 'scissors':return send('answer',{answer:act});
   case 'skip':return send('answer',{answer:''});
   case 'replay':{
    busy=true;const left=await send('leave');busy=false;
    if(left&&!left.room)await send('solo');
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
  const packet=await send();
  if(!packet?.room&&packet&&mode==='solo')await send('solo');
 }
 initial();
 return dialog;
}
