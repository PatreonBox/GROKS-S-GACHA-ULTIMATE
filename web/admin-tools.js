import {setupMarketAdmin} from './market-admin.js';
import {gameConfirm} from './game-confirm.js';
import {compactStat,currencyLimit,exactAmount} from './display-numbers.js';
import {housePlan,kingdomStats,maxTowerLevel} from './kingdom-rules.js';
import {kingdomSuggestions,kingdomSuggestionStatus,recommendedKingdomUpgrade} from './kingdom-suggestions.js';
import {maxPlayerLevel,playerProgress} from './player-progression.js';
import {mineEarnings,mineLevelCap,mineMachines} from './mine-economy.js';
import {seriesData} from './army-series-data.js';
import {campaignStages} from './campaign.js';
import {coinLimit,formatCoins,roundCoins} from './coin-economy.js';
import {keyLimit} from './demon-keys.js';
import {cardFace} from './card-print.js';
import {cardRarities} from './card-rarity.js';
import {cardCategories,upgradePercent} from './pack-engine.js';
import {arenaRank,arenaRanks,eloCap} from './pvp-ranks.js';
import {showPvpRankUp} from './pvp-rank-up.js';
import {maxBanMinutes,playtestTarget} from './admin-rules.js';
import {bannerLuckWeight,effectiveLuckPercent,validLuckPercent} from './luck-setting.js';
import {gdText} from './gd-text.js';

const shortcut='9090889';
const format=new Intl.NumberFormat(undefined,{maximumFractionDigits:2});
const factor=new Intl.NumberFormat(undefined,{maximumFractionDigits:4});
const date=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
const percent=value=>(Math.abs(value)<1000?exactAmount(value):compactStat(value))+'%';
const isBanned=player=>player?.bannedAt!=null&&(player.bannedUntil==null||player.bannedUntil>Date.now());

function luckControls(root,save){
 root.append(document.getElementById('adminLuckTemplate').content.cloneNode(true));
 root.querySelector('h3').innerHTML=gdText('Gacha Luck');
 const form=root.querySelector('form'),input=form.elements.percent,clear=form.querySelector('[data-luck-clear]');
 const preview=root.querySelector('[data-luck-preview]');
 let wallet,blocked=false;
 input.step='any';
 function effects(value){
  const rerolls=Math.abs(value)/100,weight=bannerLuckWeight(value);
  preview.textContent=compactStat(rerolls,factor)+' extra Coin Pack rolls on average · keeps the '+(value<0?'lower':'higher')+' difficulty. ×'+
   (weight<.0001?weight.toExponential(1):compactStat(weight,factor))+' Legendary–Apex banner weight before level boosts.';
 }
 function syncControls(){
  input.disabled=form.querySelector('[type="submit"]').disabled=blocked||!wallet;
  clear.disabled=blocked||wallet?.luckOverride==null;
 }
 input.addEventListener('input',()=>{
  if(validLuckPercent(input.valueAsNumber))effects(input.valueAsNumber);
  else preview.textContent='Enter a positive or negative Luck percentage.';
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!input.disabled&&validLuckPercent(input.valueAsNumber))save(input.valueAsNumber);
 });
 clear.onclick=()=>save(null);
 return {show(data){
  wallet=data;
  const earned=upgradePercent('luck',wallet.luck),applied=effectiveLuckPercent(wallet);
  root.querySelector('[data-luck-earned]').textContent=percent(earned);
  root.querySelector('[data-luck-applied]').textContent=percent(applied);
  root.querySelector('[data-luck-source]').textContent=wallet.luckOverride==null?'Earned upgrades':'Testing override';
  input.value=applied;effects(applied);syncControls();
 },busy(value){blocked=value;syncControls();}};
}

function discoveryBrowser(panel,canOpen,inspect){
 const tab=document.createElement('button'),pane=document.createElement('section');
 tab.type='button';tab.className='outline';tab.dataset.adminTab='discoveries';
 tab.textContent='Total cards';tab.setAttribute('aria-pressed','false');
 panel.querySelector('[data-admin-tab="players"]').after(tab);
 pane.dataset.adminPane='discoveries';pane.hidden=true;
 pane.innerHTML='<div class="discovery-heading"><strong></strong><button class="outline" type="button">All players</button></div>'+
  '<form class="admin-form"><label>Card name or ID<input type="search" name="q" maxlength="80" autocomplete="off"></label>'+
  '<label>Difficulty<select name="category"></select></label><button type="submit" class="primary">Search</button></form>'+
  '<div class="discovery-paging"><button class="outline" type="button">Back</button><span role="status"></span><button class="outline" type="button">Next</button></div>'+
  '<ul aria-label="Discovered levels"></ul>';
 panel.querySelector('[data-admin-pane="players"]').after(pane);
 const form=pane.querySelector('form'),title=pane.querySelector('strong'),list=pane.querySelector('ul');
 const [all,,back,next]=pane.querySelectorAll('button'),status=pane.querySelector('[role=status]');
 form.elements.category.replaceChildren(new Option('Any',''),...cardCategories.map(name=>new Option(name,name)));
 let player=null,page=1,ticket=0;
 async function load(n){
  if(!canOpen()||!panel.open||pane.hidden)return;
  const request=++ticket,params=new URLSearchParams(new FormData(form));
  params.set('view','admin-discoveries');params.set('page',n);
  if(player)params.set('player',player.id);
  all.hidden=!player;
  title.textContent=player?.name||'All players';
  status.textContent='Loading…';list.replaceChildren();back.disabled=next.disabled=true;
  try{
   const response=await fetch('/api/game?'+params,{cache:'no-store'});
   if(!response.ok)throw Error();
   const data=await response.json();
   if(request!==ticket||!canOpen()||!panel.open||pane.hidden)return;
   page=data.page;
   title.textContent+=' · '+format.format(data.total)+' unique cards discovered';
   status.textContent=data.matched?(data.pages>1?page+' / '+data.pages:format.format(data.matched)+' found'):'No matches';
   back.disabled=page<=1;next.disabled=page>=data.pages;
   list.replaceChildren(...data.rows.map(row=>{
    const li=document.createElement('li'),face=document.createElement('img'),name=document.createElement('strong');
    const rarity=cardRarities[row.rarity],meta=document.createElement('small'),tier=document.createElement('b');
    face.src=cardFace(row.difficulty);face.alt='';face.width=34;face.height=34;
    name.textContent=row.name;tier.textContent=rarity.label;tier.style.color=rarity.color;
    meta.textContent=(row.difficulty==='Impossible'?'Vault':row.difficulty)+(row.rank?' #'+row.rank:'')+' · ID '+row.id;
    li.append(face,name,tier,meta);return li;
   }));
   list.scrollTop=0;
  }catch{if(request===ticket)status.textContent='Could not load. Try Search again.'}
 }
 const show=target=>{player=target;form.reset();load(1)};
 all.onclick=()=>show(null);
 form.onsubmit=e=>{e.preventDefault();load(1)};
 form.elements.category.onchange=()=>load(1);
 form.elements.q.oninput=()=>{if(!form.elements.q.value)load(1)};
 back.onclick=()=>load(page-1);next.onclick=()=>load(page+1);
 const browse=document.createElement('button');browse.type='button';browse.className='outline';
 browse.textContent='View discovered cards';browse.onclick=inspect;
 panel.querySelector('.admin-target-header').after(browse);
 panel.addEventListener('close',()=>{ticket++;player=null;list.replaceChildren();title.textContent='';form.reset()});
 return show;
}

