import {cardGrowth,cardLevelCap,spareCopies,xpAt} from './card-growth.js';
import {feedMinimumPercent,feedQuote,feedValue} from './card-feeding.js';
import {cardRarity} from './card-rarity.js';
import {cardFace,cardStatIcon} from './card-frame.js';
import {statsFor} from './battle-engine.js';
import {stat} from './card-economy.js';

const pageSize=8;
const number=value=>value.toLocaleString('en-US');
const points=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const worth=value=>points.format(value/1000)+' pts';

export function openFeedPicker({card,owned,progress,enc,onFeed,onClose}){
 const growth=cardGrowth(progress),remaining=xpAt(cardLevelCap)-growth.xp;
 const targetValue=feedValue(card.row),currentStats=statsFor(card.row,progress),selected=new Map();
 const options=owned.filter(item=>spareCopies(item)>0).map(item=>({
  id:item.id,name:item.row[1],difficulty:item.row[6],rarity:cardRarity(item,item.row[10]||0).label,...feedQuote(item,targetValue)
 })).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||a.value-b.value||a.name.localeCompare(b.name));
 const byId=new Map(options.map(item=>[item.id,item]));
 const eligible=options.filter(item=>item.eligible).length;
 let page=0,saving=false;
 const dialog=document.createElement('dialog');
 dialog.className='card-feed-picker';
 dialog.setAttribute('aria-labelledby','cardFeedTitle');
 dialog.innerHTML='<header><div><small>Card level '+growth.level+' / '+cardLevelCap+'</small><h2 id="cardFeedTitle">Level up '+enc(card.row[1])+'</h2></div>'+
  '<button class="outline" type="button" data-close aria-label="Close level up">✕</button></header>'+
  '<p>Each spare needs at least '+feedMinimumPercent+'% of this card’s base value ('+worth(Math.ceil(targetValue*feedMinimumPercent/100))+'). Higher-value spares give more XP. Your last copy and all foils are protected.</p>'+
  '<div class="card-feed-tools"><input type="search" data-query aria-label="Search spare cards" placeholder="Search by card or difficulty" autofocus>'+
  '<select data-filter aria-label="Filter spare cards"><option value="all">All spares ('+number(options.length)+')</option><option value="eligible">Eligible ('+number(eligible)+')</option><option value="selected">Selected</option></select></div>'+
  '<div class="card-feed-list" data-list></div>'+
  '<nav class="card-feed-pages" aria-label="Spare card pages"><button class="outline" data-page="-1" aria-label="Previous page">‹</button><span data-pages></span><button class="outline" data-page="1" aria-label="Next page">›</button></nav>'+
  '<footer><div aria-live="polite" aria-atomic="true"><b data-preview></b><small data-xp></small><div class="feed-meter" aria-hidden="true"><i></i></div><small data-stat-gains></small></div>'+
  '<button type="button" class="bt-primary" data-commit>Feed selected</button><span data-error role="alert"></span></footer>';
 document.body.append(dialog);
 const el=selector=>dialog.querySelector(selector),query=el('[data-query]'),filter=el('[data-filter]'),list=el('[data-list]');
 const qty=id=>selected.get(id)||0;
 const rawXP=()=>Array.from(selected).reduce((sum,[id,count])=>sum+byId.get(id).xp*count,0);
 const limit=(option,total)=>Math.min(option.available,Math.max(0,Math.ceil((remaining-total+qty(option.id)*option.xp)/option.xp)));
 function updatePreview(){
  const total=rawXP(),xp=Math.min(remaining,total),preview=cardGrowth({xp:growth.xp+xp});
  const copies=Array.from(selected.values()).reduce((sum,count)=>sum+count,0);
  el('[data-preview]').textContent='Level '+growth.level+(copies?' → '+preview.level:'');
  el('[data-xp]').textContent=number(copies)+' '+(copies===1?'copy':'copies')+' selected · +'+number(xp)+' XP';
  const projected=statsFor(card.row,{...progress,xp:preview.xp});
  el('[data-stat-gains]').innerHTML=preview.level>growth.level?
   cardStatIcon('hp')+' +'+stat(projected.maxHp-currentStats.maxHp)+' HP · '+cardStatIcon('attack')+' +'+stat(projected.attack-currentStats.attack)+' ATK':'';
  el('.feed-meter i').style.setProperty('--xp',preview.ratio);
  el('[data-commit]').disabled=saving||!copies;
  for(const row of list.querySelectorAll('[data-quantity]')){
   const id=Number(row.dataset.quantity),option=byId.get(id),max=limit(option,total);
   const input=row.querySelector('input');
   input.max=max;
   row.querySelector('[data-delta="-1"]').disabled=saving||!qty(id);
   row.querySelector('[data-delta="1"]').disabled=saving||qty(id)>=max;
   row.querySelector('[data-max]').disabled=saving||qty(id)>=max;
  }
 }
 function renderList(){
  const term=query.value.trim().toLowerCase();
  const matching=options.filter(item=>(filter.value==='all'||(filter.value==='eligible'?item.eligible:selected.has(item.id)))&&
   (!term||[item.name,item.difficulty,item.rarity,item.id].join(' ').toLowerCase().includes(term)));
  const pages=Math.max(1,Math.ceil(matching.length/pageSize));
  page=Math.max(0,Math.min(page,pages-1));
  list.innerHTML=matching.slice(page*pageSize,(page+1)*pageSize).map(item=>{
   const name=enc(item.name);
   return '<article class="card-feed-row"'+(item.eligible?'':' data-ineligible')+'><img src="'+cardFace(item.difficulty)+'" alt=""><div><strong>'+name+'</strong>'+
    '<small>'+item.difficulty+' · '+item.rarity+' · '+number(item.available)+' spare</small><small>'+worth(item.value)+' · '+
    (item.eligible?'+'+number(item.xp)+' XP per copy':'Below 40%')+'</small></div>'+
    (item.eligible?'<div class="feed-stepper" data-quantity="'+item.id+'"><button type="button" class="outline" data-delta="-1" aria-label="Remove one '+name+'">−</button>'+
    '<input type="number" min="0" step="1" inputmode="numeric" aria-label="Copies of '+name+'" value="'+qty(item.id)+'">'+
    '<button type="button" class="outline" data-delta="1" aria-label="Add one '+name+'">+</button><button class="outline" data-max aria-label="Maximum copies of '+name+'">Max</button></div>':'')+'</article>';
  }).join('')||'<p class="feed-empty">'+(!options.length?'You need a duplicate standard card to feed.':filter.value==='selected'?'No selected cards match.':'No spares match this filter.')+'</p>';
  el('[data-pages]').textContent=(page+1)+' / '+pages;
  el('.card-feed-pages').hidden=pages===1;
  el('[data-page="-1"]').disabled=page===0;
  el('[data-page="1"]').disabled=page+1>=pages;
  list.scrollTop=0;
  updatePreview();
 }
 function changeCount(row,value){
  if(saving)return;
  const id=Number(row.dataset.quantity),option=byId.get(id);
  const count=Math.min(limit(option,rawXP()),Math.max(0,Math.floor(Number(value)||0)));
  if(count)selected.set(id,count);else selected.delete(id);
  row.querySelector('input').value=count;
  updatePreview();
 }
 query.oninput=filter.onchange=()=>{page=0;renderList()};
 list.oninput=event=>{const row=event.target.closest('[data-quantity]');if(row)changeCount(row,event.target.value)};
 dialog.onclick=async event=>{
  const button=event.target.closest('button');if(!button||button.disabled)return;
  if(button.hasAttribute('data-close')){dialog.close();return}
  if(button.dataset.page){page+=Number(button.dataset.page);renderList();return}
  const row=button.closest('[data-quantity]');
  if(row){changeCount(row,button.hasAttribute('data-max')?Number.MAX_SAFE_INTEGER:qty(Number(row.dataset.quantity))+Number(button.dataset.delta));return}
  if(!button.hasAttribute('data-commit')||saving||!selected.size)return;
  saving=true;
  el('[data-error]').textContent='';
  Array.from(dialog.querySelectorAll('input,select,button')).forEach(control=>{control.disabled=true});
  button.textContent='Feeding…';
  try{
   await onFeed(Array.from(selected,([id,count])=>({id,count})));
   dialog.close();
  }catch(error){
   saving=false;
   Array.from(dialog.querySelectorAll('input,select,button')).forEach(control=>{control.disabled=false});
   button.textContent='Feed selected';
   el('[data-error]').textContent=error.message;
   renderList();
  }
 };
 dialog.addEventListener('cancel',event=>{if(saving)event.preventDefault()});
 dialog.addEventListener('close',()=>{dialog.remove();onClose?.()},{once:true});
 renderList();dialog.showModal();
 return dialog;
}
