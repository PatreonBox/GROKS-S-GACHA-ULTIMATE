import {badgeIcon} from './achievement-art.js';
import {compactStat} from './display-numbers.js';
import {gdText} from './gd-text.js';
import {
 achievementBoostLabels,achievementBoosts,achievementById,achievementChallenge,achievementCount,achievementMaterial,achievementProgress,achievements
} from './progression-rules.js';
import {playerProgress} from './player-progression.js';
import {unlockIcon} from './level-lock.js';
import {nextUnlocks} from './level-access.js';
import {dropAccess,dropAccessName,dropAccessSummary,dropUnlocks} from './drop-access.js';
import {ico} from './icons.js';
import {mysteryCubeIcon} from './cube-appearance.js';
import {gameRead} from './game-client.js';
import {cubeRewardForAchievement,ownsCube} from './cube-catalog.js';
import {coinPackPoster} from './coin-pack-tiers.js';
import {noLiferAchievement} from './playtime-rules.js';

const percent=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const groups=[...new Set(achievements.map(item=>item.group))];
const allStages=achievements.flatMap(item=>item.stages);
const difficultyFaces={Easy:'easy',Normal:'normal',Hard:'hard',Harder:'harder',Insane:'insane',
 'Easy Demon':'demon-easy','Medium Demon':'demon-medium','Hard Demon':'demon-hard',
 'Insane Demon':'demon-insane','Extreme Demon':'demon-extreme'};
const groupArt={Cards:coinPackPoster('common'),Kingdom:'/interface-art/branding/winter-icon.png'};
const groupIcons={Battle:'battle',Training:'aim','Coin mine':'coinMine'};
const names={overview:'Overview',achievements:'Achievements'};
const trophy='<img class="achievement-trophy" src="/pvp-art/trophy-one.webp" alt="">';
const materialFor=(item,stage)=>stage.material??achievementMaterial(stage.stage,item.stages.length);
const materialAttr=material=>' data-achievement-material="'+material.toLowerCase()+'"';
const isEarned=(stage,earned)=>Object.hasOwn(earned,stage.id);

