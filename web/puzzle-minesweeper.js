import {seededRandom} from './game-replay.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {difficultyFaces} from './level-difficulty-physics.js';

export const minefieldDifficulties={
 easy:{rows:9,columns:9,mines:10},
 normal:{rows:16,columns:16,mines:40},
 hard:{rows:16,columns:30,mines:99}
};
const covered=0,flagged=1,open=2;

export function createMinefield(difficulty){
 const {rows,columns,mines}=Object.hasOwn(minefieldDifficulties,difficulty)?minefieldDifficulties[difficulty]:minefieldDifficulties.easy;
 const size=rows*columns;
 const neighbors=Array.from({length:size},(_,cell)=>{
  const row=Math.floor(cell/columns),col=cell%columns,adjacent=[];
  for(let y=Math.max(0,row-1);y<=Math.min(rows-1,row+1);y++){
   for(let x=Math.max(0,col-1);x<=Math.min(columns-1,col+1);x++){
    const other=y*columns+x;
    if(other!==cell)adjacent.push(other);
   }
  }
  return adjacent;
 });
 return {rows,columns,mines,neighbors,tiles:new Uint8Array(size),counts:new Int8Array(size),phase:'ready',
  remaining:size-mines,flags:0,triggered:-1};
}

export function flagMinefieldCell(board,cell){
 if(board.phase==='lost'||board.phase==='won'||board.tiles[cell]===open||board.tiles[cell]===undefined)return false;
 if(board.tiles[cell]===covered){
  board.tiles[cell]=flagged;
  board.flags++;
 }else{
  board.tiles[cell]=covered;
  board.flags--;
 }
 return true;
}

function placeMines(board,start,random){
 const safe=new Set([start,...board.neighbors[start]]);
 const choices=Array.from(board.tiles.keys()).filter(cell=>!safe.has(cell));
 for(let i=0;i<board.mines;i++){
  const pick=i+Math.floor(random()*(choices.length-i));
  [choices[i],choices[pick]]=[choices[pick],choices[i]];
  board.counts[choices[i]]=-1;
 }
 for(let cell=0;cell<board.tiles.length;cell++){
  if(board.counts[cell]!==-1)board.counts[cell]=board.neighbors[cell].filter(other=>board.counts[other]===-1).length;
 }
 board.phase='active';
}

export function revealMinefieldCell(board,cell,random=Math.random){
 if(board.phase==='lost'||board.phase==='won'||board.tiles[cell]===flagged||board.tiles[cell]===undefined)return [];
 if(board.phase==='ready')placeMines(board,cell,random);
 let seeds=[cell];
 if(board.tiles[cell]===open){
  if(!board.counts[cell])return [];
  const neighbors=board.neighbors[cell];
  if(neighbors.filter(other=>board.tiles[other]===flagged).length!==board.counts[cell])return [];
  seeds=neighbors.filter(other=>board.tiles[other]===covered);
 }
 const mine=seeds.find(other=>board.counts[other]===-1);
 if(mine!==undefined){
  board.phase='lost';
  board.triggered=mine;
  return [];
 }
 const revealed=[];
 for(let i=0;i<seeds.length;i++){
  const selected=seeds[i];
  if(board.tiles[selected]!==covered)continue;
  board.tiles[selected]=open;
  board.remaining--;
  revealed.push(selected);
  if(board.counts[selected]===0)seeds.push(...board.neighbors[selected]);
 }
 if(board.remaining===0){
  board.phase='won';
  for(let index=0;index<board.tiles.length;index++)if(board.counts[index]===-1)board.tiles[index]=flagged;
  board.flags=board.mines;
 }
 return revealed;
}

const faceImage=count=>`<img src="${difficultyFaces[count].icon}" alt="" draggable="false">`;
const mineImage='<img src="/arcade-art/mine.webp" alt="" draggable="false">';
const cellArt={covered:'',flagged:'🚩',mine:mineImage,triggered:mineImage,wrong:ico('cross')};
const faceArt=difficultyFaces.slice(0,9).map((_,count)=>count?faceImage(count)+`<span class="minefield-number" aria-hidden="true">${count}</span>`:'');
const guide=()=>`<aside class="minefield-guide" aria-label="Minesweeper rules and face key">
 <h3>${ico('info')}${gdText('How to play')}</h3><p>Reveal every safe tile. Your first reveal always opens a safe area.</p>
 <p>Tap to reveal. Hold, right-click, or press <kbd>F</kbd> to place or remove a flag.</p>
 <p>Reveal an open face again to clear its neighbors once you’ve placed the matching number of flags around it.</p>
 <h4>${gdText('Face key')}</h4><p>Faces show the mines in the eight surrounding tiles. Blank means zero.</p>
 <ul class="minefield-legend">${difficultyFaces.slice(1,9).map((face,i)=>`<li>${faceImage(i+1)}<span>${face.name}</span><b aria-label="${i+1} nearby ${i?'mines':'mine'}">${i+1}</b></li>`).join('')}</ul>
 </aside>`;

