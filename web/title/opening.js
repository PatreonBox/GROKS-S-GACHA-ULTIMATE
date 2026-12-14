// Account saves are server-owned. Only these optional local run checkpoints
// and admin test fixtures belong to the outgoing playtest.
export function clearOldRuns(access){
 if(access.launchReset!=='complete')return;
 const stamp='gdk.opening.'+access.releaseAt;
 try{
  if(!sessionStorage.getItem(stamp)){
   for(const k of Object.keys(sessionStorage)){
    if(k.startsWith('gdlb.test.v1.')||k.startsWith('guess.marks.'))sessionStorage.removeItem(k);
   }
   sessionStorage.setItem(stamp,'done');
  }
  if(!localStorage.getItem(stamp)){
   for(const k of Object.keys(localStorage)){
    if(k.startsWith('gdk-lane:')||k==='gdk-lane-deck-v1'||k==='gdk-lane-stage'||k.startsWith('gdlb.guide.seen.'))localStorage.removeItem(k);
   }
   localStorage.setItem(stamp,'done');
  }
 }catch{}
}
