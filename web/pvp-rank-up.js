import {arenaRank,arenaRanks,eloCap,trophyIcon} from './pvp-ranks.js';

const number=new Intl.NumberFormat('en-US');
const accents={
 gray:'#bfcde1',violet:'#c5aaff',pink:'#ffafd9',teal:'#72f5f2',coral:'#ffae90',emerald:'#85f6b7',
 bronze:'#f3aa79',silver:'#d6eeff',gold:'#ffde78',diamond:'#9af1ff'
};
let activeDialog;

function particles(){
 return Array.from({length:30},(_,index)=>{
  const angle=index*Math.PI*2/30;
  const reach=30+(index*13)%22;
  const x=(Math.cos(angle)*reach).toFixed(2);
  const y=(Math.sin(angle)*reach).toFixed(2);
  return '<i style="--x:'+x+';--y:'+y+';--delay:'+(index%6)*37+'ms"></i>';
 }).join('');
}

export function showPvpRankUp({before,after,preview=false}){
 if(activeDialog?.open||![before,after].every(elo=>Number.isSafeInteger(elo)&&elo>=0&&elo<=eloCap))return null;
 const oldRank=arenaRank(before),rank=arenaRank(after);
 if(!preview&&rank.start<=oldRank.start)return null;
 const next=arenaRanks[arenaRanks.indexOf(rank)+1],ceiling=next?.start??eloCap;
 const progress=(after-rank.start)/(ceiling-rank.start);
 const dialog=document.createElement('dialog');
 dialog.className='pvp-rank-up';
 dialog.setAttribute('aria-labelledby','pvpRankUpTitle');
 dialog.style.setProperty('--rank-accent',accents[rank.color]);
 dialog.style.setProperty('--rank-fill',progress);
 dialog.innerHTML='<div class="pvp-rank-up-panel"><p class="pvp-rank-up-caption">'+(preview?'Arena rank preview':'PVP Arena')+'</p>'+
  '<h2 id="pvpRankUpTitle"><img src="/pvp-art/rank-up.png" alt="Rank up"></h2>'+
  '<div class="pvp-rank-up-stage" aria-hidden="true"><div class="pvp-rank-up-aura"></div>'+
  '<div class="pvp-rank-up-sparks">'+particles()+'</div><div class="pvp-rank-up-prize">'+trophyIcon(rank)+'</div></div>'+
  '<div class="pvp-rank-up-standing"><strong>'+rank.name+'</strong>'+
  '<span>'+number.format(after)+' Elo</span></div>'+
  '<div class="pvp-rank-up-progress"><div class="pvp-rank-up-earned" aria-hidden="true">'+
  '<div class="pvp-rank-up-track"><span></span></div><div class="pvp-rank-up-range"><span>'+(preview?'Preview':'Rank earned')+'</span><span>'+rank.name+'</span></div></div>'+
  '<div class="pvp-rank-up-current"><div class="pvp-rank-up-track" role="progressbar" aria-label="Progress through '+rank.name+'" aria-valuemin="'+rank.start+
  '" aria-valuemax="'+ceiling+'" aria-valuenow="'+after+'"><span></span></div>'+
  '<div class="pvp-rank-up-range"><span>'+number.format(rank.start)+'</span><span>'+number.format(ceiling)+' · '+(next?.name||'Maximum Elo')+'</span></div></div></div>'+
  '<form method="dialog"><button type="submit" class="pvp-rank-up-continue" autofocus>Continue</button></form></div>';
 dialog.addEventListener('close',()=>{
  if(activeDialog===dialog)activeDialog=null;
  dialog.remove();
 },{once:true});
 activeDialog=dialog;
 document.body.append(dialog);
 dialog.showModal();
 return dialog;
}
