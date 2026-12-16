import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {cardFace} from './card-print.js';
import {arcadeSettingsButton,mountArcadeSettings} from './arcade-settings.js';
import {arcadeTrack} from './arcade-track.js';
import {readWallet} from './pack-engine.js';

export const wordLetters=()=>'<div class="word-display" aria-hidden="true">'+[...'SPIKE'].map((letter,i)=>
 '<b class="'+['hit','absent','near','hit','hit'][i]+'">'+gdText(letter)+'</b>').join('')+'</div>';

export function openWordGame({sound,applyWallet,mode='daily'}){
 const dialog=document.createElement('dialog'),music=arcadeTrack('puzzles',sound,'wordle');
 dialog.className='gd-words arcade-game-dialog';dialog.setAttribute('aria-label','Geometry Wordle');
 dialog.innerHTML=`<header class="arcade-game-header"><h2>${gdText('Geometry Wordle','gold')}</h2>
  <div class="arcade-options">${arcadeSettingsButton}<button class="iconbtn" data-exit aria-label="Back to puzzles">${ico('exit')}</button></div></header>
  <div class="words-frame"><aside><div class="words-select">${['daily','endless'].map(m=>`<button class="outline" data-mode="${m}">${ico(m==='daily'?'roomTime':'roomRepeat')}${gdText(m)}</button>`).join('')}</div>
  <details${matchMedia('(min-width:741px) and (min-height:650px)').matches?' open':''}><summary>${gdText('How to play')}</summary>
  <p>Find the five-letter GD level or creator in seven guesses. Common English words are allowed too. After three guesses, tap Hint to reveal the first letter.</p>
  <div><b class="hit">✓</b> Right spot</div><div><b class="near">↔</b> Different spot</div><div><b class="absent">×</b> No more copies</div>
  <p>Daily wins give 2 keys. Endless wins give 1. Both share a limit of 10 keys per UTC day.</p></details>
  <div class="words-credit"></div></aside>
  <section><div class="word-question"><div class="words-clue"></div><button type="button" class="outline" data-hint disabled><img src="/assets/ui/search-lens.webp" alt="">${gdText('Hint')}</button></div><div class="words-board" aria-label="Guess board"></div>
  <div class="words-note" role="status">Loading your board…</div>
  <div class="words-keys">${['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map((line,i)=>'<div>'+[...(i===2?['Enter']:[]),...line,...(i===2?['Backspace']:[])].map(key=>
   `<button type="button" data-key="${key}" aria-label="${key}">${gdText(key==='Backspace'?'Del':key)}</button>`).join('')+'</div>').join('')}</div>
  <div class="words-over"></div></section></div>`;
 document.body.append(dialog);dialog.showModal();
 const sheet=mountArcadeSettings(dialog,{music,sound});music.play();
 const get=s=>dialog.querySelector(s),note=get('.words-note'),keys=get('.words-keys');
 let state,letters='',busy=false,offset=0;
 function updateClock(){
  const now=Date.now()+offset;
  if(state&&!busy&&Math.floor(now/86400000)>state.day&&dialog.open)return send('open');
  const time=get('time');
  if(time){
   const seconds=86400-Math.floor(now/1000)%86400;
   time.textContent=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
 }
 const timer=setInterval(updateClock,1000);
 sound.prepareGame('portalBloop2');sound.prepareGame('gdComplete');
 // Typing touches only the live row. Keep revealed tiles and keyboard focus.
 function writeLetters(){
  const cells=get('.words-board').children,start=state.guesses.length*5;
  for(let i=0;i<5;i++){
   const cell=cells[start+i],letter=letters[i]||'';
   if(!cell||cell.dataset.draft===letter)continue;
   cell.dataset.draft=letter;cell.className=letter?'written':'';
   cell.innerHTML=letter?gdText(letter):'';
   cell.setAttribute('aria-label',letter||'empty');
  }
  note.textContent='Guess '+(state.guesses.length+1)+' of 7';
 }
 function render(){
  const {category,difficulty,initial,guesses,won,done,answer,id}=state,colors={},priority=['absent','near','hit'];
  for(const button of dialog.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  get('.words-clue').innerHTML=`<img src="${cardFace(difficulty)}" alt=""><strong>${gdText(category,'gold')}</strong>
   <span>${category==='Creator'?'Level by this creator':'Difficulty'} · ${difficulty}</span>
   ${initial?'<span>Starts with '+gdText(initial)+'</span>':''}`;
  const hint=get('[data-hint]');
  hint.disabled=!!initial||done||guesses.length<3;
  hint.title=guesses.length<3?'Unlock after three guesses':'Reveal the first letter';
  hint.hidden=done||!!initial;
  get('.words-credit').innerHTML=`${ico('demonKey')} ${state.left}/10 left ${ico('roomTime')} Reset in <time></time>`;updateClock();
  get('.words-board').innerHTML=Array.from({length:7},(_,n)=>{
   const entry=guesses[n],text=entry?.word||(n===guesses.length&&!done?letters:'');
   return Array.from({length:5},(_,i)=>{
    const mark=entry?.marks[i],letter=text[i]||'';
    if(mark&&priority.indexOf(mark)>priority.indexOf(colors[letter]))colors[letter]=mark;
    return `<b class="${mark||(letter?'written':'')}" aria-label="${letter||'empty'} ${mark||''}">${letter?gdText(letter):''}</b>`;
   }).join('');
  }).join('');
  for(const button of keys.querySelectorAll('button'))button.className=colors[button.dataset.key]||'';
  keys.hidden=done;
  note.textContent=done?(won?state.keys?'Correct! +'+state.keys+' Demon '+(state.keys===1?'Key':'Keys'):'Correct! Daily key limit reached':'The answer was '+answer):'Guess '+(guesses.length+1)+' / 7';
  get('.words-over').innerHTML=done?`<strong>${gdText(answer,'gold')}</strong>
   <span>GD level ID ${id}</span><button class="primary" data-next-word>${gdText(mode==='daily'?'Play endless':'Next word')}</button>`:'';
 }
 async function send(action,nextMode=mode){
  if(busy)return;
  busy=true;const body={mode:nextMode,action,token:state?.token,attempt:state?.guesses.length,word:letters};
  try{
   const response=await fetch('/api/game?view=geometry-words',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   const result=await response.json();
   if(!response.ok){
    if(response.status===409){busy=false;return send('open',nextMode)}
    throw Error(result.error||'Could not load your board.');
   }
   if(result.won&&action==='guess'){
    readWallet().then(wallet=>applyWallet(wallet,result.keys,note,'word/'+result.token))
     .catch(()=>{if(dialog.open)note.textContent='Win saved. Reopen Mini Games to update your balance.'});
   }
   if(!dialog.open)return;
   if(action!=='hint')letters='';mode=nextMode;state=result;offset=state.now-Date.now();render();
   if(!state.done&&!sheet.open){dialog.tabIndex=-1;dialog.focus({preventScroll:true})}
   if(action==='guess'){
    const from=(result.guesses.length-1)*5;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     for(let i=0;i<5;i++)get('.words-board').children[from+i]?.animate(
      [{transform:'scaleY(.12)'},{transform:'scaleY(1.08)'},{transform:'scaleY(1)'}],
      {duration:235,delay:i*58,fill:'backwards'});
    }
    sound.playGameReady(result.won?'gdComplete':'portalBloop2',{level:.55},()=>dialog.open&&state===result);
   }
  }catch(e){note.textContent=e.message}finally{busy=false}
 }
 function type(key){
  if(!state||state.done||busy||sheet.open)return;
  if(key==='Enter'){
   if(letters.length===5)send('guess');
   else note.textContent='Enter five letters.';
   return;
  }
  if(key==='Backspace')letters=letters.slice(0,-1);
  else if(/^[a-zA-Z]$/.test(key)&&letters.length<5)letters+=key.toUpperCase();
  else return;
  writeLetters();
 }
 // Next word removes the focused result button. Keep keyboard input scoped to the top game.
 function keyDown(event){
  if(!dialog.open||dialog!==Array.from(document.querySelectorAll('dialog[open]')).at(-1)||event.isComposing)return;
  if(sheet.open||event.altKey||event.ctrlKey||event.metaKey||state?.done)return;
  if(/^(Enter|Backspace|[a-zA-Z])$/.test(event.key)){
   if(event.key==='Enter'&&event.target.closest('button:not([data-key])')&&!letters)return;
   event.preventDefault();event.stopPropagation();
   if(!event.repeat||event.key==='Backspace')type(event.key);
  }
 }
 window.addEventListener('keydown',keyDown,true);
 dialog.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const d=button.dataset;
  if('exit'in d)dialog.close();
  if('hint' in d)send('hint');
  if(d.key)type(d.key);
  if(d.mode&&(!state||d.mode!==mode))send('open',d.mode);
  if('nextWord'in d)send(mode==='daily'?'open':'next','endless');
 });
 dialog.addEventListener('close',()=>{window.removeEventListener('keydown',keyDown,true);clearInterval(timer);music.destroy();dialog.remove()},{once:true});
 send('open');return dialog;
}
