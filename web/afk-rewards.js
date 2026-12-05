import {exactAmount} from './display-numbers.js';
import {formatCoins} from './coin-economy.js';
import {mineMachines} from './mine-economy.js';
import {gameCommand} from './game-client.js';
import {rewardOrigin} from './reward-flight.js';

const coin='<img class="gd-coin" src="/assets/packs/coin.png" alt="">';
function duration(ms){
 const seconds=Math.floor(ms/1000),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds/60)%60;
 if(hours)return hours+'h '+minutes+'m';
 return minutes?minutes+'m '+seconds%60+'s':seconds+'s';
}

export function createAfkRewards({applyWallet,rewards}){
 const dialog=document.getElementById('afkRewards'),body=dialog.querySelector('[data-afk-body]');
 const notice=dialog.querySelector('[data-afk-notice]'),claim=dialog.querySelector('[data-afk-claim]');
 const close=dialog.querySelector('[data-afk-close]');
 let wallet,ready=false,prompt=false,busy=false;
 const pending=()=>wallet?.mine?.afk?.pending;
 function paint(){
  const stored=pending(),receipt=stored||wallet?.mine?.afk?.last;
  const rows=receipt?.rows||[];
  body.innerHTML='<div class="afk-summary"><div><small>'+(stored?'Ready to collect':'Collected')+'</small><strong title="'+exactAmount(receipt?.coins||0)+' coins">'+coin+
   formatCoins(receipt?.coins||0)+'</strong></div><div><small>Time away</small><b>'+duration(receipt?.awayMs||0)+'</b></div></div>'+
   (rows.length?'<ul class="afk-machines">'+rows.map(row=>{
    const machine=mineMachines.find(item=>item.id===row.id);
    const full=row.capacity>0&&row.coins>=row.capacity;
    return '<li><img src="'+machine.art+'" alt=""><div><span><b>'+machine.name+'</b>'+(full?'<em>Full!</em>':'')+
     '</span><progress aria-label="'+machine.name+' storage" value="'+row.coins+'" max="'+(row.capacity||1)+'"></progress>'+
     '<small title="'+exactAmount(row.coins)+' / '+exactAmount(row.capacity)+' coins">'+formatCoins(row.coins)+' / '+formatCoins(row.capacity)+' coins</small></div></li>';
   }).join('')+'</ul>':'');
  claim.hidden=!stored?.coins;claim.disabled=busy;
  close.disabled=busy;
  claim.setAttribute('aria-label','Collect '+exactAmount(stored?.coins||0)+' coins');
  claim.querySelector('span').textContent=formatCoins(stored?.coins||0)+' coins';
 }
 function maybeOpen(){
  if(!prompt||!ready||document.body.dataset.account!=='ready'||document.hidden||document.querySelector('dialog[open]'))return;
  prompt=false;
  if(!pending()?.coins)return;
  notice.textContent='';
  paint();dialog.showModal();
 }
 close.onclick=()=>dialog.close();
 dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault()});
 document.addEventListener('close',()=>queueMicrotask(maybeOpen),true);
 document.addEventListener('visibilitychange',maybeOpen);
 claim.onclick=async()=>{
  if(busy||!pending())return;
  busy=true;claim.disabled=true;close.disabled=true;notice.textContent='';
  try{
   const origin=rewardOrigin(claim);
   const data=await gameCommand('mine.afk.claim',{},'mine');
   const ticket=rewards.reserve('coins',data.result.coins);
   applyWallet(data.wallet);
   rewards.launch(ticket,origin);
   notice.textContent='Collected '+formatCoins(data.result.coins)+' coins.';
  }catch(error){notice.textContent=error.message;}
  finally{busy=false;paint();if(claim.hidden&&dialog.open)close.focus();}
 };
 return {
  setWallet(next){wallet=next;if(dialog.open)paint();},
  returned(){prompt=true;maybeOpen();},
  activate(){ready=true;maybeOpen();}
 };
}
