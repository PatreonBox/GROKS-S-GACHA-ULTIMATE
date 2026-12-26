import {luckForRoll} from './luck-setting.js';
import {ultraPerformance} from './render-quality.js';
import {chargeCardBack} from './card-flip-light.js';
import {paperScars} from './paper-scars.js';
import {openCardInspector} from './card-inspector.js';
import {conditionNames,copyCondition,combatProgress,leadCopy,editionOf,finishOf,favoriteCopies,isFavorite,isLocked} from './card-copies.js';
import {formatDrawOdds,compactStat,exactAmount,formatPackPrice} from './display-numbers.js';
import {cardImageSources,levelImageSources,nextLevelImage,thumbnailPath} from './level-art.js';
import {effectiveLuckLevel,effectiveLuckPercent} from './luck-setting.js';
import {gdText,setGdText} from './gd-text.js';
import {loadingMarkup} from './loading.js';
import {headerAmount,rewardOrigin} from './reward-flight.js';
import {cardStations,indexClaimLabel} from './card-stations.js';
import {extremeTable,extremeOdds,compareMergeStrength} from './card-economy.js';
import {upgradeBalance,packs,difficulties,cardCategories,oddsFor,mostLikelyDifficulty,extremeGroupShares,extremeReferenceTickets,coinPackCards,handFor,openingHandSize,openingHandOffset,comparePullRarity,inventoryOdds,readWallet,readCollection,buyPack,collectMineIncome,redeemCoinCode,onOtherTab,upgrades,quoteUpgrade,upgradePercent,bonusChance,purchaseUpgrade,orderedPull,pool} from './pack-engine.js';
import {ico} from './icons.js';
import {collectibleFront,frameTint,cardQuantity} from './card-frame.js';
import {firstCardSerial} from './card-serials.js';
import {protectedChestRarity} from './chest-motion.js';
import {pullTier,shareablePull} from './pull-rules.js';
import {sharePull} from './pull-share.js';
import {playRareReveal,prepareRareReveal} from './rare-reveal.js';
import {impossibleCategory,impossibleCover} from './impossible-cards.js';
import {antimatterPercent,holoPercent,bestFinish,finishClass,finishLabels} from './card-finishes.js';
import {findRemix} from './remixes.js';
import {createArmyRoom} from './army-room.js';
import {createBattleRoom} from './battle-room.js';
import {packArt,cardFace,cardBackMark,wrapper,mountPack,bindOpeningFollow,bindTurntable} from './pack-model.js';
import {coinPackPoster} from './coin-pack-tiers.js';
import {bindPackTear} from './pack-tear.js';
import {gachaResultSound} from './pack-sound.js';
import {packAmbience,packEffects,packBurst,packCards,packHand,moveOpenWrapper,drawFromWrapper,flipPackCard,cardExitFraction} from './pack-hand.js';

import {statsFor} from './battle-engine.js';
import {createCubeShop} from './cube-shop.js';
import {cubeCatalog,ownsCube} from './cube-catalog.js';
import {watchMineVisit} from './mine-visit.js';
import {createAfkRewards} from './afk-rewards.js';
import {createCoinMine} from './coin-mine.js';
import {createKingdom} from './kingdom.js';
import {createProgression} from './progression.js';
import {createTrading} from './trading.js';
import {packPlayerXp,packXpAllowance,packXpLimit,playerProgress} from './player-progression.js';
import {battleNavigation} from './battle-navigation.js';
import {featureLevel,features,hasKeptKingdom,packLevels} from './level-access.js';
import {dropAccess,nextRarityUnlockText} from './drop-access.js';
import {lockAttributes,lockBadge,lockedPage,setLevelLock,unlockIcon} from './level-lock.js';
import {machineOwned,mineCheckpointMs,mineEarnings,mineMachineLock,mineMachines,mineSkills,quoteMachine,quoteMineSkill} from './mine-economy.js';
import {createPvpRoom} from './pvp-room.js';
import {markGuide,newAreas,seenGuide} from './guide-progress.js';
import {gameCommand,gameRead,showAward,isGameOwner} from './game-client.js';
import {createDemonBannerRoom,demonKeyIcon,drawCost} from './demon-banner-room.js';
import {openChestReveal,prepareChestReveal} from './chest-reveal.js';
import {demonBanners,bannerPayment,maxBannerDraws} from './demon-banner.js';
import {packAvailability,packStockLimit} from './pack-stock.js';
import {roundCoins} from './coin-economy.js';
import {cardRarities,cardRarity,rarityBadge,rarityGroupLabel,currentCollectionCard,indexCardRanks} from './card-rarity.js';
import {createMergeStation} from './merge-station.js';
import {createMergeHistory} from './merge-history.js';
import {createGachaHistory,historyDate,openingTitle} from './gacha-history.js';
import {createGachaAnnouncements} from './gacha-announcements.js';

const byId=id=>document.getElementById(id);
const enc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=compactStat;
const pct=n=>(Math.abs(n)>=1000?compactStat(n):n.toLocaleString('en-US',{maximumFractionDigits:4}))+'%';
const rarityLabel=odds=>{
 const roll=odds.rank?(odds.category===impossibleCategory?'Vault #':'Rank #')+exactAmount(odds.rank):(odds.rarityLabel||odds.category);
 return odds.finish==='standard'?roll+(odds.rank?'':' roll'):roll+' + '+finishLabels[odds.finish];
};
const rollScope=odds=>odds.groupLabel?odds.groupLabel+(odds.finish==='standard'?'':' + '+finishLabels[odds.finish]):rarityLabel(odds);
function rollOddsText(odds){
 const adjusted=formatDrawOdds(odds.rollPercent??odds.percent);
 return Number.isFinite(odds.basePercent)?'Base '+formatDrawOdds(odds.basePercent)+' · Applied luck '+adjusted:'Recorded '+adjusted;
}
const gem='<img class="gd-gem" src="/assets/packs/gem.png" alt="">';
const coin='<img class="gd-coin" src="/assets/packs/coin.png" alt="">';
const faceIcon=label=>'<img class="p-face" src="'+cardFace(label)+'" alt="">';
const colors=p=>'--foil:'+p.color+';--ink:'+p.dark;
const setText=(sel,text)=>{const el=byId(sel);if(el)el.textContent=text};
const tabLinks=[['banners','Demon Banners','Banners','flame'],['shop','Coin Packs','Packs','coin'],['collection','My cards','Cards','grid'],['history','History','History','clock'],['index','Card index','Index','list'],['merge','Merge station','Merge','grid'],['mine','Coin mine','Mine','mine'],['upgrades','Upgrades','Upgrades','spark'],['cubes','Cube shop','Cubes','box'],['soon','Kingdom Plaza','Plaza','clock']];
const tabArt={banners:'/assets/faces/demon-hard.webp',collection:'/assets/ui/my-cards-backpack.webp',index:'/assets/ui/card-index-book.webp'};
const tabVisit=key=>'gacha-tab-'+key+'-1';
const plural=n=>n===1?'pack':'packs';

const collectionPageSize=6*5;

