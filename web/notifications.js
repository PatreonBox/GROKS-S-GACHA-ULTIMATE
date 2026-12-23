import {ico} from './icons.js';
import {setupPresence} from './presence.js';
import {boosterKeys,demonKeyDiscordBonus} from './demon-keys.js';

const openWiki=target=>document.dispatchEvent(new CustomEvent('gdk-open-wiki',{detail:target}));
const clanDecisions=new Set(['clan-request','clan-approved','clan-declined','clan-request-closed']);
const clanInbox=data=>data.list.filter(n=>clanDecisions.has(n.kind)).map(n=>n.id).join(',');
const kindContent={
 'ghess-report':['Ghess report','book',()=> 'Open the private game review.'],
 'clan-team':['Clan roster','kingdom',(name,_,detail)=>name+' · '+detail],
 'clan-rank':['Clan roles','crown',(name,_,detail)=>name+' · '+detail],
 'clan-bonus':['Clan benefits','star',(name,_,detail)=>name+' · '+detail],
 'clan-update':['Clan updated','kingdom',(name,_,detail)=>name+' · '+detail],
 'clan-invite':['Clan invitation','kingdom',name=>name+' invited you. Review the invitation in Clans.'],
 'clan-request':['Clan join request','kingdom',(name,_,player)=>(player||'A player')+' wants to join '+name+'. Review in My clan.'],
 'clan-approved':['Request accepted','check',name=>'You joined '+name+'!'],
 'clan-declined':['Request declined','cross',name=>name+' declined your join request.'],
 'clan-request-closed':['Request closed','kingdom',name=>name+' changed its join settings. Your request is closed.'],
 'clan-viral':['Go viral complete','demonKey',name=>name+' earned you 30 Demon Keys and 60 diamonds.'],
 'clan-rhythm':['Rhythm Clan complete','demonKey',name=>name+' earned you 100 Demon Keys and 500 diamonds.'],
 'clan-relay':['Arcade relay complete','demonKey',name=>name+' earned you 40 Demon Keys and 80 diamonds.'],
 'clan-kick':['Removed from clan','lock',name=>'You were removed from '+name+'. You can join another clan after 48 hours.'],
 'clan-ban':['Banned from clan','lock',name=>'You cannot rejoin '+name+'. Other clans unlock after 48 hours.'],
 'clan-leave':['Left clan','kingdom',name=>'You left '+name+'. You can join another clan after 48 hours.'],
 'clan-closed':['Clan banned','lock',name=>name+' was banned. You can join another clan after 48 hours.'],
 'clan-disband':['Clan disbanded','kingdom',name=>name+' disbanded. Clan access returns after 48 hours.'],
 'wiki-launch':['The GD Kingdom Wiki is here!','book',()=> 'Find cards, share a guide or ask for help. Tap to explore!'],
 'wiki-reply':['Someone replied in the Wiki','book',()=> 'Open the discussion to see the reply.'],
 'wiki-solved':['Your answer helped a player!','book',()=> 'Your reply was marked as the solution.'],
 'thanks-for-playing':['Thanks for playing!','demonKey',()=>'+10 Demon Keys added to your wallet.'],
 'friend-request':['Friend request','requests',name=>(name||'A player')+' sent you a friend request.'],
 'friend-accepted':['Friend added','friends',name=>(name||'A player')+' accepted your friend request.'],
 'friend-declined':['Request declined','remove',name=>(name||'A player')+' declined your friend request.'],
 'friend-cancelled':['Request cancelled','remove',name=>(name||'A player')+' cancelled their friend request.'],
 'friend-removed':['Friend removed','remove',name=>(name||'A player')+' is no longer on your friends list.'],
 'invite-adjustment':['Invite bonus increased','demonKey',(_,n)=>'+'+n+' Demon Keys for '+(n/15)+' previous invite'+(n===15?'':'s')+'. Each is now worth 25 keys.'],
 'invite-gift':['Welcome gift','demonKey',(_,n=5)=>'+'+n+' Demon Keys for joining through a friend’s invite.'],
 'referral':['Friend joined','demonKey',(name,n=25)=>'+'+n+' Demon Keys for inviting '+(name?'@'+name:'a new player')+'.'],
 'trade-request':['New trade request','exchange',name=>(name||'A player')+' sent you a trade offer.'],
 'trade-accepted':['Trade accepted','check',name=>(name||'The other player')+' accepted your trade.'],
 'trade-declined':['Trade declined','cross',name=>(name||'The other player')+' declined your trade.'],
 'booster-gift':['Thanks for boosting GDK!','demonKey',()=>'You received '+boosterKeys+' Demon Keys for boosting our Discord server.'],
 'discord-key-bonus':['Discord membership reward','demonKey',()=>demonKeyDiscordBonus+' Demon Keys were added to your wallet.']
};
const messages={
 cancelled:'Discord verification was cancelled. You can try again whenever you are ready.',
 mismatch:'Use the Discord account linked to this save.',
 'not-member':'Join the official Discord from the link by your wallet, then verify again.',
 pending:'Finish the server’s membership screening in Discord, then verify again.',
 unavailable:'Discord membership could not be checked. Try again in a moment.',
 failed:'Discord membership could not be checked. Try again in a moment.'
};
const timeFormat=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
const empty=()=>({unread:0,list:[]});
function tabFlag(name,value){
 try{
  if(value)sessionStorage.setItem(name,'1');
  return sessionStorage.getItem(name)==='1';
 }catch{return false;}
}

