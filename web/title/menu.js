import {invitationPanel,waitingCounter} from './invites.js';
import {setupMusic} from './player.js';
import {festival,premiere} from './festival.js';
import {clearOldRuns} from './opening.js';

const el=id=>document.getElementById(id);
const url=new URL(location.href),params=url.searchParams;
params.delete('enter');
const preview=params.has('preview'),music=setupMusic(preview),draw=festival(music);

const invites=invitationPanel(params),presence=waitingCounter();
const welcome=el('earlyWelcome');
let greeted=false;
function greet(access){
 if(greeted)return;
 greeted=true;
 const stamp=String(access.releaseAt);
 if(preview){
  if(params.get('welcome')!=='1')return;
 }else{
  try{if(localStorage.getItem('gdk.earlyWelcome')===stamp)return}catch{}
 }
 // Load the right track while the menu is covered. Keep playback inside
 // the user's click (including native keyboard activation of the button).
 music.suspend(true);
 welcome.oncancel=event=>event.preventDefault();
 welcome.onclick=()=>{
  if(!welcome.open)return;
  welcome.close();
  music.suspend(false);
  if(preview)return;
  try{localStorage.setItem('gdk.earlyWelcome',stamp)}catch{}
  invites(true,access);
 };
 welcome.showModal();
}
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
 next.searchParams.set('return_to','/'+(location.hash||'#menu'));
 if(slot)next.searchParams.set('slot',slot);
 if(slot!==undefined&&!el('inviteHub').hidden)next.searchParams.set('countdown','1');
 if(slot!==undefined)next.searchParams.set('switch','1');
 if(params.has('ref')&&slot===undefined)next.searchParams.set('ref',params.get('ref').replace(/[-\s]/g,''));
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
window.addEventListener('storage',event=>{if(!preview&&event.key==='gdk-active-slot')location.reload()});
let tick=0,nextCheck=0,requestId=0,waitingFor=0,played=false,clip='',lastSeconds;
function launch(src){
 played=true;
 clearTimeout(tick);
 draw('',0);music.stage('');
 delete document.body.dataset.stage;
 premiere(music,src,preview,()=>{
  document.body.removeAttribute('data-countdown');
  el('launch').hidden=true;
  if(!preview)music.start(null);
 });
}
function retireCountdown(access){
 presence(0);
 invites(false,access);
 if(welcome.open){welcome.close();music.suspend(false)}
}
function showCountdown(access){
 const {releaseAt,serverNow}=access;
 clearTimeout(tick);
 const waiting=Number.isFinite(releaseAt)&&Number.isFinite(serverNow)&&releaseAt>serverNow;
 if(!waiting){
  retireCountdown(access);
  let returning=false;
  if(!preview)try{
   returning=releaseAt&&sessionStorage.getItem('gdk.justOpened')===String(releaseAt);
   sessionStorage.removeItem('gdk.justOpened');
  }catch{}
  if(!played&&releaseAt&&serverNow>=releaseAt&&(waitingFor===releaseAt||returning)){
   launch(access.trailerReady?'/title/launch-trailer.mp4':'');
  }else if(!el('premiere').open){
   music.start(null);draw('',0);music.stage('');
   document.body.removeAttribute('data-countdown');delete document.body.dataset.stage;el('launch').hidden=true;
  }
  return false;
 }
 greet(access);
 waitingFor=releaseAt;
 document.body.setAttribute('data-countdown','');el('launch').hidden=false;
 music.start(releaseAt);
 const date=new Date(releaseAt);
 el('opens').dateTime=date.toISOString();
 el('opens').textContent=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Bangkok',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).format(date)+' UTC+7';
 // Anchor to an authoritative snapshot instead of subtracting timer ticks.
 const end=performance.now()+releaseAt-serverNow;
 function paint(){
  const remaining=end-performance.now(),s=Math.max(0,Math.ceil(remaining/1000));
  if(s)presence(welcome.open?0:s,access);
  const phase=s<=10?'final':s<=60?'minute':s<=3600?'hour':'ice';
  document.body.dataset.stage=phase;
  if(s<=60&&el('victory').preload==='none')el('victory').preload='auto';
  el('launch').querySelector('h2').textContent=({ice:'Kingdom opens in',hour:'The final hour',minute:'The final minute',final:s?'Get ready!':'Opening…'})[phase];
  el('fuse').hidden=s>60;el('fuse').value=s;
  [Math.floor(s/3600),Math.floor(s/60)%60,s%60].forEach((n,i)=>{
   el(['hours','minutes','seconds'][i]).textContent=String(n).padStart(2,'0');
  });
  music.stage(phase,s!==lastSeconds&&s>0);lastSeconds=s;draw(phase,s);
  if(s)tick=setTimeout(paint,Math.max(25,remaining-(s-1)*1000+2));
  else if(preview)launch(clip);
  else{
   // Retire countdown controls immediately even if the opening check is slow.
   retireCountdown(access);
   start();
  }
 }
 paint();
 return true;
}
function rehearse(){
 document.body.setAttribute('data-preview','');
 el('rehearsal').hidden=false;el('notice').hidden=true;
 const jump=seconds=>{
  played=false;lastSeconds=undefined;
  const releaseAt=Date.parse('2026-12-14T22:00:00+07:00');
  if(!seconds){music.start(releaseAt);launch(clip);return}
  showCountdown({releaseAt,serverNow:releaseAt-seconds*1000});
 };
 for(const b of document.querySelectorAll('[data-jump]'))b.onclick=()=>jump(Number(b.dataset.jump));
 el('choose').onclick=()=>el('movie').click();
 el('movie').onchange=()=>{
  const file=el('movie').files[0];if(!file)return;
  if(clip)URL.revokeObjectURL(clip);
  clip=URL.createObjectURL(file);
  el('choose').textContent='Trailer ready';el('choose').title=file.name;
 };
 const seconds=Number(params.get('preview')||65);
 jump(Number.isInteger(seconds)&&seconds>=0&&seconds<=86400?seconds:65);
}
document.addEventListener('visibilitychange',()=>{
 if(!preview&&!document.hidden&&!el('launch').hidden&&!el('premiere').open)start();
});
async function start(){
 const id=++requestId;
 clearTimeout(nextCheck);
 const notice=el('notice');
 try{
  const response=await fetch('/api/access',{cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error();
  const access=await response.json();
  const {signedIn,restricted,locked}=access;
  if(id!==requestId)return;
  delete document.body.dataset.checking;
  clearOldRuns(access);
  const countdown=showCountdown(access);
  if(countdown&&!welcome.open)invites(true,access);
  el('rehearse').hidden=!access.owner;
  el('tester').hidden=!countdown||signedIn;
  el('tester').href=loginURL();
  el('maintenanceGate').hidden=!locked;
  el('retry').hidden=true;
  if(locked||countdown)nextCheck=setTimeout(start,locked?10000:60000);
  const reason=params.get('discord');
  let message=Object.hasOwn(notices,reason)?notices[reason]:'';
  if(params.has('account_deleted'))message='Account deleted. You can start again in 3 days.';
  if(signedIn&&restricted&&!countdown)message=notices.restricted;
  notice.textContent=message;
  notice.hidden=!message;
  el('login').hidden=el('help').hidden=el('continue').hidden=true;
  document.querySelector('.actions form').hidden=!signedIn;
  if(signedIn){
   if(!restricted&&!locked){
    const destination=new URL(url);destination.searchParams.delete('invites');destination.searchParams.delete('ref');destination.searchParams.set('enter','1');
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
  delete document.body.dataset.checking;
 }
}
if(preview){delete document.body.dataset.checking;rehearse()}
else start();
