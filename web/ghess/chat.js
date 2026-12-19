import {isCreator} from './roster.js';
const emoji=['😂','😭','💀','🔥','💯','👏','😎','🤔','👀','👍','🤝','❤️','😅','😮','🫡','🥔','👑','♟️'];
export function chatBox({root,dialog,getGame,foe,sheet,send,narrate}){
 const history=[];
 let current,sub,muted=false;
 function refresh(){
  const g=getGame();if(!g)return;
  const text=root.querySelector('[data-message]');
  const lines=g.opponent?g.messages||[]:history;
  const last=lines.at(-1);
  if(text)text.textContent=muted?'Chat muted':last?(last.side===g.side?'You · ':'')+last.text:g.quick?'Quick match':g.opponent?'Private match':'Say hi!';
  if(!sub?.open)return;
  const list=sub.querySelector('[data-list]');
  list.replaceChildren();
  if(!muted)for(const m of lines){
   const item=document.createElement('p'),name=document.createElement('strong');
   item.className=m.side===g.side?'mine':'theirs';
   name.textContent=m.side===g.side?'You':foe();
   item.append(name,document.createTextNode(m.text));
   list.append(item);
  }
  if(!list.childElementCount)list.textContent=muted?'Chat is muted.':'Send a message or tap an emoji.';
  list.scrollTop=list.scrollHeight;
  sub.querySelector('[data-silence]').textContent=muted?'Unmute':'Mute';
  for(const el of sub.querySelectorAll('form input, form button, [data-emoji]'))el.disabled=muted||!!g.end;
 }
 function sync(){
  const game=getGame();
  if(current!==game?.id){history.length=0;current=game?.id;sub?.close()}
  refresh();
 }
 function post(side,text){
  if(!text)return;
  history.push({side,text});if(history.length>50)history.shift();
  refresh();
 }
 function open(){
  const g=getGame(),bot=!g.opponent;
  const box=sub=sheet('Match chat',`<div class="gh-convo"><div class="gh-chat-top"><span></span><button data-silence></button></div>
   <div role="log" aria-live="polite" data-list></div>
   <div class="gh-reactions">${emoji.map(s=>'<button type="button" data-emoji>'+s+'</button>').join('')}</div>
   <form><input aria-label="Message" placeholder="Say something…" maxlength="160" autocomplete="off" required><button type="submit">Send</button></form>
   <small role="status"></small></div>`);
  box.querySelector('.gh-chat-top span').textContent=foe()+(bot?' · Fan bot':' · Private');
  const form=box.querySelector('form'),field=form.querySelector('input'),status=box.querySelector('small');
  let busy=false;
  form.onsubmit=async e=>{
   e.preventDefault();
   const text=field.value.trim();if(!text||busy||muted||g.end)return;
   busy=true;status.textContent='';
   try{
    if(bot){
     post(g.side,text);
     const line=isCreator(g.difficulty)?narrate(g,'chat',{text}):['GG!','Nice one!','Okay, your move.','😅'][Math.floor(Math.random()*4)];
     setTimeout(()=>{if(dialog.open&&current===g.id&&!getGame()?.end)post('bot',line)},420);
    }else{
     const result=await send('chat',{text});
     if(current!==g.id||getGame()?.end)return;
     const fresh=result.game,active=getGame();
     if(fresh?.id===active.id&&fresh.chatSeq>(active.chatSeq||0)){
      active.chatSeq=fresh.chatSeq;active.messages=fresh.messages;refresh();
     }
    }
    field.value='';field.focus();
   }catch(e){status.textContent=e.message}
   finally{busy=false}
  };
  for(const button of box.querySelectorAll('[data-emoji]'))button.onclick=()=>{
   if(busy||muted)return;
   const symbol=button.textContent,empty=!field.value.trim();
   if(field.value.length+symbol.length>160)return;
   field.setRangeText(symbol,field.selectionStart,field.selectionEnd,'end');
   if(empty)form.requestSubmit();else field.focus();
  };
  box.querySelector('[data-silence]').onclick=()=>{muted=!muted;refresh()};
  refresh();if(!g.end)field.focus();
 }
 return {sync,refresh,open,post,enabled:g=>!g.opponent||g.chatEnabled};
}
