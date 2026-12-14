import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {games,songs,selection,chooseSong,songName,defaultLabel} from './soundtracks.js';

export const libraryButton=`<button type="button" data-open-songs class="outline music-folder"><span aria-hidden="true"></span>${gdText('Music Library')}</button>`;
export function openSongs(mode='menu',owner){
 const dialog=document.createElement('dialog');
 dialog.className='song-picker gd-list-board';
 dialog.setAttribute('aria-label','Music Library');
 dialog.innerHTML=`<div class="gi-top"><span class="song-folder"></span><h2>${gdText('Music Library','gold')}</h2><button class="iconbtn" aria-label="Close music library">${ico('x')}</button></div>
  <div class="song-filters"><label>Game<select data-mode></select></label><label>Genre<select data-genre></select></label></div>
  <div class="song-current"></div><div class="song-choices"></div>
  <div class="song-list" aria-label="Soundtracks"></div>
  <p role="status">Choose a track to loop in this game. Changes save on this device.</p>`;
 const q=s=>dialog.querySelector(s),game=q('[data-mode]'),filter=q('[data-genre]'),list=q('.song-list');
 for(const [id,title] of Object.entries(games))game.add(new Option(title,id));
 game.value=mode;
 const genres=[...new Set(songs.map(s=>s.genre))];
 filter.add(new Option('All genres',''));for(const name of genres)filter.add(new Option(name,name));
 function sync(){
  const selected=selection(game.value);
  q('.song-current').textContent='Selected · '+songName(game.value);
  for(const b of dialog.querySelectorAll('[data-song-id]')){
   const on=b.dataset.songId===selected;
   b.setAttribute('aria-pressed',String(on));
   b.querySelector('i').innerHTML=on?ico('check'):'';
  }
 }
 function draw(){
  const option=(id,title)=>`<button type="button" data-song-id="${id}">${title}<i></i></button>`;
  q('.song-choices').innerHTML=option('default',gdText('Default')+'<small>'+defaultLabel(game.value)+'</small>')+option('off',gdText('Off'));
  list.innerHTML=genres.filter(genre=>!filter.value||genre===filter.value).map(genre=>`<h3>${genre}</h3>`+
   songs.filter(s=>s.genre===genre).map(s=>option(s.id,s.title)).join('')).join('');
  list.scrollTop=0;sync();
 }
 game.onchange=filter.onchange=draw;
 dialog.onclick=e=>{
  const btn=e.target.closest('[data-song-id]');if(!btn)return;
  chooseSong(game.value,btn.dataset.songId);sync();
  q('[role=status]').textContent=games[game.value]+' · '+songName(game.value);
 };
 q('.iconbtn').onclick=()=>dialog.close();
 const close=()=>dialog.close();
 owner?.addEventListener('close',close,{once:true});
 dialog.onclose=()=>{owner?.removeEventListener('close',close);dialog.remove()};
 document.body.append(dialog);draw();dialog.showModal();
}
export function addSongButton(container,owner,mode){
 container.insertAdjacentHTML('beforeend',libraryButton);
 container.querySelector('[data-open-songs]').onclick=()=>openSongs(mode,owner);
}
