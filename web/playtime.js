import {playtimeHeartbeatMs} from './playtime-rules.js';

const idleMs=60_000;

export function trackPlaytime({checkIn,leave,onUpdate}){
 let enabled=false,session,timer,lastInput=0;
 const foreground=()=>!document.hidden&&document.hasFocus()&&navigator.onLine&&
  !document.getElementById('maintenanceGate')?.open;
 function stop(){
  const previous=session;
  session=null;
  clearTimeout(timer);
  if(previous){
   const stillActive=performance.now()-lastInput<=idleMs&&!document.getElementById('maintenanceGate')?.open;
   leave({session:previous,state:stillActive?'leave':'idle'});
  }
 }
 async function beat(id){
  const current=()=>enabled&&session===id&&foreground()&&performance.now()-lastInput<=idleMs;
  if(!current()){if(session===id)stop();return;}
  try{
   const progress=await checkIn({session:id,state:'playing'},current);
   if(progress){
    if(progress.complete){enabled=false;session=null;clearTimeout(timer);}
    onUpdate(progress);
   }
  }catch{/* The next active check-in retries against the server clock. */}
  if(current())timer=setTimeout(()=>beat(id),playtimeHeartbeatMs);
  else if(session===id)stop();
 }
 function input(event){
  if(!enabled||!event.isTrusted||!foreground())return;
  const now=performance.now();
  if(session&&now-lastInput>idleMs)stop();
  lastInput=now;
  if(!session){session=crypto.randomUUID();beat(session);}
 }
 for(const kind of ['pointerdown','keydown','wheel'])document.addEventListener(kind,input,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 for(const kind of ['blur','pagehide','offline','gdlb-maintenance-reload'])window.addEventListener(kind,stop);
 return value=>{enabled=value;if(!enabled)stop();};
}
