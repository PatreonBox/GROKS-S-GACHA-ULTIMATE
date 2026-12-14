const el=id=>document.getElementById(id);
const format=code=>code.toUpperCase().match(/.{1,5}/g).join('-');
const handle=row=>row.username?'@'+row.username:'Private player';
const normalize=text=>text.trim().replace(/[\s-]/g,'').toLowerCase();

export function invitationPanel(params){
 const hub=el('inviteHub'),sheet=el('inviteSheet'),code=el('inviteCode'),entry=el('inviteEntry');
 const form=el('inviteForm'),notice=el('inviteStatus'),toast=el('inviteReward');
 const initial=params.get('invites'),ref=params.get('ref');
 let active=false,signedIn=false,opened=false,timer,fetching,previous,hide;
 const link=value=>location.origin+'/?ref='+value;
 if(ref)entry.value=ref.slice(0,30);
 async function copy(field,message){
  try{
   await navigator.clipboard.writeText(field.value);notice.textContent=message;
  }catch{
   field.focus();field.select();notice.textContent='Copy the selected text.';
  }
 }
 el('copyInviteCode').onclick=()=>copy(code,'Code copied!');
 el('copyInviteLink').onclick=()=>copy(el('inviteLink'),'Invite link copied!');
 form.onsubmit=event=>{
  event.preventDefault();
  const ref=normalize(entry.value);
  if(ref&&!/^[a-f0-9]{20}$/.test(ref)){notice.textContent='Use the full 20-character code.';entry.focus();return}
  const target=new URL('/signin-with-discord',location.origin);
  target.searchParams.set('return_to','/#menu');
  target.searchParams.set('countdown','1');
  if(ref)target.searchParams.set('ref',ref);
  location.assign(target.href);
 };
 function announce(data,count){
  const name=count===1?handle(data.friends[0]):count+' friends';
  el('rewardName').textContent=name+' joined!';
  el('rewardAmount').textContent='+'+(count*data.bonus)+' Demon Keys saved for launch';
  (sheet.open?sheet:document.body).append(toast);
  toast.hidden=false;clearTimeout(hide);hide=setTimeout(()=>toast.hidden=true,6500);
 }
 sheet.addEventListener('close',()=>{toast.hidden=true;document.body.append(toast)});
 function render(data){
  const {invited,earned,maximum,bonus,friends}=data;
  if(previous?.code===data.code&&previous.invited<invited)announce(data,invited-previous.invited);
  if(!previous){
   if(data.referred)notice.textContent='Invite accepted! Your friend earned 10 Demon Keys.';
   else if(initial==='unused'||ref)notice.textContent='Only a new player’s first Discord sign-in can count.';
   else notice.textContent='';
  }
  previous=data;
  el('inviteInfo').hidden=false;
  el('inviteShort').textContent=invited===maximum?'100 / 100 keys':invited+' / '+maximum+' friends';
  el('inviteCount').textContent=invited+' / '+maximum+' friends';
  el('inviteTotal').textContent=earned+' / '+maximum*bonus+' keys';
  el('inviteProgress').value=invited;
  el('inviteFull').hidden=invited!==maximum;
  el('inviteSharing').hidden=invited===maximum;
  code.value=format(data.code);el('inviteLink').value=link(data.code);
  el('noFriends').hidden=invited>0;
  el('inviteNames').replaceChildren(...friends.map(row=>{
   const item=document.createElement('li'),name=document.createElement('span'),keys=document.createElement('b');
   name.textContent=handle(row);keys.textContent='+'+row.keys+' keys';
   item.append(name,keys);return item;
  }));
 }
 async function refresh(){
  clearTimeout(timer);
  if(!active||!signedIn||document.hidden||fetching)return;
  const controller=fetching=new AbortController();
  try{
   const result=await fetch('/api/launch-invites',{cache:'no-store',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(8000)])});
   if(!result.ok)throw Error();
   const data=await result.json();
   if(active&&signedIn&&!controller.signal.aborted){
    if(notice.dataset.retry){notice.textContent='';delete notice.dataset.retry}
    render(data);
   }
  }catch{
   if(!controller.signal.aborted){
    notice.textContent='Couldn’t load invites. Retrying…';notice.dataset.retry='1';
   }
  }finally{
   fetching=null;
   if(active&&signedIn&&!document.hidden)timer=setTimeout(refresh,sheet.open?6000:15000);
  }
 }
 function open(){
  if(!active)return;
  if(!sheet.open)sheet.showModal();
  refresh();
 }
 document.addEventListener('visibilitychange',refresh);
 hub.onclick=open;
 return (countdown,auth)=>{
  const changed=signedIn!==auth.signedIn||!active;
  active=countdown&&auth.launchReset==='scheduled'&&!auth.banned;
  hub.hidden=!active;signedIn=auth.signedIn;
  if(!active){
   clearTimeout(timer);fetching?.abort();toast.hidden=true;
   if(sheet.open)sheet.close();
   return;
  }
  form.hidden=signedIn;
  if(changed){
   previous=null;el('inviteInfo').hidden=true;
   el('inviteShort').textContent=signedIn?'My invites':'+10 keys each';
   notice.textContent=signedIn?'Loading invites…':initial==='invalid'?'That code is invalid or full. Check it with your friend.':'';
   refresh();
  }
  if(!opened&&(initial||ref)){
   opened=true;open();
   if(initial){const url=new URL(location.href);url.searchParams.delete('invites');history.replaceState(history.state,'',url)}
  }
 };
}
