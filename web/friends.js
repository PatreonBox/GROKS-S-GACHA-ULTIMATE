import {emojiInput} from './emojis.js';
import {playerProgress} from './player-progression.js';
import {features} from './level-access.js';
import {gdText} from './gd-text.js';
import {art,button,chatStatus,chatView,discordResults,duelList,escape,findView,friendCard,inventoryView,note,playerList,requestsView,settingsView,tabBar} from './friends-views.js';

const fresh=()=>({friends:[],chats:[],incoming:[],outgoing:[],unread:0,settings:null});
const emptyChallenges=()=>({incoming:[],outgoing:[],matchId:null});
const date=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
const display=(node,html)=>{if(node&&node._socialHtml!==html){node.innerHTML=html;node._socialHtml=html;}};
const relationActions=new Set(['request','accept','decline','cancel','remove']);

export function setupFriends({read,write,challenge,inviteClan}){
 const dialog=document.getElementById('friendsDialog'),launcher=document.getElementById('openFriends');
 const tabs=dialog.querySelector('.friends-tabs'),content=dialog.querySelector('.friends-content'),status=dialog.querySelector('.friends-status');
 let signed=false,level=1,known=false,overview=fresh(),duels=emptyChallenges(),players=new Map();
 let view='friends',tab='friends',person=null,epoch=0,revision=0,timer,refreshing=false,writing=false;
 let search='',results=null,suggestions=null,inventoryTerm='',inventoryPage=0,queryVersion=0;
 let thread=new Map(),earlier=false,loadingMail=false,messageKey=null,draftText='',roomFrom='',removePrompt;
 const returnURL=new URL(location.href),discordResult=returnURL.searchParams.get('discord_friends');
 let waitingForDiscord=location.hash==='#friends'||Boolean(discordResult);
 if(discordResult){returnURL.searchParams.delete('discord_friends');history.replaceState(history.state,'',returnURL);}
 function say(text='',error=false){status.textContent=text;status.dataset.error=String(error);}
 function remember(list){for(const item of list)players.set(item.id,item);}
 function applyOverview(data){
  for(const list of [overview.friends,overview.incoming,overview.outgoing,overview.chats])for(const p of list)players.set(p.id,{...p,relation:'none',unread:0});
  overview={chats:[],...data};known=true;
  for(const list of [data.friends,data.incoming,data.outgoing,overview.chats])remember(list);
  if(person)person=players.get(person.id)||person;
 }
 function paintCounts(){
  const pending=overview.incoming.length+duels.incoming.length+(duels.matchId?1:0),n=overview.unread+pending;
  const badge=launcher.querySelector('b');
  badge.hidden=!n;badge.textContent=n>99?'99+':String(n);
  launcher.setAttribute('aria-label',n?'Friends, '+n+' updates':'Friends');
  if(dialog.open)display(tabs,tabBar(tab,overview.unread,pending));
 }
 function jumpArena(){
  dialog.close();
  location.hash='battle/pvp';
  document.dispatchEvent(new Event('gdlb-friendly-ready'));
 }
 function paint(){
  if(!dialog.open)return;
  paintCounts();
  if(!known){display(content,note('Loading friends…')+button('retry','Refresh','retry'));return;}
  if(view==='duel')display(content,duelList(overview.friends,level,duels));
  else if(view==='friends'){
   const invites=duels.matchId?button('arena','Join card battle','arena'):duels.incoming.length?button('requests','Card battle invites','arena'):'';
   const inbox=overview.chats.length?'<section class="social-section"><h3>'+gdText('Messages')+'</h3>'+
    playerList(overview.chats.map(p=>({...p,conversation:true})),overview.settings.messages)+'</section><h3>'+gdText('Friends')+'</h3>':'';
   display(content,invites+inbox+(overview.friends.length?playerList(overview.friends,overview.settings.messages):'<div class="social-empty">'+art('friends')+note('Your friends will appear here.')+button('add','Find a friend','requests')+'</div>'));
  }else if(view==='requests')display(content,requestsView(overview,duels));
  else if(view==='settings')display(content,settingsView(overview.settings));
  else if(view==='player')display(content,friendCard(person,level,duels,overview.settings.messages,overview.clan));
  else if(view==='add'){
   if(!content.querySelector('[data-social-search]'))display(content,findView(search));
   paintFind();
  }
 }
 function annotate(list){return list.map(p=>players.get(p.id)||p);}
 function paintFind(){
  if(view!=='add')return;
  if(results)display(content.querySelector('[data-social-results]'),results.length?playerList(annotate(results)):note('No matching players.'));
  if(suggestions)display(content.querySelector('[data-social-suggestions] > div'),discordResults({...suggestions,players:annotate(suggestions.players).filter(p=>p.relation==='none')}));
 }
 function navigate(next,p=null){
  const from=view;
  if(removePrompt?.open)removePrompt.close('cancel');
  epoch++;queryVersion++;loadingMail=false;
  if(next==='duel')tab='friends';
  view=next;person=p;content.replaceChildren();delete content._socialHtml;content.scrollTop=0;say();
  if(['friends','settings','requests','add'].includes(view))tab=view;
  if(!['player','chat','inventory'].includes(from)&&['player','chat','inventory'].includes(view))roomFrom=tab;
  schedule();
  paint();
  if(view==='add')loadSuggestions();
  if(view==='chat'){
   thread=new Map();earlier=false;messageKey=null;draftText='';
   display(content,chatView(person));emojiInput(content.querySelector("#socialMessage"));paintMessages(false);loadMessages();
  }
  if(view==='inventory'){
   if(from!=='inventory'){inventoryPage=0;inventoryTerm='';}
   display(content,inventoryView(person,inventoryTerm));loadInventory();
  }
 }
 async function loadSuggestions(){
  const active=epoch;
  try{const next=await read({view:'suggestions'});if(active!==epoch)return;suggestions=next;remember(next.players);paintFind();}
  catch(error){if(active===epoch)display(content.querySelector('[data-social-suggestions] > div'),note(error.message)+button('suggestions','Retry','retry'));}
 }
 async function find(form){
  search=form.querySelector('input').value.trim();if(!search)return;
  const id=++queryVersion,slot=content.querySelector('[data-social-results]');
  display(slot,note('Searching…'));
  try{const next=await read({view:'search',q:search});if(id!==queryVersion)return;results=next.players;remember(results);paintFind();}
  catch(error){if(id===queryVersion)display(slot,note(error.message));}
 }
 async function refresh(){
  if(!signed||document.hidden||refreshing||writing)return;
  refreshing=true;
  const version=revision,hadMatch=duels.matchId,waiting=duels.outgoing;
  try{
   const [roster,matches]=await Promise.allSettled([read({}),level>=features.pvp.level?challenge():Promise.resolve(emptyChallenges())]);
   if(!signed||version!==revision)return;
   if(matches.status==='fulfilled')duels=matches.value;
   if(roster.status==='rejected')throw roster.reason;
   const wasFriend=person?.relation==='friend';
   applyOverview(roster.value);
   if(dialog.open&&view==='chat'&&chatStatus(person,overview.settings.messages)){
    navigate('friends');say('Messages are off or limited to friends.');
   }else if(dialog.open&&wasFriend&&tab==='friends'&&['player','inventory'].includes(view)&&person?.relation!=='friend'){
    navigate('friends');say('This player is no longer on your friends list.');
   }else if(dialog.open&&view==='inventory'&&person?.visibility?.inventory===false){
    navigate('player',person);say('This inventory is private.');
   }else paint();
   paintCounts();
   if(dialog.open&&view==='chat')await loadMessages();
   if(!hadMatch&&duels.matchId&&waiting.some(invite=>invite.id===duels.matchId))jumpArena();
   else if(dialog.open&&view==='requests'&&!hadMatch&&duels.matchId)say('Your card battle is ready.');
  }catch(error){if(version===revision&&dialog.open)say(error.message,true);}
  finally{refreshing=false;}
 }
 function schedule(){
  clearTimeout(timer);
  if(!signed)return;
  timer=setTimeout(async()=>{await refresh();schedule();},duels.outgoing.length?3000:dialog.open?(view==='chat'?3500:9000):35000);
 }
 function open(target='friends'){
  if(!signed)return false;
  if(!dialog.open)dialog.showModal();
  navigate(target);refresh();schedule();return true;
 }
 function paintMessages(keep=true){
  const log=content.querySelector('.social-thread'),list=log?.querySelector('ol');
  if(!list)return;
  const nearEnd=log.scrollHeight-log.scrollTop-log.clientHeight<60;
  const restoreTop=log.scrollTop;
  const html=[...thread.values()].sort((a,b)=>a.id-b.id).map(m=>{
   const when=new Date(m.createdAt),fromFriend=m.sender===person.id;
   return '<li class="'+(fromFriend?'received':'sent')+'"><span class="gd-text-label">'+escape(fromFriend?person.name:'You')+'</span><p>'+escape(m.text)+'</p><time datetime="'+when.toISOString()+'">'+escape(date.format(when))+'</time></li>';
  }).join('');
  display(log.querySelector('[data-social-earlier]'),earlier?button('earlier','Earlier messages','up'):'');
  display(list,html);
  if(!html)display(log.querySelector('[data-social-earlier]'),note(loadingMail?'Loading messages…':'Start a conversation.'));
  if(!keep||nearEnd)log.scrollTop=log.scrollHeight;
  else log.scrollTop=restoreTop;
 }
 async function loadMessages(older=false){
  if(loadingMail||view!=='chat'||!dialog.open)return;
  const active=epoch,log=content.querySelector('.social-thread');
  loadingMail=true;
  const params={view:'messages',player:person.id};
  if(older&&thread.size)params.before=Math.min(...thread.keys());
  try{
   const data=await read(params);
   if(active!==epoch)return;
   const height=log.scrollHeight,top=log.scrollTop,isFirst=!thread.size;
   if(isFirst||older)earlier=data.hasMore;
   for(const m of data.messages)thread.set(m.id,m);
   loadingMail=false;paintMessages(!isFirst);
   if(older)log.scrollTop=top+log.scrollHeight-height;
   if(person.unread){
    overview.unread=Math.max(0,overview.unread-person.unread);person.unread=0;paintCounts();
   }
  }catch(error){
   if(active===epoch){
    if([403,404].includes(error.status)){thread.clear();navigate('friends');say(error.message,true);return;}
    if(log.querySelector('ol'))display(log.querySelector('[data-social-earlier]'),button('mail-retry','Retry','retry'));
    say(error.message,true);
   }
  }finally{if(active===epoch)loadingMail=false;}
 }
 async function sendMessage(form){
  const text=form.elements.message.value.trim();
  if(!text||writing||!person)return;
  const user=person.id,active=epoch;
  if(draftText!==text){messageKey=crypto.randomUUID();draftText=text;}
  form.querySelector('button[type=submit]').disabled=writing=true;
  try{
   const data=await write({action:'message',player:user,text,requestId:messageKey});
   if(active!==epoch)return;
   thread.set(data.message.id,data.message);messageKey=null;draftText='';
   if(form.elements.message.value.trim()===text)form.reset();
   paintMessages(false);say();form.elements.message.focus({preventScroll:true});
  }catch(error){if(active===epoch)say(error.message,true);}
  finally{writing=false;form.querySelector('button[type=submit]').disabled=false;}
 }
 async function loadInventory(){
  const version=++queryVersion,slot=content.querySelector('[data-inventory-cards]');
  display(slot,note('Loading cards…'));
  try{
   const [data,{socialInventory}]=await Promise.all([read({view:'inventory',player:person.id,page:inventoryPage,q:inventoryTerm}),import('./friends-inventory.js')]);
   if(version===queryVersion)display(slot,socialInventory(data));
  }catch(error){if(version===queryVersion)display(slot,note(error.message)+button('inventory-retry','Retry','retry'));}
 }
 async function mutate(action,el){
  if(writing)return;
  const p=el.dataset.player||person?.id,active=epoch;
  writing=true;el.disabled=true;revision++;say();
  try{
   if(relationActions.has(action)){
    const result=await write({action,player:p});
    const old=players.get(p);
    if(old)players.set(p,{...old,relation:'none',unread:0});
    applyOverview(result);
    if(active!==epoch)return;
    if(action==='remove'){navigate('friends');say('Friend removed.');}
    else{paint();say(({request:'Friend request sent.',accept:'Friend added.',decline:'Request declined.',cancel:'Request canceled.'})[action]);}
   }else{
    duels=await challenge(action==='invite'?{action,player:p}:{action:action.slice(5),id:el.dataset.invite});
    if(active!==epoch)return;
    schedule();
    if(action==='duel-accept'&&duels.matchId){jumpArena();return;}
    paint();say(action==='invite'?'Friendly card battle invitation sent.':action==='duel-cancel'?'Invitation canceled.':'Invitation declined.');
   }
   paintCounts();
  }catch(error){if(active===epoch)say(error.message,true);}
  finally{el.disabled=false;writing=false;}
 }
 function confirmRemoval(friend,trigger){
  if(!friend||friend.relation!=='friend'||writing||removePrompt?.open)return;
  const active=epoch,prompt=document.createElement('dialog');
  removePrompt=prompt;
  prompt.className='unsaved-changes friend-remove-confirm';
  prompt.setAttribute('aria-labelledby','friendRemoveTitle');
  prompt.setAttribute('aria-describedby','friendRemoveDetail');
  prompt.innerHTML='<form method="dialog"><h2 id="friendRemoveTitle">'+gdText('Remove friend?')+
   '</h2><p id="friendRemoveDetail"></p><footer><button class="outline" value="cancel" autofocus>'+gdText('Cancel')+
   '</button><button class="outline" value="remove">'+art('remove')+gdText('Remove friend')+'</button></footer></form>';
  prompt.querySelector('p').textContent='Remove '+friend.name+' from your friends list?';
  document.body.append(prompt);
  prompt.addEventListener('close',()=>{
   prompt.remove();removePrompt=null;
   if(!dialog.open||active!==epoch)return;
   if(prompt.returnValue==='remove'&&players.get(friend.id)?.relation==='friend')mutate('remove',trigger);
   else if(trigger.isConnected)trigger.focus({preventScroll:true});
  },{once:true});
  prompt.showModal();
 }
 async function saveSetting(input){
  if(writing){paint();return;}
  const key=input.dataset.socialSetting,active=epoch,value=key==='requests'?input.checked:input.value;
  const fields=[...content.querySelectorAll('[data-social-setting]')];
  for(const field of fields)field.disabled=true;
  writing=true;revision++;
  try{applyOverview(await write({action:'settings',settings:{[key]:value}}));if(active===epoch){paint();say('Settings saved.');}}
  catch(error){if(active===epoch){delete content._socialHtml;paint();say(error.message,true);}}
  finally{writing=false;for(const field of fields)field.disabled=false;}
 }
 async function sendClanInvite(trigger){
  if(trigger.disabled)return;
  trigger.disabled=true;
  const label=trigger.innerHTML;
  try{
   await inviteClan(trigger.dataset.inviteClan,trigger.dataset.player);
   trigger.textContent='Invite sent';
  }catch(e){
   trigger.textContent=e.message;
   setTimeout(()=>{trigger.innerHTML=label;trigger.disabled=false},3000);
  }
 }
 document.addEventListener('gdk-contact',event=>{
  if(!signed||writing)return;
  const {person:p,action,trigger}=event.detail;
  if(action==='clan-invite')return sendClanInvite(trigger);
  trigger.closest('dialog').close();
  if(!dialog.open)dialog.showModal();
  remember([p]);roomFrom=tab='friends';
  navigate(action==='inventory'||action==='chat'?action:'player',p);
  if(relationActions.has(action))mutate(action,trigger);
  else refresh();
 });
 launcher.addEventListener('click',()=>open());
 document.querySelector('[data-open-social-settings]').addEventListener('click',()=>open('settings'));
 dialog.querySelector('[data-social-close]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(removePrompt?.open)removePrompt.close('cancel');epoch++;queryVersion++;person=null;thread.clear();results=null;search='';suggestions=null;say();content.replaceChildren();delete content._socialHtml;schedule();});
 dialog.addEventListener('error',event=>{if(event.target.matches?.('.social-avatar img'))event.target.hidden=true;},true);
 dialog.addEventListener('change',event=>{if(event.target.dataset.socialSetting)saveSetting(event.target);});
 dialog.addEventListener('submit',event=>{
  const form=event.target;
  if(form.matches('[data-social-search]')){event.preventDefault();find(form);}
  else if(form.matches('[data-social-compose]')){event.preventDefault();sendMessage(form);}
  else if(form.matches('[data-inventory-search]')){event.preventDefault();inventoryTerm=form.querySelector('input').value.trim();inventoryPage=0;loadInventory();}
 });
 dialog.addEventListener('keydown',event=>{
  if(event.target.id==='socialMessage'&&event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
   event.preventDefault();event.target.form.requestSubmit();
  }
 });
 dialog.addEventListener('click',event=>{
  const tabBtn=event.target.closest('[data-social-tab]');if(tabBtn){navigate(tabBtn.dataset.socialTab);refresh();return;}
  const el=event.target.closest('[data-social-action]');if(!el||el.disabled)return;
  const action=el.dataset.socialAction,p=players.get(el.dataset.player)||person;
  if(action==='clan-invite')return sendClanInvite(el);
  if(action==='remove'){confirmRemoval(p,el);return;}
  if(relationActions.has(action)||action==='invite'||action.startsWith('duel-')){mutate(action,el);return;}
  if(['player','chat','inventory'].includes(action)&&p){navigate(action,p);return;}
  if(action==='back'){if(['inventory','chat'].includes(view)&&person)navigate('player',person);else navigate(roomFrom||tab);return;}
  if(action==='requests'||action==='add'){navigate(action);return;}
  if(action==='suggestions'){loadSuggestions();return;}
  if(action==='retry'){refresh();return;}
  if(action==='earlier'||action==='mail-retry'){loadMessages(action==='earlier');return;}
  if(action==='inventory-retry'){loadInventory();return;}
  if(action==='inventory-page'){inventoryPage+=Number(el.dataset.by);loadInventory();content.scrollTop=0;return;}
  if(action==='arena'){jumpArena();return;}
  if(action==='trade'&&p){dialog.close();location.hash='trading/player/'+encodeURIComponent(p.id);}
 });
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();schedule();}});
 return {open,refresh,setAccount(active,wallet){
  if(wallet)level=playerProgress(wallet.playerXp).level;
  if(signed===active)return;
  signed=active;revision++;
  if(!active){
   clearTimeout(timer);if(dialog.open)dialog.close();
   overview=fresh();duels=emptyChallenges();known=false;players.clear();paintCounts();return;
  }
  if(waitingForDiscord){
   waitingForDiscord=false;
   open('add');
   if(discordResult)say(({ready:'Discord friends refreshed.',cancelled:'Discord connection canceled.',mismatch:'Connect the same Discord account you use to play.',failed:'Discord friends could not be refreshed.'})[discordResult]||'',discordResult!=='ready');
  }else{refresh();schedule();}
 }};
}
