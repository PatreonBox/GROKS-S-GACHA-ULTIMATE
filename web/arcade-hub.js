import {arcadeActionGames,mountArcadeAction} from './arcade-action.js';
import {mountMinesweeper} from './puzzle-minesweeper.js';
import {mountNonogram} from './puzzle-nonogram.js';
import {audioPercent,musicVolume} from './audio-levels.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';

export const arcadeDifficulties=['easy','normal','hard'];
export const difficultyLabel=value=>value[0].toUpperCase()+value.slice(1);
export const arcadeCategories={'geometry-dash':{name:'Geometry Dash',icon:'minigames'},puzzle:{name:'Puzzle',icon:'grid'}};
export const arcadePuzzleGames=[
 {id:'nonogram',title:'Nonogram',mode:'Picture logic',description:'Use row and column clues to uncover pixel art of cubes, difficulty faces, currencies, and UI icons.',
  cover:'/arcade-art/circuit-backdrop.webp',mark:'/assets/cubes/170.webp',accent:'#8ce7ff',sizes:['5 × 5','10 × 10','15 × 15'],mount:mountNonogram},
 {id:'minesweeper',title:'Minesweeper',mode:'Logic and deduction',description:'Read the difficulty faces, flag hidden mines, and clear every safe tile. Use the face key to count neighboring mines.',
  cover:'/arcade-art/facets-backdrop.webp',mark:'/assets/faces/normal.webp',accent:'#ffcc77',sizes:['9 × 9 · 10 mines','16 × 16 · 40 mines','16 × 30 · 99 mines'],mount:mountMinesweeper}
];
export {arcadeActionGames};

export function arcadeTabs(category){
 return '<div class="arcade-category-tabs" role="group" aria-label="Mini Games category">'+Object.entries(arcadeCategories).map(([id,{name,icon}])=>
  '<button class="outline" type="button" data-arcade-category="'+id+'" aria-pressed="'+(category===id)+'">'+ico(icon)+gdText(name)+'</button>').join('')+'</div>';
}

const gameArt=game=>'<img class="arcade-cabinet-cover" src="'+game.cover+'" alt="">'+
 (game.mark?'<img class="arcade-cabinet-mark" src="'+game.mark+'" alt="">':'');

export function arcadeTile(game,active){
 return '<button type="button" data-arcade-game="'+game.id+'" aria-pressed="'+active+'" style="--course-color:'+game.accent+'">'+
  gameArt(game)+'<span><small>'+game.mode+'</small><strong>'+game.title+'</strong></span></button>';
}

export function arcadeFeatured(game,difficulty){
 const {title,description,sizes}=game;
 return '<div class="arcade-featured"><div class="remix-preview arcade-featured-art">'+gameArt(game)+
  '<div class="remix-poster-copy"><small>'+game.mode+'</small><h2>'+gdText(title,'gold')+'</h2><p>'+description+'</p></div></div>'+
  '<div class="arcade-launch"><div class="arcade-difficulties" role="group" aria-label="Difficulty">'+arcadeDifficulties.map((id,i)=>
   '<button class="outline" type="button" data-arcade-difficulty="'+id+'" aria-pressed="'+(difficulty===id)+'">'+
   '<img src="/assets/faces/'+id+'.webp" alt=""><span>'+gdText(difficultyLabel(id))+
   (sizes?'<small>'+sizes[i]+'</small>':'')+'</span></button>').join('')+'</div>'+
  '<button type="button" class="game-play-button primary" data-arcade-play aria-label="Play '+title+'">'+ico('gamePlay')+gdText('Play')+'</button></div></div>';
}

const arcadeCues={mark:['portalBloop1',.55],clear:['portalBloop2',.48],win:['gdComplete',.68],error:['gdDeath',.50],reveal:['uiTap',.54],beat:['uiTap',.29]};

export function openArcadeGame(game,{difficulty,sound,avatar}){
 const dialog=document.createElement('dialog');
 dialog.className='arcade-game-dialog '+(game.mount?'arcade-puzzle-dialog':'arcade-action-dialog');
 dialog.style.setProperty('--arcade-accent',game.accent);
 dialog.setAttribute('aria-labelledby','arcadeGameTitle');
 dialog.innerHTML='<header class="arcade-game-header"><div><p>'+difficultyLabel(difficulty)+'</p><h2 id="arcadeGameTitle">'+gdText(game.title)+'</h2></div>'+
  '<button type="button" class="iconbtn" data-arcade-close aria-label="Back to Mini Games">'+ico('exit')+'</button></header><div data-arcade-game-root></div>';
 dialog.querySelector('[data-arcade-close]').onclick=()=>dialog.close();
 const playSound=kind=>{
  const cue=arcadeCues[kind];
  if(cue&&dialog.open)sound.playGameReady(cue[0],{level:cue[1]},()=>dialog.open);
 };
 let cleanup;
 dialog.addEventListener('close',()=>{cleanup?.();dialog.remove();},{once:true});
 document.body.append(dialog);
 dialog.showModal();
 try{
  const mount=game.mount||mountArcadeAction;
  cleanup=mount(dialog.querySelector('[data-arcade-game-root]'),{id:game.id,difficulty,sound,avatar,playSound,
   musicVolume:(base=1)=>sound.enabled?musicVolume(base):0,sfxVolume:(base=1)=>sound.enabled?base*audioPercent('sfx')/100:0});
 }catch(error){dialog.close();throw error;}
 return dialog;
}
