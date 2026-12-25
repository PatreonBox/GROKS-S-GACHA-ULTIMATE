import {arenaStats} from './pvp-rules.js';
import {preferredCopy} from './card-copies.js';
import {openSquadEditor} from './squad-editor.js';
import {gdText} from './gd-text.js';
import {arenaRequest,arenaRankDistribution,gameRead} from './game-client.js';
import {seasonOne,seasonPrize,seasonStatus} from './arena-season.js';
import {arenaRanks,arenaRank,eloCap,trophyIcon} from './pvp-ranks.js';
import {readCollection,strongestMergeFirst} from './pack-engine.js';
import {ownedPrintStats,statsFor} from './battle-engine.js';
import {maxPracticeProgress} from './pvp-practice.js';
import {ico} from './icons.js';

import {compactStat,exactAmount} from './display-numbers.js';
const percent=new Intl.NumberFormat('en-US',{style:'percent',maximumFractionDigits:1});
export function seasonBanner(){
 return `<div class="pvp-season-crest">
  <span aria-hidden="true">${ico('arena')}</span>
  <div><strong>${ico('star')}${gdText('Season 1','gold')}${ico('star')}</strong><time>${seasonStatus()}</time><small style="display:block;color:#ffe378">14 DAYS</small></div>
  <span aria-hidden="true">${trophyIcon(arenaRanks.at(-1))}</span>
 </div>`;
}
export function createPvpLobbyTools({coverSource,enc,getTraining,onSave}){
 const dialog=document.createElement('dialog');
 dialog.className='pvp-lobby-dialog';
 dialog.setAttribute('aria-labelledby','pvpDialogTitle');
 document.body.append(dialog);
 let generation=0,squad;
 function show(title,html){
  const request=++generation;
  dialog.innerHTML='<header><h2 id="pvpDialogTitle">'+gdText(title)+'</h2><button type="button" class="iconbtn" data-pvp-close aria-label="Close '+title+'">'+ico('x')+'</button></header>'+html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  return ()=>dialog.open&&generation===request;
 }
 function close(){
  generation++;
  if(squad?.open)squad.close();
  if(dialog.open)dialog.close();
 }
 dialog.addEventListener('click',event=>{
  if(event.target.closest('[data-pvp-close]'))close();
  if(event.target===dialog){
   const bounds=dialog.getBoundingClientRect();
   if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)close();
  }
 });

 async function openRanks(stats){
  const currentRank=arenaRank(stats.elo),champion=arenaRanks.at(-1);
  const current=show('Ranks and Elo',`<section class="pvp-season-info">
    ${seasonBanner()}
    <p>14 Dec 2026, 10 PM – 28 Dec 2026, 10 PM (UTC+7)</p>
    <p data-payout>Complete all three placements. Your final rank sets your automatic payout.</p>
    </section>`+'<p class="pvp-dialog-intro">Champion starts at <strong>'+compactStat(champion.start)+' Elo</strong>. The rating cap is <strong>'+compactStat(eloCap)+' Elo</strong>.</p>'+
   '<p data-rank-sample role="status">Loading ranked player distribution…</p>'+
   `<div class="pvp-rank-table"><table><thead><tr><th scope="col">Rank</th><th scope="col">Elo<span> range</span></th>
    <th scope="col" aria-label="Special Keys" title="Special Keys">${ico('specialKey')}<span>Special Keys</span></th>
    <th scope="col" aria-label="Gems" title="Gems"><img src="/assets/packs/gem.png" alt=""><span>Gems</span></th>
    <th scope="col" aria-label="Players" title="Players">${ico('players')}<span>Players</span></th></tr></thead><tbody>`+
   arenaRanks.map((rank,i)=>{
    const {keys,gems}=seasonPrize(rank);
    const high=arenaRanks[i+1]?arenaRanks[i+1].start-1:eloCap;
    return '<tr data-rank-color="'+rank.color+'"'+(rank===currentRank?' class="is-current" aria-current="true"':'')+
     (rank.division===1||rank.champion?' data-rank-family-start':'')+(rank.champion?' data-arena-champion':'')+'><th scope="row">'+trophyIcon(rank)+'<span>'+rank.name+'</span></th>'+
     '<td>'+exactAmount(rank.start)+'–'+exactAmount(high)+'</td>'+
     '<td class="season-keys">'+ico('specialKey')+' '+keys+'</td><td class="season-gems">'+(gems?'<img src="/assets/packs/gem.png" alt=""> '+exactAmount(gems):'—')+'</td><td data-rank-start="'+rank.start+'"><span>—</span></td></tr>';
   }).join('')+'</tbody></table></div>');
  const sample=dialog.querySelector('[data-rank-sample]');
  try{
   const {total,counts,now=Date.now(),seasonResult}=await arenaRankDistribution();
   if(!current())return;
   const offset=now-Date.now(),clock=dialog.querySelector('.pvp-season-info time'),prize=dialog.querySelector('[data-payout]');
   const timer=setInterval(()=>{
    if(!current())return clearInterval(timer);
    clock.textContent=seasonStatus(Date.now()+offset);
   },1000);
   if(now>=seasonOne.end){
    if(seasonResult){
     const rank=arenaRank(seasonResult.elo),{keys,gems}=seasonPrize(rank);
     prize.textContent=rank.name+' · '+keys+' Special Keys + '+gems+' gems · '+(seasonResult.paidAt?'Paid':'Processing');
    }else prize.textContent='No qualifying placement for Season 1.';
   }else if(stats.placements>=3){
    const {keys,gems}=seasonPrize(currentRank);
    prize.textContent='Finish at '+currentRank.name+' to earn '+keys+' Special Keys'+(gems?' and '+gems+' gems':'')+'. Rewards arrive automatically.';
   }
   sample.textContent=total?compactStat(total)+' ranked '+(total===1?'player has':'players have')+' completed placements.':'Rank distribution appears after the first player completes placements.';
   for(const cell of dialog.querySelectorAll('[data-rank-start]')){
    const count=counts[cell.dataset.rankStart]||0,share=total?count/total:0;
    cell.querySelector('span').textContent=total?(share>0&&share<.001?'<0.1%':percent.format(share)):'—';
    if(total){
     cell.style.setProperty('--rank-share',share*100+'%');
     cell.title=exactAmount(count)+' of '+exactAmount(total);
    }
   }
  }catch(error){
   if(current())sample.textContent=error.message;
  }
 }

 function openSquad(deck,{practice=false,rival=false}={}){
  if(squad?.open)return;
  const wallet=getTraining?.()||{};
  squad=openSquadEditor({
   title:rival?'Edit rival test squad':practice?'Edit your test squad':'Edit PvP squad',
   minimum:practice?1:4,initial:deck.filter(card=>!card.loan),coverSource,enc,
   loadCards:async()=>[...await (practice?gameRead('practice-catalog'):readCollection())].sort(strongestMergeFirst),
   statsFor:(card,finish)=>arenaStats(card.row,practice?statsFor(card.row,maxPracticeProgress(card.row),undefined,finish):
    ownedPrintStats(card,wallet,preferredCopy(card,finish))),
   onSave:async(ids,finishes)=>onSave(await arenaRequest({action:'squad',ids,finishes,...(rival?{side:'rival'}:{})})),
   onClose:()=>{squad=null;}
  });
 }
 return {openRanks,openSquad,close};
}