export function mountMinesweeper(root,{difficulty,playSound=()=>{},finish,run,start,testing}={}){
 let board=createMinefield(difficulty),cursor=0,startedAt=0,clock=0,flagMode=false;
 const random=seededRandom(run.seed),moves=[];
 let preview=false;
 let press=null,skipClick=null;
 root.innerHTML=`<div class="minefield" data-size="${board.columns}" data-phase="ready">
 ${guide()}
 <div class="minefield-play">
  <div class="minefield-tools">
   <div class="minefield-score"><span>🚩 Mines left</span><strong data-mine-count>${board.mines}</strong></div>
   <div class="minefield-score"><span>${ico('clock')} Time</span><strong data-mine-time>0:00</strong></div>
   <div class="minefield-actions">
    <button type="button" class="outline" data-mine-numbers aria-pressed="false">${gdText('Numbers')}</button>
    <button type="button" class="outline" data-mine-mode aria-pressed="false">🚩${gdText('Flag Mode')}</button>
    <button type="button" class="primary" data-mine-reset>${ico('retry')}${gdText('New Board')}</button>
   </div>
  </div>
  <p class="minefield-swipe" hidden>Scroll sideways to reach more tiles.</p>
  <div class="minefield-scroll"><div class="minefield-grid" role="grid" aria-label="Minesweeper board" aria-rowcount="${board.rows}" aria-colcount="${board.columns}" style="--mine-columns:${board.columns}">
   ${Array.from({length:board.rows},(_,row)=>`<div class="minefield-row" role="row">${Array.from({length:board.columns},(_,column)=>{
    const index=row*board.columns+column;
    return `<div role="gridcell"><button type="button" class="minefield-cell" data-cell="${index}" tabindex="${index===0?'0':'-1'}"></button></div>`;
   }).join('')}</div>`).join('')}
  </div></div>
  <p class="minefield-status" role="status">Reveal a tile to start.</p>
 </div></div>`;
 const panel=root.querySelector('.minefield');
 const boardView=root.querySelector('.minefield-scroll'),grid=root.querySelector('.minefield-grid');
 const swipe=root.querySelector('.minefield-swipe');
 const cells=Array.from(grid.querySelectorAll('.minefield-cell'));
 const countReadout=root.querySelector('[data-mine-count]');
 const timeReadout=root.querySelector('[data-mine-time]');
 const status=root.querySelector('.minefield-status');
 const flagButton=root.querySelector('[data-mine-mode]');
 const reset=root.querySelector('[data-mine-reset]');
 const controller=new AbortController();
 const {signal}=controller;
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const observer=new ResizeObserver(()=>{
  swipe.hidden=boardView.scrollWidth<=boardView.clientWidth;
 });
 observer.observe(boardView);
 observer.observe(grid);

 function paintCell(index){
  const button=cells[index],tile=board.tiles[index],count=board.counts[index];
  let state=tile===open?'open':tile===flagged?'flagged':'covered';
  if(preview)state=count===-1?'mine':'open';
  else if(board.phase==='lost'){
   if(index===board.triggered)state='triggered';
   else if(count===-1&&tile!==flagged)state='mine';
   else if(count!==-1&&tile===flagged)state='wrong';
  }
  if(button.dataset.state===state&&state!=='open')return;
  button.dataset.state=state;
  button.innerHTML=state==='open'?faceArt[count]:cellArt[state];
  const label=state==='open'?(count?`${count} nearby ${count===1?'mine':'mines'}`:'Clear'):
   ({triggered:'Triggered mine',wrong:'Incorrect flag'})[state]??state;
  button.setAttribute('aria-label',`Row ${Math.floor(index/board.columns)+1}, column ${index%board.columns+1}, ${label}.`);
 }

 function setCursor(index){
  cells[cursor].tabIndex=-1;
  cursor=index;
  cells[index].tabIndex=0;
 }

 function paintTime(){
  const seconds=Math.floor((performance.now()-startedAt)/1000);
  timeReadout.textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
 }

 function setMode(enabled){
  flagMode=enabled;
  flagButton.setAttribute('aria-pressed',String(enabled));
 }

 function effect(button,kind){
  if(reducedMotion.matches)return;
  const count=kind==='reveal'?4:12;
  const layer=document.createElement('span');
  layer.className=`minefield-burst ${kind}`;
  layer.setAttribute('aria-hidden','true');
  for(let i=0;i<count;i++){
   const particle=document.createElement('i');
   const angle=i/count*Math.PI*2,range=14+Math.random()*(kind==='reveal'?7:38);
   particle.style.setProperty('--mine-dx',`${Math.cos(angle)*range}px`);
   particle.style.setProperty('--mine-dy',`${Math.sin(angle)*range}px`);
   layer.append(particle);
  }
  button.append(layer);
  layer.addEventListener('animationend',()=>layer.remove(),{once:true});
 }

 function mark(index){
  if(preview||!flagMinefieldCell(board,index))return;
  moves.push(index*2+1);
  paintCell(index);
  countReadout.textContent=board.mines-board.flags;
  playSound(board.tiles[index]===flagged?'flag':'clear');
 }

 function reveal(index){
  if(preview)return;
  const before=board.phase;
  const changes=revealMinefieldCell(board,index,random);
  if(changes.length)moves.push(index*2);
  if(before==='ready'&&board.phase!=='ready'){
   startedAt=performance.now();
   clock=setInterval(paintTime,250);
   status.textContent='Find all the safe tiles.';
  }
  if(before===board.phase&&!changes.length)return;
  panel.dataset.phase=board.phase;
  if(board.phase==='won'||board.phase==='lost'){
   clearInterval(clock);
   paintTime();
   cells.forEach((_,other)=>paintCell(other));
   countReadout.textContent=board.mines-board.flags;
   if(board.phase==='won'){
    status.textContent=`Board clear! All safe tiles revealed in ${timeReadout.textContent}.`;
    effect(cells[index],'win');
    playSound('win');finish(moves);
   }else{
    status.textContent='Mine hit! Start a new board to try again.';
    effect(cells[board.triggered],'error');
    playSound('error');
   }
  }else{
   for(const other of changes)paintCell(other);
   effect(cells[index],'reveal');
   playSound('reveal');
  }
 }

 function cellIndex(target){
  const cell=target.closest('.minefield-cell');
  return cell?Number(cell.dataset.cell):null;
 }

 function clearPress(){
  if(press)clearTimeout(press.timer);
  press=null;
 }

 flagButton.addEventListener('click',()=>setMode(!flagMode),{signal});
 reset.addEventListener('click',()=>start(),{signal});
 const numbers=root.querySelector('[data-mine-numbers]');
 numbers.onclick=()=>numbers.setAttribute('aria-pressed',String(panel.classList.toggle('with-numbers')));
 testing(root.querySelector('.minefield-guide'),()=>{
  if(board.phase==='ready')placeMines(board,Math.floor(board.tiles.length/2),random);
  preview=!preview;
  cells.forEach((_,i)=>paintCell(i));
  status.textContent=preview?'Answers shown. Hide them to continue.':'Find all the safe tiles.';
  return preview;
 },()=>{
  if(board.phase==='ready')placeMines(board,Math.floor(board.tiles.length/2),random);
  preview=false;
  clearInterval(clock);
  board.phase=panel.dataset.phase='won';board.flags=board.mines;board.remaining=0;
  board.tiles.set(board.counts.map(count=>count===-1?flagged:open));
  countReadout.textContent='0';
  cells.forEach((_,i)=>paintCell(i));
  status.textContent='Board clear! All safe tiles revealed.';
  effect(cells[cursor],'win');playSound('win');finish();
 });
 grid.addEventListener('focusin',event=>{
  const index=cellIndex(event.target);
  if(index!==null)setCursor(index);
 },{signal});
 grid.addEventListener('click',event=>{
  const index=cellIndex(event.target);
  if(index===null)return;
  if(event.detail&&skipClick===index)return;
  if(flagMode&&board.tiles[index]!==open)mark(index);
  else reveal(index);
 },{signal});
 grid.addEventListener('contextmenu',event=>{
  const index=cellIndex(event.target);
  if(index===null)return;
  event.preventDefault();
  if(event.pointerType==='touch'||event.pointerType==='pen'||press||skipClick===index)return;
  mark(index);
 },{signal});
 grid.addEventListener('pointerdown',event=>{
  if(!event.isPrimary)return;
  skipClick=null;
  const index=cellIndex(event.target);
  if((event.pointerType!=='touch'&&event.pointerType!=='pen')||index===null||event.button!==0)return;
  clearPress();
  press={id:event.pointerId,x:event.clientX,y:event.clientY,timer:setTimeout(()=>{
   skipClick=index;
   mark(index);
  },410)};
 },{signal});
 window.addEventListener('pointermove',event=>{
  if(press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>9)clearPress();
 },{signal});
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,event=>{
  if(press?.id===event.pointerId)clearPress();
 },{signal});
 grid.addEventListener('keydown',event=>{
  const index=cellIndex(event.target);
  if(index===null)return;
  if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
  if(event.key.toLowerCase()==='f'){
   event.preventDefault();
   if(!event.repeat)mark(index);
   return;
  }
  const col=index%board.columns,row=Math.floor(index/board.columns);
  let next=index;
  if(event.key==='ArrowLeft'&&col>0)next--;
  else if(event.key==='ArrowRight'&&col<board.columns-1)next++;
  else if(event.key==='ArrowUp'&&row>0)next-=board.columns;
  else if(event.key==='ArrowDown'&&row<board.rows-1)next+=board.columns;
  if(event.key==='Home')next=index-col;
  else if(event.key==='End')next=index-col+board.columns-1;
  else if(!event.key.startsWith('Arrow'))return;
  event.preventDefault();
  cells[next].focus({preventScroll:true});
  cells[next].scrollIntoView({block:'nearest',inline:'nearest'});
 },{signal});
 cells.forEach((_,index)=>paintCell(index));
 return ()=>{
  controller.abort();
  observer.disconnect();
  clearPress();
  clearInterval(clock);
 };
}
