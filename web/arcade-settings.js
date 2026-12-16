import {libraryButton,openSongs} from './music-picker.js';
import {songName} from './soundtracks.js';
import {audioPercent,onAudioLevels,setAudioPercent,toggleAudioChannel} from './audio-levels.js';
import {ico} from './icons.js';
import {gdText,setGdText} from './gd-text.js';

export const musicButton='<button type="button" class="game-gear" data-music-toggle aria-label="Mute music">'+ico('musicOn')+'</button>';
export const arcadeSettingsButton=musicButton+'<button type="button" class="game-gear" aria-label="Game settings" aria-haspopup="dialog" title="Game settings" data-game-gear>'+ico('settingsCog')+'</button>';
export const prefersSteadyCup=()=>{
 try{
  const value=localStorage.getItem('gdk.steadyCup');
  if(value!==null)return value==='on';
 }catch{}
 return matchMedia('(prefers-reduced-motion: reduce)').matches;
};
function row(key,label){
 return `<div class="mix-row">
  <button type="button" data-mute="${key}" aria-pressed="false"></button>
  <label><span>${gdText(label)}<output></output></span>
   <input type="range" aria-label="${label}" data-gain="${key}" min="0" max="100"></label></div>`;
}
export function mountArcadeSettings(owner,{music,sound,onOpen,onMotion,matchTime}){
 const sheet=document.createElement('dialog');
 sheet.className='mix-sheet gd-list-board';
 sheet.setAttribute('aria-label','Game settings');
 const playlist=music?.titles.length>1;
 sheet.innerHTML=`<div class="mix-heading"><h2>${gdText('Settings','gold')}</h2>
  <button class="iconbtn" type="button" data-close-settings aria-label="Close settings">${ico('x')}</button></div>
  <button type="button" class="primary" data-enable hidden>${gdText('Enable sound')}</button>
  ${row('music','Music')}${row('sfx','Sound effects')}
  ${music?libraryButton+'<div class="mix-selected"></div>':''}
  ${playlist?`<section class="mix-track">
   <div>${ico('musicNote')} ${gdText(music.title)}</div>
   <div class="mix-picks">${music.titles.map((title,i)=>`<button type="button" data-song="${i}" aria-pressed="false"><span>${i+1}</span>${title}</button>`).join('')}</div>
    <label class="mix-option"><input type="checkbox" data-repeat>Loop this song</label>
   </section>`:''}
  ${onMotion?`<label class="mix-option"><input type="checkbox" data-motion>${gdText('Reduce motion')}</label><p>Keep the cup still and turn off merge flashes.</p>`:''}
  ${matchTime?'<p data-match-time></p>':''}
  <button type="button" class="primary" data-done>${gdText('Done')}</button>`;
 const find=s=>sheet.querySelector(s);
 if(music)find('[data-open-songs]').onclick=()=>openSongs(music.mode,sheet);
 const shortcuts=owner.querySelectorAll('[data-music-toggle]');
 let previousFocus;
 const sliders=[...sheet.querySelectorAll('[data-gain]')];
 const ac=new AbortController();
 let interval;
 function sync(){
  const muted=!sound.enabled||!audioPercent('music');
  for(const btn of shortcuts){
   if(btn.getAttribute('aria-pressed')===String(muted))continue;
   btn.setAttribute('aria-pressed',String(muted));
   btn.setAttribute('aria-label',btn.title=muted?'Unmute music':'Mute music');
   btn.innerHTML=ico(muted?'musicOff':'musicOn');
  }
  find('[data-enable]').hidden=sound.enabled;
  for(const input of sliders){
   const key=input.dataset.gain,value=audioPercent(key),enabled=value>0;
   input.value=value;
   input.style.setProperty('--filled',value+'%');
   input.parentNode.querySelector('output').textContent=value+'%';
   const mute=find('[data-mute="'+key+'"]');
   mute.setAttribute('aria-pressed',String(!enabled));
   input.setAttribute('aria-valuetext',enabled?value+' percent':'Muted');
   mute.innerHTML=ico((key==='music'?'music':'audio')+(enabled?'On':'Off'));
   mute.setAttribute('aria-label',(enabled?'Mute ':'Unmute ')+input.getAttribute('aria-label'));
  }
  if(music)find('.mix-selected').textContent=songName(music.mode);
  if(playlist){
   find('.mix-track').hidden=music.custom;
   for(const btn of sheet.querySelectorAll('[data-song]'))btn.setAttribute('aria-pressed',String(+btn.dataset.song===music.index));
   find('[data-repeat]').checked=music.repeat;
  }
 }
 function displayTime(){
  const label=matchTime?.();
  if(matchTime)setGdText(find('[data-match-time]'),label?'Clock running · '+label:'');
 }
 function open(){
  if(!owner.open||sheet.open)return;
  previousFocus=document.activeElement;
  onOpen?.();
  document.body.append(sheet);
  sync();displayTime();sheet.showModal();
  if(matchTime)interval=setInterval(displayTime,250);
 }
 for(const button of owner.querySelectorAll('[data-game-gear]'))button.onclick=open;
 find('[data-enable]').onclick=()=>{if(!sound.enabled)sound.toggle();sync()};
 for(const input of sliders){
  const key=input.dataset.gain;
  input.oninput=()=>setAudioPercent(key,input.valueAsNumber);
  if(key==='sfx')input.onchange=()=>sound.playGameReady('portalBloop1',{level:.56},()=>sheet.open);
  find('[data-mute="'+key+'"]').onclick=()=>toggleAudioChannel(key);
 }
 if(playlist){
  for(const btn of sheet.querySelectorAll('[data-song]'))btn.onclick=()=>music.select(+btn.dataset.song);
  find('[data-repeat]').onchange=()=>music.toggleRepeat();
 }
 music?.onChange(sync);
 if(onMotion){
  const toggle=find('[data-motion]');
  toggle.checked=prefersSteadyCup();
  toggle.onchange=()=>{
   try{localStorage.setItem('gdk.steadyCup',toggle.checked?'on':'off')}catch{}
   onMotion(toggle.checked);
  };
 }
 for(const btn of shortcuts)btn.onclick=()=>{
  if(!sound.enabled){
   if(!audioPercent('music'))toggleAudioChannel('music');
   sound.toggle();
  }else toggleAudioChannel('music');
  sync();
 };
 sync();
 const unwatch=onAudioLevels(sync);
 document.addEventListener('gdlb-game-sound',sync,{signal:ac.signal});
 find('[data-done]').onclick=find('[data-close-settings]').onclick=()=>sheet.close();
 sheet.onclose=()=>{
  clearInterval(interval);sheet.remove();
  if(owner.open&&previousFocus?.isConnected&&!owner.querySelector('dialog[open]'))
   previousFocus.focus({preventScroll:true});
 };
 owner.addEventListener('close',()=>{
  clearInterval(interval);ac.abort();unwatch();
  if(sheet.open)sheet.close();
  sheet.remove();
 },{once:true});
 return sheet;
}
