import {armySeries,findArmySeries,seriesCleared,seriesUnlocked,seriesFinaleReward,seriesKeyPlan,seriesKeyBudget} from './army-trilogy.js';
import {armyMaps,backdropSource} from './army-battle.js';
import {difficulties} from './drop-access.js';
import {ico} from './icons.js';
import {gdText} from './gd-text.js';

const narrow='(max-width: 700px)';
const starterTier=difficulties.indexOf('Easy Demon');
const accents=['#8fc8ff','#8fc8ff','#8dddc2','#a4e5a9','#f0cb87','#ffa581','#f99de0','#c7a7ff','#ffc184','#ff9bb1','#ff967e'];
const faces=['auto','easy','normal','hard','harder','insane','demon-easy','demon-medium','demon-hard','demon-insane','demon-extreme'];
const haystacks=new Map(armySeries.map(series=>[series,[series.name,...series.stages.flatMap(stage=>stage.row.slice(0,3))].join(' ').toLowerCase()]));
const clears=(wallet,series)=>series.stages.filter((_,i)=>seriesCleared(wallet,series.key,i)).length;

export const armySeriesPickerMarkup='<dialog class="army-series-picker" data-army-series-picker aria-labelledby="armyPickerTitle">'+
 '<header class="trilogy-picker-head"><h2 id="armyPickerTitle"><img class="trilogy-emblem" src="/interface-art/frames/trilogies.webp" alt="">'+gdText('Select a trilogy','gold')+'</h2>'+
 '<button type="button" class="iconbtn" data-trilogy-close aria-label="Close trilogy picker">'+ico('x')+'</button></header>'+
 '<div class="trilogy-picker-tools"><label>'+ico('search')+'<input type="search" data-trilogy-search aria-label="Search trilogies" placeholder="Search trilogies or levels" maxlength="80"></label>'+
 '<button type="button" class="outline" data-trilogy-starters aria-pressed="false" title="Show trilogies through Easy Demon">'+gdText('Starter trilogies')+'</button></div>'+
 '<div class="trilogy-picker-body"><section class="trilogy-picker-list" aria-label="Trilogy results">'+
 '<p data-trilogy-count role="status"></p><div data-trilogy-results></div></section>'+
 '<section class="trilogy-picker-preview" aria-label="Trilogy preview">'+
 '<div class="trilogy-preview-scroll"><button type="button" class="outline trilogy-picker-back" data-trilogy-back>'+ico('left')+gdText('Back to results')+'</button><div data-trilogy-preview></div></div>'+
 '<div class="trilogy-picker-confirm" data-trilogy-confirm><div data-trilogy-prize></div>'+
 '<button type="button" class="bt-primary" data-trilogy-select>'+gdText('Select this trilogy')+ico('right')+'</button></div></section></div></dialog>';