function noticeItem(notice){
 const [heading,icon,description]=kindContent[notice.kind];
 const item=document.createElement('li');
 const link=notice.tradeId||notice.report?document.createElement('a'):document.createElement('button');
 link.className='notification-item';
 link.dataset.noticeId=notice.id;
 link.dataset.unread=String(!notice.read);
 if(notice.kind.startsWith('clan-'))link.dataset.community='clans';
 if(notice.wikiTarget)link.dataset.wiki=notice.wikiTarget;
 if(notice.report){link.href='/review#report-'+notice.report;link.target='_blank';link.rel='noopener'}
 else if(notice.tradeId)link.href='#trading/trade/'+notice.tradeId;
 else link.type='button';
 const social=notice.kind.startsWith('friend-');
 if(social)link.dataset.friends=notice.kind==='friend-request'?'requests':'friends';
 const art=notice.wikiTarget?'<img src="/assets/ui/card-index-book.webp" alt="">':social?'<img src="/interface-art/friends/'+icon+'.png" alt="">':ico(icon);
 link.innerHTML='<i class="notification-kind" aria-hidden="true">'+art+'</i><span class="notification-detail"><b></b><small></small><time></time></span>'+(!notice.read?'<mark aria-label="Unread"></mark>':'');
 link.querySelector('b').textContent=heading;
 link.querySelector('small').textContent=description(notice.playerName,notice.amount,notice.clanDetail);
 const at=new Date(notice.createdAt),time=link.querySelector('time');
 time.dateTime=at.toISOString();time.textContent=timeFormat.format(at);
 item.append(link);
 return item;
}

