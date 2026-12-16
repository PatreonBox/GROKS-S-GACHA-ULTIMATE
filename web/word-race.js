import {gdText,setGdText} from './gd-text.js';
import {button,profileCard,colorPortraits,esc} from './krillion-ui.js';

export const raceGuide=`<details class="kr-help"><summary>Race rules &amp; rewards</summary>
<p>Guess the same GD level or creator in seven tries. You can also guess common five-letter English words. Green means right spot. Yellow means right letter in another spot. Your rivals see only colors. The first correct word stops the round.</p>
<p>Out of time or guesses? Your best row scores 2 per green and 1 per yellow. Equal positive scores share the round. Most rounds wins. Solve at least one word and win outright for 1 Demon Key, shared with the 10 daily puzzle keys for Wordle.</p></details>`;
const keys=['QWERTYUIOP','ASDFGHJKL','+ZXCVBNM-'];
const labels={'+':'Enter','-':'⌫'};
function grid(){
 return '<div class="race-grid">'+Array.from({length:35},(_,i)=>'<i style="--index:'+i%5+'"></i>').join('')+'</div>';
}
function paint(el,board,draft){
 const tiles=el.querySelectorAll('.race-grid i');
 for(let i=0;i<tiles.length;i++){
  const row=Math.floor(i/5),j=i%5,record=board.rows[row],cell=tiles[i];
  const letter=record?.word?.[j]||(row===board.rows.length?draft[j]:'')||'';
  const mark=record?.marks[j]||(letter?'typing':'');
  if(cell.dataset.gdValue!==letter){
   if(letter)setGdText(cell,letter);
   else{cell.replaceChildren();cell.dataset.gdValue=''}
  }
  if(cell.className!==mark){
   if(mark==='typing'&&letter&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    cell.animate([{transform:'scale(.82)'},{transform:'scale(1.08)'},{transform:'none'}],{duration:135});
   cell.className=mark;
  }
 }
}
export function mountRace(root,{send,sound}){
 let packet,turn='',draft='',cursor=-1,sending=false;
 function render(data){
  packet=data;
  const {room:r,you,spectator}=data,{race}=r;
  const mine=race.boards.find(b=>b.id===you),player=id=>r.players.find(p=>p.id===id);
  const finished=r.phase==='finished',live=r.phase==='race'&&!spectator&&mine?.rows.length<7;
  if(turn!==r.turn||!root.childElementCount){
   turn=r.turn;draft='';cursor=-1;
   const side=r.players.filter(p=>p.id!==you);
   const result=race.results.map(id=>esc(player(id)?.name)).join(' + ');
   root.innerHTML=`<div class="race-body ${spectator?'watching':''}">
    <aside class="race-side">${side.map(p=>`<article class="kr-person card-tone-${p.style||0}">
     ${profileCard(p)}<strong></strong>${grid()}</article>`).join('')}</aside>
    <div class="race-mine">
     ${mine?`<div class="race-me kr-person card-tone-${player(you).style||0}">${profileCard(player(you),true)}<strong></strong></div>`:''}
     <div class="race-category">${esc(race.category)} · ${esc(race.difficulty||'5 letters')}</div>
     ${r.phase==='race'?'':`<div class="race-verdict">${gdText(race.answer,'gold')}
      <div>${result?result+' won the round':'No scoring guesses'}</div>
      ${finished?`<h3>${r.winner?esc(player(r.winner)?.name)+' wins the match!':'Match tied'}</h3>${r.keys?'+'+r.keys+' Demon Key · '+esc(player(r.winner).name):''}
       ${button(spectator?'close':'leave','Return to puzzles',true)}`:'Next word in a moment…'}</div>`}
     ${mine?grid():''}
     <div class="race-keys">${live?keys.map(row=>'<div>'+[...row].map(k=>`<button type="button" data-letter="${k}" aria-label="${k==='-'?'Delete':labels[k]||k}">${gdText(k==='-'?'Del':labels[k]||k)}</button>`).join('')+'</div>').join(''):''}</div>
     <small class="race-note" aria-live="polite"></small>
    </div></div>`;
   colorPortraits(root,[...side,...(mine?[player(you)]:[])]);
   // Starting the race removes the focused lobby button. Restore keyboard focus
   // inside the active modal unless another dialog (e.g. Settings) is on top.
   if(live&&(document.activeElement===document.body||dialog.contains(document.activeElement))){
    const board=root.querySelector('.race-mine');
    board.tabIndex=-1;
    board.focus({preventScroll:true});
   }
  }
  if(cursor!==mine?.rows.length){draft='';cursor=mine?.rows.length}
  const others=race.boards.filter(b=>b.id!==you);
  const score=b=>player(b.id).out?'Left':b.wins+' won · '+b.best+' pts';
  root.querySelectorAll('aside article').forEach((el,i)=>{
   const b=others[i];paint(el,b,'');el.querySelector('strong').textContent=score(b);
  });
  if(!mine)return;
  const area=root.querySelector('.race-mine');
  paint(area,mine,draft);
  area.querySelector('strong').textContent=score(mine);
  if(!live){
   area.querySelector('.race-keys').replaceChildren();
   area.querySelector('.race-note').textContent=r.phase==='race'?'Seven guesses used. Waiting for rivals…':'';
   return;
  }
  const grades=['absent','near','hit'];
  const colors={};
  for(const {word,marks} of mine.rows)for(let i=0;i<5;i++)
   if(grades.indexOf(marks[i])>grades.indexOf(colors[word[i]]))colors[word[i]]=marks[i];
  for(const el of area.querySelectorAll('[data-letter]'))el.className=colors[el.dataset.letter]||'';
  area.querySelector('.race-note').textContent='Guess '+(cursor+1)+' of 7';
 }
 async function press(k){
  if(sending||!packet||packet.spectator||packet.room.phase!=='race'||cursor>=7)return;
  if(k==='+'){
   if(draft.length<5){root.querySelector('.race-note').textContent='Enter five letters';return}
   sending=true;
   try{await send('word',{word:draft,attempt:cursor})}finally{sending=false}
   return;
  }
  if(k==='-')draft=draft.slice(0,-1);
  else if(/^[A-Z]$/.test(k)&&draft.length<5)draft+=k;
  else return;
  sound.play?.('select');render(packet);
 }
 function down(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!root.isConnected||e.target.closest('input,select,textarea')||e.target.closest('dialog')!==root.closest('dialog'))return;
  if(e.key==='Enter'&&e.target.closest('button:not([data-letter])'))return;
  if(!/^(Enter|Backspace|[a-zA-Z])$/.test(e.key))return;
  e.preventDefault();if(e.repeat&&e.key!=='Backspace')return;
  press(e.key==='Enter'?'+':e.key==='Backspace'?'-':e.key.toUpperCase());
 }
 root.addEventListener('click',e=>{
  const key=e.target.closest('button[data-letter]');if(key)press(key.dataset.letter);
 });
 const dialog=root.closest('dialog');
 dialog.addEventListener('keydown',down);
 return {update:render,destroy(){dialog.removeEventListener('keydown',down)}};
}
