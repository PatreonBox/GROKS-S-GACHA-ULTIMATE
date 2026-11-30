import {arenaRequest,arenaRankDistribution} from './game-client.js';
import {arenaRanks,arenaRank,eloCap,trophyIcon} from './pvp-ranks.js';
import {readCollection} from './pack-engine.js';
import {ico} from './icons.js';

const number=new Intl.NumberFormat('en-US');
const percent=new Intl.NumberFormat('en-US',{style:'percent',maximumFractionDigits:1});
const pageSize=12;
export function createPvpLobbyTools({coverSource,enc,onSave}){
 const dialog=document.createElement('dialog');
 dialog.className='pvp-lobby-dialog';
 dialog.setAttribute('aria-labelledby','pvpDialogTitle');
 document.body.append(dialog);
 let generation=0;
 function show(title,html){
  const request=++generation;
  dialog.innerHTML='<header><h2 id="pvpDialogTitle">'+title+'</h2><button type="button" class="iconbtn" data-pvp-close aria-label="Close '+title+'">'+ico('x')+'</button></header>'+html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  return ()=>dialog.open&&generation===request;
 }
 function close(){
  generation++;
  if(dialog.open)dialog.close();
 }
 dialog.addEventListener('click',event=>{if(event.target.closest('[data-pvp-close]'))close();});

 async function openRanks(stats){
  const currentRank=arenaRank(stats.elo),champion=arenaRanks.at(-1);
  const current=show('Ranks and Elo','<p class="pvp-dialog-intro">Champion starts at <strong>'+number.format(champion.start)+' Elo</strong>. The rating cap is <strong>'+number.format(eloCap)+' Elo</strong>.</p>'+
   '<p data-rank-sample role="status">Loading ranked player distribution…</p>'+
   '<div class="pvp-rank-table"><table><thead><tr><th scope="col">Rank</th><th scope="col">Elo range</th><th scope="col">Players</th></tr></thead><tbody>'+
   arenaRanks.map((rank,i)=>{
    const high=arenaRanks[i+1]?arenaRanks[i+1].start-1:eloCap;
    return '<tr'+(rank===currentRank?' class="is-current" aria-current="true"':'')+
     (rank.division===1||rank.champion?' data-rank-family-start':'')+(rank.champion?' data-arena-champion':'')+'><th scope="row">'+trophyIcon(rank)+'<span>'+rank.name+'</span></th>'+
     '<td>'+number.format(rank.start)+'–'+number.format(high)+'</td><td data-rank-start="'+rank.start+'"><span>—</span></td></tr>';
   }).join('')+'</tbody></table></div>');
  const sample=dialog.querySelector('[data-rank-sample]');
  try{
   const {total,counts}=await arenaRankDistribution();
   if(!current())return;
   sample.textContent=total?number.format(total)+' ranked '+(total===1?'player has':'players have')+' completed placements.':'Rank distribution appears after the first player completes placements.';
   for(const cell of dialog.querySelectorAll('[data-rank-start]')){
    const count=counts[cell.dataset.rankStart]||0,share=total?count/total:0;
    cell.querySelector('span').textContent=total?(share>0&&share<.001?'<0.1%':percent.format(share)):'—';
    if(total){
     cell.style.setProperty('--rank-share',share*100+'%');
     cell.title=number.format(count)+' of '+number.format(total);
    }
   }
  }catch(error){
   if(current())sample.textContent=error.message;
  }
 }

 async function openSquad(deck){
  let draft=deck.filter(card=>!card.loan).map(card=>card.id),page=0,saving=false;
  const current=show('Edit multiplayer squad','<p class="pvp-dialog-intro">Pick up to four owned cards in turn order. Starter loans fill empty slots.</p>'+
   '<div class="pvp-squad-selected" data-selected></div><label class="pvp-squad-search">Find cards<input type="search" placeholder="Search level or difficulty" maxlength="80" disabled></label>'+
   '<div data-squad-list aria-busy="true"></div><p class="pvp-editor-status" role="status">Loading your collection…</p>'+
   '<footer><span data-squad-count></span><button class="pvp-primary" type="button" data-squad-save disabled>Save squad</button></footer>');
  let collection;
  const list=dialog.querySelector('[data-squad-list]'),selected=dialog.querySelector('[data-selected]'),query=dialog.querySelector('input');
  const status=dialog.querySelector('.pvp-editor-status'),count=dialog.querySelector('[data-squad-count]'),save=dialog.querySelector('[data-squad-save]');
  try{collection=(await readCollection()).filter(card=>Array.isArray(card.row));}
  catch(error){if(current()){status.textContent=error.message;list.removeAttribute('aria-busy');}return;}
  if(!current())return;
  const byId=new Map(collection.map(card=>[card.id,card]));
  draft=draft.filter(id=>byId.has(id));
  function draw(restoreFocus){
   const text=query.value.trim().toLowerCase();
   const matches=collection.filter(({row})=>[row[0],row[1],row[2],row[6]].some(value=>String(value).toLowerCase().includes(text)));
   const pages=Math.max(1,Math.ceil(matches.length/pageSize));
   page=Math.min(page,pages-1);
   selected.innerHTML=Array.from({length:4},(_,i)=>{
    const card=byId.get(draft[i]);
    if(!card)return '<div class="pvp-squad-slot pvp-loan"><small>Slot '+(i+1)+'</small><span>Starter loan</span></div>';
    const name=enc(card.row[1]);
    return '<div class="pvp-squad-slot"><small>Slot '+(i+1)+'</small><strong>'+name+'</strong><div>'+
     '<button type="button" data-shift="-1" data-slot="'+i+'" aria-label="Move '+name+' earlier" '+(i?'':'disabled')+'>←</button>'+
     '<button type="button" data-shift="1" data-slot="'+i+'" aria-label="Move '+name+' later" '+(i<draft.length-1?'':'disabled')+'>→</button>'+
     '<button type="button" data-remove="'+i+'" aria-label="Remove '+name+'">×</button></div></div>';
   }).join('');
   list.innerHTML='<div class="pvp-squad-list">'+matches.slice(page*pageSize,(page+1)*pageSize).map(({id,row})=>{
    const equipped=draft.includes(id);
    return '<button type="button" data-pvp-pick="'+id+'" aria-pressed="'+equipped+'" '+(!equipped&&draft.length>=4?'disabled':'')+'>'+
     '<img src="'+enc(coverSource(id))+'" alt="" loading="lazy"><span><strong>'+enc(row[1])+'</strong><small>'+enc(row[6])+'</small></span>'+
     '<span aria-hidden="true">'+(equipped?'✓':'+')+'</span></button>';
   }).join('')+'</div>'+(matches.length?'':'<p>No matching owned cards.</p>')+
    (pages>1?'<div class="pvp-pager"><button type="button" class="outline" data-squad-page="-1" '+(!page?'disabled':'')+'>Previous</button>'+
    '<span>'+(page+1)+' / '+pages+'</span><button type="button" class="outline" data-squad-page="1" '+(page+1>=pages?'disabled':'')+'>Next</button></div>':'');
   count.textContent=draft.length+' / 4 equipped';
   if(restoreFocus)dialog.querySelector(restoreFocus)?.focus({preventScroll:true});
  }
  query.disabled=false;save.disabled=false;status.textContent='';list.removeAttribute('aria-busy');draw();
  query.addEventListener('input',()=>{page=0;draw();});
  const controls=event=>{
   if(!current()||saving)return;
   const control=event.target.closest('button'),action=control?.dataset;
   if(!action)return;
   if(action.pvpPick){
    const id=Number(action.pvpPick);
    draft=draft.includes(id)?draft.filter(card=>card!==id):[...draft,id];
    draw('[data-pvp-pick="'+id+'"]');
   }else if(action.remove!==undefined){
    draft.splice(Number(action.remove),1);draw();query.focus();
   }else if(action.shift){
    const i=Number(action.slot),to=i+Number(action.shift);
    [draft[i],draft[to]]=[draft[to],draft[i]];
    draw('[data-slot="'+to+'"][data-shift="'+action.shift+'"]:enabled,[data-remove="'+to+'"]');
   }else if(action.squadPage){
    page+=Number(action.squadPage);draw();
   }
  };
  const panel=dialog.querySelector('.pvp-squad-selected');
  panel.addEventListener('click',controls);list.addEventListener('click',controls);
  save.addEventListener('click',async()=>{
   saving=true;save.disabled=true;status.textContent='Saving squad…';
   try{
    const next=await arenaRequest({action:'squad',ids:draft});
    if(current()){close();onSave(next);}
   }catch(error){
    if(current()){status.textContent=error.message;save.disabled=false;saving=false;}
   }
  });
 }
 return {openRanks,openSquad,close};
}
