import {pieceSVG} from './pieces.js';
import {gdText} from '../gd-text.js';
import {ico} from '../icons.js';
import {rivals} from './rules.js';
import {setGameMusicActive} from '../game-music-focus.js';

const art='<div class="puzzle-art ghess-art" aria-hidden="true">'+pieceSVG('n','b')+pieceSVG('k','w')+'</div>';
const css=document.createElement('link');
css.rel='stylesheet';css.href='/owner/board.css';document.head.append(css);
function feature(difficulty,wallet){
 return `<div class="arcade-featured" data-feature="ghess"><div class="remix-preview arcade-featured-art">${art}
 <div class="remix-poster-copy"><small>Geometry Chess</small><h2>${gdText('Ghess!','gold')}</h2>
 <p>Play classic chess or race to five jump orbs. Choose a rival and set your clock.</p></div></div>
 <div class="arcade-launch"><div class="arcade-difficulties" role="group" aria-label="Choose a bot">
 ${Object.entries(rivals).map(([id,bot])=>`<button class="outline" data-arcade-difficulty="${id}" aria-pressed="${difficulty===id}"><img src="/assets/faces/${bot.art}.webp" alt=""><span>${gdText(bot.level)}<small>${bot.name}</small></span></button>`).join('')}</div>
 <button class="game-play-button primary" type="button" data-arcade-play aria-label="Play Ghess!">${ico('gamePlay')}${gdText('Play')}</button></div></div>`;
}
function open(options){
 const dialog=document.createElement('dialog');
 dialog.className='gh-sheet';dialog.setAttribute('aria-label','Ghess! Geometry Chess');
 dialog.innerHTML='<div class="gh-load">Setting the board…</div>';
 document.body.append(dialog);dialog.showModal();setGameMusicActive(dialog,true);
 dialog.addEventListener('close',()=>{setGameMusicActive(dialog,false);dialog.remove()},{once:true});
 import('./board.js').then(({mountBoard})=>{if(dialog.open)return mountBoard(dialog,options)}).catch(()=>{
  dialog.innerHTML='<div class="gh-load">Could not load the board. Reopen to retry. <button class="outline">Back</button></div>';
  dialog.querySelector('button').onclick=()=>dialog.close();
 });
 return dialog;
}
export const boardGame={id:'ghess',mode:'Geometry Chess',title:'Ghess!',accent:'#57f1ff',art,feature,open};
