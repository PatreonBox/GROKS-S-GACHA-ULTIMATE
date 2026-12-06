import {finishLabels} from './card-finishes.js';
import {playableCard} from './card-frame.js';
import {compactStat} from './display-numbers.js';
import {gdText,setGdText} from './gd-text.js';
import {ico} from './icons.js';
import {cardCategories} from './pack-engine.js';
import {squadPrint} from './squad-print.js';

const pageSize=12;

export function openTrainingPicker({cards,selected,coverSource,enc,statsFor,onPick,onClose}){
 const dialog=document.createElement('dialog');
 dialog.className='player-dialog training-picker';
 dialog.setAttribute('aria-labelledby','training-picker-title');
 dialog.innerHTML='<header class="player-dialog-head"><h2 id="training-picker-title">'+gdText('Choose a training card')+'</h2>'+
  '<button type="button" class="iconbtn" data-close-picker aria-label="Close training card picker">'+ico('x')+'</button></header>'+
  '<div class="training-pick-filters"><label>'+gdText('Find cards')+'<span class="training-pick-search">'+ico('search')+
  '<input type="search" placeholder="Level, creator or ID" maxlength="80"></span></label>'+
  '<label>'+gdText('Difficulty')+'<select data-difficulty><option value="">All difficulties</option>'+
  cardCategories.map(kind=>'<option>'+kind+'</option>').join('')+'</select></label>'+
  '<label>'+gdText('Active finish')+'<select data-active-finish><option value="">All finishes</option>'+
  Object.entries(finishLabels).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></label></div>'+
  '<div class="training-pick-results"><div class="training-pick-grid"></div><p data-no-matches hidden>'+gdText('No matching owned cards')+'</p></div>'+
  '<footer class="training-pick-footer"><p data-match-count role="status"></p><nav aria-label="Training card pages">'+
  '<button type="button" data-page="-1" aria-label="Previous page">'+ico('left')+'</button><span data-page-number></span>'+
  '<button type="button" data-page="1" aria-label="Next page">'+ico('right')+'</button></nav></footer>';
 const query=dialog.querySelector('input'),difficulty=dialog.querySelector('[data-difficulty]'),finish=dialog.querySelector('[data-active-finish]');
 const results=dialog.querySelector('.training-pick-results'),grid=dialog.querySelector('.training-pick-grid');
 const pages=dialog.querySelector('nav'),previous=pages.querySelector('[data-page="-1"]'),next=pages.querySelector('[data-page="1"]');
 const count=dialog.querySelector('[data-match-count]'),pageNumber=dialog.querySelector('[data-page-number]');
 const empty=dialog.querySelector('[data-no-matches]');
 let owned,entries=[],page=0,picked=selected;

 function draw(){
  const words=query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=entries.filter(({card,print,search})=>(!difficulty.value||card.row[6]===difficulty.value)&&
   (!finish.value||print.finish===finish.value)&&words.every(word=>search.includes(word)));
  const totalPages=Math.max(1,Math.ceil(matches.length/pageSize));
  page=Math.min(Math.max(0,page),totalPages-1);
  const focused=document.activeElement?.dataset.pickTrainingCard;
  grid.innerHTML=matches.slice(page*pageSize,(page+1)*pageSize).map(({card,print})=>{
   const stats=statsFor(card),active=card.id===picked;
   const label=[card.row[1],card.row[6],finishLabels[print.finish],'Card level '+stats.level].join(', ');
   const flags=active?'<span class="card-action-tag">'+ico('check')+gdText('Selected')+'</span>':'';
   return playableCard({...card,...print},coverSource,{stats,tag:'button',classes:'training-pick-card',flags,
    attrs:'data-pick-training-card="'+card.id+'" aria-pressed="'+active+'" aria-label="'+enc(label)+'"'});
  }).join('');
  empty.hidden=Boolean(matches.length);
  pages.hidden=totalPages<2;
  previous.disabled=page===0;
  next.disabled=page+1>=totalPages;
  setGdText(count,compactStat(matches.length)+(matches.length===1?' card':' cards'));
  setGdText(pageNumber,(page+1)+' / '+totalPages);
  if(focused)(grid.querySelector('[data-pick-training-card="'+CSS.escape(focused)+'"]')||query).focus({preventScroll:true});
 }

 function update(collection,cardId){
  const first=owned===undefined;
  if(owned!==collection){
   owned=collection;
   entries=owned.filter(card=>card.copies>0).map(card=>({card,print:squadPrint(card),
    search:[card.id,card.row[1],card.row[2],card.row[6]].join(' ').toLowerCase()}));
  }
  picked=cardId;
  if(first)page=Math.floor(Math.max(0,entries.findIndex(({card})=>card.id===picked))/pageSize);
  draw();
 }

 const filter=()=>{page=0;results.scrollTop=0;draw()};
 query.addEventListener('input',filter);
 difficulty.addEventListener('change',filter);
 finish.addEventListener('change',filter);
 dialog.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||button.disabled)return;
  if(button.hasAttribute('data-close-picker'))dialog.close();
  if(button.dataset.pickTrainingCard&&onPick(Number(button.dataset.pickTrainingCard))&&dialog.open)dialog.close();
  if(button.dataset.page){
   page+=Number(button.dataset.page);results.scrollTop=0;draw();
   if(button.disabled)(button===next?previous:next).focus({preventScroll:true});
  }
 });
 dialog.addEventListener('close',()=>{dialog.remove();onClose();},{once:true});
 document.body.append(dialog);
 update(cards,selected);
 dialog.showModal();
 query.focus();
 return {dialog,update};
}
