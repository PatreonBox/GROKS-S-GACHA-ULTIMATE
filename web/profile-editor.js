import {showCardGallery} from './player-showcase.js';
import {profileBadges} from './profile-badge-view.js';

export function setupProfileShowcase({profile,stats,loadShowcase,searchCards,saveShowcase}){
 const section=profile.querySelector('#selfShowcase'),badges=profile.querySelector('#playerBadges');
 const statsTab=profile.querySelector('#selfStatsTab'),cardTab=profile.querySelector('#selfShowcaseTab');
 let generation=0,statsLoaded=false,pending;
 function active(on){
  generation++;
  statsTab.setAttribute('aria-pressed',String(!on));cardTab.setAttribute('aria-pressed',String(on));
  stats.hidden=on||!statsLoaded;section.hidden=!on;
  section.replaceChildren();
 }
 async function open(edit=false,notice=''){
  active(true);
  const request=generation;
  section.textContent='Loading Card Showcase…';
  try{
   await pending?.catch(()=>{});
   const data=await loadShowcase();
   if(!profile.open||request!==generation)return;
   badges.innerHTML=profileBadges(data.badges);
   section.innerHTML='<div data-gallery></div><details class="showcase-editor"><summary>Edit showcase</summary>'+
    '<fieldset><legend>Featured cards</legend><p data-card-mode></p><ul data-selected-cards></ul>'+
    '<label>Find an owned card <input type="search" data-card-search maxlength="100" placeholder="Name or level ID"></label>'+
    '<label>Card <select data-card-choice></select></label><div class="showcase-editor-actions"><button type="button" class="outline" data-add-card>Add card</button>'+
    '<button type="button" class="outline" data-auto-cards>Use strongest cards</button></div></fieldset>'+
    '<fieldset><legend>Featured badges</legend><p data-badge-mode></p><ul data-selected-badges></ul>'+
    '<label>Earned badge <select data-badge-choice></select></label><div class="showcase-editor-actions"><button type="button" class="outline" data-add-badge>Add badge</button>'+
    '<button type="button" class="outline" data-auto-badges>Use best badge</button></div></fieldset><p role="status" data-status></p></details>';
   const $=selector=>section.querySelector(selector),editor=$('details');
   showCardGallery($('[data-gallery]'),data.cards);
   const status=$('[data-status]');
   status.textContent=notice;
   const setList=(list,ids,label,remove)=>{
    for(const [index,id] of ids.entries()){
     const row=document.createElement('li'),name=document.createElement('span'),button=document.createElement('button');
     name.textContent=label(id);button.textContent='Remove';button.className='outline';button.type='button';
     button.setAttribute('aria-label','Remove '+name.textContent);
     button.onclick=()=>remove(ids.filter((_,i)=>i!==index));row.append(name,button);list.append(row);
    }
   };
   const save=async(kind,ids)=>{
    for(const fieldset of editor.querySelectorAll('fieldset'))fieldset.disabled=true;
    status.textContent='Saving…';
    try{
     pending=saveShowcase(kind,ids);await pending;
     if(profile.open&&request===generation)await open(true,'Showcase saved.');
    }catch(error){
     if(request===generation){
      status.textContent=error.message;
      for(const fieldset of editor.querySelectorAll('fieldset'))fieldset.disabled=false;
     }
    }finally{pending=null;}
   };
   const cardIds=data.cardIds,badgeIds=data.badgeIds.filter(id=>data.earned.some(item=>item.id===id));
   $('[data-card-mode]').textContent=cardIds.length?cardIds.length+' / 4 featured':'Showing your four strongest owned cards.';
   $('[data-badge-mode]').textContent=(data.shareBadges?'':'Hidden in Settings. ')+(badgeIds.length?badgeIds.length+' / 5 featured':'Showing your best earned badge.');
   setList($('[data-selected-cards]'),cardIds,id=>data.cards.find(card=>card.id===id)?.title||String(id),ids=>save('cards',ids));
   setList($('[data-selected-badges]'),badgeIds,id=>data.earned.find(item=>item.id===id).name,ids=>save('badges',ids));
   const badgeChoice=$('[data-badge-choice]'),cardChoice=$('[data-card-choice]'),input=$('[data-card-search]'),add=$('[data-add-card]');
   for(const badge of data.earned.filter(item=>!badgeIds.includes(item.id)))badgeChoice.add(new Option(badge.name+' · '+badge.material,badge.id));
   $('[data-add-badge]').disabled=!badgeChoice.length||badgeIds.length>=5;
   $('[data-add-badge]').onclick=()=>save('badges',[...badgeIds,badgeChoice.value]);
   $('[data-auto-badges]').disabled=!badgeIds.length;$('[data-auto-badges]').onclick=()=>save('badges',[]);
   $('[data-auto-cards]').disabled=!cardIds.length;$('[data-auto-cards]').onclick=()=>save('cards',[]);
   add.disabled=true;add.onclick=()=>save('cards',[...cardIds,Number(cardChoice.value)]);
   let searchGeneration=0,timer,started=false;
   async function find(){
    const seq=++searchGeneration;
    add.disabled=true;
    try{
     const rows=await searchCards(input.value);
     if(request!==generation||seq!==searchGeneration)return;
     cardChoice.replaceChildren(...rows.filter(row=>!cardIds.includes(row.id)).map(row=>new Option(row.title+' · #'+row.id,row.id)));
     add.disabled=!cardChoice.length||cardIds.length>=4;
    }catch(error){if(request===generation&&seq===searchGeneration)status.textContent=error.message;}
   }
   input.oninput=()=>{clearTimeout(timer);searchGeneration++;add.disabled=true;timer=setTimeout(find,180);};
   editor.ontoggle=()=>{if(editor.open&&!started){started=true;find();}};
   editor.open=edit;
  }catch(error){if(request===generation)section.textContent=error.message;}
 }
 cardTab.onclick=()=>open();
 cardTab.addEventListener('edit-showcase',()=>open(true));
 statsTab.onclick=()=>active(false);
 profile.addEventListener('close',()=>active(false));
 return {
  reset(){statsLoaded=false;badges.replaceChildren();active(false);},
  showStats(values){statsLoaded=true;badges.innerHTML=profileBadges(values.badges);stats.hidden=!section.hidden;}
 };
}
