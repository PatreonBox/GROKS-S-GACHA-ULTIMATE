function reloadGame(){
 window.dispatchEvent(new Event('gdlb-maintenance-reload'));
 location.reload();
}

export function monitorGameAccess(){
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
   const {locked,generation:next,owner,signedIn}=await response.json();
   if(!owner&&(generation!==undefined&&generation!==next||locking&&!locked)){
    reloading=true;
    reloadGame();
    return;
   }
   generation=next;
   locking=locked;
   signIn.hidden=signedIn;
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
