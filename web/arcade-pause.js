import {gdText} from './gd-text.js';
import {ico} from './icons.js';

export const arcadePauseButton='<button type="button" class="arcade-pause-button" data-arcade-pause aria-label="Pause" title="Pause (Esc)" disabled>'+
 ico('slidePause')+'</button>';

export function mountArcadePause(owner,{pause,resume,retry,leave,exit,pauseRetry,leaveLabel='Leave'}){
 const sheet=document.createElement('dialog'),toggle=owner.querySelector('[data-arcade-pause]');
 sheet.className='arcade-pause-menu gd-list-board';
 sheet.innerHTML='<h2></h2><p data-pause-confirm-copy hidden>Start again from the beginning?</p>'+
  '<div class="arcade-pause-actions" data-pause-controls>'+
   '<button type="button" class="outline" data-pause-continue>'+ico('gamePlay')+gdText('Continue')+'</button>'+
   '<button type="button" class="outline" data-pause-retry>'+ico('retry')+gdText('Retry')+'</button>'+
   '<button type="button" class="outline" data-pause-leave>'+ico('exit')+gdText(leaveLabel)+'</button></div>'+
  '<div class="arcade-pause-actions" data-pause-confirm hidden>'+
   '<button type="button" class="outline" data-pause-back>'+gdText('Cancel')+'</button>'+
   '<button type="button" class="outline" data-pause-restart>'+ico('retry')+gdText('Confirm retry')+'</button></div>';
 owner.append(sheet);
 const control=id=>sheet.querySelector('[data-pause-'+id+']');
 let pending=null,returnToPause=false;
 function paint(confirming){
  const title=confirming?'Retry attempt':'Paused';
  sheet.setAttribute('aria-label',title);
  sheet.querySelector('h2').innerHTML=gdText(title,'gold');
  control('controls').hidden=confirming;
  control('confirm-copy').hidden=control('confirm').hidden=!confirming;
  if(!sheet.open)sheet.showModal();
  control(confirming?'back':'continue').focus({preventScroll:true});
 }
 function show(){
  if(!owner.open||sheet.open)return;
  pending=null;paint(false);
 }
 function confirm(action){
  if(!owner.open||pending)return;
  returnToPause=sheet.open;
  pending=action;pauseRetry?.();paint(true);
 }
 function close(){
  pending=null;
  if(sheet.open)sheet.close();
 }
 function cancel(){
  if(!pending){close();resume();return;}
  pending=null;
  if(returnToPause)paint(false);else close();
 }
 control('back').onclick=cancel;
 control('continue').onclick=()=>{close();resume()};
 control('retry').onclick=()=>confirm(retry);
 control('leave').onclick=()=>{close();leave()};
 control('restart').onclick=()=>{
  const action=pending;
  close();action?.();
 };
 toggle.onclick=pause;
 owner.addEventListener('cancel',event=>{
  if(event.target!==owner)return;
  event.preventDefault();
  if(!toggle.disabled)pause();else exit();
 });
 sheet.addEventListener('cancel',event=>{event.stopPropagation();event.preventDefault();cancel()});
 owner.addEventListener('close',close,{once:true});
 return {show,confirm,running(active){toggle.disabled=!active}};
}
