import {arenaRequest} from './game-client.js';
import {arenaRank,arenaRanks,eloCap,placementCount,trophyIcon} from './pvp-ranks.js';
import {battleNavigation} from './battle-navigation.js';

const number=n=>Number(n).toLocaleString('en-US');
const signed=n=>(n>0?'+':'')+number(n);
export function createPvpRoom({root,sound,coverSource,enc,getLevel}){
 let open=false,version=0,requestNumber=0,polling=false,busy=false,timer,clock,data,target=0,confirmForfeit=false,offset=0,message='';
 const action=(key,label,primary=false,disabled=false)=>'<button type="button" class="'+(primary?'pvp-primary':'outline')+'" data-pvp="'+key+'" '+(disabled||busy?'disabled':'')+'>'+label+'</button>';
 function card(c,index,{team=false,enemy=false,active=false,selected=false}={}){
  const tag=enemy?'button':'div';
  return '<'+tag+' class="pvp-card'+(selected?' targeted':'')+(active?' active':'')+(!c.hp?' fallen':'')+'" '+
   (enemy?'type="button" data-target="'+index+'" aria-pressed="'+selected+'" '+(!c.hp||busy?'disabled':''):'')+'>'+
   '<img class="pvp-card-art" src="'+enc(coverSource(c.id))+'" alt="" loading="lazy"><span class="pvp-card-details">'+
   '<strong>'+enc(c.name)+'</strong><small>'+enc(team&&c.loan?'Loan · '+c.difficulty:c.difficulty)+'</small>'+
   (team?'':'<progress max="'+c.maxHp+'" value="'+c.hp+'" aria-label="Health"></progress><small>'+c.hp+' / '+c.maxHp+' HP'+(c.shield?' · '+c.shield+' shield':'')+(c.marked?' · Marked':'')+(c.weakened?' · Weakened':'')+'</small>')+'</span></'+tag+'>';
 }
 function standing(stats){
  const rank=arenaRank(stats.elo),next=arenaRanks[arenaRanks.indexOf(rank)+1],end=next?.start??eloCap;
  return '<div class="pvp-standing">'+trophyIcon(rank)+'<div><strong>'+rank.name+'</strong><span>'+number(stats.elo)+' Elo</span></div></div>'+
   '<progress class="pvp-rating-bar" max="'+(end-rank.start)+'" value="'+(stats.elo-rank.start)+'" aria-label="Arena rank progress"></progress>'+
   '<div class="pvp-rank-caption"><span>'+stats.wins+' wins · '+stats.losses+' losses</span><span>'+number(end)+' · '+(next?.name||'Maximum Elo')+'</span></div>';
 }
 function lobby(){
  const queued=data.status==='queued',s=data.stats,placing=s.placements<placementCount;
  return '<div class="pvp-lobby"><div class="pvp-lobby-main"><h1>Multiplayer Arena</h1><p>'+
   (placing?'Placement '+(s.placements+1)+' of '+placementCount:'Ranked matchmaking')+'</p>'+
   (queued?'<strong class="pvp-search" role="status">Searching for a rival…</strong><p>Matching by Elo and squad strength.</p>'+action('leave','Cancel search'):
    action('join',placing?'Start placement match':'Find a player',true))+
   '</div><aside>'+standing(s)+'</aside></div><section class="pvp-panel"><h2>Your squad</h2><div class="pvp-grid">'+data.deck.map((c,i)=>card(c,i,{team:true})).join('')+
   '</div><p>Equip four cards in the <a href="#battle/arena">Arena squad picker</a>. Starter loans fill open slots.</p></section>';
 }
 function result(m){
  const r=m.ratings[m.seat],rank=arenaRank(r.after),won=m.winner===m.seat;
  return '<section class="pvp-result '+(won?'victory':'defeat')+'">'+trophyIcon(rank)+'<div><h1>'+(won?'Victory':'Defeat')+'</h1><p>'+enc(m.reason)+' · '+m.turns+' turns</p></div>'+
   '<div class="pvp-delta"><strong>'+signed(r.delta)+' Elo</strong><span>'+number(r.before)+' → '+number(r.after)+' · '+rank.name+'</span></div>'+
   '<dl><div><dt>Match result</dt><dd>'+signed(r.result)+'</dd></div><div><dt>Fight performance</dt><dd>'+signed(r.performance)+'</dd></div>'+
   (r.limit?'<div><dt>Rating limit</dt><dd>'+signed(r.limit)+'</dd></div>':'')+'</dl>'+
   action('dismiss','Back to arena',true)+'</section>';
 }
 function battle(){
  const m=data.match,home=m.sides[m.seat],away=m.sides[1-m.seat],mine=m.turn===m.seat,finished=m.winner!==null;
  const actor=home.cards[home.cursor];
  if(!away.cards[target]?.hp)target=away.cards.findIndex(c=>c.hp>0);
  return (finished?result(m):'')+'<section class="pvp-field"><header><div><small>'+ (m.placement?'Placement match':'Ranked match')+'</small><h2>'+enc(away.alias)+'</h2></div><span>'+number(away.elo)+' Elo · '+away.energy+' charge</span></header>'+
   '<div class="pvp-grid">'+away.cards.map((c,i)=>card(c,i,{enemy:!finished,selected:!finished&&i===target,active:!mine&&i===away.cursor})).join('')+'</div>'+
   '<div class="pvp-turn"><strong>'+(finished?'Match finished':mine?'Your turn':'Opponent’s turn')+'</strong><span>'+(finished?'':('<b data-clock></b> · '))+'Turn '+(m.turns+(finished?0:1))+'</span></div>'+
   '<header><div><small>Your squad</small><h2>'+enc(home.alias)+'</h2></div><span>'+number(home.elo)+' Elo · '+home.energy+' / 4 charge</span></header>'+
   '<div class="pvp-grid">'+home.cards.map((c,i)=>card(c,i,{active:mine&&i===home.cursor&&!finished})).join('')+'</div>'+
   (finished?'':'<div class="pvp-moves"><small>'+enc(actor.name)+(mine?' · Select an enemy, then a move':' · Waiting')+'</small>'+
    action('strike',enc(actor.basic)+' · +1 charge',true,!mine)+action('signature',enc(actor.special)+' · 2 charge',false,!mine||home.energy<2)+action('guard','Guard · +2 charge',false,!mine)+'</div>')+
   (m.log.length?'<ol class="pvp-history">'+m.log.slice(-2).map(line=>'<li>'+enc(line)+'</li>').join('')+'</ol>':'')+
   (finished?'':confirmForfeit?'<div class="pvp-concede">Concede this match and take a loss? '+action('forfeit','Concede')+action('cancel','Keep playing')+'</div>':action('confirm','Concede match'))+'</section>';
 }
 function tick(){
  const item=root.querySelector('[data-clock]');
  if(item&&data?.match)item.textContent=Math.max(0,Math.ceil((data.match.deadline-Date.now()-offset)/1000))+'s';
 }
 function draw(){
  if(!open)return;
  const focus=root.contains(document.activeElement)?document.activeElement.dataset:null;
  root.innerHTML=battleNavigation('pvp',getLevel())+(data?(data.match?battle():lobby()):'<h1>Multiplayer Arena</h1>')+
   '<p class="pvp-message" role="status"></p>';
  root.querySelector('.pvp-message').textContent=message||(!data?'Connecting to the arena…':'');
  if(focus?.pvp)root.querySelector('[data-pvp="'+CSS.escape(focus.pvp)+'"]')?.focus({preventScroll:true});
  if(focus?.target!==undefined)root.querySelector('[data-target="'+CSS.escape(focus.target)+'"]')?.focus({preventScroll:true});
  tick();
 }
 function schedule(delay){
  clearTimeout(timer);
  if(open&&!document.hidden)timer=setTimeout(()=>refresh(),delay);
 }
 async function refresh(body){
  if(!open||busy||!body&&polling)return;
  const generation=version,request=++requestNumber;busy=Boolean(body);polling=!body;clearTimeout(timer);
  if(body)draw();
  try{
   const next=await arenaRequest(body);
   if(!open||generation!==version||request!==requestNumber)return;
   polling=false;
   const enterField=next.status==='battle'&&data?.status!=='battle',showResult=next.status==='finished'&&data?.status==='battle';
   const changed=message||!data||data.status!==next.status||data.match?.id!==next.match?.id||data.match?.revision!==next.match?.revision;
   if(data?.match?.id!==next.match?.id){target=0;confirmForfeit=false;}
   if(data?.status==='battle'&&next.status==='finished')sound.playGame?.(next.match.winner===next.match.seat?'gdComplete':'gdDeath',{level:.52});
   data=next;if(next.match)offset=next.match.now-Date.now();busy=false;message='';
   if(body||changed)draw();
   if((enterField||showResult)&&matchMedia('(max-width:650px)').matches)
    root.querySelector(showResult?'.pvp-result':'.pvp-field')?.scrollIntoView({block:'start'});
   if(['queued','battle'].includes(next.status))schedule(next.status==='queued'?1800:950);
  }catch(error){
   if(!open||generation!==version||request!==requestNumber)return;
   polling=false;
   busy=false;message=error.message;draw();schedule(2200);
  }
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!open||busy||!button||button.disabled)return;
  if(button.hasAttribute('data-target')){target=Number(button.dataset.target);draw();return;}
  const cmd=button.dataset.pvp,m=data?.match;
  if(!cmd)return;
  if(cmd==='confirm'||cmd==='cancel'){confirmForfeit=cmd==='confirm';draw();return;}
  sound.unlock?.();
  if(['strike','signature','guard'].includes(cmd))refresh({action:'move',match:m.id,revision:m.revision,move:{kind:cmd,target}});
  else refresh({action:cmd,...(m?{match:m.id,revision:m.revision}:{})});
 });
 document.addEventListener('visibilitychange',()=>{if(open&&!document.hidden)refresh();else clearTimeout(timer);});
 return {show(next){
  if(next===open)return;
  open=next;version++;busy=false;polling=false;clearTimeout(timer);clearInterval(clock);root.hidden=!next;
  if(!next){if(data?.status==='queued')arenaRequest({action:'leave'}).catch(()=>{});return;}
  data=null;message='';draw();refresh();clock=setInterval(tick,350);
 }};
}
