import {ico} from './icons.js';
import {inks,nonogramPuzzleCount,nonogramCategories,nonogramClues,nonogramPuzzle} from './puzzle-nonogram-data.js';
import {gdText} from './gd-text.js';

export function mountNonogram(root,{run,playSound,start,testing,finish}){
 const {difficulty,category,index}=run;
 const {size,colors,solution,rows,columns,title,reference}=nonogramPuzzle(difficulty,category,index);
 const paint=[null,...colors.map(id=>inks[id])];
 const tone=n=>'--paint:'+paint[n][1]+';--ink:'+('WCYLADOT'.includes(colors[n-1])?'#07162f':'white');
 const clues=line=>line.map(({color,count})=>`<b style="${tone(color)}" title="${paint[color][0]}" aria-label="${count} ${paint[color][0]}">${count}</b>`).join('')||'0';
 const maxRuns=list=>Math.max(...list.map(row=>row.length));
 const toolbar=[['cross','Cross'],['undo','Undo'],['check','Check'],['reset','Reset']];
 root.innerHTML=`<div class="puzzle-play-layout nonogram-layout">
 <aside class="puzzle-help">
  <h3>${ico('info')} ${gdText('How to play')}</h3>
  <p>Choose a color, then tap or drag to paint. Colors are never filled automatically.</p>
  <p>Each clue gives a run of that color. Leave a gap between runs of the same color. Different colors can touch. Zero means empty.</p>
  <p>Tap again to erase. Right-click or choose Cross to mark an empty square.</p>
  <p>Use arrows to move, number keys to pick paint, Space to paint and X to cross. Undo with Ctrl+Z or ⌘Z.</p>
  <label>Collection<select aria-label="Next collection" data-collection>
   <option value="">Surprise me</option>${Object.entries(nonogramCategories).map(([key,item])=>`<option value="${key}">${item.label}</option>`).join('')}
  </select></label>
 </aside>
 <div class="puzzle-playfield">
  <div class="puzzle-controls">
   <div class="nono-paints" role="group" aria-label="Choose paint">${paint.slice(1).map(([name],i)=>`<button data-ink="${i+1}" type="button" style="${tone(i+1)}" aria-label="${name}" title="${name} · ${i+1}">${i+1}</button>`).join('')}</div>
   ${toolbar.map(([key,name])=>`<button class="outline" type="button" data-tool="${key}">${name}</button>`).join('')}
   <button type="button" class="primary" data-next>New puzzle</button>
  </div>
  <div class="puzzle-status"><strong>${nonogramCategories[category].label} · ${index+1}/${nonogramPuzzleCount(category)}</strong><span role="status"></span></div>
  <div class="nono-scroll"><div role="grid" class="nonogram-board" aria-label="Color Nonogram" style="--n:${size};--left:${maxRuns(rows)};--top:${maxRuns(columns)}">
   <div role="row"><div class="nono-size" title="${size} × ${size}">${size}×${size}</div>${columns.map(line=>`<div role="columnheader">${clues(line)}</div>`).join('')}</div>
   ${rows.map((line,y)=>`<div role="row"><div role="rowheader">${clues(line)}</div>${columns.map((_,x)=>`<div role="gridcell"><button type="button" class="nonogram-cell" data-cell="${y*size+x}" tabindex="${x+y?-1:0}"></button></div>`).join('')}</div>`).join('')}
  </div></div>
 </div></div>`;
 const board=root.querySelector('.nonogram-board'),cells=[...board.querySelectorAll('button')];
 const message=root.querySelector('[role="status"]'),headers=[...board.querySelectorAll('[role="rowheader"],[role="columnheader"]')];
 const buttons=[...root.querySelectorAll('[data-ink]')],tool=id=>root.querySelector('[data-tool="'+id+'"]');
 const state=solution.map(()=>0),undo=[];
 let color=1,done=false,preview=false,focus=0,drag=null,matched=0;
 const collection=root.querySelector('select');
 root.querySelector('[data-next]').onclick=()=>start(collection.value);
 function choose(value){
  color=value;
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i+1===color)));
  tool('cross').setAttribute('aria-pressed',String(value<0));
 }
 buttons.forEach((button,i)=>button.onclick=()=>choose(i+1));
 tool('cross').onclick=()=>choose(-1);
 function renderCell(i){
  const button=cells[i],val=preview?solution[i]:state[i];
  button.style.background=val>0?paint[val][1]:'';
  button.textContent=val===-1?'×':'';
  button.classList.remove('wrong');
  button.setAttribute('aria-label',`Row ${Math.floor(i/size)+1}, column ${i%size+1}, ${val>0?paint[val][0]:val?'crossed':'blank'}`);
 }
 function refresh(){
  tool('undo').disabled=!undo.length||done||preview;
  const answer=state.map(v=>Math.max(0,v));
  const matches=[...columns,...rows].map((clue,i)=>{
   const line=i<size?answer.filter((_,j)=>j%size===i):answer.slice((i-size)*size,(i-size+1)*size);
   const hit=JSON.stringify(clue)===JSON.stringify(nonogramClues(line));
   headers[i].classList.toggle('nono-match',hit);return hit;
  }).filter(Boolean).length;
  message.textContent=matches+' / '+size*2+' lines';
  if(answer.every((v,i)=>v===solution[i])&&!done){
   done=true;drag=null;preview=false;
   cells.forEach((_,i)=>{state[i]=answer[i];renderCell(i)});
   board.classList.add('nono-solved');message.textContent=title+' complete!';
   if(reference){
    const art=new Image(30,30);art.src=reference;art.alt='';art.style.objectFit='contain';message.prepend(art);
   }
   root.querySelectorAll('[data-tool]').forEach(el=>el.disabled=true);
   playSound('win');finish(answer.join(''));
  }else if(matches>matched&&undo.length)playSound('line');
  matched=matches;
 }
 function remember(){
  if(undo.length>=180)undo.shift();
  undo.push(state.slice());
 }
 function paintCell(i,value){
  if(done||preview||state[i]===value)return;
  state[i]=value;renderCell(i);playSound(value?'mark':'clear');refresh();
 }
 function select(i,value){
  if(done||preview)return;
  remember();paintCell(i,state[i]===value?0:value);
 }
 tool('undo').onclick=()=>{
  if(!undo.length||preview||done)return;
  undo.pop().forEach((value,i)=>{state[i]=value;renderCell(i)});refresh();
 };
 tool('check').onclick=()=>{
  if(done||preview)return;
  let errors=0;
  state.forEach((v,i)=>{
   const wrong=!!v&&Math.max(0,v)!==solution[i];if(wrong)errors++;
   cells[i].classList.toggle('wrong',wrong);
  });
  message.textContent=errors?errors+' incorrect marks':'No mistakes so far';
  playSound(errors?'clear':'line');
 };
 tool('reset').onclick=()=>{
  if(done||preview)return;
  remember();state.fill(0);cells.forEach((_,i)=>renderCell(i));refresh();playSound('clear');
 };
 board.oncontextmenu=e=>e.preventDefault();
 board.onpointerdown=e=>{
  const button=e.target.closest('button');
  if(e.pointerType==='touch'&&root.closest('.zoom-board'))return;
  if(!button||!e.isPrimary||done||preview||e.button!==0&&e.button!==2)return;
  e.preventDefault();
  const i=Number(button.dataset.cell),value=e.button===2?-1:color;
  button.focus({preventScroll:true});board.setPointerCapture(e.pointerId);remember();
  drag={id:e.pointerId,previous:i,value:state[i]===value?0:value};paintCell(i,drag.value);
 };
 board.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const button=document.elementFromPoint(e.clientX,e.clientY)?.closest('.nonogram-cell');
  if(!button||!board.contains(button)){drag.previous=null;return}
  // Fill skipped cells on a fast horizontal or vertical brush stroke.
  const i=Number(button.dataset.cell),from=drag.previous,value=drag.value;
  drag.previous=i;
  if(from!==null&&i!==from&&(Math.floor(from/size)===Math.floor(i/size)||i%size===from%size)){
   const step=Math.sign(i-from)*(i%size===from%size?size:1);
   for(let at=from+step;at!==i;at+=step)paintCell(at,value);
  }
  paintCell(i,value);
 };
 board.onlostpointercapture=board.onpointercancel=board.onpointerup=()=>{drag=null};
 board.onclick=e=>{if((e.detail===0||e.pointerType==='touch'&&root.closest('.zoom-board'))&&e.target.matches('button'))select(Number(e.target.dataset.cell),color)};
 board.onfocusin=e=>{
  if(!e.target.matches('button'))return;
  cells[focus].tabIndex=-1;focus=Number(e.target.dataset.cell);cells[focus].tabIndex=0;
 };
 board.onkeydown=e=>{
  if(e.isComposing||e.altKey)return;
  const key=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){
   if(key==='z'&&!e.shiftKey){e.preventDefault();if(!e.repeat)tool('undo').click()}
   return;
  }
  if(e.repeat&&!key.startsWith('arrow')){e.preventDefault();return}
  if(key==='x'||key==='f'||key==='backspace')select(focus,key==='x'?-1:key==='f'?color:0);
  else if(Number(key)>0&&Number(key)<paint.length)choose(Number(key));
  else if(key.startsWith('arrow')){
   const next=focus+({arrowleft:-1,arrowright:1,arrowup:-size,arrowdown:size})[key];
   if(Math.abs(next-focus)!==1||Math.floor(next/size)===Math.floor(focus/size))cells[next]?.focus();
  }else return;
  e.preventDefault();
 };
 testing(root.querySelector('aside'),()=>{
  preview=!preview;cells.forEach((_,i)=>renderCell(i));refresh();return preview;
 },()=>{
  preview=false;solution.forEach((v,i)=>{state[i]=v;renderCell(i)});refresh();
 });
 choose(1);cells.forEach((_,i)=>renderCell(i));refresh();
}
