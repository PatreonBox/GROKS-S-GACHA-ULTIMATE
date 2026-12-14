'use strict';
const el=id=>document.getElementById(id);
const song=el('song'),reel=el('reel'),mute=el('mute'),volume=el('volume'),video=el('video'),music=el('music');
let saved={};
try{saved=JSON.parse(localStorage.getItem('gdk-menu'))||{}}catch{}
volume.value=Number.isFinite(saved.volume)?saved.volume:40;
music.checked=saved.music!==false;
video.checked=saved.video??!matchMedia('(prefers-reduced-motion: reduce)').matches;
function syncMedia(){
 const sound=music.checked&&+volume.value>0;
 song.volume=volume.value/100;
 el('level').textContent=volume.value+'%';
 const playing=sound&&!song.paused;
 mute.firstElementChild.src='/assets/ui/music-'+(playing?'on':'off')+'.webp';
 mute.title=playing?'Mute music':'Play music';
 mute.setAttribute('aria-label',mute.title);
 if(!sound||document.hidden)song.pause();
 else if(song.paused)song.play().catch(()=>{});
 if(!video.checked||document.hidden)reel.pause();
 else if(reel.paused)reel.play().catch(()=>{});
}
const save=()=>{
 try{localStorage.setItem('gdk-menu',JSON.stringify({music:music.checked,volume:+volume.value,video:video.checked}))}catch{}
 syncMedia();
};
mute.onclick=()=>{
 music.checked=song.paused||!music.checked;
 if(music.checked&&!+volume.value)volume.value=40;
 save();
};
music.onchange=()=>{if(music.checked&&!+volume.value)volume.value=40;save()};
video.onchange=save;
volume.oninput=()=>{music.checked=+volume.value>0;save()};
song.onplaying=syncMedia;
song.onpause=()=>{mute.firstElementChild.src='/assets/ui/music-off.webp';mute.setAttribute('aria-label',mute.title='Play music')};
document.addEventListener('visibilitychange',syncMedia);
window.addEventListener('pagehide',()=>{song.pause();reel.pause()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
for(const event of ['click','keydown'])document.addEventListener(event,e=>{
 if(!mute.contains(e.target)&&song.paused)syncMedia();
});
syncMedia();
el('settings').onclick=()=>el('options').showModal();
el('help').onclick=()=>el('guide').showModal();
el('retry').onclick=()=>location.reload();
const url=new URL(location.href),params=url.searchParams;
params.delete('enter');
const notices={
 too_new:'Your Discord account must be at least 21 days old.',
 cooldown:'You can create a new save 3 days after deleting your account.',
 cancelled:'Sign-in cancelled.',failed:'Sign-in expired. Please try again.',
 restricted:'This account needs an invitation. Try a different Discord account.'
};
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
   const next=new URL('/signin-with-discord',location.origin);
   next.searchParams.set('return_to','/'+(location.hash||'#gacha'));
   if(params.has('ref'))next.searchParams.set('ref',params.get('ref'));
   el('login').href=next.href;
   el('login').hidden=el('help').hidden=false;
  }
 }catch{
  notice.textContent='Couldn’t check your account. Check your connection.';
  notice.hidden=el('retry').hidden=false;
 }
}
start();
