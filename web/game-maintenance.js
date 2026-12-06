function reloadGame(){
 window.dispatchEvent(new Event('gdlb-maintenance-reload'));
 location.reload();
}

export function monitorGameAccess({wasBanned,onBan}){
 const dialog=document.getElementById('maintenanceGate');
 const signIn=dialog.querySelector('a');
 let generation,locking=false,checking=false,reloading=false,timer;
 async function check(){
  if(checking||reloading)return;
  clearTimeout(timer);
  checking=true;
  let supported=true;
  try{
   const response=await fetch('/api/access',{cache:'no-store',signal:AbortSignal.timeout(5000)});
   supported=response.status!==404;
   if(!response.ok)return;
   const access=await response.json();
   const {locked,generation:next,owner,signedIn,restricted,banned}=access;
   if(restricted||!owner&&(generation!==undefined&&generation!==next||locking&&!locked||wasBanned()&&!banned)){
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
   if(supported&&!reloading)timer=setTimeout(check,document.hidden?15000:5000);
  }
 }
 dialog.addEventListener('cancel',event=>event.preventDefault());
 dialog.querySelector('button').addEventListener('click',reloadGame);
 window.addEventListener('pageshow',check);
 window.addEventListener('online',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
 return check;
}
