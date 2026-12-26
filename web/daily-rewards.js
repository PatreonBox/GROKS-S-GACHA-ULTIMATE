import {bannerChestAsset} from './chest-motion.js';
import {compactStat,exactAmount} from './display-numbers.js';
import {formatCoins} from './coin-economy.js';
import {gameCommand,gameRead,onOtherTab} from './game-client.js';
import {ico} from './icons.js';
import {gdText} from './gd-text.js';
import {loadingMarkup} from './loading.js';
import {rewardOrigin} from './reward-flight.js';

const art={
 keys:'/assets/ui/demon-key.svg',
 gems:'/assets/packs/gem.png',
 coins:'/assets/packs/coin.png',
 draws:'/assets/models/pro-chest-closed.webp',
 standard:bannerChestAsset('standard','closed'),
 specialKeys:'/plaza/gold-key.webp',
 luck:'/reward-media/gacha-luck.webp'
};
const localTime=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',timeZoneName:'short'});

function prize(kind,amount,label){
 return '<li class="daily-prize daily-prize-'+kind+'"><img src="'+art[kind]+'" alt=""><span><strong>'+
  (typeof amount==='number'?compactStat(amount):amount)+'</strong><small>'+label+'</small></span></li>';
}

function prizes(day){
 let items='';
 if(day.draws)items+=day.banner==='standard'?prize('standard',day.draws,'Standard chests'):prize('draws',day.draws,'Pro Chest draws');
 if(day.coinPercent)items+=prize('coins','+'+day.coinPercent+'%','of your coins');
 if(day.keys!=null)items+=prize('keys',day.keys,'Demon Keys');
 if(day.gems!=null)items+=prize('gems',exactAmount(day.gems),'Gems');
 if(day.specialKeys!=null)items+=prize('specialKeys',day.specialKeys,'Special Keys');
 if(day.luck)items+=prize('luck',day.luck+'×','Gacha Luck · '+day.minutes+' min');
 return '<ul class="daily-prizes" aria-label="Rewards">'+items+'</ul>';
}

function weekProgress({claimed,total,current,next,status},selected){
 const shown=claimed<7?7:total;
 const days=Array.from({length:shown},(_,index)=>{
  const day=index+1;
  const stage=day<=claimed?'claimed':day===current?.day?'ready':day===next?.day?'next':'locked';
  const mark={claimed:'check',ready:'down',next:'clock',locked:'lock'}[stage];
  const label={claimed:'Claimed',ready:'Ready to claim',next:'Up next',locked:'Locked'}[stage];
  return '<li><button type="button" class="daily-slot" data-daily-day="'+day+'" data-stage="'+stage+
   '" aria-pressed="'+(day===selected)+'" aria-label="Day '+day+', '+label+'"'+(stage==='locked'?' disabled':'')+
   (status!=='complete'&&day===current?.day?' aria-current="step"':'')+'><span class="daily-slot-mark">'+ico(mark)+'</span>'+
   '<span><span class="daily-day-word">Day </span>'+day+'</span></button></li>';
 }).join('');
 return '<div class="daily-week"><div class="daily-progress"><h2>Reward progress</h2><b>'+claimed+' / '+shown+' claimed</b></div>'+
  '<ol class="daily-calendar" aria-label="Daily reward progress">'+days+'</ol></div>';
}

function countdown(ms){
 const seconds=Math.max(0,Math.ceil(ms/1000));
 return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(value=>String(value).padStart(2,'0')).join(':');
}

