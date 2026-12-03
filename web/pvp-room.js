import {gdText} from './gd-text.js';
import {arenaRequest,onOtherTab} from './game-client.js';
import {arenaRank,arenaRanks,eloCap,placementCount,trophyIcon} from './pvp-ranks.js';
import {battleNavigation} from './battle-navigation.js';
import {createPvpLobbyTools} from './pvp-lobby-tools.js';
import {createPvpMatch} from './pvp-match.js';
import {ico} from './icons.js';
import {cardFace,cardStats,frameRank,frameTint} from './card-frame.js';
import {features} from './level-access.js';

const number=n=>Number(n).toLocaleString('en-US');
const searchCount=n=>Number.isSafeInteger(n)?number(n)+(n===1?' player searching':' players searching'):'Live count unavailable';
export function createPvpRoom({root,sound,coverSource,enc,getLevel,getTraining}){
 let open=false,version=0,pending='',listen,joining=false,timer,clock,data,target=0,confirmForfeit=false,offset=0,message='',reconnecting=false;
 const matchView=createPvpMatch(root,{enc,coverSource,sound,onPaint:tick});
 const routeLocked=()=>joining||data?.status==='battle';
 const warnBeforeLeaving=event=>{
  event.preventDefault();event.returnValue=true;
 };
 window.addEventListener('gdlb-maintenance-reload',()=>window.removeEventListener('beforeunload',warnBeforeLeaving));
 const tools=createPvpLobbyTools({coverSource,enc,getTraining,onSave:next=>{
  data=next;draw();root.querySelector('[data-pvp="edit"]')?.focus({preventScroll:true});
 }});
 const action=(key,label,primary=false,disabled=false)=>'<button type="button" class="'+(primary?'pvp-primary':'outline')+'" data-pvp="'+key+'" '+(disabled||pending?'disabled':'')+'>'+label+'</button>';
 function card(c){
  const rank=frameRank(c.difficulty,c.rank,c.stars,c.platformer);
  return '<div class="pvp-card game-card" style="--unit:'+frameTint(c.difficulty)+'">'+
   '<span class="game-card-type"><img src="'+cardFace(c.difficulty)+'" alt=""><span>'+enc(c.difficulty)+'</span></span>'+
   '<span class="game-card-art"><img class="pvp-card-art" src="'+enc(coverSource(c.id))+'" alt="" loading="lazy">'+
   '<span class="game-card-rank">'+rank+'</span></span>'+
   '<span class="pvp-card-details game-card-copy"><strong class="game-card-name" title="'+enc(c.name)+'">'+enc(c.name)+'</strong>'+
   (c.creator?'<span class="game-card-byline">by '+enc(c.creator)+'</span>':'')+
   (c.loan?'<small class="pvp-loan">Starter loan</small>':'')+
   cardStats({maxHp:c.maxHp,attack:c.attack})+'</span></div>';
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
  const play=queued?action('leave','Cancel search'):action('join',pending==='join'?'Joining search…':ico('exchange')+'Find a player',true);
  const edit='<button type="button" class="outline pvp-edit-action" data-pvp="edit" aria-haspopup="dialog" '+
   (queued?'disabled title="Cancel matchmaking to edit your squad"':pending?'disabled':'')+'>'+ico('badgeFormation')+'Edit squad</button>';
  return '<div class="pvp-lobby"><div class="pvp-lobby-main"><div class="battle-eyebrow">'+ico('exchange')+' FOUR VS FOUR</div><h1>'+gdText(features.pvp.name)+'</h1><p>'+
   (placing?'Placement '+(s.placements+1)+' of '+placementCount:'Ranked matchmaking')+'</p>'+
   '<div class="pvp-queue-count"'+(data.searching>0?' data-active':'')+'><span data-pvp-queue-count role="status">'+searchCount(data.searching)+'</span></div>'+
   (queued?'<strong class="pvp-search" role="status">Searching for a rival…</strong><p>Matching by Elo and squad strength.</p>':'')+
   '<div class="pvp-lobby-actions">'+play+edit+'</div>'+
   (!queued&&placing?'<div class="pvp-practice-action">'+action('practice',pending==='practice'?'Starting practice…':'Practice placement')+'</div>':'')+
   (!queued&&placing?'<small class="pvp-placement-help">Live and practice matches count toward your first three placements.</small>':'')+
   '</div><aside>'+standing(s)+'</aside></div><section class="pvp-panel"><div class="bt-title"><h2>Your squad</h2></div>'+
   '<div class="pvp-grid">'+data.deck.map(card).join('')+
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
  root.innerHTML=battleNavigation('pvp',getLevel())+(data?lobby():'<h1>'+gdText(features.pvp.name)+'</h1>')+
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
 function updateSearchCount(searching){
  if(data.searching===searching)return;
  data.searching=searching;
  const label=root.querySelector('[data-pvp-queue-count]');
  if(!label)return;
  label.textContent=searchCount(searching);
  label.parentElement.toggleAttribute('data-active',searching>0);
 }
 async function refresh(body,immediate=false){
  if(!open||pending||(!body&&listen))return;
  if(body)cancelListen();
  const generation=version,controller=body?null:new AbortController(),startedAt=performance.now();
  if(controller)listen=controller;
  pending=body?.action||'';
  clearTimeout(timer);
  if(['join','practice'].includes(body?.action))joining=true;
  if(body)draw();
  const match=!immediate&&!body&&!reconnecting&&data?.status==='battle'?data.match:null;
  const queue=!immediate&&!body&&!reconnecting&&data?.status==='idle';
  const current=()=>open&&generation===version&&(!controller||listen===controller);
  try{
   const next=await arenaRequest(body,{match:match?.id,after:match?.revision,queue,signal:controller?.signal});
   if(!current())return;
   listen=null;
   if(queue){updateSearchCount(next.searching);schedule(3000);return;}
   joining=false;
   const changed=message||reconnecting||!data||data.status!==next.status||data.stats.elo!==next.stats.elo||
    data.match?.id!==next.match?.id||data.match?.revision!==next.match?.revision;
   if(data?.match?.id!==next.match?.id){target=0;confirmForfeit=false;}
   if(!body&&!changed&&!next.match)updateSearchCount(next.searching);
   data=next;if(next.match)offset=next.match.now-Date.now();
   pending='';message='';reconnecting=false;
   if(routeLocked())window.addEventListener('beforeunload',warnBeforeLeaving);
   else window.removeEventListener('beforeunload',warnBeforeLeaving);
   if(body||changed)draw();
   if(next.status==='idle')schedule(3000);
   if(next.status==='queued')schedule(1000);
   if(next.status==='battle')schedule(match&&performance.now()-startedAt<150&&!changed?300:40);
  }catch(error){
   if(!current())return;
   listen=null;joining=false;pending='';
   if(queue){updateSearchCount(undefined);schedule(3000);return;}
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
 function refreshRating(){
  if(!open||data?.status!=='idle'||pending)return;
  cancelListen();refresh(undefined,true);
 }
 document.addEventListener('gdlb-arena-rating-changed',refreshRating);
 onOtherTab(event=>{if(event.data==='arena-rating')refreshRating();});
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
