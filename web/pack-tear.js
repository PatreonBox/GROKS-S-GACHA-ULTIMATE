// The first drag chooses a side. Each subsequent grip starts at the existing cut.
export function bindPackTear(button,{reduced,onStart,onOpen,onProgress}){
 const events=new AbortController(),options={signal:events.signal};
 let pointer=null,frame=0,amount=0,gripAmount=0,startX=0,distance=1;
 let dragged=false,opening=false,fromRight=false;

 function paint(){frame=0;onProgress?.(amount,fromRight)}

 function finish(){
  if(opening)return;
  opening=true;
  cancelAnimationFrame(frame);
  button.setAttribute('aria-disabled','true');
  onStart();
  const from=amount,start=performance.now();
  const duration=reduced()||from===1?0:Math.max(150,(1-from)*820);
  function advance(time){
   if(events.signal.aborted)return;
   const t=duration?Math.min(1,Math.max(0,(time-start)/duration)):1;
   amount=from+(1-from)*t*t*(3-2*t);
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
  return true;
 }
 button.addEventListener('pointerdown',event=>{
  if(opening||pointer!==null||event.button!==0||!event.isPrimary)return;
  pointer=event.pointerId;
  startX=event.clientX;
  gripAmount=amount;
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
   if(gripAmount===0){
    fromRight=dx<0;
    button.classList.toggle('rip-from-right',fromRight);
   }
  }
  const travel=fromRight?-dx:dx;
  const next=Math.min(1,gripAmount+travel/distance);
  if(next<=amount)return;
  amount=next;
  if(amount===1){finish();return}
  if(!frame)frame=requestAnimationFrame(paint);
 }
 button.addEventListener('pointermove',extend,options);
 button.addEventListener('pointerup',event=>{
  extend(event);
  if(clearPointer(event)&&dragged&&amount>=.32)finish();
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
