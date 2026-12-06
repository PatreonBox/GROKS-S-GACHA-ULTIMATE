import {tradePoints as worth} from './trade-card-view.js';
import {finishOf,leadCopy} from './card-copies.js';
import {compactStat} from './display-numbers.js';
import {ico} from './icons.js';
import {cardGrowth,xpAt} from './card-growth.js';
import {allFeedLines,feedingOptions,feedPlanKey,feedWarningPercent,planFeeding,topFeedItems,topFeedKey} from './card-feeding.js';
import {cardRarity} from './card-rarity.js';
import {cardFace,cardStatIcon} from './card-frame.js';
import {statsFor} from './battle-engine.js';
import {stat} from './card-economy.js';

const pageSize=6;
const number=compactStat;

export function createFeedPicker({card,enc,onFeed}){
 const difficulty=card.row[6],selected=new Map();
 let progress,growth,ownedCards,options,byId,wallet,stockKey,page=0,expanded=false,saving=false,review;
 const panel=document.createElement('section');
 panel.className='card-feeding';
 panel.setAttribute('aria-labelledby','cardFeedTitle');
 panel.innerHTML='<div class="feed-overview"><div class="feed-head"><div><h3 id="cardFeedTitle">Card level <strong data-level></strong></h3>'+
  '<p class="feed-next" data-next></p></div><div class="feed-actions">'+
  '<button type="button" class="bt-primary" data-toggle aria-controls="cardFeedOptions" aria-expanded="false">Level up card</button>'+
  '<button type="button" class="bt-primary feed-submit" data-feed-submit disabled hidden>Feed selected</button><button type="button" class="outline" data-feed-all disabled hidden>Feed all</button></div></div>'+
  '<div class="feed-meter" role="progressbar" aria-label="Saved card XP" aria-valuemin="0" aria-valuemax="100"><i class="feed-projected"></i><i class="feed-saved"></i></div>'+
  '<div class="feed-summary" aria-live="polite"><span data-selection></span><span data-stat-gains></span></div>'+
  '<p data-error role="alert"></p></div><div id="cardFeedOptions" class="card-feed-picker" hidden>'+
  '<div class="feed-spares-head"><h4>Feed cards</h4><label class="feed-spares-switch"><input type="checkbox" data-only-spares checked>Only spare cards</label></div>'+
  '<p class="feed-hint" data-copy-hint></p>'+
  '<div class="card-feed-tools"><input type="search" data-query aria-label="Search feed cards" placeholder="Search cards">'+
  '<select data-filter aria-label="Filter feed cards"><option value="all">All cards</option><option value="selected">Selected</option></select></div>'+
  '<div class="card-feed-list" data-list></div>'+
  '<nav class="card-feed-pages" aria-label="Feed card pages"><button type="button" class="outline" data-page="-1" aria-label="Previous page">'+ico('left')+'</button><span data-pages></span><button type="button" class="outline" data-page="1" aria-label="Next page">'+ico('right')+'</button></nav>'+
  '</div><dialog class="feed-warning" aria-labelledby="feedWarningTitle"><div class="feed-warning-icon" aria-hidden="true">!</div>'+
  '<h3 id="feedWarningTitle">Review feed</h3><p data-warning-question></p><ol class="feed-risk-list" data-risk-list></ol><p data-warning-xp></p>'+
  '<div class="feed-warning-actions"><button type="button" class="outline" data-warning-cancel autofocus>Cancel</button>'+
  '<button type="button" class="bt-primary" data-warning-confirm>Feed anyway</button></div></dialog>';

 const el=selector=>panel.querySelector(selector);
 const picker=el('#cardFeedOptions'),query=el('[data-query]'),filter=el('[data-filter]'),list=el('[data-list]');
 const toggle=el('[data-toggle]'),submit=el('[data-feed-submit]'),meter=el('.feed-meter'),warning=el('dialog');
 const bulk=el('[data-feed-all]'),spares=el('[data-only-spares]');
 const qty=id=>selected.get(id)||0;
 const limit=option=>Math.min(option.quote.available,Math.ceil(growth.room/option.quote.xp));
 const selection=()=>Array.from(selected,([id,count])=>({...byId.get(id),count}));
 function drawPreview(){
  const lines=selection(),plan=planFeeding(growth.room,lines);
  const preview=cardGrowth({xp:growth.xp+plan.xp},difficulty),crossesLevel=preview.level>growth.level;
  const left=lines.reduce((sum,line)=>sum+line.count,0)-plan.consumed;
  el('[data-level]').textContent=growth.level+' / '+growth.cap;
  el('[data-next]').textContent=growth.maxed?'Max level':number(growth.remaining)+' XP to level '+(growth.level+1);
  const label=plan.consumed===1?'copy':'copies';
  el('[data-selection]').textContent=plan.consumed?(crossesLevel?'Level '+growth.level+' → '+preview.level+' · ':'')+
   number(plan.consumed)+' '+label+' · +'+number(plan.xp)+' XP'+
   (plan.wasted?' · '+number(plan.wasted)+' XP over cap':'')+(left?' · '+number(left)+' kept':''):'';
  meter.setAttribute('aria-valuenow',Math.round(growth.ratio*100));
  meter.setAttribute('aria-valuetext',growth.maxed?'Max level':number(growth.stepXP)+' of '+number(growth.stepSize)+' XP saved');
  meter.style.setProperty('--xp-saved',growth.ratio);
  meter.style.setProperty('--xp-projected',crossesLevel?1:preview.ratio);

  const gains=el('[data-stat-gains]');
  if(growth.maxed)gains.replaceChildren();
  else{
   const finish=finishOf(leadCopy(card));
   const current=statsFor(card.row,progress,undefined,finish);
   const next=statsFor(card.row,{...progress,xp:crossesLevel?preview.xp:xpAt(growth.level+1)},undefined,finish);
   const hp=next.maxHp-current.maxHp,attack=next.attack-current.attack;
   gains.innerHTML=(crossesLevel?'':'<small>Next level</small>')+
    '<span>'+cardStatIcon('hp')+' +'+stat(hp)+' HP</span><span>'+cardStatIcon('attack')+' +'+stat(attack)+' ATK</span>';
  }
  submit.disabled=saving||!plan.consumed;
  submit.textContent='Feed selected';
  bulk.disabled=saving||growth.maxed||!options.length;
  spares.disabled=saving;
  for(const row of list.querySelectorAll('[data-spare]')){
   const id=Number(row.dataset.spare),count=qty(id),option=byId.get(id);
   if(!option.quote.eligible)continue;
   const max=limit(option),choice=row.querySelector('[data-pick-spare]'),input=row.querySelector('input');
   row.dataset.selected=String(count>0);
   input.max=max;
   if(document.activeElement!==input||Number(input.value)>max)input.value=count;
   input.disabled=saving||!max;
   choice.disabled=saving||!max;
   choice.setAttribute('aria-pressed',String(count>0));
   row.querySelector('[data-delta="-1"]').disabled=saving||!count;
   row.querySelector('[data-delta="1"]').disabled=saving||count>=max;
   row.querySelector('[data-max]').disabled=saving||count>=max;
  }
 }
 function renderList(){
  const term=query.value.trim().toLowerCase();
  const matching=options.filter(item=>(filter.value==='all'||selected.has(item.id))&&
   (!term||item.search.includes(term)));
  const pages=Math.max(1,Math.ceil(matching.length/pageSize));
  page=Math.max(0,Math.min(page,pages-1));
  list.innerHTML=matching.slice(page*pageSize,(page+1)*pageSize).map(item=>{
   const name=enc(item.name),quote=item.quote;
   const details='<img src="'+cardFace(item.difficulty)+'" alt=""><span><strong>'+name+'</strong>'+
    '<small>'+item.difficulty+' · '+item.rarity+' · '+number(quote.available)+' available</small>'+
    '<small>'+worth(quote.value)+' · +'+number(quote.xp)+' XP per copy'+
    (item.rank?' <span class="spare-value">· #'+number(item.rank)+' best</span>':quote.valuable?' <span class="spare-value">· High value</span>':'')+'</small></span>';
   return '<article class="card-feed-row" data-spare="'+item.id+'">'+
    '<button type="button" class="feed-choice" data-pick-spare aria-pressed="false">'+details+'</button>'+
    '<div class="feed-stepper"><button type="button" class="outline" data-delta="-1" aria-label="Remove one '+name+'">'+ico('removeCopy')+'</button>'+
    '<input type="number" min="0" step="1" inputmode="numeric" aria-label="Copies of '+name+'" value="'+qty(item.id)+'">'+
    '<button type="button" class="outline" data-delta="1" aria-label="Add one '+name+'">'+ico('addCopy')+'</button>'+
    '<button type="button" class="outline" data-max aria-label="Maximum copies of '+name+'">Max</button></div></article>';
  }).join('')||'<p class="feed-empty">'+(!options.length?(spares.checked?'No spare standard copies.':'No available standard copies.'):'No cards match this view.')+'</p>';
  el('[data-pages]').textContent=(page+1)+' / '+pages;
  el('.card-feed-pages').hidden=pages===1;
  el('[data-page="-1"]').disabled=page===0;
  el('[data-page="1"]').disabled=page+1>=pages;
  drawPreview();
 }
 function changeCount(id,value){
  if(saving)return;
  const count=Math.max(0,Math.min(limit(byId.get(id)),Math.floor(Number(value)||0)));
  if(count)selected.set(id,count);else selected.delete(id);
  if(filter.value==='selected'&&!count)renderList();else drawPreview();
 }
 function expand(open=true){
  expanded=open&&!growth.maxed;
  panel.dataset.expanded=String(expanded);
  picker.hidden=!expanded;
  toggle.hidden=growth.maxed;
  toggle.className=expanded?'outline':'bt-primary';
  toggle.textContent=expanded?'Hide cards':'Level up card';
  toggle.setAttribute('aria-expanded',String(expanded));
  submit.hidden=bulk.hidden=!expanded;
 }
 function update(owned,nextWallet){
  const previous=growth?.xp;
  wallet=nextWallet;progress=wallet.training?.[card.id];growth=cardGrowth(progress,difficulty);
  const key=JSON.stringify([spares.checked,wallet.trainingRevision,wallet.squad,wallet.feedReservations,
   wallet.battle?.id,wallet.battle?.status,
   Object.entries(wallet.injuries||{}).filter(([,until])=>until>Date.now()).map(([id])=>id)]);
  if(owned!==ownedCards||key!==stockKey){
   if(warning.open)warning.close();
   ownedCards=owned;stockKey=key;
   options=feedingOptions(owned,wallet,card,spares.checked).map(option=>{
    const {row}=option.card,[,name,,,,,difficulty]=row,rarity=cardRarity(row,row[10]||0).label;
    return {...option,name,difficulty,rarity,search:[name,difficulty,rarity,option.id].join(' ').toLowerCase()};
   });
   byId=new Map(options.map(item=>[item.id,item]));
   filter.options[0].textContent='All cards ('+number(options.length)+')';
  }
  if(warning.open&&previous!==growth.xp)warning.close();
  for(const [id,count] of selected){
   const option=byId.get(id),max=option?limit(option):0;
   if(max)selected.set(id,Math.min(count,max));else selected.delete(id);
  }
  el('[data-copy-hint]').textContent=spares.checked?'Keeps one copy of every card. Stronger cards give more XP.':
   'Last standard copies can be spent. Foils, this card and active teams stay protected.';
  expand(expanded);renderList();
 }
 async function commit(args){
  saving=true;el('[data-error]').textContent='';drawPreview();
  try{await onFeed(args,()=>selected.clear())}
  catch(error){el('[data-error]').textContent=error.message;}
  finally{saving=false;renderList();}
 }
 function requestFeed(all){
  if(saving||warning.open)return;
  const lines=all?allFeedLines(options):selection(),plan=planFeeding(growth.room,lines);
  if(!plan.consumed)return;
  const top=topFeedItems(plan),valuable=plan.items.some(item=>item.valuable);
  const args={targetCopy:leadCopy(ownedCards.find(item=>item.id===card.id)),onlySpares:spares.checked,expectedXP:growth.xp,expectedPlan:feedPlanKey(plan),
   ...(all?{all:true}:{sources:plan.items.map(({id,count})=>({id,count}))})};
  if(!all&&!top.length&&!valuable){commit(args);return}
  review={...args,confirmedWaste:plan.wasted,confirmedTop:topFeedKey(plan)};
  const last=plan.items.filter(item=>item.last).length;
  el('#feedWarningTitle').textContent=top.length?'Feed top cards?':all?'Feed all cards?':'Feed a high-value card?';
  el('[data-warning-question]').textContent=number(plan.consumed)+(plan.consumed===1?' copy':' copies')+' to '+card.row[1]+'. '+
   (last?number(last)+(last===1?' card will lose its last copy. ':' cards will lose their last copy. '):'')+
   (all?'Weakest first across your collection. ':'')+
   (top.length?'These are in your top 15.':valuable?'Includes cards worth at least '+feedWarningPercent+'% of the target.':'');
  const risks=el('[data-risk-list]');risks.replaceChildren();
  for(const {id,rank,count} of top){
   const item=document.createElement('li');item.textContent='#'+rank+' '+byId.get(id).name+' ×'+number(count);risks.append(item);
  }
  if(!top.length&&valuable){
   const risky=plan.items.filter(item=>item.valuable);
   for(const {id,count} of risky.slice(0,15)){
    const item=document.createElement('li');item.textContent=byId.get(id).name+' ×'+number(count);risks.append(item);
   }
   if(risky.length>15){const more=document.createElement('li');more.textContent='+'+number(risky.length-15)+' more';risks.append(more)}
  }
  el('[data-warning-xp]').textContent='+'+number(plan.xp)+' XP'+(plan.wasted?' · '+number(plan.wasted)+' XP over the cap':'');
  warning.showModal();
 }
 spares.onchange=()=>{page=0;update(ownedCards,wallet)};
 query.oninput=filter.onchange=()=>{page=0;renderList()};
 list.addEventListener('input',event=>{
  if(event.target.matches('input'))changeCount(Number(event.target.closest('[data-spare]').dataset.spare),event.target.value);
 });
 list.addEventListener('change',event=>{
  const row=event.target.closest('[data-spare]');
  if(event.target.matches('input')&&row)event.target.value=qty(Number(row.dataset.spare));
 });
 toggle.onclick=()=>expand(!expanded);
 submit.onclick=()=>requestFeed(false);
 bulk.onclick=()=>requestFeed(true);
 el('[data-warning-cancel]').onclick=()=>warning.close();
 el('[data-warning-confirm]').onclick=()=>{
  const confirmed=review;
  warning.close();
  if(confirmed&&!saving)commit(confirmed);
 };
 warning.addEventListener('close',()=>{review=null});
 panel.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||button.disabled)return;
  if(button.dataset.page){page+=Number(button.dataset.page);renderList();return}
  const source=button.closest('[data-spare]');
  if(!source)return;
  const id=Number(source.dataset.spare),count=qty(id);
  changeCount(id,button.hasAttribute('data-pick-spare')?Number(!count):button.hasAttribute('data-max')?
   limit(byId.get(id)):count+Number(button.dataset.delta));
 });
 return {panel,id:card.id,update,open:()=>expand(),closeWarning:()=>{if(warning.open)warning.close()}};
}
