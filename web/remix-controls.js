const jumpCodes = new Set(['Space','ArrowUp','KeyW']);
const jumpNames = new Map([[' ','Space'],['Spacebar','Space'],['ArrowUp','ArrowUp'],['w','KeyW'],['W','KeyW']]);
const keyOf = event => jumpCodes.has(event.code) ? event.code : jumpNames.get(event.key);

export function bindRunnerControls({surface,pad,dialog,isRunning,onPress,onHeld,onPause}){
 const keys=new Set(),pointers=new Map(),mousePointers=new Set(),listeners=new AbortController();
 const {signal}=listeners;
 const eventTime=event=>{
  const stamp=event.timeStamp>1e12?event.timeStamp-performance.timeOrigin:event.timeStamp;
  return stamp>0?Math.min(stamp,performance.now()):performance.now();
 };
 const hasInput=()=>keys.size>0||pointers.size>0;

 function release(event){
  mousePointers.delete(event.pointerId);
  if(pointers.delete(event.pointerId)&&!hasInput())onHeld(false,eventTime(event));
 }
 function press(event){
  if(!isRunning()||event.button!==0||pointers.has(event.pointerId)||event.pointerType==='mouse'&&mousePointers.size)return;
  event.preventDefault();
  const stamp=eventTime(event);
  const target=event.currentTarget;
  pointers.set(event.pointerId,target);
  if(event.pointerType==='mouse')mousePointers.add(event.pointerId);
  try{target.setPointerCapture?.(event.pointerId)}catch{/* Window release still handles an uncaptured pointer. */}
  onPress(stamp);
  if(surface.ownerDocument?.activeElement!==surface)surface.focus({preventScroll:true});
 }
 function reset(){
  const captured=[...pointers];
  keys.clear();
  pointers.clear();mousePointers.clear();
  for(const [id,target] of captured){
   if(typeof id==='number'&&target.hasPointerCapture?.(id))target.releasePointerCapture(id);
  }
 }

 for(const target of [surface,pad].filter(Boolean)){
  target.addEventListener('pointerdown',press,{signal});
  target.addEventListener('pointermove',event=>{
   // With another mouse button down, a new primary press is pointermove
   // (button=0); ordinary cursor motion has button=-1.
   if(event.pointerType==='mouse'&&event.button===0&&(event.buttons&1))press(event);
  },{signal});
  if(!('PointerEvent' in window))target.addEventListener('mousedown',event=>{
   if(event.button!==0||mousePointers.size||!isRunning())return;
   // Some mouse implementations report a chorded press here.
   event.preventDefault();const stamp=eventTime(event);
   mousePointers.add('mouse');pointers.set('mouse',target);onPress(stamp);
   if(surface.ownerDocument?.activeElement!==surface)surface.focus({preventScroll:true});
  },{signal});
  target.addEventListener('lostpointercapture',release,{signal});
 }
 window.addEventListener('pointerup',release,{capture:true,signal});
 window.addEventListener('pointercancel',release,{capture:true,signal});
 // When mouse buttons overlap, pointerup fires only on the last button. The
 // primary mouseup is an additional release path if compatibility events fire.
 window.addEventListener('mouseup',event=>{
  if(event.button===0)for(const pointerId of mousePointers)release({pointerId,timeStamp:event.timeStamp});
 },{capture:true,signal});
 window.addEventListener('pointerout',event=>{
  if(!event.relatedTarget&&event.pointerType==='mouse'&&!(event.buttons&1))release(event);
 },{capture:true,signal});
 window.addEventListener('pointermove',event=>{
  if(!(event.buttons&1)&&(event.pointerType==='mouse'||event.pointerType==='pen')){
   release(event);
   if(event.pointerType==='mouse'&&mousePointers.has('mouse'))release({pointerId:'mouse',timeStamp:event.timeStamp});
  }
 },{capture:true,passive:true,signal});
 dialog.addEventListener('keydown',event=>{
  if(!isRunning()||event.isComposing||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.code==='KeyP'&&onPause){event.preventDefault();onPause();return;}
  const key=keyOf(event);
  if(!key||event.target.closest?.('input,select,textarea,[contenteditable]'))return;
  // A focused HUD button can still be activated with Enter during a run.
  event.preventDefault();
  if(event.repeat||keys.has(key))return;
  keys.add(key);
  onPress(eventTime(event));
 },{signal});
 window.addEventListener('keyup',event=>{
  if(keys.delete(keyOf(event))&&!hasInput())onHeld(false,eventTime(event));
 },{capture:true,signal});
 if(onPause)window.addEventListener('blur',onPause,{signal});
 return {reset,dispose(){reset();listeners.abort();}};
}