function badge(item,material,earned){
 const art=badgeIcon(item);
 return '<span class="achievement-badge"'+materialAttr(material)+' data-badge-earned="'+earned+'" aria-hidden="true">'+art+'</span>';
}
function groupIcon(group){
 const source=groupArt[group];
 const art=source?'<img src="'+source+'" alt="">':ico(groupIcons[group]);
 return '<span class="achievement-category-art" aria-hidden="true">'+art+'</span>';
}
function difficulty(stage){
 const label=achievementChallenge(stage),face=difficultyFaces[label];
 return '<span class="achievement-difficulty" data-difficulty="'+face+'" title="Challenge difficulty" role="img" aria-label="'+label+' challenge"><img src="/assets/faces/'+face+'.webp" alt="">'+label+'</span>';
}
const compactPercent=n=>Math.abs(n)>=1000?compactStat(n):percent.format(n);
function boostLabel({key,percent:amount}){
 return '+'+compactPercent(amount)+'% '+achievementBoostLabels[key];
}
function cubeReward(cube,wallet){
 if(!cube)return '';
 const art=ownsCube(wallet,cube.id)?'<img src="'+cube.icon+'" alt="" loading="lazy">':mysteryCubeIcon(cube);
 return '<span class="achievement-cube-reward">'+art+' <span>'+cube.name+'</span></span>';
}
function rewards(stage,wallet){
 return '<span class="achievement-rewards"><b>'+ico('playerXp')+' +'+compactStat(stage.xp)+' XP</b><span>'+boostLabel(stage.boost)+'</span>'+
  keyReward(stage.keys)+gemReward(stage.gems)+cubeReward(cubeRewardForAchievement(stage.id),wallet)+'</span>';
}
function keyReward(keys){
 return keys?'<span class="achievement-keys">+'+compactStat(keys)+' Demon '+(keys===1?'Key':'Keys')+'</span>':'';
}
function gemReward(gems){
 return gems?'<span class="achievement-gems"><img src="/assets/packs/gem.png" alt="">+'+compactStat(gems)+' Gems</span>':'';
}
function achievementMeter(max,value,label){
 return '<span class="gd-meter achievement-meter"'+(label?'':' aria-hidden="true"')+'><progress max="'+max+'" value="'+value+'"'+
  (label?' aria-label="'+label+'"':'')+'></progress></span>';
}
function stageProgress(item,stage,count,earned){
 const value=isEarned(stage,earned)?stage.goal:Math.min(stage.goal,count);
 const hours=ms=>Math.floor(ms/3_600_000)+'h',minutes=Math.floor(value/60_000)%60;
 const progress=item.id===noLiferAchievement?hours(value)+(minutes?' '+minutes+'m':'')+' / '+hours(stage.goal):
  item.discoveryDifficulty?value.toLocaleString('en-US')+' / '+stage.goal.toLocaleString('en-US'):
  compactStat(value)+' / '+compactStat(stage.goal);
 return '<div class="achievement-track">'+achievementMeter(stage.goal,value,item.name+' stage '+stage.stage+' progress')+
  '<span>'+progress+'</span></div>';
}
function communityCount(stats,stage){
 const owners=stats.earned[stage.id]||0,share=stats.players?owners/stats.players*100:0;
 return compactStat(owners)+' '+(owners===1?'player':'players')+' · '+(share>0&&share<.01?'&lt;0.01':percent.format(share))+'%';
}
function achievementTile(item,stage,progress,wallet){
 const earned=wallet.achievements||{};
 const highest=item.stages.findLast(entry=>isEarned(entry,earned)),metal=materialFor(item,highest||item.stages[0]);
 const earnedCount=item.stages.filter(entry=>isEarned(entry,earned)).length;
 const count=achievementCount(item,progress),value=isEarned(stage,earned)?stage.goal:Math.min(stage.goal,count);
 const complete=earnedCount===item.stages.length;
 const cube=item.stages.map(entry=>cubeRewardForAchievement(entry.id)).find(Boolean);
 return '<button class="achievement-tile" type="button" data-achievement-badge="'+item.id+'"'+materialAttr(metal)+
  ' data-complete="'+complete+'" aria-haspopup="dialog" aria-label="'+item.name+', '+earnedCount+' of '+item.stages.length+' stages earned'+
  (cube?', '+cube.name+' reward':'')+'">'+
  badge(item,metal,Boolean(highest))+'<span class="achievement-tile-copy"><strong>'+item.name+'</strong><span class="achievement-tile-material">'+metal+'</span>'+cubeReward(cube,wallet)+
  '<span class="achievement-pips" aria-hidden="true">'+item.stages.map(entry=>'<i'+materialAttr(materialFor(item,entry))+
   ' data-earned="'+isEarned(entry,earned)+'"></i>').join('')+'</span>'+
  achievementMeter(stage.goal,value)+'</span></button>';
}
function achievementStage(item,stage,count,wallet,next,stats,linkedStage){
 const earned=wallet.achievements||{};
 const complete=isEarned(stage,earned),metal=materialFor(item,stage);
 const state=complete?'earned':stage===next?'current':'upcoming';
 return '<li class="achievement-stage"'+materialAttr(metal)+' data-state="'+state+'"'+
  (linkedStage===stage.id?' data-linked-stage':'')+'>'+badge(item,metal,complete)+
  '<div><div class="achievement-stage-meta"><strong>'+metal+'</strong><span class="achievement-stage-number">Stage '+stage.stage+'</span>'+difficulty(stage)+'</div>'+
  '<p>'+stage.description+'</p>'+(stage.info?'<p class="radiant-prize">'+stage.info+'</p>'+(complete?'<small>Prize eligibility recorded.</small>':''):'')+stageProgress(item,stage,count,earned)+rewards(stage,wallet)+'</div>'+
  '<div class="achievement-stage-status"><span class="achievement-'+(complete?'earned':'unearned')+'">'+
  (complete?ico('check')+' Earned':stage===next?'Next stage':'Upcoming')+'</span>'+
  (stats?'<span class="achievement-stage-community">'+communityCount(stats,stage)+'</span>':'')+'</div></li>';
}
function options(values,selected){
 return Object.entries(values).map(([value,label])=>'<option value="'+value+'"'+(value===selected?' selected':'')+'>'+label+'</option>').join('');
}
function filterSelect(key,label,values,selected){
 return '<label><span>'+label+'</span><select name="'+key+'">'+options(values,selected)+'</select></label>';
}

