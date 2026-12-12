import {gdText} from './gd-text.js';

import {arenaRank,arenaRanks,eloCap,trophyIcon} from './pvp-ranks.js';

const accents={
 gray:'#bfcde1',violet:'#c5aaff',pink:'#ffafd9',teal:'#72f5f2',coral:'#ffae90',emerald:'#85f6b7',
 bronze:'#f3aa79',silver:'#d6eeff',gold:'#ffde78',diamond:'#9af1ff'
};
let activeDialog;

function particles(){
 return Array.from({length:52},(_,index)=>{
  const angle=index*Math.PI*2/52;
  const reach=28+(index*13)%41;
  const x=(Math.cos(angle)*reach).toFixed(2);
  const y=(Math.sin(angle)*reach).toFixed(2);
  return '<i style="--x:'+x+';--y:'+y+';--delay:'+(index%6)*37+'ms"></i>';
 }).join('');
}

const rankSong='/pvp-art/unlockPath.ogg';
// The fanfare's final chord lands 2.30 seconds after the opening notes.
const revealAt=2300;
const formatElo=points=>points.toLocaleString('en-US');

export function showPvpRankUp({before,after,preview=false},sound){
 if(activeDialog?.open||![before,after].every(elo=>Number.isSafeInteger(elo)&&elo>=0&&elo<=eloCap))return null;
 const rank=arenaRank(after);
 if(!preview&&rank.start<=arenaRank(before).start)return null;
 // A replay of a rank the admin already holds can start at the preceding division.
 const startingElo=preview&&before>=rank.start?Math.max(0,rank.start-1):before;
 const prior=preview&&rank.start===0?null:arenaRank(startingElo);
 const next=arenaRanks[arenaRanks.indexOf(rank)+1],ceiling=next?.start??eloCap;
 const dialog=document.createElement('dialog');
 dialog.className='pvp-rank-up';
 dialog.dataset.phase='previous';
 dialog.setAttribute('aria-labelledby','pvpRankUpTitle');
 dialog.style.setProperty('--rank-accent',accents[prior?.color||'gray']);
 dialog.style.setProperty('--rank-fill',(after-rank.start)/(ceiling-rank.start));
 dialog.innerHTML='<div class="pvp-rank-up-panel gd-list-board"><p class="pvp-rank-up-caption">'+gdText(preview?'Arena rank preview':'PVP Arena','gold')+'</p>'+
  '<h2 id="pvpRankUpTitle"><span data-before>'+gdText('Previous rank')+'</span><img data-after src="/pvp-art/rank-up.png" alt="Rank up"></h2>'+
  '<div class="pvp-rank-up-stage" aria-hidden="true"><div class="rank-rays"></div><div class="pvp-rank-up-aura"></div><div data-after class="rank-ring"></div>'+
  '<div data-after class="pvp-rank-up-sparks">'+particles()+'</div>'+
  '<div data-before class="pvp-rank-up-prize">'+(prior?trophyIcon(prior):'')+'</div><div data-after class="pvp-rank-up-prize">'+trophyIcon(rank)+'</div></div>'+
  '<div class="pvp-rank-up-standing" aria-live="polite" aria-atomic="true"><strong data-before>'+gdText(prior?.name||'Unranked')+'</strong>'+
  '<span data-before>'+formatElo(startingElo)+' Elo</span><strong data-after>'+gdText(rank.name,'gold')+'</strong><span data-after>'+formatElo(after)+' Elo</span></div>'+
  '<div class="pvp-rank-up-progress"><div data-before class="pvp-rank-up-earned" aria-hidden="true">'+
  '<div class="pvp-rank-up-track"><span></span></div><div class="pvp-rank-up-range"><span>'+formatElo(startingElo)+' Elo</span><span>'+formatElo(rank.start)+' Elo</span></div></div>'+
  '<div data-after class="pvp-rank-up-current"><div class="pvp-rank-up-track" role="progressbar" aria-label="Progress through '+rank.name+'" aria-valuemin="'+rank.start+
  '" aria-valuemax="'+ceiling+'" aria-valuenow="'+after+'"><span></span></div>'+
  '<div class="pvp-rank-up-range"><span>'+formatElo(rank.start)+'</span><span>'+formatElo(ceiling)+' · '+(next?.name||'Maximum Elo')+'</span></div></div></div>'+
  '<button type="button" class="pvp-rank-up-continue primary" autofocus>'+gdText('Show new rank')+'</button></div>';
 const button=dialog.querySelector('button');
 let startedAt,stopSong,songReady=false,revealTimer;
 function playSong(){
  if(!songReady||!dialog.open||document.hidden)return;
  stopSong?.();
  stopSong=sound.playLevelMusic(rankSong,(performance.now()-startedAt)/1000,{loop:false,volume:.78});
 }
 function reveal(skip=false){
  if(!dialog.open||dialog.dataset.phase==='earned')return;
  clearTimeout(revealTimer);
  if(skip){
   startedAt=performance.now()-revealAt;
   playSong();
  }
  dialog.style.setProperty('--rank-accent',accents[rank.color]);
  dialog.dataset.phase='earned';
  button.innerHTML=gdText('Continue');
  sound?.playGameReady?.('gdBonus',{level:.32},()=>dialog.open);
 }
 dialog.addEventListener('click',event=>{
  if(dialog.dataset.phase==='earned'){dialog.close();return;}
  if(event.target.closest('button')===button)reveal(true);
 });
 dialog.addEventListener('close',()=>{
  clearTimeout(revealTimer);
  stopSong?.();
  if(activeDialog===dialog)activeDialog=null;
  dialog.remove();
 },{once:true});
 activeDialog=dialog;
 document.body.append(dialog);
 dialog.showModal();
 startedAt=performance.now();
 revealTimer=setTimeout(reveal,revealAt);
 if(sound?.enabled){
  const generation=sound.generation;
  Promise.resolve(sound.prepareLevelMusic(rankSong)).then(duration=>{
   songReady=duration>0&&sound.generation===generation;
   playSong();
  });
 }
 return dialog;
}
