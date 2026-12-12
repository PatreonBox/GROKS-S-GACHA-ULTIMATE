import {ico} from './icons.js';
import {nonogramCategories,nonogramClues,nonogramPuzzle,nonogramPuzzleCount,nonogramSizes} from './puzzle-nonogram-data.js';

const unknown=0,fill=1,cross=2;
const cellStates=['unknown','fill','cross'];
const cellLabels=['unmarked','filled','marked empty'];

function clueMarkup(counts){
 return counts.map(count=>'<span aria-hidden="true">'+count+'</span>').join('');
}

function boardMarkup(puzzle){
 const {size,rows,columns}=puzzle;
 const splits=size>5;
 const rowClueSlots=Math.max(...rows.map(row=>row.length));
 const columnClueSlots=Math.max(...columns.map(column=>column.length));
 const rowMarkup=rows.map((clue,row)=>{
  const cells=columns.map((_,column)=>{
   const xEdge=splits&&column!==0&&column%5===0?' is-group-edge-x':'';
   const yEdge=splits&&row!==0&&row%5===0?' is-group-edge-y':'';
   const index=row*size+column;
   return '<div role="gridcell" class="nonogram-gridcell'+xEdge+yEdge+'"><button type="button" class="puzzle-cell nonogram-cell" data-cell="'+index+'" tabindex="'+(index===0?'0':'-1')+'" style="--nonogram-delay:'+((row+column)*11)+'ms"></button></div>';
  }).join('');
  return '<div role="row" class="nonogram-grid-row"><div role="rowheader" class="nonogram-row-clue" aria-label="Row '+(row+1)+' clues: '+clue.join(', ')+'">'+clueMarkup(clue)+'</div>'+cells+'</div>';
 }).join('');
 const columnMarkup=columns.map((clue,index)=>'<div role="columnheader" class="nonogram-col-clue" aria-label="Column '+(index+1)+' clues: '+clue.join(', ')+'">'+clueMarkup(clue)+'</div>').join('');
 return '<div class="nonogram-board" role="grid" aria-label="'+size+' by '+size+' Nonogram" style="--nonogram-size:'+size+';--nonogram-max:'+Math.min(650,size*58+60)+'px;--nonogram-row-slots:'+rowClueSlots+';--nonogram-col-slots:'+columnClueSlots+'"><div role="row" class="nonogram-grid-row"><div role="gridcell" class="nonogram-corner" aria-label="Puzzle size">'+size+'×'+size+'</div>'+columnMarkup+'</div>'+rowMarkup+'</div>';
}