export function createProgression(root){
 let wallet,active=null,rootPanel,summary,shell,board,filters,result;
 let playtime;
 let selection={category:'all',difficulty:'all',status:'all'};
 let openedBadge,opener,linkedStage,statistics,statisticsRequest,statisticsError,statisticsUpdated=0;
 const renderCache=new WeakMap();
 function readProgress(){
  const progress=achievementProgress(wallet);
  if(playtime?.progressResetAt===(wallet.progressResetAt??null))progress.playtimeMs=Math.max(progress.playtimeMs||0,playtime.playtimeMs);
  return progress;
 }
 document.addEventListener('gdlb-playtime-progress',event=>{
  playtime=event.detail;
  if(active)render();
 });
 const dialog=document.createElement('dialog');
 dialog.className='achievement-dialog';
 dialog.setAttribute('aria-labelledby','achievementBadgeTitle');
 dialog.innerHTML='<div class="achievement-dialog-panel"><button type="button" class="iconbtn achievement-close" aria-label="Close badge" autofocus>'+ico('x')+'</button>'+
  '<div class="achievement-hero" data-badge-hero></div><div class="achievement-community" data-badge-community aria-live="polite"></div>'+
  '<div class="achievement-ladder-heading"><h3>'+gdText('Badge stages')+'</h3><div><span data-badge-range></span><span data-badge-count></span></div></div>'+
  '<ol class="achievement-ladder" role="list" data-badge-ladder></ol></div>';
 document.body.append(dialog);
 const panel=dialog.querySelector('.achievement-dialog-panel');
 const closeBadge=dialog.querySelector('.achievement-close');
 const hero=dialog.querySelector('[data-badge-hero]'),community=dialog.querySelector('[data-badge-community]');
 const badgeRange=dialog.querySelector('[data-badge-range]'),badgeCount=dialog.querySelector('[data-badge-count]');
 const ladder=dialog.querySelector('[data-badge-ladder]');
 function fill(node,html){
  if(renderCache.get(node)===html)return false;
  node.innerHTML=html;renderCache.set(node,html);return true;
 }
 function renderBadge(){
  if(!openedBadge||!wallet)return;
  const item=openedBadge,earned=wallet.achievements||{};
  const count=achievementCount(item,readProgress());
  const won=item.stages.filter(stage=>isEarned(stage,earned));
  const highest=won.at(-1),next=item.stages.find(stage=>!isEarned(stage,earned));
  const metal=materialFor(item,highest||item.stages[0]);
  hero.dataset.achievementMaterial=metal.toLowerCase();
  const category=item.discoveryDifficulty?item.discoveryDifficulty+' collection':item.group;
  fill(hero,badge(item,metal,Boolean(highest))+'<div><span class="achievement-hero-category">'+category+'</span>'+
   '<h2 id="achievementBadgeTitle">'+gdText(item.name)+'</h2><p>'+(!highest?'First stage · '+metal:next?metal+' earned':'Completed · '+metal)+'</p></div>');
  fill(community,statistics?'<span>Players who earned this badge</span><strong>'+communityCount(statistics,item.stages[0])+'</strong>':
   statisticsError?'<span>Player counts unavailable</span><button type="button" class="outline gd-sprite-button" data-badge-retry>'+ico('retry')+gdText('Retry')+'</button>':
   '<span>Loading player counts…</span>');
  badgeRange.textContent=item.stages.length>1?materialFor(item,item.stages[0])+' → '+materialFor(item,item.stages.at(-1)):'';
  badgeCount.textContent=won.length+' / '+item.stages.length+' earned';
  fill(ladder,item.stages.map(stage=>achievementStage(item,stage,count,wallet,next,statistics,linkedStage)).join(''));
 }
 function loadStatistics(){
  if(statisticsRequest||Date.now()-statisticsUpdated<30_000)return;
  statisticsError=false;
  statisticsRequest=gameRead('achievement-stats').then(data=>{
   statistics=data;statisticsUpdated=Date.now();
  }).catch(()=>{statisticsError=true;}).finally(()=>{
   statisticsRequest=null;
   if(dialog.open)renderBadge();
  });
 }
 function openBadge(id,button,stage){
  if(!active||!wallet||dialog.open)return;
  const item=achievements.find(badge=>badge.id===id||badge.stages.some(entry=>entry.id===id));
  if(!item)return;
  openedBadge=item;opener=button;linkedStage=stage;
  loadStatistics();renderBadge();dialog.showModal();panel.scrollTop=0;
  ladder.querySelector('[data-linked-stage]')?.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('[data-achievement-badge]');
  if(button)openBadge(button.dataset.achievementBadge,button);
 });
 closeBadge.onclick=()=>dialog.close();
 dialog.addEventListener('click',event=>{
  if(event.target===dialog)dialog.close();
  if(event.target.closest('[data-badge-retry]')){loadStatistics();renderBadge();closeBadge.focus({preventScroll:true});}
 });
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  const id=opener?.dataset.achievementBadge||openedBadge?.id;
  openedBadge=null;
  if(linkedStage&&location.hash==='#progression/achievements/'+linkedStage)history.replaceState(history.state,'','#progression/achievements');
  linkedStage=null;
  if(opener?.isConnected)opener.focus({preventScroll:true});
  else if(id)root.querySelector('[data-achievement-badge="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
  opener=null;
 });
 function show(view,stage){
  if(!shell?.isConnected){
   root.innerHTML='<section class="progression-room gd-list-board"><div class="progression-title"><div><h1>'+gdText('Progression','gold')+'</h1></div><div data-achievement-overall></div></div>'+
    '<nav aria-label="Progression sections" class="progression-tabs">'+Object.entries(names).map(([key,name])=>'<a href="#progression'+(key==='overview'?'':'/'+key)+'" data-progress-view="'+key+'">'+ico(key)+gdText(name)+'</a>').join('')+'</nav>'+
    '<div data-progress-content></div></section>';
   shell=root.querySelector('.progression-room');
   rootPanel=shell.querySelector('[data-progress-content]');
   summary=shell.querySelector('[data-achievement-overall]');
  }
  active=view;
  if(rootPanel.dataset.view!==view){
   rootPanel.dataset.view=view;renderCache.delete(rootPanel);
   if(view==='achievements')buildAchievementPane();
  }
  for(const link of shell.querySelectorAll('[data-progress-view]')){
   if(link.dataset.progressView===view)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  }
  render();
  if(view==='achievements'&&stage)openBadge(stage,null,stage);
 }
 function buildAchievementPane(){
  rootPanel.innerHTML='<section class="achievement-library" aria-label="Achievements">'+
   '<div class="achievement-tools"><div class="achievement-tools-copy"><h2>'+trophy+gdText('Badges')+'</h2></div>'+
   '<div class="achievement-filters" role="group" aria-label="Filter achievements">'+
   filterSelect('category','Category',{all:'All categories',...Object.fromEntries(groups.map(group=>[group,group]))},selection.category)+
   filterSelect('difficulty','Challenge difficulty',{all:'All difficulties',...Object.fromEntries(Object.keys(difficultyFaces).map(label=>[label,label]))},selection.difficulty)+
   filterSelect('status','Stage status',{all:'Any status',open:'In progress',earned:'Earned'},selection.status)+
   '</div></div><p class="achievement-result" aria-live="polite"></p><div class="achievement-board"></div></section>';
  filters=rootPanel.querySelector('.achievement-filters');
  result=rootPanel.querySelector('.achievement-result');
  board=rootPanel.querySelector('.achievement-board');
  filters.addEventListener('change',event=>{
   if(event.target.matches('select'))selection={...selection,[event.target.name]:event.target.value};
   render();
  });
  board.addEventListener('click',event=>{
   if(!event.target.closest('[data-clear-achievement-filters]'))return;
   selection={category:'all',difficulty:'all',status:'all'};
   for(const select of filters.querySelectorAll('select'))select.value='all';
   render();filters.querySelector('select').focus();
  });
 }
 function renderAchievements(progress,earned){
  const {category,difficulty:rank,status}=selection;
  const sections=new Map();
  for(const item of achievements){
   if(category!=='all'&&item.group!==category)continue;
   const stages=item.stages.filter(stage=>(rank==='all'||achievementChallenge(stage)===rank)&&
    (status==='all'||isEarned(stage,earned)===(status==='earned')));
   if(!stages.length)continue;
   if(!sections.has(item.group))sections.set(item.group,[]);
   sections.get(item.group).push({item,stage:stages.find(stage=>!isEarned(stage,earned))??stages.at(-1)});
  }
  const count=[...sections.values()].reduce((total,entries)=>total+entries.length,0);
  const label=compactStat(count)+' '+(count===1?'badge':'badges');
  if(result.textContent!==label)result.textContent=label;
  const prevFocus=board.contains(document.activeElement)?document.activeElement.dataset.achievementBadge:null;
  const html=count?[...sections].map(([group,entries])=>
   '<section class="achievement-group"><h3>'+groupIcon(group)+gdText(group,'gold')+'</h3><div class="achievement-grid">'+
   entries.map(({item,stage})=>achievementTile(item,stage,progress,wallet)).join('')+'</div></section>'
  ).join(''):'<div class="achievement-empty"><h3>No matching stages</h3><button type="button" class="outline" data-clear-achievement-filters>Clear filters</button></div>';
  if(fill(board,html)&&prevFocus)board.querySelector('[data-achievement-badge="'+CSS.escape(prevFocus)+'"]')?.focus({preventScroll:true});
 }
 function render(){
  if(!active||!shell?.isConnected||!wallet)return;
  const progress=readProgress(),earned=wallet.achievements||{};
  const done=allStages.filter(stage=>Object.hasOwn(earned,stage.id));
  const badges=achievements.filter(item=>item.stages.every(stage=>Object.hasOwn(earned,stage.id))).length;
  if(dialog.open)renderBadge();
  fill(summary,trophy+'<div><b>'+badges+' / '+achievements.length+'</b><span>Badges completed</span></div>'+
   achievementMeter(allStages.length,done.length,'Total achievement stages')+
   '<small>'+done.length+' of '+allStages.length+' stages earned</small>');
  if(active==='achievements'){renderAchievements(progress,earned);return;}
  const xp=playerProgress(wallet.playerXp),future=nextUnlocks(xp.level);
  const currentDrop=dropAccess(xp.level);
  const dropLadder=[dropAccess(0),...dropUnlocks].map(item=>
   '<li'+(item===currentDrop?' aria-current="step"':'')+'><span>'+dropAccessName(item)+'</span><b>'+gdText('Level '+item.level)+'</b></li>'
  ).join('');
  const recent=done.toSorted((a,b)=>earned[b.id]-earned[a.id]).slice(0,3);
  const boosts=achievementBoosts(wallet),boostIcons={mine:'coinMine',battle:'battle',mana:'manaOrbs'};
  fill(rootPanel,'<div class="progression-overview"><section class="progression-player gd-reward-box"><h2>'+ico('playerXp')+gdText('Level '+compactStat(xp.level))+'</h2>'+
   '<div class="xp-track" role="progressbar" aria-label="Experience toward next level" aria-valuemin="0" aria-valuemax="'+xp.goal+'" aria-valuenow="'+xp.xp+'" style="--xp-fill:'+xp.ratio*100+'%"><i></i></div><p>'+compactStat(xp.xp)+' / '+compactStat(xp.goal)+' XP to Level '+compactStat(xp.level+1)+'</p>'+
   '<p class="drop-access-note">'+dropAccessSummary(xp.level)+'</p>'+
   '<details class="progression-drop-ladder"'+(rootPanel.querySelector('.progression-drop-ladder')?.open?' open':'')+'><summary>'+gdText('Card drop levels')+'</summary><ol>'+dropLadder+'</ol></details>'+
   '<dl><div><dt>Arena wins</dt><dd>'+compactStat(progress.battle)+'</dd></div><div><dt>Army trilogies</dt><dd>'+compactStat(progress.army)+'</dd></div>'+
   '<div><dt>Training levels</dt><dd>'+compactStat(progress.training)+'</dd></div></dl></section>'+
   '<section class="progression-boosts"><h2>'+gdText('Boosts')+'</h2><ul>'+Object.entries(achievementBoostLabels).map(([key,label])=>
   '<li>'+ico(boostIcons[key]||'spark')+'<span>'+label+'</span><b>+'+compactPercent(boosts[key]||0)+'%</b></li>').join('')+'</ul></section>'+
   '<section class="progression-unlocks"><h2>'+gdText('Upcoming unlocks')+'</h2>'+(future.length?'<ul>'+future.map(item=>'<li>'+unlockIcon(item)+'<div><b>'+item.name+'</b><small>'+item.detail+'</small></div><span>'+gdText('Level '+item.level+'+')+'</span></li>').join('')+'</ul>':'<p>All game features are unlocked.</p>')+'</section></div>'+
   '<section class="progression-recent"><div><h2>'+gdText('Recent badges')+'</h2><a class="outline" href="#progression/achievements">'+gdText('All badges')+'</a></div>'+
   (recent.length?'<div class="progression-recent-grid">'+recent.map(stage=>{
    const item=achievementById(stage.id);
    const metal=materialFor(item,stage);
    return '<button type="button" data-achievement-badge="'+stage.id+'" aria-haspopup="dialog">'+badge(item,metal,true)+
     '<span><strong>'+item.name+'</strong><span class="achievement-stage-meta">'+difficulty(stage)+
     '<span class="achievement-stage-number">'+metal+' · Stage '+stage.stage+' of '+item.stageCount+'</span></span>'+rewards(stage,wallet)+'</span></button>';
   }).join('')+'</div>':'<p>Your first badge will appear here.</p>')+'</section>');
 }
 return {show,leave(){active=null;if(dialog.open)dialog.close();},setWallet(next){wallet=next;if(active)render();}};
}