export function setupAdminTools({sound,canOpen,loadWallet,run,searchPlayers,moderate,playtest,maintenance,launch,arena,market}){
 const amountRules={coins:{min:0,max:coinLimit,step:.1},
  demonKeys:{min:1,max:keyLimit,step:1},
  level:{min:0,max:maxPlayerLevel,step:1},
  mana:{min:0,max:Number.MAX_SAFE_INTEGER,step:1},
  setKeys:{min:0,max:keyLimit,step:1},
  campaign:{min:1,max:campaignStages.length,step:1},
  campaignThrough:{min:1,max:campaignStages.length,step:1},
  army:{min:0,max:seriesData.length,step:1},
  armyChapter:{min:0,max:3,step:1},
  mine:{min:0,max:mineLevelCap,step:1},
  gems:{min:0,max:currencyLimit,step:.1}};
 const panel=document.getElementById('adminTools');
 if(!panel)return;
 const reports=panel.querySelector('#fairPlayQueue');
 async function loadReports(id){
  if(!canOpen()||!reports.open)return;
  const body=reports.querySelector('div');
  body.textContent='Loading…';
  try{
   const res=await fetch('/api/game?view=fair-play',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(id?{op:'review',id}:{op:'list'})});
   const result=await res.json();
   if(!result.reports)throw Error(result.error||'Unavailable');
   body.textContent=result.reports.length?'':'No outstanding reports.';
   for(const r of result.reports){
    const line=document.createElement('article'),text=document.createElement('p'),view=document.createElement('button'),done=document.createElement('button');
    text.textContent=r.name+' · '+new Date(r.created).toLocaleString()+' — '+r.reason;
    view.textContent='View player';view.type='button';view.className='outline';view.onclick=()=>lookupPlayers(r.target,true);
    done.textContent='Mark reviewed';done.type='button';done.className='primary';done.onclick=()=>loadReports(r.id);
    line.append(text,view);
    if(r.replay){
     const link=document.createElement('a');link.className='outline';link.target='_blank';link.rel='noopener';
     link.href='/review#report-'+r.id;link.textContent='Review game';line.append(link);
    }
    line.append(done);body.append(line);
   }
  }catch(e){body.textContent=e.message;}
 }
 reports.ontoggle=()=>loadReports();
 const status=document.getElementById('adminToolsStatus');
 const cardStatus=panel.querySelector('[data-admin-card-status]');
 const adjustment=document.getElementById('adminAdjustment'),reset=document.getElementById('adminReset');
 const amount=adjustment.elements.amount,action=adjustment.elements.adjustment;
 const buttons=panel.querySelectorAll('button[type="submit"],#adminPlayerBan,#adminResetPlayer,#adminArmyComplete,#adminInfiniteCharge,[data-admin-unban],[data-admin-invite-player],[data-admin-cards],[data-admin-unlock]');
 const search=document.getElementById('adminPlayerSearch'),results=document.getElementById('adminPlayerResults');
 const target=document.getElementById('adminTarget'),edit=document.getElementById('adminPlayerAdjustment');
 const ban=document.getElementById('adminPlayerBan'),confirm=document.getElementById('adminBanConfirmation');
 const confirmBan=document.getElementById('confirmAdminBan');
 const resetPlayer=document.getElementById('adminResetPlayer'),playerReset=document.getElementById('adminPlayerReset');
 const unban=panel.querySelector('[data-admin-unban]'),banState=panel.querySelector('[data-admin-ban-state]');
 const duration=confirm.querySelector('fieldset'),{period,durationLength:length,unit}=confirm.elements;
 const playtestForm=document.getElementById('adminPlaytestInvite'),testerList=panel.querySelector('.admin-playtest-list');
 const playtestMode=panel.querySelector('[data-admin-playtest-mode]');
 const arenaEdit=document.getElementById('adminArenaAdjustment'),rankInput=arenaEdit.elements.rank,eloInput=arenaEdit.elements.elo;
 const stockfish=panel.querySelector('#adminStockfish'),reel=panel.querySelector('#adminChessReel');
 const engineNote=panel.querySelector('#stockfishState');
 document.addEventListener('gh-controls',event=>{
  const dialog=event.target;
  if(!canOpen()||!dialog.matches('dialog.gh-sheet[open]')||dialog.practiceEnabled)return;
  const controls=document.createElement('div');
  controls.className='gh-switch gh-owner';
  const launch=document.createElement('button'),power=document.createElement('button');
  launch.type=power.type='button';
  launch.textContent='Admin';launch.title='Open Admin tools';
  launch.onclick=()=>open('ghess');
  power.onclick=()=>stockfish.click();
  controls.append(launch,power);
  dialog.querySelector('.gh-quick').prepend(controls);
  dialog.practiceEnabled=()=>canOpen()&&stockfish.getAttribute('aria-pressed')==='true';
  function sync(){
   const enabled=dialog.practiceEnabled();
   power.setAttribute('aria-pressed',String(enabled));
   power.textContent='Stockfish '+(enabled?'ON':'OFF');
   power.title=engineNote.textContent;
   power.disabled=stockfish.disabled;
   if(enabled)dialog.dispatchEvent(new Event('gh-practice'));
  }
  const watch=new MutationObserver(sync);
  watch.observe(stockfish,{attributes:true,attributeFilter:['aria-pressed','disabled']});
  dialog.addEventListener('close',()=>watch.disconnect(),{once:true});
  sync();
 });
 for(const button of [stockfish,reel])button.onclick=async()=>{
  if(!canOpen()||button.disabled)return;
  stockfish.disabled=reel.disabled=true;
  try{
   const {toggleEngine,showReel}=await import('./owner/engine.js');
   const {gameSession}=await import('./game-client.js');
   const session=await gameSession();
   if(!canOpen()||!session.admin)return;
   if(button===stockfish)toggleEngine(stockfish,engineNote,session,canOpen);
   else if(panel.open)await showReel(panel,sound,canOpen,engineNote);
  }catch{engineNote.textContent='Unable to open the chess engine. Reopen the panel and try again.'}
  finally{stockfish.disabled=reel.disabled=false}
 };
 const infinite=document.getElementById('adminInfiniteCharge');
 document.getElementById('adminArmyComplete').onclick=async()=>{
  if(busy||!currentWallet)return;
  if(!await gameConfirm('Mark every Army trilogy complete on your save? This skips first-clear rewards. Any new Field Marshal badges still award their prizes.'))return;
  if(busy)return;
  setBusy(true);
  try{
   const {wallet,result}=await run('admin.army.complete',{});
   showBalances(wallet);showStatus('All '+result.completed+' Army trilogies complete.');
  }catch(error){showStatus(error.message,true)}
  finally{setBusy(false)}
 };
 infinite.onclick=async()=>{
  if(busy||!currentWallet)return;
  setBusy(true);
  try{
   const {wallet}=await run('admin.arena.infiniteCharge',{enabled:!currentWallet.infiniteCharge});
   showBalances(wallet);
   showStatus(infinite.textContent);
  }catch(error){showStatus(error.message,true)}
  finally{setBusy(false)}
 };
 const arenaPreview=document.getElementById('adminArenaPreview');
 const arenaControls=[rankInput,eloInput,arenaEdit.querySelector('button[type="submit"]'),arenaPreview];
 rankInput.replaceChildren(...arenaRanks.map(({name,start})=>new Option(name,String(start))));
 eloInput.max=eloCap;
 const kingdomEdit=document.getElementById('adminKingdomAdjustment'),kingdomFinish=document.getElementById('adminKingdomFinish');
 const maxButton=document.getElementById('adminKingdomMax');
 const kingdomProgress=document.getElementById('adminKingdomProgress');
 const kingdomStatsFields=[...panel.querySelectorAll('[data-admin-kingdom]')];
 const access=panel.querySelector('[data-admin-pane="maintenance"]');
 const accessControls=access.querySelector('fieldset');
 const accessToggle=access.querySelector('[data-maintenance-toggle]');
 const accessStatus=access.querySelector('[data-maintenance-status]');
 let gameAccess;
 let digits='',lastKey=0,busy=false,selected,players=[],currentWallet,clockOffset=0,arenaStats,banAction='ban',testers;
 const myLuck=luckControls(panel.querySelector('[data-admin-luck="mine"]'),changeMyLuck);
 const playerLuck=luckControls(panel.querySelector('[data-admin-luck="player"]'),amount=>changePlayer('luck',{amount}));

 function paintKingdom(){
  if(!currentWallet)return;
  const now=Date.now()+clockOffset,plot=kingdomStats(currentWallet,now);
  const levels=plot.houses.map(house=>housePlan(house,now).level);
  const values={tower:plot.tower.level,lots:plot.houseLots+' / '+plot.tower.limit,
   houses:levels.length?[...new Set(levels)].sort().map(level=>'Lv. '+level+' ×'+levels.filter(value=>value===level).length).join(' · '):'0 houses',
   mana:compactStat(plot.mana,format),stars:format.format(plot.stars)+' / 5'};
  for(const entry of kingdomStatsFields)entry.textContent=values[entry.dataset.adminKingdom];
  const level=playerProgress(currentWallet.playerXp).level;
  const coins=roundCoins(currentWallet.coins+mineEarnings(currentWallet,now).coins);
  const next=recommendedKingdomUpgrade(kingdomSuggestions(plot,coins,level,now));
  kingdomProgress.hidden=!next;
  if(next){
   kingdomProgress.querySelector('strong').textContent=next.title;
   kingdomProgress.querySelector('small').textContent=kingdomSuggestionStatus(next,now);
   kingdomProgress.querySelector('progress').value=next.progress;
  }
  kingdomFinish.disabled=busy||!(currentWallet.kingdom?.towerConstruction||plot.buildings.some(item=>item.upgrade||item.computer?.construction));
 }

 function showBalances(wallet){
  currentWallet=wallet;
  infinite.setAttribute('aria-pressed',String(!!wallet.infiniteCharge));
  infinite.textContent='Infinite Charge · '+(wallet.infiniteCharge?'On':'Off');
  if(Number.isFinite(wallet.kingdomClock))clockOffset=wallet.kingdomClock-Date.now();
  for(const entry of panel.querySelectorAll('[data-admin-balance]')){
   const field=entry.dataset.adminBalance;
   const value=field==='level'?playerProgress(wallet.playerXp).level:wallet[field]||0;
   entry.textContent=compactStat(value,format);entry.title=exactAmount(value);
  }
  myLuck.show(wallet);
  paintKingdom();
 }
 function showStatus(message,error=false,area=status){area.textContent=message;area.dataset.error=String(error);}
 function setBusy(value){
  busy=value;
  for(const button of buttons)button.disabled=value;
  for(const control of arenaControls)control.disabled=value||!arenaStats;
  for(const button of testerList.querySelectorAll('button'))button.disabled=value;
  myLuck.busy(value);playerLuck.busy(value);
  accessControls.disabled=value||!gameAccess;
  paintKingdom();
 }
 const marketPane=setupMarketAdmin(panel,market,canOpen);
 const showDiscoveries=discoveryBrowser(panel,canOpen,()=>{
  if(busy||!selected||!canOpen())return;
  selectPane('discoveries');showStatus('');showDiscoveries(selected);
  panel.querySelector('.player-dialog-body').scrollTop=0;
 });
 function selectPane(name){
  for(const tab of panel.querySelectorAll('[data-admin-tab]'))tab.setAttribute('aria-pressed',String(tab.dataset.adminTab===name));
  for(const pane of panel.querySelectorAll('[data-admin-pane]'))pane.hidden=pane.dataset.adminPane!==name;
  marketPane(name);
 }
 function showTarget(player){
  selected=player;target.hidden=!player;closeBanForm();closePlayerReset();
  if(!player)return;
  target.querySelector('[data-admin-target-name]').textContent=player.name+(player.username?' · @'+player.username:'');
  target.querySelector('[data-admin-target-meta]').textContent='Level '+compactStat(player.level,format)+' · '+formatCoins(player.coins)+
   ' coins · '+compactStat(player.demonKeys,format)+' Demon Keys · '+format.format(player.mana)+' Mana Orbs · '+
   format.format(player.gems)+' diamonds · '+player.campaign+'/'+campaignStages.length+' campaign · '+player.army+' trilogies';
  const banned=isBanned(player);
  banState.dataset.active=String(banned);
  banState.textContent=banned?(player.bannedUntil?'Banned until '+date.format(player.bannedUntil):'Permanently banned'):'No active ban';
  ban.textContent=banned?'Change ban':'Ban player';unban.hidden=!banned;
  playerLuck.show(player);
  playerAmountLimits();
 }
 const detail=edit.elements.detail,note=edit.querySelector('[data-progress-note]');
 function progressNote(){
  if(!selected)return;
  const field=edit.elements.field.value,n=edit.elements.amount.valueAsNumber;
  const stage=campaignStages[n-1],through=field==='campaignThrough';
  let message='';
  if(field.startsWith('campaign')){
   const unpaid=stage&&(through?campaignStages.slice(0,n):[stage]).filter(s=>!selected.mastered.includes(s.number));
   message=stage?('Stage '+n+' · '+stage.name+' · '+(unpaid.length?
    'Award missing clear and mastery rewards for '+unpaid.length+' stage'+(unpaid.length===1?'':'s')+'.':'Already mastered. No new rewards.')):
    'Enter a stage number from 1 to '+campaignStages.length+'.';
  }else if(field==='army')message='0–'+seriesData.length+' completed trilogies. Adds easiest first or removes hardest first. No battle payouts.';
  else if(field==='armyChapter')message='0 resets this trilogy. 3 completes it. No battle payouts.';
  else if(field==='mine')message='Choose 0–'+mineLevelCap+' machines. Uncollected earnings keep their previous rate.';
  else if(field==='demonKeys')message='Adds to the current balance of '+format.format(selected.demonKeys)+' keys.';
  else message='Replaces the current value for '+selected.name+'.';
  note.textContent=message;
 }
 function playerAmountLimits(){
  const field=edit.elements.field.value,input=edit.elements.amount;
  Object.assign(input,amountRules[field],{inputMode:amountRules[field].step<1?'decimal':'numeric'});
  const options=field==='mine'?[...mineMachines.map(m=>[m.id,m.name]),['all','All machines']]:
   field==='armyChapter'?[...seriesData].sort((a,b)=>a[1].localeCompare(b[1])):[];
  const previous=detail.value;
  detail.disabled=detail.parentElement.hidden=!options.length;
  detail.parentElement.querySelector('span').textContent=field==='mine'?'Machine':'Trilogy';
  detail.replaceChildren(...options.map(([id,name])=>new Option(name,id)));
  if(options.some(([id])=>id===previous))detail.value=previous;
  edit.querySelector('[data-amount-label]').textContent=field.startsWith('campaign')?'Stage number':
   field==='armyChapter'?'Chapters':field==='army'?'Trilogies':field==='mine'?'Owned':'Amount';
  if(!selected)return;
  const key=detail.value;
  input.value=field==='demonKeys'?'':field==='setKeys'?selected.demonKeys:
   field.startsWith('campaign')?(campaignStages.find(s=>!selected.mastered.includes(s.number))?.number??campaignStages.length):
   field==='mine'?(key==='all'?'':selected.machines[key]):field==='armyChapter'?
   [1,2,4].filter(b=>selected.trilogies[key]&b).length:selected[field];
  progressNote();
 }
 function showResults(){
  results.replaceChildren(...players.map(player=>{
   const row=document.createElement('li'),button=document.createElement('button');
   const name=document.createElement('strong'),description=document.createElement('small');
   button.type='button';
   name.textContent=player.name;
   description.textContent=(player.username?'@'+player.username+' · ':'')+'Level '+player.level+(isBanned(player)?' · Banned':'');
   button.setAttribute('aria-pressed',String(selected?.id===player.id));
   button.append(name,description);
   button.onclick=()=>{
    if(busy)return;
    for(const result of results.querySelectorAll('button'))result.setAttribute('aria-pressed',String(result===button));
    showTarget(player);showStatus('');
   };
   row.append(button);
   return row;
  }));
 }
 async function changePlayer(operation,parameters={}){
  if(!selected||busy)return;
  const {id}=selected;
  setBusy(true);
  try{
   const {player}=await moderate(id,operation,parameters);
   players=players.map(item=>item.id===id?player:item);
   showTarget(player);showResults();
   const receipt=player.change;
   if(operation.startsWith('campaign')&&receipt){
    const r=receipt.rewards;
    showStatus(player.name+' · '+receipt.awarded+(receipt.awarded===1?' stage':' stages')+' rewarded · +'+format.format(r.coins)+' coins · +'+
     format.format(r.xp)+' XP · +'+format.format(r.keys)+' keys · +'+format.format(r.gems)+' diamonds.');
    return;
   }
   showStatus(operation==='ban'?player.name+(player.bannedUntil?' is banned until '+date.format(player.bannedUntil):' is permanently banned')+'.':
    operation==='unban'?player.name+' was unbanned.':
    operation==='luck'?(parameters.amount===null?'Restored earned Luck for '+player.name+'.':player.name+' now uses '+percent(parameters.amount)+' Gacha Luck.'):
    operation==='demonKeys'?'Added '+compactStat(parameters.amount,format)+' Demon '+(parameters.amount===1?'Key':'Keys')+' to '+player.name+'.':
    operation==='reset'?'Reset '+player.name+' to Level 0.'+(parameters.resetKingdom===false?' Kingdom kept.':''):'Changes saved for '+player.name+'.');
  }catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
 }
 async function changeMyLuck(amount){
  if(busy||!currentWallet)return;
  setBusy(true);
  try{
   const {wallet}=await run('admin.adjust',{field:'luckOverride',mode:amount===null?'clear':'set',amount});
   showBalances(wallet);
   showStatus(amount===null?'Your earned Luck was restored.':'Your Gacha Luck is now '+percent(amount)+'.');
  }catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
 }
 function amountLimits(){
  const [field,mode]=action.value.split(':'),rules={...amountRules[field]};
  if(field==='coins'&&mode==='add')rules.min=.1;
  if(field==='demonKeys'&&mode==='set')rules.min=0;
  Object.assign(amount,rules,{inputMode:rules.step<1?'decimal':'numeric'});
  amount.value='';
 }
 function paintTesters(){
  playtestForm.hidden=!testers;
  playtestMode.textContent=testers?.privateMode?'Invite-only playtest':testers?'Public access · invites apply in private mode':'';
  if(!testers){testerList.replaceChildren();return;}
  testerList.replaceChildren(...testers.testers.map(item=>{
   const row=document.createElement('li'),info=document.createElement('div'),name=document.createElement('strong');
   const meta=document.createElement('small'),state=document.createElement('span'),revoke=document.createElement('button');
   name.textContent=item.label;
   meta.textContent=[item.username?'@'+item.username:'',item.discordId].filter(Boolean).join(' · ');
   meta.hidden=!meta.textContent;
   state.className='admin-tester-state';state.textContent=item.saved?'Access granted':'Awaiting sign-in';
   info.append(name,meta);row.append(info,state,revoke);
   revoke.className='outline admin-danger';revoke.type='button';revoke.textContent='Revoke';
   revoke.setAttribute('aria-label','Revoke access for '+item.label);
   revoke.disabled=busy;revoke.onclick=()=>updateTesters({action:'revoke',target:item.target});
   return row;
  }));
  if(!testerList.children.length){
   const empty=document.createElement('li');
   empty.textContent='No testers invited.';testerList.append(empty);
  }
 }
 async function updateTesters(change){
  if(busy)return;
  setBusy(true);showStatus('');
  try{
   testers=await playtest(change);paintTesters();
   if(change){
    if(change.action==='grant')playtestForm.reset();
    showStatus(change.action==='grant'?'Playtest access granted.':'Playtest access revoked.');
    playtestForm.elements.target.focus();
   }
  }catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
 }
 playtestForm.addEventListener('submit',event=>{
  event.preventDefault();
  const name=playtestTarget(playtestForm.elements.target.value);
  if(!name){showStatus('Enter an exact Discord username or user ID.',true);return;}
  void updateTesters({action:'grant',target:name});
 });
 panel.querySelector('[data-admin-invite-player]').onclick=async()=>{
  if(!selected||busy)return;
  selectPane('playtest');playtestForm.elements.target.value=selected.discordId;
  await updateTesters();if(panel.open&&!playtestForm.hidden)playtestForm.elements.target.focus();
 };
 action.addEventListener('change',amountLimits);
 amountLimits();
 function kingdomAmountLimits(){
  const editTower=kingdomEdit.elements.adjustment.value==='tower',input=kingdomEdit.elements.amount;
  Object.assign(input,{min:editTower?1:0,max:editTower?maxTowerLevel:Number.MAX_SAFE_INTEGER});
  input.value='';
 }
 kingdomEdit.elements.adjustment.addEventListener('change',kingdomAmountLimits);
 kingdomAmountLimits();
 panel.querySelector('[data-admin-open-kingdom]').addEventListener('click',()=>panel.close());
 for(const link of panel.querySelectorAll('[data-admin-open-gacha]'))link.addEventListener('click',()=>{
  panel.close();
  if(link.hash===location.hash)window.dispatchEvent(new HashChangeEvent('hashchange'));
 });
 panel.querySelector('[data-close-admin]').addEventListener('click',()=>panel.close());
 async function open(pane,trigger,playerId){
  if(!canOpen()||panel.open)return;
  const previousDialog=trigger?.closest('dialog[open]');
  if(previousDialog)previousDialog.close();
  else trigger?.focus({preventScroll:true});
  selectPane(pane);
  showStatus('');
  panel.showModal();
  panel.querySelector('.player-dialog-body').scrollTop=0;
  if(pane==='ghess')return;
  if(pane==='players'){
   if(playerId){
    search.reset();
    edit.reset();
    return lookupPlayers(playerId,true);
   }
   if(!matchMedia('(pointer:coarse)').matches)search.elements.query.focus();
   return;
  }
  await loadBalances();
 }
 async function loadBalances(){
  setBusy(true);
  try{showBalances(await loadWallet());}
  catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
 }
 function showArenaStats(stats){
  arenaStats=stats;
  const rank=arenaRank(stats.elo);
  panel.querySelector('[data-admin-arena="rank"]').textContent=rank.name;
  panel.querySelector('[data-admin-arena="elo"]').textContent=compactStat(stats.elo,format);
  rankInput.value=rank.start;
  eloInput.value=stats.elo;
 }
 async function loadArena(){
  arenaStats=null;
  setBusy(true);
  try{showArenaStats((await arena()).stats);}
  catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
 }
 const rehearsal=document.createElement('a');
 rehearsal.className='outline';rehearsal.href='/?preview=65';rehearsal.target='_blank';rehearsal.rel='noopener';
 rehearsal.textContent='Preview launch locally';accessControls.append(rehearsal);
 const launchButton=document.createElement('button');
 launchButton.type='button';
 launchButton.className='outline admin-danger';
 launchButton.textContent='Launch reset · one use';
 let review;
 launchButton.addEventListener('click',async()=>{
  if(!review?.available||!gameAccess?.locked)return;
  const warning=`This permanently clears all ${review.count} saves, including yours, plus cards, currency, kingdoms, rankings, matches and rewards. Accounts and access restrictions stay in place.`;
  if(!await gameConfirm(warning+' Continue?'))return;
  const phrase=await gameConfirm('To use the one-time launch reset, type RESET ALL PLAYTEST SAVES','Reset',true);
  if(phrase!=='RESET ALL PLAYTEST SAVES'){showStatus('Reset cancelled.');return}
  setBusy(true);
  try{
   const receipt=await launch({lock:review.lock,count:review.count,confirm:phrase});
   if(gameAccess.notice)accessStatus.textContent+=' · '+gameAccess.notice;
   launchButton.remove();
   showStatus(`Cleared ${receipt.count} saves. The game remains locked. Reload before reopening.`);
  }catch(error){showStatus(error.message,true)}
  finally{setBusy(false)}
 });
 async function updateAccess(action){
  setBusy(true);
  showStatus('');
  try{
   gameAccess=await maintenance(action,action==='warn'?access.querySelector('[data-warning-text]').value:undefined);
   accessStatus.textContent=gameAccess.locked?'Game locked for maintenance':'Game open to players';
   accessToggle.textContent=gameAccess.locked?'Reopen game':'Lock game';
   if(gameAccess.notice)accessStatus.textContent+=' · '+gameAccess.notice;
   launchButton.remove();
   review=await launch();
   if(review.scheduled)accessStatus.textContent+=' · Automatic playtest reset scheduled for '+new Date(review.scheduled).toLocaleString();
   if(review.available){
    launchButton.disabled=!gameAccess.locked;
    launchButton.textContent=gameAccess.locked?`Launch reset · ${review.count} saves · one use`:'Launch reset · lock game first';
    accessControls.append(launchButton);
   }
   if(action==='refresh')showStatus('Refresh sent to players.');
  }catch(error){
   showStatus(error.message,true);
  }finally{setBusy(false);}
 }
 accessToggle.addEventListener('click',()=>updateAccess(gameAccess.locked?'open':'lock'));
 access.querySelector('[data-warn]').onclick=()=>updateAccess('warn');
 access.querySelector('[data-clear-warn]').onclick=()=>updateAccess('clear');
 access.querySelector('[data-maintenance-refresh]').addEventListener('click',()=>updateAccess('refresh'));
 for(const trigger of document.querySelectorAll('[data-open-admin]')){
  trigger.addEventListener('click',()=>open(trigger.dataset.openAdmin,trigger));
 }
 document.getElementById('rankedProfile')?.addEventListener('click',async event=>{
  const trigger=event.target.closest('[data-manage-player]');
  if(!trigger||busy||trigger.disabled)return;
  if(!canOpen()){
   trigger.disabled=true;
   try{await loadWallet();}
   catch{trigger.textContent='Retry management';return;}
   finally{trigger.disabled=false;}
  }
  if(!trigger.closest('dialog[open]')||busy)return;
  if(!canOpen()){trigger.remove();return;}
  open('players',trigger,trigger.dataset.managePlayer);
 });
 for(const tab of panel.querySelectorAll('[data-admin-tab]'))tab.addEventListener('click',()=>{
  if(busy)return;
  selectPane(tab.dataset.adminTab);
  showStatus('');
  if(tab.dataset.adminTab==='discoveries')showDiscoveries(null);
  else if(tab.dataset.adminTab==='maintenance')updateAccess();
  else if(tab.dataset.adminTab==='playtest')updateTesters();
  else if(tab.dataset.adminTab==='arena')loadArena();
  else if(!['players','market','ghess'].includes(tab.dataset.adminTab))loadBalances();
 });
 setInterval(()=>{if(panel.open&&!kingdomEdit.closest('section').hidden)paintKingdom();},1000);
 window.addEventListener('keydown',event=>{
  if(!canOpen()||event.repeat||event.ctrlKey||event.metaKey||event.altKey||
    event.target.closest?.('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return;
  if(!/^\d$/.test(event.key)){digits='';return;}
  if(performance.now()-lastKey>1500)digits='';
  lastKey=performance.now();
  digits=(digits+event.key).slice(-shortcut.length);
  if(digits!==shortcut)return;
  digits='';
  open('mine');
 });
 search.addEventListener('submit',event=>{
  event.preventDefault();
  lookupPlayers(search.elements.query.value.trim());
 });
 async function lookupPlayers(term,direct=false){
  if(!term||busy||!canOpen())return;
  setBusy(true);showStatus(direct?'Loading player…':'Searching…');showTarget(null);
  players=[];showResults();
  try{
   const data=await searchPlayers(term);
   if(!panel.open||!canOpen())return;
   if(direct){
    const player=data.players.find(item=>item.id===term);
    if(!player){showStatus('This player is no longer available.',true);return;}
    showTarget(player);
    showStatus('');
    target.querySelector('.admin-target-heading').scrollIntoView({block:'nearest'});
    return;
   }
   players=data.players;showResults();
   showStatus(players.length?'':'No matching player.');
  }catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
 }
 edit.elements.field.addEventListener('change',playerAmountLimits);
 detail.addEventListener('change',playerAmountLimits);
 edit.elements.amount.addEventListener('input',progressNote);
 edit.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!selected||busy)return;
  const player=selected,field=edit.elements.field,operation=field.value;
  const args={amount:edit.elements.amount.valueAsNumber};
  if(operation==='mine')args.machine=detail.value;
  if(operation==='armyChapter')args.series=detail.value;
  const what=field.selectedOptions[0].textContent+(detail.disabled?'':' · '+detail.selectedOptions[0].textContent);
  if(!await gameConfirm(player.name+' — '+what+' · '+format.format(args.amount)+'? '+note.textContent,'Apply'))return;
  if(player===selected&&!busy&&canOpen())changePlayer(operation,args);
 });
 function closePlayerReset(){
  playerReset.hidden=true;playerReset.reset();resetPlayer.setAttribute('aria-expanded','false');
 }
 resetPlayer.onclick=()=>{
  if(!selected||busy)return;
  if(!playerReset.hidden){closePlayerReset();return}
  closeBanForm();playerReset.hidden=false;resetPlayer.setAttribute('aria-expanded','true');
  playerReset.querySelector('[data-player-reset-prompt]').textContent=
   'Reset '+selected.name+' to Level 0? This clears game progress and leaderboard records. Uncheck Reset Kingdom to keep their village and its buildings.';
  playerReset.elements.confirmation.focus();
 };
 playerReset.querySelector('[data-cancel-player-reset]').onclick=()=>{closePlayerReset();resetPlayer.focus()};
 playerReset.addEventListener('submit',event=>{
  event.preventDefault();
  if(!playerReset.hidden&&playerReset.elements.confirmation.value==='RESET')
   void changePlayer('reset',{confirmation:'RESET',resetKingdom:playerReset.elements.resetKingdom.checked});
 });
 function closeBanForm(){
  ban.setAttribute('aria-expanded','false');confirm.hidden=true;
 }
 const minutes=()=>period.value==='permanent'?null:period.value==='custom'?length.valueAsNumber*Number(unit.value):Number(period.value);
 function previewBan(){
  const custom=period.value==='custom';
  for(const label of confirm.querySelectorAll('[data-ban-custom]'))label.hidden=!custom;
  length.disabled=unit.disabled=!custom;
  length.max=maxBanMinutes/Number(unit.value);
  const remaining=minutes(),preview=confirm.querySelector('[data-admin-ban-end]');
  preview.hidden=banAction==='unban';
  preview.textContent=remaining===null?'Ends when you unban this player.':remaining>=1&&remaining<=maxBanMinutes?
   'Estimated end · '+date.format(Date.now()+remaining*60_000):'Choose a duration from 1 minute to 365 days.';
 }
 confirm.addEventListener('input',previewBan);
 function showBanForm(operation){
  if(!selected||busy)return;
  closePlayerReset();banAction=operation;
  const restore=operation==='unban';
  confirm.hidden=false;
  ban.setAttribute('aria-expanded','true');
  duration.hidden=duration.disabled=restore;
  confirm.querySelector('[data-admin-ban-prompt]').textContent=restore?'Remove the ban on '+selected.name+'?':
   'Ban '+selected.name+' and cancel their open trades?';
  confirmBan.textContent=restore?'Confirm unban':'Confirm ban';
  period.value='1440';previewBan();
  (restore?document.getElementById('cancelAdminBan'):period).focus();
 }
 ban.onclick=()=>showBanForm('ban');
 unban.onclick=()=>showBanForm('unban');
 document.getElementById('cancelAdminBan').onclick=()=>{closeBanForm();(banAction==='ban'?ban:unban).focus();};
 confirm.addEventListener('submit',event=>{
  event.preventDefault();
  const durationMinutes=minutes();
  if(banAction==='ban'&&durationMinutes!==null&&
   (!Number.isSafeInteger(durationMinutes)||durationMinutes<1||durationMinutes>maxBanMinutes))return;
  changePlayer(banAction,banAction==='ban'?{durationMinutes}:{});
 });
 adjustment.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy)return;
  const [field,mode]=action.value.split(':');
  setBusy(true);
  try{
   const {wallet}=await run('admin.adjust',{field,mode,amount:amount.valueAsNumber});
   showBalances(wallet);
   amount.value='';
   showStatus('Saved.');
  }catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
 });
 for(const button of panel.querySelectorAll('[data-admin-cards]'))button.addEventListener('click',async()=>{
  if(busy||!canOpen())return;
  const kind=button.dataset.adminCards;
  setBusy(true);
  showStatus(kind==='grant'?'Adding missing cards…':'Setting cards to their level caps…',false,cardStatus);
  try{
   const {wallet,result}=await run('admin.cards.'+kind,{});
   showBalances(wallet);
   const total=exactAmount(result.total);
   if(kind==='grant'){
    showStatus(result.granted?'Added '+exactAmount(result.granted)+' missing cards. All '+total+' catalog cards are owned.':
     'You already own all '+total+' catalog cards.',false,cardStatus);
   }else showStatus(result.total?'All '+total+' owned cards are at their level caps.':'Your collection is empty. Give yourself cards first.',false,cardStatus);
  }catch(error){showStatus(error.message,true,cardStatus);}
  finally{setBusy(false);}
 });
 for(const button of panel.querySelectorAll('[data-admin-unlock]'))button.addEventListener('click',async()=>{
  if(busy||!canOpen())return;
  const kind=button.dataset.adminUnlock,label=kind==='mine'?'mine skills':kind==='cubes'?'cubes':kind==='training'?'training upgrades':'achievement stages';
  if(kind==='mine'&&!confirm('Unlock every Coin Mine skill on your own account? This is permanent.'))return;
  setBusy(true);
  showStatus('Unlocking '+label+'…',false,cardStatus);
  try{
   const {wallet,result}=await run('admin.'+kind+'.unlock',{});
   showBalances(wallet);
   showStatus('All '+exactAmount(result.total)+' '+label+' unlocked.',false,cardStatus);
  }catch(error){showStatus(error.message,true,cardStatus);}
  finally{setBusy(false);}
 });
 rankInput.addEventListener('change',()=>{eloInput.value=rankInput.value;});
 eloInput.addEventListener('input',()=>{
  if(eloInput.checkValidity())rankInput.value=arenaRank(eloInput.valueAsNumber).start;
 });
 arenaPreview.addEventListener('click',()=>{
  if(!arenaStats||!eloInput.reportValidity())return;
  showPvpRankUp({before:arenaStats.elo,after:eloInput.valueAsNumber,preview:true},sound);
 });
 arenaEdit.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy||!arenaStats)return;
  const nextElo=eloInput.valueAsNumber;
  setBusy(true);showStatus('');
  let change;
  try{
   change=await arena(nextElo);
   showArenaStats(change.stats);
   showStatus(arenaRank(change.stats.elo).name+' · '+compactStat(change.stats.elo,format)+' Elo saved.');
  }catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
  if(change&&panel.open){
   eloInput.focus({preventScroll:true});
   showPvpRankUp(change,sound);
  }
 });
 kingdomEdit.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy)return;
  setBusy(true);
  try{
   const {wallet}=await run('admin.adjust',{field:kingdomEdit.elements.adjustment.value,mode:'set',amount:kingdomEdit.elements.amount.valueAsNumber});
   showBalances(wallet);kingdomEdit.elements.amount.value='';
   showStatus('Kingdom testing change saved.');
  }catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
 });
 maxButton.onclick=async()=>{
  if(busy||!currentWallet||!await gameConfirm('Max your Kingdom and fill every building slot? Buildings may move to fit. Each house gets a resident playing GD. This changes your save.'))return;
  setBusy(true);
  try{
   const {wallet,result}=await run('admin.kingdom.max',{});
   showBalances(wallet);
   showStatus(result.buildings+' buildings ready. '+result.computers+' cubes playing GD. Select a cube inside a house to trigger Max Rage.');
  }catch(error){showStatus(error.message,true)}
  finally{setBusy(false)}
 };
 kingdomFinish.addEventListener('click',async()=>{
  if(busy)return;
  setBusy(true);
  try{
   const {wallet}=await run('admin.kingdom.finish',{});
   showBalances(wallet);showStatus('Construction complete.');
  }catch(error){showStatus(error.message,true);}
  finally{setBusy(false);}
 });
 reset.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy)return;
  setBusy(true);
  try{
   await run('admin.reset',{confirmation:reset.elements.confirmation.value,resetKingdom:reset.elements.resetKingdom.checked});
   location.reload();
  }catch(error){showStatus(error.message,true);setBusy(false);}
 });
}