export function mountNonogram(root,{difficulty,playSound=()=>{}}){
 const size=nonogramSizes[difficulty];
 const games=new Map();
 const listeners=new AbortController();
 const listen=(node,type,handler)=>node.addEventListener(type,handler,{signal:listeners.signal});
 let mode=fill,puzzle,state,board,cells,rowClues,colClues,focusIndex=0;

 root.innerHTML='<div class="puzzle-play-layout nonogram-layout">'+
  '<aside class="puzzle-help">'+
  '<h3>'+ico('info')+' How to play</h3>'+
  '<p>Fill connected groups of squares to match the clues and reveal hidden pixel art.</p>'+
  '<p>For a clue like <strong>3 1</strong>, fill three squares together, leave at least one gap, then fill one more. A <strong>0</strong> means the line stays empty.</p>'+
  '<p>Tap to use the selected tool. Right-click to cross out a cell. Select an active mark again to erase it.</p>'+
  '<p>Use arrow keys to move between cells, <kbd>F</kbd> to fill, <kbd>X</kbd> to cross out, and <kbd>Backspace</kbd> to erase.</p>'+
  '</aside>'+
  '<section class="puzzle-playfield nonogram-playfield">'+
  '<div class="puzzle-controls nonogram-tools">'+
  '<label><span>Category</span><select class="puzzle-choice nonogram-category">'+Object.entries(nonogramCategories).map(([key,{label}])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></label>'+
  '<label><span>Puzzle</span><select class="puzzle-choice nonogram-puzzle">'+Array.from({length:nonogramPuzzleCount},(_,index)=>'<option value="'+index+'">Puzzle '+(index+1)+'</option>').join('')+'</select></label>'+
  '<button type="button" class="outline nonogram-zoom" aria-label="Bigger tiles" aria-pressed="false">'+ico('zoomIn')+' <span>Bigger tiles</span></button>'+
  '</div>'+
  '<div class="puzzle-controls nonogram-tools">'+
  '<button type="button" class="outline" data-nonogram-mode="fill" aria-pressed="true"><span class="nonogram-tool-swatch" aria-hidden="true"></span> Fill</button>'+
  '<button type="button" class="outline" data-nonogram-mode="cross" aria-label="Cross out" aria-pressed="false">'+ico('cross')+' Cross</button>'+
  '<button type="button" class="outline nonogram-undo" disabled>Undo</button>'+
  '<button type="button" class="outline nonogram-check">'+ico('check')+' Check</button>'+
  '<button type="button" class="outline nonogram-restart">'+ico('retry')+' Reset</button>'+
  '</div>'+
  '<div class="nonogram-feedback">'+
  '<span class="nonogram-status" role="status"></span>'+
  '<span class="nonogram-lines"></span>'+
  '</div>'+
  '<div class="nonogram-viewport"></div>'+
  '</section></div>';

 const category=root.querySelector('.nonogram-category');
 const number=root.querySelector('.nonogram-puzzle');
 const viewport=root.querySelector('.nonogram-viewport');
 const status=root.querySelector('.nonogram-status');
 const lines=root.querySelector('.nonogram-lines');
 const undoButton=root.querySelector('.nonogram-undo');
 const checkButton=root.querySelector('.nonogram-check');
 const zoom=root.querySelector('.nonogram-zoom');
 const modeButtons=root.querySelectorAll('[data-nonogram-mode]');

 function updateCell(index){
  const button=cells[index];
  const value=state.marks[index];
  button.dataset.state=cellStates[value];
  button.setAttribute('aria-label','Row '+(Math.floor(index/size)+1)+', column '+(index%size+1)+', '+cellLabels[value]);
 }

 function lineMatches(indices,expected){
  return nonogramClues(indices.map(index=>state.marks[index]===fill)).join(',')===expected.join(',');
 }

 function updateClues(){
  let matched=0;
  rowClues.forEach((node,row)=>{
   const match=lineMatches(puzzle.columns.map((_,column)=>row*size+column),puzzle.rows[row]);
   node.classList.toggle('is-complete',match);
   matched+=Number(match);
  });
  colClues.forEach((node,column)=>{
   const match=lineMatches(puzzle.rows.map((_,row)=>row*size+column),puzzle.columns[column]);
   node.classList.toggle('is-complete',match);
   matched+=Number(match);
  });
  lines.textContent=matched+' / '+size*2+' lines match';
 }

 function showSolved(animate=false){
  board.classList.add('is-solved');
  const categoryArt=nonogramCategories[category.value];
  cells.forEach((button,index)=>{
   button.setAttribute('aria-disabled','true');
   if(puzzle.art[index]==='+')button.classList.add('nonogram-accent');
  });
  undoButton.disabled=checkButton.disabled=true;
  status.innerHTML='<img src="'+categoryArt.icon+'" alt=""> <strong>'+puzzle.title+' revealed!</strong>';
  if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const solvedBoard=board;
   const burst=document.createElement('span');
   burst.className='nonogram-burst';
   burst.setAttribute('aria-hidden','true');
   burst.innerHTML=Array.from({length:14},(_,index)=>{
    const angle=index*2*Math.PI/14,radius=26+(index%4)*11;
    const x=Math.round(Math.cos(angle)*radius),y=Math.round(Math.sin(angle)*radius);
    return '<i style="--nonogram-px:'+x+'px;--nonogram-py:'+y+'px"></i>';
   }).join('');
   listen(burst,'animationend',event=>{
    if(event.target!==burst)return;
    burst.remove();
    solvedBoard.classList.remove('is-revealing');
   });
   solvedBoard.classList.add('is-revealing');
   solvedBoard.append(burst);
  }
 }

 function start(reset=false){
  const key=category.value+':'+number.value;
  puzzle=nonogramPuzzle(difficulty,category.value,Number(number.value));
  if(reset||!games.has(key))games.set(key,{marks:new Uint8Array(size*size),history:[],solved:false});
  state=games.get(key);
  viewport.innerHTML=boardMarkup(puzzle);
  viewport.scrollTo(0,0);
  board=viewport.querySelector('.nonogram-board');
  board.style.setProperty('--nonogram-color',nonogramCategories[category.value].color);
  cells=[...board.querySelectorAll('.nonogram-cell')];
  rowClues=[...board.querySelectorAll('.nonogram-row-clue')];
  colClues=[...board.querySelectorAll('.nonogram-col-clue')];
  focusIndex=0;
  cells.forEach((_,index)=>updateCell(index));
  updateClues();
  undoButton.disabled=!state.history.length;
  checkButton.disabled=false;
  status.textContent='Match the clues to reveal the picture.';
  if(state.solved)showSolved();
 }

 function focusCell(index,moveFocus=false){
  cells[focusIndex].tabIndex=-1;
  cells[index].tabIndex=0;
  focusIndex=index;
  if(moveFocus)cells[index].focus();
 }

 function assign(index,value){
  if(state.solved)return;
  const before=state.marks[index];
  const next=value===before?unknown:value;
  if(next===before)return;
  state.history.push({index,before});
  state.marks[index]=next;
  undoButton.disabled=false;
  status.textContent='Match the clues to reveal the picture.';
  updateCell(index);
  updateClues();
  if(state.marks.every((mark,i)=>(mark===fill)===puzzle.solution[i])){
   state.solved=true;
   showSolved(true);
   playSound('win');
  }else playSound(next===unknown?'clear':'mark');
 }

 function getCell(target){
  return target.closest('.nonogram-cell');
 }

 listen(viewport,'click',event=>{
  const cell=getCell(event.target);
  if(!cell)return;
  const index=Number(cell.dataset.cell);
  focusCell(index);
  assign(index,mode);
 });

 listen(viewport,'contextmenu',event=>{
  const cell=getCell(event.target);
  if(!cell)return;
  event.preventDefault();
  const index=Number(cell.dataset.cell);
  focusCell(index);
  assign(index,cross);
 });

 listen(viewport,'keydown',event=>{
  const cell=getCell(event.target);
  if(!cell||event.altKey||event.ctrlKey||event.metaKey)return;
  const index=Number(cell.dataset.cell);
  const row=Math.floor(index/size),column=index%size;
  const key=event.key.toLowerCase();
  const neighbors={arrowleft:column>0?index-1:index,arrowright:column<size-1?index+1:index,
   arrowup:row>0?index-size:index,arrowdown:row<size-1?index+size:index,home:row*size,end:(row+1)*size-1};
  const shortcuts={f:fill,x:cross,backspace:unknown,delete:unknown};
  if(Object.hasOwn(neighbors,key)){
   event.preventDefault();
   focusCell(neighbors[key],true);
  }else if(Object.hasOwn(shortcuts,key)){
   event.preventDefault();
   if(!event.repeat)assign(index,shortcuts[key]);
  }
 });

 for(const button of modeButtons)listen(button,'click',()=>{
  mode=button.dataset.nonogramMode==='fill'?fill:cross;
  for(const option of modeButtons)option.setAttribute('aria-pressed',String(option===button));
 });

 listen(category,'change',()=>{number.value='0';start();});
 listen(number,'change',()=>start());
 listen(zoom,'click',()=>{
  const enlarged=viewport.classList.toggle('is-zoomed');
  zoom.setAttribute('aria-pressed',String(enlarged));
  const label=enlarged?'Fit tiles':'Bigger tiles';
  zoom.setAttribute('aria-label',label);
  zoom.querySelector('span').textContent=label;
 });
 listen(root.querySelector('.nonogram-restart'),'click',()=>{start(true);playSound('clear');});
 listen(undoButton,'click',()=>{
  const last=state.history.pop();
  if(!last)return;
  state.marks[last.index]=last.before;
  updateCell(last.index);
  updateClues();
  status.textContent='Match the clues to reveal the picture.';
  undoButton.disabled=!state.history.length;
  playSound('clear');
 });
 listen(checkButton,'click',()=>{
  const mistakes=state.marks.reduce((count,mark,index)=>count+Number(mark!==unknown&&((mark===fill)!==puzzle.solution[index])),0);
  status.textContent=mistakes?mistakes+' '+(mistakes===1?'mark needs':'marks need')+' another look.':'Your marks fit the clues so far.';
  playSound(mistakes?'error':'reveal');
 });
 start();

 return ()=>{
  listeners.abort();
  root.replaceChildren();
 };
}
