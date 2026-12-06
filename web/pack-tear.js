// A single cut runs across the crimp. Both a tap and a drag finish the same seal.
export function bindPackTear(button,{reduced,onStart,onOpen,onProgress}){
 const events=new AbortController(),options={signal:events.signal};
 let pointer=null,frame=0,amount=0,startX=0,distance=1,dragged=false,opening=false;
 function show(value){
  amount=value;
  button.style.setProperty('--tear',String(value));
  onProgress?.(value,button.classList.contains('rip-from-right'));
 }
 function animate(to,duration,done){
  cancelAnimationFrame(frame);
  const from=amount,start=performance.now();
  function advance(time){
   if(events.signal.aborted)return;
   const t=duration?Math.min(1,Math.max(0,(time-start)/duration)):1;
   const ease=t*t*(3-2*t);
   show(from+(to-from)*ease);
   if(t===1){frame=0;done?.()}else frame=requestAnimationFrame(advance);
  }
  advance(start);
 }
 function finish(){
  if(opening)return;
  opening=true;
  onStart();
  button.setAttribute('aria-disabled','true');
  animate(1,reduced()?0:Math.max(150,(1-amount)*820),()=>{
   button.classList.add('torn-open');
   onOpen();
  });
 }
 function clearPointer(event){
  if(pointer!==event.pointerId)return false;
  pointer=null;
  if(button.hasPointerCapture(event.pointerId))button.releasePointerCapture(event.pointerId);
  return true;
 }
 button.addEventListener('pointerdown',event=>{
  if(opening||pointer!==null||event.button!==0||!event.isPrimary)return;
  cancelAnimationFrame(frame);
  const bounds=button.getBoundingClientRect();
  pointer=event.pointerId;startX=event.clientX;distance=Math.max(1,bounds.width*.72);dragged=false;
  button.setPointerCapture(pointer);
 },options);
 button.addEventListener('pointermove',event=>{
  if(opening||pointer!==event.pointerId)return;
  const dx=event.clientX-startX;
  if(!dragged&&Math.abs(dx)<6)return;
  if(!dragged){dragged=true;button.classList.toggle('rip-from-right',dx<0)}
  const travel=button.classList.contains('rip-from-right')?-dx:dx;
  show(Math.max(0,Math.min(1,travel/distance)));
 },options);
 button.addEventListener('pointerup',event=>{
  if(!clearPointer(event)||opening||!dragged)return;
  if(amount>=.32)finish();else animate(0,reduced()?0:170);
 },options);
 function cancelDrag(event){
  if(!clearPointer(event)||opening)return;
  dragged=true;
  animate(0,reduced()?0:140);
 }
 button.addEventListener('pointercancel',cancelDrag,options);
 button.addEventListener('lostpointercapture',cancelDrag,options);
 button.addEventListener('click',event=>{
  if(!dragged||event.detail===0)finish();
 },options);
 return ()=>{events.abort();cancelAnimationFrame(frame)};
}
