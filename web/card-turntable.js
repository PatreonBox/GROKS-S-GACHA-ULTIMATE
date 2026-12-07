// Leave the front readable on opening. Hand control takes over at the current angle.
export function startCardTurntable(surface,pose){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches)return ()=>{};
 let frame=0,last,elapsed=0;
 surface.dataset.turntable='';
 function stop(){
  cancelAnimationFrame(frame);delete surface.dataset.turntable;
 }
 function tick(time){
  if(!surface.isConnected||reduced.matches){stop();return}
  if(last!==undefined&&!document.hidden)elapsed+=Math.min(64,time-last);
  last=time;
  if(elapsed>1000)pose(((elapsed-1000)*.0225)%360);
  frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
 return stop;
}
