import {arenaRequest} from './game-client.js';
import {arenaRank,arenaRanks,eloCap,placementCount,trophyIcon} from './pvp-ranks.js';
import {battleNavigation} from './battle-navigation.js';
import {createPvpLobbyTools} from './pvp-lobby-tools.js';
import {createPvpMatch} from './pvp-match.js';
import {ico} from './icons.js';
import {features} from './level-access.js';

const number=n=>Number(n).toLocaleString('en-US');
export function createPvpRoom({root,sound,coverSource,enc,getLevel}){
 let open=false,version=0,requestNumber=0,polling=false,busy=false,joining=false,timer,clock,data,target=0,confirmForfeit=false,offset=0,message='';
 const matchView=createPvpMatch(root,{enc,coverSource,sound});
 const routeLocked=()=>joining||data?.status==='battle';
 const warnBeforeLeaving=event=>{
  event.preventDefault();event.returnValue=true;
 };
 const tools=createPvpLobbyTools({coverSource,enc,onSave:next=>{data=next;draw();}});
 const action=(key,label,primary=false,disabled=false)=>'<button type="button" class="'+(primary?'pvp-primary':'outline')+'" data-pvp="'+key+'" '+(disabled||busy?'disabled':'')+'>'+label+'</button>';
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
    action('join',placing?'Start placement match':'Find a player',true))+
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
   matchView.render(data.match,{target,busy,confirm:confirmForfeit,message});
   tick();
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
 async function refresh(body){
  if(!open||busy||!body&&polling)return;
  const generation=version,request=++requestNumber;busy=Boolean(body);polling=!body;clearTimeout(timer);
  if(body?.action==='join')joining=true;
  if(body)draw();
  try{
   const next=await arenaRequest(body);
   if(!open||generation!==version||request!==requestNumber)return;
   polling=false;
   joining=false;
   const changed=message||!data||data.status!==next.status||data.match?.id!==next.match?.id||data.match?.revision!==next.match?.revision;
   if(data?.match?.id!==next.match?.id){target=0;confirmForfeit=false;}
   if(data?.status==='battle'&&next.status==='finished')sound.playGame?.(next.match.winner===next.match.seat?'gdComplete':'gdDeath',{level:.52});
   data=next;if(next.match)offset=next.match.now-Date.now();busy=false;message='';
   if(routeLocked())window.addEventListener('beforeunload',warnBeforeLeaving);
   else window.removeEventListener('beforeunload',warnBeforeLeaving);
   if(body||changed)draw();
   if(['queued','battle'].includes(next.status))schedule(next.status==='queued'?1800:950);
  }catch(error){
   if(!open||generation!==version||request!==requestNumber)return;
   polling=false;joining=false;
   busy=false;message=error.message;draw();schedule(2200);
  }
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!open||busy||!button||button.disabled)return;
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
 document.addEventListener('visibilitychange',()=>{if(open&&!document.hidden)refresh();else clearTimeout(timer);});
 return {
  get routeLocked(){return routeLocked();},
  show(next){
   if(next===open||!next&&routeLocked())return;
   open=next;version++;busy=false;polling=false;clearTimeout(timer);clearInterval(clock);root.hidden=!next;
   if(!next){
    tools.close();matchView.close();
    if(data?.status==='queued')arenaRequest({action:'leave'}).then(state=>{
     if(!open&&state.status==='battle')location.hash='#battle/pvp';
    }).catch(()=>{});
    return;
   }
   data=null;message='';draw();refresh();clock=setInterval(tick,350);
  }
 };
}
