import {guardEditorClose} from './unsaved-changes.js';
import {cardCategories} from './pack-engine.js';
import {copiesByFinish} from './trade-rules.js';
import {squadPrint} from './squad-print.js';
import {playableCard} from './card-frame.js';
import {gdText,setGdText} from './gd-text.js';
import {ico} from './icons.js';

const pageSize=12;
const labels={standard:'Normal',holo:'Holo',antimatter:'Antimatter'};

export function openSquadEditor({title,initial,loadCards,coverSource,enc,statsFor,minimum=1,available=()=>true,onSave,onClose}){
 const dialog=document.createElement('dialog');
 dialog.className='pvp-lobby-dialog squad-editor';
 dialog.setAttribute('aria-label',title);
 dialog.innerHTML='<header><h2>'+gdText(title)+'</h2><button type="button" class="iconbtn" data-squad-close aria-label="Close squad editor">'+ico('x')+'</button></header>'+
  '<div class="pvp-squad-selected" data-selected aria-label="Squad in turn order"></div>'+
  '<div class="pvp-squad-filters"><label class="pvp-squad-search">'+gdText('Find cards')+'<input type="search" data-card-search placeholder="Level or creator" maxlength="80"></label>'+
  '<label class="pvp-squad-search">'+gdText('Difficulty')+'<select data-card-difficulty><option value="">All difficulties</option></select></label>'+
  '<label class="pvp-squad-search">'+gdText('Finish')+'<select data-card-finish><option value="">All finishes</option>'+
  Object.entries(labels).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></label><button type="button" class="outline" data-auto disabled>'+gdText('Equip best')+'</button></div>'+
  '<div data-squad-list aria-busy="true"></div><footer><div class="squad-save-summary"><span data-squad-count></span><span data-editor-status role="status"></span></div>'+
  '<button type="button" class="outline" data-squad-discard>'+gdText('Cancel')+'</button><button class="pvp-primary" type="button" data-squad-save disabled>'+gdText('Save squad')+'</button></footer>';
 document.body.append(dialog);
 const list=dialog.querySelector('[data-squad-list]'),selected=dialog.querySelector('[data-selected]');
 const query=dialog.querySelector('input'),difficulty=dialog.querySelector('[data-card-difficulty]'),finishFilter=dialog.querySelector('[data-card-finish]');
 const status=dialog.querySelector('[data-editor-status]'),count=dialog.querySelector('[data-squad-count]');
 const save=dialog.querySelector('[data-squad-save]'),auto=dialog.querySelector('[data-auto]');
 let cards=[],byId=new Map(),draft=[],baseline='',loaded=false,saving=false,page=0;
 const key=()=>JSON.stringify(draft);
 const canSave=()=>loaded&&draft.length>=minimum&&draft.every(({id})=>available(id));
 const requestClose=guardEditorClose(dialog,()=>({
  subject:'squad',busy:saving,dirty:loaded&&key()!==baseline,allowDiscard:true,save:saveTeam
 }));
 dialog.querySelector('[data-squad-close]').onclick=requestClose;
 dialog.querySelector('[data-squad-discard]').onclick=()=>{if(!saving)dialog.close();};
 dialog.addEventListener('close',()=>{dialog.remove();onClose?.();},{once:true});
 dialog.showModal();
 setGdText(status,'Loading collection…');
 function printed(card,finish,options={}){
  return playableCard({...card,...squadPrint(card,finish)},coverSource,{stats:statsFor(card,finish),...options});
 }
 function draw(restoreFocus){
  const text=query.value.trim().toLowerCase(),finish=finishFilter.value;
  const matches=cards.filter(card=>(!difficulty.value||card.row[6]===difficulty.value)&&
   (!finish||copiesByFinish(card)[finish]>0)&&(!text||[card.id,card.row[1],card.row[2],card.row[6]].some(value=>String(value).toLowerCase().includes(text))));
  const pages=Math.max(1,Math.ceil(matches.length/pageSize));
  page=Math.max(0,Math.min(page,pages-1));
  selected.innerHTML=Array.from({length:4},(_,i)=>{
   const pick=draft[i],card=pick&&byId.get(pick.id);
   if(!card)return '<div class="pvp-squad-slot squad-empty"><small>'+gdText('Slot '+(i+1))+'</small><span>'+gdText('Empty')+'</span></div>';
   const name=enc(card.row[1]);
   return '<div class="pvp-squad-slot"><div class="pvp-slot-header"><small>'+gdText('Slot '+(i+1))+'</small>'+
    '<button type="button" data-remove="'+i+'" aria-label="Remove '+name+'">'+ico('trash')+'</button></div>'+
    printed(card,pick.finish,{classes:'pvp-slot-print'})+'<div class="pvp-slot-order">'+
    '<button type="button" data-shift="-1" data-slot="'+i+'" aria-label="Move '+name+' earlier" '+(i?'':'disabled')+'>'+ico('left')+'</button>'+
    '<button type="button" data-shift="1" data-slot="'+i+'" aria-label="Move '+name+' later" '+(i<draft.length-1?'':'disabled')+'>'+ico('right')+'</button></div></div>';
  }).join('');
  list.innerHTML='<div class="pvp-squad-list">'+matches.slice(page*pageSize,(page+1)*pageSize).map(card=>{
   const pick=draft.find(p=>p.id===card.id),shown=squadPrint(card,finish||pick?.finish).finish;
   const equipped=pick?.finish===shown,healthy=available(card.id);
   const disabled=!equipped&&(!healthy||(!pick&&draft.length>=4));
   return printed(card,shown,{tag:'button',classes:'pvp-editor-card',
    attrs:'data-pvp-pick="'+card.id+'" data-print="'+shown+'" aria-pressed="'+equipped+'" '+(disabled?'disabled':''),
    flags:'<span class="card-action-tag">'+(!healthy?gdText('Healing'):equipped?ico('check'):'+')+'</span>'});
  }).join('')+'</div>'+(matches.length?'':'<p>'+gdText('No matching owned cards.')+'</p>')+
   (pages>1?'<div class="pvp-pager"><button type="button" class="outline" data-squad-page="-1" '+(!page?'disabled':'')+'>'+gdText('Previous')+'</button>'+
   '<span>'+gdText((page+1)+' / '+pages)+'</span><button type="button" class="outline" data-squad-page="1" '+(page+1>=pages?'disabled':'')+'>'+gdText('Next')+'</button></div>':'');
  setGdText(count,draft.length+' / 4 equipped'+(minimum===4&&draft.length<4?' · Need 4':''));
  save.disabled=!canSave()||saving;auto.disabled=!cards.some(card=>available(card.id))||saving;
  if(restoreFocus)dialog.querySelector(restoreFocus)?.focus({preventScroll:true});
 }
 const filter=()=>{page=0;if(loaded)draw();};
 query.oninput=filter;difficulty.onchange=filter;finishFilter.onchange=filter;
 dialog.addEventListener('click',event=>{
  const control=event.target.closest('button');
  if(!loaded||saving||!control||control.disabled)return;
  const action=control.dataset;
  if(action.pvpPick){
   const id=Number(action.pvpPick),finish=action.print,i=draft.findIndex(p=>p.id===id);
   if(i>=0&&draft[i].finish===finish)draft.splice(i,1);
   else if(i>=0)draft[i]={id,finish};
   else if(draft.length<4)draft.push({id,finish});
   setGdText(status,'');draw('[data-pvp-pick="'+id+'"]');
  }else if(action.remove!==undefined){
   draft.splice(Number(action.remove),1);setGdText(status,'');draw();query.focus({preventScroll:true});
  }else if(action.shift){
   const i=Number(action.slot),to=i+Number(action.shift);
   [draft[i],draft[to]]=[draft[to],draft[i]];
   draw('[data-slot="'+to+'"][data-shift="'+action.shift+'"]:enabled,[data-remove="'+to+'"]');
  }else if(action.squadPage){
   page+=Number(action.squadPage);draw('[data-squad-page="'+action.squadPage+'"]:enabled,[data-pvp-pick]:enabled');
  }else if('auto'in action){
   draft=cards.filter(card=>available(card.id)).slice(0,4).map(card=>({id:card.id,finish:squadPrint(card).finish}));
   setGdText(status,'');draw();
  }
 });
 async function saveTeam(){
  if(saving||!dialog.open)return;
  if(!canSave()){setGdText(status,minimum===4?'Equip four different cards.':'Choose at least one ready card.');return;}
  saving=true;save.disabled=true;auto.disabled=true;setGdText(status,'Saving squad…');
  try{
   await onSave(draft.map(p=>p.id),Object.fromEntries(draft.map(p=>[p.id,p.finish])));
   if(dialog.open)dialog.close();
  }catch(error){
   if(dialog.open){saving=false;setGdText(status,error.message);draw();}
  }
 }
 save.onclick=saveTeam;
 async function load(){
  try{
   const result=await loadCards();
   if(!dialog.open)return;
   cards=result.filter(card=>card.copies>0&&Array.isArray(card.row));
   byId=new Map(cards.map(card=>[card.id,card]));
   const difficulties=new Set(cards.map(card=>card.row[6]));
   for(const kind of cardCategories)if(difficulties.has(kind))difficulty.add(new Option(kind,kind));
   draft=initial.filter(p=>byId.has(p.id)).map(p=>({id:p.id,finish:squadPrint(byId.get(p.id),p.finish).finish}));
   baseline=key();loaded=true;setGdText(status,'');draw();
  }catch(error){if(dialog.open)setGdText(status,error.message);}
  finally{list.removeAttribute('aria-busy');}
 }
 load();
 return dialog;
}
