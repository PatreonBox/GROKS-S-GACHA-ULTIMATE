// The signed-in game imports this entry for its normal Puzzle tile.
import {equippedCube} from '../cube-catalog.js';
import {pieceArt} from './pieces.js';
import {gdText} from '../gd-text.js';
import {ico} from '../icons.js';
import {rivals} from './rules.js';
import {setGameMusicActive} from '../game-music-focus.js';
import {lineup,portrait,isCreator,opponentGrid} from './roster.js';

const all=lineup(rivals);
for(const file of ['/ghess/board.css']){
 if(!document.querySelector('link[href="'+file+'"]')){
  const css=document.createElement('link');css.rel='stylesheet';css.href=file;document.head.append(css);
 }
}
const art=wallet=>'<div class="puzzle-art ghess-art" aria-hidden="true">'+pieceArt('n','b')+pieceArt('k','w',equippedCube(wallet||{}).kit)+'</div>';
let selected;
const remembered={bot:'normal',coach:'doggie'};
function picker(active){
 const kind=isCreator(active)?'coach':'bot';
 remembered[kind]=active;
 const tab=(key,label)=>'<button type="button" class="'+(key===kind?'primary':'outline')+'" data-gh-roster="'+key+'" aria-pressed="'+(key===kind)+'">'+gdText(label)+'</button>';
 return '<div class="gh-picker"><div class="gh-categories" role="group" aria-label="Opponents">'+tab('bot','Bots')+tab('coach','Coaches')+'</div>'+
  opponentGrid(all,active,true,(id,b)=>'<img alt="" src="'+portrait(id,b)+'">')+'</div>';
}
document.addEventListener('click',e=>{
 const tile=e.target.closest?.('[data-feature=ghess] .gh-picker button');
 if(!tile||tile.disabled)return;
 const kind=tile.dataset.ghRoster,id=kind?remembered[kind]:tile.dataset.arcadeDifficulty;
 if(!Object.hasOwn(all,id))return;
 e.preventDefault();e.stopPropagation();
 selected=id;
 if(kind){
  const feature=tile.closest('[data-feature=ghess]');
  tile.closest('.gh-picker').outerHTML=picker(id);
  feature.querySelector('[data-gh-roster="'+kind+'"]').focus({preventScroll:true});
 }else{
  remembered[isCreator(id)?'coach':'bot']=id;
  for(const button of tile.closest('.gh-bots').querySelectorAll('button'))button.setAttribute('aria-pressed',String(tile===button));
 }
},true);
function feature(difficulty,wallet){
 const active=selected||(Object.hasOwn(all,difficulty)?difficulty:'normal');
 return '<div class="arcade-featured" data-feature="ghess"><div class="remix-preview arcade-featured-art">'+art(wallet)+'<div class="remix-poster-copy"><small>Geometry Chess</small><h2>'+gdText('Ghess!','gold')+'</h2><p>Play for Gelo, practice with a coach or challenge a friend.</p></div></div><div class="arcade-launch">'+picker(active)+'<button class="game-play-button primary" type="button" data-arcade-play aria-label="Play Ghess!">'+ico('gamePlay')+gdText('Play')+'</button></div></div>';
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
