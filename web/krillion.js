import {setup,button,roster,lobby,picker,challenge,stats,results,help} from './krillion-ui.js';
import {drawCourse,jumps,cue} from './krillion-track.js';
import {readWallet} from './pack-engine.js';
import {resetClock} from './arcade-hub.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
export {krillionFeature} from './krillion-ui.js';

const playing=r=>r&&['question','duel','reveal'].includes(r.phase);
const endpoint='/api/krillion';
export function openKrillion({mode,sound,applyWallet}){
 const dialog=document.createElement('dialog');
 dialog.className='kr-dialog';dialog.setAttribute('aria-label','GDKrillion');
 dialog.innerHTML=`<header><div>${gdText('GDKrillion','gold')}</div><span class="kr-connection">Connecting</span>
  <button type="button" data-kr="close" aria-label="Close GDKrillion">${ico('exit')}</button></header>
  <div class="kr-meta"></div><div class="kr-error" role="status"></div>
  <div class="kr-main"><p>Loading the jump course…</p></div>
  <footer><span class="kr-daily"></span> <span>Reset in <time></time></span></footer>`;
 document.body.append(dialog);dialog.showModal();
 for(const name of jumps)sound.prepareGame(name);
 const find=sel=>dialog.querySelector(sel),main=find('.kr-main'),error=find('.kr-error');
 let data,dispose,offset=0,revisionKey='',pollController,again,waiting=false,page,term='',refreshed='',jumped='',busy=false;
 let focusState=false,lastSent=Promise.resolve(),tabAway=!document.hasFocus();
 let ping=0;
 const time=()=>Date.now()+offset;
 function clock(){
  const r=data?.room,remaining=find('.kr-seconds');
  if(remaining&&r)remaining.textContent=Math.max(0,Math.ceil((r.deadline-time())/1000))+'s';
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
  info.innerHTML=r?`<b>${r.solo?'Solo':r.wager?'Card wager':'Friendly'}</b>
   <strong>${r.phase==='lobby'?'Lobby':r.phase==='duel'?'Tiebreak':r.phase==='finished'?'Results':'Jump '+(r.index+1)+' / '+r.rounds}</strong>
   ${r.phase==='finished'?'':'<span class="kr-seconds"></span>'}`:'';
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
  if(!sameScene){dialog.scrollTop=0;error.textContent=''}
  if(page){main.innerHTML=picker(page,term);status();return}
  const active=playing(r),reveal=r.phase==='reveal';
  const row='<div class="kr-roster"></div>';
  const course=`<div class="kr-course">
   <canvas aria-label="Flat course from Easy to Extreme Demon"></canvas>
   <div>${['finished','duel'].includes(r.phase)?'Average jump':'Jump distance'} in feet · Extreme Demon at 80 ft</div>
  </div>`;
  if(r.phase==='lobby')main.innerHTML=row+lobby(data)+help;
  else{
   let body;
   if(r.phase==='finished')body=results(r,me);
   else if(reveal)body=button('next',me.next?'Waiting…':r.index===4?'See results':'Next jump',true,me.next)+stats(r.history.at(-1),r,you);
   else body=challenge(r,me);
   main.innerHTML=`${course}<div class="kr-round">${body}</div>${row}
    ${active?'<div class="kr-notice"></div>':''}
    ${active&&r.solo?button('leave','End run'):active?button('close','Minimize · Clock continues'):''}${help}`;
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
   if(!matchMedia('(pointer: coarse)').matches)find('input[name="answer"]')?.focus({preventScroll:true});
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
  recordFocus(true,true);dispose?.();clearInterval(timer);cancelPoll();
  for(const [el,event,fn] of listeners)el.removeEventListener(event,fn);
  dialog.remove();
 },{once:true});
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
    try{await navigator.clipboard.writeText(r.code);btn.textContent='Copied!'}catch{showError('Copy the seven characters above.')}
    return;
   case 'host':return send(act,{wager:find('[name=wager]').checked});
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
