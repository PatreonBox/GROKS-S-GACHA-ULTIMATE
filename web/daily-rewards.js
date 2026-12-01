import {formatCoins} from './coin-economy.js';
import {gameCommand,gameRead,onOtherTab} from './game-client.js';
import {ico} from './icons.js';
import {loadingMarkup} from './loading.js';
import {rewardOrigin} from './reward-flight.js';

const art={
 keys:'/assets/ui/demon-key.svg',
 gems:'/assets/packs/gem.png',
 coins:'/assets/packs/coin.png',
 draws:'/assets/packs/banner-pro-chest.webp'
};
const localTime=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',timeZoneName:'short'});

function prize(kind,amount,label){
 return '<li class="daily-prize daily-prize-'+kind+'"><img src="'+art[kind]+'" alt=""><span><strong>'+
  amount+'</strong><small>'+label+'</small></span></li>';
}

function prizes(day){
 const items=day.draws?prize('draws',day.draws,'Pro Chest draws'):
  day.coinPercent?prize('coins','+'+day.coinPercent+'%','of your coins'):
  prize('keys',day.keys,'Demon Keys')+prize('gems',day.gems,'Gems');
 return '<ul class="daily-prizes" aria-label="Rewards">'+items+'</ul>';
}

function countdown(ms){
 const seconds=Math.max(0,Math.ceil(ms/1000));
 return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(value=>String(value).padStart(2,'0')).join(':');
}

export function createDailyRewards({root,entry,applyWallet,openPull,rewards}){
 const content=root.querySelector('[data-daily-content]'),entryStatus=entry.querySelector('[data-daily-menu-status]');
 let screen=null,state,receivedAt,nextCheck,interval,version=0,busy=false,notice='',readError=false;
 const resumePro='<button type="button" class="outline" data-daily-resume>'+ico('pack')+' Resume Pro chests</button>';
 const retry='<button type="button" class="outline" data-daily-retry>Try again</button>';

 function render(){
  if(screen==='menu'){
   entry.dataset.ready=String(state?.status==='ready');
   entryStatus.textContent=state?.pending==='daily'?'Pro chests ready':
    state?.status==='ready'?'Ready to claim':state?.status==='complete'?'Completed':'View rewards';
   return;
  }
  if(screen!=='rewards')return;
  const restoreFocus=content.contains(document.activeElement);
  if(!state){
   content.innerHTML=readError?'<div class="daily-complete"><p>Daily Rewards couldn’t load.</p>'+retry+'</div>':loadingMarkup('Loading Daily Rewards…');
   if(restoreFocus)content.querySelector('button')?.focus({preventScroll:true});
   return;
  }
  const {claimed,total,current,next,status,nextAt,pending}=state;
  const progress='<div class="daily-progress"><span>Reward progress</span><b>'+claimed+' / '+total+' claimed</b>'+
   '<progress max="'+total+'" value="'+claimed+'" aria-label="Rewards claimed">'+claimed+' of '+total+'</progress></div>';
  if(status==='complete'){
   content.innerHTML=progress+'<section class="daily-complete"><div class="daily-emblem">'+ico('check')+'</div>'+
    '<h2 tabindex="-1">All seven rewards claimed</h2>'+(pending==='daily'?resumePro:'')+'</section>'+
    '<p class="daily-feedback" role="status"></p>';
  }else{
   const ready=status==='ready',isClaimed=status==='claimed';
   const mainAction=ready?'<button type="button" class="primary" data-daily-claim>'+
    ico(current.draws?'pack':'gift')+(current.draws?'Claim and open':'Claim reward')+'</button>':
    status==='finish-opening'?'<button type="button" class="primary" data-daily-resume>'+ico('pack')+' Resume current opening</button>':
    '<span class="daily-claimed">'+ico('check')+' Claimed</span>';
   const timing=isClaimed?'<p class="daily-reset">'+ico('clock')+
    '<span>Next reward in <b role="timer" data-daily-countdown></b><small>Resets at '+localTime.format(nextAt)+'</small></span></p>':'';
   const help=status==='finish-opening'?'<p class="daily-help">Finish your current opening to collect these Pro draws.</p>':
    current.coinPercent?'<p class="daily-help">'+(isClaimed?'Received ':'Estimated ')+'<strong>+'+formatCoins(current.coins)+' coins</strong>'+
     (isClaimed?'.':' at your current balance.')+'</p>':
    ready&&current.draws?'<p class="daily-help">Ten free draws using your current card unlocks and Luck.</p>':'';
   content.innerHTML=progress+'<div class="daily-panels">'+
    '<section class="daily-panel daily-current" aria-labelledby="dailyCurrentTitle"><header><h2 id="dailyCurrentTitle" tabindex="-1">Day '+current.day+'</h2>'+
    (isClaimed?'':'<span class="daily-state">'+(status==='finish-opening'?'Opening in progress':'Available now')+'</span>')+'</header>'+
    prizes(current)+help+'<div class="daily-actions">'+mainAction+(pending==='daily'?resumePro:'')+'</div>'+timing+'</section>'+
    (next?'<section class="daily-panel daily-next" aria-labelledby="dailyNextTitle"><header><h2 id="dailyNextTitle">Day '+next.day+'</h2>'+
     '<span class="daily-state">'+ico('lock')+' Up next</span></header>'+prizes(next)+'</section>':'')+'</div>'+
    '<p class="daily-feedback" role="status"></p>';
  }
  const feedback=content.querySelector('.daily-feedback');
  feedback.textContent=notice||(readError?'Couldn’t refresh the reward status.':'');
  if(readError)feedback.insertAdjacentHTML('beforeend',retry);
  if(restoreFocus)(content.querySelector('button')||content.querySelector('h2[tabindex]'))?.focus({preventScroll:true});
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

 root.addEventListener('click',async event=>{
  const button=event.target.closest('[data-daily-claim],[data-daily-resume],[data-daily-retry]');
  if(!button||busy)return;
  if(button.hasAttribute('data-daily-retry')){notice='';await refresh();return;}
  const claiming=button.hasAttribute('data-daily-claim');
  if(claiming&&state?.status!=='ready')return;
  busy=true;button.disabled=true;notice='';
  try{
   if(claiming){
    const origin=rewardOrigin(button);
    const {wallet,result}=await gameCommand('daily.reward.claim',{day:state.current.day},'daily-reward');
    const gains={coins:result.coins,gems:result.gems,demonKeys:result.keys};
    const tickets=Object.entries(gains).filter(([,amount])=>amount>0).map(([kind,amount])=>rewards.reserve(kind,amount));
    applyWallet(wallet);
    for(const ticket of tickets)rewards.launch(ticket,origin);
    notice='Day '+result.day+' claimed.';
    if(screen==='rewards'&&result.draws&&wallet.pending?.dailyRewardDay===result.day)openPull(wallet.pending);
   }else{
    const wallet=await gameRead('wallet');
    applyWallet(wallet);
    if(screen==='rewards'&&wallet.pending)openPull(wallet.pending);
   }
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
  screen=next;version++;state=null;notice='';readError=false;nextCheck=null;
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