export function createDailyRewards({root,entry,applyWallet,openPull,rewards}){
 const content=root.querySelector('[data-daily-content]'),entryStatus=entry.querySelector('[data-daily-menu-status]');
 let screen=null,state,receivedAt,nextCheck,interval,version=0,busy=false,notice='',readError=false;
 let visit=0,selectedDay=null;
 window.addEventListener('pagehide',()=>{visit++});
 const retry='<button type="button" class="outline" data-daily-retry>'+ico('retry')+' Try again</button>';

 function render(){
  if(screen==='menu'){
   entry.dataset.ready=String(state?.status==='ready');
   entryStatus.textContent=state?.status==='ready'?'Ready to claim':state?.status==='complete'?'Completed':'View rewards';
   return;
  }
  if(screen!=='rewards')return;
  const restoreFocus=content.contains(document.activeElement),focusedDay=document.activeElement?.dataset.dailyDay;
  if(!state){
   content.innerHTML=readError?'<div class="daily-complete"><p>Daily Rewards couldn’t load.</p>'+retry+'</div>':loadingMarkup('Loading Daily Rewards…');
   if(restoreFocus)content.querySelector('button')?.focus({preventScroll:true});
   return;
  }
  const {current,next,status,nextAt}=state;
  const selected=selectedDay??current?.day??state.claimed;
  const progress=weekProgress(state,selected);
  if(selected!==current?.day){
   const past=state.history.find(day=>day.day===selected),preview=past||next;
   const complete=status==='complete'?'<p class="daily-archive-status">'+ico('check')+' All 14 rewards claimed</p>':'';
   const help=Number.isFinite(past?.coins)?'<p class="daily-help">Received <strong title="+'+exactAmount(past.coins)+' coins">+'+formatCoins(past.coins)+' coins</strong>.</p>':'';
   const detail=preview?'<div class="daily-reward-board"><section class="daily-panel daily-current" aria-labelledby="dailySelectedTitle">'+
    '<header><span class="daily-state">'+(past?ico('check')+' Claimed':ico('clock')+' Up next')+'</span>'+
    '<h2 id="dailySelectedTitle">'+gdText('Day '+preview.day,'gold')+'</h2></header>'+prizes(preview)+help+'</section></div>':'';
   content.innerHTML=progress+complete+detail+'<p class="daily-feedback" role="status"></p>';
  }else{
   const ready=status==='ready',isClaimed=status==='claimed';
   const mainAction=ready?'<button type="button" class="primary" data-daily-claim'+(busy?' disabled':'')+'>'+
    gdText(current.draws?'Claim and open pack':'Claim reward')+'</button>':
    '<span class="daily-claimed">'+ico('check')+' Claimed</span>';
   const timing=isClaimed?'<p class="daily-reset">'+ico('clock')+
    '<span>Next reward in <b role="timer" data-daily-countdown></b><small>Resets at '+localTime.format(nextAt)+'</small></span></p>':'';
   const help=current.coinPercent&&Number.isFinite(current.coins)?'<p class="daily-help">'+(isClaimed?'Received ':'Estimated ')+'<strong title="+'+exactAmount(current.coins)+' coins">+'+formatCoins(current.coins)+' coins</strong>'+
     (isClaimed?'.':' at your current balance.')+'</p>':
    ready&&current.draws?'<p class="daily-help">'+current.draws+' free draws using your current card unlocks and Luck.</p>':'';
   content.innerHTML=progress+'<div class="daily-reward-board">'+
    '<section class="daily-panel daily-current" aria-labelledby="dailyCurrentTitle"><header><span class="daily-state">Today’s reward</span>'+
    '<h2 id="dailyCurrentTitle" tabindex="-1">'+gdText('Day '+current.day,'gold')+'</h2></header>'+prizes(isClaimed?(state.history.find(day=>day.day===current.day)||current):current)+'</section>'+
    '<div class="daily-actions">'+mainAction+help+timing+'</div>'+
    (next?'<section class="daily-panel daily-next" aria-labelledby="dailyNextTitle"><header><span class="daily-state">'+ico('lock')+' Up next</span>'+
     '<h2 id="dailyNextTitle">'+gdText('Day '+next.day)+'</h2></header>'+prizes(next)+'</section>':'')+'</div>'+
    '<p class="daily-feedback" role="status"></p>';
  }
  const feedback=content.querySelector('.daily-feedback');
  feedback.textContent=notice||(readError?'Couldn’t refresh the reward status.':'');
  if(readError)feedback.insertAdjacentHTML('beforeend',retry);
  if(restoreFocus){
   const target=focusedDay&&content.querySelector('[data-daily-day="'+focusedDay+'"]');
   (target||content.querySelector('[data-daily-claim]:enabled,[data-daily-retry],[aria-pressed="true"]'))?.focus({preventScroll:true});
  }
  updateCountdown();
 }

 function serverNow(){return state.now+performance.now()-receivedAt}
 function updateCountdown(){
  const timer=content.querySelector('[data-daily-countdown]');
  if(timer&&state?.nextAt)timer.textContent=countdown(state.nextAt-serverNow());
 }

 async function refresh(){
  const token=++version;
  try{
   const model=await gameRead('daily-rewards');
   if(token!==version)return;
   state=model;receivedAt=performance.now();nextCheck=state.nextAt;readError=false;
  }catch{
   if(token!==version)return;
   readError=true;
  }
  render();
 }

 root.addEventListener('keydown',event=>{
  const dayButton=event.target.closest('[data-daily-day]');
  if(!dayButton||busy)return;
  const days=[...content.querySelectorAll('[data-daily-day]:enabled')],at=days.indexOf(dayButton);
  const index={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:days.length-1}[event.key];
  if(index===undefined)return;
  event.preventDefault();
  const next=days[Math.min(days.length-1,Math.max(0,index))];
  next.focus();next.click();
 });

 root.addEventListener('click',async event=>{
  const button=event.target.closest('[data-daily-day],[data-daily-claim],[data-daily-retry]');
  if(!button||button.disabled||busy)return;
  if(button.hasAttribute('data-daily-day')){
   const day=Number(button.dataset.dailyDay);
   selectedDay=day===state.current?.day?null:day;
   notice='';render();return;
  }
  if(button.hasAttribute('data-daily-retry')){notice='';await refresh();return;}
  if(state?.status!=='ready'||(selectedDay!==null&&selectedDay!==state.current.day))return;
  const hostVersion=visit;
  busy=true;button.disabled=true;notice='';
  try{
   const origin=rewardOrigin(button);
   const {wallet,result,opening}=await gameCommand('daily.reward.claim',{day:state.current.day},'daily-reward');
   const gains={coins:result.coins,gems:result.gems,demonKeys:result.keys};
   const tickets=Object.entries(gains).filter(([,amount])=>amount>0).map(([kind,amount])=>rewards.reserve(kind,amount));
   applyWallet(wallet);
   if(result.luck)document.dispatchEvent(new Event('gdk-daily-luck'));
   for(const ticket of tickets)rewards.launch(ticket,origin);
   notice='Day '+result.day+' claimed.';
   if(screen==='rewards'&&hostVersion===visit&&opening)openPull(opening);
  }catch(error){notice=error.message}
  finally{
   busy=false;
   if(screen)await refresh();
   if(button.isConnected)button.disabled=false;
  }
 });

 onOtherTab(event=>{if(screen&&!busy&&event.data!=='mine')refresh()});
 document.addEventListener('visibilitychange',()=>{if(screen&&!busy&&!document.hidden)refresh()});

 return {show(next){
  if(next===screen)return;
  screen=next;version++;visit++;state=null;selectedDay=null;notice='';readError=false;nextCheck=null;
  entry.hidden=screen!=='menu';root.hidden=screen!=='rewards';
  clearInterval(interval);
  if(!screen)return;
  render();refresh();
  interval=setInterval(()=>{
   if(document.hidden||!state)return;
   updateCountdown();
   if(!busy&&nextCheck&&serverNow()>=nextCheck){nextCheck=null;refresh()}
  },1000);
 }};
}
