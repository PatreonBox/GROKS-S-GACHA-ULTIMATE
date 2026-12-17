import {tradePoints as worth} from './trade-card-view.js';
import {copyCondition,finishOf,leadCopy} from './card-copies.js';
import {compactStat} from './display-numbers.js';
import {ico} from './icons.js';
import {gdText,setGdText} from './gd-text.js';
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
 panel.innerHTML='<div class="feed-overview"><div class="feed-head"><div><h3 id="cardFeedTitle">'+ico('playerXp')+' '+gdText('Card level')+' <strong data-level></strong></h3>'+
  '<p class="feed-next" data-next></p></div><div class="feed-actions">'+
  '<button type="button" class="bt-primary feed-button" data-toggle aria-controls="cardFeedOptions" aria-expanded="false">'+gdText('Level up card')+'</button>'+
  '<button type="button" class="bt-primary feed-button feed-submit" data-feed-submit disabled hidden>'+gdText('Feed selected')+'</button>'+
  '<button type="button" class="outline feed-button" data-feed-all disabled hidden>'+gdText('Feed all')+'</button></div></div>'+
  '<div class="xp-track feed-meter" role="progressbar" aria-label="Saved card XP" aria-valuemin="0" aria-valuemax="100"><i class="feed-projected"></i><i class="feed-saved"></i></div>'+
  '<div class="feed-summary" aria-live="polite"><span data-selection></span><span data-stat-gains></span></div>'+
  '<p data-error role="alert"></p></div><div id="cardFeedOptions" class="card-feed-picker" hidden>'+
  '<div class="feed-spares-head"><h4>'+gdText('Feed cards')+'</h4><label class="feed-spares-switch"><input type="checkbox" data-only-spares checked>'+gdText('Only spare cards')+'</label></div>'+
  '<button class="outline feed-button" data-auto-level type="button">Select spares for next level</button><p class="feed-hint" data-copy-hint></p>'+
  '<div class="card-feed-tools"><label class="feed-search">'+ico('search')+'<input type="search" data-query aria-label="Search feed cards" placeholder="Search cards"></label>'+
  '<select data-filter aria-label="Filter feed cards"><option value="all">All standard cards</option><option value="xp" selected>Earns XP</option><option value="selected">Selected</option></select></div>'+
  '<div class="card-feed-list" data-list></div>'+
  '<nav class="card-feed-pages" aria-label="Feed card pages"><button type="button" class="outline" data-page="-1" aria-label="Previous page">'+ico('left')+'</button><span data-pages></span><button type="button" class="outline" data-page="1" aria-label="Next page">'+ico('right')+'</button></nav>'+
  '</div><dialog class="feed-warning" aria-labelledby="feedWarningTitle"><header><img src="/assets/ui/new-alert.webp" alt=""><h3 id="feedWarningTitle">'+gdText('Review feed')+'</h3></header>'+
  '<p data-warning-question></p><ol class="feed-risk-list" data-risk-list></ol><p data-warning-xp></p>'+
  '<div class="feed-warning-actions"><button type="button" class="outline feed-button" data-warning-cancel autofocus>'+gdText('Cancel')+'</button>'+
  '<button type="button" class="bt-primary feed-button" data-warning-confirm>'+gdText('Feed anyway')+'</button></div></dialog>';
 const el=selector=>panel.querySelector(selector);
 const picker=el('#cardFeedOptions'),query=el('[data-query]'),filter=el('[data-filter]'),list=el('[data-list]');
 const toggle=el('[data-toggle]'),submit=el('[data-feed-submit]'),meter=el('.feed-meter'),warning=el('dialog');
 const bulk=el('[data-feed-all]'),spares=el('[data-only-spares]');
 const qty=id=>selected.get(id)||0;
 const limit=option=>option.quote.xp?Math.min(option.quote.available,Math.ceil(growth.room/option.quote.xp)):0;
 const selection=()=>Array.from(selected,([id,count])=>({...byId.get(id),count}));
 function drawPreview(){
  const lines=selection(),plan=planFeeding(growth.room,lines);
  const preview=cardGrowth({xp:growth.xp+plan.xp},difficulty),crossesLevel=preview.level>growth.level;
  const left=lines.reduce((sum,line)=>sum+line.count,0)-plan.consumed;
  setGdText(el('[data-level]'),growth.level+' / '+growth.cap);
  setGdText(el('[data-next]'),growth.maxed?'Max level':number(growth.remaining)+' XP to level '+(growth.level+1));
  const label=plan.consumed===1?'copy':'copies';
  setGdText(el('[data-selection]'),plan.consumed?(crossesLevel?'Level '+growth.level+' → '+preview.level+' · ':'')+
   number(plan.consumed)+' '+label+' · +'+number(plan.xp)+' XP'+
   (plan.wasted?' · '+number(plan.wasted)+' XP over cap':'')+(left?' · '+number(left)+' kept':''):'');
  meter.setAttribute('aria-valuenow',Math.round(growth.ratio*100));
  meter.setAttribute('aria-valuetext',growth.maxed?'Max level':number(growth.stepXP)+' of '+number(growth.stepSize)+' XP saved');
  meter.style.setProperty('--xp-saved',growth.ratio);
  meter.style.setProperty('--xp-projected',crossesLevel?1:preview.ratio);

  const gains=el('[data-stat-gains]');
  if(growth.maxed)gains.replaceChildren();
  else{
   const key=leadCopy(card),finish=finishOf(key),condition=copyCondition(card,key);
   const current=statsFor(card.row,progress,undefined,finish,condition);
   const next=statsFor(card.row,{...progress,xp:crossesLevel?preview.xp:xpAt(growth.level+1)},undefined,finish,condition);
   const hp=next.maxHp-current.maxHp,attack=next.attack-current.attack;
   gains.innerHTML=(crossesLevel?'':'<small>'+gdText('Next level')+'</small>')+
    '<span>'+cardStatIcon('hp')+' '+gdText('+'+stat(hp)+' HP')+'</span><span>'+cardStatIcon('attack')+' '+gdText('+'+stat(attack)+' ATK')+'</span>';
  }
  submit.disabled=saving||!plan.consumed;
  bulk.disabled=saving||growth.maxed||!options.some(option=>option.quote.xp>0);
  spares.disabled=saving;
  el('[data-auto-level]').disabled=saving||growth.maxed||!spares.checked||!options.some(o=>o.quote.xp&&!o.quote.valuable&&!o.rank&&o.card.copies>1);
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
  const matching=options.filter(item=>(filter.value==='all'||(filter.value==='xp'?item.quote.xp>0:selected.has(item.id)))&&
   (!term||item.search.includes(term)));
  const pages=Math.max(1,Math.ceil(matching.length/pageSize));
  page=Math.max(0,Math.min(page,pages-1));
  list.innerHTML=matching.slice(page*pageSize,(page+1)*pageSize).map(item=>{
   const name=enc(item.name),quote=item.quote;
   const earns=quote.xp>0,prize=(earns?'+':'')+number(quote.xp)+' XP';
   const details='<img src="'+cardFace(item.difficulty)+'" alt=""><span><strong>'+gdText(item.name)+'</strong>'+
    '<small>'+item.difficulty+' · '+item.rarity+' · '+number(quote.available)+' available</small>'+
    '<small>'+worth(quote.value)+(item.rank?' <span class="spare-value">· #'+number(item.rank)+' best</span>':
     quote.valuable?' <span class="spare-value">· High value</span>':'')+'</small></span>';
   return '<article class="card-feed-row" data-spare="'+item.id+'" data-feeds="'+earns+'">'+
    '<button type="button" class="feed-choice" data-pick-spare aria-label="'+name+', '+prize+' per copy" aria-pressed="false">'+details+'</button>'+
    '<strong class="feed-xp-badge" title="'+(earns?'XP per copy':'This card stays in your collection')+'">'+gdText(prize)+'</strong>'+
    '<div class="feed-stepper"><button type="button" class="outline" data-delta="-1" aria-label="Remove one '+name+'">'+ico('removeCopy')+'</button>'+
    '<input type="number" min="0" step="1" inputmode="numeric" aria-label="Copies of '+name+'" value="'+qty(item.id)+'">'+
    '<button type="button" class="outline" data-delta="1" aria-label="Add one '+name+'">'+ico('addCopy')+'</button>'+
    '<button type="button" class="outline feed-button" data-max aria-label="Maximum copies of '+name+'">'+gdText('Max')+'</button></div></article>';
  }).join('')||'<p class="feed-empty">'+gdText(!options.length?(spares.checked?'No spare standard copies':'No available standard copies'):'No cards match this view')+'</p>';
  setGdText(el('[data-pages]'),(page+1)+' / '+pages);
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
  toggle.className='feed-button '+(expanded?'outline':'bt-primary');
  setGdText(toggle,expanded?'Hide cards':'Level up card');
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
   filter.options[0].textContent='All standard cards ('+number(options.length)+')';
   filter.options[1].textContent='Earns XP ('+number(options.filter(option=>option.quote.xp>0).length)+')';
  }
  if(warning.open&&previous!==growth.xp)warning.close();
  for(const [id,count] of selected){
   const option=byId.get(id),max=option?limit(option):0;
   if(max)selected.set(id,Math.min(count,max));else selected.delete(id);
  }
  el('[data-copy-hint]').textContent=spares.checked?'The shortcut skips your top 15 and valuable cards. Review the selection before feeding.':
   'Last standard copies can be spent. Foils, active teams, and cards worth 0 XP stay protected.';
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
  setGdText(el('#feedWarningTitle'),top.length?'Feed top cards?':all?'Feed all cards?':'Feed a high-value card?');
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
  setGdText(el('[data-warning-xp]'),'+'+number(plan.xp)+' XP'+(plan.wasted?' · '+number(plan.wasted)+' XP over the cap':''));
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
 // Preview only. This shortcut never picks singletons, top-15 cards or high-value prints.
 el('[data-auto-level]').onclick=()=>{
  if(saving||!spares.checked||growth.maxed)return;
  selected.clear();
  const safe=allFeedLines(options.filter(o=>!o.quote.valuable&&!o.rank&&o.card.copies>1));
  const plan=planFeeding(growth.remaining,safe);
  for(const item of plan.items)selected.set(item.id,item.count);
  query.value='';filter.value='selected';page=0;renderList();
 };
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
