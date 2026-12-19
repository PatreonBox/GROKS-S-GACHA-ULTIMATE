import {center} from './trace.js';

// A single translucent path for each route. Use board coordinates so a
// board flip also flips notes, including the long leg of a robot's jump.
export function arrowPath(from,to,bottom){
 const [x,y]=center(from,bottom),[a,b]=center(to,bottom),dx=Math.abs(a-x),dy=Math.abs(b-y);
 const bend=dx*dy===20000;
 const cx=bend&&dx>dy?a:x,cy=bend&&dy>dx?b:y;
 const angle=Math.atan2(b-cy,a-cx),u=Math.cos(angle),v=Math.sin(angle);
 return '<g data-route="'+from+to+'"><path d="M'+x+' '+y+(bend?' L'+cx+' '+cy:'')+' L'+(a-30*u)+' '+(b-30*v)+'" fill="none" stroke="currentColor" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>'+
  '<path transform="translate('+(a-7*u)+' '+(b-7*v)+') rotate('+angle*180/Math.PI+')" d="M0 0L-34 -23 -28 0 -34 23Z" fill="currentColor"/></g>';
}
export function arrowTool(root,signal){
 let bottom='w',notes=new Set(),drag,drawing=false;
 function paint(){
  const board=root.querySelector('.gh-match .gh-board');
  if(!board)return;
  board.querySelector('.gh-arrows')?.remove();
  const paths=new Set(notes);
  if(drag?.to&&drag.from!==drag.to)paths.add(drag.from+drag.to);
  if(!paths.size)return;
  board.insertAdjacentHTML('beforeend','<svg aria-hidden="true" class="gh-arrows" viewBox="0 0 800 800">'+
   [...paths].map(path=>arrowPath(path.slice(0,2),path.slice(2,4),bottom)).join('')+'</svg>');
 }
 const at=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-sq]')?.dataset.sq;
 const listen=(type,fn)=>root.addEventListener(type,fn,{capture:true,signal});
 listen('contextmenu',e=>{if(e.target.closest('.gh-board'))e.preventDefault()});
 listen('pointerdown',e=>{
  const cell=e.target.closest('[data-sq]');
  if(!cell||!e.isPrimary)return;
  if(!drawing&&e.button!==2){if(notes.size){notes.clear();paint()}return}
  e.preventDefault();e.stopImmediatePropagation();cell.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,from:cell.dataset.sq};paint();
 });
 listen('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const sq=at(e);if(sq!==drag.to){drag.to=sq;paint()}
 });
 listen('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  e.stopImmediatePropagation();e.preventDefault();
  const to=at(e),key=drag.from+to;
  if(to===drag.from){notes.clear();root.dispatchEvent(new Event('gh-cancel-plans'))}
  else if(to){if(notes.has(key))notes.delete(key);else if(notes.size<20)notes.add(key)}
  drag=null;paint();
 });
 listen('pointercancel',()=>{drag=null;paint()});
 return {
  show(side){bottom=side;paint()},
  clear(){notes.clear();drag=null;paint()},
  reset(){drawing=false;this.clear()},
  toggle(){drawing=!drawing;root.querySelector('[data-draw]')?.setAttribute('aria-pressed',String(drawing));return drawing},
  get drawing(){return drawing}
 };
}

// Reuse one local Lite engine across a growing, server-confirmed move list.
// Never request a live engine on a human board. A final review owns its own worker.
export function liveReview(paint,onGrade){
 let gameId,controller,pending,running=false,engine,lines,grades=[],failed=false;
 function stop(){
  controller?.abort();engine?.dispose();controller=engine=pending=gameId=null;
  grades=[];lines=new Map();running=failed=false;
 }
 async function run(signal){
  running=true;
  try{
   const mod=await import('/ghess/coach.js');
   if(signal.aborted)return;
   while(pending&&!signal.aborted){
    const game=pending;pending=null;
    const record=mod.practiceRecord(game);
    record.lines=lines;
    record.grades=record.grades.map((grade,i)=>grades[i]||grade);
    grades=record.grades;paint();
    await mod.evaluate(record,signal,i=>{
     if(signal.aborted)return;
     paint();
     onGrade?.(game,i,record.grades[i]);
    },()=>{
     if(!engine)engine=mod.practiceEngine(signal);
     return engine;
    });
   }
  }catch{
   if(signal.aborted)return;
   engine?.dispose();engine=null;failed=true;paint();
  }finally{if(!signal.aborted)running=false}
 }
 return {
  update(g,on){
   if(!on||!g||g.opponent||g.end){stop();return}
   if(g.id!==gameId){stop();gameId=g.id;controller=new AbortController()}
   if(!g.moves.length||g.moves.length===grades.length&&!failed)return;
   pending=g;failed=false;
   if(!running)void run(controller.signal);
  },
  stop,
  get grades(){return grades},get failed(){return failed}
 };
}
