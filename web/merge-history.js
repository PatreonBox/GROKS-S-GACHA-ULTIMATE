import {compactStat,exactAmount} from './display-numbers.js';
import {gameRead} from './game-client.js';
import {historyDate} from './gacha-history.js';
import {cardRarity,rarityBadge} from './card-rarity.js';
import {finishLabels,savedFinish} from './card-finishes.js';
import {cardFace,cardPrintSurface} from './card-print.js';
import {ico} from './icons.js';
import {gdText} from './gd-text.js';
import {loadingMarkup} from './loading.js';

const base='#gacha/history/merge';
const number=compactStat;
const pairs=n=>number(n)+(n===1?' pair':' pairs');
const gems=n=>number(n)+(n===1?' Gem':' Gems');
const mergeName=(mode,count)=>mode==='all'?'Merge all':mode==='selected'?'Selected fusion':count>1?'Batch fusion':'Card fusion';

export function createMergeHistory({enc,gem,coverSource}){
 let host=null,request,id=null,page=0,cursors=[null],offsets=[0],resultPage=0;
 function thumb(row){
  return '<span class="merge-thumb"><img src="'+cardFace(row[6])+'" alt="">'+
   '<img class="scene-shot" data-id="'+Number(row[0])+'" loading="lazy" src="'+enc(coverSource(row[0]))+'" alt="">'+cardPrintSurface(cardRarity(row))+'</span>';
 }
 function entry(item){
  return '<li><a class="merge-log-entry" href="'+base+'/'+enc(item.id)+'">'+thumb(item.row)+
   '<span><small>'+enc(mergeName(item.mode,item.count))+' · '+historyDate(item.mergedAt)+'</small><strong>'+enc(item.row[1])+'</strong>'+
   '<small>'+enc(item.count>1?'Best result':item.from?('From '+item.from):item.row[6])+'</small></span>'+
   '<span class="merge-log-total"><b>'+pairs(item.count)+'</b><small>'+gem+' '+gems(item.gems)+'</small></span>'+ico('right')+'</a></li>';
 }
 function cardInfo(row,n,finish){
  return '<div class="merge-outcome-card">'+thumb(row)+'<div><strong>'+enc(row[1])+'</strong><small>'+enc(row[6])+
   (row[6]==='Extreme Demon'&&row[10]?' · #'+exactAmount(row[10]):'')+'</small>'+
   '<small>×'+number(n)+(finish?' · '+enc(finish):'')+'</small></div></div>';
 }
 function resultRow(group){
  const input=group.inputs[0]===group.inputs[1]?finishLabels[group.inputs[0]]:
   group.inputs.map(f=>finishLabels[f]).join(' + ');
  return '<li class="merge-outcome"><div class="merge-outcome-pair">'+cardInfo(group.source,group.count*2,input)+
   '<span class="merge-arrow" aria-label="fused into">→</span>'+cardInfo(group.row,group.count,finishLabels[group.finish])+'</div>'+
   '<div class="merge-outcome-pay"><span>'+pairs(group.count)+(group.promotionSteps?' · '+group.promotionSteps+'-tier upgrade':'')+'</span>'+
   '<b>'+gem+' '+gems(group.gemTenths/10)+'</b></div></li>';
 }
 function pager(current,next){
  return !current&&!next?'':'<div class="merge-paging"><button class="outline" type="button" data-page="-1" '+(!current?'disabled':'')+
   '>'+gdText('Previous')+'</button><span>Page '+number(current+1)+'</span><button class="outline" type="button" data-page="1" '+(!next?'disabled':'')+'>'+gdText('Next')+'</button></div>';
 }
 function legacy(r){
  const saved=r.highlights||[];
  return '<div class="merge-legacy gd-list-board"><h3>'+gdText('Saved result','gold')+'</h3><p>'+enc(r.from||'Duplicate cards')+' → '+enc(r.row[1])+'</p>'+
   (saved.length?'<ul>'+saved.map(h=>'<li>'+enc(h.row[1])+' · '+finishLabels[savedFinish(h)]+' ×'+number(h.count)+'</li>').join('')+'</ul>':'')+
   '<small>This older save kept a summary. Full input and result details start with new merges.</small></div>';
 }
 function detail(data){
  const r=data.receipt,count=r.count||1;
  const rarity=cardRarity(r.row,r.row[10]||0);
  const heading='<div class="history-heading"><div><h2>'+gdText('Merge details')+'</h2><p>'+enc(mergeName(r.mode,count))+' · '+historyDate(data.mergedAt)+'</p></div>'+
   '<a class="outline" href="'+base+'">'+ico('left')+gdText('Merge history')+'</a></div>';
  const best='<section class="merge-detail-best gd-list-board">'+thumb(r.row)+'<div><small>'+(count>1?'Best result':'Result')+'</small>'+
   '<h3>'+enc(r.row[1])+'</h3>'+rarityBadge(rarity)+'</div><div class="merge-log-total"><strong>'+pairs(count)+'</strong>'+
   '<b>'+gem+' '+gems(r.gems||0)+'</b></div></section>';
  return heading+best+(id==='legacy'?legacy(r):'<h3 class="merge-details-heading">'+gdText('Cards fused and results')+'</h3>'+
   '<ul class="merge-outcomes">'+data.groups.map(resultRow).join('')+'</ul>'+pager(resultPage,data.next!==null));
 }
 async function load(){
  request?.abort();
  const controller=new AbortController(),target=host;
  request=controller;
  const params=id?{merge:id,offset:offsets[resultPage]}:cursors[page]?{before:cursors[page]}:{};
  target.innerHTML=loadingMarkup(id?'Loading merge details…':'Loading your merges…');
  try{
   const data=await gameRead('merge-history',params,AbortSignal.any([controller.signal,AbortSignal.timeout(15000)]));
   if(controller.signal.aborted||host!==target)return;
   if(id){
    offsets[resultPage+1]=data.next;
    target.innerHTML=detail(data);
   }else{
    cursors[page+1]=data.next;
    target.innerHTML='<div class="history-heading"><div><h2>'+gdText('Merge history')+'</h2><p>Select a merge to see the cards used, the results and the gems earned.</p></div>'+
     '<a class="outline" href="#gacha/merge">'+gdText('Merge Station')+'</a></div>'+
     (data.entries.length?'<ul class="merge-log gd-list-board">'+data.entries.map(entry).join('')+'</ul>':'<div class="merge-history-empty gd-list-board">'+ico('clock')+'<h3>'+gdText('No merges yet','gold')+'</h3><p>Your completed fusions appear here.</p></div>')+
     pager(page,Boolean(data.next));
   }
  }catch(error){
   if(controller.signal.aborted||host!==target)return;
   target.innerHTML='<div class="empty"><p>'+enc(error.message)+'</p><button type="button" class="outline" data-retry>'+ico('retry')+' Try again</button> '+
    '<a class="outline" href="'+(id?base:'#gacha/merge')+'">'+(id?'Back to merge history':'Merge Station')+'</a></div>';
  }
 }
 return {
  show(target,mergeId){
   if(!mergeId&&!id){page=0;cursors=[null];}
   id=mergeId||null;resultPage=0;offsets=[0];host=target;host.dataset.mergeHistory="";
   target.onclick=e=>{
    const el=e.target.closest('button');if(!el)return;
    if(el.hasAttribute('data-retry'))load();
    if(el.dataset.page){if(id)resultPage+=Number(el.dataset.page);else page+=Number(el.dataset.page);load();}
   };
   load();
  },
  leave(){request?.abort();if(host)delete host.dataset.mergeHistory;host=null;}
 };
}
