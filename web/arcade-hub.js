import {wordLetters,openWordGame} from './geometry-words.js';
import {mountMinesweeper} from './puzzle-minesweeper.js';
import {mountNonogram} from './puzzle-nonogram.js';
import {arcadeSettingsButton,mountArcadeSettings} from './arcade-settings.js';
import {arcadeTrack} from './arcade-track.js';
import {markGuide,seenGuide} from './guide-progress.js';
import {gameCommand,gameSession,extraPuzzle} from './game-client.js';
import {arcadeKeysLeft,puzzlePayout} from './arcade-keys.js';
import {nonogramPuzzle,inks} from './puzzle-nonogram-data.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {featureLevel} from './level-access.js';
import {lockAttributes,lockBadge} from './level-lock.js';

export const arcadeDifficulties=['easy','normal','hard'];
const label=value=>value[0].toUpperCase()+value.slice(1);
export const arcadeCategories={'geometry-dash':{name:'Geometry Dash',icon:'category-gd.png'},puzzle:{name:'Puzzle',icon:'category-puzzle.webp'},fun:{name:'Fun',icon:'category-fun.png'}};
export const arcadePuzzleGames=[
 {id:'nonogram',title:'Nonogram',mode:'Pixel art',description:'Pick your paint and follow the colored clues. Discover 11 difficulty faces, 15 cubes, 15 currencies and 15 UI icons per difficulty.',
  accent:'#8ce7ff',sizes:['5 × 5','10 × 10','15 × 15'],mount:mountNonogram},
 {id:'minesweeper',title:'Minesweeper',mode:'Mine hunt',description:'Read the faces, flag the mines and open every safe tile. Your first tap is always safe.',
  accent:'#ffcc77',sizes:['9 × 9 · 10 mines','16 × 16 · 40 mines','30 × 16 · 99 mines'],mount:mountMinesweeper},
 {id:'wordle',title:'Geometry Wordle',mode:'Word puzzle',description:'Guess a GD level or creator in seven tries. Five-letter English words count as guesses too.',accent:'#b1fe77'}
];
export const puzzleChoices=()=>extraPuzzle()?[...arcadePuzzleGames,extraPuzzle()]:arcadePuzzleGames;
export function gameAlert(id,active){
 const key='played-'+id;
 if(active)markGuide(key);
 return seenGuide(key)?'':'<i class="first-flash" title="Unvisited" aria-label="Unvisited">!</i>';
}
import {remixes} from './remixes.js';
export const arcadeCategoryLevel=id=>featureLevel(id==='geometry-dash'?'arcade':id);
export function arcadeTabs(category,playerLevel){
 const totals={'geometry-dash':remixes.length,puzzle:puzzleChoices().length,fun:3};
 return '<div class="arcade-category-tabs" role="group" aria-label="Games category"><button class="outline arcade-shop-link" data-arcade-shop>'+ico('shopBag')+gdText('Customize')+'</button>'+Object.entries(arcadeCategories).map(([id,{name,icon}])=>{
  const level=arcadeCategoryLevel(id);
  const detail=playerLevel<level?lockBadge(level):'<small>'+totals[id]+' games</small>';
  return '<button class="outline" type="button" data-arcade-category="'+id+'" aria-pressed="'+(category===id)+'"'+lockAttributes(level,playerLevel)+'>'+
   '<img class="gd-ui-icon" src="/arcade-art/'+icon+'" alt="">'+gdText(name)+detail+(playerLevel<level?'':gameAlert(id,category===id))+'</button>';
 }).join('')+'</div>';
}
function sprite(category,index){
 const {solution,colors,size}=nonogramPuzzle('normal',category,index);
 return '<svg viewBox="0 0 '+size+' '+size+'" shape-rendering="crispEdges" aria-hidden="true">'+solution.map((color,i)=>color?
  '<rect width="1" height="1" x="'+i%size+'" y="'+Math.floor(i/size)+'" fill="'+inks[colors[color-1]][1]+'"/>':'').join('')+'</svg>';
}
const pictures=sprite('currency',2)+sprite('cubes',0)+sprite('currency',0);
const gameArt=(game,wallet)=>typeof game.art==='function'?game.art(wallet):game.art||'<div class="puzzle-art '+game.id+'-art" aria-hidden="true">'+(game.id==='wordle'?wordLetters():game.id==='nonogram'?pictures:
 '<b>🚩</b><img src="/arcade-art/mine.webp" alt="">')+'</div>';

