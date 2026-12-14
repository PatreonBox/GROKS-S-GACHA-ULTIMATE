import {archiveLaunchMix} from './soundtracks.js';
import {clearOldRuns} from './title/opening.js';
function reloadGame(){
 window.dispatchEvent(new Event('gdlb-maintenance-reload'));
 location.reload();
}

export function monitorGameAccess({wasBanned,onBan}){
 const dialog=document.getElementById('maintenanceGate');
 const signIn=dialog.querySelector('a');
 const warning=document.createElement('aside');
 warning.className='update-warning';warning.setAttribute('role','status');warning.hidden=true;
 document.body.append(warning);
 function showNotice(message){
  warning.hidden=!message;warning.textContent=message||'';
  const parent=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
  if(parent!==warning.parentNode)parent.append(warning);
 }
 function restart(){
  reloading=true;
  const screen=document.createElement('dialog');
  screen.className='update-screen gd-list-board';
  screen.innerHTML='<h2>GD Kingdom is updating</h2><p>The new version is ready. Restarting…</p><progress></progress>';
  document.body.append(screen);screen.oncancel=e=>e.preventDefault();screen.showModal();
  setTimeout(reloadGame,1800);
 }
 let countdown,release,generation,locking=false,checking=false,reloading=false,timer;
 async function check(){
  if(checking||reloading)return;
  clearTimeout(timer);
  checking=true;
  let supported=true,untilOpening=Infinity;
  try{
   const response=await fetch('/api/access',{cache:'no-store',signal:AbortSignal.timeout(5000)});
   supported=response.status!==404;
   if(!response.ok)return;
   const access=await response.json();
   if(access.releaseAt&&access.serverNow<access.releaseAt){
    countdown=access.releaseAt;
    untilOpening=access.releaseAt-access.serverNow+30;
   }
   if(access.releaseAt&&access.serverNow>=access.releaseAt){
    clearOldRuns(access);
    archiveLaunchMix();
    if(countdown===access.releaseAt){
     reloading=true;
     try{sessionStorage.setItem('gdk.justOpened',String(countdown))}catch{}
     location.replace('/');
     return;
    }
   }
   const {locked,generation:next,owner,signedIn,restricted,banned}=access;
   const current=response.headers.get('X-GD-Build');
   if(generation!==undefined&&generation!==next||release&&current&&current!==release){
    restart();return;
   }
   release=current;
   showNotice(locked?'GD Kingdom is updating. Play will resume automatically.':access.notice);
   if(restricted||!owner&&(locking&&!locked||wasBanned()&&!banned)){
    reloading=true;
    reloadGame();
    return;
   }
   generation=next;
   locking=locked;
   signIn.hidden=signedIn;
   if(banned)onBan(access);
   if(locked&&!dialog.open)dialog.showModal();
   if(!locked&&dialog.open)dialog.close();
  }catch{}
  finally{
   checking=false;
   if(supported&&!reloading)timer=setTimeout(check,Math.min(untilOpening,document.hidden?15000:5000));
  }
 }
 dialog.addEventListener('cancel',event=>event.preventDefault());
 dialog.querySelector('button').addEventListener('click',reloadGame);
 window.addEventListener('pageshow',check);
 window.addEventListener('online',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
 return check;
}
