import {arenaRequest} from './game-client.js';
import {arenaRank,arenaRanks,eloCap,placementCount,trophyIcon} from './pvp-ranks.js';
import {battleNavigation} from './battle-navigation.js';
import {createPvpLobbyTools} from './pvp-lobby-tools.js';
import {createPvpMatch} from './pvp-match.js';
import {ico} from './icons.js';
import {features} from './level-access.js';

const number=n=>Number(n).toLocaleString('en-US');
export function createPvpRoom({root,sound,coverSource,enc,getLevel}){
 let open=false,version=0,pending='',listen,joining=false,timer,clock,data,target=0,confirmForfeit=false,offset=0,message='',reconnecting=false;
 const matchView=createPvpMatch(root,{enc,coverSource,sound,onPaint:tick});
 const routeLocked=()=>joining||data?.status==='battle';
 const warnBeforeLeaving=event=>{
  event.preventDefault();event.returnValue=true;
 };
 window.addEventListener('gdlb-maintenance-reload',()=>window.removeEventListener('beforeunload',warnBeforeLeaving));
 const tools=createPvpLobbyTools({coverSource,enc,onSave:next=>{data=next;draw();}});
 const action=(key,label,primary=false,disabled=false)=>'<button type="button" class="'+(primary?'pvp-primary':'outline')+'" data-pvp="'+key+'" '+(disabled||pending?'disabled':'')+'>'+label+'</button>';
 function card(c){
  return '<div class="pvp-card"><img class="pvp-card-art" src="'+enc(coverSource(c.id))+'" alt="" loading="lazy">'+
   '<span class="pvp-card-details"><strong>'+enc(c.name)+'</strong><small>'+enc(c.loan?'Loan · '+c.difficulty:c.difficulty)+'</small></span></div>';
 }
 function standing(stats){
  const rank=arenaRank(stats.elo),next=arenaRanks[arenaRanks.indexOf(rank)+1],end=next?.start??eloCap;
  return '<div class="pvp-standing">'+trophyIcon(rank)+'<div><strong>'+rank.name+'</strong><span>'+number(stats.elo)+' Elo</span></div>'+
   '<button type="button" class="outline pvp-rank-info" data-pvp="ranks" aria-haspopup="dialog" aria-label="Ranks and Elo">'+ico('info')+'<span>Ranks</span></button></div>'+
   '<progress class="pvp-rating-bar" max="'+(end-rank.start)+'" value="'+(stats.elo-rank.start)+'" aria-label="Arena rank progress"></progress>'+
   '<div class="pvp-rank-caption"><span>'+stats.wins+' wins · '+stats.losses+' losses</span><span>'+number(end)+' · '+(next?.name||'Maximum Elo')+'</span></div>';
 }
 function lobby(){
  const queued=data.status==='queued',s=data.stats,placing=s.placements<placementCount;
  return '<div class="pvp-lobby"><div class="pvp-lobby-main"><div class="battle-eyebrow">'+ico('exchange')+' FOUR VS FOUR</div><h1>'+features.pvp.name+'</h1><p>'+
   (placing?'Placement '+(s.placements+1)+' of '+placementCount:'Ranked matchmaking')+'</p>'+
   (queued?'<strong class="pvp-search" role="status">Searching for a rival…</strong><p>Matching by Elo and squad strength.</p>'+action('leave','Cancel search'):
    action('join',pending==='join'?'Finding opponent…':placing?'Start placement match':'Find a player',true))+
   '</div><aside>'+standing(s)+'</aside></div><section class="pvp-panel"><div class="bt-title"><div><small>LOADOUT</small><h2>Your squad</h2></div>'+
   action('edit','Edit squad',false,queued)+'</div><div class="pvp-grid">'+data.deck.map(card).join('')+
   '</div><p>'+(queued?'Cancel matchmaking to edit your squad.':'Cards take turns in this order. Starter loans fill any open slots.')+'</p></section>';
 }
 function tick(){
  const item=root.querySelector('[data-clock]');
  if(!item||!data?.match)return;
  const seconds=Math.max(0,Math.ceil((data.match.deadline-Date.now()-offset)/1000));
  item.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  item.parentElement.toggleAttribute('data-urgent',seconds<=15);
 }
 function draw(){
  if(!open)return;
  if(data?.match){
   tools.close();
   const rival=data.match.sides[1-data.match.seat];
   if(!rival.cards[target]?.hp)target=rival.cards.findIndex(c=>c.hp>0);
   matchView.render(data.match,{target,pending,confirm:confirmForfeit,message,reconnecting});
   return;
  }
  matchView.close();
  const focus=root.contains(document.activeElement)?document.activeElement.dataset:null;
  root.innerHTML=battleNavigation('pvp',getLevel())+(data?lobby():'<h1>'+features.pvp.name+'</h1>')+
   '<p class="pvp-message" role="status"></p>';
  root.querySelector('.pvp-message').textContent=message||(!data?'Connecting to the arena…':'');
  if(focus?.pvp)root.querySelector('[data-pvp="'+CSS.escape(focus.pvp)+'"]')?.focus({preventScroll:true});
 }
 function schedule(delay){
  clearTimeout(timer);
  if(open&&!document.hidden)timer=setTimeout(()=>refresh(),delay);
 }
 function cancelListen(){
  clearTimeout(timer);
  listen?.abort();listen=null;
 }
 async function refresh(body,immediate=false){
  if(!open||pending||(!body&&listen))return;
  if(body)cancelListen();
  const generation=version,controller=body?null:new AbortController(),startedAt=performance.now();
  if(controller)listen=controller;
  pending=body?.action||'';
  clearTimeout(timer);
  if(body?.action==='join')joining=true;
  if(body)draw();
  const match=!immediate&&!body&&!reconnecting&&data?.status==='battle'?data.match:null;
  const current=()=>open&&generation===version&&(!controller||listen===controller);
  try{
   const next=await arenaRequest(body,{match:match?.id,after:match?.revision,signal:controller?.signal});
   if(!current())return;
   listen=null;
   joining=false;
   const changed=message||reconnecting||!data||data.status!==next.status||data.match?.id!==next.match?.id||data.match?.revision!==next.match?.revision;
   if(data?.match?.id!==next.match?.id){target=0;confirmForfeit=false;}
   data=next;if(next.match)offset=next.match.now-Date.now();
   pending='';message='';reconnecting=false;
   if(routeLocked())window.addEventListener('beforeunload',warnBeforeLeaving);
   else window.removeEventListener('beforeunload',warnBeforeLeaving);
   if(body||changed)draw();
   if(next.status==='queued')schedule(1000);
   if(next.status==='battle')schedule(match&&performance.now()-startedAt<150&&!changed?300:40);
  }catch(error){
   if(!current())return;
   listen=null;joining=false;pending='';
   reconnecting=!body||error.name==='TimeoutError'||error instanceof TypeError;
   message=reconnecting?'Connection interrupted. Reconnecting…':error.message;
   draw();schedule(reconnecting?900:40);
  }
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!open||pending||!button||button.disabled)return;
  if(button.hasAttribute('data-target')){target=Number(button.dataset.target);draw();return;}
  const cmd=button.dataset.pvp,m=data?.match;
  if(!cmd)return;
  if(cmd==='ranks'){tools.openRanks(data.stats);return;}
  if(cmd==='edit'){tools.openSquad(data.deck);return;}
  if(cmd==='confirm'||cmd==='cancel'){confirmForfeit=cmd==='confirm';draw();return;}
  sound.unlock?.();
  if(['strike','signature','guard'].includes(cmd))refresh({action:'move',match:m.id,revision:m.revision,move:{kind:cmd,target}});
  else refresh({action:cmd,...(m?{match:m.id,revision:m.revision}:{})});
 });
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelListen();matchView.snap();}
  else if(open)refresh(undefined,true);
 });
 return {
  get routeLocked(){return routeLocked();},
  show(next){
   if(next===open||!next&&routeLocked())return;
   open=next;version++;pending='';cancelListen();clearInterval(clock);root.hidden=!next;
   if(!next){
    tools.close();matchView.close();
    if(data?.status==='queued')arenaRequest({action:'leave'}).then(state=>{
     if(!open&&state.status==='battle')location.hash='#battle/pvp';
    }).catch(()=>{});
    return;
   }
   data=null;message='';reconnecting=false;draw();refresh();clock=setInterval(tick,250);
  }
 };
}