export function arcadeTile(game,active,wallet){
 return '<button type="button" data-arcade-game="'+game.id+'" aria-pressed="'+active+'" style="--course-color:'+game.accent+'">'+
  gameArt(game,wallet)+gameAlert(game.id,active)+'<span><small>'+game.mode+'</small><strong>'+game.title+'</strong></span></button>';
}
export function resetClock(now=Date.now()){
 const left=86400-Math.floor(now/1000)%86400;
 return [Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(v=>String(v).padStart(2,'0')).join(':');
}
export function keyTimer(){
 return '<span class="key-clock" title="Midnight UTC">Reset in <time data-key-reset>'+resetClock()+'</time></span>';
}
export function arcadeFeatured(game,difficulty,wallet){
 if(game.feature)return game.feature(difficulty,wallet);
 const {title,description,sizes}=game;
 if(game.id==='wordle')return `<div class="arcade-featured" data-feature="wordle"><div class="remix-preview arcade-featured-art">${gameArt(game)}
  <div class="remix-poster-copy"><small>Five letters · Seven guesses</small><h2>${gdText(title,'gold')}</h2><p>${description}</p></div></div>
  <div class="kr-menu"><button class="primary" data-arcade-play="daily">${ico('gamePlay')}${gdText('Daily')} ${ico('demonKey')} +2</button>
  <button class="outline" data-arcade-play="endless">${ico('roomRepeat')}${gdText('Endless')} ${ico('demonKey')} +1</button>
  <button class="outline" data-krillion="host" data-fun-kind="words">${ico('hostRoom')}${gdText('Host race')}</button>
  <button class="outline" data-krillion="join" data-fun-kind="words">${ico('slidePause')}${gdText('Join or matchmaking')}</button>
  <button class="outline" data-krillion="watch" data-fun-kind="words">${ico('search')}${gdText('Spectate')}</button></div>
  <p class="mini-reward-window">Photo Finish · Win 3 multiplayer races outright. Solve a word in each win.</p>
  <p class="mini-reward-window">${ico('demonKey')}${arcadeKeysLeft(wallet,'wordle')} / 10 Demon Keys left today · ${keyTimer()}</p></div>`;
 return '<div class="arcade-featured" data-feature="'+game.id+'"><div class="remix-preview arcade-featured-art">'+gameArt(game)+
  '<div class="remix-poster-copy"><small>'+game.mode+'</small><h2>'+gdText(title,'gold')+'</h2><p>'+description+'</p></div></div>'+
  '<div class="arcade-launch"><div class="arcade-difficulties" role="group" aria-label="Difficulty">'+arcadeDifficulties.map((id,i)=>
   '<button class="outline" type="button" data-arcade-difficulty="'+id+'" aria-pressed="'+(difficulty===id)+'">'+
   '<img src="/assets/faces/'+id+'.webp" alt=""><span>'+gdText(label(id))+
   '<small>'+sizes[i]+'</small><small>'+ico('demonKey')+' +'+puzzlePayout[id]+'</small></span></button>').join('')+'</div>'+
  '<button type="button" class="game-play-button primary" data-arcade-play aria-label="Play '+title+'">'+ico('gamePlay')+gdText('Play')+'</button></div>'+
  '<p class="mini-reward-window">'+ico('demonKey')+arcadeKeysLeft(wallet,game.id)+' / 10 Demon Keys left for '+title+' today · '+keyTimer()+'</p></div>';
}

const cues={mark:['portalBloop1',.54],clear:['portalBloop2',.48],win:['gdComplete',.68],error:['gdDeath',.52],
 flag:['placeFlag',.8],reveal:['uiTap',.54],line:['drillPerfect',.42]};
export function openArcadeGame(game,{mode,difficulty,sound,arcadeRankings,applyWallet}){
 if(game.open&&game===extraPuzzle())return game.open({difficulty,sound});
 if(game.id==='wordle')return openWordGame({sound,applyWallet,mode});
 const dialog=document.createElement('dialog'),music=arcadeTrack('puzzles',sound,game.id);
 dialog.className='arcade-game-dialog arcade-puzzle-dialog '+game.id+'-dialog';
 dialog.setAttribute('aria-labelledby','arcadeGameTitle');
 dialog.innerHTML=`<header class="arcade-game-header">
  <button type="button" class="outline" data-help-toggle aria-expanded="true">${ico('info')}<span>Hide info</span></button>
  <h2 id="arcadeGameTitle">${gdText(game.title)}</h2><strong>${label(difficulty)}</strong>
  ${game.id==='minesweeper'?'<button type="button" class="outline" data-mine-theme></button>':''}
  <button type="button" class="outline" data-zoom aria-pressed="false">Zoom</button>
  <div class="arcade-options">${arcadeSettingsButton}<button type="button" class="iconbtn" data-arcade-close aria-label="Back to Games">${ico('exit')}</button></div></header>
  <div class="arcade-outcome"><span role="status"></span> · ${keyTimer()}</div><div data-arcade-game-root></div>`;
 const root=dialog.querySelector('[data-arcade-game-root]'),result=dialog.querySelector('.arcade-outcome [role=status]');
 const clock=dialog.querySelector('[data-key-reset]');
 const ticking=setInterval(()=>{if(!document.hidden)clock.textContent=resetClock()},1000);
 const effects=game.id==='minesweeper'?['placeFlag','ui']:['portalBloop1','portalBloop2','arenaCore'];
 for(const bank of effects)sound.prepareGame(bank);
 dialog.querySelector('[data-arcade-close]').onclick=()=>dialog.close();
 const theme=dialog.querySelector('[data-mine-theme]');
 if(theme){
  let dark=false;
  try{dark=localStorage.getItem('gdk.mine.dark')==='1'}catch{}
  function paintTheme(){
   dialog.classList.toggle('dark-mine',dark);
   theme.setAttribute('aria-pressed',String(dark));
   theme.setAttribute('aria-label','Dark mode');
   theme.textContent=dark?'☀ Light':'☾ Dark';
  }
  theme.onclick=()=>{dark=!dark;paintTheme();try{localStorage.setItem('gdk.mine.dark',dark?'1':'0')}catch{}};
  paintTheme();
 }
 const zoom=dialog.querySelector('[data-zoom]');
 zoom.onclick=()=>{
  const on=dialog.classList.toggle('zoom-board');
  zoom.setAttribute('aria-pressed',String(on));zoom.textContent=on?'Fit':'Zoom';
 };
 const toggle=dialog.querySelector('[data-help-toggle]');
 function info(hide){
  dialog.classList.toggle('hide-info',hide);
  toggle.setAttribute('aria-expanded',String(!hide));
  toggle.querySelector('span').textContent=hide?'Show info':'Hide info';
 }
 info(matchMedia('(max-width:720px)').matches);
 toggle.onclick=()=>info(!dialog.classList.contains('hide-info'));
 let pulse=0;
 const playSound=kind=>{
  const cue=cues[kind],stamp=++pulse;
  if(cue&&dialog.open)sound.playGameReady(cue[0],{level:cue[1]},()=>dialog.open&&(stamp===pulse||kind==='win'));
 };
 let cleanup;
 async function start(category){
  cleanup?.();cleanup=null;
  result.textContent='';root.textContent='Preparing board…';
  try{
   const session=await gameSession();
   const {result:run}=await gameCommand('puzzle.begin',{game:game.id,difficulty,category},null);
   if(!dialog.open)return;
   let assisted=false,done=false,refreshScores;
   const report=message=>{if(dialog.open&&root.contains(board))result.textContent=message};
   result.textContent=run.keysRemaining+' / 10 Demon Keys available today';
   const board=document.createElement('div');
   root.replaceChildren(board);
   async function finish(answer){
    if(done)return;
    done=true;
    if(assisted){report('Preview complete · No keys awarded');return}
    const requestId=crypto.randomUUID();
    async function save(){
     report('Saving win…');
     try{
      const {result:reward,wallet}=await gameCommand('puzzle.finish',{token:run.token,answer},'changed',{requestId});
      applyWallet(wallet,reward.demonKeys,board,requestId);
      refreshScores?.();
      report('Board clear! '+(reward.clearMs?(reward.clearMs/1000).toFixed(3)+'s ranked · ':'')+'+'+reward.demonKeys+' Demon '+(reward.demonKeys===1?'Key':'Keys')+' · '+reward.keysRemaining+' / 10 left today');
     }catch(e){
      if(!root.contains(board))return;
      report(e.message);
      const retry=document.createElement('button');retry.className='outline';retry.textContent='Retry save';
      retry.onclick=save;result.append(retry);
     }
    }
    await save();
   }
   function testing(aside,reveal,complete){
    if(!session.admin)return;
    const controls=document.createElement('div');
    controls.className='puzzle-testing';
    controls.innerHTML='<strong>Owner preview</strong><button class="outline" type="button">Reveal all</button><button class="outline" type="button">Complete all</button>';
    aside.prepend(controls);
    controls.querySelectorAll('button').forEach((button,i)=>{
     button.onclick=async()=>{
      if(done||controls.inert)return;
      controls.inert=board.inert=true;
      try{
       if(!assisted)await gameCommand('puzzle.preview',{token:run.token},null);
       assisted=true;report('Owner preview · No keys awarded');
       if(i){complete();controls.hidden=true}
       else button.textContent=reveal()?'Hide answers':'Reveal all';
      }catch(e){report(e.message)}
      finally{controls.inert=board.inert=false}
     };
    });
   }
   cleanup=game.mount(board,{run,difficulty,playSound,start,finish,testing});
   if(game.id==='minesweeper'&&arcadeRankings){
    board.querySelector('.minefield').insertAdjacentHTML('afterbegin',arcadeRankings.minesweeper());
    refreshScores=arcadeRankings.mount(board);
   }
  }catch(e){
   root.textContent=e.message+' ';
   const retry=document.createElement('button');retry.className='outline';retry.textContent='Try again';
   retry.onclick=()=>start(category);root.append(retry);
  }
 }
 dialog.addEventListener('close',()=>{clearInterval(ticking);cleanup?.();music.destroy();dialog.remove()},{once:true});
 mountArcadeSettings(dialog,{music,sound});
 document.body.append(dialog);dialog.showModal();
 sound.playGameStart({level:.4});music.play();void start();
 return dialog;
}
