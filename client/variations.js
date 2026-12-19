import {Chess} from 'chess.js';

// Variations are local to a single ply. No game command or engine result
// is ever issued or changed by experimenting on this board.
export function explore({stage,render,explanation,restore}){
 let base,board,drag,selected,promotion,legal=[],at=0;
 const line=[];
 const square=t=>t?.closest('[data-square]')?.dataset.square;
 const names={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
 function select(sq){
  selected=sq;legal=sq?board.moves({square:sq,verbose:true}):[];
  const grid=stage.querySelector('.gh-board');
  if(!grid)return;
  grid.removeAttribute('aria-hidden');grid.setAttribute('role','group');
  grid.setAttribute('aria-label','Move a piece to explore a line');
  for(const tile of grid.querySelectorAll('[data-square]')){
   const dest=tile.dataset.square,m=legal.find(m=>m.to===dest),piece=board.get(dest);
   tile.classList.toggle('gh-selected',sq===dest);
   tile.classList.toggle('gh-target',!!m&&!m.captured);
   tile.classList.toggle('gh-capture',!!m&&!!m.captured);
   tile.setAttribute('role','button');
   tile.setAttribute('aria-label',dest+(piece?' '+(piece.color==='w'?'White ':'Black ')+names[piece.type]:''));
   tile.tabIndex=m||piece?.color===board.turn()?0:-1;
  }
 }
 function repaint(){
  stage.innerHTML=render({...base,fen:board.fen(),orbs:[]},line[at-1],-1);
  delete stage.dataset.index;
  stage.style.setProperty('--grade','#ce9aff');
  const turn=board.isCheckmate()?'Checkmate':board.isDraw()?'Draw':(board.turn()==='w'?'White':'Black')+' to move'+(board.inCheck()?' · Check':'');
  stage.setAttribute('aria-label','Variation · '+turn);
  select(null);
  explanation.innerHTML='<div class="gh-line"><b>Variation</b><button type="button" data-step="-1">Undo</button><button type="button" data-step="1">Redo</button><button type="button" data-reset-line>Back to game</button></div><p></p>';
  const text=line.slice(0,at).map((m,i)=>m.color==='w'?m.before.split(' ')[5]+'. '+m.san:i?m.san:m.before.split(' ')[5]+'… '+m.san);
  explanation.querySelector('p').textContent=(text.length>5?'… ':'')+text.slice(-5).join(' ')+(at?'  ·  ':'')+turn;
  for(const button of explanation.querySelectorAll('[data-step]')){
   const dir=Number(button.dataset.step);
   button.disabled=dir<0?!at:at===line.length;
   button.onclick=()=>{
    if(dir<0){board.undo();at--}else board.move(line[at++]);
    repaint();
   };
  }
  explanation.querySelector('[data-reset-line]').onclick=restore;
 }
 function commit(m){
  promotion=null;
  const actual=board.move({from:m.from,to:m.to,promotion:m.promotion});
  line.splice(at++,Infinity,actual);
  repaint();
 }
 function play(to){
  if(!board||promotion)return;
  const choices=legal.filter(m=>m.to===to);
  if(choices.length===1)return commit(choices[0]);
  if(choices.length){
   promotion=document.createElement('div');promotion.className='gh-choose';
   for(const m of choices){
    const b=document.createElement('button');b.type='button';b.textContent=names[m.promotion];b.onclick=()=>commit(m);promotion.append(b);
   }
   const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';
   cancel.onclick=()=>{promotion.remove();promotion=null;select(null)};
   promotion.append(cancel);stage.append(promotion);promotion.firstChild.focus();return;
  }
  select(selected!==to&&board.get(to)?.color===board.turn()?to:null);
 }
 function stop(){
  if(!drag)return;
  drag.ghost?.remove();drag.source?.classList.remove('gh-lifted');drag=null;
 }
 stage.onpointerdown=e=>{
  const sq=square(e.target);
  if(!board||!sq||promotion||drag||e.button!==0||!e.isPrimary)return;
  e.preventDefault();stage.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,sq,source:board.get(sq)?.color===board.turn()?e.target.closest('[data-square]').querySelector('.gh-man'):null};
 };
 stage.onpointermove=e=>{
  if(e.pointerId!==drag?.id||!drag.source)return;
  if(!drag.ghost){
   if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<5)return;
   select(drag.sq);
   const ghost=drag.ghost=drag.source.cloneNode(true),size=drag.source.parentElement.getBoundingClientRect().width;
   ghost.classList.add('gh-drag');ghost.style.width=size+'px';ghost.style.height=size+'px';
   drag.source.classList.add('gh-lifted');stage.append(ghost);
  }
  drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
 };
 stage.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  const target=document.elementFromPoint(e.clientX,e.clientY);
  const sq=stage.contains(target)&&square(target),moved=!!drag.ghost,start=drag.sq;
  stop();
  if(sq&&(moved?sq!==start:sq===start))play(sq);else select(null);
 };
 stage.onlostpointercapture=stage.onpointercancel=stop;
 stage.onkeydown=e=>{
  const sq=square(e.target);
  if(sq&&['Enter',' '].includes(e.key)){e.preventDefault();play(sq);stage.querySelector('[data-square="'+sq+'"]')?.focus({preventScroll:true})}
 };
 return {
  get active(){return !!(line.length||promotion)},
  frame(frame){if(frame&&base!==frame){base=frame;board=new Chess(frame.fen);select(null)}},
  reset(){stop();promotion?.remove();base=board=promotion=selected=null;legal=[];line.length=at=0;delete stage.dataset.index}
 };
}