export function setupAchievementBanners(sound,flights){
 const banner=document.createElement('a'),announcement=document.createElement('div');
 banner.className='achievement-toast';banner.href='#progression/achievements';banner.hidden=true;
 announcement.className='achievement-announcement';
 announcement.setAttribute('role','status');
 announcement.setAttribute('aria-atomic','true');
 if(typeof banner.showPopover==='function')banner.setAttribute('popover','manual');
 document.body.append(banner,announcement);
 const queue=[],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let seen=null,revision=-1,timer=0,opening=false,current=null,paid=0;
 const keyTickets=[];
 function hide(){
  clearTimeout(timer);timer=0;
  if(banner.hidePopover&&banner.matches(':popover-open'))banner.hidePopover();
  banner.hidden=true;current=null;
 }
 function exit(){
  banner.dataset.phase='exit';
  timer=setTimeout(()=>{hide();show();},reduced.matches?90:230);
 }
 function scheduleExit(){
  if(!current||banner.dataset.phase==='exit')return;
  clearTimeout(timer);
  if(banner.matches(':hover, :focus-within'))return;
  const end=current.since+(queue.length||keyTickets.length?1900:3700);
  timer=setTimeout(exit,Math.max(160,end-performance.now()));
 }
 function show(){
  if(current||opening||(!queue.length&&!keyTickets.length)||document.hidden)return;
  if(document.documentElement.dataset.levelUpPending||document.querySelector('[data-fusion-pending],#packReveal[open]'))return;
  const unlocked=queue.splice(0,keyTickets.length||queue.length>3?queue.length:1);
  const item=unlocked.reduce((best,stage)=>!best||stage.xp>best.xp?stage:best,null);
  const xp=unlocked.reduce((total,stage)=>total+stage.xp,0);
  const gems=unlocked.reduce((total,stage)=>total+(stage.gems||0),0);
  const tickets=keyTickets.splice(0),keys=tickets.reduce((sum,ticket)=>sum+ticket.units/10,0);
  const many=unlocked.length>1,label=many?unlocked.length+' achievement stages earned':item?'Achievement stage earned':'Achievement rewards';
  const showing=current={since:performance.now()};
  const icon=item?trophy:ico('demonKey');
  const detail=many?label:item?item.name+' · Stage '+item.stage+' / '+item.stageCount:compactStat(keys)+' Demon '+(keys===1?'Key':'Keys');
  banner.href='#progression/achievements'+(item&&!many?'/'+item.id:'');
  banner.innerHTML='<span class="achievement-toast-icon">'+icon+'</span><div><strong>'+
   gdText(item?'Congrats!':'Keys received')+'</strong><span class="achievement-toast-detail">'+gdText(detail)+'</span></div>'+ico('right');
  announcement.textContent=label+'. '+(item?item.name+', stage '+item.stage+'. ':'')+
   [xp?xp+' XP':'',keys?keys+' Demon '+(keys===1?'Key':'Keys'):'',gems?gems+' Gems':''].filter(Boolean).join(' and ')+' earned.';
  banner.toggleAttribute('data-key-payout',!item&&keys>0);
  banner.dataset.phase='enter';banner.hidden=false;
  if(banner.hasAttribute('popover'))banner.showPopover();
  if(tickets.length){
   const origin=banner.querySelector('.achievement-toast-icon');
   if(tickets.length===1)flights.launch(tickets[0],origin);
   else{
    for(const ticket of tickets)flights.settle(ticket);
    flights.launch(flights.reserve('demonKeys',keys),origin);
   }
  }
  sound.playGameReady('gdAchievement',{level:.88},()=>current===showing&&banner.dataset.phase==='enter');
  scheduleExit();
 }
 document.addEventListener('gdlb-achievements',event=>{
  const {earned,saveRevision,pending,keys,paid:totalPaid,initialKeys}=event.detail;
  if(!earned){
   seen=null;paid=0;revision=-1;queue.length=0;
   for(const ticket of keyTickets.splice(0))flights.settle(ticket);
   announcement.textContent='';hide();return;
  }
  if(saveRevision<revision)return;
  revision=saveRevision;opening=Boolean(pending);
  const credited=seen?Math.max(0,totalPaid-paid):initialKeys;
  paid=totalPaid;
  if(credited>0)keyTickets.push(flights.reserve('demonKeys',credited));
  flights.balance({demonKeys:keys});
  const now=new Set(Object.keys(earned));
  if(seen)for(const id of now){
   const item=achievementById(id);
   if(item&&!seen.has(id))queue.push(item);
  }
  seen=now;
  if(current&&(queue.length||keyTickets.length))scheduleExit();else show();
 });
 document.addEventListener('visibilitychange',show);
 document.addEventListener('gdlb-fusion-finished',show);
 document.addEventListener('close',event=>{if(event.target instanceof HTMLDialogElement)requestAnimationFrame(show);},true);
 for(const event of ['pointerenter','pointerleave','focusin','focusout'])banner.addEventListener(event,()=>requestAnimationFrame(scheduleExit));
 banner.addEventListener('click',()=>{hide();requestAnimationFrame(show);});
}
