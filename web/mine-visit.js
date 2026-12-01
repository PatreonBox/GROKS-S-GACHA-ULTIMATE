// A document keeps its shared lock even when its tab is hidden or suspended.
// Serialize arrivals so two new tabs cannot both announce the same return.
export function watchMineVisit(checkpoint){
 const openLock='gdlb-mine-open',stamp='gdlb-mine-exit';
 const tabKey='gdlb-mine-tab-'+crypto.randomUUID();
 const dialog=document.getElementById('mineReconnect'),status=dialog.querySelector('[data-mine-connection]'),retry=dialog.querySelector('[data-mine-retry]');
 dialog.addEventListener('cancel',event=>event.preventDefault());
 let release,active=true,generation=0,heartbeat,channel;
 function exitedAt(){
  try{return Number(localStorage.getItem(stamp))||null;}catch{return null;}
 }
 function recordOpen(){try{localStorage.setItem(tabKey,String(Date.now()));}catch{}}
 function fallbackOccupied(){
  try{
   return Object.keys(localStorage).some(key=>key.startsWith('gdlb-mine-tab-')&&key!==tabKey&&Date.now()-Number(localStorage.getItem(key))<120000);
  }catch{return false;}
 }
 async function enter(reload){
  const current=++generation;
  active=true;
  const requestId=crypto.randomUUID();
  function waiting(failed){
   if(!active||current!==generation||document.body.dataset.account==='locked')return;
   status.textContent=failed?'Couldn’t reach your save. Reconnecting automatically…':'Checking your saved production…';
   retry.hidden=!failed;
   if(!dialog.open)dialog.showModal();
  }
  const loading=setTimeout(()=>waiting(false),900);
  async function begin(other){
   if(!active||generation!==current)return;
   const last=exitedAt(),duration=last===null?null:Math.max(0,Date.now()-last);
   // A reload is still the same visit. A restored page after navigating away is a return.
   for(let attempt=0;active&&generation===current;attempt++){
    try{await checkpoint(!reload&&!other,duration,requestId);break;}
    catch{
     if(document.body.dataset.account==='locked')break;
     clearTimeout(loading);waiting(true);
     // Keep the original visit classification and duration across reconnection.
     await new Promise(resolve=>{
      const resume=()=>{retry.onclick=null;retry.hidden=true;clearTimeout(timer);window.removeEventListener('online',resume);window.removeEventListener('pagehide',resume);resolve();};
      const timer=setTimeout(resume,Math.min(15000,1000*2**Math.min(4,attempt)));
      retry.onclick=resume;window.addEventListener('online',resume,{once:true});window.addEventListener('pagehide',resume,{once:true});
     });
    }
   }
   if(active&&generation===current&&last===exitedAt()){
    try{localStorage.removeItem(stamp);}catch{}
   }
  }
  try{
  if(navigator.locks?.query){
   await navigator.locks.request('gdlb-mine-arrival',async()=>{
    if(!active||generation!==current)return;
    const {held}=await navigator.locks.query();
    let acquired;
    const ready=new Promise(resolve=>{acquired=resolve;});
    const lifetime=navigator.locks.request(openLock,{mode:'shared'},()=>{
     acquired();
     if(active&&generation===current)return new Promise(resolve=>{release=resolve;});
    });
    await Promise.race([ready,lifetime]);
    await begin(held.some(lock=>lock.name===openLock));
   });
  }else{
   let other=fallbackOccupied();
   if(typeof BroadcastChannel==='function'){
    channel=new BroadcastChannel('gdlb-mine-presence');
    channel.onmessage=event=>{
     if(event.data==='who')channel.postMessage('here');
     if(event.data==='here')other=true;
    };
    channel.postMessage('who');
    await new Promise(resolve=>setTimeout(resolve,160));
   }
   if(!active||generation!==current)return;
   recordOpen();heartbeat=setInterval(recordOpen,30000);
   await begin(other);
  }
  }finally{clearTimeout(loading);if(generation===current&&dialog.open)dialog.close();}
 }
 window.addEventListener('pagehide',()=>{
  active=false;generation++;if(dialog.open)dialog.close();
  clearInterval(heartbeat);release?.();release=null;channel?.close();channel=null;
  try{localStorage.removeItem(tabKey);localStorage.setItem(stamp,String(Date.now()));}catch{}
 });
 window.addEventListener('pageshow',event=>{if(event.persisted)enter(false);});
 return enter(performance.getEntriesByType('navigation')[0]?.type==='reload');
}
