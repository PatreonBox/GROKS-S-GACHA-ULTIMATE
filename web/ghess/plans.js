// A plan is a guess at the position after the opponent plays. Check geometry
// here, then use the actual legal moves from chess.js before committing a ply.
export function planMove(board,side,from,to,rights='KQkq',queued=[]){
 const man=board[from];
 if(!man||man[0]!==side||from===to||!/^[a-h][1-8]$/.test(to))return;
 const dx=Math.abs(from.charCodeAt(0)-to.charCodeAt(0)),dy=+to[1]-+from[1],h=Math.abs(dy);
 const dir=side==='w'?1:-1,home=side==='w'?'1':'8',p=man[1],jump=dy*dir;
 const castle=p==='k'&&from==='e'+home&&h===0&&dx===2;
 const shape={
  p:jump===1&&dx<=1||jump===2&&!dx&&from[1]===(side==='w'?'2':'7'),
  n:dx*h===2,b:dx===h,r:!dx||!h,q:!dx||!h||dx===h,k:Math.max(dx,h)===1||castle
 };
 if(!shape[p])return;
 if(castle){
  const short=to[0]==='g',rook=(short?'h':'a')+home,key=short?'k':'q';
  if(!rights.includes(side==='w'?key.toUpperCase():key)||board[rook]!==side+'r'||
    queued.some(m=>m.from===rook||m.man===side+'k'))return;
  if([...(short?'fg':'bcd')].some(file=>board[file+home]?.[0]===side))return;
 }
 // A future capture can remove an enemy blocker, but our own pieces
 // must already be out of the way in the projected position.
 if('rbq'.includes(p)||p==='p'&&jump===2){
  const step=Math.sign(to.charCodeAt(0)-from.charCodeAt(0));
  for(let i=1;i<Math.max(dx,h);i++){
   const sq=String.fromCharCode(from.charCodeAt(0)+step*i)+(Number(from[1])+Math.sign(dy)*i);
   if(board[sq]?.[0]===side)return;
  }
 }
 // Friendly pieces might be captured next. Recaptures can be queued by drag.
 if(board[to]===side+'k')return;
 if(p==='p'&&!dx&&board[to]?.[0]===side)return;
 return {from,to,man,...(p==='p'&&to[1]===(side==='w'?'8':'1')?{promotion:'q'}:{})};
}
export function preview(board,plans){
 const out={...board};
 for(const {from,to,man,promotion} of plans){
  if(man[1]==='k'&&Math.abs(from.charCodeAt(0)-to.charCodeAt(0))===2){
   const right=to[0]==='g',r=from[1];
   delete out[(right?'h':'a')+r];out[(right?'f':'d')+r]=man[0]+'r';
  }
  if(man[1]==='p'&&from[0]!==to[0]&&!out[to]&&from[1]===(man[0]==='w'?'5':'4')){
   const captured=to[0]+from[1];
   if(out[captured]===(man[0]==='w'?'bp':'wp'))delete out[captured];
  }
  delete out[from];out[to]=promotion?man[0]+promotion:man;
 }
 return out;
}
export function nextPlan(plans,board,legal){
 if(!plans.length)return;
 const m=plans.shift();
 if(m.man===board[m.from]&&legal.includes(m.from+m.to+(m.promotion||'')))return m;
 plans.length=0;
}
export function paintPlans(cells,plans){
 for(const b of cells.values()){
  delete b.dataset.plan;delete b.dataset.planned;
  b.querySelector('.gh-order')?.remove();
 }
 plans.forEach(({from,to},i)=>{
  cells.get(from).dataset.planned='from';
  const goal=cells.get(to);goal.dataset.planned='to';goal.dataset.plan=String(i+1);
  let n=goal.querySelector('.gh-order');
  if(!n){n=document.createElement('span');n.className='gh-order';goal.append(n)}
  n.textContent+=(n.textContent?'·':'')+(i+1);
 });
}
