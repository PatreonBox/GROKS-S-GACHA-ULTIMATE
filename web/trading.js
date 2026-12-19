import {presenceIcon} from './presence.js';
import {copyLabel,conditionNames} from './card-copies.js';
import {guardEditorClose} from './unsaved-changes.js';
import {gdText} from './gd-text.js';
import {loadingMarkup} from './loading.js';
import {cardCategories} from './pack-engine.js';
import {finishLabels} from './card-finishes.js';
import {gameCommand,tradeCommand,tradeRead} from './game-client.js';
import {ico} from './icons.js';
import {features} from './level-access.js';
import {lockedPage} from './level-lock.js';
import {art as socialArt} from './friends-views.js';
import {marketDays,marketMinPairs,tradeBalance,tradeBundleTotal,tradeDiscoveries,tradeCardLimit,tradeCounterMessageLimit,tradeKey,tradeLevelNotice,tradeMaxGap,tradePreferences,tradeSearchTerm} from './trade-rules.js';
import {escapeTrade as esc,liveTradeBadge,tradeCardHTML,tradeNumber,tradePoints,tradeStockBadge} from './trade-card-view.js';

const tabs=[
 ['find','Find player','tradeFind'],['incoming','Incoming','tradeIncoming'],['outgoing','Outgoing','tradeOutgoing'],
 ['history','History','clock'],['market','Market','market']
];
const statuses={pending:'Pending',completed:'Accepted',declined:'Rejected',late:'Late',cancelled:'Cancelled',expired:'Expired'};
const directions=['give','get'];
const date=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
const total=cards=>cards.reduce((sum,card)=>sum+card.count,0);
const exactPoints=units=>(units/1000).toLocaleString(undefined,{maximumFractionDigits:3})+' points';
const ownsLevel=card=>card.recipientOwnsCard??card.recipientKnown;
const visibleDiscoveries=cards=>tradeDiscoveries(cards,ownsLevel).map((card,index)=>
 typeof ownsLevel(card)==='boolean'?card:cards[index]);
const balanceLabel='The smaller offer must be worth at least '+(100-tradeMaxGap)+'% of the larger one.';
const balancePercent=gap=>tradeNumber(Math.ceil(gap*10)/10)+'%';
const time=ms=>'<time datetime="'+new Date(ms).toISOString()+'">'+esc(date.format(ms))+'</time>';
const textStatus=message=>'<p class="trade-empty">'+esc(message)+'</p>';
const avatar=person=>'<span class="trade-player-initial" aria-hidden="true">'+(person.avatar?'<img src="'+esc(person.avatar)+'" alt="" referrerpolicy="no-referrer">':'')+
 esc(Array.from(person.name)[0]?.toUpperCase()||'?')+presenceIcon(person.id)+'</span>';
const accountName=person=>person.username?'@'+person.username:'';
const playerHandle=person=>person.username?'<small>@'+esc(person.username)+'</small>':'';
const playerIdentity=person=>avatar(person)+'<span class="trade-player-name"><strong>'+esc(person.name)+'</strong>'+playerHandle(person)+'</span>';
const disabledTrading=()=>'<p class="trade-empty">Trading is disabled for your account. <button type="button" class="outline" data-trade-settings>'+ico('settingsCog')+' '+gdText('Trade settings')+'</button></p>';
const friendTradeStatus=player=>player.level<features.trading.level?'Trade unlocks at Level '+features.trading.level:
 !player.tradeEnabled?'Trading off':!player.canBrowse?'Inventory private':'';
const threshold=tier=>tier?cardCategories[tier]+(tier===cardCategories.length-1?' only':'+'):'Any difficulty';
const finishOptions=(empty=false)=>(empty?'<option value="">All finishes</option>':'')+
 Object.entries(finishLabels).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('');
const difficultyOptions=(mode,hasSecrets)=>'<option value="'+(mode==='setting'?'0':'')+'">Any difficulty</option>'+
 cardCategories.map((name,i)=>mode==='setting'&&!i||i===cardCategories.length-1&&!hasSecrets?'':'<option value="'+i+'">'+(mode==='setting'?threshold(i):name)+'</option>').join('');
const pagination=(page,more,pages)=>page||more||pages?`<nav class="trade-pagination" aria-label="Card pages">
 <button type="button" class="outline" data-trade-page="-1" ${page?'':'disabled'}>${ico('left')} Back</button>
 <span aria-live="polite">Page ${page+1}${pages?' / '+pages:''}</span>
 <button type="button" class="primary" data-trade-page="1" ${more?'':'disabled'}>Next ${ico('right')}</button></nav>`:'';
const pointComparison=(give=0,get=0)=>'<div class="trade-point-comparison" role="group" aria-label="Trade points">'+
 '<div>'+ico('tradeOutgoing')+'<span>'+gdText('Your side')+'</span><strong data-side-value="give" title="'+exactPoints(give)+'">'+tradePoints(give)+'</strong></div>'+
 '<span class="trade-point-versus">'+gdText('VS','gold')+'</span>'+
 '<div>'+ico('tradeIncoming')+'<span>'+gdText('Their side')+'</span><strong data-side-value="get" title="'+exactPoints(get)+'">'+tradePoints(get)+'</strong></div></div>';

