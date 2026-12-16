import {emojiInput} from './emojis.js';

export function mountRoomChat(dialog,call){
 const toggle=document.createElement('button'),panel=document.createElement('div');
 toggle.type='button';toggle.className='room-chat-open outline';toggle.hidden=true;
 toggle.setAttribute('aria-label','Room chat');toggle.title='Room chat';
 toggle.innerHTML='<img alt="" src="/interface-art/friends/messages.png">';
 dialog.querySelector('.kr-connection').after(toggle);
 panel.className='room-chat-panel';panel.popover='auto';
 panel.innerHTML=`<div><b>Room chat</b><button type="button" aria-label="Close chat">×</button></div>
  <div class="room-log" role="log"></div><small role="status"></small>
  <form><input type="text" name="message" placeholder="Message the room" aria-label="Room message" maxlength="240" autocomplete="off" required>
   <button type="submit" class="primary">Send</button></form>`;
 dialog.append(panel);
 const log=panel.querySelector('.room-log'),status=panel.querySelector('small'),form=panel.querySelector('form'),field=form.elements.message;
 emojiInput(field);
 let code='',user='',timer,signature='',reading=false,sending=false,serial=0,issueUntil=0;
 toggle.popoverTargetElement=panel;
 panel.querySelector('button').onclick=()=>panel.hidePopover();
 const open=()=>dialog.open&&panel.matches(':popover-open')&&code;
 function paint(data){
  const latest=data.rows.map(r=>r.id).join()||'empty';
  form.hidden=!!data.disabled;
  if(Date.now()>=issueUntil)status.textContent=data.disabled?'Room chat is off in Friends → Settings.':
   data.count?(data.scope==='friends'?'Friends only':'Chat enabled')+' · '+data.count+' other player'+(data.count===1?'':'s'):'Waiting for players with chat enabled.';
  if(latest===signature)return;
  signature=latest;
  const bottom=log.scrollHeight-log.clientHeight-log.scrollTop<40;
  log.replaceChildren();
  for(const item of data.rows){
   const entry=document.createElement('p'),author=document.createElement('b');
   author.textContent=item.player===user?'You':item.name;
   entry.dataset.mine=String(item.player===user);
   entry.append(author,document.createTextNode(item.body));log.append(entry);
  }
  if(!data.rows.length)log.textContent=data.disabled?'Chat disabled':'No messages yet.';
  if(bottom)log.scrollTop=log.scrollHeight;
 }
 async function update(text){
  if(!open()||document.hidden||sending||(!text&&reading))return;
  const token=++serial;
  if(text)sending=true;else reading=true;
  try{
   const data=await call('',{action:'room-chat',code,...(text?{message:text,requestId:crypto.randomUUID()}:{})},AbortSignal.timeout(8000));
   if(token!==serial||!open())return;
   if(text&&!data.disabled&&field.value===text){field.value='';field.focus({preventScroll:true});issueUntil=0}
   paint(data);
  }catch(e){if(open()&&token===serial){status.textContent=e.message;issueUntil=Date.now()+3300}}
  finally{if(text)sending=false;else reading=false}
 }
 panel.addEventListener('toggle',()=>{
  clearInterval(timer);
  if(open()){update();timer=setInterval(()=>update(),2500)}
 });
 form.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();if(field.value.trim())update(field.value)});
 dialog.addEventListener('close',()=>{clearInterval(timer);serial++},{once:true});
 return data=>{
  const r=data.room;
  const next=r&&!data.spectator&&!r.solo&&!data.forfeited&&r.players.some(p=>p.id===data.you&&!p.out)?r.code:'';
  if(code!==next){
   if(open())panel.hidePopover();
   serial++;code=next;user=data.you;toggle.hidden=!next;signature='';log.replaceChildren();field.value='';
  }
 };
}
