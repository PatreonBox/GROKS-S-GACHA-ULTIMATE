import {gameRead} from './game-client.js';
import {framePrices,bondLevel,visitDelay} from './home-collection.js';
import {cardImageSources} from './level-art.js';

export const displayMarkup=`<details class="home-gallery"><summary>Card display</summary>
 <div class="display-live" hidden>
  <button type="button" data-furnish="hello" aria-label="Greet displayed card"><img alt=""><b></b></button>
  <div><strong></strong><small></small><span class="display-bank"></span></div>
 </div>
 <div class="display-frames" hidden></div>
 <div class="display-find"><input type="search" placeholder="Card name or ID" maxlength="100" aria-label="Find a collected card"><button type="button" data-furnish="find-card">Find</button></div>
 <div class="display-picks" hidden><select aria-label="Collected card"></select><button type="button" data-furnish="place-card">Place</button></div>
 <small data-display-notice aria-live="polite"></small>
 <small>One slot per house. Replacing a card resets its friendship. Frames unlock for all houses.</small></details>`;

export function homeGallery(panel,command,clock){
 const el=panel.querySelector('.home-gallery'),get=s=>el.querySelector(s);
 const live=get('.display-live'),frames=get('.display-frames'),image=get('img'),find=get('input'),picks=get('.display-picks'),list=get('select'),notice=get('[data-display-notice]');
 let request=0,house,stamp='';
 function reset(){
  request++;el.open=false;picks.hidden=true;find.value='';list.replaceChildren();notice.textContent='';stamp='';
 }
 function draw(h,k,busy){
  if(house?.id!==h.id)reset();
  house=h;
  const d=h.display;
  live.hidden=frames.hidden=!d;
  if(!d){stamp='';for(const btn of el.querySelectorAll('button'))btn.disabled=busy;return}
  const key=[h.id,d.id,d.visits,h.frame,k.mana,k.stars,k.displayFrames?.join(),busy].join('|');
  if(stamp===key)return;
  stamp=key;
  for(const btn of el.querySelectorAll('button'))btn.disabled=busy;
  live.dataset.frame=h.frame||'classic';
  if(image.dataset.id!==String(d.id)){
   image.dataset.id=d.id;
   const sources=cardImageSources(d.id,'small');
   let i=0;
   image.onerror=()=>{if(++i<sources.length)image.src=sources[i];else{image.onerror=null;image.src='/card-art/heart.webp'}};
   image.src=sources[0];
  }
  get('strong').textContent=d.title;
  get('b').textContent='♥ '+bondLevel(d.visits);
  get('.display-live small').textContent=d.visits>=12?'Best friends':d.visits%3+' / 3 greetings to next level';
  get('.display-bank').textContent=(k.mana||0)+' Orbs · '+(k.stars||0)+' Stars';
  frames.replaceChildren();
  for(const [key,title] of [['classic','Classic'],['aurora','Aurora'],['solar','Solar'],['remove','Remove']]){
   const btn=document.createElement('button');
   btn.type='button';btn.dataset.furnish='display-frame';btn.dataset.frame=key;
   const price=framePrices[key];
   const locked=price&&!k.displayFrames?.includes(key);
   btn.textContent=title+(locked?' · '+(price.mana?price.mana+' Orbs':price.stars+' Stars'):'');
   if((h.frame||'classic')===key){btn.disabled=true;btn.setAttribute('aria-pressed','true')}
   else btn.disabled=busy;
   frames.append(btn);
  }
 }
 async function search(){
  const token=++request;notice.textContent='Finding your cards…';picks.hidden=true;
  try{
   const {items,more}=await gameRead('profile-card-search',{q:find.value.trim(),page:0});
   if(token!==request)return;
   list.replaceChildren(...items.map(c=>new Option(c.title+' · '+c.creator,c.id)));
   picks.hidden=!items.length;
   notice.textContent=!items.length?'No matching cards.':more?'First 24 cards. Type a name to narrow the list.':'';
  }catch{if(token===request)notice.textContent='Could not load cards. Try again.'}
 }
 find.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search()}};
 function handle(key,button){
  if(key==='find-card'){search();return true}
  if(!['display-frame','hello','place-card'].includes(key)||!house)return false;
  const d=house.display,frame=button.dataset.frame;
  const op=key==='place-card'?'place':key==='hello'?'hello':frame==='remove'?'remove':'frame';
  if(op==='hello'){
   const lift=5+bondLevel(d.visits)*3;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)image.animate?.([{transform:'none'},{transform:'translateY(-'+lift+'px) rotate(-7deg)'},{transform:'rotate(4deg)'},{transform:'none'}],{duration:510});
   if(d.visits>=12||d.last!=null&&clock()<d.last+visitDelay){
    notice.textContent=d.visits>=12?'Best friends!':'Next greeting in '+Math.ceil((d.last+visitDelay-clock())/60000)+' min.';return true;
   }
  }
  notice.textContent='';
  command('kingdom.display',{houseId:house.id,id:op==='place'?Number(list.value):d?.id,op,frame},
   result=>op==='hello'?'Friendship level '+result.level:op==='remove'?'Card removed.':op==='place'?'Card placed.':'Frame equipped.');
  return true;
 }
 return {draw,handle,reset};
}
