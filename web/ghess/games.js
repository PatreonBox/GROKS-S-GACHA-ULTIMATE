// The signed-in game imports this entry for its normal Puzzle tile.
import {equippedCube} from '../cube-catalog.js';
import {pieceArt} from './pieces.js';
import {gdText} from '../gd-text.js';
import {ico} from '../icons.js';
import {rivals} from './rules.js';
import {setGameMusicActive} from '../game-music-focus.js';
import {lineup,portrait,isCreator} from './roster.js';

const all=lineup(rivals);
for(const file of ['/ghess/board.css']){
 if(!document.querySelector('link[href="'+file+'"]')){
  const css=document.createElement('link');css.rel='stylesheet';css.href=file;document.head.append(css);
 }
}
const art=wallet=>'<div class="puzzle-art ghess-art" aria-hidden="true">'+pieceArt('n','b')+pieceArt('k','w',equippedCube(wallet||{}).kit)+'</div>';
let selected;
document.addEventListener('click',e=>{
 const tile=e.target.closest?.('[data-feature=ghess] .gh-bots [data-arcade-difficulty]');
 if(!tile||tile.disabled||!Object.hasOwn(all,tile.dataset.arcadeDifficulty))return;
 e.preventDefault();e.stopPropagation();
 selected=tile.dataset.arcadeDifficulty;
 for(const button of tile.closest('.gh-bots').querySelectorAll('button'))button.setAttribute('aria-pressed',String(tile===button));
},true);
function feature(difficulty,wallet){
 const active=selected||difficulty;
 const cards=Object.entries(all).map(([id,b])=>'<button type="button" class="outline" data-arcade-difficulty="'+id+'" aria-pressed="'+(active===id)+'" aria-label="'+b.level+'"><img alt="" src="'+portrait(id,b)+'"><span><strong>'+b.level+'</strong><small>'+(isCreator(id)?b.rating+' Elo':b.range.join('–'))+'</small></span></button>').join('');
 return '<div class="arcade-featured" data-feature="ghess"><div class="remix-preview arcade-featured-art">'+art(wallet)+'<div class="remix-poster-copy"><small>Geometry Chess</small><h2>'+gdText('Ghess!','gold')+'</h2><p>Practice against seven creator bots, challenge a friend or find a match.</p></div></div><div class="arcade-launch"><div class="arcade-difficulties gh-bots" role="group" aria-label="Choose a bot">'+cards+'</div><button class="game-play-button primary" type="button" data-arcade-play aria-label="Play Ghess!">'+ico('gamePlay')+gdText('Play')+'</button></div></div>';
}
const boardModule='./board.js';
function open(options){
 const d=document.createElement('dialog');d.className='gh-sheet';d.setAttribute('aria-label','Ghess! Geometry Chess');
 d.innerHTML='<div class="gh-load">Setting the board…</div>';
 document.body.append(d);d.showModal();setGameMusicActive(d,true);
 d.addEventListener('close',()=>{setGameMusicActive(d,false);d.remove()},{once:true});
 import(boardModule).then(m=>d.open&&m.mountBoard(d,{...options,difficulty:selected||options.difficulty})).catch(e=>{
  if(!d.open)return;
  d.innerHTML='<div class="gh-load">Could not open Ghess. Check your sign-in and connection. <button class="outline">Back</button></div>';d.querySelector('button').onclick=()=>d.close();
  console.warn('Ghess unavailable',e);
 });
 return d;
}
export const boardGame={id:'ghess',mode:'Geometry Chess',title:'Ghess!',accent:'#57f1ff',art,feature,open,allows:id=>Object.hasOwn(all,id)};
