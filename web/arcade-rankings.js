import {drillTypes} from './card-skills.js';
import {gameRead} from './game-client.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {difficultyMergeCourse} from './level-difficulty-physics.js';

const duration=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');

export function createArcadeRankings(enc){
 const cache=new Map();
 let mineTab='minesweeper';
 let drill=difficultyMergeCourse;
 function panel(mode,course,name){
  const training=mode==='training',mines=mode==='puzzle';
  const title=mines?'Minesweeper':training?'Training':'Endless';
  return '<section class="arcade-rankings gd-list-board" data-score-mode="'+mode+'" data-score-course="'+course+'" aria-label="'+
   title+' leaderboard">'+
   '<header><img src="/pvp-art/trophy-one.webp" alt=""><div><h3>'+gdText(mines?'Leaderboard':title+' leaderboard','gold')+'</h3>'+
   (!training?'<p>'+enc(name)+'</p>':'')+'</div></header>'+
   (training?'<div class="arcade-rankings-tabs" role="group" aria-label="Training leaderboard game">'+
    Object.entries(drillTypes).map(([key,item])=>{
     const id=item.course??key;
     return '<button class="outline" type="button" data-rank-drill="'+id+'" aria-pressed="'+(id===drill)+'">'+
      '<img class="gd-ui-icon" src="'+item.icon+'" alt="">'+gdText(item.name)+'</button>';
    }).join('')+'</div>':'')+
   (mines?'<div class="mine-rank-tabs" role="group" aria-label="Rank by">'+
    '<button type="button" class="outline" data-rank-mines="minesweeper">Boards cleared</button>'+
    '<button type="button" class="outline" data-rank-mines="minesweeper-time">Best time</button>'+
    '</div><p class="minefield-rank" data-mine-rank></p>':'')+
   '<div class="arcade-rankings-results" aria-live="polite"></div></section>';
 }
 function mount(root){
  const board=root.querySelector('[data-score-mode]');
  if(!board)return;
  const {scoreMode:mode}=board.dataset,results=board.querySelector('.arcade-rankings-results');
  const mines=mode==='puzzle';
  function paint({rows,hidden,myRank},course){
   if(mines)board.querySelector('[data-mine-rank]').textContent=hidden?'':myRank?'Your rank  #'+myRank:'Unranked';
   const place=mode==='endless'&&root.querySelector('[data-endless-place]');
   if(place)place.innerHTML=ico('crown')+(myRank?gdText('Top '+myRank,'gold'):hidden?'Private':'Unranked');
   const merge=course===difficultyMergeCourse;
   if(hidden){results.innerHTML='<p>Leaderboard is temporarily hidden.</p>';return;}
   if(!rows.length){results.innerHTML='<p>'+(mines?'Clear a board to take the first spot!':merge?'Finish a Level Difficulty run to set the first record.':
    mode==='training'?'Clear a training obstacle to set the first record.':'Survive in Endless to set the first record.')+'</p>';return;}
   const scroll=rows.length>5?' tabindex="0" aria-label="'+(mines?'Minesweeper ranks':mode==='training'?'Training ranks':'Endless ranks')+'"':'';
   results.innerHTML='<ol'+scroll+'>'+rows.map(row=>'<li'+(row.mine?' data-mine':'')+'><b class="arcade-rank-place">'+gdText('#'+row.rank,'gold')+'</b>'+
    '<span class="arcade-rank-avatar" aria-hidden="true">'+enc(Array.from(row.name)[0]||'?')+
    (row.avatar?'<img src="'+enc(row.avatar)+'" alt="" referrerpolicy="no-referrer" loading="lazy">':'')+'</span>'+
    '<strong '+(row.id?'tabindex="0" role="button" data-profile-source="social" data-ranked-profile="'+enc(row.id)+'"':'')+' title="'+enc(row.name)+'">'+enc(row.name)+(row.mine?' <small>You</small>':'')+'</strong><b class="arcade-rank-score">'+
    gdText(course==='minesweeper-time'?duration(Math.floor(row.score/1000))+'.'+String(row.score%1000).padStart(3,'0'):mines?String(row.score):merge?row.score+' pts':mode==='training'?row.score+' cleared':duration(row.score))+'</b></li>').join('')+'</ol>';
  }
  async function show(){
   const course=board.dataset.scoreCourse,key=mode+'/'+course;
   let entry=cache.get(key);
   if(!entry||Date.now()>=entry.until){
    entry={until:Date.now()+12_000,pending:gameRead('arcade-rankings',{mode,course})};
    cache.set(key,entry);
   }
   if(entry.data){paint(entry.data,course);return;}
   results.innerHTML='<p>Loading scores…</p>';
   const active=()=>board.isConnected&&board.dataset.scoreCourse===course&&cache.get(key)===entry;
   try{
    entry.data=await entry.pending;
    if(active())paint(entry.data,course);
   }catch{
    if(active())results.innerHTML='<p>Scores could not load. <button type="button" class="outline" data-rank-retry>'+ico('retry')+gdText('Retry')+'</button></p>';
    if(cache.get(key)===entry)cache.delete(key);
   }
  }
  results.addEventListener('error',event=>{if(event.target.tagName==='IMG')event.target.remove();},true);
  function selectMines(course){
   mineTab=board.dataset.scoreCourse=course;
   for(const button of board.querySelectorAll('[data-rank-mines]'))
    button.setAttribute('aria-pressed',String(button.dataset.rankMines===course));
   board.querySelector('header p').textContent=course==='minesweeper'?'All-time wins · All difficulties':'Board load to clear · All difficulties';
  }
  if(mines)selectMines(mineTab);
  board.addEventListener('click',event=>{
   const choice=event.target.closest('[data-rank-mines]');
   if(mines&&choice){selectMines(choice.dataset.rankMines);show();return}
   const retry=event.target.closest('[data-rank-retry]');
   if(retry){show();return;}
   const tab=event.target.closest('[data-rank-drill]');
   if(!tab||tab.dataset.rankDrill===drill)return;
   drill=tab.dataset.rankDrill;board.dataset.scoreCourse=drill;
   for(const button of board.querySelectorAll('[data-rank-drill]'))button.setAttribute('aria-pressed',String(button===tab));
   show();
  });
  show();
  return ()=>{if(mines){cache.delete('puzzle/minesweeper');cache.delete('puzzle/minesweeper-time')}cache.delete(mode+'/'+board.dataset.scoreCourse);if(board.isConnected)show();};
 }
 return {minesweeper:()=>panel('puzzle','minesweeper','All-time wins · All difficulties'),training:()=>panel('training',drill),endless:(id,name)=>panel('endless',id,name),mount,refresh(){cache.clear()}};
}