// Loaded after an authenticated owner session. Public pages have no tools panel.
export function mountOwnerTools({sound,canAdmin,gameRead,gameCommand,submit,exchange,queue,updates}){
const searchAdminPlayers=term=>exchange('/api/admin/players?'+new URLSearchParams({q:term}),{signal:AbortSignal.timeout(15000)});
const runPlayerAdmin=(id,action,parameters)=>queue(()=>submit('/api/admin/players',{id,action,...parameters,requestId:crypto.randomUUID()}));
const playtestRoute='/api/admin/playtest';
const runPlaytestAdmin=change=>change?queue(()=>submit(playtestRoute,change)):exchange(playtestRoute,{signal:AbortSignal.timeout(10000)});
const adminArenaRoute='/api/game?view=admin-arena';
const runArenaAdmin=elo=>elo===undefined?exchange(adminArenaRoute):queue(async()=>{
 const data=await submit(adminArenaRoute,{elo,requestId:crypto.randomUUID()});
 updates?.postMessage('arena-rating');
 document.dispatchEvent(new Event('gdlb-arena-rating-changed'));
 return data;
});

 setupAdminTools({sound,canOpen:canAdmin,loadWallet:()=>gameRead('wallet'),searchPlayers:searchAdminPlayers,moderate:runPlayerAdmin,playtest:runPlaytestAdmin,arena:runArenaAdmin,
  market:command=>command?queue(()=>submit('/api/game?view=admin-market',command)):
   exchange('/api/game?view=admin-market',{signal:AbortSignal.timeout(10000)}),
  launch:command=>exchange('/api/game?view=launch-reset',command?{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(command)
  }:{}),
  maintenance:(action,text)=>exchange('/api/admin/maintenance'+(action?'?'+new URLSearchParams({action,...(text?{text}:{})}):''),{
   method:action?'POST':'GET',signal:AbortSignal.timeout(10000)
  }),run:async(action,args)=>{
  const cards=action.startsWith('admin.cards.');
  const data=await gameCommand(action,args,cards?'admin-cards':'changed');
  if(cards||['admin.adjust','admin.army.complete','admin.arena.infiniteCharge','admin.kingdom.max','admin.kingdom.rage','admin.kingdom.finish','admin.training.unlock','admin.cubes.unlock','admin.achievements.unlock','admin.mine.unlock'].includes(action))
   document.dispatchEvent(new CustomEvent('gdlb-admin-wallet',{detail:data.wallet}));
  return data;
 }});
}