export function createTrading(root,{coverSource,syncWallet}){
 let active;
 return {show(locked,tradeId,partnerId){
  active?.dispose();
  if(locked){
   active=null;
   root.innerHTML=lockedPage(features.trading,'#gacha');
   return;
  }
  root.innerHTML='<dialog class="trade-room" aria-labelledby="tradeTitle"><div class="trade-title"><div><h1 id="tradeTitle">'+gdText('Trading')+'</h1><p>'+tradeLevelNotice+'</p></div><div class="trade-window-tools">'+
   '<button class="outline trade-settings-button" type="button" data-trade-settings aria-label="Trade settings" title="Trade settings">'+ico('settingsCog')+' '+gdText('Trade settings')+'</button><button class="iconbtn" type="button" data-leave-trading aria-label="Close trading">'+ico('x')+'</button></div></div>'+
   '<nav class="trade-tabs" aria-label="Trading sections">'+tabs.map(([key,title,icon])=>'<button type="button" data-trade-tab="'+key+'" aria-pressed="false">'+
    ico(icon)+'<span class="trade-tab-long">'+gdText(title)+'</span><span class="trade-tab-short">'+gdText(({find:'Find',incoming:'Inbox',outgoing:'Sent'})[key]||title)+'</span>'+(key==='incoming'||key==='outgoing'?'<span class="notice-count" data-trade-count="'+key+'" hidden></span>':'')+'</button>').join('')+'</nav>'+
    '<div class="trade-content" data-trade-content></div><dialog class="player-dialog trade-dialog" aria-labelledby="tradeDialogTitle">'+
    '<div class="player-dialog-head"><h2 id="tradeDialogTitle"></h2><button class="iconbtn" data-close-trade type="button" aria-label="Close">'+ico('x')+'</button></div><div class="player-dialog-body" data-trade-dialog></div></dialog></dialog>';
  const room=root.querySelector('.trade-room');
  room.showModal();
  active=createRoom(room,coverSource,syncWallet,tradeId,partnerId);
 },leave(){active?.dispose();active=null;},refresh(){active?.refresh();}};
}

