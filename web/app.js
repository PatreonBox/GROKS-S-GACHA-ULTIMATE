import {levelRating,levelFaceMarkup} from './level-ratings.js';
import {compactStat} from './display-numbers.js';
import {createBoardFilter} from './board-filter.js';
import {levelImageSources,nextLevelImage} from './level-art.js';
import {gdText} from './gd-text.js';
import {cardFace,cardPrintSurface,indexCardModes} from './card-print.js';
import {impossibleCategory,impossibleCover} from './impossible-cards.js';
import {readWallet,pool as cardPool,difficulties as cardTiers} from './pack-engine.js';
import {statsFor} from './battle-engine.js';
import {cardMoveDetails} from './card-move-details.js';
import {cardStatIcon} from './card-frame.js';
import {cardGrowth} from './card-growth.js';
import {features} from './level-access.js';
import {trainingLabel} from './card-skills.js';
import {serialBadge} from './card-serials.js';
import {finishLabels} from './card-finishes.js';
import {stat as cardNum} from './card-economy.js';
import {ico,ratingLabel,ratingIcon} from './icons.js';
import {createPackRoom} from './pack-room.js';
import {createPackSound} from './pack-sound.js';
import {setupBackgroundMusic} from './background-music.js';
import {coinSaleReceipt,createRewardFlight} from './reward-flight.js';
import {createDailyRewards} from './daily-rewards.js';
import {tierNames, starTiers, readRoute, loadTier, browseTier} from './demon-tiers.js';
import {gameSession,gameCommand,setupGameAdmin} from './game-client.js';
import {createStarterTutorial} from './starter-tutorial.js';
import {createSectionGuides} from './game-introduction.js';
import {setGuideProgress} from './guide-progress.js';
import {playerBoard} from './player-board.js';
import {rankingRefresh} from './ranking-refresh.js';
import {sectionGuideId} from './section-guides.js';
import {setupLevelUps} from './level-up.js';
import {setupPlayerProgress} from './player-progress-view.js';
import {setupAchievementBanners} from './progression.js';
import {levelMarketDetails} from './trade-card-view.js';
import {cardRarity,indexCardRanks,rarityBadge} from './card-rarity.js';
import {discoveryTotals} from './data/discovery-index.js';
import {loadingMarkup} from './loading.js';
const $=id=>document.getElementById(id);
const difficultyFilter=createBoardFilter($('difficulty')),sortFilter=createBoardFilter($('sort'));
const gameArtwork='.game-card-art,.scene-shot,.arena-world,.chest-reveal canvas,.chest-fallback-box,.banner-chest,.rare-stage,.army-field canvas';
for(const name of ['contextmenu','dragstart']){
 document.addEventListener(name,event=>{
  if(event.target instanceof Element&&event.target.closest(gameArtwork))event.preventDefault();
 });
}
document.addEventListener('copy',event=>{
 if(document.activeElement?.closest('input,textarea,[contenteditable="true"]'))return;
 const node=getSelection()?.anchorNode;
 const element=node instanceof Element?node:node?.parentElement;
 if(element?.closest(gameArtwork))event.preventDefault();
});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>n==null?'—':Number(n).toLocaleString('en-US');
const small=n=>n==null?'—':compactStat(Number(n));
const faces={'Auto':'auto','Easy':'easy','Normal':'normal','Hard':'hard','Harder':'harder','Insane':'insane','Easy Demon':'demon-easy','Medium Demon':'demon-medium','Hard Demon':'demon-hard','Insane Demon':'demon-insane','Extreme Demon':'demon-extreme','Demon':'demon','Unrated':'unrated'};
function badge(d,format=esc,id=0,rank=0){
 const rating=levelRating(id,d,rank);
 const face=levelFaceMarkup(rating,'face')||'<img class="face" alt="" src="/assets/faces/'+(faces[d]||'unrated')+'.webp">';
 const detail=[rating.qualityName,rating.label,rating.tier?'GDDL tier '+rating.tier:''].filter(Boolean).join(' · ');
 return '<span class="badge" title="'+esc(detail)+'">'+face+format(rating.label||'Unrated')+'</span>';
}
const author=r=>r[2]||(+r[3]>0?'Player '+r[3]:'Creator unlisted');
function stored(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const raw=stored('gdlb.bookmarks',[]),saved=new Map((Array.isArray(raw)?raw:[]).filter(r=>Array.isArray(r)&&Number.isSafeInteger(r[0])).map(r=>[r[0],r]));
let activeTier='extreme';
const playerRanks=()=>section==='leaderboard'&&activeTier==='players';
const dailyRewardsPage=()=>section==='leaderboard'&&activeTier==='daily-rewards';
const isStarList=()=>section==='stars';
const isExtremeList=()=>section==='demons'&&activeTier==='extreme';
const isTierList=()=>section==='demons'&&activeTier!=='extreme';
let section='leaderboard',layout=stored('gdlb.view','list'),page=0,serial=0,timer,toastTimer,queryAbort,localWorker,offline=false,nextPage=null,cursors=[null],liveTotal=null;
let seed,localImages=new Set(),heroImages=new Set(),initialRows=[],rankRows=new Map(),demonRecords=[],demonLoading=null,current=[],currentDetails=null,statusMode='archive';
const pageSize=20, rowMap=new Map(),sourceDate='22 Nov 2026';
let arcade,guides,dailyRewards,tutorial;
const ranks=playerBoard($('podrows'),$('playersPage'),id=>localImages.has(id)?'/assets/shots/'+id+'.webp':'');
const isArchiveBoard=()=>section==='leaderboard'&&!playerRanks()&&!dailyRewardsPage();
const browsingLevels=()=>isArchiveBoard()||isStarList()||section==='demons';
const gameVisible=()=>Boolean(seed&&!$('gameMain').hidden);
const archiveRefresh=rankingRefresh(180_000,()=>gameVisible()&&isArchiveBoard(),refreshArchive);
const demonRefresh=rankingRefresh(180_000,()=>gameVisible()&&browsingLevels(),refreshDemons);
const sound=createPackSound();
setupBackgroundMusic(sound);
setupGameAdmin(sound);
sound.listenForUiTaps();
// Touch browsers can defer :active until release. Show the press as soon as the finger lands.
let pressedControl=null;
function releaseTouchControl(){
 pressedControl?.removeAttribute('data-touch-pressed');
 pressedControl=null;
}
document.addEventListener('pointerdown',event=>{
 if(event.pointerType!=='touch'||!event.isPrimary)return;
 releaseTouchControl();
 const button=event.target.closest?.('button:not(:disabled), a[href], a[data-level-locked]');
 if(!button||button.getAttribute('aria-disabled')==='true')return;
 pressedControl=button;
 button.setAttribute('data-touch-pressed','');
},{capture:true,passive:true});
for(const type of ['pointerup','pointercancel']){
 window.addEventListener(type,event=>{if(event.pointerType==='touch'&&event.isPrimary)releaseTouchControl();},{capture:true,passive:true});
}
window.addEventListener('blur',releaseTouchControl);

const rewardFlights=createRewardFlight();
document.addEventListener('gdlb-reward-claimed',event=>sound.claimReward(event.detail));
function paintSoundControl(){
 const button=$('gameSound');if(!button)return;
 button.innerHTML=ico(sound.enabled?'volume':'muted');
 button.title=sound.enabled?'Mute game audio':'Enable game audio';
 button.setAttribute('aria-label','Game audio');
 button.setAttribute('aria-pressed',String(sound.enabled));
}
document.addEventListener('gdlb-game-sound',paintSoundControl);
document.addEventListener('click',event=>{
 if(event.target.closest?.('#gameSound'))sound.toggle();
});
paintSoundControl();
setupPlayerProgress(sound);
setupLevelUps($('levelUp'),sound);
document.querySelectorAll('[data-gd-title], .headwrap nav .nav-label, .headwrap nav .nav-short').forEach(label=>{
 label.innerHTML=gdText(label.textContent);
});
setupAchievementBanners(sound,rewardFlights);
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=ico(i.dataset.icon));
function storeRows(rows){for(const r of rows)if(!r[15])rowMap.set(r[0],r)}
function announce(message,{coins}={}){
 const toast=document.querySelector('.toast'),sale=Number.isFinite(coins);
 toast.classList.toggle('is-coin-sale',sale);
 if(sale)toast.innerHTML=coinSaleReceipt(coins);
 else toast.textContent=message;
 toast.classList.add('on');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('on'),sale?2600:1600);
}
function shotSources(id,large,videoId){
 const local=localImages.has(id)?'/assets/shots/'+id+'.webp':'';
 const sources=levelImageSources(id,large?'high':'small',local);
 if(large&&heroImages.has(id))sources.unshift('/assets/shots/hero-'+id+'.avif');
 if(rankRows.has(id))sources.push('https://raw.githubusercontent.com/All-Rated-Extreme-Demon-List/Thumbnails/main/levels/full/'+id+'.webp');
 const video=videoId||(currentDetails?.[0]===id&&currentDetails[13])||current.find(r=>r[0]===id)?.[13]||rowMap.get(id)?.[13];
 const verification=video||rankRows.get(id)?.video?.match(/(?:[?&]v=|youtu\.be\/)([\w-]{11})(?:[&#?]|$)/)?.[1];
 if(verification)sources.push('https://i.ytimg.com/vi/'+verification+'/hqdefault.jpg');
 return sources;
}
function cover(id,large=false,video){
 const videoId=typeof video==='string'&&/^[\w-]{11}$/.test(video)?video:'';
 return '<span class="cover"><img alt="" loading="'+(large?'eager':'lazy')+'" decoding="async" data-shot="'+id+'" '+(large?'data-large ':'')+
  (videoId?'data-video="'+videoId+'" ':'')+'src="'+shotSources(id,large,videoId)[0]+'"></span>';
}
document.addEventListener('error',event=>{
 const image=event.target;
 if(!(image instanceof HTMLImageElement))return;
 if(image.hasAttribute('data-rank-art')){
  if(image.dataset.rankArt==='fallback')image.closest('.pvp-rank-cup').dataset.artMissing='';
  else{image.dataset.rankArt='fallback';image.src='/assets/ui/silver-trophy.webp';}
  return;
 }
 if(!image.dataset.shot)return;
 if(nextLevelImage(image,shotSources(Number(image.dataset.shot),image.hasAttribute('data-large'),image.dataset.video)))return;
 const slot=image.parentElement;
 if(slot?.classList.contains('cover')){slot.classList.add('missing');slot.textContent='No thumbnail'}
},true);
function savedBtn(id){const yes=saved.has(id);return '<button class="bookmark '+(yes?'set':'')+'" data-save="'+id+'" aria-label="'+(yes?'Remove saved level':'Save level')+'" aria-pressed="'+yes+'" title="'+(yes?'Remove saved level':'Save level')+'">'+ico(yes?'trash':'bookmark')+'</button>'}
function refreshSaves(){const n=saved.size,badge=$('saveCount');
 badge.hidden=!n;badge.innerHTML=n?gdText(n>99?'99+':n):'';
 badge.closest('[data-tab]').setAttribute('aria-label',n?'Saved, '+n+' levels':'Saved');
 document.querySelectorAll('[data-save]').forEach(b=>{let yes=saved.has(Number(b.dataset.save));if(b.classList.contains('bookmark')){if(b.classList.contains('set')!==yes)b.innerHTML=ico(yes?'trash':'bookmark');b.classList.toggle('set',yes);b.title=b.ariaLabel=yes?'Remove saved level':'Save level';b.setAttribute('aria-pressed',yes)}else b.innerHTML=ico(yes?'trash':'bookmark')+(yes?'Remove saved level':'Save level')})}
function toggle(id){const row=current.find(r=>r[0]===id)||rowMap.get(id)||saved.get(id);const r=row?.[15]?row.slice(0,11):row;if(!r)return;if(saved.has(id)){saved.delete(id);announce('Removed from saved levels')}else{saved.set(id,r);announce('Level saved')}write('gdlb.bookmarks',[...saved.values()]);refreshSaves();if(section==='saved')loadPage()}
function fromDemon(d){
 const old=rowMap.get(d.id)||saved.get(d.id),[player,downloads,likes,stars,length,coins]=d.stats||[0,null,null,10,'',null];
 const r=old?.slice()??[d.id,d.name,d.publisher||'',player,downloads,likes,'Extreme Demon',stars,length,coins,0];
 r[1]=d.name;if(d.publisher)r[2]=d.publisher;
 r[10]=d.status==='MainList'?d.position:0;
 return r;
}
async function demons(){
 if(demonRecords.length)return;
 if(!demonLoading)demonLoading=(async()=>{const r=await fetch('/data/demons.json');if(!r.ok)throw Error('Demon list unavailable');if(!demonRecords.length){demonRecords=await r.json();indexDemons()}})().catch(e=>{demonLoading=null;throw e});
 await demonLoading;
}
async function refreshDemons(){
 try{
  await demons().catch(()=>{});
  if(document.hidden)return;
  const response=await fetch('/api/demons',{signal:AbortSignal.timeout(12500)});
  if(!response.ok)return;
  const fresh=await response.json();
  if(!Array.isArray(fresh)||!fresh.some(d=>d.status==='MainList'&&d.position===1))return;
  const old=new Map(demonRecords.map(d=>[d.uuid,d]));
  demonRecords=fresh.map(d=>({...old.get(d.uuid),...d}));
  indexDemons();
  if(isExtremeList()&&gameVisible()&&!pageIsLoading())withBoardPosition(()=>drawDemons(boardFilters(),true));
 }catch{/* The current demon list stays visible until the next check. */}
}
const feature=$('demonFeature'),featureArt=feature.querySelector('.feature-art');
const featureName=feature.querySelector('.feature-name'),featureMeta=feature.querySelector('.feature-meta');
const featureSlider=feature.querySelector('.feature-slider'),featureDots=feature.querySelector('.feature-dots');
let extremeCount,featuredDemons=[],featureIndex=0;

function showFeatured(index){
 if(!featuredDemons.length)return;
 featureIndex=(index+featuredDemons.length)%featuredDemons.length;
 const demon=featuredDemons[featureIndex];
 if(featureArt.dataset.id!==String(demon.id)){
  featureArt.dataset.id=demon.id;
  featureArt.innerHTML=cover(demon.id,true);
 }
 featureName.parentElement.hidden=false;
 featureName.innerHTML=gdText(demon.name);
 featureName.dataset.open=demon.id;
 featureName.dataset.uuid=demon.uuid;
 featureMeta.innerHTML='<b class="feature-rank">'+gdText('#'+demon.position,'gold')+'</b>'+badge('Extreme Demon',gdText,demon.id,demon.position)+
  (demon.publisher?'<span class="feature-creator">'+gdText('by '+demon.publisher)+'</span>':'');
 [...featureDots.children].forEach((dot,i)=>{
  if(i===featureIndex)dot.setAttribute('aria-current','true');
  else dot.removeAttribute('aria-current');
 });
}

function updateFeatured(rows){
 if(rows.length===featuredDemons.length&&rows.every((d,i)=>{
  const old=featuredDemons[i];
  return d.uuid===old.uuid&&d.name===old.name&&d.position===old.position&&d.publisher===old.publisher;
 }))return;
 const shown=featuredDemons[featureIndex]?.uuid;
 featuredDemons=rows;
 const focusedDot=[...featureDots.children].indexOf(document.activeElement);
 featureDots.innerHTML=rows.map((d,i)=>'<button type="button" data-feature-index="'+i+'" aria-label="#'+d.position+' '+esc(d.name)+'"></button>').join('');
 featureSlider.hidden=rows.length<2;
 showFeatured(Math.max(0,rows.findIndex(d=>d.uuid===shown)));
 if(focusedDot>=0)featureDots.children[featureIndex]?.focus({preventScroll:true});
}

featureSlider.addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(button?.hasAttribute('data-feature-step'))showFeatured(featureIndex+Number(button.dataset.featureStep));
 else if(button?.hasAttribute('data-feature-index'))showFeatured(Number(button.dataset.featureIndex));
});
feature.addEventListener('keydown',event=>{
 if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
 event.preventDefault();
 showFeatured(featureIndex+(event.key==='ArrowLeft'?-1:1));
});

function indexDemons(){
 demonRecords.sort((a,b)=>(a.status==='MainList'?0:1)-(b.status==='MainList'?0:1)||a.position-b.position);
 rankRows.clear();
 for(const d of demonRecords){
  if(!rankRows.has(d.id)||(!d.twoPlayer&&d.status==='MainList'))rankRows.set(d.id,d);
 }
 indexCardModes(rankRows.values());
 const ranked=demonRecords.filter(d=>d.status==='MainList');
 extremeCount=ranked.length;
 const count=$('tierNav').querySelector('[data-extreme-count]');
 if(count)count.textContent=small(extremeCount)+' levels';
 updateFeatured(ranked.slice(0,5));
}
function drawTierNav(showLists) {
 const starNav=$('starNav');starNav.hidden=!showLists;
 if(!starNav.hidden){
  starNav.innerHTML=Object.entries(starTiers).map(([slug,tier])=>{
   const active=isStarList()&&activeTier===slug;
   const range=tier.stars.join('–');
   return '<a class="tier-link standard-'+slug+(active?' selected':'')+'" href="#stars/'+slug+'" '+(active?'aria-current="page"':'')+'><img src="/assets/faces/'+slug+'.webp" alt=""><span><strong>'+gdText(tier.name)+'</strong><small>'+range+' '+(range==='1'?'star':'stars')+'</small><small class="tier-level-count">'+small(discoveryTotals[tier.name])+' levels</small></span></a>';
  }).join('');
 }
 const nav=$('tierNav');nav.hidden=!showLists;
 if(nav.hidden)return;
 nav.innerHTML=Object.entries(tierNames).map(([slug, label])=>{
  const count=slug==='extreme'&&extremeCount!=null?extremeCount:seed.demonTiers[slug].count,active=section==='demons'&&activeTier===slug;
  return '<a class="tier-link '+slug+(active?' selected':'')+'" href="#demons/'+slug+'" '+(active?'aria-current="page"':'')+'><img src="/assets/faces/demon-'+slug+'.webp" alt=""><span><strong>'+gdText(label+' Demons')+'</strong><small'+(slug==='extreme'?' data-extreme-count':'')+'>'+(count==null?'Loading…':small(count)+' levels')+'</small></span></a>';
 }).join('');
}
const baseSorts=[['downloads','Most downloaded'],['likes','Most liked'],['newest','Newest ID'],['tier','Difficulty tier']];
function syncBattleRoute(){
 const active=arcade?.battleRoute;
 document.body.toggleAttribute('data-in-battle',Boolean(active));
 if(seed&&active&&location.hash!=='#'+active)setSection(location.hash.slice(1));
}
function setSection(route){
 const active=arcade?.battleRoute;
 document.body.toggleAttribute('data-in-battle',Boolean(active));
 if(active&&route!==active){
  window.history.replaceState(window.history.state,'','#'+active);
  if(section+'/'+activeTier===active)return;
  route=active;
 }
 const selected=readRoute(route);
 if(section!==selected.section||activeTier!==selected.tier)$('results').replaceChildren();
 section=selected.section;activeTier=selected.tier;
 clearTimeout(timer);
 const topSection=section==='stars'||section==='demons'?'leaderboard':section;
 document.querySelectorAll('.tab').forEach(b=>{b.classList.toggle('active',b.dataset.tab===topSection);if(b.dataset.tab===topSection)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const onMenu=browsingLevels(),onRewards=dailyRewardsPage();
 $('showcase').hidden=!onMenu;drawTierNav(onMenu);
 ranks.show(playerRanks()?'full':onMenu?'spotlight':null);
 archiveRefresh.schedule();demonRefresh.schedule();
 const inArcade=['gacha','battle','kingdom','trading','progression'].includes(section);
 document.querySelector('.board').hidden=inArcade||playerRanks()||onRewards;
 const blocked=arcade.page(section==='battle'?(activeTier==='arena'?'battle':activeTier):inArcade?activeTier:null,selected);
 dailyRewards.show(onRewards?'rewards':onMenu?'menu':null);
 guides.select(sectionGuideId(section,activeTier),{locked:Boolean(blocked)});
 arcade.activateAfkRewards();
 if(inArcade||playerRanks()||onRewards){serial++;queryAbort?.abort();return}
 $('boardTitle').innerHTML=gdText(isStarList()?starTiers[activeTier].name+' levels':section==='demons'?tierNames[activeTier]+' Demons':section==='saved'?'Saved levels':'Level leaderboard');
 $('search').value='';
 $('search').placeholder=section==='demons'?'Search '+activeTier+' demons or paste an ID…':'Search levels or paste an ID…';
 let filters,sorts,filterLabel;
 if(isStarList()){
  const stars=starTiers[activeTier].stars;
  filters=[['all','All star ratings'],...stars.map(n=>[String(n),n+(n===1?' star':' stars')])];
  filterLabel='Star rating';
  sorts=[['challenge','Community difficulty'],['downloads','Most downloaded'],['likes','Most liked'],['newest','Newest ID'],['name','Name A–Z']];
  if(seed.starSources[activeTier])sorts.splice(1,0,['star-list',activeTier==='insane'?'Hardest Insanes list':'Hardest Harders list']);
 }else if(isExtremeList()){
  filters=[['main','Main list'],['legacy','Legacy list']];filterLabel='List category';
  sorts=[['rank','AREDL rank'],['name','Name A–Z']];
 }else if(isTierList()){
  const meta=seed.demonTiers[activeTier];
  filters=[['all','All formats'],['classic','Classic'],['platformer','Platformer']];filterLabel='Level format';
  sorts=[['rating','GDDL difficulty'],['downloads','Most downloaded'],['likes','Most liked'],['name','Name A–Z'],['newest','Newest ID']];
  if(meta.ranked)sorts.splice(1,0,['placement',meta.rankSource+' placements']);
 }else{
  filters=[['All','All difficulties'],['All demons','All demons'],...Object.keys(faces).filter(x=>x!=='Demon').map(x=>[x,x])];
  sorts=baseSorts;filterLabel='Difficulty';
 }
 $('difficultyBox').hidden=isStarList()&&starTiers[activeTier].stars.length===1;
 difficultyFilter.setOptions(filters,filterLabel);
 sortFilter.setOptions(sorts,'Rank levels by');
 restart();
}
function restart(){page=0;cursors=[null];liveTotal=null;nextPage=null;offline=false;loadPage()}
function sourceLabel(t){$('sourceLabel').innerHTML=ico('database')+'<span>'+esc(t)+'</span>'}
function searching(v){if(v){$('pageJump').hidden=true;$('pageNum').hidden=false}$('results').setAttribute('aria-busy',String(v));$('nextPage').disabled=v||!nextPage;$('prevPage').disabled=v||page===0}
function metric(key,value){return '<span class="metric" title="'+esc(num(value))+'">'+ico(key)+small(value)+'</span>'}
function isStandardRating(row){return row[7]>0&&Object.hasOwn(starTiers,String(row[6]).toLowerCase())}
function rewardBadge(row){
 const count=row[7],moon=row[8]==='Platformer';
 const label=count+' '+(moon?'moon':'star')+(count===1?'':'s');
 return '<span class="reward '+(moon?'moons':'stars')+'" aria-label="'+label+'" title="'+label+'">'+ratingIcon(moon)+' '+count+'</span>';
}
function difficultyWithReward(row){
 return '<span class="difficulty-reward">'+badge(row[6],esc,row[0],row[10])+(isStandardRating(row)?rewardBadge(row):'')+'</span>';
}
function rowTitle(r){
 const note=isStarList()&&$('sort').value==='challenge'?(r[11]?' · Community tier '+r[11]:' · Unranked'):isTierList()?(r[8]==='Platformer'?' · Platformer':layout==='grid'&&r[11]!=null?' · Tier '+formatRating(r[11]):''):'';
 const mobile=layout==='list'&&isStandardRating(r)?'<span class="mobile-rating">'+(isStarList()?badge(r[6],esc,r[0],r[10]):difficultyWithReward(r))+'</span>':'';
 return '<span class="words"><span class="name">'+esc(r[1])+'</span><span class="author">by '+esc(author(r))+note+'</span>'+mobile+'</span>';
}
function formatRating(rating){return Number.isFinite(rating)?Number(rating.toFixed(2)).toLocaleString('en-US',{maximumFractionDigits:2}):'—'}
function render(rows,total,next,mode,extra='',ranks=[]){
 current=rows;storeRows(rows);statusMode=mode;nextPage=next;$('pageNum').textContent='Page '+small(page+1);searching(false);refreshSaves();
 const demon=isExtremeList(),tierList=isTierList(),isArchive=mode==='archive',isCached=mode==='index';$('retry').hidden=!isCached;
 sourceLabel(isStarList()?($('sort').value==='challenge'?'Community tiers':$('sort').value==='star-list'?'Community list':'GDHistory'):demon?'AREDL rankings':tierList?'GDHistory + GDDL':section==='saved'?'Saved on this device':isArchive?'GDHistory archive':'Bundled index');
 const jump=(section==='demons'||isStarList())&&total>pageSize;
 $('pageJump').hidden=!jump;$('pageNum').hidden=jump;
 if(jump){const pages=Math.ceil(total/pageSize);$('jumpNumber').max=pages;$('jumpNumber').value=page+1;$('pageTotal').textContent='of '+small(pages)}
 const label=total===null?'Browse levels':(isArchive?'≈ ':'')+small(total)+(section==='demons'?(total===1?' demon':' demons'):section==='saved'?' saved':total===1?' level':' levels');
 $('resultMeta').textContent=label+' · '+(extra|| (demon?($('sort').value==='rank'?'AREDL order':'Name order'):($('sort').value==='likes'?'Ranked by likes':$('sort').value==='newest'?'Newest ID first':$('sort').value==='tier'?'Hardest tier first · newest ID breaks ties':'Ranked by downloads')))+(isCached?' · Offline snapshot':'');
 $('results').className='';if(!rows.length){$('results').innerHTML='<div class="empty"><strong>'+(section==='saved'&&!saved.size?'No saved levels yet':'No matching levels')+'</strong><p>'+(section==='saved'&&!saved.size?'Bookmark a level to keep its thumbnail and stats here.':'Try another name, level ID, or difficulty.')+'</p><button class="outline" id="emptyAction">'+(section==='saved'&&!saved.size?'Browse levels':'Clear filters')+'</button></div>';$('emptyAction').onclick=()=>section==='saved'&&!saved.size?navigate('leaderboard'):setSection(section==='demons'||isStarList()?section+'/'+activeTier:section);return}
 function rank(r,i){if(isStarList()&&$('sort').value==='challenge'&&!r[11])return '—';if(isStarList()&&$('sort').value==='star-list')return '#'+small(r[12]);if(tierList&&$('sort').value==='rating'&&r[11]==null)return '—';if(tierList&&$('sort').value==='placement')return '#'+small(r[12]);if(tierList||isStarList())return '#'+small(ranks[i]);return demon?(currentDemonRows[i]?.status==='MainList'?'#'+small(currentDemonRows[i].position):'—'):'#'+small(page*pageSize+i+1)}
 function levelAttrs(r,i){return 'data-open="'+r[0]+'"'+(demon&&currentDemonRows[i]?' data-uuid="'+esc(currentDemonRows[i].uuid)+'"':'')}
 if(layout==='grid'){
  $('results').innerHTML='<div class="cards">'+rows.map((r,i)=>'<article class="gridcard"><button class="levelbtn" '+levelAttrs(r,i)+'>'+cover(r[0])+'<span class="cardrank">'+rank(r,i)+'</span>'+rowTitle(r)+'</button><div class="cardmeta">'+difficultyWithReward(r)+savedBtn(r[0])+'</div></article>').join('')+'</div>';return
 }
 const standard=isStarList();
 const columns=['Rank','Level','Difficulty',standard?'Stars':tierList?'GDDL tier':demon?'Points':'Downloads',standard||tierList?'Downloads':demon?'Mode':'Likes',''];
 const headers=columns.map(k=>'<th scope="col">'+k+'</th>').join('');
 const body=rows.map((row,i)=>{
  const record=demon?currentDemonRows[i]:null;
  const position=rank(row,i);
  const rating=standard?badge(row[6],esc,row[0],row[10]):difficultyWithReward(row);
  const firstStat=standard?rewardBadge(row):tierList?formatRating(row[11]):record?small(record.points):metric('downloads',row[4]);
  const secondStat=standard||tierList?metric('downloads',row[4]):record?(record.twoPlayer?'2-player':'Solo'):metric('likes',row[5]);
  return '<tr><td><span class="rank r'+position.slice(1)+'">'+position+'</span></td><td><button class="levelbtn" '+levelAttrs(row,i)+'>'+cover(row[0])+rowTitle(row)+'</button></td><td>'+rating+'</td><td>'+firstStat+'</td><td>'+secondStat+'</td><td>'+savedBtn(row[0])+'</td></tr>';
 }).join('');
 $('results').innerHTML='<div class="tablewrap"><table class="leveltable"><thead><tr>'+headers+'</tr></thead><tbody>'+body+'</tbody></table></div>';

}
let currentDemonRows=[],currentDemonTotal=0,workCounter=0;const waiting=new Map();
function indexed(q,diff,sort,p){
 if(!q&&diff==='All'&&sort==='downloads'&&p===0)return Promise.resolve({rows:initialRows.slice(0,20),total:seed.indexed,next:seed.indexed>20});
 if(!localWorker){localWorker=new Worker('/index-worker.js');localWorker.onmessage=({data})=>{const job=waiting.get(data.id);if(job){waiting.delete(data.id);data.error?job.reject():job.resolve(data)}};localWorker.onerror=()=>{for(const j of waiting.values())j.reject();waiting.clear();localWorker.terminate();localWorker=null}}
 return new Promise((resolve,reject)=>{const id=++workCounter;waiting.set(id,{resolve,reject});localWorker.postMessage({id,q,diff,sort,page:p})})
}
const boardFilters=()=>({q:$('search').value.trim(),diff:$('difficulty').value,s:$('sort').value});
const pageIsLoading=()=>$('results').getAttribute('aria-busy')==='true';
function drawDemons({q,diff,s},updating=false){
 const query=q.toLowerCase(),exact=/^\d+$/.test(q);
 const rows=demonRecords.filter(d=>(diff==='legacy'?d.status==='Legacy':d.status==='MainList')&&
  (!query||(exact?d.id===Number(q):(d.name+' '+(d.publisher||'')).toLowerCase().includes(query))));
 if(s==='name')rows.sort((a,b)=>a.name.localeCompare(b.name));
 page=Math.min(page,Math.max(0,Math.ceil(rows.length/pageSize)-1));
 const results=rows.slice(page*pageSize,(page+1)*pageSize),next=(page+1)*pageSize<rows.length;
 const cards=results.map(fromDemon);
 if(updating&&statusMode==='demons'&&rows.length===currentDemonTotal&&JSON.stringify(results)===JSON.stringify(currentDemonRows)&&JSON.stringify(cards)===JSON.stringify(current))return;
 currentDemonRows=results;currentDemonTotal=rows.length;
 render(cards,rows.length,next,'demons');
}
async function readArchive({q,diff,s},after,signal){
 const params=new URLSearchParams({q,difficulty:diff,sort:s});
 if(after)params.set('after',after);
 const timeout=AbortSignal.timeout(17_000);
 const response=await fetch('/api/levels?'+params,{signal:signal?AbortSignal.any([signal,timeout]):timeout});
 if(!response.ok)throw Error('archive');
 const data=await response.json();
 if(!Array.isArray(data.rows))throw Error('archive');
 return data;
}
function withBoardPosition(paint){
 const results=$('results'),active=document.activeElement;
 const focus=results.contains(active)?active:null,left=results.querySelector('.tablewrap')?.scrollLeft??0;
 paint();
 const table=results.querySelector('.tablewrap');
 if(table&&left)table.scrollLeft=left;
 if(!focus||focus.isConnected)return;
 const key=focus.dataset.open?'open':focus.dataset.save?'save':null;
 if(!key)return;
 const buttons=results.querySelectorAll('[data-'+key+']');
 [...buttons].find(button=>button.dataset[key]===focus.dataset[key]&&button.dataset.uuid===focus.dataset.uuid)?.focus({preventScroll:true});
}
async function refreshArchive(){
 if(pageIsLoading()||offline&&page)return;
 const revision=serial,requestedPage=page;
 try{
  const data=await readArchive(boardFilters(),cursors[requestedPage],queryAbort?.signal);
  if(revision!==serial||!isArchiveBoard()||!gameVisible())return;
  const total=requestedPage?liveTotal:data.total;
  if(statusMode==='archive'&&total===liveTotal&&data.next===nextPage&&JSON.stringify(data.rows)===JSON.stringify(current))return;
  offline=false;liveTotal=total;
  withBoardPosition(()=>render(data.rows,liveTotal,data.next,'archive'));
 }catch{/* Keep the last results visible during a temporary outage. */}
}
async function loadPage(){
 if(!seed)return;const n=++serial;queryAbort?.abort();queryAbort=new AbortController();
 const abort=queryAbort,filters=boardFilters(),{q,diff,s}=filters;
 if(isArchiveBoard())archiveRefresh.checked();
 searching(true);$('resultMeta').textContent='Searching…';$('retry').hidden=true;
 if(!$('results').querySelector('.game-loading'))$('results').innerHTML=loadingMarkup('Loading levels…');
 try{
  if(isStarList()){
   const rows=await loadTier(activeTier,'stars');
   if(n!==serial)return;
   const data=browseTier(rows,{query:q,stars:diff==='all'?null:Number(diff),sort:s,page,size:pageSize});
   const sorted={challenge:'Highest community tier first · same tier shares a rank', 'star-list':'Published list order',downloads:'Ranked by downloads',likes:'Ranked by likes',newest:'Newest ID first',name:'Name A–Z'}[s];
   const range=starTiers[activeTier].stars.join('–');
   const unit=diff==='all'?range:diff;
   render(data.rows,data.total,data.next,'stars',unit+(unit==='1'?' star':' stars')+' · '+sorted+' · '+seed.starDate,data.ranks);return;
  }
  if(isTierList()){
   const tier=activeTier,rows=await loadTier(tier);
   if(n!==serial)return;
   const meta=seed.demonTiers[tier];
   const pool=s==='placement'&&meta.placementExtras?.length?rows.concat(meta.placementExtras):rows;
   const data=browseTier(pool,{query:q,format:diff,sort:s,page,size:pageSize});
   const summary={rating:'Highest GDDL tier first',placement:meta.rankSource+' placements',downloads:'Ranked by downloads',likes:'Ranked by likes',newest:'Newest ID first',name:'Name A–Z'}[s];
   render(data.rows,data.total,data.next,'tier',summary+' · '+seed.demonTierDate,data.ranks);return;
  }
  if(isExtremeList()){await demons();if(n===serial)drawDemons(filters);return}
  if(section==='saved'){let arr=[...saved.values()].filter(r=>(diff==='All'||(diff==='All demons'?r[6].endsWith('Demon'):r[6]===diff))&&(!q||(/^\d+$/.test(q)?r[0]===Number(q):(r[1]+' '+author(r)).toLowerCase().includes(q.toLowerCase()))));const k=s==='downloads'?4:s==='likes'?5:0;const order=['Unrated','Auto','Easy','Normal','Hard','Harder','Insane','Demon','Easy Demon','Medium Demon','Hard Demon','Insane Demon','Extreme Demon'];arr.sort((a,b)=>s==='tier'?order.indexOf(b[6])-order.indexOf(a[6])||b[0]-a[0]:(b[k]??-Infinity)-(a[k]??-Infinity));page=Math.min(page,Math.max(0,Math.ceil(arr.length/20)-1));render(arr.slice(page*20,page*20+20),arr.length,(page+1)*20<arr.length,'saved');return}
  if(!offline){
   try{const data=await readArchive(filters,cursors[page],abort.signal);if(n!==serial)return;if(!page)liveTotal=data.total;render(data.rows,liveTotal,data.next,'archive');return}
   catch{if(n!==serial||abort.signal.aborted)return;offline=true;if(page){page=0;cursors=[null]}}
  }
  const data=await indexed(q,diff,s,page);if(n===serial)render(data.rows,data.total,data.next,'index')
 }catch{if(n!==serial)return;nextPage=null;searching(false);$('resultMeta').textContent='Levels could not load.';$('results').innerHTML='<div class="empty"><p>Could not load this list.</p><button class="outline" id="reload">'+ico('retry')+' Try again</button></div>';$('reload').onclick=restart}
}
function navigate(section){
 const route=section==='leaderboard'?'menu':section;
 if(location.hash==='#'+route)setSection(route);
 else location.hash=route;
}
const dlg=$('dialog');function openModal(){if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function showDetails(id,uuid,cardInfo){
 const d=(uuid&&demonRecords.find(x=>x.uuid===uuid))||rankRows.get(id)||(!demonRecords.length&&seed.podium.find(x=>x.id===id));
 const r=(isTierList()&&current.find(row=>row[0]===id&&row[15]))||(d&&uuid&&fromDemon(d))||rowMap.get(id)||saved.get(id)||(d&&fromDemon(d));if(!r)return;storeRows([r]);currentDetails=r;
 if(r[6]===impossibleCategory){showSecretDetails(r,cardInfo);return}
 const demonSlug=String(r[6]).toLowerCase().split(' ')[0];
 const tierLevel=r[6]===tierNames[demonSlug]+' Demon'&&demonSlug!=='extreme';
 const meta=r[15]?seed.demonTiers[r[15]]:tierLevel?seed.demonTiers[demonSlug]:null;
 if(tierLevel&&r.length<13){
  loadTier(demonSlug).then(rows=>{
   if(!dlg.open||currentDetails!==r)return;
   const match=rows.find(item=>item[0]===id);
   if(match){rowMap.set(id,[...r.slice(0,11),...match.slice(11)]);showDetails(id,uuid,cardInfo)}
  }).catch(()=>{});
 }
 const stats=[['Downloads',small(r[4]),num(r[4])],['Likes',small(r[5]),num(r[5])],[r[8]==='Platformer'?'Moons':'Stars',num(r[7])],['Length',r[8]||'—'],['Level ID',r[0]]];
 if(isStandardRating(r)&&r.length>=13){
  stats.push(['Community tier',r[11]?'Tier '+r[11]:'Unranked']);
  if(r[12])stats.push([r[6]==='Insane'?'Hardest Insanes':'Hardest Harders','#'+small(r[12])]);
 }
 if(r[6]==='Extreme Demon'&&!r[15])stats.push(['AREDL',d?.status==='MainList'?'#'+small(d.position):d?.status==='Legacy'?'Legacy':'—']);
 else if(tierLevel||r[15])stats.push(['GDDL tier',r[11]!=null?formatRating(r[11]):'Unscored']);
 if(meta?.rankSource&&r[12]>0)stats.push([meta.rankSource+' rank','#'+small(r[12])]);
 $('detail').innerHTML='<div class="detail-cover">'+cover(id,true)+'</div><div class="modalbody"><h2 id="modalTitle">'+esc(r[1])+'</h2><div class="modalmeta">'+badge(r[6],esc,r[0],r[10])+(cardTiers.includes(r[6])?rarityBadge(cardRarity(r)):'')+'<span>by '+esc(author(r))+'</span></div>'+(r[14]?'<p class="rank-note">'+esc(r[14])+'</p>':'')+'<div class="stats">'+stats.map(([k,v,exact])=>'<div class="stat"><small>'+k+'</small><strong'+(exact?' title="'+esc(exact)+'"':'')+'>'+(k==='Stars'||k==='Moons'?ratingLabel(r[7],k==='Moons'):esc(v))+'</strong></div>').join('')+'</div>'+(d?.tags?.length?'<div class="tags">'+d.tags.slice(0,8).map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':'')+'<div class="detailactions"><button class="primary" id="copyId">'+ico('copy')+'Copy level ID</button><button class="outline" data-save="'+id+'"></button><a class="outline" href="https://history.geometrydash.eu/level/'+id+'" target="_blank" rel="noopener">GDHistory '+ico('external')+'</a>'+(meta?.rankUrl&&r[12]>0?'<a class="outline" href="'+esc(meta.rankUrl)+'" target="_blank" rel="noopener">'+esc(meta.rankSource)+' '+ico('external')+'</a>':'')+(r[13]?'<a class="outline" href="https://www.youtube.com/watch?v='+esc(r[13])+'" target="_blank" rel="noopener">Watch verification '+ico('external')+'</a>':'')+'</div></div>';refreshSaves();openModal();
 if(cardTiers.includes(r[6]))levelBattleDetails(r,cardInfo);
 $('copyId').onclick=async()=>{try{await navigator.clipboard.writeText(String(id));$('copyId').innerHTML=ico('check')+'Copied'}catch{$('copyId').textContent='Level ID '+id}}
}
function levelBattleDetails(row,{serials,serial,odds,owned,finish=owned?.finish}={}){
 const id=row[0],detail=$('detail'),panel=document.createElement('div');
 if(section==='gacha')detail.querySelector('.detail-cover').insertAdjacentHTML('beforeend',cardPrintSurface(cardRarity(row)));
 detail.querySelector('.detailactions').before(panel);
 if(owned){
  const growth=cardGrowth(owned.training,row[6]),required=features.training.level;
  const actions=document.createElement('div');
  actions.className='detail-training-actions';
  if(growth.maxed)actions.textContent='Card level '+growth.level+' · Max level';
  else if(owned.playerLevel<required)actions.textContent='Card leveling unlocks at player level '+required+'.';
  else{
   const link=document.createElement('a');
   link.className='primary';
   link.href='#battle/training/'+id;
   link.textContent='Level up card';
   link.addEventListener('click',event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)dlg.close()});
   actions.append(link,document.createTextNode('Card level '+growth.level));
  }
  detail.querySelector('.modalmeta').after(actions);
 }
 levelMarketDetails(detail,id);
 const editions=serials?Object.entries(finishLabels).map(([key,label])=>serialBadge(serials[key],label)).join(''):serialBadge(serial);
 function draw(card,training){
  const base=statsFor(card,undefined,undefined,finish),s=statsFor(card,training,undefined,finish);
  const bonus=(base,gain,level)=>cardNum(base)+' base · +'+cardNum(gain)+' trained'+(level?' · +'+cardNum(level)+' leveled':'');
  panel.innerHTML='<section class="level-combat-stats"><h3>Battle stats'+(s.stage&&card[10]?' · '+esc(s.stage):'')+'</h3>'+
   '<p>'+esc(s.role)+' · Card Level '+s.level+'</p><div><span>'+cardStatIcon('hp')+' HP <b>'+cardNum(s.maxHp)+'</b><small>'+bonus(base.maxHp,s.hpGain,s.levelHp)+
   '</small></span><span>'+cardStatIcon('attack')+' Attack <b>'+cardNum(s.attack)+'</b><small>'+bonus(base.attack,s.attackGain,s.levelAttack)+'</small></span></div>'+
   (s.stage?'<p class="stat-ceiling">Maximum · '+cardNum(s.hpCap)+' HP · '+cardNum(s.attackCap)+' ATK</p>':'')+
   (training?'<p>'+trainingLabel(s.training)+'</p>':'')+
   (odds?'<p class="card-detail-odds">'+esc(odds)+'</p>':'')+
   (editions?'<div class="card-detail-editions">'+editions+'</div>':'')+'</section>'+
   cardMoveDetails({...s,id,name:card[1],difficulty:card[6]},esc);
 }
 draw(row,owned?.training);
 Promise.all([readWallet().catch(()=>null),row[6]==='Extreme Demon'?cardPool(row[6]).catch(()=>[]):[]]).then(([wallet,extremes])=>{
  if(!dlg.open||currentDetails!==row||!panel.isConnected)return;
  const canonical=extremes.find(x=>x[0]===id)||row;
  const training=owned?owned.training:wallet?.training?.[id];
  if(canonical!==row||training)draw(canonical,training);
 });
}
function showSecretDetails(row,cardInfo){
 const id=row[0],gdId=row[16];
 $('detail').innerHTML='<div class="detail-cover"><img class="shot" src="'+impossibleCover(id)+'" alt=""></div><div class="modalbody secret-detail">'+
  '<div class="sectionline"><span></span>SECRET VAULT · ILL #'+row[10]+'</div><h2 id="modalTitle">'+esc(row[1])+'</h2>'+
  '<div class="modalmeta"><img class="face" src="'+cardFace(impossibleCategory)+'" alt="">'+rarityBadge(cardRarity(row))+(row[2]?'<span>by '+esc(row[2])+'</span>':'')+'</div>'+
  '<div class="detailactions"><a class="outline" href="https://impossiblelevels.com/" target="_blank" rel="noopener">Impossible Levels List '+ico('external')+'</a>'+
  (gdId?'<a class="outline" href="https://history.geometrydash.eu/level/'+gdId+'" target="_blank" rel="noopener">Level ID '+gdId+' '+ico('external')+'</a>':'')+'</div></div>';
 openModal();
 levelBattleDetails(row,cardInfo);
}
function showCredits(){currentDetails=null;$('detail').innerHTML='<div class="modalbody aboutbody"><h2 id="modalTitle">'+gdText('Credits')+'</h2><p>GD Kingdom by Groks.</p><h3>Level leaderboard</h3><p>The live board searches GDHistory’s archive across all difficulties. Deleted entries are filtered out. A rank is the position in your current sort and filters. Downloads and likes are counts observed by the archive.</p><h3>Star levels</h3><p>The six lists collect classic rated levels from the archive. The default order uses play-tested tiers from the <a class="sourcelink" href="'+esc(seed.starSources.tiers)+'" target="_blank" rel="noopener">Underrated Non-Demons List</a>. Higher tiers come first. Levels in the same tier share a rank and appear alphabetically. Unranked levels follow. The selection prioritizes documented levels and includes popular levels at each star value.</p><p>The <a class="sourcelink" href="'+esc(seed.starSources.harder)+'" target="_blank" rel="noopener">Hardest Harders</a> and <a class="sourcelink" href="'+esc(seed.starSources.insane)+'" target="_blank" rel="noopener">Hardest Insanes</a> sorts show published positions for matching versions. Checked on '+seed.starDate+'.</p><h3>Demon lists</h3><p>Easy, Medium, Hard and Insane each have a full catalogue, including classic and platformer levels. The GDDL difficulty sort uses community average tiers, highest first. Entries awaiting a score follow the scored levels. Choose a community list under the sort menu for its top 150. A level’s in-game difficulty can differ from the list that ranks it. The four catalogues were checked on '+seed.demonTierDate+'.</p><h3>Extreme Demons</h3><p>AREDL ranks rated Extreme Demons by difficulty. Main-list ranks are preserved when filtering. Two-player variants have separate list entries.</p><h3>Thumbnails and availability</h3><p>Card fronts use community gameplay images. Demon backs feature the video uploader’s thumbnail. Extreme Demon verification videos come from AREDL. Other level videos come from the GD Demon Ladder, the community difficulty lists, GDDP and the Platformer Demonlist. A level without a submitted image shows “No thumbnail.”</p><h3>Gacha</h3><p>Each card rolls its difficulty first and draws a level within it. Higher-ranked Extreme Demons have lower individual odds. Each pack has its own difficulty odds, and your player level determines which difficulties are unlocked. The pack shop shows your odds with your current Luck. At maximum pack Luck each card gets the better of two difficulty rolls. The card index and merge station award gems. Every drawn card has a 1 in 50 Holo chance. Online saves keep your coins, gems, upgrades and cards on the server. The pack room uses edited paper, coin and arcade recordings from <a class="sourcelink" href="https://mixkit.co/free-sound-effects/" target="_blank" rel="noopener">Mixkit</a> under its <a class="sourcelink" href="https://mixkit.co/license/modal/sfxFree/" target="_blank" rel="noopener">Sound Effects Free License</a>. Pack icons, the gem and the gold secret coin use Geometry Dash artwork from <a class="sourcelink" href="https://github.com/tzt345/GDBrowser" target="_blank" rel="noopener">GDBrowser</a>.</p><p>Difficulty portraits use Demons in Between by Krintop and the GD Demon Ladder tier table.</p><h3>Backup index</h3><p>If the archive is unavailable, you can browse '+small(seed.indexed)+' indexed levels. This collection combines 2024–2026 releases with records refreshed on '+sourceDate+'. Saved levels stay in this browser.</p><p><a class="sourcelink" target="_blank" rel="noopener" href="https://history.geometrydash.eu/">GDHistory</a> · <a class="sourcelink" target="_blank" rel="noopener" href="https://aredl.net/">AREDL</a> · <a class="sourcelink" target="_blank" rel="noopener" href="https://gdladder.com/">GD Demon Ladder</a> · <a class="sourcelink" target="_blank" rel="noopener" href="https://levelthumbs.prevter.me/">Level Thumbnails</a> · <a class="sourcelink" target="_blank" rel="noopener" href="https://huggingface.co/datasets/yusp48/geometry-dash-levels">Level dataset</a> · <a class="sourcelink" target="_blank" rel="noopener" href="https://github.com/jozsefsallai/GDBrowser">Difficulty icons</a></p></div>';openModal()}
$('close').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
document.addEventListener('click',e=>{
 if(!e.target.closest('[data-level-locked]'))return;
 e.preventDefault();e.stopImmediatePropagation();
},true);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!seed)return;if(b.dataset.save){toggle(Number(b.dataset.save));return}if(b.dataset.open){showDetails(Number(b.dataset.open),b.dataset.uuid);return}if(b.dataset.tab)navigate(b.dataset.tab)});
$('profileCredits').onclick=()=>seed&&showCredits();
$('search').addEventListener('input',()=>{clearTimeout(timer);serial++;queryAbort?.abort();searching(true);timer=setTimeout(restart,260)});$('sort').onchange=$('retry').onclick=restart;
$('difficulty').onchange=()=>{
 if(isTierList()){
  const meta=seed.demonTiers[activeTier],platformer=$('difficulty').value==='platformer';
  sortFilter.setDisabled(value=>platformer&&((value==='rating'&&!meta.platformerScored)||(value==='placement'&&!meta.platformerRanked)),'downloads');
 }
 restart();
};
function changeLayout(l){layout=l;write('gdlb.view',l);for(const x of ['list','grid']){const sel=l===x,b=$(x+'View');b.classList.toggle('on',sel);b.setAttribute('aria-pressed',sel)}if(seed&&current.length)loadPage()}
$('listView').onclick=()=>changeLayout('list');$('gridView').onclick=()=>changeLayout('grid');
$('pageJump').onsubmit=event=>{
 event.preventDefault();
 if(!(section==='demons'||isStarList())||!$('pageJump').reportValidity())return;
 const target=$('jumpNumber').valueAsNumber;
 if(!Number.isInteger(target)||target<1||target>Number($('jumpNumber').max))return;
 page=target-1;loadPage();document.querySelector('.board').scrollIntoView({block:'start'});
};
function changePage(delta){if(delta>0&&!nextPage||page+delta<0)return;if(section==='leaderboard'&&!offline&&delta>0)cursors[page+1]=nextPage;page+=delta;loadPage();if(document.querySelector('.board').getBoundingClientRect().top<0)document.querySelector('.board').scrollIntoView({block:'start'})}
$('nextPage').onclick=()=>changePage(1);$('prevPage').onclick=()=>changePage(-1);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!dailyRewardsPage()&&!playerRanks()&&!['gacha','battle','kingdom','trading','progression'].includes(section)&&!document.querySelector('dialog[open]')&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();$('search').focus()}});
window.addEventListener('hashchange',()=>seed&&setSection(location.hash.slice(1)));
async function init(){try{const r=await fetch('/data/start.json');if(!r.ok)throw Error('init');seed=await r.json();localImages=new Set(seed.images);heroImages=new Set(seed.heroImages||seed.featured.map(x=>x.row[0]));initialRows=seed.top;storeRows(initialRows);storeRows(seed.featured.map(x=>x.row));storeRows([...saved.values()].filter(r=>!rowMap.has(r[0])));refreshSaves();changeLayout(layout==='grid'?'grid':'list');if(!location.hash||location.hash==='#leaderboard'){render(initialRows.slice(0,20),seed.indexed,true,'index');$('retry').hidden=true}setSection(location.hash.slice(1));demons().catch(()=>{})}catch{$('resultMeta').textContent='Could not open the index.';$('results').innerHTML='<button class="outline" id="retryInit">'+ico('retry')+' Retry</button>';$('retryInit').onclick=init}}
async function start(){
 $('gameAuthRetry').hidden=true;
 $('gameGateLoading').hidden=false;
 try{
  const session=await gameSession();
  if(session.banned||session.requiresSignIn&&!session.signedIn)return;
  const cardRanks=cardPool('Extreme Demon').then(indexCardRanks).catch(()=>{});
  setGuideProgress(session.wallet.guideSeen,id=>gameCommand('guide.seen',{id},null).catch(()=>{}));
  tutorial=createStarterTutorial({
   wallet:session.wallet,command:gameCommand,applyWallet:wallet=>arcade.applyWallet(wallet),announce
  });
  guides=createSectionGuides($('gameGuide'));
  arcade=createPackRoom({
   sound,rewards:rewardFlights,initialWallet:session.wallet,levelCover:cover,
   localCover:id=>localImages.has(id)?'/assets/shots/'+id+'.webp':'',
   openLevel:(row,cardInfo)=>{storeRows([row]);showDetails(row[0],undefined,cardInfo)},
   announce,onGuide:guides.select,onBattleChange:syncBattleRoute,onWallet:tutorial.update,
  });
  syncBattleRoute();
  dailyRewards=createDailyRewards({
   root:$('dailyRewards'),entry:$('dailyRewardsEntry'),applyWallet:arcade.applyWallet,openPull:arcade.openPull,rewards:rewardFlights
  });
  await Promise.all([arcade.mineReady,Promise.race([cardRanks,new Promise(resolve=>setTimeout(resolve,1500))])]);
  await init();tutorial.show();
 }catch(error){
  $('gameGateLoading').hidden=true;
  $('gameAuthError').textContent=error.message;
  $('gameAuthRetry').hidden=false;
 }
}
$('gameAuthRetry').onclick=start;
start();
