const el=id=>document.getElementById(id);
const format=code=>code.toUpperCase().match(/.{1,5}/g).join('-');
const handle=row=>row.username?'@'+row.username:'Private player';
const normalize=text=>text.trim().replace(/[\s-]/g,'').toLowerCase();

const eligible=auth=>auth.launchReset==='scheduled'&&!auth.banned;

// Only the event score gets the countdown boost. Presence is always a head count.
export function launchHype(seconds,online){
 return seconds>0?online+(seconds<=600?21:seconds<=3600?17:12):0;
}
export function waitingCounter(){
 const badge=el('waiting'),label=el('waitingTotal');
 const score=el('launchHype');
 let seconds=0,online=null,view='',timer;
 function paint(){
  if(!seconds||online===null){badge.hidden=true;return}
  const next=launchHype(seconds,online).toLocaleString('en-US');
  if(score.textContent!==next)score.textContent=next;
  badge.hidden=false;
 }
 async function ping(key){
  let delay=10000;
  try{
   const response=await fetch('/api/launch-presence?view='+key,{
    method:'POST',cache:'no-store',signal:AbortSignal.timeout(5000)
   });
   if(response.status===204)delay=2000;
   if(!response.ok||response.status===204)throw Error();
   const {waiting}=await response.json();
   if(view!==key)return;
   if(!Number.isSafeInteger(waiting)||waiting<0)throw Error();
   online=waiting;
   label.textContent=waiting.toLocaleString('en-US');
   paint();
  }catch{
   if(view===key){online=null;paint()}
  }finally{
   if(view===key)timer=setTimeout(()=>ping(key),delay);
  }
 }
 function leave(){
  if(!view)return;
  const key=view;
  view='';clearTimeout(timer);online=null;badge.hidden=true;
  label.textContent=score.textContent='';
  try{navigator.sendBeacon('/api/launch-presence?left=1&view='+key)}catch{}
 }
 function sync(){
  if(!seconds||document.hidden)return leave();
  if(!view&&crypto.randomUUID){view=crypto.randomUUID();ping(view)}
  paint();
 }
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',leave);
 window.addEventListener('pageshow',sync);
 return (remaining,auth)=>{
  seconds=remaining>0&&eligible(auth)?remaining:0;
  sync();
 };
}

export function invitationPanel(params){
 const hub=el('inviteHub'),sheet=el('inviteSheet'),code=el('inviteCode'),entry=el('inviteEntry');
 const form=el('inviteForm'),notice=el('inviteStatus'),toast=el('inviteReward');
 const initial=params.get('invites'),ref=params.get('ref');
 const discord=el('discordHub'),panel=el('discordSheet'),verify=el('discordForm'),status=el('discordStatus');
 const membership=params.get('discord_membership');
 const responses={
  'not-member':'Join the GD Kingdom server first, then come back and verify.',
  pending:'Finish the server rules in Discord, then verify again.',
  mismatch:'Choose the same Discord account you signed in with.',
  cancelled:'Verification cancelled. You can try again.',
  unavailable:'Discord couldn’t confirm your membership. Try again in a moment.',
  failed:'Verification expired. Please try again.'
 };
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
 function showDiscord(){
  if(!active)return;
  if(!panel.open)panel.showModal();
  refresh();
 }
 discord.onclick=showDiscord;
 function paintDiscord(verified,loading=false){
  // The OAuth return URL is only a hint. Only the signed-in player's
  // server receipt can switch this button to the saved state.
  panel.classList.toggle('verified',verified);
  discord.classList.toggle('verified',verified);
  el('discordShort').textContent=verified?'15 keys saved':'+15 Demon Keys';
  el('serverAction').textContent=verified?'Open server':'Join server';
  verify.hidden=verified||loading;
  el('verifyDiscord').textContent=signedIn?'Verify membership':'Sign in & verify';
  const message=loading?'Checking your reward…':
   verified?'Verified! Your 15 Demon Keys are saved. Enter the game after launch to collect them.':
   signedIn&&Object.hasOwn(responses,membership)?responses[membership]:
   'Join the official GD Kingdom server, then return here to verify.';
  if(status.textContent!==message)status.textContent=message;
 }
 verify.onsubmit=event=>{
  const target=new URL('/api/auth/discord/membership',location.origin);
  target.searchParams.set('countdown','1');
  target.searchParams.set('return_to','/#menu');
  const referral=normalize(entry.value);
  if(!signedIn&&referral){
   if(!/^[a-f0-9]{20}$/.test(referral)){
    event.preventDefault();panel.close();open();entry.focus();
    notice.textContent='Check your friend’s code or clear it before signing in.';return;
   }
   target.searchParams.set('ref',referral);
  }
  verify.action=target.href;
 };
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
   if(data.referred)notice.textContent='Invite accepted! You get +5 Demon Keys and your friend gets +25 at launch.';
   else if(initial==='unused'||ref)notice.textContent='Only a new player’s first Discord sign-in can count.';
   else notice.textContent='';
  }
  previous=data;
  paintDiscord(data.discordVerified===true);
  el('inviteInfo').hidden=false;
  el('inviteShort').textContent=invited===maximum?'250 / 250 keys':invited+' / '+maximum+' friends';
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
    if(!previous)status.textContent='Couldn’t load your reward. Retrying…';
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
  active=countdown&&eligible(auth);
  hub.hidden=discord.hidden=!active;signedIn=auth.signedIn;
  if(!active){
   clearTimeout(timer);fetching?.abort();toast.hidden=true;
   if(sheet.open)sheet.close();
   if(panel.open)panel.close();
   return;
  }
  form.hidden=signedIn;
  if(changed){
   paintDiscord(false,signedIn);
   previous=null;el('inviteInfo').hidden=true;
   el('inviteShort').textContent=signedIn?'My invites':'+25 keys each';
   notice.textContent=signedIn?'Loading invites…':initial==='invalid'?'That code is invalid or full. Check it with your friend.':'';
   refresh();
  }
  if(!opened&&(membership||initial||ref)){
   opened=true;
   if(membership)showDiscord();else open();
   if(initial||membership){
    params.delete('discord_membership');
    const url=new URL(location.href);
    url.searchParams.delete('invites');url.searchParams.delete('discord_membership');
    history.replaceState(history.state,'',url);
   }
  }
 };
}
