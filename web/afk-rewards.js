import {formatCoins} from './coin-economy.js';
import {machineStorage} from './afk-mine.js';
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
 const entry=document.getElementById('afkEntry'),dialog=document.getElementById('afkRewards');
 const status=entry.querySelector('[data-afk-status]'),body=dialog.querySelector('[data-afk-body]');
 const notice=dialog.querySelector('[data-afk-notice]'),claim=dialog.querySelector('[data-afk-claim]');
 let wallet,menu=false,prompt=false,busy=false;
 function paint(){
  const pending=wallet?.mine?.afk?.pending,last=wallet?.mine?.afk?.last,ready=Boolean(pending?.coins);
  const receipt=pending||last;
  status.textContent=ready?formatCoins(pending.coins)+' ready':'View production';
  entry.dataset.ready=String(ready);
  if(!dialog.open)return;
  const rows=receipt?.rows||machineStorage(wallet||{});
  body.innerHTML='<div class="afk-summary"><div><small>'+(!receipt?'Stored coins':ready?'Ready to collect':'Last collected')+'</small><strong>'+coin+
   formatCoins(receipt?.coins||0)+'</strong></div><div><small>Time away</small><b>'+duration(receipt?.awayMs||0)+'</b></div></div>'+
   (rows.length?'<ul class="afk-machines">'+rows.map(row=>{
    const machine=mineMachines.find(item=>item.id===row.id);
    const full=row.capacity>0&&row.coins>=row.capacity;
    return '<li><img src="'+machine.art+'" alt=""><div><span><b>'+machine.name+'</b>'+(full?'<em>Full!</em>':'')+
     '</span><progress aria-label="'+machine.name+' storage" value="'+row.coins+'" max="'+(row.capacity||1)+'"></progress>'+
     '<small>'+formatCoins(row.coins)+' / '+formatCoins(row.capacity)+' coins</small></div></li>';
   }).join('')+'</ul>':'<p>Buy your first machine in the <a href="#gacha/mine">Coin mine</a> to earn coins while you’re away.</p>');
  claim.hidden=!ready;claim.disabled=busy;
  claim.textContent='Collect '+formatCoins(pending?.coins||0)+' coins';
 }
 function open(){
  if(!menu||dialog.open)return;
  notice.textContent='';
  dialog.showModal();paint();
 }
 function maybeOpen(){
  if(prompt&&menu&&!document.hidden&&!document.querySelector('dialog[open]')){
   prompt=false;open();
  }
 }
 entry.onclick=()=>{prompt=false;open();};
 dialog.querySelector('[data-afk-close]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(menu&&!document.querySelector('dialog[open]'))entry.focus({preventScroll:true});});
 document.addEventListener('close',()=>queueMicrotask(maybeOpen),true);
 document.addEventListener('visibilitychange',maybeOpen);
 claim.onclick=async()=>{
  if(busy||!wallet?.mine?.afk?.pending)return;
  busy=true;claim.disabled=true;notice.textContent='';
  try{
   const origin=rewardOrigin(claim);
   const data=await gameCommand('mine.afk.claim',{},'mine');
   const ticket=rewards.reserve('coins',data.result.coins);
   applyWallet(data.wallet);
   rewards.launch(ticket,origin);
   notice.textContent='Collected '+formatCoins(data.result.coins)+' coins.';
   dialog.querySelector('[data-afk-close]').focus();
  }catch(error){notice.textContent=error.message;}
  finally{busy=false;paint();}
 };
 return {
  setWallet(next){wallet=next;paint();},
  returned(){prompt=true;maybeOpen();},
  menu(show){menu=show;entry.hidden=!show;if(!show&&dialog.open)dialog.close();maybeOpen();}
 };
}
