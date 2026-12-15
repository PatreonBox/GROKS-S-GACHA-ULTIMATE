import {showCardGallery} from './player-showcase.js';
import {profileBadges} from './profile-badge-view.js';
import {ico} from './icons.js';
import {cardImageSources,nextLevelImage} from './level-art.js';
import {cardFace} from './card-print.js';
import {gdText} from './gd-text.js';

const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tile(card){
 const image=cardImageSources(card.id,'small',card.art)[0];
 return `<span class="pin-print"><img src="${escape(image)}" data-art="${card.id}" alt="" loading="lazy">
  <span><img src="${escape(cardFace(card.difficulty||'Auto'))}" alt="">${escape(card.difficulty)}</span>
  <small>${card.antimatter?'Antimatter':card.holo?'Holo':('#'+card.id)}</small></span>
  <b>${escape(card.title||'Level '+card.id)}</b><small>${escape(card.creator||'Unknown creator')}</small>`;
}

function picker(data,searchCards,onSave){
 data={cardIds:[],badgeIds:[],earned:[],cards:[],flexes:'anyone',badgeAudience:'anyone',...data};
 const dialog=document.createElement('dialog');
 dialog.className='gd-list-board community-dialog pins-dialog';
 dialog.setAttribute('aria-label','Edit Showcase');
 dialog.innerHTML=`<header><h2>${ico('paintbrush')}${gdText('Edit Showcase')}</h2>
  <button type="button" class="iconbtn" data-dismiss aria-label="Close">${ico('x')}</button></header>
  <div class="community-tools"><button type="button" class="outline" data-kind="cards">${ico('savedFolder')} Cards</button>
  <button type="button" class="outline" data-kind="badges">${ico('achievements')} Badges</button>
  <label>Visible to <select aria-label="Show to"><option value="anyone">Everyone</option><option value="friends">Friends</option><option value="private">Only me</option></select></label></div>
  <div class="pin-layout"><section class="pin-library">
   <label class="community-search">${ico('search')}<input type="search" maxlength="100" aria-label="Search collection"></label>
   <div class="pin-grid"></div><div class="pin-pages"></div>
  </section>
  <section class="pin-order"><h3></h3><ol></ol><button class="outline" data-auto></button></section></div>
  <footer><span role="status"></span><button type="button" class="outline" data-dismiss>Cancel</button>
  <button type="button" class="primary" data-save>${gdText('Save showcase')}</button></footer>`;
 const $=s=>dialog.querySelector(s),grid=$('.pin-grid'),input=$('input'),status=$('[role=status]'),audience=$('select');
 const draft={cards:[...data.cardIds],badges:data.badgeIds.filter(id=>data.earned.some(b=>b.id===id)),flexes:data.flexes,badgeAudience:data.badgeAudience};
 const cards=new Map(data.cards.map(c=>[c.id,c])),badges=new Map(data.earned.map(b=>[b.id,b]));
 let kind='cards',rows=[],page=0,more=false,seq=0,timer,saving=false,swap=-1;
 const card=()=>kind==='cards',limit=()=>card()?4:5;
 const audienceKey=()=>card()?'flexes':'badgeAudience';
 const preview=item=>card()?tile(item):profileBadges([item]);
 function draw(){
  const ids=draft[kind],available=card()?cards:badges;
  $('.pin-order h3').innerHTML=gdText('Featured '+ids.length+' / '+limit(),'gold');
  $('ol').innerHTML=ids.map((id,i)=>{
   const item=available.get(id);
   return `<li class="${swap===i?'swapping':''}"><button data-swap="${i}" aria-label="Replace slot ${i+1}" aria-pressed="${swap===i}">
    <em>${i+1}</em>${preview(item)}</button><div>
    <button data-up="${i}" aria-label="Move up" ${i?'':'disabled'}>${ico('up')}</button>
    <button data-down="${i}" aria-label="Move down" ${i===ids.length-1?'disabled':''}>${ico('down')}</button>
    <button data-remove="${i}" aria-label="Remove">${ico('trash')}</button></div></li>`;
  }).join('')||`<li class="pin-auto">${card()?'Your four strongest cards appear automatically.':'Your best earned badge appears automatically.'}</li>`;
  $('[data-auto]').textContent=card()?'Use strongest cards':'Use best badge';
  $('[data-auto]').disabled=!ids.length;
  grid.dataset.kind=kind;
  grid.innerHTML=rows.map((item,i)=>{
   const pos=ids.indexOf(item.id);
   return `<button class="pin-choice" data-pick="${i}" aria-pressed="${pos>=0}">${preview(item)}
    <i>${pos>=0?pos+1:swap>=0?ico('trade'):ico('addCopy')}</i></button>`;
  }).join('')||'<p>No matches in your collection.</p>';
  $('.pin-pages').innerHTML=page||more?`<button class="outline" data-prev ${page?'':'disabled'}>${ico('left')} Back</button> Page ${page+1} <button class="outline" data-next ${more?'':'disabled'}>Next ${ico('right')}</button>`:'';
  status.textContent=swap>=0?'Pick a replacement for slot '+(swap+1)+'.':'Select a featured slot to swap it. Use the arrows to reorder.';
 }
 dialog.addEventListener('error',event=>{
  const image=event.target,id=Number(image.dataset?.art),item=cards.get(id);
  if(item&&!nextLevelImage(image,cardImageSources(id,'small',item.art))){image.hidden=true;}
 },true);
 async function find(){
  const ticket=++seq;
  grid.innerHTML='<p>Searching…</p>';$('.pin-pages').replaceChildren();
  try{
   if(card()){
    const found=await searchCards(input.value,page);
    if(seq!==ticket||!dialog.open)return;
    rows=found.items;more=found.more;
    for(const c of rows)cards.set(c.id,c);
   }else{
    rows=data.earned.filter(b=>(b.name+' '+b.material).toLowerCase().includes(input.value.toLowerCase()));
    more=false;
   }
   draw();grid.scrollTop=0;
  }catch(error){if(seq===ticket)grid.textContent=error.message;}
 }
 function change(tab){
  clearTimeout(timer);kind=tab;swap=-1;input.value='';page=0;rows=[];more=false;
  audience.value=draft[audienceKey()];
  input.placeholder=card()?'Name, creator, difficulty or ID':'Badge or material';
  for(const btn of dialog.querySelectorAll('[data-kind]'))btn.setAttribute('aria-pressed',String(btn.dataset.kind===tab));
  draw();find();
 }
 input.oninput=()=>{clearTimeout(timer);seq++;page=0;timer=setTimeout(find,180);};
 audience.onchange=()=>{draft[audienceKey()]=audience.value;};
 dialog.onclick=async e=>{
  const button=e.target.closest('button');
  if(!button||saving)return;
  const d=button.dataset,ids=draft[kind];
  if('dismiss' in d)return dialog.close();
  if(d.kind)return change(d.kind);
  if('next' in d||'prev' in d){page+='next' in d?1:-1;return find();}
  if('save' in d){
   saving=true;button.disabled=true;status.textContent='Saving…';
   try{await onSave(draft);dialog.close();}
   catch(error){status.textContent=error.message;saving=false;button.disabled=false;}
   return;
  }
  if('pick' in d){
   const id=rows[Number(d.pick)].id,index=ids.indexOf(id);
   if(swap>=0){
    if(index>=0)ids[index]=ids[swap];
    ids[swap]=id;
   }else if(index>=0)ids.splice(index,1);
   else if(ids.length<limit())ids.push(id);
   else {status.textContent='Choose a featured slot to replace first.';return;}
  }else if('swap' in d){swap=swap===+d.swap?-1:+d.swap;draw();return;}
  else if('remove' in d)ids.splice(+d.remove,1);
  else if('up' in d||'down' in d){
   const i=Number(d.up??d.down),j=i+('up' in d?-1:1);
   [ids[i],ids[j]]=[ids[j],ids[i]];
  }else if('auto' in d)ids.length=0;
  swap=-1;draw();
 };
 dialog.oncancel=e=>{if(saving)e.preventDefault();};
 dialog.onclose=()=>{seq++;clearTimeout(timer);dialog.remove();};
 document.body.append(dialog);dialog.showModal();change('cards');
 return dialog;
}

