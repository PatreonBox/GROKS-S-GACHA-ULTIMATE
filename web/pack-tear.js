// Each edge keeps its cut when you let go and grab the seal again.
export function bindPackTear(button,{reduced,onStart,onOpen,onProgress,onCut,onPause}){
 const events=new AbortController(),options={signal:events.signal};
 let pointer=null,frame=0,left=0,right=0,grip=0,startX=0,distance=1;
 let dragged=false,opening=false,fromRight=false;

 function paint(){frame=0;onProgress?.(left,right,fromRight)}

 function finish(){
  if(opening)return;
  opening=true;
  cancelAnimationFrame(frame);
  button.setAttribute('aria-disabled','true');
  onStart();
  const from=fromRight?right:left,target=1-(fromRight?left:right);
  const remaining=target-from,start=performance.now();
  if(remaining>0)onCut?.(1,.5,true);
  const duration=reduced()||!remaining?0:Math.max(150,remaining*820);
  function advance(time){
   if(events.signal.aborted)return;
   const t=duration?Math.min(1,Math.max(0,(time-start)/duration)):1;
   const next=t===1?target:from+remaining*t*t*(3-2*t);
   if(fromRight)right=next;else left=next;
   paint();
   if(t<1){frame=requestAnimationFrame(advance);return}
   button.classList.add('torn-open');
   onOpen();
  }
  advance(start);
 }

 function clearPointer(event){
  if(pointer!==event.pointerId)return false;
  pointer=null;
  if(button.hasPointerCapture(event.pointerId))button.releasePointerCapture(event.pointerId);
  onPause?.();
  return true;
 }
 button.addEventListener('pointerdown',event=>{
  if(opening||pointer!==null||event.button!==0||!event.isPrimary)return;
  pointer=event.pointerId;
  startX=event.clientX;
  distance=Math.max(1,button.getBoundingClientRect().width*.72);
  dragged=false;
  button.setPointerCapture(pointer);
 },options);
 function extend(event){
  if(opening||pointer!==event.pointerId)return;
  const dx=event.clientX-startX;
  if(!dragged){
   if(Math.abs(dx)<6)return;
   dragged=true;
   fromRight=dx<0;
   grip=fromRight?right:left;
  }
  const travel=fromRight?-dx:dx;
  const limit=1-(fromRight?left:right);
  const next=Math.min(limit,grip+travel/distance);
  if(next<=(fromRight?right:left))return;
  if(fromRight)right=next;else left=next;
  onCut?.(next===limit?1:left+right,fromRight?1-right:left);
  if(next===limit){finish();return}
  if(!frame)frame=requestAnimationFrame(paint);
 }
 button.addEventListener('pointermove',extend,options);
 button.addEventListener('pointerup',event=>{
  extend(event);
  clearPointer(event);
 },options);
 function cancelDrag(event){
  if(clearPointer(event))dragged=true;
 }
 button.addEventListener('pointercancel',cancelDrag,options);
 button.addEventListener('lostpointercapture',cancelDrag,options);
 button.addEventListener('click',event=>{
  if(!dragged||event.detail===0)finish();
 },options);
 return ()=>{events.abort();cancelAnimationFrame(frame)};
}