export function createPackRoom({localCover,levelCover,openLevel,announce,onGuide,sound,rewards,initialWallet,onBattleChange=()=>{},onWallet=()=>{}}){
 const root=byId('arcade'),reveal=byId('packReveal'),code=byId('coinCode');
 let pvpActive=Boolean(initialWallet?.activePvpMatch);
 const battleChanged=()=>queueMicrotask(onBattleChange);
 let view=null,wallet=null,selected=packs[0],quantity=1,busy=false,version=0,upgrading=false;
 let playerLevel=0,routeLocked=false,routeOptions;
 let cards=[],filter='',category='all',collectionPage=0,collectionSort='difficulty';
 let rarityPack='all',rankedPool=null,rarityLoading=null,rarityFailure=false;
 let run=null,packIndex=0,stage='closed',timers=[],animationId=0,activeRare=null,lastSoundedPull;
 let historicalPull=null,displayedPull=null,releaseTear=null,tearSound=null,openingHand=null;
 let previewModel=null,openingModel=null;
 const packRareSeen=new Set(),packFlipped=new Set();
 let batch=null;
 let chestRun=null,chestScene=null;
 let walletError='',refreshId=0,displayedCoins=-1,savingMine=null;
 let serverClockOffset=0,stockStamp='',stockSync=null;
 document.addEventListener('gdlb-pack-stock',event=>{stockSync=event.detail;updateStock(true);});
 let activity=null,activityKey='',activityRequest=0,activityRetryAt=0,acknowledging=0;
 const stopTimers=(keepRare=false)=>{
  animationId++;timers.forEach(clearTimeout);timers=[];
  releaseTear?.();releaseTear=null;openingHand?.cancel();openingHand=null;
  tearSound?.cancel();tearSound=null;
  openingModel?.dispose();openingModel=null;
  if(!keepRare){activeRare?.scene.close();activeRare=null;sound.stop({finishEffects:true})}
 };
 const later=(fn,ms)=>{const epoch=animationId;timers.push(setTimeout(()=>{if(epoch===animationId)fn()},ms))};
 for(const surface of [root,reveal]){
  for(const event of ['pointerdown','keydown','click'])surface.addEventListener(event,sound.unlock,true);
 }
 function speaker(){
  return '<button data-reveal-sound class="iconbtn" aria-label="Pack audio" aria-pressed="'+sound.enabled+'" title="'+(sound.enabled?'Mute pack audio':'Enable pack audio')+'">'+ico(sound.enabled?'volume':'muted')+'</button>';
 }
 function toggleSound(){
  sound.toggle();
  for(const el of document.querySelectorAll('[data-reveal-sound]')){
   el.setAttribute('aria-pressed',String(sound.enabled));el.title=sound.enabled?'Mute pack audio':'Enable pack audio';
   el.innerHTML=ico(sound.enabled?'volume':'muted');
  }
 }
 const previewLevels=new Map();
 const gachaArt=(id,size='high')=>levelImageSources(id,size,localCover(id));
 function prefetchHandArtwork(rows){
  for(const id of new Set(rows.map(row=>row[0]))){
   const image=new Image();
   image.src=cardImageSources(id,'high',localCover(id))[0];
  }
 }
 const coverSource=id=>impossibleCover(id)||localCover(id)||thumbnailPath(id,'small');
 const battle=createBattleRoom({root:byId('battleRoom'),sound,rewards,coverSource,enc,applyWallet,announce,onGuide});
 const multiplayer=createPvpRoom({root:byId('pvpRoom'),sound,coverSource,enc,getLevel:()=>playerLevel,getTraining:()=>wallet,
  onBattleChange:active=>{pvpActive=active;battleChanged()}});
 function battleRoute(){
  if(pvpActive||multiplayer.routeLocked)return 'battle/pvp';
  if(wallet?.battle?.status==='active')return wallet.battle.campaign?'battle/campaign':'battle/arena';
  if(army.routeLocked||wallet?.activeArmyRunId)return 'battle/army';
  return null;
 }
 const army=createArmyRoom({root:byId('armyRoom'),sound,coverSource,enc,getWallet:()=>wallet,applyWallet,rewards,onBattleChange:battleChanged});
 const stations=cardStations({enc,faceIcon,gem,card,levelCover,rewards,applyWallet,openLevel,announce});
 const mergeStation=createMergeStation({enc,gem,card,faceIcon,rewards,applyWallet,sound,announce});
 const mergeHistory=createMergeHistory({enc,gem,coverSource});
 const cubeRoot=document.createElement('section');
 cubeRoot.id='cubeShop';
 const cubes=createCubeShop({root:cubeRoot,applyWallet,sound,announce});
 const kingdom=createKingdom(byId('kingdomRoom'),sound,applyWallet,rewards);
 const progressionRoom=createProgression(root);
 const trade=createTrading(root,{coverSource,syncWallet:sync});
 const coinMine=createCoinMine({sound,rewards,applyWallet,announce,onCode:openCode});
 const afkRewards=createAfkRewards({applyWallet,rewards});
 let mineInitialized=false,visitGeneration=0;
 const keyLink=byId('demonKeyLink');
 keyLink.insertAdjacentHTML('afterbegin',demonKeyIcon);
 const banners=createDemonBannerRoom({sound,applyWallet,begin,gachaArt,onError:e=>failure(e)});
 const history=createGachaHistory({enc});
 const announcements=createGachaAnnouncements({enc,applyWallet});
 const locked=id=>!(id==='kingdom'&&hasKeptKingdom(wallet))&&playerLevel<featureLevel(id);
 const battleFeature=view=>view==='achievements'?'progression':view==='battle'?'arena':view;
 const routeIsLocked=view=>view!=='cubes'&&locked(battleFeature(view));
 const kingdomTab=byId('kingdomNew').closest('[data-tab]');
 const navLocks=[['kingdom',kingdomTab],['trading',byId('tradingTab')]];
 for(const [feature,control] of navLocks)control.insertAdjacentHTML('beforeend',lockBadge(featureLevel(feature),false));
 function paintNavLocks(){
  for(const [feature,control] of navLocks){
   const required=featureLevel(feature),name=features[feature].name;
   setLevelLock(control,required,locked(feature)?playerLevel:Math.max(required,playerLevel));
   control.setAttribute('aria-label',locked(feature)?'Locked until Level '+required:name);
   control.title=locked(feature)?'Requires Level '+required:'';
  }
 }
 const markKingdomNav=()=>{
  const badge=byId('kingdomNew'),visited=seenGuide(newAreas.kingdom)||locked('kingdom');
  badge.hidden=visited;
  if(visited)kingdomTab.removeAttribute('aria-describedby');
  else kingdomTab.setAttribute('aria-describedby',badge.id);
 };
 const failure=e=>announce(e?.message||'Could not save this change. Please try again.');
 function applyWallet(w,{pans=[]}={}){
  const first=!wallet,oldLuck=effectiveLuckLevel(wallet),previousLevel=playerLevel,keptKingdom=hasKeptKingdom(wallet);
  wallet=w;walletError='';refreshId++;
  if(typeof w.activePvpMatch==='boolean')pvpActive=w.activePvpMatch;
  if(Number.isFinite(w.kingdomClock))serverClockOffset=w.kingdomClock-Date.now();
  playerLevel=playerProgress(w.playerXp).level;
  const clans=root.querySelector('[data-community="clans"]');
  if(clans){
   clans.querySelector('small').textContent=clanStatus();
   clans.setAttribute('aria-label','Clans · '+clanStatus());
  }
  if(first||previousLevel!==playerLevel||keptKingdom!==hasKeptKingdom(wallet)){
   if(locked('bulk')&&quantity==='max')quantity=1;
   if(view==='shop'&&byId('buyPack')&&(previousLevel<featureLevel('bulk'))!==locked('bulk'))shop();
   paintNavLocks();
   markKingdomNav();
   setLevelLock(byId('walletLink'),featureLevel('mine'),playerLevel);
   setLevelLock(byId('gemLink'),featureLevel('upgrades'),playerLevel);
   if(view&&routeLocked!==routeIsLocked(view))page(view,routeOptions);
  }
  progressionRoom.setWallet(w);
  cubes.setWallet(w);
  kingdom.setWallet(w);
  if(view==='collection'&&collectionSort==='rarity'&&(oldLuck!==effectiveLuckLevel(w)||previousLevel!==playerLevel)&&byId('binderResults'))binder();
  if(first&&!routeLocked&&['index','vault'].includes(view))stations.show(view,w);
  mergeStation.setWallet(w);
  battle.setWallet(w);army.setWallet(w);battleChanged();
  coinMine.setWallet(w);afkRewards.setWallet(w);
  banners.setWallet(w);history.setWallet(w);
  const keys=w.demonKeys||0;
  const special=w.specialKeys||0;
  keyLink.title=exactAmount(keys)+' Demon Keys'+(special?' · '+exactAmount(special)+' Special Keys for Special chests':'');
  keyLink.setAttribute('aria-label',keyLink.title+'. Open Key Shop');
  refreshCoins(true,pans);
  byId('gemLink').title=exactAmount(w.gems)+' gems'+(locked('upgrades')?' · Upgrades at Level '+featureLevel('upgrades'):'');
  byId('gemLink').setAttribute('aria-label',byId('gemLink').title+(locked('upgrades')?'':'. Open Upgrades'));
  if(view==='upgrades'&&!routeLocked)renderUpgrades();
  if(view==='results')resultsPage();
  refreshActivity();onWallet(w);
 }
 function refreshCoins(force=false,pans=[]){
  if(!wallet)return;
  const coins=roundCoins(wallet.coins+(mineInitialized?mineEarnings(wallet).coins:0));
  if(!force&&coins===displayedCoins)return;
  const previous=displayedCoins<0?coins:displayedCoins;
  const gain=roundCoins(coins-previous);
  displayedCoins=coins;
  rewards.balance({coins,gems:wallet.gems,mana:wallet.kingdom?.mana||0,demonKeys:wallet.demonKeys||0});
  byId('walletLink').title=exactAmount(coins)+' coins'+(locked('mine')?' · Coin mine at Level '+featureLevel('mine'):'');
  byId('walletLink').setAttribute('aria-label',byId('walletLink').title+(locked('mine')?'':'. Open the coin mine'));
  coinMine.setCoins(coins,force?0:gain,mineInitialized);
  kingdom.setCoins(coins);
  if(pans.length)sound.coinReward(false,pans);
  if(view==='shop')updatePurchase();
  const mergeLink=root.querySelector('[data-merge-link]');
  if(mergeLink)setLevelLock(mergeLink,featureLevel('merge'),playerLevel);
  updateSectionAlerts();
 }
 async function sync(){
  const epoch=++refreshId;
  try{const w=await readWallet();if(epoch===refreshId)applyWallet(w)}
  catch{walletError='Your game save could not load. Reopen the page to try again.';if(view)announce(walletError)}
 }
 function checkpointMine(returning=false,awayMs=null,requestId){
  if(savingMine)return returning?savingMine.catch(()=>{}).then(()=>checkpointMine(true,awayMs,requestId)):savingMine;
  if(!wallet?.mine){mineInitialized=true;return Promise.resolve();}
  const epoch=++refreshId,visit=visitGeneration;
  const collect=returning?gameCommand('mine.return',{awayMs},null,{requestId}):collectMineIncome();
  savingMine=collect.then(async data=>{
   if(visit!==visitGeneration)return;
   mineInitialized=true;
   if(epoch===refreshId)applyWallet(data.wallet);else await sync();
   if(returning&&data.wallet.mine?.afk?.pending?.coins)afkRewards.returned();
  }).finally(()=>{savingMine=null;});
  return savingMine;
 }
 window.addEventListener('pageshow',event=>{if(event.persisted)sync()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&wallet)sync()});
 onOtherTab(event=>{
  sync();
  if(event.data==='mine')return;
  if(event.data==='trade')trade.refresh();
  if(view==='collection')loadCollection();
  if(!routeLocked&&['index','vault'].includes(view))readWallet().then(w=>{
   if(!routeLocked&&['index','vault'].includes(view))stations.show(view,w);
  }).catch(()=>{});
  if(['battle','campaign','training','arcade'].includes(view))battle.refreshCollection();
  if(view==='army')army.refreshCollection();
 });
 document.addEventListener('gdlb-admin-wallet',event=>{
  const changed=(event.detail.cardsRevision||0)!==(wallet?.cardsRevision||0);
  applyWallet(event.detail);
  if(!changed)return;
  if(view==='collection')loadCollection();
  if(!routeLocked&&['index','vault'].includes(view))stations.show(view,wallet);
  if(['battle','campaign','training','arcade'].includes(view))battle.refreshCollection();
  if(view==='army')army.refreshCollection();
  if(view==='pvp')multiplayer.refreshLobby();
 });
 document.addEventListener('gdlb-settings-wallet',event=>applyWallet(event.detail));
 window.addEventListener('pagehide',()=>{
  visitGeneration++;mineInitialized=false;
  closeChest();stopTimers();
  if(reveal.open)reveal.close();
 });
 setInterval(()=>{
  if(document.hidden)return;
  refreshCoins();
  refreshPackXp();
  if(view==='shop')updateStock();
  banners.tick();
  if(view==='merge'&&!routeLocked)mergeStation.tick();
  kingdom.tick();
  refreshActivity();
  if(mineInitialized&&wallet?.mine?.collectedAt&&Date.now()-wallet.mine.collectedAt>=mineCheckpointMs)checkpointMine().catch(()=>{});
 },1000);
 function sectionAlerts(){
  if(!wallet)return {};
  const canBuyMachine=mineMachines.some(machine=>!machineOwned(wallet.mine,machine.id)&&
   !mineMachineLock(wallet.mine,machine.id)&&quoteMachine({...wallet,coins:displayedCoins},machine.id).affordable);
  const canBuySkill=mineSkills.some(skill=>quoteMineSkill(wallet,skill.id,displayedCoins).affordable);
  return {
   collection:activity?.latest>(wallet.collectionSeenThrough||0)?'New cards':'',
   merge:activity?.mergeReady?'Merge ready':'',
   mine:canBuyMachine||canBuySkill?'Unlock ready':'',
   upgrades:Object.keys(upgrades).some(id=>quoteUpgrade(id,wallet[id]||0,upgradeBalance(wallet,id)).affordable)?'Upgrade ready':'',
   cubes:!locked('kingdom')&&cubeCatalog.some(cube=>cube.unlock==='mana'&&!ownsCube(wallet,cube.id)&&(wallet.kingdom?.mana||0)>=cube.price)?'Cube available':''
  };
 }
 function updateSectionAlerts(){
  const links=root.querySelectorAll('[data-gacha-tab]');
  if(!links.length)return;
  const alerts=sectionAlerts();
  for(const link of links){
   const key=link.dataset.gachaTab,unvisited=!seenGuide(tabVisit(key));
   const required=key==='cubes'?0:featureLevel(key),lockedTab=playerLevel<required;
   setLevelLock(link,required,playerLevel);
   const claims=key==='index'?(activity?.unclaimed||0):0;
   const notice=key==='index'?(claims?indexClaimLabel(claims):''):(alerts[key]||(unvisited?'New':''));
   const badge=link.querySelector('.gacha-tab-alert');
   const hidden=lockedTab||!notice||key!=='index'&&link.hasAttribute('aria-current');
   const label=link.querySelector('.nav-label .gd-text-label').textContent;
   link.setAttribute('aria-label',lockedTab?'Locked until Level '+required:hidden?label:label+' · '+notice);
   badge.hidden=hidden;
   badge.title=hidden?'':notice;
   badge.classList.toggle('first-flash',unvisited&&!hidden);
   if(unvisited&&!hidden)badge.textContent='!';else badge.textContent='';
  }
 }
 function refreshActivity(){
  if(!wallet||root.hidden||routeLocked||Date.now()<activityRetryAt||!root.querySelector('.arc-nav'))return;
  const battle=wallet.battle;
  const injured=Object.entries(wallet.injuries||{}).filter(([,until])=>until>Date.now()).map(([id])=>id);
  const key=[wallet.cardsRevision||0,battle?.status==='active'?battle.id:'',...injured].join('/');
  if(key===activityKey)return;
  activityKey=key;
  const request=++activityRequest;
  gameRead('gacha-activity').then(next=>{
   if(request!==activityRequest)return;
   activity=next;updateSectionAlerts();
  }).catch(()=>{if(request===activityRequest){activityKey='';activityRetryAt=Date.now()+15000;}});
 }
 const isEconomy=()=>['mine','upgrades','cubes','soon'].includes(view);
 function clanStatus(){
  return wallet?.clanBonus?'My clan':playerLevel<features.clans.level?'Lv '+playerLevel+' / '+features.clans.level:'Find a clan';
 }
 function sectionNav(){
  const economy=isEconomy(),category=economy?'economy':'gacha';
  const clanEntry='<button type="button" data-community="clans" aria-label="Clans · '+clanStatus()+'" aria-haspopup="dialog">'+
   '<img src="/community-art/shield.webp" alt=""><span class="clan-nav-title">'+gdText('Clans')+'</span><small>'+clanStatus()+'</small>'+
   '<img class="community-new" src="/community-art/new.png" alt="New"></button>';
  const links=tabLinks.filter(([id])=>['mine','upgrades','cubes','soon'].includes(id)===economy);
  return '<nav class="arc-nav" data-group="'+category+'" aria-label="'+(economy?'Economy':'Gacha')+' sections">'+links.map(([key,name,short,icon])=>(key==='soon'?clanEntry:'')+'<a data-gacha-tab="'+key+'" '+(view===key||view==='vault'&&key==='index'||['keys','banner-test'].includes(view)&&key==='banners'?'aria-current="page"':'')+' href="#'+category+(key==='banners'?'':key==='shop'?'/packs':'/'+key)+'"><span class="gacha-tab-art"><span class="gacha-tab-alert nav-alert" aria-hidden="true" hidden></span>'+(tabArt[key]?'<img class="unlock-icon" src="'+tabArt[key]+'" alt="">':features[key]?.art?unlockIcon(features[key]):ico(icon))+'</span><span class="nav-label">'+gdText(name)+'</span><span class="nav-short" aria-hidden="true">'+gdText(short)+'</span>'+
   (key!=='cubes'&&featureLevel(key)?lockBadge(featureLevel(key),locked(key)):'')+'</a>').join('')+'</nav>';
 }
 function page(next,options={}){
  previewModel?.dispose();previewModel=null;
  if(next!=='results')displayedPull=null;
  if(view!==next){closeChest();stopTimers();rewards.clear({keepKeys:true})}
  banners.leave();stations.leave();mergeStation.leave();mergeHistory.leave();coinMine.leave();trade.leave();progressionRoom.leave();history.leave();announcements.leave();
  historicalPull=null;version++;view=next;routeOptions=options;
  const progression=['progression','achievements'].includes(next),feature=battleFeature(next);
  routeLocked=routeIsLocked(next)&&battleRoute()!=='battle/'+(next==='battle'?'arena':next);
  const classic=['battle','campaign','training','arcade'].includes(next),combat=classic||next==='army'||next==='pvp',home=next==='kingdom',trading=next==='trading';
  root.hidden=!view||!routeLocked&&(combat||home);
  battle.show(classic&&!routeLocked,classic?next:undefined,options.trainingCard,options.activity);
  multiplayer.show(next==='pvp'&&!routeLocked);
  army.show(next==='army'&&!routeLocked);
  cubes.show(false);kingdom.show(home&&!routeLocked);
  if(home&&!routeLocked){markGuide(newAreas.kingdom);markKingdomNav()}
  if(reveal.open)reveal.close();
  if(trading){trade.show(routeLocked,options.trade,options.partner);return routeLocked;}
  if(progression){
   progressionRoom.show(next==='achievements'?'achievements':'overview',options.achievement);
   return false;
  }
  if(routeLocked){
   const heading=combat?'Battle mode':home?'Kingdom':isEconomy()?'Economy':'Gacha';
   root.innerHTML='<div class="arc-heading"><h1>'+gdText(heading)+'</h1>'+(!combat&&!home?'<div class="arc-nav-tools">'+sectionNav()+'</div>':'')+
    '</div>'+(combat?battleNavigation(next==='battle'?'battle':next,playerLevel):'')+lockedPage(features[feature],combat?'#battle':'#gacha');
   updateSectionAlerts();
   return true;
  }
  if(!view||combat||home)return;
  sound.preload();
  const destination=next==='vault'?'index':next;
  if(tabLinks.some(([key])=>key===destination))markGuide(tabVisit(destination));
  root.innerHTML='<div class="arc-heading"><h1>'+gdText(isEconomy()?'Economy':'Gacha')+'</h1><div class="arc-nav-tools">'+sectionNav()+'</div></div><div id="arcBody"></div>';
  if(['banners','keys','banner-test'].includes(view)){
   const owner=isGameOwner(),host=byId('arcBody');
   if(view==='keys')banners.show(host,view,wallet,owner);
   else{
    prepareChestReveal();sound.preloadChestEffects();
    host.innerHTML='<div class="demon-banner-layout"><div class="demon-banner-main"></div><div class="demon-banner-feed"></div></div>';
    const feed=host.querySelector('.demon-banner-feed');
    banners.show(host.querySelector('.demon-banner-main'),view,wallet,owner);
    announcements.show(feed);
    if(options.showAnnouncements)requestAnimationFrame(()=>{
     if(feed.isConnected)feed.scrollIntoView({block:'start'});
    });
   }
   if(view==='banner-test'&&owner)banners.openTest(options.testCategory);
  }
  if(['index','vault'].includes(view))stations.show(view,wallet);
  if(view==='merge')mergeStation.show(byId('arcBody'),wallet);
  if(view==='results'){root.innerHTML='<div id="arcBody"></div>';resultsPage();window.scrollTo(0,0)}
  if(view==='history'){
   const isMerge=options.historyKind==='merge';
   const host=byId('arcBody');
   host.innerHTML='<nav class="history-switch" aria-label="History type"><a href="#gacha/history" '+(!isMerge?'aria-current="page"':'')+'>'+ico('clock')+gdText('Gacha history')+'</a>'+
    '<a href="#gacha/history/merge" '+(isMerge?'aria-current="page"':'')+'>'+unlockIcon(features.merge)+gdText('Merge history')+'</a></nav><div class="history-content"></div>';
   const body=host.lastElementChild;
   if(isMerge)mergeHistory.show(body,options.mergeId);
   else if(options.opening)historyResults(body,options.opening);
   else history.show(body);
  }
  if(view==='shop'){
   sound.preparePackTear();
   if(options.pack)selected=packs.find(item=>item.id===options.pack)||selected;
   if(wallet?.tutorial?.phase==='tour'&&wallet.tutorial.step===5){selected=packs[0];quantity=1}
   shop();
  }
  if(view==='mine'){coinMine.show(byId('arcBody'),wallet);if(wallet)coinMine.setCoins(displayedCoins,0,mineInitialized)}
  if(view==='soon'){
   const stage=document.createElement('section');
   stage.className='economy-soon';stage.textContent='Opening Kingdom Plaza…';
   byId('arcBody').replaceChildren(stage);
   import('./plaza/economy.js').then(m=>{if(stage.isConnected)m.showPlaza(stage,sound)})
    .catch(()=>{stage.textContent='Could not load the Plaza. Reopen this tab to try again.'});
  }
  if(view==='cubes'){byId('arcBody').append(cubeRoot);cubes.show(true)}
  if(view==='upgrades'){sound.prepareGame('gdUpgrade');renderUpgrades()}
  if(view==='collection'){
   byId('arcBody').innerHTML='<section class="collection-binder gd-list-board" aria-labelledby="binderTitle"><div class="collection-head"><h2 id="binderTitle"><img src="/assets/ui/my-cards-backpack.webp" alt="">'+gdText('My cards')+'</h2><a class="outline" data-merge-link'+lockAttributes(featureLevel('merge'),playerLevel,'#gacha/merge')+'>'+unlockIcon(features.merge)+gdText('Merge duplicates')+lockBadge(featureLevel('merge'),locked('merge'))+'</a><span id="ownedTotal"></span></div><div class="collection-tools"><input id="cardSearch" type="search" placeholder="Search your cards" aria-label="Search your cards" maxlength="80"><select id="cardCategory" aria-label="Card difficulty"><option value="all">All difficulties</option>'+cardCategories.map(d=>'<option>'+d+'</option>').join('')+'</select><select id="cardSort" aria-label="Sort your cards"><option value="recent">Recently pulled</option><option value="difficulty">Hardest first</option><option value="rarity">Rarest first</option><option value="copies">Most copies</option><option value="favorites">Favorites only</option><option value="locked">Locked only</option></select><select id="rarityPack" aria-label="Pack used for rarity" hidden><option value="all">All packs equally</option>'+packs.map(p=>'<option value="'+p.id+'">'+p.name+' pack</option>').join('')+'</select></div><p id="rarityHint" class="rarity-hint" hidden>Odds are for the difficulty or Extreme Demon rank band. Foils include the finish roll. All packs averages unlocked packs.</p><div id="binderResults"></div></section>';
   byId('cardSearch').value=filter;byId('cardCategory').value=category;byId('cardSort').value=collectionSort;
   byId('rarityPack').value=rarityPack;
   byId('rarityPack').onchange=e=>{rarityPack=e.target.value;collectionPage=0;binder()};
   byId('cardSearch').oninput=e=>{filter=e.target.value;collectionPage=0;binder()};
   byId('cardCategory').onchange=e=>{category=e.target.value;collectionPage=0;binder()};
   byId('cardSort').onchange=e=>{collectionSort=e.target.value;collectionPage=0;rarityFailure=false;binder()};
   loadCollection();
  }
  updateSectionAlerts();refreshActivity();
  sync();
 }
 function shop(){
  previewModel?.dispose();
  const pack=selected;
  const shelf=packs.map(p=>{
   const needed=packLevels[p.id];
   return '<button class="pack-choice" data-choose="'+p.id+'" aria-pressed="'+(p===pack)+'"'+lockAttributes(needed,playerLevel)+
    ' style="'+colors(p)+'"><i class="pack-product-art"><img src="'+packArt(p)+'" alt=""></i><span><strong>'+gdText(p.name)+'</strong><small>'+coin+formatPackPrice(p.price)+'</small></span>'+
    (needed?lockBadge(needed,playerLevel<needed):'')+'</button>';
  }).join('');
  const quantityButtons=[1,10,...(locked('bulk')?[]:['max'])].map(q=>'<button type="button" data-qty="'+q+'">'+gdText(q==='max'?'Max':q+' '+plural(q))+' <small data-pack-size="'+q+'"></small></button>').join('');
  byId('arcBody').innerHTML='<div class="coin-pack-shop"><div class="pack-shelf" role="group" aria-label="Choose a gacha pack">'+shelf+'</div>'+
   '<div class="shop-display" style="'+colors(pack)+'"><div class="foil-stage" id="foilStage"><div class="pack-scene-caption" id="packSceneCaption" hidden></div><div class="package-float" id="previewPile">'+wrapper(pack,'preview')+'</div><div class="turn-handle" role="group" tabindex="0"></div><div class="turn-tools"><span>Drag to rotate</span><button type="button" class="outline" data-reset-view aria-label="Reset pack rotation">Reset view</button></div></div>'+
   '<div class="pack-info"><h2>'+gdText(pack.name+' Pack')+'</h2><p class="pack-range" id="packPeak"></p><p class="pack-stock-detail" id="packStockDetail" title="Refills 1 pack per minute online or every 10 minutes away."></p><div class="quantity-label">'+gdText('Packs per pull')+'</div><div class="qty-options" role="group" aria-label="Packs per pull">'+quantityButtons+'</div><button class="primary purchase" id="buyPack"></button><div class="buy-hint" id="buyHint" role="status"></div><div class="pack-xp">'+ico('playerXp')+' <b>+'+packPlayerXp(pack.id)+' XP</b> per eligible pack</div><p class="pack-xp-allowance" id="packXpAllowance" title="All pack tiers share this rolling 60-minute allowance."></p><div class="gem-return">'+formatDrawOdds(holoPercent)+' Holo · '+formatDrawOdds(antimatterPercent)+' Antimatter per card</div>'+(pack.id==='godly'?'<a class="vault-shop-link" href="#gacha/vault">??? Secret vault</a>':'')+'</div></div>'+
   '<div class="coin-odds-row"><section class="odds-panel" style="'+colors(pack)+'"><div class="odds-heading"><h3>'+gdText('Difficulty odds')+'</h3>'+(pack.id==='godly'?'<span>Impossible · 10 in 1 million per eligible card.</span>':'')+'<a id="luckStatus" class="luck-link" href="#economy/upgrades"></a></div><p class="drop-access-note" id="packDropAccess"></p><div class="odds-groups" id="oddsTable"></div><details class="rank-odds"><summary>Extreme Demon rarity odds</summary><div id="rankOdds"></div></details></section><div class="coin-pack-feed"></div></div></div>';
  announcements.show(byId('arcBody').querySelector('.coin-pack-feed'),true);
  previewModel=mountPack(byId('previewPile').firstElementChild,pack,'preview');
  stockStamp='';updatePurchase();bindTurntable(byId('foilStage'),'pack',(yaw,pitch)=>previewModel?.rotate(yaw,pitch));
 }
 function previewArtwork(stage,odds,category){
  if(stage.dataset.sceneTier===category)return;
  stage.dataset.sceneTier=category;
  const key=selected.id+'/'+category;
  if(!previewLevels.has(key)){
   const tiers=odds.filter(o=>o.weight>0&&o.category!==impossibleCategory).sort((a,b)=>b.weight-a.weight);
   const search=async()=>{
    for(const tier of tiers){
     const choices=(await pool(tier.category)).filter(row=>localCover(row[0]));
     if(choices.length)return choices[Math.floor(Math.random()*choices.length)];
    }
    return null;
   };
   previewLevels.set(key,search().catch(()=>{previewLevels.delete(key);return null;}));
  }
  previewLevels.get(key).then(row=>{
   if(!row||!stage.isConnected||stage.dataset.sceneTier!==category)return;
   const sources=gachaArt(row[0]),image=new Image();
   stage.style.setProperty('--pack-photo','url("'+localCover(row[0])+'")');
   image.onerror=()=>nextLevelImage(image,sources);
   image.onload=()=>{
    if(stage.isConnected&&stage.dataset.sceneTier===category)stage.style.setProperty('--pack-photo','url("'+image.src+'")');
   };
   image.src=sources[0];
   const caption=stage.querySelector('#packSceneCaption');
   caption.innerHTML=gdText(row[1].trim());
   caption.hidden=false;
  });
 }
 function renderOdds(){
  const table=byId('oddsTable'),luck=effectiveLuckLevel(wallet),override=wallet?.luckOverride;
  const stamp=[luck,override,playerLevel].join('/');
  if(table.dataset.rollOdds===stamp)return;
  table.dataset.rollOdds=stamp;
  const odds=oddsFor(selected,luck,{playerLevel,luckOverride:override}),raw=oddsFor(selected,0,{playerLevel}),peak=mostLikelyDifficulty(odds);
  const active=odds.filter(tier=>tier.weight>0);
  const range=active.length>1?active[0].category+' to '+active.at(-1).category:active[0].category;
  byId('packDropAccess').innerHTML=gdText(range+' · '+nextRarityUnlockText(playerLevel)+(dropAccess(playerLevel).fullList?'':' New tiers improve over four levels.'));
  table.dataset.peak=peak.category;
  previewArtwork(byId('foilStage'),odds,peak.category);
  const row=o=>'<tr><th scope="row">'+faceIcon(o.category)+' '+enc(o.category)+'</th><td>'+formatDrawOdds(raw[cardCategories.indexOf(o.category)].percent)+'</td><td>'+formatDrawOdds(o.percent)+'</td></tr>';
  const group=(label,rows)=>'<table class="pack-rate-table"><thead><tr><th>'+gdText(label)+'</th><th>'+gdText('Base')+'</th><th>'+gdText('Applied luck')+'</th></tr></thead><tbody>'+rows.map(row).join('')+'</tbody></table>';
  table.innerHTML=group('Star levels',odds.slice(0,6))+group('Demons',odds.slice(6));
  byId('packPeak').innerHTML='<span>Most likely</span> '+faceIcon(peak.category)+peak.category+' <b>'+formatDrawOdds(peak.percent)+'</b>';
  setText('luckStatus',override!=null?pct(override)+' reroll · testing':luck?pct(effectiveLuckPercent(wallet))+' Luck reroll':'No Luck reroll');
  const dest=byId('rankOdds');
  dest.closest('details').hidden=odds[10].weight===0;
  if(!odds[10].weight)return;
  const reference=extremeReferenceTickets();
  pool('Extreme Demon').then(rows=>{
   if(!dest?.isConnected||table.dataset.rollOdds!==stamp)return;
   const ranks=extremeTable(rows,undefined,playerLevel),first=ranks.top[0];
   const shares=extremeGroupShares(ranks,reference);
   const rankRow=(label,rate)=>'<tr><th>'+label+'</th><td>'+formatDrawOdds(rate(raw[10].percent))+'</td><td>'+formatDrawOdds(rate(odds[10].percent))+'</td></tr>';
   dest.innerHTML='<table class="pack-rate-table"><thead><tr><th>'+gdText('Rank or band')+'</th><th>'+gdText('Base')+'</th><th>'+gdText('Applied luck')+'</th></tr></thead><tbody>'+
    (first?rankRow('Exact #1 '+enc(first[1]),rate=>extremeOdds(1,ranks,rate,reference)):'')+
    cardRarities.filter(r=>shares[r.index]>0).reverse().map(r=>rankRow(r.label+' · '+rarityGroupLabel(r.index,'Extreme Demon').replace(/^Extreme Demon (?:· )?/,''),rate=>rate*shares[r.index])).join('')+'</tbody></table>';
  }).catch(()=>{if(dest?.isConnected)dest.textContent='Rank odds temporarily unavailable.'});

 }
 function renderUpgrades(restore){
  const body=byId('arcBody');if(!body)return;
  if(!wallet){body.innerHTML=loadingMarkup('Loading upgrades…');return}
  function panel(stars){
  const currency=stars?'Stars':'gems',symbol=stars?ico('star'):gem;
  const tiles=Object.entries(upgrades).filter(([,item])=>!!item.stars===stars).map(([key,item])=>{
   const level=Math.min(wallet[key]||0,item.max),maxed=level===item.max;
   const effectLabel=n=>pct(upgradePercent(key,n));
   const icon=stars?'/card-art/'+(key==='starHealth'?'heart':'sword')+'.webp':'/reward-media/'+(key==='luck'?'gacha-luck':'extra-card')+'.webp';
   const buttons=[[1,'Upgrade'],[10,'×10'],['max','Max']].map(([mode,label])=>{
    const {count,cost,affordable}=quoteUpgrade(key,level,upgradeBalance(wallet,key),mode);
    const title=(mode===1?label:'Upgrade '+label)+' · '+item.name+(count?' · '+count+' '+(count===1?'level':'levels')+' for '+exactAmount(cost)+' '+currency:' · '+(maxed?'Max level':'Not enough '+currency));
    return '<button type="button" class="primary sheet-control gd-sprite-button upgrade-buy" data-upgrade="'+key+'" data-upgrade-mode="'+mode+
     '" aria-label="'+title+'" title="'+title+'" '+(!affordable||upgrading?'disabled':'')+'>'+gdText(label)+
     (count?'<span class="upgrade-price">'+symbol+gdText(exactAmount(cost),'gold')+'</span>':'')+'</button>';
   }).join('');
   const next=maxed?'Max level':effectLabel(level+1);
   return '<article class="upgrade-card upgrade-'+key+' gd-reward-box" aria-labelledby="upgrade-'+key+'-title"><div class="upgrade-title">'+
    '<img src="'+icon+'" alt=""><div><h3 id="upgrade-'+key+'-title" tabindex="-1">'+gdText(item.name)+'</h3><small>'+
    gdText('Level '+number(level)+' / '+item.max)+'</small></div></div><p>'+gdText(stars?'+0.1% per level':'+0.25% per level · '+exactAmount(item.total)+' '+currency+' total')+'</p>'+
    '<div class="up-effect"><div><small>'+gdText(stars?(key==='starHealth'?'Health bonus':'Attack bonus'):key==='luck'?'Luck bonus':'Extra card odds')+'</small><strong>'+gdText(effectLabel(level),'gold')+'</strong></div>'+
    '<div><small>'+gdText(maxed?'Status':'Next level')+'</small><strong>'+gdText(next)+'</strong></div></div>'+
    '<div class="xp-track upgrade-meter" role="progressbar" aria-label="'+item.name+' level" aria-valuenow="'+level+'" aria-valuemin="0" aria-valuemax="'+item.max+
    '" style="--xp-fill:'+100*level/item.max+'%"><i></i></div><div class="gem-buy-actions">'+buttons+'</div></article>';
  }).join('');
  const prefix=stars?'star':'gem',amount=stars?wallet.kingdom?.stars||0:wallet.gems;
  return '<section class="upgrade-panel '+prefix+'-upgrades" aria-labelledby="'+prefix+'-upgrades-title" aria-busy="'+upgrading+'"><div class="upgrade-heading"><h2 id="'+prefix+'-upgrades-title">'+
   gdText(stars?'Star upgrades':'Gem upgrades')+'</h2><strong class="gem-balance">'+symbol+gdText(exactAmount(amount)+' '+currency,'gold')+'</strong></div>'+
   '<div class="upgrade-grid">'+tiles+'</div><p class="upgrade-help">'+(stars?'Earn Stars from <a href="#kingdom">Kingdom computers</a>. Spending keeps your lifetime total.':'Earn gems from the <a href="#gacha/index">card index</a> and <a href="#gacha/merge">merges</a>.')+'</p></section>';
  }
  body.innerHTML=panel(false)+panel(true);
  if(restore){
   const button=body.querySelector('[data-upgrade="'+restore.key+'"][data-upgrade-mode="'+restore.mode+'"]:enabled');
   (button||byId('upgrade-'+restore.key+'-title'))?.focus({preventScroll:true});
  }
 }
 async function upgrade(key,mode){
  if(!wallet||upgrading)return;
  const screen=version,expected=wallet[key]||0,focused=document.activeElement?.dataset.upgrade===key;
  sound.prepareGame('gdUpgrade');
  upgrading=true;renderUpgrades();
  try{
   const w=await purchaseUpgrade(key,expected,mode);
   applyWallet(w);
   sound.playGameReady('gdUpgrade',{level:.82});
   announce(upgrades[key].name+' reached level '+w[key]);
  }
  catch(e){failure(e);await sync()}
  finally{
   upgrading=false;
   if(view==='upgrades'&&!routeLocked)renderUpgrades(focused&&version===screen&&document.activeElement===document.body?{key,mode}:null);
  }
 }
 function refreshPackXp(){
  const label=byId('packXpAllowance');
  if(!label||!wallet)return;
  const now=Date.now(),{remaining,nextAt}=packXpAllowance(wallet,now);
  const wait=Math.ceil((nextAt-now)/60000);
  const message=remaining+' / '+packXpLimit+' XP-eligible packs left'+(nextAt?' · Next in '+wait+' min':' · Per hour');
  if(label.textContent!==message)label.textContent=message;
  label.dataset.depleted=String(remaining===0);
 }
 function updatePurchase(){
  const buy=byId('buyPack');if(!buy)return;
  refreshPackXp();
  for(const el of root.querySelectorAll('[data-choose]'))setLevelLock(el,packLevels[el.dataset.choose],playerLevel);
  setLevelLock(byId('luckStatus'),featureLevel('upgrades'),playerLevel);
  renderOdds();
  updateStock(true);
 }
 function updateStock(force=false){
  const buy=byId('buyPack');if(!buy)return;
  const now=Date.now()+serverClockOffset;
  const stock=stockSync&&stockSync.now>=(wallet?.kingdomClock||0)?stockSync:wallet;
  const availability=packAvailability(stock,now,!document.hidden&&navigator.onLine!==false);
  const time=Math.max(0,Math.ceil((availability.nextAt-now)/1000));
  const maximum=Math.min(availability.quantity,Math.floor(Math.max(0,displayedCoins)/selected.price));
  const count=quantity==='max'?maximum:quantity,bonus=bonusChance(wallet?.bonus||0)>0;
  const stamp=[availability.quantity,time,count,quantity,bonus,displayedCoins,busy,playerLevel,walletError].join('/');
  if(!force&&stamp===stockStamp)return;
  stockStamp=stamp;
  const countdown=Math.floor(time/60)+':'+String(time%60).padStart(2,'0');
  byId('packStockDetail').textContent=wallet?availability.quantity+' / '+packStockLimit+' shared packs · '+(time?'Next pack in '+countdown:'Stock full'):'';
  for(const label of root.querySelectorAll('[data-pack-size]')){
   const size=label.dataset.packSize==='max'?maximum:Number(label.dataset.packSize);
   label.textContent=coinPackCards*size+(bonus&&size?'–'+(coinPackCards+1)*size:'')+' cards';
  }
  const cost=count*selected.price;
  previewModel?.stack(Math.max(1,count));
  const requirement=packLevels[selected.id],lockedPack=playerLevel<requirement;
  for(const el of root.querySelectorAll('[data-qty]')){
   const size=el.dataset.qty==='max'?maximum:Number(el.dataset.qty);
   el.setAttribute('aria-pressed',String(el.dataset.qty===String(quantity)));
   el.disabled=busy||!wallet||lockedPack||!size||size>maximum;
  }
  buy.disabled=busy||!wallet||lockedPack||!count||count>availability.quantity||cost>displayedCoins;
  buy.innerHTML=busy?'Preparing cards…':lockedPack?lockBadge(requirement):
   '<b>'+gdText('Pull '+count+' '+plural(count))+'</b><span>'+coin+formatPackPrice(cost)+'</span>';
  byId('buyHint').innerHTML=walletError?enc(walletError):!wallet?'Loading wallet…':
   lockedPack?'Reach Level '+requirement+' for '+selected.name+' packs.':!availability.quantity?'Refills 1 pack per minute online or every 10 minutes away.':count>availability.quantity?'Wait for more stock or choose a smaller pull.':!count||cost>displayedCoins?'You need more coins. '+
    (locked('mine')?'Earn coins in Battle mode.':'<a href="#economy/mine">Visit the mine</a>'):'';
 }
 async function purchase(){
  if(busy||!wallet)return;
  if(playerLevel<packLevels[selected.id]||byId('buyPack')?.disabled)return;
  const visit=visitGeneration,screen=version;
  busy=true;updatePurchase();
  try{
   const {wallet:next,opening}=await buyPack(selected,quantity);
   applyWallet(next);
   if(view==='shop'&&version===screen&&visitGeneration===visit){begin(opening);sound.play('buy')}
  }
  catch(e){failure(e);await sync()}
  finally{busy=false;updatePurchase()}
 }
 function openCode(){
  code.innerHTML='<form id="codeForm"><div class="code-head"><h2 id="codeTitle">'+gdText('Enter code')+'</h2>'+
   '<button class="iconbtn sheet-control" type="button" data-cancel aria-label="Close">'+ico('x')+'</button></div>'+
   '<label for="codeValue">'+gdText('Code')+'</label><input id="codeValue" required type="text" autocomplete="off" autocapitalize="off" maxlength="32">'+
   (wallet?.tutorial?.phase==='tour'?'<p>Got a Discord code? Pop it in here! No code yet? Tap the X.</p>':'')+
   '<p id="codeFeedback" role="status"></p><button class="primary" type="submit">'+gdText('Redeem')+'</button></form>';
  if(!code.open)code.showModal();
  byId('codeValue').focus();
  code.querySelector('[data-cancel]').onclick=()=>{code.close();sound.playGameReady('gdQuit',{level:.62})};
  byId('codeForm').onsubmit=async e=>{
   e.preventDefault();
   const submit=e.currentTarget.querySelector('[type="submit"]');
   if(submit.disabled)return;
   submit.disabled=true;
   try{
    const {wallet:next,amount,gems=0,keys=0}=await redeemCoinCode(byId('codeValue').value);
    const prizes=[['coins',amount,'coins'],['gems',gems,'gems'],['demonKeys',keys,'Demon Keys']].filter(([,n])=>n>0);
    const tickets=prizes.map(([key,n])=>rewards.reserve(key,n));
    const origin=submit.getBoundingClientRect().width?rewardOrigin(submit):rewardOrigin(byId('walletLink'));
    applyWallet(next);code.close();
    for(const ticket of tickets)rewards.launch(ticket,origin,{front:true});
    announce('Code redeemed · '+prizes.map(([,n,label])=>'+'+number(n)+' '+label).join(' · '));
   }catch(error){if(submit.isConnected)setText('codeFeedback',error.message)}finally{submit.disabled=false}
  };
 }
 function binderCopy(record){
  const lead=leadCopy(record);
  const keys=collectionSort==='favorites'?favoriteCopies(record):collectionSort==='locked'?record.lockedCopies:null;
  return keys?.length&&!keys.includes(lead)?keys[0]:lead;
 }
 // A stack has one status in the header. Prefer the displayed print and let
 // clicking the icon open the protected duplicate without changing the active copy.
 function statusCopy(record,copy){
  if(!record?.lockedCopies?.length)return null;
  return isLocked(record,copy)?copy:favoriteCopies(record)[0]??record.lockedCopies[0];
 }
 function card(row,{copies=0,index=0,deal=false,bonus=false,fresh=false,finish='standard',holoCopies=0,antimatterCopies=0,drawChance=null,serial,serials,copy,paper,record,collection=false}={}){
  const [id,title,author]=row,diff=row[6],tier=cardCategories.indexOf(diff),secret=diff===impossibleCategory;
  const size=deal?'high':'small',shownFinish=copy?finishOf(copy):copies?bestFinish({holoCopies,antimatterCopies}):finish;
  const remix=findRemix(id),top=tier===10&&row[10]>0&&row[10]<=25;
  const key=record&&(copy||leadCopy(record));
  const marked=collection&&statusCopy(record,key);
  const combat=statsFor(row,key?combatProgress(record,wallet||{},key):undefined,undefined,shownFinish,key?copyCondition(record,key):paper?.condition);
  const holo=holoCopies>0||finish==='holo',antimatter=antimatterCopies>0||finish==='antimatter';
  const finishes=(holo||antimatter)?'<span class="finish-labels">'+
   (antimatter?'<span class="antimatter-label">'+ico('antimatter')+' Antimatter'+(antimatterCopies>1?' ×'+antimatterCopies:'')+'</span>':'')+
   (holo?'<span class="holo-label">'+ico('holo')+' Holo'+(holoCopies>1?' ×'+holoCopies:'')+'</span>':'')+'</span>':'';
  const condition=paper?.condition||0,damage=paperScars(paper,{cutGaps:Boolean(record)});
  const flags=(condition?'<span class="print-wear">'+conditionNames[condition]+'</span>':'')+cardQuantity(copies,'card-copies')+
   (bonus?'<span class="bonus-tag">'+gem+'Bonus</span>':'')+
   (remix&&remix.mark!=='SURF'&&remix.mark!=='GEO'?'<span class="remix-stamp" title="'+enc(remix.mark)+'" aria-label="'+enc(remix.mark)+'">'+ico('musicNote')+'</span>':'');
  const adjusted=drawChance?.rollPercent??drawChance?.percent;
  const oddsValue=Number.isFinite(adjusted)?formatDrawOdds(adjusted):'';
  const baseValue=Number.isFinite(drawChance?.basePercent)?formatDrawOdds(drawChance.basePercent):'';
  const oddsLabel=oddsValue?rollScope(drawChance)+' · '+rollOddsText(drawChance)+
   (Number.isFinite(drawChance.baseCardPercent)?' · This exact card · Base '+formatDrawOdds(drawChance.baseCardPercent)+
    ' · Applied luck '+formatDrawOdds(drawChance.adjustedCardPercent):
    drawChance.groupLabel&&drawChance.rank?' · '+rarityLabel(drawChance)+' '+formatDrawOdds(drawChance.percent):''):'';
  const odds=oddsValue?'<small class="draw-chance game-card-odds" title="'+enc(oddsLabel)+'">'+(baseValue?
   '<span>Base <b>'+baseValue+'</b></span><span>Applied luck <b>'+oddsValue+'</b></span>':'<span>Recorded <b>'+oddsValue+'</b></span>')+'</small>':'';
  const byline=author?'by '+author:secret?'Impossible Levels List':'by Unknown',rarity=cardRarity(row,Number.isInteger(drawChance?.drawIndex)?row[10]||0:undefined);
  const edition=copy?editionOf(copy):serial||firstCardSerial(serials?.[shownFinish]);
  return '<button type="button" class="level-card game-card collectible-card '+finishClass(shownFinish)+(secret?' impossible-card':'')+(top?' pinnacle-card':'')+
   (bonus?' bonus-card':'')+(fresh?' new-pull':'')+'" data-card="'+id+'"'+(serial?' data-serial="'+serial+'"':'')+' data-finish="'+shownFinish+'"'+
   damage.attrs+' data-card-rarity="'+rarity.id+'" style="--card-color:'+frameTint(diff)+';--order:'+index+';'+damage.cutout+'">'+
   (fresh?'<img class="new-sticker" src="/assets/ui/new-sticker.webp" alt="New">':'')+
   collectibleFront({id,title,byline:copies&&odds?'':byline,difficulty:diff,rank:row[10],stars:row[7],platformer:row[8]==='Platformer',
    protection:marked?(isFavorite(record,marked)?'star':'lock'):null,
    rarity,...combat,edition,artClass:'scene-shot',artSize:size,localCover:localCover(id),eager:deal,flags,finishes,odds,collection})+damage.art+'</button>';
 }
 function inspectCard(button,row,owned,fromStatus=false){
  sound.play('inspect');
  if(owned){
   if(Object.values(owned.prints||{}).some(print=>print.condition===3))sound.prepareSaleSound();
   const copy=binderCopy(owned);
   openCardInspector({record:owned,initialCopy:fromStatus?statusCopy(owned,copy):copy,wallet:()=>wallet,cover:localCover,sound,
    command:async(action,args,origin)=>{
     const sold=action==='card.sellRipped';
     let data;
     try{data=await gameCommand(action,args,undefined,{deferReward:sold});}
     catch(error){
      if(/collection changed|no longer in your collection/i.test(error.message)){
       const [latest,inventory]=await Promise.all([readWallet(),readCollection()]);
       cards=inventory.map(currentCollectionCard);applyWallet(latest);if(view==='collection')binder(args.id);
       error.latestCopy={wallet:latest,card:cards.find(c=>c.id===args.id)};
      }
      throw error;
     }
     const paid=sold?data.result.paid:0;
     const ticket=paid>0?rewards.reserve('coins',paid):null;
     applyWallet(data.wallet);
     if(sold)showAward({...data,reward:{...data.reward,coin:false}});
     if(ticket){
      sound.playSaleSound(false,origin?(origin.x/Math.max(1,innerWidth)-.5)*.9:0);
      rewards.launch(ticket,origin,{small:true,onLand:()=>sound.playSaleSound(true,.24)});
     }
     data.result.card=currentCollectionCard(data.result.card);
     cards=cards.map(c=>c.id===args.id?data.result.card:c).filter(c=>c.copies>0);
     if(view==='collection')binder(args.id);
     if(sold&&!data.result.card.copies)announce('Copy sold',{coins:paid});
     return data;
    },
    onDetails:(c,key)=>openLevel(c.row,{serials:c.serials,serial:editionOf(key),owned:{playerLevel,training:combatProgress(c,wallet,key),finish:finishOf(key)}})
   });
   return;
  }
  openLevel(row,{serials:owned?.serials,serial:Number(button.dataset.serial),odds:button.querySelector('.game-card-odds')?.title,finish:button.dataset.finish,
   owned:owned&&{playerLevel,training:combatProgress(owned,wallet||{},leadCopy(owned)),finish:finishOf(leadCopy(owned))}});
 }
 function observeArt(parent){
  const selector='img.scene-shot:not([data-card-artwork])';
  for(const img of parent.querySelectorAll(selector))if(img.complete&&img.naturalWidth)img.classList.add('ready');
  parent.addEventListener('load',e=>{if(e.target.matches?.(selector))e.target.classList.add('ready')},true);
  parent.addEventListener('error',e=>{
   const el=e.target;if(!el.matches?.(selector))return;
   if(!nextLevelImage(el,gachaArt(el.dataset.id,el.dataset.artSize||'small')))el.hidden=true;
  },true);
 }
 observeArt(root);observeArt(reveal);observeArt(byId('battleRoom'));
 async function loadCollection(){
  const stamp=++version;
  const results=byId('binderResults');
  if(!results.firstElementChild)results.innerHTML=loadingMarkup('Loading cards…');
  try{
   const data=await readCollection();
   if(data.some(c=>c.row[6]==='Extreme Demon')){
    // Share the catalog promise with boot and the detail dialog. Allow
    // offline snapshots if the catalog is temporarily unavailable.
    const rows=rankedPool||await pool('Extreme Demon').catch(()=>null);
    if(rows){rankedPool=rows;indexCardRanks(rows)}
   }
   if(stamp!==version||view!=='collection')return;
   cards=data.map(currentCollectionCard);binder();
   const through=cards.reduce((latest,card)=>Math.max(latest,card.last||0),0);
   if(through>Math.max(acknowledging,wallet?.collectionSeenThrough||0)){
    acknowledging=through;
    gameCommand('collection.seen',{through},null).then(({wallet:next})=>{
     if(wallet)wallet.collectionSeenThrough=Math.max(wallet.collectionSeenThrough||0,next.collectionSeenThrough);
     updateSectionAlerts();
    }).catch(()=>{}).finally(()=>{if(acknowledging===through)acknowledging=0;});
   }
  }catch(e){
   if(stamp!==version||view!=='collection')return;
   results.textContent=e.message;
   failure(e);
  }
 }
 function binder(changedCard){
  if(view!=='collection')return;
  const q=filter.trim().toLowerCase(),sorted=cards.filter(c=>(collectionSort!=='favorites'||favoriteCopies(c).length)&&(collectionSort!=='locked'||c.lockedCopies?.length)&&(category==='all'||c.row[6]===category)&&(!q||String(c.id)===q||c.row[1].toLowerCase().includes(q)||(c.row[2]||'').toLowerCase().includes(q)));
  const rarity=collectionSort==='rarity';
  const packPicker=byId('rarityPack');
  packPicker.hidden=!rarity;byId('rarityHint').hidden=!rarity;
  if(rarity){
   for(const option of packPicker.options)option.disabled=playerLevel<packLevels[option.value];
   if(playerLevel<packLevels[rarityPack])rarityPack='all';
   packPicker.value=rarityPack;
  }
  const chances=new Map();
  if(rarity&&sorted.length){
   if(!rankedPool){
    const result=byId('binderResults');
    if(rarityFailure){
     result.innerHTML='<p>Card odds could not load. <button class="outline" id="retryOdds">'+ico('retry')+' Try again</button></p>';
     byId('retryOdds').onclick=()=>{rarityFailure=false;binder()};return;
    }
    result.innerHTML=loadingMarkup('Loading card odds…');
    if(!rarityLoading)rarityLoading=pool('Extreme Demon')
     .then(rows=>{rankedPool=rows;indexCardRanks(rows);cards=cards.map(currentCollectionCard)}).catch(()=>{rarityFailure=true})
     .finally(()=>{rarityLoading=null;if(view==='collection')binder()});
    return;
   }
   const chance=inventoryOdds(rankedPool,rarityPack,effectiveLuckLevel(wallet),playerLevel,luckForRoll(wallet));
   for(const c of sorted)chances.set(c.id,{...chance(c),rarityIndex:cardRarity(c).index});
  }
  sorted.sort((a,b)=>(rarity?comparePullRarity(chances.get(a.id),chances.get(b.id)):collectionSort==='copies'?b.copies-a.copies:collectionSort==='difficulty'?compareMergeStrength(a.row,b.row,cardCategories):0)||b.last-a.last||a.id-b.id);
  const max=Math.max(0,Math.ceil(sorted.length/collectionPageSize)-1);collectionPage=Math.min(collectionPage,max);
  setGdText(byId('ownedTotal'),number(cards.length)+' unique · '+number(cards.reduce((n,c)=>n+c.copies,0))+' cards');
  const result=byId('binderResults'),visible=sorted.slice(collectionPage*collectionPageSize,(collectionPage+1)*collectionPageSize);
  const print=c=>{
   const copy=binderCopy(c);
   return card(c.row,{record:c,copy,paper:c.prints?.[copy],copies:c.copies,holoCopies:c.holoCopies||0,
    antimatterCopies:c.antimatterCopies||0,serials:c.serials,drawChance:rarity?chances.get(c.id):null,collection:true});
  };
  const paging=max?'<div class="paging"><button data-binder="-1" '+(collectionPage===0?'disabled':'')+'>'+ico('left')+' Previous</button><span>Page '+(collectionPage+1)+' of '+(max+1)+'</span><button data-binder="1" '+(collectionPage===max?'disabled':'')+'>Next '+ico('right')+'</button></div>':'';
  const gallery=result.querySelector('.card-gallery');
  if(changedCard&&gallery&&visible.length){
   const old=new Map([...gallery.children].map(node=>[Number(node.dataset.card),node]));
   for(const [i,c] of visible.entries()){
    let node=old.get(c.id);old.delete(c.id);
    if(!node||c.id===changedCard){
     const template=document.createElement('template');template.innerHTML=print(c);
     const fresh=template.content.firstElementChild;node?.replaceWith(fresh);node=fresh;
    }
    if(gallery.children[i]!==node)gallery.insertBefore(node,gallery.children[i]||null);
   }
   for(const node of old.values())node.remove();
   result.querySelector('.paging')?.remove();if(paging)gallery.insertAdjacentHTML('afterend',paging);
   return;
  }
  result.innerHTML=sorted.length?'<div class="card-gallery">'+visible.map(print).join('')+'</div>'+paging:'<div class="empty"><img class="collection-empty-art" src="/assets/ui/'+(cards.length?'search-lens':'my-cards-backpack')+'.webp" alt=""><strong>'+(cards.length?'No matching cards':'Your collection is empty')+'</strong><p>'+(cards.length?'Try another name or difficulty.':'Open a pack to collect your first level cards.')+'</p>'+(!cards.length?'<a class="primary" href="#gacha">Browse packs</a>':'')+'</div>';
 }
 let discoveryOpening;
 const isMystery=item=>discoveryOpening?.unknown.has(item.row[0])??Boolean(item.fresh);
 function discover(items){
  const opening=discoveryOpening;
  if(!opening)return;
  for(const item of items)opening.unknown.delete(item.row[0]);
  const fresh=items.filter(item=>item.fresh&&!opening.seen.has(item.drawIndex));
  if(!fresh.length)return;
  for(const item of fresh)opening.seen.add(item.drawIndex);
  sound.playGameReady('magicDing',{level:.64},()=>discoveryOpening===opening&&
   Boolean(chestRun?.pull.id===opening.id||run?.id===opening.id||view==='results'&&wallet?.lastPull?.id===opening.id));
 }
 function begin(pull){
  if(!pull)return;
  if(discoveryOpening?.id!==pull.id)discoveryOpening={id:pull.id,seen:new Set(),unknown:new Set(pull.newIds||[])};
  if(pull.newIds?.length)sound.prepareGame('magicDing');
  sound.prepareCardFaces(pull.rows.map(row=>row[6]),[
   ...(pull.holos?.length?['holo']:[]),...(pull.antimatters?.length?['antimatter']:[])
  ]);
  const best=pullCards(pull)[0];
  sound.prepareGachaResult(best?.rollPercent??best?.percent);
  if(pull.banner){beginChest(pull);return}
  run=pull;packIndex=0;stage='sealed';stopTimers();packRareSeen.clear();packFlipped.clear();batch=null;
  preparePullOdds(pull).then(()=>{
   if(run===pull)prepareRareReveal(pullCards(pull),sound,wallet?.rareRevealMinimum);
  });
  if(!reveal.open)reveal.showModal();drawReveal();
 }
 function closeChest(){
  if(!chestScene)return;
  chestRun=null;
  chestScene.close();chestScene=null;
  activeRare?.scene.close();activeRare=null;
 }
 function beginChest(pull){
  if(!pull?.rows.length)return;
  closeChest();stopTimers();prepareChestReveal();
  if(reveal.open)reveal.close();
  const opening={pull,index:0,seenRare:new Set(),seenCards:new Set(),bulk:false};
  chestRun=opening;
  drawChest(opening);
 }
 function unopenedChestCards(pull,index){
  const offset=openingHandOffset(pull,index);
  return pullCards(pull).filter(item=>item.drawIndex>=offset);
 }
 function drawChest(opening){
  const {pull,index,bulk,seenCards}=opening,remaining=pull.quantity-index;
  const hand=bulk?unopenedChestCards(pull,index):pullCards(pull,index);
  const cards=hand.map(item=>({get html(){return card(item.row,{deal:true,fresh:item.fresh,bonus:item.bonus,finish:item.finish,serial:item.serial,drawChance:item})},
   id:item.row[0],title:item.row[1],difficulty:item.row[6],rank:item.row[10],finish:item.finish,mystery:isMystery(item),rarity:cardRarity(item.row,item.row[10])}));
  prepareRareReveal(hand.slice(0,10),sound,wallet?.rareRevealMinimum);
  chestScene=openChestReveal({
   tier:pull.banner,cards,step:index+1,total:pull.quantity,bulkCount:bulk?remaining:1,sound,toggleSound,observeArt,
   initialFlipped:hand.flatMap((item,i)=>seenCards.has(item.drawIndex)?[i]:[]),
   starter:!!pull.starter,protectedDraws:hasProtectedDraw(pull,index),
   shouldPlayCutscene:i=>automaticRevealTier(hand[i]),
   onCard:async (i,source,cinematic)=>{
    const item=hand[i],scene=cinematic&&openRare(item,{source,pull});
    if(scene){opening.seenRare.add(item.drawIndex);await scene.done}
    else landPull(item,i,0);
    seenCards.add(item.drawIndex);
   },
   onOpenAll:!bulk&&remaining>1?()=>{
    chestScene.close();opening.bulk=true;drawChest(opening);
   }:undefined,
   onFlipAll:indices=>{
    for(const i of indices)seenCards.add(hand[i].drawIndex);
    landBatch(indices.map(i=>hand[i]));
   },
   advance:()=>advanceChest(opening,false),
   onSkip:()=>advanceChest(opening,true)
  });
 }
 async function advanceChest(opening,skip){
  if(opening!==chestRun)return;
  const {pull,index,bulk}=opening;
  if(!skip&&!bulk&&index+1<pull.quantity){
   chestScene.close();opening.index++;
   drawChest(opening);return;
  }
  if(skip){
   if(pull.starter||hasProtectedDraw(pull,index))return;
   const best=unopenedChestCards(pull,index).find(item=>{const tier=automaticRevealTier(item);return tier&&!tier.buildup&&!opening.seenCards.has(item.drawIndex)});
   if(best&&!opening.seenRare.has(best.drawIndex))await openRare(best,{pull})?.done;
  }
  if(opening!==chestRun)return;
  closeChest();showPullResults(pull);
 }
 function showPullResults(pull){
  displayedPull=pull;
  if(view==='results')resultsPage();else location.hash='#gacha/results';
 }
 function preparePullOdds(pull){
  if(pull.banner||pull.extremeShares||(pull.oddsVersion??1)<2||rankedPool||!pull.rows.some(row=>row[6]==='Extreme Demon'))return Promise.resolve();
  return pool('Extreme Demon').then(rows=>{rankedPool=rows}).catch(()=>{});
 }
 function pullCards(pull,packIndex=null){return orderedPull(pull,packIndex,rankedPool)}
 function landPull(item,index,pan){
  discover([item]);
  sound.land(item.row[6],item.tier,index,pan,item.bonus,item.row[10],item.difficultyPercent,item.row[0],item.finish);
 }
 function landBatch(items){
  const rarest=items[0];
  if(!rarest)return;
  discover(items);
  const finish=rarest.finish;
  sound.playBatchReveal(rarest.row[6],rarest.tier,rarest.row[10],finish);
 }
 const resultPull=()=>view==='results'?(displayedPull||wallet?.lastPull):view==='history'?historicalPull:null;
 function playResultSound(last,best){
  if(!best)return;
  const epoch=sound.generation;
  sound.playGameReady(gachaResultSound(best.rollPercent??best.percent),{level:.47},()=>
   resultPull()?.id===last.id&&sound.generation===epoch);
 }
 const protectedItem=item=>protectedChestRarity(cardRarity(item.row,item.row[10]).id);
 function hasProtectedDraw(pull,index,seen){
  const offset=openingHandOffset(pull,index);
  return pull.rows.some((row,i)=>i>=offset&&!seen?.has(i)&&protectedChestRarity(cardRarity(row,row[10]).id));
 }
 function automaticRevealTier(item){
  return pullTier(item,wallet?.rareRevealMinimum);
 }
 function rarestHighlight(pull){
  return pullCards(pull).find(item=>{const tier=automaticRevealTier(item);return tier&&!tier.buildup});
 }
 function openRare(item,{source,skipAll,pull}={}){
  const tier=automaticRevealTier(item);
  if(!tier||tier.buildup)return null;
  activeRare?.scene.close();sound.stop({finishEffects:true});
  const scene=playRareReveal({
   onShare:shareablePull(pull,item)?()=>sharePull(pull,item):null,
   tier,protectedReveal:protectedItem(item),mystery:isMystery(item),levelId:item.row[0],difficulty:item.row[6],rank:item.row[10]||0,finish:item.finish,source,onReveal:()=>discover([item]),
   cardHTML:card(item.row,{deal:true,fresh:item.fresh,bonus:item.bonus,finish:item.finish,serial:item.serial,drawChance:item}),
   title:item.row[1],odds:formatDrawOdds(item.rollPercent??item.percent),oddsLabel:rollScope(item)+' · '+
    (Number.isFinite(item.basePercent)?'Applied luck · Base '+formatDrawOdds(item.basePercent):'Recorded odds'),sound,toggleSound,observeArt,skipAll
  });
  activeRare={scene,drawIndex:item.drawIndex};
  scene.done.then(()=>{if(activeRare?.scene===scene)activeRare=null});
  return scene;
 }
 function resultsPage(){
  const body=byId('arcBody');if(!body)return;
  const last=resultPull();
  if(!last){body.innerHTML='<div class="bt-panel"><h2>Pull results</h2><p>'+(wallet?'Open a pack to see its cards here.':'Loading your pull…')+'</p><a class="outline" href="#gacha">Pack shop</a></div>';return}
  if(body.dataset.pull===last.id)return;body.dataset.pull=last.id;
  body.innerHTML=loadingMarkup('Loading pull results…');
  preparePullOdds(last).then(()=>{
   if(body.isConnected&&resultPull()?.id===last.id)renderResults(body,last);
  });
 }
 async function historyResults(body,id){
  body.innerHTML=loadingMarkup('Loading this opening…');
  try{
   const {opening,openedAt}=await gameRead('gacha-history',{opening:id},AbortSignal.timeout(12000));
   await preparePullOdds(opening);
   if(!body.isConnected)return;
   historicalPull=opening;
   renderResults(body,opening,{openedAt});
  }catch(error){
   if(!body.isConnected)return;
   body.innerHTML='<div class="empty"><p>'+enc(error.message)+'</p><button type="button" class="outline" data-result-retry>'+ico('retry')+' Try again</button> '+
    '<a class="outline" href="#gacha/history">Back to history</a></div>';
   body.querySelector('[data-result-retry]').onclick=()=>historyResults(body,id);
  }
 }
 function renderResults(body,last,historyEntry){
  const entries=pullCards(last),best=entries[0],counts=new Map();
  for(const item of entries)counts.set(item.row[6],(counts.get(item.row[6])||0)+1);
  const bonuses=entries.filter(item=>item.bonus).length;
  const banner=demonBanners[last.banner],unit=banner?'draw':'pack';
  const packCount=number(last.quantity)+' '+unit+(last.quantity===1?'':'s');
  const shopLink=last.dailyRewardDay?'#menu/daily-rewards':banner?'#gacha':'#gacha/packs';
  const bestRank=best?.tier===10&&best.row[10]?'#'+exactAmount(best.row[10])+' ':best?.tier>10?'ILL #'+exactAmount(best.row[10])+' ':'';
  const guarantees=(last.guarantees||[]).flatMap(({draw,tier})=>{
   const goal=cardRarities.find(rarity=>rarity.id===tier);
   const row=last.rows[openingHandOffset(last,draw)];
   return goal&&row?['<li>Draw '+number(draw+1)+' · <b>'+goal.label+'+ guarantee</b> · '+enc(row[1])+'</li>']:[];
  }).join('');
  const pack=packs.find(p=>p.id===last.packId);
  const emblem=banner?demonKeyIcon:pack?'<img src="'+packArt(pack)+'" alt="">':'';
  const rewards=[
   last.newIds?.length?'<strong>'+number(last.newIds.length)+' new '+(last.newIds.length===1?'level':'levels')+'</strong>':'',
   last.playerXpEarned?'<span>'+ico('playerXp')+' +'+number(last.playerXpEarned)+' player XP</span>':'',
   last.gemsEarned?'<span>'+gem+' +'+number(last.gemsEarned)+' gems</span>':'',
   last.holos?.length?'<span>'+ico('holo')+' '+number(last.holos.length)+' holo</span>':'',
   last.antimatters?.length?'<span class="antimatter-label">'+ico('antimatter')+' '+number(last.antimatters.length)+' Antimatter</span>':'',
   bonuses?'<span><img src="/reward-media/extra-card.webp" alt=""> +'+number(bonuses)+' bonus '+(bonuses===1?'card':'cards')+'</span>':''
  ].join('');
  const purchaseLevel=Number.isInteger(last.playerLevelAtPurchase)?'player level '+number(last.playerLevelAtPurchase)+' and ':'';
  const luckAtDraw=last.luckOverrideAtPurchase==null?'Luck level '+number(last.luckAtPurchase??0):pct(last.luckOverrideAtPurchase)+' testing Luck';
  const odds=last.starter?'Starter draws use their own odds. Luck and foil bonuses apply to regular draws.':(last.adminTest?'Test opening. ':'')+'Per card at '+purchaseLevel+luckAtDraw+'. '+
   (banner?(last.drawBaseGroupPercents?'Base and applied luck odds use the card’s difficulty or rank band. Select a card for its exact odds, including its focus or guarantee.':'This opening shows its originally recorded odds.'):'Base uses zero Luck. Ranked Extremes and vault cards use individual odds.')+' Foil odds include the finish roll.';
  body.innerHTML='<section class="brownbox result-sheet" aria-labelledby="pullResultTitle"><div class="result-scroll"><div class="result-content">'+
   '<div class="draw-summary"><header class="draw-heading"><div class="draw-emblem">'+emblem+'</div><div><p class="draw-source">'+
   enc(openingTitle(last))+(historyEntry?' · '+historyDate(historyEntry.openedAt):'')+'</p><h1 id="pullResultTitle" tabindex="-1">'+gdText('Opened '+packCount)+'</h1></div>'+
   '<p class="draw-total"><b>'+number(entries.length)+'</b><span>cards collected</span></p></header>'+
   (best?'<div class="draw-best">'+faceIcon(best.row[6])+'<div><span class="draw-best-label">'+gdText('Rarest pull','gold')+'</span><strong>'+
    gdText(bestRank+best.row[1])+'</strong></div><div class="draw-best-tier">'+rarityBadge(cardRarity(best.row,best.row[10]||0))+
    '<div class="result-odds"><span>'+enc(rollScope(best))+'</span>'+(best.percent>0?
     (!last.starter&&Number.isFinite(best.basePercent)?'<span>'+gdText('Base')+' '+formatDrawOdds(best.basePercent)+'</span>':'')+
     '<span>'+gdText(last.starter?'Starter odds':Number.isFinite(best.basePercent)?'Applied luck':'Recorded')+' '+formatDrawOdds(best.rollPercent??best.percent)+'</span>':'')+'</div></div></div>':'')+
   (rewards?'<p class="draw-rewards">'+rewards+'</p>':'')+
   '<div class="draw-details"><ul class="draw-counts" aria-label="Cards by difficulty">'+
   [...counts].map(([difficulty,count])=>'<li>'+faceIcon(difficulty)+enc(difficulty)+' <b>×'+number(count)+'</b></li>').join('')+'</ul>'+
   (guarantees?'<ul class="draw-guarantees" aria-label="Applied pity guarantees">'+guarantees+'</ul>':'')+
   (last.playerXpCappedPacks?'<p>'+number(last.playerXpCappedPacks)+' '+plural(last.playerXpCappedPacks)+' over the hourly XP limit.</p>':'')+
   '<p>'+odds+'</p></div></div><div class="result-card-grid"></div>'+
   (entries.length>30?'<div class="paging" aria-label="Pull results pages"><button type="button" data-result-prev>Previous cards</button><span role="status"></span><button type="button" data-result-next>Next cards</button></div>':'')+
   '</div></div><div class="result-actions"><a class="outline" href="#gacha/collection">'+gdText('My cards')+'</a><a class="'+(historyEntry?'primary':'outline')+'" href="#gacha/history">'+
   gdText(historyEntry?'Back to history':'Gacha history')+'</a>'+(historyEntry?'':'<a class="primary pull-continue" href="'+shopLink+'">'+gdText('Continue')+'</a>')+'</div></section>';
  if(banner&&!historyEntry&&!last.starter&&!last.adminTest&&wallet){
   const repeatCount=Math.min(last.quantity,maxBannerDraws(wallet,last.banner));
   if(repeatCount&&(playerLevel>=featureLevel('bulk')||[1,10].includes(repeatCount))){
    const again=document.createElement('button');
    again.type='button';again.className='primary repeat-draw';
    const cost=bannerPayment(wallet,last.banner,repeatCount);
    again.innerHTML=gdText('Draw '+repeatCount+' again')+drawCost(cost);
    const payment=[cost.specialKeyCost&&cost.specialKeyCost+' Special Keys',cost.keyCost&&cost.keyCost+' Demon Keys'].filter(Boolean).join(' and ');
    again.setAttribute('aria-label','Draw '+repeatCount+' '+banner.name+' again for '+payment);
    body.querySelector('.result-actions').prepend(again);
    again.onclick=async()=>{
     if(again.disabled||!again.isConnected||chestRun)return;
     again.disabled=true;
     try{
      const {wallet:next,opening}=await gameCommand('demon.pull',{banner:last.banner,quantity:repeatCount,
       ...(last.targetId?{targetId:last.targetId}:{})},'demon.pull');
      const inResults=again.isConnected&&view==='results';
      applyWallet(next);
      if(inResults&&view==='results'){sound.play('buy');begin(opening)}
     }catch(error){
      failure(error);await sync();
      if(again.isConnected)again.disabled=false;
     }
    };
   }
  }
  body.querySelector('#pullResultTitle').focus({preventScroll:true});
  const grid=body.querySelector('.result-card-grid');
  const previous=body.querySelector('[data-result-prev]'),next=body.querySelector('[data-result-next]');
  const pageSize=30,pages=Math.ceil(entries.length/pageSize);
  let page=0;
  function showPage(){
   const pageCards=entries.slice(page*pageSize,(page+1)*pageSize);
   grid.innerHTML=pageCards.map((item,i)=>{
    const print=card(item.row,{index:i,bonus:item.bonus,fresh:item.fresh,finish:item.finish,serial:item.serial,drawChance:item});
    return shareablePull(last,item)?'<div class="shared-print">'+print+
     '<button type="button" data-share-print="'+i+'" aria-label="Share pull · '+enc(item.row[1])+'">'+
     ico('copy')+gdText('Share pull')+'</button></div>':print;
   }).join('');
   for(const button of grid.querySelectorAll('[data-share-print]')){
    button.onclick=()=>sharePull(last,pageCards[Number(button.dataset.sharePrint)]);
   }
   const prints=grid.querySelectorAll('[data-card]');
   if(!historyEntry&&discoveryOpening?.id===last.id){
    pageCards.forEach((item,i)=>{
     if(item.fresh&&!discoveryOpening.seen.has(item.drawIndex))prints[i].dataset.discoveryFlash='';
    });
    discover(pageCards);
   }
   if(previous){
    previous.disabled=page===0;next.disabled=page+1===pages;
    previous.nextElementSibling.textContent='Page '+(page+1)+' of '+pages;
   }
  }
  if(previous){
   function changePage(step){
    page+=step;
    showPage();
    grid.querySelector('[data-card]')?.focus({preventScroll:true});
    grid.scrollIntoView({block:'start'});
   }
   previous.onclick=()=>changePage(-1);
   next.onclick=()=>changePage(1);
  }
  showPage();
  if(displayedPull===last&&lastSoundedPull!==last.id){lastSoundedPull=last.id;playResultSound(last,best);}
 }
 function revealActions(){
  if(batch){
   if(packFlipped.size===run.rows.length)return '<button type="button" class="primary" data-next>'+gdText('View results')+'</button>';
   return '';
  }
  if(stage!=='shown')return '';
  return '<button type="button" class="primary" data-next>'+gdText(packIndex+1===run.quantity?'View results':'Next pack')+'</button>';
 }
 function updateRevealActions(focus=false){
  const actions=reveal.querySelector('.reveal-actions');
  actions.innerHTML=revealActions();
  if(focus)actions.querySelector('[data-next]')?.focus({preventScroll:true});
 }
 function openingTools(){
  return '<div class="reveal-bar"><span>'+gdText('Pack opening')+'</span><div class="reveal-tools">'+
   (run.quantity>1&&!batch?'<button type="button" class="outline" data-tear-all>'+gdText('Tear all packs')+'</button>':'')+
   '<button type="button" class="outline" data-skip>'+gdText('Skip opening')+'</button>'+speaker()+'</div></div>';
 }
 function drawReveal(){
  const p=packs.find(x=>x.id===run.packId),remaining=run.quantity-packIndex,count=openingHandSize(run,packIndex);
  prefetchHandArtwork(handFor(run,packIndex));
  reveal.style.setProperty('--foil',p.color);reveal.style.setProperty('--ink',p.dark);
  reveal.innerHTML='<div class="opening-theater" data-pack-phase="sealed">'+packAmbience+packEffects+openingTools()+
   '<div class="opening-title"><h2 id="revealTitle">'+gdText(p.name+' Pack')+'</h2><p class="run-info">'+gdText('Pack '+(packIndex+1)+' of '+run.quantity+' · '+count+' cards')+'</p></div>'+
   '<div class="opening-arena"><div class="tear-scene"><button type="button" class="tear-target" data-tear aria-label="Peel open pack '+(packIndex+1)+'">'+wrapper(p)+
   '</button><span class="tear-caption" role="status">'+gdText('Tear from either edge or tap to open')+'</span></div></div>'+
   '<div class="reveal-actions"></div></div>';
  reveal.scrollTop=0;
  const target=reveal.querySelector('[data-tear]');
  target.focus({preventScroll:true});
  openingModel=mountPack(target.firstElementChild,p,'sealed',remaining,count);
  sound.preparePackTear();
  const ripping=tearSound=sound.createPackTearSound();
  const stopFollowing=bindOpeningFollow(target,openingModel,reduced);
  const sealHeight=parseFloat(target.firstElementChild.style.getPropertyValue('--lip'))/100;
  let lastSpark=0;
  const stopTear=bindPackTear(target,{reduced,onCut:ripping.advance,onPause:ripping.pause,onProgress:(left,right,fromRight,pull)=>{
   openingModel?.tear(left,right,fromRight,pull);
   const total=left+right;
   if(total-lastSpark<.12||total>=1)return;
   lastSpark=total;
   packBurst(target,{x:(fromRight?1-right:left)*.86+.07,y:sealHeight,count:4+Math.round(pull.force*4),spread:.43+pull.force*.29,
    windX:pull.sweep*.55,windY:-pull.rise*.65});
  },onStart:()=>{
   stopFollowing();
   stage='peeling';target.closest('.opening-theater').dataset.packPhase='peeling';
   reveal.querySelector('.tear-caption').innerHTML=gdText('Opening…');
  },onOpen:(pull,edge)=>{
   openingModel?.releaseSeal();
   packBurst(target,{x:edge*.86+.07,y:sealHeight,count:16+Math.round(pull.force*9),spread:.9+pull.force*.44,
    windX:pull.sweep*.65,windY:-pull.rise*.72-.2});
   dealPack(p);
  }});
  releaseTear=()=>{stopFollowing();stopTear()};
 }
 const reduced=()=>(ultraPerformance()||window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const printedItem=(item,i)=>({
  ...item,rarity:cardRarity(item.row,item.row[10]),mystery:isMystery(item),
  html:card(item.row,{index:i,deal:true,bonus:item.bonus,fresh:item.fresh,finish:item.finish,serial:item.serial,drawChance:item})
 });
 function mountOpeningHand(items,region,onFlipped){
  const active=run,epoch=animationId,slots=[...region.querySelectorAll('.pack-card')],animations=new Set();
  let waiting=false,cancelled=false;
  const current=()=>!cancelled&&epoch===animationId&&run===active&&reveal.open;
  const cancel=()=>{cancelled=true;for(const animation of animations)animation.cancel()};
  function track(animation){
   if(!animation)return null;
   animations.add(animation);
   animation.finished.then(()=>animations.delete(animation),()=>animations.delete(animation));
   return animation;
  }
  async function flip(i){
   const slot=slots[i],item=items[i];
   if(!current()||waiting||!slot?.hasAttribute('data-landed')||slot.hasAttribute('data-flipped'))return;
   const tier=automaticRevealTier(item),cinematic=tier&&!tier.buildup;
   waiting=true;
   const back=slot.querySelector('.pack-card-back');back.disabled=true;back.setAttribute('aria-hidden','true');
   const charge=track(chargeCardBack(slot,tier,reduced()));
   if(charge){
    await charge.finished.catch(()=>{});
    if(!current())return;
   }
   const face=slot.querySelector('.pack-card-front template');face.replaceWith(face.content);
   slot.dataset.flipped='';sound.play('inspect');
   const rotation=track(flipPackCard(slot,reduced()));
   async function revealFace(){
    if(!current())return;
    if(cinematic){
     await openRare(item,{source:slot,skipAll:()=>progress(true)})?.done;
     if(!current())return;
     packRareSeen.add(item.drawIndex);
    }else{
     packBurst(slot,{count:isMystery(item)?17:11,y:.44});
     const bounds=slot.getBoundingClientRect();
     const pan=Math.max(-.55,Math.min(.55,(bounds.left+bounds.width/2-reveal.getBoundingClientRect().left-reveal.clientWidth/2)/Math.max(160,reveal.clientWidth*.65)));
     landPull(item,i,pan);
    }
    packFlipped.add(item.drawIndex);
    for(const [index,other] of items.entries()){
     const otherSlot=slots[index];
     if(other.row[0]!==item.row[0]||otherSlot.hasAttribute('data-flipped'))continue;
     const back=otherSlot.querySelector('.pack-card-back');
     if(back.querySelector('[data-mystery]'))back.innerHTML=cardBackMark({id:other.row[0],difficulty:other.row[6],row:other.row,finish:other.finish},other.rarity);
    }
    waiting=false;
    slot.querySelector('.pack-card-front').inert=false;
    slot.querySelector('.level-card').dataset.foilRevealed='';
    onFlipped(item);
    const next=slots.find(card=>card.hasAttribute('data-landed')&&!card.hasAttribute('data-flipped'));
    const nextControl=next?.querySelector('.pack-card-back')||reveal.querySelector('[data-next]')||
     (batch&&(reveal.querySelector('[data-pack-page="1"]:enabled')||reveal.querySelector('.pack-used-list button:not([data-complete])')));
    nextControl?.focus({preventScroll:true});
   }
   if(rotation)rotation.finished.then(revealFace,revealFace);else void revealFace();
  }
  openingHand={flip,cancel,get waiting(){return waiting}};
  return {slots,current,track};
 }
 function dealPack(pack){
  const active=run,epoch=animationId;
  later(async ()=>{
   await preparePullOdds(active);
   if(epoch!==animationId||run!==active||!reveal.open)return;
   releaseTear?.();releaseTear=null;stage='dealing';
   const items=pullCards(active,packIndex),remaining=active.quantity-packIndex,reduceMotion=reduced();
   const arena=reveal.querySelector('.opening-arena'),origin=arena.querySelector('[data-tear]').getBoundingClientRect();
   arena.innerHTML=packHand(items.map(printedItem),wrapper(pack,'open'),remaining-1);
   openingModel?.dispose();openingModel=mountPack(arena.querySelector('.mesh-pack'),pack,'open',remaining,items.length);
   const theater=reveal.querySelector('.opening-theater'),pouch=arena.querySelector('.pack-pouch'),hint=arena.querySelector('.pack-hand-hint');
   theater.dataset.packPhase='dealing';
   let turned=0;
   const {slots,current,track}=mountOpeningHand(items,arena,()=>{
    turned++;
    if(turned===slots.length){
     stage='shown';theater.dataset.packPhase='shown';caption('All cards revealed');updateRevealActions(true);
    }else caption('Flip a card · '+turned+' / '+slots.length+' revealed');
   });
   function caption(label){hint.innerHTML=gdText(label);}
   function extract(i){
    if(!current())return;
    if(i===slots.length){
     for(const slot of slots){
      const scene=slot.querySelector('[data-back-scene]');
      if(scene)scene.replaceWith(scene.content);
      slot.dataset.landed='';slot.querySelector('.pack-card-back').disabled=false;
     }
     stage='choosing';theater.dataset.packPhase='choosing';caption('Flip a card · 0 / '+slots.length+' revealed');
     if(document.activeElement===document.body||document.activeElement===reveal)slots[0]?.querySelector('.pack-card-back').focus({preventScroll:true});
     return;
    }
    const slot=slots[i],sliding=track(drawFromWrapper(slot,pouch,reduceMotion));
    slot.removeAttribute('data-unseen');
    let mouthCleared=false;
    const clearMouth=()=>{
     if(mouthCleared||!current())return;
     mouthCleared=true;
     openingModel?.setCardsLeft(slots.length-i-1);
     const lip=parseFloat(pouch.firstElementChild.style.getPropertyValue('--lip'))/100;
     packBurst(pouch,{y:lip+.035,count:8,spread:.72});
    };
    if(sliding)later(clearMouth,sliding.effect.getTiming().duration*cardExitFraction);else clearMouth();
    if(!reduceMotion)sound.sweep(i,0);
    const place=()=>{clearMouth();delete slot.dataset.extracting;extract(i+1)};
    if(sliding){slot.dataset.extracting='';sliding.finished.then(place,place);}else place();
   }
   caption('Drawing cards…');
   const move=track(moveOpenWrapper(pouch,origin,reduceMotion));
   if(move)move.finished.then(()=>extract(0),()=>extract(0));else extract(0);
  },reduced()?0:445);
 }
 const batchPageSize=8;
 async function tearAllPacks(){
  if(!run||batch||run.quantity<2||['saving','finale','summary'].includes(stage))return;
  const active=run,pack=packs.find(item=>item.id===active.packId);
  stopTimers();stage='batch';
  tearSound=sound.createPackTearSound();tearSound.advance(1,.5,true);
  batch={filter:-1,page:0,groups:Array.from({length:active.quantity},()=>[])};
  const selection=batch;
  const shells=batch.groups.map((_,i)=>'<button type="button" data-pack-filter="'+i+'" aria-label="Opened pack '+(i+1)+'" aria-pressed="false">'+
   '<img src="'+coinPackPoster(pack.id)+'" style="--opened-top:'+(pack.id==='godly'?'18%':'8%')+'" loading="lazy" alt=""><span><b>Pack '+number(i+1)+'</b><small data-pack-progress="'+i+'"></small></span></button>').join('');
  reveal.innerHTML='<div class="opening-theater pack-batch" data-pack-phase="batch">'+packAmbience+packEffects+openingTools()+
   '<div class="opening-title"><h2 id="revealTitle">'+gdText(pack.name+' Packs')+'</h2><p class="run-info">'+gdText(active.quantity+' packs opened · '+active.rows.length+' cards')+'</p></div>'+
   '<div class="pack-batch-layout"><aside class="pack-used" aria-label="Opened packs"><h3>'+gdText('Opened packs')+'</h3>'+
   '<button type="button" class="outline" data-pack-filter="-1" aria-label="All opened packs" aria-pressed="true">'+gdText('All cards')+'</button>'+
   '<div class="pack-used-list">'+shells+'</div></aside>'+
   '<section class="pack-batch-deck" aria-label="Cards from opened packs"><div class="pack-batch-caption">'+
   '<p class="pack-hand-hint" role="status">'+gdText('Drawing cards…')+'</p><div class="paging" role="group" aria-label="Pack card pages">'+
   '<button type="button" class="outline" data-pack-page="-1" aria-label="Previous page" disabled>'+ico('left')+'</button><span data-pack-page-number aria-live="polite"></span>'+
   '<button type="button" class="outline" data-pack-page="1" aria-label="Next page" disabled>'+ico('right')+'</button></div></div>'+
   '<div class="pack-batch-cards"></div><div class="reveal-actions"></div></section></div></div>';
  reveal.scrollTop=0;
  await preparePullOdds(active);
  if(batch!==selection||run!==active||!reveal.open||stage!=='batch')return;
  const drawOrder=pullCards(active).sort((a,b)=>a.drawIndex-b.drawIndex);
  let offset=0;
  for(let i=0;i<selection.groups.length;i++){
   const end=offset+openingHandSize(active,i);
   selection.groups[i]=drawOrder.slice(offset,end).sort(comparePullRarity);offset=end;
  }
  selection.cards=selection.groups.flat();
  showBatchPage(true);
 }
 function paintBatch(){
  const hint=reveal.querySelector('.pack-batch .pack-hand-hint');
  hint.innerHTML=gdText(packFlipped.size===run.rows.length?'All cards revealed':'Flip a card · '+packFlipped.size+' / '+run.rows.length+' revealed');
  batch.groups.forEach((items,i)=>{
   const complete=items.reduce((count,item)=>count+Number(packFlipped.has(item.drawIndex)),0);
   const label=reveal.querySelector('[data-pack-progress="'+i+'"]');
   label.textContent=complete+' / '+items.length;
   const filter=label.closest('button');
   filter.toggleAttribute('data-complete',complete===items.length);
   filter.setAttribute('aria-label','Opened pack '+(i+1)+', '+complete+' of '+items.length+' cards revealed');
  });
  updateRevealActions(packFlipped.size===run.rows.length);
 }
 function showBatchPage(focus=false){
  if(!batch?.cards||openingHand?.waiting)return;
  openingHand?.cancel();
  const {filter,page,groups,cards}=batch,pool=filter<0?cards:groups[filter];
  const first=page*batchPageSize,pages=Math.ceil(pool.length/batchPageSize);
  const items=pool.slice(first,first+batchPageSize),region=reveal.querySelector('.pack-batch-cards');
  prefetchHandArtwork(items.filter(item=>!packFlipped.has(item.drawIndex)).map(item=>item.row));
  region.innerHTML=packCards(items.map(printedItem),{flipped:packFlipped});
  mountOpeningHand(items,region,paintBatch);paintBatch();
  reveal.querySelector('[data-pack-page-number]').textContent='Page '+(page+1)+' / '+pages;
  reveal.querySelector('[data-pack-page="-1"]').disabled=page===0;
  reveal.querySelector('[data-pack-page="1"]').disabled=page+1>=pages;
  for(const button of reveal.querySelectorAll('[data-pack-filter]'))button.setAttribute('aria-pressed',String(Number(button.dataset.packFilter)===filter));
  if(focus)region.querySelector('.pack-card-back:enabled')?.focus({preventScroll:true});
 }
 async function progress(skip){
  if(!run||['saving','finale','summary'].includes(stage)||(!skip&&stage!=='shown'&&!(batch&&packFlipped.size===run.rows.length)))return;
  const active=run,opened=skip||batch?active.quantity:packIndex+1;
  const highlight=skip?activeRare:null;
  stopTimers(Boolean(highlight));stage='saving';
  for(const button of reveal.querySelectorAll('[data-skip],[data-tear-all],[data-next]'))button.disabled=true;
  const current=()=>reveal.open&&run===active;
  if(opened<active.quantity){
   packIndex=opened;stage='sealed';drawReveal();sound.play('stack');return;
  }
  if(skip){
   stage='finale';
   try{
    if(highlight){await highlight.scene.done;packRareSeen.add(highlight.drawIndex)}
    await preparePullOdds(active);
    if(!current())return;
    const best=rarestHighlight(active);
    if(best&&!packRareSeen.has(best.drawIndex))await openRare(best)?.done;
   }catch(error){failure(error)}
  }
  if(!current())return;
  stage='summary';reveal.close();showPullResults(active);
 }
 reveal.addEventListener('cancel',event=>event.preventDefault());
 reveal.addEventListener('close',()=>{
  if(stage!=='summary')stopTimers();
  run=null;batch=null;stage='closed';
  if(view==='shop')updatePurchase();
 });
 reveal.onclick=e=>{
  if(e.target.closest('[data-reveal-sound]')){toggleSound();return}
  if(e.target.closest('[data-skip]')){progress(true);return}
  if(e.target.closest('[data-tear-all]')){void tearAllPacks();return}
  const filterButton=e.target.closest('[data-pack-filter]'),pageButton=e.target.closest('[data-pack-page]');
  if(batch?.cards&&stage==='batch'&&!openingHand?.waiting){
   if(filterButton){batch.filter=Number(filterButton.dataset.packFilter);batch.page=0;showBatchPage();return}
   if(pageButton){batch.page+=Number(pageButton.dataset.packPage);showBatchPage(true);return}
  }
  if(e.target.closest('[data-next]')){progress(false);return}
  const flip=e.target.closest('[data-pack-flip]');if(flip){openingHand?.flip(Number(flip.dataset.packFlip));return}
  const btn=e.target.closest('[data-card]');if(btn&&btn.closest('[data-flipped]')){const row=run?.rows.find(r=>r[0]===Number(btn.dataset.card));if(row)inspectCard(btn,row)}
 };
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const result=resultPull();
  if(b.dataset.upgrade){upgrade(b.dataset.upgrade,b.dataset.upgradeMode==='max'?'max':Number(b.dataset.upgradeMode));return}
  if(b.dataset.choose){if(selected.id!==b.dataset.choose){selected=packs.find(p=>p.id===b.dataset.choose);shop();}return}
  if(b.dataset.qty){
   const next=b.dataset.qty==='max'?'max':Number(b.dataset.qty);
   if(quantity!==next)sound.play('stack');quantity=next;updatePurchase();return
  }
  if(b.id==='buyPack'){purchase();return}
  if(b.dataset.binder){sound.play('select');collectionPage+=Number(b.dataset.binder);binder();return}
  if(b.dataset.card&&view!=='vault'){
   const id=Number(b.dataset.card),owned=view==='collection'?cards.find(c=>c.id===id):null;
   const row=owned?.row||result?.rows.find(r=>r[0]===id);
   if(row)inspectCard(b,row,owned,Boolean(e.target.closest('.favorite-pin')));
  }
 });
 if(initialWallet)applyWallet(initialWallet);
 const mineReady=watchMineVisit(checkpointMine).then(()=>initialWallet?.mine?.collectedAt?sync():undefined);
 return {page,applyWallet,mineReady,activateAfkRewards:afkRewards.activate,openPull:begin,get battleRoute(){return battleRoute();}};
}