export function setupProfileShowcase({profile,stats,loadShowcase,searchCards,saveShowcase}){
 const section=profile.querySelector('#selfShowcase'),badges=profile.querySelector('#playerBadges');
 const statsTab=profile.querySelector('#selfStatsTab'),cardTab=profile.querySelector('#selfShowcaseTab');
 let generation=0,statsLoaded=false,editor;
 function active(on){
  generation++;
  statsTab.setAttribute('aria-pressed',String(!on));cardTab.setAttribute('aria-pressed',String(on));
  stats.hidden=on||!statsLoaded;section.hidden=!on;
  section.replaceChildren();
 }
 async function open(edit=false){
  active(true);
  const request=generation;
  section.textContent='Loading Card Showcase…';
  try{
   const data=await loadShowcase();
   if(!profile.open||request!==generation)return;
   badges.innerHTML=profileBadges(data.badges);
   section.innerHTML='<div data-gallery></div>';
   if(data.cards.length)showCardGallery(section.querySelector('[data-gallery]'),data.cards);
   else section.textContent='Open a pack to start your showcase.';
   if(edit)editor=picker(data,searchCards,async draft=>{
    await saveShowcase(draft);
    if(profile.open&&request===generation)await open();
   });
  }catch(error){if(request===generation)section.textContent=error.message;}
 }
 cardTab.onclick=()=>open();
 profile.querySelector('#editMyShowcase').onclick=()=>open(true);
 cardTab.addEventListener('edit-showcase',()=>open(true));
 statsTab.onclick=()=>active(false);
 profile.addEventListener('close',()=>{editor?.close();active(false);});
 return {
  reset(){statsLoaded=false;badges.replaceChildren();active(false);},
  showStats(values){statsLoaded=true;badges.innerHTML=profileBadges(values.badges);stats.hidden=!section.hidden;}
 };
}