export function setupNotifications({load,mark,membershipResult,openFriends,leave}){
 const panel=document.getElementById('gameNotifications'),bell=document.getElementById('notificationBell');
 const badge=document.getElementById('notificationUnread'),list=document.getElementById('notificationList');
 const readAll=document.getElementById('readNotifications'),status=document.getElementById('notificationsStatus');
 const check=document.getElementById('discordKeyCheck'),invite=document.getElementById('officialDiscord');
 const joined=document.createElement('span');
 joined.className='discord-invite discord-joined';
 joined.setAttribute('role','status');
 joined.hidden=true;
 invite.after(joined);
 let account=false,discordAccount=false,verified=false,claimed=false,changing=false,loading=false,serial=0,seenData=false,previous='',state=empty(),pollId;
 let confirmTimer,username='';
 let result=membershipResult;
 const hide=()=>{if(panel.matches(':popover-open'))panel.hidePopover();};
 const presence=setupPresence(refresh,leave);
 const gift=n=>n.kind==='thanks-for-playing'||n.kind==='booster-gift';
 let toast,timer,queued=false,shownGift;
 function dismiss(){clearTimeout(timer);toast?.remove();toast=null}
 function announce(next){
  if(presence.quiet()){dismiss();return}
  if(document.hidden||panel.matches(':popover-open')||document.querySelector('dialog[open]'))return;
  if(document.body.hasAttribute('data-boot')||document.getElementById('gameMain').hidden)return;
  const recent=next.list.find(n=>n.wikiTarget&&!n.read&&!tabFlag('gdk-wiki:'+n.id))||
   (seenData&&next.list.find(n=>n.id>(state.list[0]?.id||0)&&!n.read&&(n.kind.startsWith('friend-')||clanDecisions.has(n.kind))))||
   next.list.find(n=>gift(n)&&!n.read&&n.id!==shownGift&&!tabFlag('gdk-thanks:'+n.id));
  if(!recent)return;
  if(recent.wikiTarget)tabFlag('gdk-wiki:'+recent.id,true);
  if(gift(recent)){
   shownGift=recent.id;
   tabFlag('gdk-thanks:'+recent.id,true);
  }
  dismiss();
  toast=noticeItem(recent).firstElementChild;
  toast.classList.add('friend-toast');
  toast.setAttribute('aria-live','polite');
  toast.onclick=()=>{markRead({id:recent.id});if(toast.dataset.friends)openFriends(toast.dataset.friends);if(recent.wikiTarget)openWiki(recent.wikiTarget);dismiss()};
  document.body.append(toast);
  timer=setTimeout(dismiss,5500);
 }
 function membershipAction(){
  const params=new URLSearchParams({return_to:'/'+(location.hash||'#gacha')});
  check.action='/api/auth/discord/membership?'+params;
 }
 function paintMembership(){
  check.hidden=!discordAccount||verified;
  invite.hidden=verified;
  document.body.classList.toggle('discord-member',verified);
  const flag='gdk-discord-joined:'+username;
  if(!verified||tabFlag(flag)){
   clearTimeout(confirmTimer);confirmTimer=undefined;
   joined.classList.remove('is-fading');joined.hidden=true;
   return;
  }
  if(!joined.hidden)return;
  joined.hidden=false;
  joined.innerHTML=ico('check')+'<b>Joined</b>';
  const finish=()=>{
   tabFlag(flag,true);
   joined.hidden=true;
   joined.classList.remove('is-fading');
  };
  confirmTimer=setTimeout(()=>{
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
   else{
    joined.classList.add('is-fading');
    confirmTimer=setTimeout(finish,450);
   }
  },10_000);
 }
 function paint(){
  badge.hidden=!state.unread;
  if(badge.dataset.count!==String(state.unread)){
   badge.dataset.count=String(state.unread);
   badge.replaceChildren();
   if(state.unread){
    const count=document.createElement('b');
    count.textContent=state.unread>99?'99+':String(state.unread);
    badge.append(count);
   }
  }
  bell.setAttribute('aria-label',state.unread?'Notifications, '+state.unread+' unread':'Notifications');
  readAll.hidden=!state.unread;
  readAll.disabled=changing;
  const key=JSON.stringify(state.list);
  if(key===previous)return;
  const focused=document.activeElement?.closest('[data-notice-id]')?.dataset.noticeId;
  previous=key;
  list.replaceChildren(...state.list.filter(notice=>Object.hasOwn(kindContent,notice.kind)).map(noticeItem));
  if(focused)list.querySelector('[data-notice-id="'+focused+'"]')?.focus({preventScroll:true});
 }
 function showStatus(error){
  status.textContent=error||result==='verified'&&(claimed?'Discord membership verified. Your 15 keys are in your wallet.':'Discord membership verified. You need space in your wallet for 15 keys.')||
   messages[result]||(!seenData?'Loading notifications…':state.list.length?'':'No notifications yet.');
 }
 async function refresh(choice){
  if(!account||document.hidden)return;
  if((loading||changing)&&!choice){queued=true;return}
  const version=++serial;
  loading=true;
  try{
   const packet=presence.packet(choice);
   const next=await load(packet);
   if(version!==serial||!account)return;
   if(packet)presence.apply(next.presence,packet.watch);
   if(seenData&&clanInbox(state)!==clanInbox(next))
    document.getElementById('gameCommunity')?.dispatchEvent(new Event('gdk-clan-inbox'));
   announce(next);
   state=next;seenData=true;paint();showStatus();
  }catch{
   if(version===serial&&account&&!seenData)showStatus('Notifications could not load. Open the bell again to retry.');
  }finally{
   if(version===serial)loading=false;
   if(!loading&&!changing&&queued){queued=false;refresh()}
  }
 }
 async function markRead(payload){
  if(!account||changing)return;
  changing=true;
  loading=false;
  const version=++serial;
  paint();
  try{
   const next=await mark(payload);
   if(version!==serial||!account)return;
   state=next;seenData=true;showStatus();
  }catch{
   if(version===serial&&account)showStatus('Notifications could not be marked read. Try again.');
  }finally{
   changing=false;
   paint();
   if(queued){queued=false;refresh()}
  }
 }
 function position(){
  const bounds=bell.getBoundingClientRect(),viewport=document.documentElement;
  const top=Math.max(10,bounds.bottom+8);
  panel.style.setProperty('--notice-top',top+'px');
  panel.style.setProperty('--notice-right',Math.max(10,viewport.clientWidth-bounds.right)+'px');
  panel.style.setProperty('--notice-height',Math.max(120,viewport.clientHeight-top-10)+'px');
 }
 const tryWelcome=()=>{
  if(account&&state.list.some(n=>n.wikiTarget&&!n.read&&!tabFlag('gdk-wiki:'+n.id)))announce(state);
 };
 new MutationObserver(tryWelcome).observe(document.body,{attributes:true,attributeFilter:['data-boot']});
 document.addEventListener('close',()=>setTimeout(tryWelcome,250),true);
 panel.addEventListener('beforetoggle',event=>{if(event.newState==='open'){dismiss();position();showStatus();refresh();}});
 panel.addEventListener('toggle',()=>{bell.setAttribute('aria-expanded',String(panel.matches(':popover-open')));});
 list.addEventListener('click',event=>{
  const link=event.target.closest('[data-notice-id]');
  if(!link)return;
  result=null;
  if(link.dataset.unread==='true')markRead({id:Number(link.dataset.noticeId)});
  if(link.matches('a')||link.dataset.community)hide();
  if(link.dataset.wiki){hide();openWiki(link.dataset.wiki)}
  if(link.dataset.friends){hide();openFriends(link.dataset.friends)}
 });
 readAll.addEventListener('click',()=>{result=null;markRead({through:state.list[0]?.id});});
 check.addEventListener('submit',membershipAction);
 document.addEventListener('visibilitychange',()=>document.hidden?dismiss():refresh());
 window.addEventListener('focus',()=>refresh());
 window.addEventListener('resize',()=>{if(panel.matches(':popover-open'))position();});
 return {refresh,setAccount({signedIn,discord,username:handle,membershipVerified,keyBonusClaimed}){
  const nextDiscord=Boolean(signedIn&&discord);
  if(discordAccount!==nextDiscord||(handle&&handle!==username)){
   verified=claimed=false;
   username=handle||'';
  }
  discordAccount=nextDiscord;
  presence.setActive(nextDiscord);
  if(typeof membershipVerified==='boolean')verified=membershipVerified;
  if(typeof keyBonusClaimed==='boolean')claimed=keyBonusClaimed;
  paintMembership();
  if(account===signedIn)return;
  account=signedIn;
  bell.hidden=!account;
  if(!account){
   serial++;loading=queued=false;clearInterval(pollId);dismiss();hide();state=empty();seenData=false;paint();
   return;
  }
  refresh();
  pollId=setInterval(refresh,15_000);
  if(result&&result!=='not-member')queueMicrotask(()=>{if(account&&!panel.matches(':popover-open'))panel.showPopover();});
 }};
}
