import {gameConfirm} from './game-confirm.js';
import {cardRarities,rarityBadge} from './card-rarity.js';
import {finishLabels} from './card-finishes.js';
import {gameCommand,gameRead} from './game-client.js';
import {gdText} from './gd-text.js';
import {historyDate} from './gacha-history.js';
import {ico} from './icons.js';
import {levelFaceMarkup,levelRating} from './level-ratings.js';
import {cardFace} from './pack-model.js';

export function createGachaAnnouncements({enc,applyWallet}){
 let active;

 function entry({id,player,openedAt,card},admin){
  const rarity=cardRarities.find(rarity=>rarity.id===card.rarity);
  const rating=levelRating(card.id,card.difficulty,card.rank);
  const face=levelFaceMarkup(rating,'announcement-face')||'<img class="announcement-face" src="'+cardFace(card.difficulty)+'" alt="">';
  return '<li class="announcement-entry" data-card-rarity="'+rarity.id+'">'+
   '<span class="announcement-difficulty" role="img" aria-label="'+enc(rating.label)+'" title="'+enc(rating.label)+'">'+face+'</span>'+
   '<span class="announcement-card"><strong>'+gdText(card.name)+'</strong><span>'+rarityBadge(rarity)+
   (card.finish==='standard'?'':'<span>'+finishLabels[card.finish]+'</span>')+'</span></span>'+
   '<span class="announcement-player"><b>'+enc(player)+'</b><time datetime="'+new Date(openedAt).toISOString()+'">'+historyDate(openedAt)+'</time></span>'+
   (admin?'<button type="button" class="outline announcement-remove" data-remove-announcement="'+id+'" aria-label="'+
    enc('Remove announcement for '+card.name)+'">'+gdText('Remove')+'</button>':'')+'</li>';
 }

 async function load(screen,force=false){
  if(screen!==active||screen.reading&&!force)return;
  screen.reading?.abort();
  const reading=new AbortController();
  screen.reading=reading;
  try{
   const data=await gameRead('gacha-announcements',screen.coinPack?{feed:'coins'}:{},AbortSignal.any([reading.signal,screen.controller.signal,AbortSignal.timeout(12000)]));
   if(screen!==active||reading.signal.aborted)return;
   const signature=JSON.stringify(data);
   if(signature!==screen.signature){
    screen.signature=signature;
    screen.list.innerHTML=data.entries.length?'<ol class="announcement-list">'+data.entries.map(item=>entry(item,data.admin)).join('')+'</ol>':
     '<p class="announcement-empty">'+(data.sandbox?'Announcements are unavailable in the admin test save.':screen.coinPack?'No Ancient or higher cards announced yet.':'No Exotic or higher pulls have been announced yet.')+'</p>';
   }
   const invite=screen.invite;
   invite.hidden=!data.invite;
   if(data.invite){
    const {code,invited,maximum}=data.invite;
    invite.querySelector('strong').textContent=invited+' / '+maximum+' invited · '+data.invite.earned+' / 250 keys';
    invite.querySelector('code').textContent=code;
    invite.querySelector('input').value=location.origin+'/?ref='+code;
    invite.querySelector('.invite-friends').replaceChildren(...(data.invite.friends||[]).map(row=>{
     const li=document.createElement('li');
     li.textContent=(row.username?'@'+row.username:'Private player')+' · +'+row.keys+' Demon Keys'+(row.paidAt?'':' at launch');
     return li;
    }));
   }
   screen.share.checked=data.sharing;
   screen.clear.disabled=!data.entries.some(item=>item.mine);
   screen.clearAll.hidden=!data.admin;
   screen.clearAll.disabled=!data.entries.length;
   screen.share.disabled=Boolean(data.sandbox);
   screen.status.textContent='';
  }catch(error){
   if(screen===active&&!reading.signal.aborted)screen.status.textContent=error.message;
  }finally{if(screen.reading===reading)screen.reading=null;}
 }

 function leave(){
  if(!active)return;
  active.controller.abort();
  clearInterval(active.timer);
  active=null;
 }

 function show(host,coinPack=false){
  leave();
  host.innerHTML='<section class="gacha-announcements gd-list-board" aria-labelledby="announcementTitle">'+
   '<div class="station-heading"><h2 id="announcementTitle">'+ico('bell')+gdText(coinPack?'Card announcements:':'Gacha Announcements')+'</h2></div>'+
   '<p>'+(coinPack?'Ancient+ pulls from Coin Packs':'Eligible for cards that are exotic+ (up to 20 users can be shown)')+'</p>'+
   '<div class="announcement-tools"><label><input type="checkbox" data-announcement-share disabled> Share my future pulls</label>'+
   '<button type="button" class="outline" data-announcement-clear disabled>'+gdText('Clear mine')+'</button>'+
   '<button type="button" class="outline" data-announcement-clear-all hidden>'+gdText('Clear all')+'</button></div>'+
   '<div data-announcement-rows></div><p role="status" data-announcement-status>Loading announcements…</p></section>'+
   '<section class="gacha-invite gd-list-board" hidden><h3>'+ico('demonKey')+gdText('Invite a friend')+'</h3>'+
   '<p>When a new friend joins through your link, you get +25 Demon Keys and they get +5!</p><strong></strong>'+
   '<button type="button" class="primary" data-invite-open aria-expanded="false">'+gdText('Invite a friend')+'</button>'+
   '<div hidden><p>Only first-time Discord sign-ins count. Earn up to 250 keys.</p>'+
   '<p>Referral code <code></code></p><input readonly aria-label="Your invite link">'+
   '<button type="button" class="outline" data-copy-invite>Copy link</button><span role="status"></span><ul class="invite-friends"></ul></div></section>';
  const select=selector=>host.querySelector(selector);
  const screen={coinPack,controller:new AbortController(),list:select('[data-announcement-rows]'),share:select('[data-announcement-share]'),
   clear:select('[data-announcement-clear]'),clearAll:select('[data-announcement-clear-all]'),status:select('[data-announcement-status]')};
  const invite=screen.invite=select('.gacha-invite'),details=invite.querySelector('div'),link=invite.querySelector('input');
  select('[data-invite-open]').onclick=event=>{
   details.hidden=!details.hidden;
   event.currentTarget.setAttribute('aria-expanded',String(!details.hidden));
   if(!details.hidden)link.select();
  };
  select('[data-copy-invite]').onclick=async()=>{
   const notice=invite.querySelector('[role=status]');
   try{await navigator.clipboard.writeText(link.value);notice.textContent='Link copied!'}
   catch{link.focus();link.select();notice.textContent='Copy the selected link.'}
  };
  active=screen;

  async function change(action,args){
   if(screen.changing)return;
   screen.changing=true;
   screen.reading?.abort();
   screen.share.disabled=true;
   host.setAttribute('aria-busy','true');
   try{
    const {wallet}=await gameCommand('gacha.announcements.'+action,{...args,coinPack},'announcements');
    if(wallet)applyWallet(wallet);
    await load(screen,true);
   }catch(error){
    if(screen===active){
     if(action==='sharing')screen.share.checked=!args.enabled;
     screen.share.disabled=false;
     screen.status.textContent=error.message;
    }
   }finally{
    screen.changing=false;
    host.removeAttribute('aria-busy');
   }
  }

  screen.share.onchange=()=>change('sharing',{enabled:screen.share.checked});
  screen.clear.onclick=async()=>{
   if(await gameConfirm(coinPack?'Remove your shared Coin Pack pulls?':'Remove all your shared pulls?'))change('remove',{});
  };
  screen.clearAll.onclick=async()=>{
   if(await gameConfirm(coinPack?'Remove all shared Coin Pack pulls for everyone?':'Clear all shared pulls for everyone?'))change('remove',{all:true});
  };
  screen.list.onclick=event=>{
   const button=event.target.closest('[data-remove-announcement]');
   if(button)change('remove',{id:Number(button.dataset.removeAnnouncement)});
  };
  const refresh=()=>{if(!document.hidden&&!screen.changing)load(screen);};
  document.addEventListener('visibilitychange',refresh,{signal:screen.controller.signal});
  screen.timer=setInterval(refresh,15000);
  load(screen);
 }

 return {show,leave};
}
