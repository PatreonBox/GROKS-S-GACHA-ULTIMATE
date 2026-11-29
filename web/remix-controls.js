const jumpCodes = new Set(['Space','ArrowUp','KeyW']);
const jumpNames = new Map([[' ','Space'],['Spacebar','Space'],['ArrowUp','ArrowUp'],['w','KeyW'],['W','KeyW']]);
const keyOf = event => jumpCodes.has(event.code) ? event.code : jumpNames.get(event.key);

export function bindRunnerControls({surface,pad,dialog,isRunning,onPress,onHeld,onPause}){
 const keys=new Set(),pointers=new Map(),listeners=new AbortController();
 const {signal}=listeners;
 const hasInput=()=>keys.size>0||pointers.size>0;

 function release(event){
  if(pointers.delete(event.pointerId)&&!hasInput())onHeld(false,event.timeStamp);
 }
 function press(event){
  if(!isRunning()||event.button!==0||pointers.has(event.pointerId))return;
  event.preventDefault();
  surface.focus({preventScroll:true});
  const target=event.currentTarget;
  pointers.set(event.pointerId,target);
  try{target.setPointerCapture?.(event.pointerId)}catch{/* Window release still handles an uncaptured pointer. */}
  onPress(event.timeStamp);
 }
 function reset(){
  const captured=[...pointers];
  keys.clear();
  pointers.clear();
  for(const [id,target] of captured){
   if(target.hasPointerCapture?.(id))target.releasePointerCapture(id);
  }
 }

 for(const target of [surface,pad].filter(Boolean)){
  target.addEventListener('pointerdown',press,{signal});
  target.addEventListener('lostpointercapture',release,{signal});
 }
 window.addEventListener('pointerup',release,{capture:true,signal});
 window.addEventListener('pointercancel',release,{capture:true,signal});
 window.addEventListener('pointermove',event=>{
  if(!(event.buttons&1)&&(event.pointerType==='mouse'||event.pointerType==='pen'))release(event);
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
  onPress(event.timeStamp);
 },{signal});
 window.addEventListener('keyup',event=>{
  if(keys.delete(keyOf(event))&&!hasInput())onHeld(false,event.timeStamp);
 },{capture:true,signal});
 if(onPause)window.addEventListener('blur',onPause,{signal});
 return {reset,dispose(){reset();listeners.abort();}};
}
