const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const restingPull={grip:.5,sweep:0,rise:0,force:0};

// Each edge keeps its cut when you let go and grab the seal again.
export function bindPackTear(button,{reduced,onStart,onOpen,onProgress,onCut,onPause}){
 const events=new AbortController(),options={signal:events.signal};
 let pointer=null,frame=0,left=0,right=0,paintedLeft=0,paintedRight=0,grip=0;
 let drag,pull=restingPull;
 let dragged=false,opening=false,fromRight=false;

 function paint(){
  frame=0;paintedLeft=left;paintedRight=right;
  onProgress?.(left,right,fromRight,reduced()?restingPull:pull);
 }

 function finish(manual=false){
  if(opening)return;
  opening=true;
  cancelAnimationFrame(frame);
  button.setAttribute('aria-disabled','true');
  onStart();
  const from=fromRight?paintedRight:paintedLeft,target=1-(fromRight?left:right);
  const remaining=target-from,start=performance.now();
  if(!manual&&remaining>0)onCut?.(1,.5,true);
  // Even a fast yank gives the last stretch of foil time to curl before it takes flight.
  const duration=reduced()||!remaining?0:manual?98+remaining*96-pull.force*30:Math.max(150,remaining*820);
  function advance(time){
   if(events.signal.aborted)return;
   const t=duration?Math.min(1,Math.max(0,(time-start)/duration)):1;
   const next=t===1?target:from+remaining*t*t*(3-2*t);
   if(fromRight)right=next;else left=next;
   paint();
   if(t<1){frame=requestAnimationFrame(advance);return}
   button.classList.add('torn-open');
   onOpen(reduced()?restingPull:pull,fromRight?1-right:left);
  }
  advance(start);
 }

 function clearPointer(event){
  if(pointer!==event.pointerId)return false;
  pointer=null;
  if(button.hasPointerCapture(event.pointerId))button.releasePointerCapture(event.pointerId);
  if(!opening&&dragged){pull=restingPull;if(!frame)frame=requestAnimationFrame(paint);}
  onPause?.();
  return true;
 }
 button.addEventListener('pointerdown',event=>{
  if(opening||pointer!==null||event.button!==0||!event.isPrimary)return;
  pointer=event.pointerId;
  const bounds=button.getBoundingClientRect(),width=Math.max(1,bounds.width);
  drag={x:event.clientX,y:event.clientY??0,width,grip:clamp((event.clientX-(bounds.left??0))/width,0,1),
   at:event.timeStamp,dx:0,dy:0,speed:0};
  dragged=false;
  button.setPointerCapture(pointer);
 },options);
 function extend(event){
  if(opening||pointer!==event.pointerId)return;
  const dx=event.clientX-drag.x,dy=(event.clientY??drag.y)-drag.y;
  const travel=Math.hypot(dx,dy*.72);
  if(!dragged){
   if(travel<6)return;
   dragged=true;
   fromRight=drag.grip>=.70||(drag.grip>.30&&dx<0);
   grip=fromRight?right:left;
  }
  if(dx!==drag.dx||dy!==drag.dy){
   const elapsed=Math.max(12,event.timeStamp-drag.at);
   const speed=Math.hypot(dx-drag.dx,dy-drag.dy)*130/(drag.width*elapsed);
   drag.speed=Math.max(drag.speed*.62,Math.min(1,speed));
   drag.at=event.timeStamp;drag.dx=dx;drag.dy=dy;
   pull={grip:drag.grip,sweep:clamp(dx/drag.width,-1,1),rise:clamp(-dy/drag.width,-1,1),
    force:clamp(travel/drag.width*.36+drag.speed*.68,0,1)};
  }
  const limit=1-(fromRight?left:right);
  const next=Math.min(limit,grip+travel/(drag.width*.72));
  if(next>(fromRight?right:left)){
   if(fromRight)right=next;else left=next;
   onCut?.(next===limit?1:left+right,fromRight?1-right:left);
   if(next===limit){finish(true);return}
  }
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
