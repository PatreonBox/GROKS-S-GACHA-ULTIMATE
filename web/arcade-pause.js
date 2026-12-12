import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {arcadeSettingsButton,mountArcadeSettings} from './arcade-settings.js';

export const arcadePauseButton='<button type="button" class="arcade-pause-button" data-arcade-pause aria-label="Pause" title="Pause (Esc)" disabled>'+
 ico('slidePause')+'</button>';

export function mountArcadePause(owner,{sound,music,pause,resume,retry,leave,exit,pauseRetry,leaveLabel='Leave'}){
 const sheet=document.createElement('dialog'),toggle=owner.querySelector('[data-arcade-pause]');
 sheet.className='arcade-pause-menu gd-list-board';
 sheet.setAttribute('aria-label','Paused');
 sheet.innerHTML='<h2>'+gdText('Paused','gold')+'</h2>'+
  '<div class="arcade-pause-actions">'+
   '<button type="button" class="outline" data-pause-continue>'+ico('gamePlay')+gdText('Continue')+'</button>'+
   '<button type="button" class="outline" data-pause-retry>'+ico('retry')+gdText('Retry')+'</button>'+
   '<button type="button" class="outline" data-pause-leave>'+ico('exit')+gdText(leaveLabel)+'</button>'+arcadeSettingsButton+'</div>';
 owner.append(sheet);
 const settings=mountArcadeSettings(owner,{music,sound,onOpen(){
  pause();
  // Only unsynced training tracks can preview while the game is paused.
  if(sheet.open)music?.play();
 }});
 settings.addEventListener('close',()=>{if(sheet.open)music?.pause()});
 const control=id=>sheet.querySelector('[data-pause-'+id+']');
 function show(){
  if(!owner.open||sheet.open)return;
  sheet.showModal();
  control('continue').focus({preventScroll:true});
 }
 function close(){
  if(sheet.open)sheet.close();
 }
 function restart(action=retry){
  if(!owner.open)return;
  pauseRetry?.();
  close();
  action();
 }
 control('continue').onclick=()=>{close();resume()};
 control('retry').onclick=()=>restart();
 control('leave').onclick=()=>{close();leave()};
 toggle.onclick=pause;
 owner.addEventListener('cancel',event=>{
  if(event.target!==owner)return;
  event.preventDefault();
  if(!toggle.disabled)pause();else exit();
 });
 sheet.addEventListener('cancel',event=>{event.stopPropagation();event.preventDefault();close();resume()});
 owner.addEventListener('close',close,{once:true});
 return {show,restart,settings,running(active){toggle.disabled=!active}};
}
