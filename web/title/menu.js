'use strict';
const el=id=>document.getElementById(id);
const song=el('song'),reel=el('reel'),mute=el('mute'),volume=el('volume'),video=el('video'),music=el('music');
const url=new URL(location.href),params=url.searchParams;
params.delete('enter');
let saved={};
try{saved=JSON.parse(localStorage.getItem('gdk-menu'))||{}}catch{}
volume.value=Number.isFinite(saved.volume)?saved.volume:40;
music.checked=saved.music!==false;
video.checked=saved.video??!matchMedia('(prefers-reduced-motion: reduce)').matches;
const enabled=()=>music.checked&&+volume.value>0;
function syncMedia(){
 const on=enabled();
 song.volume=volume.value/100;
 el('level').textContent=volume.value+'%';
 mute.firstElementChild.src='/assets/ui/music-'+(on?'on':'off')+'.webp';
 mute.title=on?'Mute music':'Play music';
 mute.setAttribute('aria-label',mute.title);
 mute.setAttribute('aria-pressed',String(on));
 if(!on||document.hidden){
  song.pause();el('unlock').hidden=true;
 }else if(song.paused){
  song.play().catch(error=>{
   if(error.name==='NotAllowedError'&&enabled()&&song.paused)el('unlock').hidden=false;
  });
 }
 if(!video.checked||document.hidden)reel.pause();
 else if(reel.paused)reel.play().catch(()=>{});
}
const save=()=>{
 try{localStorage.setItem('gdk-menu',JSON.stringify({music:music.checked,volume:+volume.value,video:video.checked}))}catch{}
 syncMedia();
};
mute.onclick=()=>{
 music.checked=!enabled();
 if(music.checked&&!+volume.value)volume.value=40;
 save();
};
music.onchange=()=>{if(music.checked&&!+volume.value)volume.value=40;save()};
video.onchange=save;
volume.oninput=()=>{music.checked=+volume.value>0;save()};
song.onplaying=()=>{el('unlock').hidden=true};
document.addEventListener('visibilitychange',syncMedia);
window.addEventListener('pagehide',()=>{song.pause();reel.pause()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
for(const event of ['pointerdown','pointerup','keydown','click'])document.addEventListener(event,e=>{
 if(!mute.contains(e.target)&&song.paused&&enabled())syncMedia();
},{passive:true});
syncMedia();

for(const button of document.querySelectorAll('[data-close],[data-book-close]'))button.onclick=()=>button.closest('dialog').close();
el('settings').onclick=()=>el('options').showModal();
el('help').onclick=()=>el('guide').showModal();
el('switch').onclick=()=>el('accountList').showModal();
el('retry').onclick=()=>location.reload();
el('credits').onclick=async event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey)return;
 event.preventDefault();
 const book=el('book'),scroll=book.querySelector('.book-scroll');
 book.showModal();scroll.scrollTop=0;
 if(scroll.querySelector('.game-credits-copy'))return;
 try{
  const response=await fetch('/credits',{signal:AbortSignal.timeout(10000)});
  const content=new DOMParser().parseFromString(await response.text(),'text/html').querySelector('.game-credits-copy');
  if(!response.ok||!content)throw Error();
  scroll.replaceChildren(content);
 }catch{
  const link=document.createElement('a');link.href='/credits';link.textContent='Open credits and terms';scroll.replaceChildren(link);
 }
};

const notices={
 too_new:'Your Discord account must be at least 21 days old.',
 cooldown:'You can create a new save 3 days after deleting your account.',
 cancelled:'Sign-in cancelled.',failed:'Sign-in expired. Please try again.',
 restricted:'This account needs an invitation. Try a different Discord account.',
 account_limit:'This browser has five accounts. Choose a saved account to sign in.',
 slot_expired:'That account slot has expired. Please sign in again.',
 mismatch:'Discord returned a different account. Choose the matching account on Discord.'
};
function loginURL(slot){
 const next=new URL('/signin-with-discord',location.origin);
 next.searchParams.set('return_to','/'+(location.hash||'#gacha'));
 if(slot)next.searchParams.set('slot',slot);
 if(slot!==undefined)next.searchParams.set('switch','1');
 if(params.has('ref'))next.searchParams.set('ref',params.get('ref'));
 return next.href;
}
function showAccounts({accounts,limit},signedIn){
 const list=el('accounts'),active=accounts.find(row=>row.active);
 list.replaceChildren();
 el('identity').hidden=!active;
 el('identity').textContent=active?'@'+active.username:'';
 el('switch').hidden=!signedIn&&!accounts.length;
 el('slots').textContent=accounts.length+' / '+limit+' accounts on this browser';
 for(const row of accounts){
  const item=document.createElement(row.active?'div':'a'),name=document.createElement('strong'),state=document.createElement('span');
  if(!row.active)item.href=loginURL(row.slot);
  name.textContent='@'+row.username;
  state.textContent=row.active?'Playing':'Sign in';
  item.append(name,state);list.append(item);
 }
 el('add').hidden=accounts.length>=limit;
 el('add').href=loginURL('');
 // A different verified login in another tab must not leave an old game open.
 try{localStorage.setItem('gdk-active-slot',active?.slot||(signedIn?'active':'signed-out'))}catch{}
}
window.addEventListener('storage',event=>{if(event.key==='gdk-active-slot')location.reload()});
async function start(){
 const notice=el('notice');
 try{
  const response=await fetch('/api/access',{cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error();
  const {signedIn,restricted,locked}=await response.json();
  el('maintenanceGate').hidden=!locked;
  el('retry').hidden=true;
  if(locked)setTimeout(start,10000);
  const reason=params.get('discord');
  let message=Object.hasOwn(notices,reason)?notices[reason]:'';
  if(params.has('account_deleted'))message='Account deleted. You can start again in 3 days.';
  if(signedIn&&restricted)message=notices.restricted;
  notice.textContent=message;
  notice.hidden=!message;
  el('login').hidden=el('help').hidden=el('continue').hidden=true;
  document.querySelector('.actions form').hidden=!signedIn;
  if(signedIn){
   if(!restricted&&!locked){
    const destination=new URL(url);destination.searchParams.set('enter','1');
    el('continue').href=destination.href;
    el('continue').onclick=event=>{event.preventDefault();location.replace(destination.href)};
    el('continue').hidden=false;
   }
  }else{
   el('login').href=loginURL();
   el('login').hidden=el('help').hidden=false;
  }
  const slots=await fetch('/api/auth/discord/accounts',{cache:'no-store',signal:AbortSignal.timeout(8000)}).catch(()=>null);
  if(slots?.ok)showAccounts(await slots.json(),signedIn);
 }catch{
  notice.textContent='Couldn’t check your account. Check your connection.';
  notice.hidden=el('retry').hidden=false;
 }
}
start();