function createRoom(room,cover,syncWallet,tradeId,partnerId){
 const content=room.querySelector('[data-trade-content]'),dialog=room.querySelector('dialog');
 const title=dialog.querySelector('h2'),body=dialog.querySelector('[data-trade-dialog]');
 const counts=Object.fromEntries(['incoming','outgoing'].map(key=>[key,room.querySelector('[data-trade-count="'+key+'"]')]));
 let section='find',isOpen=true,readVersion=0,modalVersion=0,refreshing=false;
 let settings=tradePreferences(),settingsVersion=0,recentCounts='',busy=false,viewPage=0,dialogState,nextExpiry=Infinity;
 let query='',found=null,searchVersion=0,marketTerm='',marketTier='',marketFinish='standard',marketSort='demand';
 let partner,draft,available=[],hasSecrets=false;
 let filterTimer=0,overlapPrompt;
 const current=request=>isOpen&&request===readVersion;
 const modalCurrent=request=>isOpen&&dialog.open&&request===modalVersion;
 const drawCards=(cards,controls=()=>'',moves=true,marketView=false,recipient='')=>'<div class="trade-card-grid">'+cards.map(card=>tradeCardHTML(card,cover,controls(card),moves,marketView,recipient)).join('')+'</div>';
 const nav=()=>{
  for(const button of room.querySelectorAll('[data-trade-tab]'))button.setAttribute('aria-pressed',String(button.dataset.tradeTab===section));
 };
 function drawFind(){
  content.innerHTML='<div class="trade-find-view"><section class="trade-panel trade-find"><h2>'+gdText('Find player')+'</h2>'+
   '<div data-trade-player-error role="status"></div>'+
   (!settings.enabled?disabledTrading():'<form class="trade-search" data-find-player><label>Discord username or ID'+
    '<input type="search" name="query" value="'+esc(query)+'" placeholder="Username, display name, or Discord ID" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="80" required></label>'+
    '<button type="submit" class="primary">Find player</button></form><div data-trade-results aria-live="polite"></div>')+'</section>'+
   (settings.enabled?'<section class="trade-panel trade-friends"><div class="trade-friends-heading"><h3>'+socialArt('friends')+gdText('Friends')+'</h3>'+
   '<button type="button" class="outline" data-trade-friends-reload aria-label="Refresh friends">'+ico('retry')+'</button></div>'+
   '<div data-trade-friends aria-live="polite"></div></section>':'')+'</div>';
  if(settings.enabled){drawPlayers();loadFriends();}
 }
 function drawPlayers(){
  const list=content.querySelector('[data-trade-results]');
  if(!list||found===null)return;
  list.innerHTML=found.length?'<ul class="trade-list">'+found.map(player=>'<li><button class="trade-list-row" type="button" data-trade-player="'+player.id+'">'+
   playerIdentity(player)+'<span class="trade-list-meta">Level '+player.level+'</span>'+ico('right')+'</button></li>').join('')+'</ul>':textStatus('No available players found.');
 }
 async function loadFriends(){
  const list=content.querySelector('[data-trade-friends]'),reload=content.querySelector('[data-trade-friends-reload]');
  if(!list||reload.disabled)return;
  const visible=()=>isOpen&&list.isConnected;
  reload.disabled=true;list.innerHTML=loadingMarkup('Loading friends');
  try{
   const {enabled,players}=await tradeRead('friends');
   if(!visible())return;
   list.innerHTML=!enabled?disabledTrading():players.length?'<ul class="trade-list">'+players.map(player=>{
    const status=friendTradeStatus(player);
    return '<li class="trade-list-row">'+playerIdentity(player)+'<span class="trade-list-meta">Level '+player.level+
     (status?'<small>'+esc(status)+'</small>':'')+'</span><button class="outline" type="button" data-trade-player="'+esc(player.id)+
     '" aria-label="Trade with '+esc(player.name)+'" '+(status?'disabled':'')+'>'+ico('trade')+gdText('Trade')+'</button></li>';
   }).join('')+'</ul>':'<p class="trade-empty">Friends you add will appear here.</p>';
  }catch(error){if(visible())list.innerHTML=textStatus(error.message);}
  finally{reload.disabled=false;}
 }
 async function findPlayers(form){
  const input=form.elements.query;
  query=tradeSearchTerm(input.value);
  if(!query)return;
  input.value=query;
  const request=++searchVersion,output=content.querySelector('[data-trade-results]');
  const visible=()=>isOpen&&output.isConnected&&request===searchVersion;
  content.querySelector('[data-trade-player-error]').replaceChildren();
  found=null;
  output.innerHTML=textStatus('Searching…');
  try{
   const {players}=await tradeRead('find',{q:query});
   if(visible()){found=players;drawPlayers();}
  }catch(error){if(visible())output.innerHTML=textStatus(error.message);}
 }
 async function choosePlayer(id){
  const request=++readVersion;
  const output=content.querySelector('[data-trade-player-error]');
  try{
   output?.replaceChildren();
   const match=await tradeRead('partner',{id});
   if(!current(request))return;
   partner=match;
   draft={give:new Map(),get:new Map()};
   drawComposer();
   content.querySelector('[data-add-from="give"]').focus();
  }catch(error){if(current(request)){
   partner=null;
   if(output)output.innerHTML=textStatus(error.message);
   else content.insertAdjacentHTML('afterbegin',textStatus(error.message));
  }}
 }
 function composeSide(side,label,button){
  return '<section class="trade-side trade-panel" data-trade-side="'+side+'"><div class="trade-side-heading"><div><h3>'+gdText(label)+'</h3><small>'+esc(threshold(partner.minimum[side]))+'</small></div>'+
   '<button type="button" class="outline" data-add-from="'+side+'" '+(side==='get'&&partner.canBrowse===false?'disabled':'')+'>'+gdText(button)+'</button></div><div data-draft-cards></div><div class="trade-side-total">'+
   '<span data-side-count></span></div></section>';
 }
 function drawComposer(){
  const {player}=partner,counter=Boolean(draft.counterOf);
  content.innerHTML='<section class="trade-composer"><div class="trade-composer-head"><div><button class="outline trade-back" type="button" data-trade-back>'+ico('left')+' '+gdText(counter?'Back to offer':'Find player')+'</button>'+
   '<div class="trade-partner">'+avatar(player)+'<div><h2>'+gdText((counter?'Counter offer to ':'Trade with ')+player.name)+'</h2><p>'+esc(accountName(player))+(player.username?' · ':'')+'Level '+player.level+'</p></div></div></div></div>'+
   pointComparison()+
   '<div class="trade-columns">'+composeSide('give','You offer','Add your cards')+composeSide('get','You receive','Browse their cards')+'</div>'+
   (counter?'<label class="trade-counter-note">'+gdText('Message')+' <small>Optional</small><textarea data-counter-message rows="3" maxlength="'+tradeCounterMessageLimit+'"></textarea></label>':'')+
   '<div class="trade-send"><div><p class="trade-balance" data-trade-balance aria-live="polite"></p><p>Bent cards keep their condition and level. Sell ripped cards in My Cards.</p><p class="trade-action-status" data-trade-status role="status"></p></div>'+
   '<button class="primary" type="button" data-propose>'+gdText(counter?'Send counter offer':'Send offer')+'</button></div></section>';
  paintDraft();
 }
 function paintDraft(){
  if(!draft||!content.querySelector('[data-propose]'))return;
  const [give,get]=directions.map(side=>tradeBundleTotal([...draft[side].values()]));
  for(const [i,side] of directions.entries()){
   const panel=content.querySelector('[data-trade-side="'+side+'"]'),cards=visibleDiscoveries([...draft[side].values()]),count=total(cards);
   panel.querySelector('[data-side-count]').textContent=count+' / '+tradeCardLimit+' cards';
   panel.querySelector('[data-add-from]').disabled=busy||side==='get'&&partner.canBrowse===false;
   const value=content.querySelector('[data-side-value="'+side+'"]'),units=i===0?give:get;
   value.textContent=tradePoints(units);value.title=exactPoints(units);
   panel.querySelector('[data-draft-cards]').innerHTML=cards.length?drawCards(cards,card=>{
    const key=tradeKey(card);
    return '<div class="trade-adjust"><button type="button" class="outline" data-card-amount="-1" data-side="'+side+'" data-card-key="'+key+'" aria-label="Remove one '+esc(card.title)+'" '+(busy?'disabled':'')+'>−</button><b>'+card.count+'</b>'+
     '<button type="button" class="outline" data-card-amount="1" data-side="'+side+'" data-card-key="'+key+'" aria-label="Add one '+esc(card.title)+'" '+(busy||card.count>=card.stock.length||count>=tradeCardLimit?'disabled':'')+'>+</button></div>';
   },false,false,side==='give'?'them':'you'):textStatus(side==='give'?'Choose the cards you’ll offer.':partner.canBrowse===false?'This player keeps their inventory private.':'Choose the cards you want in return.');
  }
  const hasBoth=draft.give.size>0&&draft.get.size>0,balance=tradeBalance(give,get);
  const label=content.querySelector('[data-trade-balance]');
  label.dataset.balanced=hasBoth?String(balance.allowed):'';
  label.textContent=!hasBoth?balanceLabel:balance.allowed?'Trade allowed · '+balancePercent(balance.gap)+' apart':
   'Add at least '+exactPoints(balance.shortfall)+' to '+(give<get?'your offer':'your request')+' to reach the '+tradeMaxGap+'% limit.';
  content.querySelector('[data-propose]').disabled=busy||!hasBoth||!balance.allowed;
  const note=content.querySelector('[data-counter-message]');
  if(note)note.disabled=busy;
 }
 function changeDraft(side,key,amount,source=draft[side].get(key),selectedCopy){
  if(!source)return;
  const prev=draft[side].get(key),chosen=[...(prev?.paperCopies||[])];
  const candidates=source.stock||source.paperCopies||[];
  if(amount>0){
   if(total([...draft[side].values()])>=tradeCardLimit)return;
   const add=selectedCopy||candidates.find(copy=>!chosen.some(item=>item.key===copy.key));
   if(!add||chosen.some(copy=>copy.key===add.key))return;
   chosen.push(add);
  }else if(selectedCopy){
   const index=chosen.findIndex(copy=>copy.key===selectedCopy.key);
   if(index<0)return;
   chosen.splice(index,1);
  }else if(prev?.count>1&&!chosen.length){
   draft[side].set(key,{...prev,count:prev.count-1});
   paintDraft();
   return;
  }else chosen.pop();
  if(chosen.length){
   const copyStats={...prev?.copyStats,...source.copyStats};
   const stock=[...new Map([...(prev?.stock||[]),...candidates].map(copy=>[copy.key,copy])).values()];
   const copyTradingParties={...prev?.copyTradingParties};
   for(const copy of candidates)copyTradingParties[copy.key]=source.copyTradingParties?.[copy.key]||0;
   const tradingParties=Math.max(...chosen.map(copy=>copyTradingParties[copy.key]||0));
   draft[side].set(key,{...source,...copyStats[chosen[0].key],stock,copyStats,copyTradingParties,tradingParties,paperCopies:chosen,count:chosen.length});
  }else draft[side].delete(key);
  paintDraft();
 }
 async function propose(){
  if(busy||!partner||!content.querySelector('[data-propose]:enabled'))return;
  busy=true;paintDraft();
  const status=content.querySelector('[data-trade-status]'),counterOf=draft.counterOf;
  const active=()=>isOpen&&status.isConnected;
  status.textContent=counterOf?'Sending counter offer…':'Sending offer…';
  const simple=side=>[...draft[side].values()].map(({id,finish,count,paperCopies})=>({
   id,finish,count,...(paperCopies?.length===count?{keys:paperCopies.map(copy=>copy.key)}:{})
  }));
  const bundle={offered:simple('give'),requested:simple('get')};
  try{
   const result=await sendWithOverlap(counterOf?'counter':'propose',counterOf?
    {...bundle,id:counterOf,message:content.querySelector('[data-counter-message]').value.trim()}:
    {...bundle,player:partner.player.id},active);
   if(!active())return;
   if(!result){status.textContent='';return;}
   activate('outgoing');
   openTrade(result.trade.id,result.trade);
   refresh();
  }catch(error){if(status.isConnected)status.textContent=error.message;}
  finally{busy=false;paintDraft();}
 }
 function confirmOverlap(parties){
  const prompt=document.createElement('dialog');
  prompt.className='trade-conflict-dialog';
  prompt.setAttribute('aria-labelledby','trade-conflict-title');
  prompt.setAttribute('aria-describedby','trade-conflict-info');
  prompt.innerHTML='<h2 id="trade-conflict-title">'+ico('trade')+gdText('Being traded')+'</h2>'+
   '<p id="trade-conflict-info">This card is currently being traded! There '+(parties===1?'is':'are')+' <strong>'+parties+
   (parties===1?' other party':' other parties')+'</strong> with open offers for the selected cards. Trades are first come, first served. Are you sure you wish to proceed?</p>'+
   '<div class="trade-dialog-foot"><button type="button" class="outline" autofocus>'+gdText('Go back')+'</button>'+
   '<button type="button" class="primary">'+gdText('Proceed')+'</button></div>';
  room.append(prompt);
  overlapPrompt=prompt;
  const [back,proceed]=prompt.querySelectorAll('button');
  back.onclick=()=>prompt.close('back');
  proceed.onclick=()=>prompt.close('proceed');
  return new Promise(resolve=>{
   prompt.addEventListener('close',()=>{
    prompt.remove();overlapPrompt=null;
    resolve(isOpen&&prompt.returnValue==='proceed');
   },{once:true});
   prompt.showModal();
  });
 }
 async function sendWithOverlap(action,args,active){
  let confirmed=0;
  while(active()){
   const result=await tradeCommand(action,{...args,overlapConfirmed:confirmed});
   if(!result.conflictParties)return result;
   if(!active()||!await confirmOverlap(result.conflictParties))return null;
   confirmed=result.conflictParties;
  }
  return null;
 }
 function openDialog(name){
  title.innerHTML=gdText(name);body.replaceChildren();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  return ++modalVersion;
 }
 function picker(side){
  const {player}=partner;
  const heading=side==='give'?'Your collection':player.name+'’s collection';
  const request=openDialog(heading);
  dialogState={type:'picker',side,page:0,term:'',finish:'',difficulty:''};
  body.innerHTML='<form class="trade-search trade-card-search" data-pick-filter><label>Find a card<input name="query" type="search" placeholder="Name or level ID" maxlength="80"></label>'+
   '<label>Difficulty<select name="tier">'+difficultyOptions('market',hasSecrets)+'</select></label><label>Finish<select name="finish">'+finishOptions(true)+'</select></label><button type="submit" class="primary">Search</button></form>'+
   '<p class="trade-filter-note">'+esc(threshold(partner.minimum[side]))+' · <span data-picked-count></span></p><div data-picker-results></div>'+
   '<div class="trade-dialog-foot"><button class="primary" type="button" data-close-trade>Done</button></div>';
  body.querySelector('input').focus();
  loadPicker(request);
 }
 function paintPicker(cards){
  const {side,page,more}=dialogState,selected=draft[side],count=total([...selected.values()]);
  body.querySelector('[data-picked-count]').textContent=count+' / '+tradeCardLimit+' selected';
  const lines=visibleDiscoveries([...selected.values()]),included=new Map(lines.map(card=>[tradeKey(card),card]));
  const selectedIds=new Set(lines.map(card=>card.id));
  const preview=cards.map(card=>{
   const line=included.get(tradeKey(card));
   if(line)return {...line,owned:card.owned};
   return {...card,...(typeof ownsLevel(card)==='boolean'?{newCopies:Number(!ownsLevel(card)&&!selectedIds.has(card.id))}:{})};
  });
  body.querySelector('[data-picker-results]').innerHTML=(cards.length?drawCards(preview,card=>{
   const key=tradeKey(card),chosen=selected.get(key)?.count||0;
   const other=side==='give'?'get':'give',overlap=draft[other].has(key);
   const disabled=Boolean(card.locked||overlap||chosen>=card.owned||count>=tradeCardLimit);
   return '<button type="button" class="outline trade-card-add" data-pick-card="'+key+'" aria-label="Add '+esc(card.title)+' '+finishLabels[card.finish]+'" '+(disabled?'disabled':'')+'>'+
    (overlap?'On the other side':chosen?chosen+' selected'+(disabled?'':' · Add one'):'Add card')+'</button>'+
    (card.owned>1&&!card.locked&&!overlap?'<button type="button" class="outline trade-card-add" data-choose-copies="'+key+'">Choose copies</button>':'');
  },true,false,side==='give'?'them':'you'):textStatus('No matching cards in this collection.'))+pagination(page,more);
 }
 async function showCopies(card,page=0){
  const state=dialogState,side=state.side,key=tradeKey(card),request=++modalVersion;
  state.printCard=card;state.printPage=page;state.prints=[];
  const output=body.querySelector('[data-picker-results]');
  output.innerHTML=loadingMarkup('Loading copies…');
  try{
   const {cards}=await tradeRead('collection',{id:partner.player.id,side,q:card.id,finish:card.finish,copyPage:page,
    ...(draft.counterOf?{counterOf:draft.counterOf}:{})});
   if(!modalCurrent(request))return;
   const current=cards.find(item=>tradeKey(item)===key);
   state.printCard=current||card;
   state.prints=current?.paperCopies||[];
   renderCopies();
  }catch(error){if(modalCurrent(request))output.innerHTML=textStatus(error.message)+'<button class="outline" type="button" data-copy-back>Back to cards</button>';}
 }
 function renderCopies(){
  const {side,printCard:card,printPage:page,prints}=dialogState,key=tradeKey(card);
  const chosen=new Set(draft[side].get(key)?.paperCopies.map(copy=>copy.key));
  const count=total([...draft[side].values()]);
  body.querySelector('[data-picked-count]').textContent=count+' / '+tradeCardLimit+' selected';
  const rows=prints.map(copy=>{
   const selected=chosen.has(copy.key);
   return '<button type="button" class="trade-list-row" data-physical-copy="'+esc(copy.key)+'" aria-pressed="'+selected+'" '+(!selected&&count>=tradeCardLimit?'disabled':'')+'>'+
    '<strong>'+esc(copyLabel(copy.key))+'</strong><span>Lv '+card.copyStats[copy.key].level+' · '+conditionNames[copy.condition||0]+'</span>'+
    liveTradeBadge(card.copyTradingParties?.[copy.key])+'<span class="trade-list-meta">'+(selected?'Selected':'Add')+'</span></button>';
  }).join('');
  const pages=Math.ceil(card.owned/tradeCardLimit);
  body.querySelector('[data-picker-results]').innerHTML='<div class="trade-copy-head"><button class="outline" type="button" data-copy-back>'+ico('left')+' Back to cards</button><h3>'+gdText(card.title)+'</h3>'+
   (side==='give'?tradeStockBadge(card.owned,chosen.size):'')+'</div>'+
   '<div class="trade-copy-list">'+(rows||textStatus('These copies are no longer available.'))+'</div>'+
   (pages>1?'<div class="trade-pagination"><button class="outline" type="button" data-copy-page="-1" '+(page?'':'disabled')+'>Previous</button> Page '+(page+1)+' / '+pages+' <button class="outline" type="button" data-copy-page="1" '+(page+1<pages?'':'disabled')+'>Next</button></div>':'');
 }
 async function loadPicker(request=++modalVersion){
  const state=dialogState;
  state.printCard=null;
  body.querySelector('[data-picker-results]').innerHTML=loadingMarkup('Loading cards…');
  try{
   const {cards,more}=await tradeRead('collection',{id:partner.player.id,side:state.side,q:state.term,finish:state.finish,page:state.page,
    ...(state.difficulty?{tier:state.difficulty}:{}),...(draft.counterOf?{counterOf:draft.counterOf}:{})});
   if(modalCurrent(request)){available=cards;state.more=more;paintPicker(cards);}
  }catch(error){if(modalCurrent(request))body.querySelector('[data-picker-results]').innerHTML=textStatus(error.message);}
 }
 function drawList(){
  const name=tabs.find(([key])=>key===section)[1];
  content.innerHTML='<section class="trade-panel"><div class="trade-panel-heading"><h2>'+gdText(name+(section==='history'?'':' trades'))+'</h2>'+
   '<button class="outline" type="button" data-reload-trades>Refresh</button></div><div data-trade-results></div></section>';
  loadList();
 }
 async function loadList(quiet=false){
  const request=++readVersion,view=section,output=content.querySelector('[data-trade-results]');
  if(!output)return;
  if(!quiet)output.innerHTML=loadingMarkup('Loading trades…');
  try{
   const {trades,more}=await tradeRead(view,{page:viewPage});
   if(!current(request))return;
   nextExpiry=Math.min(...trades.filter(trade=>trade.status==='pending').map(trade=>trade.expiresAt),Infinity);
   if(!trades.length&&viewPage>0){viewPage--;loadList();return;}
   const empty={incoming:'You have no incoming trades.',outgoing:'You have no outgoing trades.',history:'Your trade history is empty.'};
   const markup=(trades.length?'<ul class="trade-list">'+trades.map(trade=>'<li><button class="trade-list-row" type="button" data-trade-open="'+trade.id+'">'+
    avatar(trade.player)+'<span class="trade-player-name"><strong>'+esc(trade.player.name)+'</strong>'+
    '<small>'+(trade.counterOf?'Counter offer · ':'')+trade.giveCount+(trade.status==='completed'?' given · ':' offered · ')+trade.getCount+(trade.status==='completed'?' received':' requested')+
    '</small></span><span class="trade-state" data-state="'+trade.status+'">'+statuses[trade.status]+'</span><span class="trade-list-meta">'+
    (trade.status==='pending'?'Expires '+time(trade.expiresAt):time(trade.resolvedAt||trade.createdAt))+'</span>'+ico('right')+'</button></li>').join('')+'</ul>':textStatus(empty[view]))+pagination(viewPage,more);
   const focused=output.contains(document.activeElement)&&document.activeElement.dataset.tradeOpen;
   output.innerHTML=markup;
   if(focused)output.querySelector('[data-trade-open="'+focused+'"]')?.focus({preventScroll:true});
  }catch(error){if(current(request)&&!quiet)output.innerHTML=textStatus(error.message);}
 }
 function receiptSide(label,cards,recipient){
  return '<section class="trade-panel trade-receipt-side"><div class="trade-side-heading"><h3>'+gdText(label)+' <span>('+total(cards)+')</span></h3></div>'+
   drawCards(cards,undefined,true,false,recipient)+'</section>';
 }
 function drawTrade(trade){
  dialogState={type:'detail',trade};
  const {status,player,direction,createdAt,expiresAt,resolvedAt,counterOf,counteredBy,message}=trade,done=status==='completed';
  title.innerHTML=gdText('Trade with '+player.name);
  const offer=counterOf?'Counter offer':'Offer';
  const statusLabel=counteredBy?'Countered':status==='pending'?offer+(direction==='incoming'?' received':' sent'):(statuses[status]||status);
  const detail=status==='late'?'Another trade already claimed this copy.':done?'Cards exchanged.':status==='declined'?'Offer declined.':'';
  const meta=status==='pending'?'Expires '+time(expiresAt):time(resolvedAt||createdAt);
  const labels=done?['You gave','You got']:status==='pending'?['You offer','You receive']:['You offered','You requested'];
  const {give,get}=trade.totals||{give:tradeBundleTotal(trade.give),get:tradeBundleTotal(trade.get)};
  const balance=tradeBalance(give,get);
  const outsideLimit=Number.isFinite(balance.gap)&&!balance.allowed;
  const ripped=[...trade.give,...trade.get].some(card=>card.paperCopies?.some(print=>print.condition===3));
  body.innerHTML='<div class="trade-receipt-banner" role="status" data-state="'+status+'"><span>'+ico(done?'check':'trade')+'</span><div><strong>'+gdText(statusLabel)+'</strong><small>'+(detail?detail+' · ':'')+meta+'</small></div></div>'+
   '<div class="trade-receipt-reference">'+avatar(player)+'<div><b>'+esc(player.name)+'</b>'+playerHandle(player)+'</div><span>#'+trade.id.slice(0,8).toUpperCase()+'</span></div>'+
   (message?'<div class="trade-receipt-note"><strong>'+gdText('Counter message')+'</strong><p>'+esc(message)+'</p></div>':'')+
   pointComparison(give,get)+
   '<div class="trade-columns">'+receiptSide(labels[0],visibleDiscoveries(trade.give),'them')+receiptSide(labels[1],visibleDiscoveries(trade.get),'you')+'</div>'+
   (status==='pending'?(ripped?'<p class="trade-balance trade-receipt-balance" data-balanced="false">A copy in this offer is ripped and cannot be traded.</p>':outsideLimit?'<p class="trade-balance trade-receipt-balance" data-balanced="false">This offer is outside the '+tradeMaxGap+'% value limit.</p>':'')+
    '<div class="trade-dialog-foot"><p class="trade-action-status" data-resolve-status role="status"></p>'+(direction==='incoming'?'<button type="button" class="outline" data-resolve="decline">Decline</button>'+
    '<button type="button" class="outline" data-counter-trade '+(settings.enabled?'':'disabled')+'>'+ico('trade')+gdText('Counter offer')+'</button>'+
    '<button type="button" class="primary" data-resolve="accept" '+(settings.enabled&&!outsideLimit&&!ripped?'':'disabled')+'>Accept trade</button>':'<button type="button" class="outline" data-resolve="cancel">Cancel offer</button>')+'</div>':'');
  if(counteredBy)body.insertAdjacentHTML('beforeend','<div class="trade-dialog-foot"><button type="button" class="outline" data-trade-open="'+
   esc(counteredBy)+'">'+ico('tradeIncoming')+gdText('View counter offer')+'</button></div>');
 }
 async function openTrade(id,cached,linked=false){
  const request=openDialog('Trade details');
  if(cached){drawTrade(cached);return;}
  dialogState=null;body.innerHTML=loadingMarkup('Loading trade…');
  try{
   const {trade}=await tradeRead('detail',{id});
   if(modalCurrent(request)){
    if(linked)activate(trade.status==='pending'?trade.direction:'history');
    drawTrade(trade);
   }
  }catch(error){if(modalCurrent(request))body.innerHTML=textStatus(error.message);}
 }
 async function beginCounter(){
  const trade=dialogState?.trade,request=modalVersion;
  if(busy||trade?.status!=='pending'||trade.direction!=='incoming')return;
  busy=true;
  const buttons=[...body.querySelectorAll(':is([data-counter-trade],[data-resolve]):enabled')];
  for(const button of buttons)button.disabled=true;
  const status=body.querySelector('[data-resolve-status]');
  status.textContent='Loading counter offer…';
  try{
   const match=await tradeRead('partner',{id:trade.player.id});
   if(!modalCurrent(request))return;
   partner=match;
   const prepare=cards=>new Map(cards.map(card=>[tradeKey(card),{...card,stock:card.paperCopies||[]}]));
   draft={counterOf:trade.id,give:prepare(trade.give),get:prepare(trade.get)};
   dialog.close();
   content.scrollTop=0;
   drawComposer();
   content.querySelector('[data-add-from="give"]').focus({preventScroll:true});
  }catch(error){if(modalCurrent(request))status.textContent=error.message;}
  finally{
   busy=false;
   for(const button of buttons)button.disabled=false;
   paintDraft();
  }
 }
 async function resolve(action){
  if(busy||dialogState?.type!=='detail')return;
  const {trade}=dialogState,request=modalVersion;
  busy=true;
  const buttons=[...body.querySelectorAll(':is([data-counter-trade],[data-resolve]):enabled')];
  for(const button of buttons)button.disabled=true;
  const status=body.querySelector('[data-resolve-status]');
  status.textContent=action==='accept'?'Exchanging cards…':'Saving…';
  try{
   const result=action==='accept'?await sendWithOverlap(action,{id:trade.id},()=>modalCurrent(request)):
    await tradeCommand(action,{id:trade.id});
   if(!result){if(modalCurrent(request))status.textContent='';return;}
   if(action==='accept')syncWallet();
   if(modalCurrent(request)){
    drawTrade(result.trade);
    dialog.scrollTop=0;
    dialog.querySelector('[data-close-trade]').focus({preventScroll:true});
   }
   if(isOpen){if(['incoming','outgoing','history'].includes(section))loadList(true);refresh();}
  }catch(error){if(modalCurrent(request))status.textContent=error.message;}
  finally{
   busy=false;
   if(modalCurrent(request)&&dialogState?.trade?.status==='pending')void checkTrade();
   for(const button of buttons)button.disabled=!settings.enabled&&(button.dataset.resolve==='accept'||button.hasAttribute('data-counter-trade'));
  }
 }
 function drawMarket(){
  content.innerHTML='<section class="trade-panel"><div class="trade-panel-heading"><h2>'+gdText('Card market')+'</h2>'+
   '<p class="trade-market-note">Values appear after '+marketMinPairs+' different pairs trade in '+marketDays+' days. Offers use strength, finish and condition.</p></div>'+
   '<form class="trade-search trade-market-search" data-market-filter><label>Find a card<input type="search" name="query" placeholder="Name or level ID" maxlength="80" value="'+esc(marketTerm)+'"></label>'+
   '<label>Difficulty<select name="tier">'+difficultyOptions('market',hasSecrets)+'</select></label><label>Finish<select name="finish">'+finishOptions()+'</select></label><label>Sort by<select name="sort"><option value="demand">Most demand</option><option value="value">Most value</option><option value="rank">Highest rank</option><option value="name">Name A–Z</option></select></label><button type="submit" class="primary">Search</button></form>'+
   '<div data-trade-results></div></section>';
  const filters=content.querySelector('form').elements;
  filters.tier.value=marketTier;filters.finish.value=marketFinish;filters.sort.value=marketSort;
  loadMarket();
 }
 async function loadMarket(){
  const request=++readVersion,output=content.querySelector('[data-trade-results]');
  output.innerHTML=loadingMarkup('Loading market…');
  try{
   const data=await tradeRead('market',{q:marketTerm,sort:marketSort,finish:marketFinish,page:viewPage,...(marketTier?{tier:marketTier}:{})});
   if(current(request)){
    setSecretAccess(data.hasSecrets);
    output.innerHTML=(data.cards.length?drawCards(data.cards,()=>'',false,true):textStatus('No matching cards.'))+pagination(viewPage,data.more,data.pages);
   }
  }catch(error){if(current(request))output.innerHTML=textStatus(error.message);}
 }
 function openSettings(){
  openDialog('Trade settings');
  dialogState={type:'settings',initial:{...settings}};
  body.innerHTML='<form class="trade-settings" data-save-trade-settings><label class="profile-privacy"><span><b>Allow trades</b><small>Let players find you and send offers. Inventory visibility follows your privacy settings.</small></span><input type="checkbox" name="enabled" '+(settings.enabled?'checked':'')+'></label>'+
   '<label class="trade-minimum">Minimum difficulty you receive<select name="minimum">'+difficultyOptions('setting',hasSecrets||settings.minimum===cardCategories.length-1)+'</select></label>'+
   '<div class="trade-dialog-foot"><p class="trade-action-status" data-settings-status role="status"></p><button class="primary" type="submit">Save settings</button></div></form>';
  body.querySelector('select').value=String(settings.minimum);
 }
 const requestClose=guardEditorClose(dialog,()=>{
  const form=body.querySelector('[data-save-trade-settings]');
  if(!form)return null;
  const initial=dialogState.initial;
  const dirty=form.elements.enabled.checked!==initial.enabled||Number(form.elements.minimum.value)!==initial.minimum;
  return {subject:'trade settings',dirty,busy,save:()=>saveSettings(form,true)};
 });
 async function saveSettings(form,closeAfterSave=false){
  if(busy)return;
  const request=modalVersion,enabled=form.elements.enabled.checked,minimum=Number(form.elements.minimum.value);
  const status=form.querySelector('[data-settings-status]');
  busy=true;
  for(const control of form.elements)control.disabled=true;
  try{
   const {wallet}=await gameCommand('trade.settings',{enabled,minimum},'trade');
   settingsVersion++;
   settings=tradePreferences(wallet);
   if(modalCurrent(request)){
    if(closeAfterSave)dialog.close();
    else{dialogState.initial={...settings};status.textContent='Settings saved.';}
   }
   if(isOpen&&section==='find'){found=null;activate('find');}
   refresh();
  }catch(error){if(modalCurrent(request))status.textContent=error.message;}
  finally{busy=false;for(const control of form.elements)control.disabled=false;}
 }
 function activate(view){
  clearTimeout(filterTimer);readVersion++;section=view;viewPage=0;nextExpiry=Infinity;partner=null;draft=null;nav();
  if(view==='find')drawFind();
  else if(view==='market')drawMarket();
  else drawList();
 }
 function setSecretAccess(allowed){
  if(typeof allowed!=='boolean'||hasSecrets===allowed)return;
  hasSecrets=allowed;
  const select=content.querySelector('[data-market-filter] select[name="tier"]');
  if(!select)return;
  select.innerHTML=difficultyOptions('market',hasSecrets);
  if(!hasSecrets&&Number(marketTier)===cardCategories.length-1)marketTier='';
  select.value=marketTier;
 }
 function marketFilter(form){
  clearTimeout(filterTimer);
  marketTerm=form.elements.query.value.trim();marketTier=form.elements.tier.value;marketFinish=form.elements.finish.value;marketSort=form.elements.sort.value;viewPage=0;loadMarket();
 }
 function pickerFilter(form){
  clearTimeout(filterTimer);
  if(dialogState?.type!=='picker')return;
  Object.assign(dialogState,{page:0,term:form.elements.query.value.trim(),finish:form.elements.finish.value,difficulty:form.elements.tier.value});
  loadPicker();
 }
 let checkingTrade=false;
 async function checkTrade(){
  const open=dialogState?.trade,request=modalVersion;
  if(checkingTrade||busy||document.hidden||!modalCurrent(request)||open?.status!=='pending')return;
  checkingTrade=true;
  const current=()=>!busy&&modalCurrent(request)&&dialogState?.trade===open;
  try{
   const state=await tradeRead('status',{id:open.id});
   if(!current()||state.status==='pending')return;
   const {trade}=await tradeRead('detail',{id:open.id});
   if(!current())return;
   drawTrade(trade);
   dialog.scrollTop=body.scrollTop=0;
   if(trade.status==='completed')syncWallet();
   if(['incoming','outgoing','history'].includes(section))loadList(true);
   void refresh();
  }catch{
   // A transient disconnect leaves the current receipt intact for the next check.
  }finally{checkingTrade=false}
 }
 async function refresh(){
  if(refreshing||!isOpen||document.hidden||room.closest('#gameMain')?.hidden)return;
  refreshing=true;
  const saved=settingsVersion;
  try{
   const latest=await tradeRead('overview');
   if(!isOpen)return;
   const old=settings;
   if(saved===settingsVersion){
    const form=body.querySelector('[data-save-trade-settings]');
    const initial=dialogState?.initial;
    if(form&&initial&&!busy&&form.elements.enabled.checked===initial.enabled&&Number(form.elements.minimum.value)===initial.minimum){
     form.elements.enabled.checked=latest.settings.enabled;
     form.elements.minimum.value=String(latest.settings.minimum);
     dialogState.initial={...latest.settings};
    }
    settings=latest.settings;
   }
   setSecretAccess(latest.hasSecrets);
   if(old.enabled!==settings.enabled&&section==='find'){
    if(dialogState?.type==='picker')dialog.close();
    found=null;activate('find');
   }
   for(const [key,node] of Object.entries(counts)){
    const count=latest[key]||0;
    if(node.dataset.count===String(count))continue;
    node.dataset.count=String(count);
    node.innerHTML=count?gdText(count):'';
    node.hidden=!count;
   }
   const next=[latest.incoming,latest.outgoing].join(':'),now=Date.now();
   if((recentCounts&&next!==recentCounts||now>=nextExpiry)&&['incoming','outgoing','history'].includes(section)&&!busy)loadList(true);
   void checkTrade();
   recentCounts=next;
  }catch{
   // The next refresh or a direct action can recover from a transient connection error.
  }finally{refreshing=false;}
 }
 function leaveTrading(){
  location.hash='#gacha/collection';
 }
 room.addEventListener('cancel',event=>{
  if(event.target!==room)return;
  event.preventDefault();
  leaveTrading();
 });
 room.addEventListener('error',event=>{
  if(event.target.matches?.('[data-trade-cover],.trade-player-initial img'))event.target.hidden=true;
 },true);
 room.addEventListener('submit',event=>{
  const form=event.target;
  event.preventDefault();
  if(form.matches('[data-find-player]'))findPlayers(form);
  if(form.matches('[data-market-filter]'))marketFilter(form);
  if(form.matches('[data-pick-filter]'))pickerFilter(form);
  if(form.matches('[data-save-trade-settings]'))saveSettings(form);
 });
 room.addEventListener('change',event=>{
  const form=event.target.form;
  if(!event.target.matches('select'))return;
  if(form?.matches('[data-market-filter]'))marketFilter(form);
  if(form?.matches('[data-pick-filter]'))pickerFilter(form);
 });
 room.addEventListener('input',event=>{
  const form=event.target.form;
  if(event.target.name!=='query'||!form?.matches('[data-market-filter],[data-pick-filter]'))return;
  clearTimeout(filterTimer);
  filterTimer=setTimeout(()=>{
   if(form.isConnected)(form.matches('[data-market-filter]')?marketFilter:pickerFilter)(form);
  },230);
 });
 room.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-leave-trading')){leaveTrading();return;}
  if(button.hasAttribute('data-close-trade')){requestClose();return;}
  if(button.hasAttribute('data-trade-settings')){openSettings();return;}
  if(button.dataset.tradeTab){activate(button.dataset.tradeTab);return;}
  if(button.dataset.tradePlayer){choosePlayer(button.dataset.tradePlayer);return;}
  if(button.hasAttribute('data-trade-back')){
   const original=draft?.counterOf;
   if(original){activate('incoming');openTrade(original);}
   else{activate('find');content.querySelector('[data-find-player] input')?.focus();}
   return;
  }
  if(button.hasAttribute('data-trade-friends-reload')){loadFriends();return;}
  if(button.dataset.addFrom){picker(button.dataset.addFrom);return;}
  if(button.hasAttribute('data-propose')){propose();return;}
  if(button.dataset.tradeOpen){openTrade(button.dataset.tradeOpen);return;}
  if(button.hasAttribute('data-counter-trade')){beginCounter();return;}
  if(button.dataset.resolve){resolve(button.dataset.resolve);return;}
  if(button.hasAttribute('data-reload-trades')){loadList();refresh();return;}
  if(button.dataset.tradePage){
   const step=Number(button.dataset.tradePage);
   if(dialog.contains(button)){dialogState.page+=step;loadPicker();}
   else{viewPage+=step;if(section==='market')loadMarket();else loadList();}
   return;
  }
  if(button.dataset.chooseCopies){const card=available.find(item=>tradeKey(item)===button.dataset.chooseCopies);if(card)showCopies(card);return;}
  if(button.hasAttribute('data-copy-back')){loadPicker();return;}
  if(button.dataset.copyPage){showCopies(dialogState.printCard,dialogState.printPage+Number(button.dataset.copyPage));return;}
  if(button.dataset.physicalCopy){
   const {side,printCard:card,prints}=dialogState,key=tradeKey(card),copy=prints.find(item=>item.key===button.dataset.physicalCopy);
   if(!copy)return;
   const chosen=draft[side].get(key)?.paperCopies.some(item=>item.key===copy.key);
   changeDraft(side,key,chosen?-1:1,card,copy);
   renderCopies();
   body.querySelector('[data-physical-copy="'+copy.key+'"]')?.focus({preventScroll:true});
   return;
  }
  if(button.dataset.pickCard){
   const key=button.dataset.pickCard,card=available.find(item=>tradeKey(item)===key);
   changeDraft(dialogState.side,key,1,card);
   paintPicker(available);
   (body.querySelector('[data-pick-card="'+key+'"]:enabled')||body.querySelector('.trade-dialog-foot button')).focus({preventScroll:true});
   return;
  }
  if(button.dataset.cardAmount){
   const {side,cardKey,cardAmount}=button.dataset;
   changeDraft(side,cardKey,Number(cardAmount));
   (content.querySelector('[data-card-key="'+cardKey+'"][data-side="'+side+'"][data-card-amount="'+cardAmount+'"]:enabled')||
    content.querySelector('[data-add-from="'+side+'"]')).focus({preventScroll:true});
  }
 });
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  clearTimeout(filterTimer);modalVersion++;dialogState=null;
  if(isOpen&&tradeId&&location.hash.toLowerCase()==='#trading/trade/'+tradeId)history.replaceState(history.state,'','#trading');
 });
 activate('find');refresh();
 if(tradeId)openTrade(tradeId,null,true);
 else if(partnerId)choosePlayer(partnerId);
 const timer=setInterval(refresh,12000),statusTimer=setInterval(checkTrade,2200);
 document.addEventListener('visibilitychange',refresh);
 return {dispose(){isOpen=false;clearInterval(timer);clearInterval(statusTimer);clearTimeout(filterTimer);document.removeEventListener('visibilitychange',refresh);if(overlapPrompt?.open)overlapPrompt.close();if(dialog.open)dialog.close();if(room.open)room.close();},refresh};
}
