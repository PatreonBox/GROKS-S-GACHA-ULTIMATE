import {gdText} from './gd-text.js';
import {ico} from './icons.js';

const currency=[
 ['coins','coins',ico('coin')],
 ['mana','Mana',ico('manaOrbs')],
 ['gems','gems','<img src="/assets/packs/gem.png" alt="">']
];
const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});

// Round a fractional shortfall up to the next hundredth so it never displays as zero.
export function buildShortfalls(cost,balance){
 return currency.flatMap(([key,name,icon])=>{
  const need=cost?.[key]||0,have=balance?.[key]||0;
  if(have>=need)return [];
  const missing=Math.max(.01,Math.ceil((need-have)*100-1e-7)/100);
  const unit=missing===1&&name.endsWith('s')?name.slice(0,-1):name;
  return [{icon,text:'Need '+number.format(missing)+' more '+unit,
   detail:number.format(Math.floor(have*100)/100)+' / '+number.format(need)}];
 });
}

// An unaffordable action stays focusable and explains the cost. Only a busy action is disabled.
const blocked=new WeakMap();
export function buildGate(button,cost,balance,reason=''){
 const items=buildShortfalls(cost,balance);
 if(items.length||reason){
  blocked.set(button,{reason,items});
  button.dataset.buildBlocked='';
  button.title=[reason,...items.map(item=>item.text)].filter(Boolean).join(' · ');
  button.setAttribute('aria-description',button.title);
 }else if(blocked.delete(button)){
  delete button.dataset.buildBlocked;
  button.removeAttribute('title');
  button.removeAttribute('aria-description');
 }
 return blocked.has(button);
}
export function explainBuildBlock(button,sound){
 const entry=blocked.get(button);
 if(!entry)return false;
 buildNotice(entry.reason,sound,entry.items);
 return true;
}

export function buildNotice(message,sound,items=[],title=''){
 if(document.querySelector('dialog.build-feedback[open]'))return;
 const box=document.createElement('dialog'),info=Boolean(title);
 const label=title||(items.length?'Not enough resources':'Action unavailable');
 box.className='gd-list-board game-confirm build-feedback';
 box.setAttribute('aria-label',label);
 box.innerHTML='<form method="dialog"><h2>'+ico(info?'largeInfo':'cross')+gdText(label,'gold')+'</h2>'+
  '<section></section><div><button autofocus class="primary">'+gdText('OK')+'</button></div></form>';
 const body=box.querySelector('section');
 for(const {icon,text,detail} of items){
  const row=document.createElement('p');
  row.innerHTML=icon+'<b></b><small></small>';
  row.querySelector('b').textContent=text;
  row.querySelector('small').textContent=detail;
  body.append(row);
 }
 if(message){
  const note=document.createElement('p');
  note.textContent=message;
  body.append(note);
 }
 box.addEventListener('close',()=>box.remove(),{once:true});
 document.body.append(box);
 box.showModal();
 if(!info)sound?.playGameReady?.('buildError',{level:.85},()=>box.open&&!document.hidden);
}