export function createArmySeriesPicker(dialog,{getWallet,onSelect,coverSource,enc,money}){
 const find=key=>dialog.querySelector('[data-trilogy-'+key+']');
 const search=find('search'),starters=find('starters'),count=find('count'),results=find('results'),preview=find('preview');
 const confirm=find('confirm'),prize=find('prize'),select=find('select');
 const list=results.closest('section'),previewScroll=preview.parentElement;
 let current,draft,opener,walletStamp;
 const rowFor=series=>results.querySelector('[data-trilogy-key="'+series?.key+'"]');
 const compact=()=>matchMedia(narrow).matches;
 const art=(series,stage)=>'<span class="trilogy-cover" style="--trilogy-sky:url('+backdropSource(series.backdrop)+
  ');--trilogy-face:url(/assets/faces/'+faces[stage.tier]+'.webp)" aria-hidden="true">'+
  '<img src="'+enc(coverSource(stage.row[0]))+'" alt="" loading="lazy"></span>';

 function renderPreview(){
  confirm.hidden=!draft;
  if(!draft){preview.innerHTML='<p class="trilogy-no-results">Choose a trilogy to see its levels and captain abilities.</p>';return;}
  const wallet=getWallet(),score=clears(wallet,draft),isCurrent=current===draft;
  const body=draft.stages.map((stage,i)=>{
   const cleared=seriesCleared(wallet,draft.key,i),unlocked=seriesUnlocked(wallet,draft.key,i);
   const ability=stage.ability||stage.tactic;
   const status=(cleared?ico('check'):unlocked?'':ico('lock'))+gdText(cleared?'Cleared':unlocked?'Ready':'Locked');
   return '<li><div class="trilogy-level-art">'+art(draft,stage)+'<b>'+gdText(i+1,'gold')+'</b></div>'+
    '<div class="trilogy-level-info"><div class="trilogy-level-title"><h4>'+enc(stage.name)+'</h4>'+
    '<span class="trilogy-level-state" data-state="'+(cleared?'clear':unlocked?'ready':'locked')+'">'+status+'</span></div>'+
    '<p class="trilogy-level-meta">'+enc(stage.note||stage.row[6])+' · '+stage.count+' rivals'+(ability.style?' · '+enc(ability.style):'')+'</p>'+
    (ability.motif?'<p class="trilogy-level-motif">'+enc(ability.motif)+'</p>':'')+
    '<p class="trilogy-level-ability">'+ico('spark')+'<span><b>'+enc(ability.name)+'</b> '+enc(ability.description)+'</span></p>'+
    (ability.counter?'<p class="trilogy-level-counter">'+enc(ability.counter)+'</p>':'')+'</div></li>';
  }).join('');
  const currentStage=draft.stages.find((_,i)=>!seriesCleared(wallet,draft.key,i))||draft.stages.at(-1);
  preview.innerHTML='<div class="trilogy-preview-hero" style="--trilogy-sky:url('+enc(coverSource(currentStage.row[0]))+'),url('+backdropSource(draft.backdrop)+');--trilogy-accent:'+accents[draft.challenge.tier]+'">'+
   '<span>'+(draft.group==='series'?'GD level series':'Community trilogy')+' · '+enc(armyMaps[draft.map].name)+'</span>'+
   '<h3 tabindex="-1">'+gdText(draft.name)+'</h3><p>'+gdText(difficulties[draft.challenge.tier]+' · #'+draft.challenge.order)+' · '+score+' / 3 cleared'+(isCurrent?' · Currently selected':'')+'</p></div>'+
   '<ol class="trilogy-levels" aria-label="Levels and abilities">'+body+'</ol>';
  const bonus=seriesFinaleReward(draft);
  prize.innerHTML=score===3?'<b>'+ico('check')+gdText('Trilogy cleared')+'</b>':
   '<small>'+gdText('Finale bonus','gold')+'</small><div>'+money('coins',bonus.coins)+money('gems',bonus.gems)+money('demonKeys',seriesKeyPlan(wallet,draft).finale)+'</div><small>'+gdText(seriesKeyBudget(draft)+' keys across 3 clears')+'</small>';
 }

 function renderList(){
  const wallet=getWallet(),terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const firstSteps=starters.getAttribute('aria-pressed')==='true';
  const matches=armySeries.filter(series=>(!firstSteps||series.challenge.tier<=starterTier)&&terms.every(term=>haystacks.get(series).includes(term)));
  if(!matches.includes(draft))draft=matches[0];
  count.textContent=matches.length+' of '+armySeries.length+' trilogies · Easiest first';
  results.innerHTML=matches.length?matches.map(series=>{
   const score=clears(wallet,series),last=series.stages.at(-1);
   return '<button type="button" class="trilogy-option" data-trilogy-key="'+series.key+'" aria-pressed="'+(series===draft)+'" style="--trilogy-accent:'+accents[series.challenge.tier]+'">'+
    art(series,last)+'<span><b>'+enc(series.name)+'</b><small>'+'#'+series.challenge.order+' · '+enc(difficulties[series.challenge.tier])+' · '+score+' / 3 cleared</small></span><span data-trilogy-option-state>'+
    ico(score===3?'check':'right')+'</span></button>';
  }).join(''):'<p class="trilogy-no-results">No trilogies match this search.</p>';
  renderPreview();
 }

 function filter(){
  dialog.dataset.view='list';
  list.scrollTop=previewScroll.scrollTop=0;
  renderList();
 }
 search.addEventListener('input',filter);
 dialog.addEventListener('error',event=>{if(event.target.matches?.('.trilogy-cover img'))event.target.hidden=true;},{capture:true});
 starters.addEventListener('click',()=>{
  starters.setAttribute('aria-pressed',String(starters.getAttribute('aria-pressed')!=='true'));
  filter();
 });
 results.addEventListener('click',event=>{
  const row=event.target.closest('[data-trilogy-key]');
  if(!row)return;
  rowFor(draft)?.setAttribute('aria-pressed','false');
  draft=findArmySeries(row.dataset.trilogyKey);
  row.setAttribute('aria-pressed','true');
  dialog.dataset.view='preview';
  renderPreview();previewScroll.scrollTop=0;
  if(compact())preview.querySelector('h3').focus({preventScroll:true});
 });
 find('back').addEventListener('click',()=>{
  dialog.dataset.view='list';
  (rowFor(draft)||search).focus({preventScroll:true});
 });
 find('close').addEventListener('click',()=>dialog.close());
 select.addEventListener('click',()=>{
  if(!draft)return;
  const choice=draft;
  dialog.close();
  onSelect(choice);
 });
 dialog.addEventListener('close',()=>{if(!dialog.open)opener?.focus({preventScroll:true});});

 return {
  show(series,button){
   if(dialog.open)return;
   current=draft=series;
   opener=button;search.value='';starters.setAttribute('aria-pressed','false');
   walletStamp=JSON.stringify(getWallet()?.armySeries||{});
   filter();dialog.showModal();
   const row=rowFor(current);
   if(row)list.scrollTop=row.offsetTop-list.offsetTop;
   (compact()?(row||search):search).focus({preventScroll:true});
  },
  close(){if(dialog.open)dialog.close();},
  setWallet(){
   if(!dialog.open)return;
   const next=JSON.stringify(getWallet()?.armySeries||{});
   if(walletStamp===next)return;
   walletStamp=next;
   const wallet=getWallet();
   for(const button of results.querySelectorAll('[data-trilogy-key]')){
    const series=findArmySeries(button.dataset.trilogyKey),score=clears(wallet,series);
    button.querySelector('small').textContent='#'+series.challenge.order+' · '+difficulties[series.challenge.tier]+' · '+score+' / 3 cleared';
    button.querySelector('[data-trilogy-option-state]').innerHTML=ico(score===3?'check':'right');
   }
   renderPreview();
  }
 };
}
