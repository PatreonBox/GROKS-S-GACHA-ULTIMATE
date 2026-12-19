import {explore} from './variations.js';
import {creators,portrait} from '../web/ghess/roster.js';
import {reviewRecord,evaluate,stockfish} from './game-analysis.js';
import {squares} from '../web/ghess/board-view.js';
import {pieceArt} from '../web/ghess/pieces.js';
import {annotations} from '../web/ghess/notation.js';
import {clocks,rivals} from '../web/ghess/rules.js';

const dialog=document.querySelector('.gh-sheet'),root=dialog.querySelector('.gh-content');
dialog.explore=explore;
dialog.ghPortrait=id=>portrait(id,creators[id]||rivals[id]||{art:'hard'});
const title=document.querySelector('[data-outcome]');
const side=v=>v==='w'?'White':'Black';
const glyph=(key,_,kit)=>'<span class="gh-man" data-piece="'+key+'">'+pieceArt(key[1],key[0],kit)+'</span>';
window.addEventListener('hashchange',()=>location.reload());
async function load(){
 const shared=location.pathname.startsWith('/ghess/play/review/');
 const code=shared?location.pathname.split('/').pop():location.hash.slice(1);
 const privateView=!shared&&/^report-[1-9]\d*$/.test(code);
 if(!privateView&&!/^[a-f0-9-]{36}$/.test(code))throw Error('missing');
 const response=await fetch(privateView?'/api/game?view=fair-play':shared?'/ghess/play/snapshot/'+code:'/api/game?view=ghess-review&code='+code,{
  ...(privateView?{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'game',id:Number(code.slice(7))})}:{credentials:'omit'}),
  cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error(privateView?'private':response.status===404?'missing':'network');
 const {match,deep,lines,reason,reporter,target}=await response.json();
 match.id=code;
 const pending=!match.end;
 if(privateView){
  const details=document.createElement('dialog');details.className='gh-sub';
  details.innerHTML='<h3>Player report</h3><p></p><small></small><form method="dialog"><button>Close</button></form>';
  details.querySelector('p').textContent=reason;
  const other=match.side==='w'?'b':'w';
  details.querySelector('small').textContent='Reporter  ·  '+match.players[match.side].name+'  ('+reporter+')\nReported  ·  '+match.players[other].name+'  ('+target+')';
  details.querySelector('small').style.whiteSpace='pre-line';
  details.style.overflowWrap='anywhere';
  dialog.append(details);
  const b=document.createElement('button');b.type='button';b.textContent='Report #'+code.slice(7);b.className='play-gdk';
  b.onclick=()=>details.showModal();title.before(b);
  if(!match.moves.length){
   title.textContent='Private report';
   root.textContent='No moves were played before the report. Reload after the game ends to see the final position.';details.showModal();return;
  }
  if(pending)match.end={reason:'In progress'};
 }
 const record=reviewRecord(match,deep);
 // Reuse the exact analysis sent by the player. The viewer never downloads
 // the engine, calls a game command or submits another player's position.
 if(!privateView)await evaluate(record,new AbortController().signal,()=>{},()=>({
  ready(){},close(){},
  search(prefix){
   const row=lines[prefix.length];
   if(!row)throw Error('incomplete');
   return row.map(([cp,...pv])=>({cp,pv}));
  }
 }));
 const result=pending?'Reported position':match.end.winner?side(match.end.winner)+' wins':'Draw';
 title.textContent=result+' · '+match.end.reason;
 const summary=clocks[match.clock][0]+' '+match.clock+' · '+(match.bot?(rivals[match.bot.level]||creators[match.bot.level]).level+' bot as '+side(match.bot.side):'Multiplayer');
 let bottom='w';
 const view=annotations(dialog,{record,summary,private:privateView,pending,link:location.href,flip(){bottom=bottom==='w'?'b':'w'}});
 view.review(match,root,0,(frame,last,index)=>squares({theme:'gd',match,glyph},bottom,true,frame,last,index));
 if(privateView){
  const status=root.querySelector('[data-engine]');
  if(pending){status.textContent='In progress · Reload after the game';return}
  try{
   await evaluate(record,new AbortController().signal,i=>view.repaint(i),(signal,deep)=>stockfish(signal,deep,{source:'/ghess/play/analysis/stockfish-18-lite-single.js'}));
  }catch{status.textContent='Analysis unavailable · Replay only'}
 }
}
load().catch(err=>{
 const missing=err.message==='missing'||err.message==='private';
 root.innerHTML='<div class="gh-load" role="alert"><strong></strong><p></p><a class="play-gdk" href="/">Play GDK</a></div>';
 root.querySelector('strong').textContent=missing?'Review unavailable':'Review could not load';
 root.querySelector('p').textContent=err.message==='private'?'Sign in as the game owner to open this report.':missing?'Ask the player to send the full review link.':'Check your connection and reload the page.';
});
