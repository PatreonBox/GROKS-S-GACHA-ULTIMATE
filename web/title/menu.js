'use strict';
const el=id=>document.getElementById(id);
const song=el('song'),reel=el('reel'),mute=el('mute'),volume=el('volume'),video=el('video'),music=el('music');
const url=new URL(location.href),params=url.searchParams;
params.delete('enter');
let saved={};
try{saved=JSON.parse(localStorage.getItem('gdk-menu'))||{}}catch{}
volume.value=Number.isFinite(saved.volume)?saved.volume:30;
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
 if(music.checked&&!+volume.value)volume.value=30;
 save();
};
music.onchange=()=>{if(music.checked&&!+volume.value)volume.value=30;save()};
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
let tick=0,nextCheck=0,requestId=0;
function showCountdown(releaseAt,serverNow){
 clearTimeout(tick);
 const waiting=Number.isFinite(releaseAt)&&Number.isFinite(serverNow)&&releaseAt>serverNow;
 document.body.toggleAttribute('data-countdown',waiting);
 el('launch').hidden=!waiting;
 if(!waiting)return false;
 const date=new Date(releaseAt);
 el('opens').dateTime=date.toISOString();
 el('opens').textContent=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Bangkok',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).format(date)+' UTC+7';
 // Count from the server timestamp, independent of the device clock.
 const end=performance.now()+releaseAt-serverNow;
 function paint(){
  const remaining=end-performance.now(),s=Math.max(0,Math.ceil(remaining/1000));
  [Math.floor(s/3600),Math.floor(s/60)%60,s%60].forEach((n,i)=>{
   el(['hours','minutes','seconds'][i]).textContent=String(n).padStart(2,'0');
  });
  if(s)tick=setTimeout(paint,Math.max(40,remaining-(s-1)*1000+5));
  else tick=setTimeout(start,180);
 }
 paint();
 return true;
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!el('launch').hidden)start();
});
async function start(){
 const id=++requestId;
 clearTimeout(nextCheck);
 const notice=el('notice');
 try{
  const response=await fetch('/api/access',{cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error();
  const {signedIn,restricted,locked,releaseAt,serverNow}=await response.json();
  if(id!==requestId)return;
  const countdown=showCountdown(releaseAt,serverNow);
  el('tester').hidden=!countdown||signedIn;
  el('tester').href=loginURL();
  el('maintenanceGate').hidden=!locked;
  el('retry').hidden=true;
  if(locked||countdown)nextCheck=setTimeout(start,locked?10000:60000);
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
   el('login').hidden=el('help').hidden=countdown;
  }
  const slots=await fetch('/api/auth/discord/accounts',{cache:'no-store',signal:AbortSignal.timeout(8000)}).catch(()=>null);
  if(slots?.ok&&id===requestId)showAccounts(await slots.json(),signedIn);
 }catch{
  if(id!==requestId)return;
  nextCheck=setTimeout(start,10000);
  notice.textContent='Couldn’t check your account. Check your connection.';
  notice.hidden=el('retry').hidden=false;
 }
}
start();
