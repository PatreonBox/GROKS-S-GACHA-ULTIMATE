import {reviewRecord,evaluate} from './game-analysis.js';
import {squares} from '../web/ghess/board-view.js';
import {pieceArt} from '../web/ghess/pieces.js';
import {annotations} from '../web/ghess/notation.js';
import {clocks,rivals} from '../web/ghess/rules.js';

const dialog=document.querySelector('.gh-sheet'),root=dialog.querySelector('.gh-content');
const title=document.querySelector('[data-outcome]');
const side=v=>v==='w'?'White':'Black';
const glyph=(key,_,kit)=>'<span class="gh-man" data-piece="'+key+'">'+pieceArt(key[1],key[0],kit)+'</span>';
window.addEventListener('hashchange',()=>location.reload());
async function load(){
 const code=location.hash.slice(1);
 if(!/^[a-f0-9-]{36}$/.test(code))throw Error('missing');
 const response=await fetch('/api/game?view=ghess-review&code='+code,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error(response.status===404?'missing':'network');
 const {match,deep,lines}=await response.json();
 match.id=code;
 const record=reviewRecord(match,deep);
 // Reuse the exact analysis sent by the player. The viewer never downloads
 // the engine, calls a game command or submits another player's position.
 await evaluate(record,new AbortController().signal,()=>{},()=>({
  ready(){},close(){},
  search(prefix){
   const row=lines[prefix.length];
   if(!row)throw Error('incomplete');
   return row.map(([cp,...pv])=>({cp,pv}));
  }
 }));
 const result=match.end.winner?side(match.end.winner)+' wins':'Draw';
 title.textContent=result+' · '+match.end.reason;
 const summary=clocks[match.clock][0]+' '+match.clock+' · '+(match.bot?rivals[match.bot.level].level+' bot as '+side(match.bot.side):'Multiplayer');
 let bottom='w';
 const view=annotations(dialog,{record,summary,link:location.href,flip(){bottom=bottom==='w'?'b':'w'}});
 view.review(match,root,0,(frame,last,index)=>squares({theme:'gd',match,glyph},bottom,true,frame,last,index));
}
load().catch(err=>{
 const missing=err.message==='missing';
 root.innerHTML='<div class="gh-load" role="alert"><strong></strong><p></p><a class="play-gdk" href="/">Play GDK</a></div>';
 root.querySelector('strong').textContent=missing?'Review unavailable':'Review could not load';
 root.querySelector('p').textContent=missing?'Ask the player to send the full review link.':'Check your connection and reload the page.';
});
