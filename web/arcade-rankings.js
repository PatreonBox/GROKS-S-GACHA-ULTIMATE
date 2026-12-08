import {drillTypes} from './card-skills.js';
import {gameRead} from './game-client.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';

const duration=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');

export function createArcadeRankings(enc){
 const cache=new Map();
 let drill='spike';
 function panel(mode,course,name){
  const training=mode==='training';
  return '<section class="arcade-rankings gd-list-board" data-score-mode="'+mode+'" data-score-course="'+course+'" aria-label="'+
   (training?'Training':'Endless')+' leaderboard">'+
   '<header><img src="/pvp-art/trophy-one.webp" alt=""><div><h3>'+gdText(training?'Training leaderboard':'Endless leaderboard','gold')+'</h3>'+
   (!training?'<p>'+enc(name)+'</p>':'')+'</div></header>'+
   (training?'<div class="arcade-rankings-tabs" role="group" aria-label="Training leaderboard game">'+
    Object.entries(drillTypes).map(([key,item])=>'<button class="outline" type="button" data-rank-drill="'+key+'" aria-pressed="'+(key===drill)+'">'+
     '<img class="gd-ui-icon" src="'+item.icon+'" alt="">'+gdText(item.name)+'</button>').join('')+'</div>':'')+
   '<div class="arcade-rankings-results" aria-live="polite"></div></section>';
 }
 function mount(root){
  const board=root.querySelector('[data-score-mode]');
  if(!board)return;
  const {scoreMode:mode}=board.dataset,results=board.querySelector('.arcade-rankings-results');
  function paint({rows,hidden}){
   if(hidden){results.innerHTML='<p>Leaderboard is temporarily hidden.</p>';return;}
   if(!rows.length){results.innerHTML='<p>'+(mode==='training'?'Clear a training obstacle to set the first record.':'Survive in Endless to set the first record.')+'</p>';return;}
   const scroll=rows.length>5?' tabindex="0" aria-label="'+(mode==='training'?'Training ranks':'Endless ranks')+'"':'';
   results.innerHTML='<ol'+scroll+'>'+rows.map(row=>'<li'+(row.mine?' data-mine':'')+'><b class="arcade-rank-place">'+gdText('#'+row.rank,'gold')+'</b>'+
    '<span class="arcade-rank-avatar" aria-hidden="true">'+enc(Array.from(row.name)[0]||'?')+
    (row.avatar?'<img src="'+enc(row.avatar)+'" alt="" referrerpolicy="no-referrer" loading="lazy">':'')+'</span>'+
    '<strong title=+enc(row.name)+>'+enc(row.name)+(row.mine?' <small>You</small>':'')+'</strong><b class="arcade-rank-score">'+
    gdText(mode==='training'?row.score+' cleared':duration(row.score))+'</b></li>').join('')+'</ol>';
  }
  async function show(){
   const course=board.dataset.scoreCourse,key=mode+'/'+course;
   let entry=cache.get(key);
   if(!entry||Date.now()>=entry.until){
    entry={until:Date.now()+12_000,pending:gameRead('arcade-rankings',{mode,course})};
    cache.set(key,entry);
   }
   if(entry.data){paint(entry.data);return;}
   results.innerHTML='<p>Loading scores…</p>';
   const active=()=>board.isConnected&&board.dataset.scoreCourse===course&&cache.get(key)===entry;
   try{
    entry.data=await entry.pending;
    if(active())paint(entry.data);
   }catch{
    if(active())results.innerHTML='<p>Scores could not load. <button type="button" class="outline" data-rank-retry>'+ico('retry')+gdText('Retry')+'</button></p>';
    if(cache.get(key)===entry)cache.delete(key);
   }
  }
  results.addEventListener('error',event=>{if(event.target.tagName==='IMG')event.target.remove();},true);
  board.addEventListener('click',event=>{
   const retry=event.target.closest('[data-rank-retry]');
   if(retry){show();return;}
   const tab=event.target.closest('[data-rank-drill]');
   if(!tab||tab.dataset.rankDrill===drill)return;
   drill=tab.dataset.rankDrill;board.dataset.scoreCourse=drill;
   for(const button of board.querySelectorAll('[data-rank-drill]'))button.setAttribute('aria-pressed',String(button===tab));
   show();
  });
  show();
 }
 return {training:()=>panel('training',drill),endless:(id,name)=>panel('endless',id,name),mount,refresh(){cache.clear()}};
}
