import {ico} from './icons.js';
import {cardGrowth,xpAt} from './card-growth.js';
import {feedMinimumPercent,feedQuote,feedValue,feedWarningPercent,planFeeding} from './card-feeding.js';
import {cardRarity} from './card-rarity.js';
import {cardFace,cardStatIcon} from './card-frame.js';
import {statsFor} from './battle-engine.js';
import {stat} from './card-economy.js';

const pageSize=6;
const number=value=>value.toLocaleString('en-US');
const points=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const worth=value=>points.format(value/1000)+' pts';

export function createFeedPicker({card,enc,onFeed}){
 const difficulty=card.row[6],targetValue=feedValue(card.row),selected=new Map();
 let progress,growth,ownedCards,options,byId,page=0,expanded=false,saving=false,review;
 const panel=document.createElement('section');
 panel.className='card-feeding';
 panel.setAttribute('aria-labelledby','cardFeedTitle');
 panel.innerHTML='<div class="feed-overview"><div class="feed-head"><div><h3 id="cardFeedTitle">Card level <strong data-level></strong></h3>'+
  '<p class="feed-next" data-next></p></div><div class="feed-actions">'+
  '<button type="button" class="bt-primary" data-toggle aria-controls="cardFeedOptions" aria-expanded="false">Level up card</button>'+
  '<button type="button" class="bt-primary feed-submit" data-feed-submit disabled hidden>Feed selected</button></div></div>'+
  '<div class="feed-meter" role="progressbar" aria-label="Saved card XP" aria-valuemin="0" aria-valuemax="100"><i class="feed-projected"></i><i class="feed-saved"></i></div>'+
  '<div class="feed-summary" aria-live="polite"><span data-selection></span><span data-stat-gains></span></div>'+
  '<p data-error role="alert"></p></div><div id="cardFeedOptions" class="card-feed-picker" hidden>'+
  '<div class="feed-spares-head"><h4>Spare cards</h4><p>Requires '+feedMinimumPercent+'% of this card’s base value ('+worth(Math.ceil(targetValue*feedMinimumPercent/100))+'). Your last copy and foils are protected.</p></div>'+
  '<div class="card-feed-tools"><input type="search" data-query aria-label="Search spare cards" placeholder="Search spare cards">'+
  '<select data-filter aria-label="Filter spare cards"><option value="eligible">Eligible spares</option><option value="all">All spares</option><option value="selected">Selected</option></select></div>'+
  '<div class="card-feed-list" data-list></div>'+
  '<nav class="card-feed-pages" aria-label="Spare card pages"><button type="button" class="outline" data-page="-1" aria-label="Previous page">'+ico('left')+'</button><span data-pages></span><button type="button" class="outline" data-page="1" aria-label="Next page">'+ico('right')+'</button></nav>'+
  '</div><dialog class="feed-warning" aria-labelledby="feedWarningTitle"><div class="feed-warning-icon" aria-hidden="true">!</div>'+
  '<h3 id="feedWarningTitle">Feed a high-value spare?</h3><p data-warning-question></p><p data-warning-xp></p>'+
  '<div class="feed-warning-actions"><button type="button" class="outline" data-warning-cancel autofocus>Cancel</button>'+
  '<button type="button" class="bt-primary" data-warning-confirm>Feed anyway</button></div></dialog>';

 const el=selector=>panel.querySelector(selector);
 const picker=el('#cardFeedOptions'),query=el('[data-query]'),filter=el('[data-filter]'),list=el('[data-list]');
 const toggle=el('[data-toggle]'),submit=el('[data-feed-submit]'),meter=el('.feed-meter'),warning=el('dialog');
 const qty=id=>selected.get(id)||0;
 const limit=option=>Math.min(option.quote.available,Math.ceil(growth.room/option.quote.xp));
 const selection=()=>Array.from(selected,([id,count])=>({id,count,quote:byId.get(id).quote}));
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
   const current=statsFor(card.row,progress);
   const next=statsFor(card.row,{...progress,xp:crossesLevel?preview.xp:xpAt(growth.level+1)});
   const hp=next.maxHp-current.maxHp,attack=next.attack-current.attack;
   gains.innerHTML=(crossesLevel?'':'<small>Next level</small>')+
    '<span>'+cardStatIcon('hp')+' +'+stat(hp)+' HP</span><span>'+cardStatIcon('attack')+' +'+stat(attack)+' ATK</span>';
  }
  submit.disabled=saving||!plan.consumed;
  submit.textContent=saving?'Feeding…':plan.consumed?'Feed '+number(plan.consumed)+' '+label:'Feed selected';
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
  const matching=options.filter(item=>(filter.value==='all'||(filter.value==='eligible'?item.quote.eligible:selected.has(item.id)))&&
   (!term||item.search.includes(term)));
  const pages=Math.max(1,Math.ceil(matching.length/pageSize));
  page=Math.max(0,Math.min(page,pages-1));
  list.innerHTML=matching.slice(page*pageSize,(page+1)*pageSize).map(item=>{
   const name=enc(item.name),quote=item.quote;
   const details='<img src="'+cardFace(item.difficulty)+'" alt=""><span><strong>'+name+'</strong>'+
    '<small>'+item.difficulty+' · '+item.rarity+' · '+number(quote.available)+' spare</small>'+
    '<small>'+worth(quote.value)+' · '+(quote.eligible?'+'+number(quote.xp)+' XP per copy':'Below '+feedMinimumPercent+'%')+
    (quote.valuable?' <span class="spare-value">· High value</span>':'')+'</small></span>';
   return '<article class="card-feed-row" data-spare="'+item.id+'">'+(quote.eligible?
    '<button type="button" class="feed-choice" data-pick-spare aria-pressed="false">'+details+'</button>'+
    '<div class="feed-stepper"><button type="button" class="outline" data-delta="-1" aria-label="Remove one '+name+'">−</button>'+
    '<input type="number" min="0" step="1" inputmode="numeric" aria-label="Copies of '+name+'" value="'+qty(item.id)+'">'+
    '<button type="button" class="outline" data-delta="1" aria-label="Add one '+name+'">+</button>'+
    '<button type="button" class="outline" data-max aria-label="Maximum copies of '+name+'">Max</button></div>':
    '<div class="feed-choice" data-ineligible>'+details+'</div>')+'</article>';
  }).join('')||'<p class="feed-empty">'+(!options.length?'Collect a duplicate card to get a spare.':
   filter.value==='eligible'&&!term?'No eligible spares. You can check All spares or train in a drill.':'No spares match this view.')+'</p>';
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
  toggle.textContent=expanded?'Hide spares':'Level up card';
  toggle.setAttribute('aria-expanded',String(expanded));
  submit.hidden=!expanded;
 }
 function update(owned,nextProgress){
  progress=nextProgress;
  const next=cardGrowth(progress,difficulty);
  if(warning.open&&(growth.xp!==next.xp||owned!==ownedCards))warning.close();
  growth=next;
  if(owned!==ownedCards){
   ownedCards=owned;
   options=owned.filter(item=>item.copies>1).map(item=>{
    const [,name,,,,,difficulty]=item.row,rarity=cardRarity(item,item.row[10]||0).label;
    return {id:item.id,name,difficulty,rarity,quote:feedQuote(item,targetValue),
     search:[name,difficulty,rarity,item.id].join(' ').toLowerCase()};
   }).filter(item=>item.quote.available>0).sort((a,b)=>Number(b.quote.eligible)-Number(a.quote.eligible)||
    a.quote.value-b.quote.value||a.name.localeCompare(b.name));
   byId=new Map(options.map(item=>[item.id,item]));
   filter.options[0].textContent='Eligible spares ('+number(options.filter(item=>item.quote.eligible).length)+')';
   filter.options[1].textContent='All spares ('+number(options.length)+')';
  }
  for(const [id,count] of selected){
   const option=byId.get(id),max=option?.quote.eligible?limit(option):0;
   if(max)selected.set(id,Math.min(count,max));else selected.delete(id);
  }
  expand(expanded);
  renderList();
 }
 async function commit(lines,confirmedWaste){
  saving=true;
  el('[data-error]').textContent='';
  drawPreview();
  try{
   await onFeed({sources:lines.map(({id,count})=>({id,count})),expectedXP:growth.xp,confirmedWaste},()=>selected.clear());
  }catch(error){el('[data-error]').textContent=error.message;}
  finally{saving=false;renderList();}
 }
 query.oninput=filter.onchange=()=>{page=0;renderList()};
 list.addEventListener('input',event=>{
  if(event.target.matches('input'))changeCount(Number(event.target.closest('[data-spare]').dataset.spare),event.target.value);
 });
 list.addEventListener('change',event=>{
  const row=event.target.closest('[data-spare]');
  if(event.target.matches('input')&&row)event.target.value=qty(Number(row.dataset.spare));
 });
 toggle.onclick=()=>expand(!expanded);
 submit.onclick=()=>{
  const lines=selection(),plan=planFeeding(growth.room,lines),valuable=plan.items.filter(item=>item.valuable);
  if(saving||!plan.consumed)return;
  if(!valuable.length){commit(lines);return}
  review={lines,wasted:plan.wasted};
  const name=valuable.length===1?byId.get(valuable[0].id).name:number(valuable.length)+' high-value cards';
  el('[data-warning-question]').textContent='Are you sure you want to feed '+name+' to '+card.row[1]+'? '+(valuable.length===1?'This spare is':'These spares are')+
   ' worth at least '+feedWarningPercent+'% of the target.';
  el('[data-warning-xp]').textContent='+'+number(plan.xp)+' XP applied · '+number(plan.wasted)+' XP wasted'+(plan.wasted?' at the level cap.':'.');
  warning.showModal();
 };
 el('[data-warning-cancel]').onclick=()=>warning.close();
 el('[data-warning-confirm]').onclick=()=>{
  const confirmed=review;
  warning.close();
  if(confirmed&&!saving)commit(confirmed.lines,confirmed.wasted);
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
