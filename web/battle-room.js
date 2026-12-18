import {openStyleShop} from './profile-shop.js';
import {tutorialRetreatMessage} from './tutorial-rules.js';
import {debuffBadges,greenKey,shieldBadge,syncFallenCard,upNext} from './arena-vitals.js';
import {combatTarget} from './combat-status.js';
import {shieldRatio} from './combat-shield.js';
import {fallenMarkup} from './arena-defeat.js';
import {arenaLoadout} from './arena-loadout.js';
import {copyCondition,finishOf,preferredCopy} from './card-copies.js';
import {openSquadEditor} from './squad-editor.js';
import {squadPrint} from './squad-print.js';
import {compactStat,exactAmount} from './display-numbers.js';
import {gdText} from './gd-text.js';
import {loadingMarkup} from './loading.js';
import {cardGrowth,trainingLevelCap} from './card-growth.js';
import {krillionFeature,openKrillion} from './krillion.js';
import {gameCommand} from './game-client.js';
import {createFeedPicker} from './card-feed-picker.js';
import {openTrainingPicker} from './training-picker.js';
import {stat} from './card-economy.js';
import {coinReward} from './coin-economy.js';
import {difficulties,cardCategories,readCollection,readWallet,feedLevelCard} from './pack-engine.js';
import {arenas,arenaPlayerXp,battleDamageTotals,ownedPrintStats,statsFor,saveSquad,enterArena,battleAction,leaveResults,startRemix,recordRemix,checkpointRemix,enemyIntent,liveOrb,linkOrbs,liveRiposte,startDrill,checkpointDrill,finishDrill} from './battle-engine.js';
import {campaignStages,campaignSurvivorLabel,campaignStageLabel,stageFor,stageForBattle,stageCleared,stageUnlocked,stageRules} from './campaign.js';
import {campaignView,campaignOutcome} from './campaign-view.js';
import {arenaDeck,arenaOrb,cardChassis,cameraTools,bindArenaCamera} from './arena-stage.js';
import {arenaScenery,campaignScene,tierScene} from './arena-scenes.js';
import {prepareArenaSprites} from './combat-fx.js';
import {createCampaignBackdrop} from './campaign-backdrop.js';
import {ico} from './icons.js';
import {cardFace as face,cardStat,frameTint,playableCard} from './card-frame.js';
import {consoleView,intentView,lockCommands,ordersView,techniqueView} from './arena-console.js';

import {remixes,findRemix,findPlayableRemix,keyTarget,remixKeyReward} from './remixes.js';
import {createArcadeReceipt} from './arcade-receipt.js';
import {arcadeKeysLeft} from './arcade-keys.js';
import {keyTimer,resetClock,arcadeCategories,arcadeCategoryLevel,arcadeDifficulties,arcadeFeatured,puzzleChoices,arcadeTabs,arcadeTile,gameAlert,openArcadeGame} from './arcade-hub.js';
import {endlessKeyInterval,endlessKeyStatus,endlessKeyLimit,endlessKeyResetHours} from './remix-endless.js';
import {openRunner} from './remix-runner.js';
import {openTidalVideo} from './tidal-video-runner.js';
import {tidalVideoId} from './tidal-video-rules.js';
import {breakwaterMode} from './breakwater-course.js';
import {playCardTurn} from './card-combat.js';

import {drillTypes,drillUpgradeUnits,drillUnitsPerClear,trainingOf,trainingCapacity,trainingLabel} from './card-skills.js';
import {openDrill} from './training-games.js';
import {trainingShop} from './training-shop.js';
import {openLevelDifficulty} from './level-difficulty.js';
import {difficultyPointsPerUpgrade} from './level-difficulty-physics.js';
import {createArcadeRankings} from './arcade-rankings.js';
import {equippedCube} from './cube-catalog.js';
import {markGuide,newAreas,newBadge} from './guide-progress.js';
import {drillGuideId,remixGuideId} from './minigame-guide.js';
import {playerProgress} from './player-progression.js';
import {arenaActivities,battleNavigation} from './battle-navigation.js';

const fmt=compactStat;
const short=compactStat;
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const coin='<img src="/assets/packs/coin.png" class="battle-coin" alt="coins">';
const colors=cardCategories.map(frameTint);
const payoutRange=t=>arenas[t-1].map(amount=>short(coinReward(amount))).join('–');
export function createBattleRoom({root,sound,rewards,coverSource,enc,applyWallet,announce,onGuide}){
 const arcadeReceipt=createArcadeReceipt({applyWallet,rewards,sound});
 let gym=false,arcadePage=false,trainee=0,trainingPicker=null,trainingGame=null;
 let visible=false,wallet=null,owned=[],loaded=false,loadId=0,tier=1,target=0,knownBattle='',squadEditor=null;
 let collectionError=false,busy=false,feedback='',loop=null,lastInjured=0,clockVersion='';
 const modesForVisit=new Set(['campaign','pvp','army','battle']);
 let battleView='campaign',lastScreen='',campaignTier=0,selection=null,runner=null,playback=null,stopPlayback=null;
 let arcadeCategory='geometry-dash',puzzleChoice=puzzleChoices()[0];
 const arcadeLevels=new Map();
 const selectedArcadeGame=()=>arcadeCategory==='puzzle'?puzzleChoice:null;
 let playerLevel=0,feedPicker=null,feedRoute=null,pendingFeed=null;
 const bountyTickets=new Map(),camera={flat:true};
 const lobbyPositions=new Map();
 let revealCampaignStage=false;
 let clearTicket=null,turnReward=null;
 const campaignBackdrop=createCampaignBackdrop({sound});
 const arcadeRankings=createArcadeRankings(enc);
 const mutedBtn=()=>'<button type="button" data-bsound aria-label="Battle audio" title="'+(sound.enabled?'Mute battle audio':'Enable battle audio')+'" aria-pressed="'+sound.enabled+'" class="iconbtn">'+ico(sound.enabled?'volume':'muted')+'</button>';
 const until=id=>wallet?.injuries?.[id]||0;
 const healthy=id=>until(id)<=Date.now();
 const byId=id=>owned.find(c=>c.id===Number(id));
 function wakeBattleAudio(event){
  sound.unlock(event);
  if(!gym&&!arcadePage&&wallet?.battle?.status==='active'){
   sound.preloadCampaignAttacks();sound.preloadCombatSupport();
  }
 }
 for(const event of ['click','keydown','pointerdown'])root.addEventListener(event,wakeBattleAudio,true);
 function finishPlayback(){
  const match=wallet?.battle,receipt=turnReward;
  turnReward=null;
  const presenting=visible&&!gym&&!arcadePage&&!document.hidden&&playback&&match?.id===playback.id&&match.seq===playback.seq+1;
  const coin=Boolean(receipt?.coin&&(bountyTickets.size||match?.campaignReceipt?.coins>0));
  for(const t of bountyTickets.values())rewards.settle(t);bountyTickets.clear();
  stopPlayback?.();stopPlayback=null;playback=null;busy=false;
  root.querySelector('.arena-view')?.classList.remove('camera-locked');
  if(visible)render();
  const ticket=clearTicket;clearTicket=null;
  if(ticket){
   const reward=root.querySelector('.campaign-clear-reward');
   if(presenting&&reward){rewards.launch(ticket,reward,{front:true})}
   else rewards.settle(ticket);
  }
  if(presenting){
   if(match.status==='lost'||match.status==='won'){
    const stage=stageForBattle(match);
    const boss=match.remix||stage?.variant==='Hard'||stage?.id===campaignStages.at(-1).id;
    const cue=match.status==='lost'?'gameOver':boss?'bossWin':match.campaignReceipt?.mastered?'battleBonus':'stageClear';
    sound.playGameReady(cue,{level:.75},()=>visible&&wallet?.battle?.id===match.id);
   }
   if(receipt)sound.claimReward({...receipt,coin});
  }
 }
 function timer(){
  if(!visible||document.hidden||!wallet)return;
  if(arcadePage){
   const timer=root.querySelector('[data-key-reset]');
   if(timer){
    const value=resetClock();
    if(value>timer.textContent&&!runner?.open)render();
    timer.textContent=value;
   }
  }
  const recovering=Object.values(wallet.injuries||{}).filter(n=>n>Date.now()).length;
  if(recovering<lastInjured){sound.play('heal');feedback='Recovery complete. Your healed cards are ready.';if(!playback)render()}
  lastInjured=recovering;
  root.querySelectorAll('[data-until]').forEach(el=>{el.textContent=clock(Number(el.dataset.until)-Date.now())});
 }
 function setWallet(w){
  wallet=w;
  playerLevel=playerProgress(w.playerXp).level;
  if(playerLevel<arcadeCategoryLevel(arcadeCategory))arcadeCategory='geometry-dash';
  if(!visible)return;
  if(playback&&w.battle?.id===playback.id&&w.battle.seq<=playback.seq){
   wallet={...w,battle:playback.committed};
   return;
  }
  if(playback&&(w.battle?.id!==playback.id||w.battle?.seq>playback.seq+1))finishPlayback();
  if(w.battle?.id!==knownBattle){
   knownBattle=w.battle?.id||'';target=0;
   Object.assign(camera,{flat:true,yaw:undefined,pitch:undefined,zoom:1});
   if(w.battle?.campaign)campaignTier=w.battle.campaign;
   else if(w.battle?.remix){
    const featured=findPlayableRemix(w.battle.remix);
    if(featured)selection=featured;
   }
   else if(w.battle)tier=w.battle.tier;
  }
  const stamp=[w.battle?.id,w.battle?.seq,w.battle?.status,JSON.stringify(w.battle?.techniques||{}),...(w.squad||[]),JSON.stringify(w.squadFinishes||{}),JSON.stringify(w.injuries||{}),w.trainingRevision||0,playerLevel].join('|');
  if(stamp!==clockVersion){clockVersion=stamp;if(!playback)render()}
 }
 async function refreshCollection(){
  const epoch=++loadId;
  collectionError=false;
  let list;
  try{list=await readCollection()}
  catch(e){
   if(epoch===loadId&&visible){collectionError=true;feedback=e.message;render()}
   return;
  }
  if(epoch!==loadId||!visible)return;
  const stats=new Map(list.map(card=>[card.id,ownedStats(card)]));
  owned=list.sort((a,b)=>{const x=stats.get(a.id),y=stats.get(b.id);return y.tier-x.tier||y.maxHp+y.attack-x.maxHp-x.attack||a.row[1].localeCompare(b.row[1])});
  loaded=true;if(!playback)render();
 }
 let activityFocus;
 function show(on,next='campaign',trainingCard,activity){
  if(visible&&!on)rememberLobby();
  const changed=battleView!==next;
  battleView=next;gym=next==='training';arcadePage=next==='arcade';
  if(on&&['campaign','battle'].includes(next)){sound.preloadCampaignAttacks();sound.preloadCombatSupport();}
  activityFocus=on&&(gym||arcadePage)?activity:null;
  const route=on&&gym?trainingCard||null:null;
  if(route!==feedRoute){
   feedPicker?.closeWarning();feedRoute=route;pendingFeed=route;
   if(route){trainingPicker?.dialog.close();trainee=route}
  }
  if(!on||!gym){trainingPicker?.dialog.close();feedPicker?.closeWarning();feedPicker=null}
  if(on&&modesForVisit.has(battleView))markGuide('mode-'+battleView);
  if(on&&gym)markGuide(newAreas.training);
  if(on&&arcadePage){selection??=remixes[0];markGuide(newAreas.remix)}
  if(on&&visible&&changed){trainingGame?.close();runner?.close();if(playback)finishPlayback();if(squadEditor?.open)squadEditor.close();feedback='';render()}
  if(visible===on){if(on&&!changed&&loaded&&(gym&&pendingFeed||activityFocus))render();return}visible=on;root.hidden=!on;clearInterval(loop);if(!on){trainingGame?.close();runner?.close();if(playback)finishPlayback()}
  if(!on){campaignBackdrop.detach();campaignBackdrop.cancelPreparation();root.querySelector(':is(.orders-sheet,.battle-retreat)[open]')?.close();if(squadEditor?.open)squadEditor.close();feedback='';lastScreen='';return}
  loaded=false;collectionError=false;clockVersion='';lastInjured=Object.values(wallet?.injuries||{}).filter(n=>n>Date.now()).length;
  sound.preload();render();refreshCollection();loop=setInterval(timer,1000);
 }
 function ownedStats(c,finish){
  const key=preferredCopy(c,finish);
  return ownedPrintStats(c,wallet||{},key);
 }
 function chooseTrainee(){
  if(trainingPicker?.dialog.open||!owned.length)return;
  const picker=openTrainingPicker({cards:owned,selected:trainee,coverSource,enc,statsFor:ownedStats,
   onPick(id){
    if(!visible||!gym||!byId(id))return false;
    if(trainee!==id){
     picker.dialog.close();trainee=id;feedback='';sound.play('select');render();
    }
    return true;
   },
   onClose(){
    if(trainingPicker!==picker)return;
    trainingPicker=null;
    if(visible&&gym)root.querySelector('[data-training-pick]')?.focus({preventScroll:true});
   }
  });
  trainingPicker=picker;
 }
 function mountFeeding(){
  const slot=root.querySelector('[data-card-growth]'),card=byId(trainee);
  if(!slot||!card)return;
  if(feedPicker?.id!==card.id)feedPicker=createFeedPicker({card,enc,
   async onFeed(args,clearSelection){
    let result;
    try{result=await feedLevelCard({targetId:card.id,...args})}
    catch(error){
     if(visible){
      try{applyWallet(await readWallet());await refreshCollection()}catch{}
     }
     throw error;
    }
    clearSelection();
    feedback=card.row[1]+' gained '+fmt(result.xp)+' card XP'+(result.after>result.before?' and reached level '+result.after:'')+
     ' · +'+fmt(result.playerXpEarned)+' player XP';
    const tier=Math.max(0,cardCategories.indexOf(card.row[6]));
    sound.playGameReady('cardChomp',{rate:2**((4-tier*.75)/12),level:.9,recordedOnly:true});
    applyWallet(result.wallet);
    if(visible){announce(feedback);await refreshCollection()}
   }
  });
  slot.replaceWith(feedPicker.panel);
  feedPicker.update(owned,wallet);
  if(pendingFeed){
   if(pendingFeed===card.id){
    feedPicker.open();
    const panel=feedPicker.panel.closest('.training-panel');
    requestAnimationFrame(()=>{if(panel.isConnected)panel.scrollIntoView({behavior:'instant',block:'start'})});
   }else announce('That card is no longer in your collection.');
   pendingFeed=null;
  }
 }
 function training(){
  const saved=wallet.difficultyResume;
  const resume='<button type="button" class="outline drill-start" data-drill="spike">'+ico('gamePlay')+gdText('Resume Level Difficulty')+'</button>';
  if(!owned.length)return arcadeRankings.training()+'<section class="bt-panel training-empty gd-list-board"><img class="battle-mode-emblem" src="/assets/ui/training-zone.webp" alt=""><h2>'+gdText('Choose your first trainee')+'</h2><p>Open a pack to get a level card you can upgrade.</p><a class="bt-primary" href="#gacha">'+gdText('Open packs')+'</a>'+(saved?resume:'')+'</section>';
  const c=byId(trainee)||owned[0];trainee=c.id;const s=ownedStats(c),t=s.training,cap=s.drillCap;
  const key=preferredCopy(c),finish=finishOf(key),condition=copyCondition(c,key);
  const controls='<button type="button" class="bt-primary training-pick-launch" data-training-pick aria-haspopup="dialog">'+ico('search')+gdText('Choose card')+'</button>';
  const drills=Object.entries(drillTypes).map(([id,drill])=>{
   const merge=id==='spike',resumeMerge=merge&&saved;
   const progress=cardGrowth(t,c.row[6]),maxed=t[id]>=cap,mastered=maxed&&(progress.maxed||progress.level>=trainingLevelCap),injured=!healthy(c.id);
   const next=statsFor(c.row,{...t,[id]:Math.min(cap,t[id]+1)},undefined,finish,condition);
   const unit=id==='endurance'?'0.1s durability':'1 '+drill.reward;
   const points=id==='endurance'?next.maxHp-s.maxHp:next.attack-s.attack;
   const best=(merge?wallet.difficultyBest:wallet.drillBest?.[c.id]?.[drill.course??id])||0;
   const gain='+'+unit+(points?' · +'+stat(points)+(id==='endurance'?' HP':' ATK'):'');
   const tally=t[id]+' / '+cap+' upgrades';
   const remaining=Math.ceil((drillUpgradeUnits-(t.drillCredit?.[id]||0))/drillUnitsPerClear);
   const workLeft=merge?difficultyPointsPerUpgrade-Math.floor((t.drillCredit?.spike||0)*difficultyPointsPerUpgrade/drillUpgradeUnits):remaining;
   const detail=resumeMerge?'<small>Saved with '+fmt(saved.score)+' points · '+enc(saved.name)+'</small>':
    maxed?'':'<small>'+workLeft+' '+(merge?'points':workLeft===1?'clear':'clears')+' to next upgrade</small>';
   return '<article class="drill-choice" data-discipline="'+id+'" style="--drill:'+drill.color+'"><div class="drill-heading">'+
    '<span class="drill-seal"><img class="drill-symbol" src="'+drill.icon+'" alt=""></span><h3>'+gdText(drill.name)+'</h3></div>'+
    '<div class="drill-mastery"><small>'+gdText(tally)+(best?' · Best '+fmt(best):'')+'</small><progress value="'+t[id]+'" max="'+cap+'" aria-label="'+tally+'"></progress></div>'+
    '<p>'+drill.goal+'</p><b>'+gdText(maxed?'Drill mastered':gain,'gold')+'</b>'+
    detail+(resumeMerge?resume:
     '<button class="outline drill-start" data-drill="'+id+'" '+(injured?'disabled':'')+'>'+ico('gamePlay')+gdText(injured?'Recovering':mastered?'Play for best':maxed?'Train for XP':'Play '+drill.name)+newBadge(drillGuideId(id))+'</button>')+
    (merge||id==='saw'?'<button class="outline tool-link" data-store="'+id+'" '+(merge&&(resumeMerge||!wallet.trainingShop?.completed)?'disabled data-reason="End the game first! Finish Level Difficulty to bank your points." title="End the game first!"':'')+'>'+ico('shopBag')+gdText('Shop')+' · '+fmt(wallet.trainingShop?.[merge?'points':'clears']||0)+(merge?' pts':' clears')+'</button>':'')+'</article>';
  }).join('');
  return '<section class="training-panel gd-list-board"><div class="training-hero">'+playableCard({...c,...squadPrint(c)},coverSource,{stats:s,classes:'training-print'})+
   '<div class="trainee-copy"><span class="gym-kicker training-tier"><img src="'+face(c.row[6])+'" alt="">'+gdText(c.row[6]+(s.stage&&s.stage!==c.row[6]?' · '+s.stage:''))+
   '</span><h2>'+gdText(c.row[1])+'</h2><div class="training-moves">'+arenaLoadout(c.row).filter(move=>move.level<=s.level).map(({id,label,kit})=>{
    const name=id==='strike'?kit.basicName:kit.signatureName;
    return '<span>'+gdText(label+' · '+name)+'</span>';
   }).join('')+'</div><div class="trained-stats"><b>'+cardStat('hp',s.maxHp)+'</b><b>'+
   cardStat('attack',s.attack)+'</b><b>'+gdText(cap+' levels per drill')+'</b></div><small>'+gdText(trainingLabel(t))+'</small></div>'+controls+
   '</div><div data-card-growth></div></section>'+arcadeRankings.training()+'<div class="drill-library">'+drills+
   '</div><p class="training-note">Drills earn XP up to each card’s limit (up to Level '+trainingLevelCap+'). Feed spare cards for extra XP.</p>';
 }
 function withTrainingStats(result,card,kind){
  if(!result.progress||!card)return result;
  const key=preferredCopy(card),finish=finishOf(key),condition=copyCondition(card,key);
  const before={...result.progress,xp:(result.progress.xp||0)-result.growth.xp,[kind]:result.progress[kind]-result.gained};
  const old=statsFor(card.row,before,undefined,finish,condition),next=statsFor(card.row,result.progress,undefined,finish,condition);
  return {...result,hpGain:next.maxHp-old.maxHp,attackGain:next.attack-old.attack};
 }
 function drillsGame(kind){
  if(trainingGame?.open)return;
  const card=byId(trainee);
  if(kind==='spike'){
   const cardId=wallet.difficultyResume?.id??card?.id;
   if(!cardId)return;
   trainingGame=openLevelDifficulty({cardId,sound,async command(action,args,requestId){
    const data=await gameCommand('difficulty.'+action,args,action==='finish'?'changed':null,{requestId});
    if(action==='finish'){
     arcadeRankings.refresh();
     data.result=withTrainingStats(data.result,byId(data.result.id),kind);
    }
    return data;
   },onClose(next){trainingGame=null;if(next)applyWallet(next);if(visible)render();}});
   return;
  }
  if(!card)return;
  trainingGame=openDrill({kind,getWallet:()=>wallet,applyWallet,name:card.row[1],best:wallet.drillBest?.[card.id]?.[drillTypes[kind].course??kind],sound,avatar:equippedCube(wallet),
   onStart:()=>startDrill(card.id,kind),onCheckpoint:checkpointDrill,
   onFinish:async(token,proof)=>{
    const result=await finishDrill(token,proof);arcadeRankings.refresh();applyWallet(result.wallet);
    return withTrainingStats(result,card,kind);
   },onClose:()=>{trainingGame=null;if(visible)render()}});
 }
 function slot(c,i){
  if(!c)return '<button class="squad-slot game-card empty-slot" data-edit>'+ico('addCopy')+''+gdText('Equip card '+(i+1))+'</button>';
  const s=ownedStats(c,wallet.squadFinishes?.[c.id]),rest=until(c.id);
  const flags=healthy(c.id)?'':'<span class="card-action-tag">Healing <span data-until="'+rest+'">'+clock(rest-Date.now())+'</span></span>';
  return playableCard({...c,...squadPrint(c,wallet.squadFinishes?.[c.id])},coverSource,{tag:'button',stats:s,classes:'squad-slot',attrs:'data-edit',flags});
 }
 function editSquad(){
  if(squadEditor?.open)return;
  squadEditor=openSquadEditor({
   title:'Edit battle squad',initial:(wallet.squad||[]).map(id=>({id,finish:wallet.squadFinishes?.[id]})),
   loadCards:()=>owned,coverSource,enc,statsFor:ownedStats,available:healthy,
   onSave:async(ids,finishes)=>{
    const next=await saveSquad(ids,finishes);
    applyWallet(next);
    if(visible){sound.play('select');render();}
   },
   onClose:()=>{squadEditor=null;if(visible)root.querySelector('[data-edit]')?.focus({preventScroll:true});}
  });
 }
 function recovery(){
  const injured=owned.filter(c=>!healthy(c.id));if(!injured.length)return '';
  return '<aside class="medbay"><strong>Recovery bay</strong><span>Cards heal automatically.</span>'+injured.map(c=>'<b>'+enc(c.row[1])+' <time data-until="'+until(c.id)+'">'+clock(until(c.id)-Date.now())+'</time></b>').join('')+'</aside>';
 }
 function remixPicker(r){
  const saved=wallet.remixBest?.[r.id]||0;
  const earned=wallet.remixKeyRewards?.[r.id]||0,keys=Math.min(remixKeyReward(r),arcadeKeysLeft(wallet,r.id));
  const clearReward=!keys?'Daily key limit reached':earned?earned+' Demon '+(earned===1?'Key':'Keys')+' earned':
   saved===100?'Clear again to earn '+keys+' Demon Keys':'+'+keys+' Demon Keys on a first clear';
  const bestTime=wallet.remixEndlessBest?.[r.id]||0,interval=endlessKeyInterval(r);
  const {keysRemaining,resetsAt}=endlessKeyStatus(wallet);
  const playButton=(mode,label)=>'<button type="button" class="remix-play game-play-button" data-runner="'+mode+'" aria-label="Play '+label+'">'+ico('gamePlay')+gdText('Play')+'</button>';
  return '<div class="remix-preview"><img class="scene-shot" data-id="'+(r.levelId??r.id)+'" src="'+remixArtwork(r)+'" alt="">'+
   '<div class="remix-poster-copy"><small>'+r.mode.toUpperCase()+' · '+difficulties[r.tier]+'</small><h2>'+gdText(r.name,'gold')+'</h2><p>'+enc(r.hint)+'</p><small>Based on '+enc(r.originalLevel||r.level)+' by '+enc(r.creator)+'</small></div></div>'+
   '<div class="mini-mode-grid"><article class="'+(saved===100?'course-gold':'')+'"><h3>'+(saved===100?ico('star'):newBadge(remixGuideId(r)))+gdText('Normal',saved===100?'gold':'white')+'</h3><p>'+ico('demonKey')+' '+clearReward+' · Best '+gdText(saved+'%',saved===100?'gold':'white')+'</p>'+playButton('normal','Normal')+'</article>'+
   '<article><h3><span data-endless-place>'+ico('crown')+' Unranked</span>'+gdText('Endless')+'</h3><p>'+ico('demonKey')+' Collect a key every '+interval+'s · Best '+clock(bestTime*1000)+'</p>'+playButton('endless','Endless')+'</article>'+
   (r.id===tidalVideoId?'<article class="breakwater-option"><h3>'+gdText('Breakwater')+'</h3><p>Original practice course with ramps and moving saws</p>'+playButton(breakwaterMode,'Breakwater')+'</article>':'')+'</div>'+
   '<p class="mini-reward-window">'+ico('demonKey')+arcadeKeysLeft(wallet,r.id)+' / 5 Normal keys left for '+enc(r.level)+' today · '+keyTimer()+' · '+ico('demonKey')+keysRemaining+' / '+endlessKeyLimit+' Endless keys available · '+(resetsAt?'Resets '+new Date(resetsAt).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'Resets '+endlessKeyResetHours+' hours after your first key')+'</p>'+
   arcadeRankings.endless(r.id,r.level);
 }
 function remixArtwork(level){return enc(level.art||coverSource(level.levelId??level.id));}
 function arcadeLobby(){
  const game=selectedArcadeGame(),geometry=arcadeCategory==='geometry-dash';
  if(arcadeCategory==='fun')return '<section class="remix-browser mini-game-browser arcade-hub gd-list-board" data-arcade-pane="fun">'+arcadeTabs('fun',playerLevel)+krillionFeature()+'</section>';
  const legacy=geometry?remixes.map(level=>'<button type="button" data-remix-id="'+level.id+'" aria-pressed="'+(!game&&level.id===selection.id)+'" style="--course-color:'+level.color+'">'+
   gameAlert(level.id,!game&&level.id===selection.id)+'<img class="scene-shot" data-id="'+(level.levelId??level.id)+'" src="'+remixArtwork(level)+'" loading="lazy" alt=""><span><small>'+level.mode+'</small><strong>'+enc(level.level)+'</strong></span></button>').join(''):'';
  const games=(geometry?[]:puzzleChoices()).map(choice=>arcadeTile(choice,choice===game,wallet)).join('');
  return '<section class="remix-browser mini-game-browser arcade-hub gd-list-board" data-arcade-pane="'+arcadeCategory+'" style="--remix:'+(game?.accent||selection.color)+'">'+
   arcadeTabs(arcadeCategory,playerLevel)+'<div class="mini-course-grid arcade-course-grid" aria-label="'+arcadeCategories[arcadeCategory].name+' games">'+legacy+games+'</div>'+
   (game?arcadeFeatured(game,arcadeLevels.get(game.id)||'normal',wallet):remixPicker(selection))+'</section>';
 }
 function lobby(){
  const team=wallet.squad||[],ready=team.length>=1&&team.length<=4&&team.every(id=>healthy(id)&&byId(id));
  if(arcadePage)return arcadeLobby();
  const selector='<label class="arena-label" for="arenaChoice">'+gdText('Arena difficulty')+'</label><select id="arenaChoice" aria-label="Arena difficulty">'+difficulties.slice(1).map((d,i)=>'<option value="'+(i+1)+'" '+(tier===i+1?'selected':'')+'>'+d+'</option>').join('')+'</select>';
  const campaign=battleView==='campaign';
  const enter=ready?'<button type="button" class="bt-primary" data-start '+(busy?'disabled':'')+'>'+gdText(campaign?'Enter stage':'Enter battle')+'</button>':'';
  const edit='<button type="button" class="'+(ready?'outline':'bt-primary')+'" data-edit>'+gdText('Edit squad')+'</button>';
  const openPacks=!owned.length?'<a href="#gacha" class="outline">'+gdText('Open packs')+'</a>':'';
  const actions='<div class="battle-entry-actions">'+enter+edit+openPacks+'</div>';
  const poster='<section class="arena-poster'+(tier>=6?' demon-poster':'')+'" style="--arena:'+colors[tier]+'"><div class="arena-copy">'+
   '<h2>'+gdText(difficulties[tier]+' arena','gold')+'</h2>'+actions+'<div class="arena-difficulty">'+selector+'</div>'+
   '<div class="bounty">'+coin+'<b>'+payoutRange(tier)+'</b> coins per enemy</div></div>'+
   '<div class="arena-medal"><img src="'+face(difficulties[tier])+'" alt=""></div>'+arenaScenery(tierScene(tier),'arena-banner-art')+'</section>';
  const activeStage=campaignTier&&stageUnlocked(wallet,campaignTier)?campaignTier:
   (campaignStages.find(stage=>stageUnlocked(wallet,stage.id)&&!stageCleared(wallet,stage.id))||campaignStages.at(-1)).id;
  if(campaign)campaignTier=activeStage;
  const pvp='<a class="arena-pvp" href="#battle/pvp">'+ico('pvp')+'<strong>'+gdText('PVP Arena')+'</strong>'+
   '<span>'+gdText('Ranked battles')+'</span>'+ico('right')+'</a>';
  const front=campaign?campaignView(wallet,activeStage,{action:actions,face,colors}):poster+pvp;
  const squadStatus=ready?team.length+' / 4 ready':!owned.length?'Collect a card to enter.':'Equip at least one ready card.';
  return front+'<section class="bt-panel squad-station gd-list-board"><div class="bt-title"><h2>'+ico('players')+gdText('Your squad','gold')+'</h2><span>'+gdText(squadStatus)+'</span></div><div class="squad-grid">'+
   Array.from({length:4},(_,i)=>slot(byId(team[i]),i)).join('')+'</div></section>'+recovery();
 }
 function tile(u,index,side,b){
  const enemy=side==='enemies',live=b.status==='active',picked=enemy&&index===target&&u.hp>0&&live;
  const turn=!enemy&&index===b.turn&&live,incoming=enemy&&index===b.enemyTurn&&live;
  const locked=playback||!live||!u.hp||(enemy&&combatTarget(b.enemies,index)!==index);
  const label='Target '+u.name+', '+stat(u.hp)+' of '+stat(u.maxHp)+' HP';
  const key=enemy&&b.remix===86084399&&index===keyTarget(b),boss=enemy&&b.remix===u.id;
  const primed=enemy&&liveOrb(u,b.seq),orb=primed&&linkOrbs[primed.role];
  const threatened=!enemy&&b.status==='active'&&enemyIntent(b)?.aim===index;
  const seal=(u.sealedUntil||0)-b.seq,riposte=enemy&&liveRiposte(u,b.seq);
  const flags=[seal>0?'Sealed '+seal+'T':'',
   u.staggerUntil>b.seq+1?'Staggered':'',u.evade===1?'Nullify ready':u.evade?'Dodge ready':'',u.fury?'Attack boosted':''].filter(Boolean);
  const shell='<div class="arena-slot" style="--unit:'+colors[u.tier]+'"><i class="arena-socket" aria-hidden="true"></i>'+
   upNext(incoming&&u.hp)+(key&&u.hp?greenKey:'')+
   '<div class="arena-card-body card-stock"'+fallenMarkup(u)+'>'+cardChassis(u);
  const shield=u.hp?u.shield:0;
  const state=shieldBadge(shield)+(orb?'<span class="tile-orb" style="--orb:'+orb.color+'" title="'+orb.name+' · '+(primed.expires-b.seq)+' turns">'+arenaOrb(orb.sprite)+'<b>'+(primed.expires-b.seq)+'</b></span>':'')+
   (flags.length?'<span class="status-ribbon">'+flags.join(' · ')+'</span>':'')+
   (riposte?'<span class="riposte-flag" title="Riposte · +'+Math.round(riposte.boost*100)+'% attack · '+(riposte.expires-b.seq)+' turns">↶ +'+Math.round(riposte.boost*100)+'%</span>':'');
  return shell+playableCard(u,coverSource,{tag:enemy?'button':'div',owned:enemy?null:byId(u.id),live:true,eager:true,
   classes:'fighter full-card '+(picked?'targeted ':'')+(turn?'acting ':'')+(!u.hp?'down ':'')+(boss?'remix-boss ':'')+(threatened?'threatened':''),
   attrs:'data-unit="'+side+'-'+index+'" style="--unit:'+colors[u.tier]+';--hp-ratio:'+(u.hp/u.maxHp)+';--shield-ratio:'+shieldRatio(shield,u.maxHp)+'"'+(enemy?(locked?' disabled':'')+
    ' aria-pressed="'+picked+'" aria-label="'+enc(label+(key?', green key':'')+(orb?', '+orb.name+' primed for '+(primed.expires-b.seq)+' turns':'')+(riposte?', riposte ready':''))+'"':
    turn?' aria-current="true"':''),
   after:'<span class="fighter-state">'+state+'</span>'})+debuffBadges(u,'arena-'+side+'-'+index)+'</div></div>';

 }
 function battleSummary(b){
  const {damageDealt,damageTaken,damageLowerBound}=battleDamageTotals(b);
  const turns=Math.max(0,b.seq-Number(b.status==='retreated')),lost=b.allies.filter(unit=>!unit.hp).length;
  const stat=(kind,label,value,art,lowerBound=false)=>'<div data-tally="'+kind+'"><dt>'+art+' <span>'+label+'</span></dt><dd title="'+
   (lowerBound?'At least ':'')+exactAmount(value)+'">'+(lowerBound?'≥ ':'')+fmt(value)+'</dd></div>';
  return '<dl class="battle-summary" aria-label="Battle totals">'+
   stat('dealt','Damage dealt',damageDealt,'<img src="/assets/ui/battle-sword.webp" alt="">',damageLowerBound)+
   stat('taken','Damage taken',damageTaken,ico('arena'),damageLowerBound)+
   stat('coins','Coins earned',b.earned,coin)+stat('xp','XP earned',arenaPlayerXp(b),ico('playerXp'))+
   stat('lost','Allies lost',lost,ico('skull'))+stat('turns','Turns played',turns,'<img src="/interface-art/arena/time.webp" alt="">')+'</dl>';
 }
 function arena(b){
  target=combatTarget(b.enemies,target);
  const done=b.status!=='active',actor=b.turn,remix=findRemix(b.remix);
  const stage=stageForBattle(b);
  const difficulty=difficulties[b.tier];
  const scene=stage?campaignScene(stage):remix?(remix.levelId??remix.id):tierScene(b.tier);
  const columns=Math.max(b.enemies.length,b.allies.length);
  const title=stage?.name||remix?.name||difficulty+' arena';
  const mast='<div class="arena-mast"><a class="arena-home" href="#leaderboard" aria-label="Return to levels"><img class="brand-emblem" src="/interface-art/branding/winter-icon.png" width="96" height="96" alt=""></a><div class="mast-title"><small>'+(stage?'CAMPAIGN · STAGE '+stage.number+' · '+campaignStageLabel(stage):remix?'REMIX ARENA':'BATTLE MODE')+'</small><h1>'+gdText(title)+'</h1></div><div class="mast-tools"><button type="button" class="iconbtn arena-help" data-section-help aria-label="Battle help" title="Battle help" aria-haspopup="dialog">'+ico('largeInfo')+'</button>'+mutedBtn()+arenaActivities(playerLevel)+'<a class="outline leave-field" href="#gacha">'+ico('exit')+' '+gdText('Packs')+'</a></div></div>';
  const side=(units,key,title,tip)=>'<div class="battle-side" data-team="'+key+'"><h3><span>'+title+'</span><small>'+enc(tip)+'</small></h3><div class="formation">'+units.map((u,i)=>tile(u,i,key,b)).join('')+'</div></div>';
  const center='<div class="versus" title="Drag to orbit, scroll to zoom, or double-click here to reset."><span data-cast aria-live="polite">'+(playback?'WINDUP':done?'ARENA CLOSED':'TURN '+(b.seq+1))+'</span></div>';
  const field='<div class="battlefield live-field" style="--board-columns:'+columns+'"><div class="battle-lanes arena-view"><div class="arena-world">'+side(b.enemies,'enemies','Opposing squad',done?'':'Choose a target')+center+side(b.allies,'allies','Your squad',done?'':b.allies[actor].name+' takes this turn')+'</div></div></div>';
  const earnings='<div class="arena-earnings" aria-label="Battle earnings" aria-live="polite">'+
   '<span class="arena-coins"><img src="/assets/packs/coin.png" alt=""><b>'+fmt(b.earned)+'</b> <span>coins</span></span>'+
   '<span class="arena-xp">'+ico('playerXp')+'<b>'+fmt(arenaPlayerXp(b))+'</b> <span>XP</span></span></div>';
  const following=b.status==='won'&&stage&&campaignStages[stageFor(stage.id).number];
  const next=following&&stageUnlocked(wallet,following.id)?following:null;
  const controls=done?'<section class="live-console outcome" data-arena-result="'+b.status+'"><div class="arena-outcome-heading"><small class="arena-defeated">'+gdText(b.kills+' / '+b.enemies.length+' defeated')+'</small><h2>'+gdText(b.status==='won'?'Victory':b.status==='lost'?'Squad defeated':'Retreated',b.status==='won'?'gold':'white')+'</h2>'+campaignOutcome(b)+'</div>'+battleSummary(b)+'<div class="outcome-actions">'+
   (next?'<button class="bt-primary" data-next-stage="'+(next.id)+'">'+gdText('Next stage')+'</button>':'')+
   '<button class="'+(next?'outline':'bt-primary')+'" data-finish>'+ico('exit')+' '+gdText(stage?'Return to campaign':'Return to Arena')+'</button></div></section>':consoleView(b,actor,target,enc);
  const intel=done?'<div class="arena-closed">'+ico('check')+' '+gdText('Battle complete')+'</div>':intentView(b,actor,target,enc);
  const tools='<div class="console-toolbar"><div class="arena-actions"><button class="outline" data-orders aria-haspopup="dialog" '+(playback?'disabled':'')+'>'+ico('list')+
   ' '+gdText(done?'Battle log':'Tactics & log')+'</button>'+(!done?'<button class="outline" data-retreat '+(b.tutorial?'data-tutorial-retreat title="'+tutorialRetreatMessage+'"':'aria-haspopup="dialog"')+' '+(playback?'disabled':'')+'>'+ico('exit')+' '+gdText('Retreat')+'</button>':'')+
   '</div>'+cameraTools+'</div>';
  return '<section class="live-arena" data-encounter="'+enc(b.id)+'" aria-label="Battle arena">'+mast+'<div class="arena-grid">'+intel+'<div class="arena-board" style="--arena:'+colors[b.tier]+'">'+arenaScenery(scene)+arenaDeck+field+earnings+'</div>'+controls+tools+'</div></section>';
 }
 function syncArena(live,markup){
  const template=document.createElement('template');template.innerHTML=markup;
  const next=template.content;
  for(const selector of ['.live-intent,.arena-closed','.live-console']){
   live.querySelector(selector).replaceWith(next.querySelector(selector));
  }
  const earnings=live.querySelector('.arena-earnings');
  const amounts=next.querySelectorAll('.arena-earnings b');
  earnings.querySelectorAll('b').forEach((amount,i)=>{if(amount.textContent!==amounts[i].textContent)amount.textContent=amounts[i].textContent;});
  const oldActions=live.querySelector('.arena-actions'),newActions=next.querySelector('.arena-actions');
  if(oldActions.innerHTML!==newActions.innerHTML)oldActions.replaceWith(newActions);
  live.querySelector('[data-cast]').textContent=next.querySelector('[data-cast]').textContent;
  const sideNotes=next.querySelectorAll('.battle-side h3 small');
  live.querySelectorAll('.battle-side h3 small').forEach((label,i)=>{label.textContent=sideNotes[i].textContent});
  for(const state of next.querySelectorAll('[data-unit]')){
   const card=live.querySelector('[data-unit="'+state.dataset.unit+'"]');
   const classes=state.className;
   if(card.className!==classes)card.className=classes;
   card.style.setProperty('--hp-ratio',state.style.getPropertyValue('--hp-ratio'));
   card.style.setProperty('--shield-ratio',state.style.getPropertyValue('--shield-ratio'));
   if(state instanceof HTMLButtonElement){
    card.setAttribute('aria-label',state.getAttribute('aria-label'));
    card.setAttribute('aria-pressed',state.getAttribute('aria-pressed'));
    card.disabled=state.disabled;
   }else if(state.hasAttribute('aria-current'))card.setAttribute('aria-current','true');
   else card.removeAttribute('aria-current');
   card.querySelector('[data-vital]').textContent=state.querySelector('[data-vital]').textContent;
   card.querySelector('.fighter-state').replaceWith(state.querySelector('.fighter-state'));
   syncFallenCard(card,state);
  }
 }
 function rememberLobby(){
  const map=lastScreen==='campaign'&&root.querySelector('.campaign-map');
  const hub=lastScreen==='arcade'&&root.querySelector('.arcade-hub');
  if(map||hub)lobbyPositions.set(lastScreen,{top:window.scrollY,mapTop:map?map.scrollTop:0});
 }
 function restoreLobby(screen,anchor){
  const map=screen==='campaign'&&root.querySelector('.campaign-map');
  const hub=screen==='arcade'&&root.querySelector('.arcade-hub');
  if(!map&&!hub)return;
  const position=lobbyPositions.get(screen);
  if(map){
   map.scrollTop=position?.mapTop??0;
   if(!position||revealCampaignStage){
    const selected=map.querySelector('[aria-pressed="true"]');
    if(selected){
     const {top,bottom}=selected.getBoundingClientRect(),bounds=map.getBoundingClientRect();
     if(top<bounds.top)map.scrollTop+=top-bounds.top;
     else if(bottom>bounds.bottom)map.scrollTop+=bottom-bounds.bottom;
    }
    revealCampaignStage=false;
   }
  }
  const control=anchor&&root.querySelector(anchor.selector);
  // Shorter banners can shrink the document below the current scroll position.
  // Leave only the missing space after the board, without moving the controls.
  if(hub&&position?.top){
   const shortfall=position.top+document.documentElement.clientHeight-document.documentElement.scrollHeight;
   const wrapper=root.querySelector('.battle-content');
   if(shortfall>0)wrapper.style.paddingBottom=(parseFloat(getComputedStyle(wrapper).paddingBottom)+shortfall)+'px';
  }
  const top=hub?position?.top:control?window.scrollY+control.getBoundingClientRect().top-anchor.top:position?.top;
  if(top!==undefined&&Math.abs(window.scrollY-top)>.5)window.scrollTo({top,behavior:'instant'});
  control?.focus({preventScroll:true});
 }
 function render(selectedControl){
  if(!visible||arcadePage&&runner?.open)return;
  // The route can arrive before the wallet on a cold load. Resolve once
  // the player's unlocks and collection are known, before building the lobby.
  let targetSelector;
  if(activityFocus&&wallet&&loaded){
   const activity=activityFocus;
   activityFocus=null;
   if(arcadePage){
    const choice=puzzleChoices().find(game=>game.id===activity);
    const category=choice?'puzzle':activity;
    if(['puzzle','geometry-dash','fun'].includes(category)&&playerLevel>=arcadeCategoryLevel(category)){
     arcadeCategory=category;
     if(category==='puzzle')puzzleChoice=choice||puzzleChoices()[0];
     targetSelector='.arcade-hub';
    }
   }else if(gym){
    targetSelector={feed:'.card-feeding',drills:'.drill-library',spike:'[data-discipline="spike"]',
     saw:'[data-discipline="saw"]',endurance:'[data-discipline="endurance"]'}[activity];
   }
  }
  const encounter=wallet?.battle;
  const encounterView=encounter?.campaign?'campaign':'battle';
  const live=Boolean(encounter&&loaded&&battleView===encounterView);
  const match=live&&(playback||wallet.battle),current=root.querySelector('.live-arena');
  if(!gym&&!arcadePage)onGuide?.((match?match.campaign:battleView==='campaign')?'battle-campaign':'battle-arenas');
  if(match&&current?.dataset.encounter===match.id){
   syncArena(current,arena(match));
   root.querySelector('.bt-feedback').textContent=feedback;
   return;
  }
  campaignBackdrop.detach();
  const screen=live?'arena':loaded?battleView:'';
  const focused=root.contains(document.activeElement)?document.activeElement:null;
  const activeLink=focused?.closest('.battle-navigation [data-battle-link]')?.dataset.battleLink;
  const previous=selectedControl||focused;
  const key=screen===lastScreen&&['stage','remix-id','runner','arcade-category','arcade-game','arcade-difficulty','arcade-play'].find(attr=>previous?.hasAttribute('data-'+attr));
  const anchor=key?{selector:'[data-'+key+'="'+CSS.escape(previous.getAttribute('data-'+key))+'"]',top:previous.getBoundingClientRect().top}:null;
  rememberLobby();
  const heading=live?'':'<div class="bt-heading"><h1>'+gdText(gym?'Upgrades':arcadePage?'Games':battleView==='campaign'?'Battle campaign':'Arena')+'</h1></div>'+
   battleNavigation(battleView,playerLevel);
  const content=collectionError&&!loaded?'<p>Your squad could not load. <button class="outline" data-retry-collection>'+ico('retry')+' Try again</button></p>':
   !wallet||!loaded?loadingMarkup('Loading your squad…'):gym?training():match?arena(match):lobby();
  feedPicker?.closeWarning();
  root.innerHTML=heading+(live?content:'<div class="battle-content'+(screen&&lastScreen!==screen?' battle-enter':'')+'">'+content+'</div>')+
   '<div class="bt-feedback" role="status">'+enc(feedback)+'</div>';
  if(gym||arcadePage)arcadeRankings.mount(root);
  lastScreen=screen;
  if(gym){
   mountFeeding();
   if(trainingPicker?.dialog.open)trainingPicker.update(owned,trainee);
  }
  if(activeLink)root.querySelector('.battle-navigation [data-battle-link="'+activeLink+'"]')?.focus({preventScroll:true});
  restoreLobby(screen,anchor);
  if(targetSelector&&!live){
   const target=root.querySelector(targetSelector);
   if(target&&targetSelector==='.card-feeding')feedPicker.open();
   if(target)requestAnimationFrame(()=>{
    if(target.isConnected)target.scrollIntoView({behavior:'instant',block:'start'});
   });
  }
  if(live){
   bindArenaCamera(root,camera);
   const liveArena=root.querySelector('.live-arena');
   campaignBackdrop.attach(liveArena,stageForBattle(match));
   prepareArenaSprites();
  }
 }
 function showOrders(b){
  const live=root.querySelector('.live-arena');
  if(live.querySelector('dialog[open]'))return;
  const stage=stageForBattle(b);
  const objectives=stage?[stage.turns+' turns or fewer',campaignSurvivorLabel(b.allies.length),...stageRules(stage)]:[];
  live.insertAdjacentHTML('beforeend',ordersView(b,b.turn,target,enc,objectives));
  const sheet=live.querySelector('.battle-orders'),tabs=[...sheet.querySelectorAll('[data-orders-pane]')];
  for(const tab of tabs)tab.addEventListener('click',()=>{
   for(const button of tabs)button.setAttribute('aria-pressed',String(button===tab));
   for(const panel of sheet.querySelectorAll('[data-orders-panel]'))panel.hidden=panel.dataset.ordersPanel!==tab.dataset.ordersPane;
   sheet.querySelector('.orders-body').scrollTop=0;
  });
  sheet.addEventListener('close',()=>sheet.remove(),{once:true});sheet.showModal();
 }
 function showRetreat(){
  const live=root.querySelector('.live-arena');
  if(busy||wallet.battle?.status!=='active'||live.querySelector('dialog[open]'))return;
  if(wallet.battle.tutorial){announce(tutorialRetreatMessage);return}
  live.insertAdjacentHTML('beforeend','<dialog class="battle-retreat" aria-labelledby="retreatTitle">'+
   '<h2 id="retreatTitle">'+gdText('Retreat from this battle?')+'</h2><p>You keep the coins already earned in this fight.</p>'+
   '<div><button type="button" class="outline" data-stay autofocus>'+gdText('Keep fighting')+'</button>'+
   '<button type="button" class="outline" data-withdraw>'+gdText('Confirm retreat')+'</button></div></dialog>');
  const dialog=live.querySelector('.battle-retreat');
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();
 }
 function showMoveLibrary(b){
  const live=root.querySelector('.live-arena'),actor=b.turn;
  live.insertAdjacentHTML('beforeend',techniqueView(b,actor,enc));
  const sheet=live.querySelector('.signature-library');
  sheet.addEventListener('close',()=>sheet.remove(),{once:true});sheet.showModal();
 }
 async function commit(job,kind){
  if(busy)return;busy=true;feedback='';
  const before=kind==='turn'?wallet.battle:null;
  if(before){sound.preloadCampaignAttacks();sound.preloadCombatSupport();}
  try{
   const data=await job(),{wallet:w,reward}=kind==='turn'?data:{wallet:data};
   const animate=visible&&!gym&&!arcadePage&&before&&w.battle?.id===before.id&&w.battle.seq===before.seq+1&&w.battle.events.length&&w.battle.status!=='retreated'&&!document.hidden;
   if(animate){
    playback={...before,committed:w.battle};
    turnReward=reward;
    if(w.battle.campaignReceipt?.coins)clearTicket=rewards.reserve('coins',w.battle.campaignReceipt.coins);
    for(const evt of w.battle.events)if(evt.kind==='knockout'&&evt.amount>0)bountyTickets.set(evt.index,rewards.reserve('coins',evt.amount));
   }
   applyWallet(w);
   if(visible&&before?.status==='active'&&w.battle?.status==='retreated')sound.playGameReady('gdQuit',{level:.69});
   if(animate){
    if(!root.querySelector('.command'))render();
    lockCommands(root.querySelector('.command'));
    root.querySelectorAll('button.fighter,[data-retreat],[data-orders]').forEach(control=>control.disabled=true);
    stopPlayback=playCardTurn(root,before,w.battle,sound,finishPlayback,(index,element)=>{
     const ticket=bountyTickets.get(index);
     if(!bountyTickets.delete(index))return;
     if(turnReward?.coin)sound.claimReward({coin:true});
     rewards.launch(ticket,element,{front:true});
    });
   }else{
    busy=false;render();
    if(reward&&visible&&!gym&&!arcadePage)sound.claimReward(reward);
   }
   if(visible&&kind==='start')sound.play('charged');
  }catch(e){feedback=e.message;finishPlayback();announce(e.message)}
  finally{if(kind==='start')campaignBackdrop.cancelPreparation();}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playback)finishPlayback()});
 root.onchange=e=>{if(e.target.id==='arenaChoice'){tier=Number(e.target.value);sound.play('select');render();root.querySelector('#arenaChoice')?.focus({preventScroll:true})}};
 root.onclick=e=>{
  const el=e.target.closest('button');if(!el||!visible)return;
  const d=el.dataset;
  if('retryCollection'in d){feedback='';refreshCollection();render();return}
  if('bsound'in d){sound.toggle();el.setAttribute('aria-pressed',sound.enabled);el.title=sound.enabled?'Mute battle audio':'Enable battle audio';el.innerHTML=ico(sound.enabled?'volume':'muted');return}
  if('closeOrders'in d){el.closest('dialog').close();return}
  if('orders'in d){if(!busy&&wallet?.battle)showOrders(wallet.battle);return}
  if(busy||!wallet)return;
  if(arcadePage&&'arcadeShop'in d){openStyleShop(wallet,sound,w=>{applyWallet(w);render()});return}
  if('trainingPick'in d&&gym){chooseTrainee();return}
  if(d.store){trainingShop(d.store,wallet,sound,w=>{applyWallet(w);render()});return}
  if(d.drill){drillsGame(d.drill);return}
  if(d.stage&&stageUnlocked(wallet,Number(d.stage))){
   campaignTier=Number(d.stage);sound.play('select');render(el);return;
  }
  if(arcadePage&&Object.hasOwn(arcadeCategories,d.arcadeCategory)&&d.arcadeCategory!==arcadeCategory){
   if(playerLevel<arcadeCategoryLevel(d.arcadeCategory))return;
   arcadeCategory=d.arcadeCategory;sound.play('select');render(el);return;
  }
  if(arcadePage&&(arcadeCategory==='fun'||d.funKind==='words')&&d.krillion&&!runner?.open){
   if(playerLevel<arcadeCategoryLevel(d.funKind==='words'?'puzzle':'fun'))return;
   runner=openKrillion({sound,mode:d.krillion,kind:d.funKind,applyWallet:arcadeReceipt});
   runner.addEventListener('close',()=>{runner=null;if(visible&&arcadePage)refreshCollection()},{once:true});
   return;
  }
  if(arcadePage&&d.arcadeGame){
   if(arcadeCategory!=='puzzle'||playerLevel<arcadeCategoryLevel('puzzle'))return;
   const game=puzzleChoices().find(choice=>choice.id===d.arcadeGame);
   if(game){puzzleChoice=game;sound.play('select');render(el);}
   return;
  }
  if(arcadePage&&arcadeDifficulties.includes(d.arcadeDifficulty)&&selectedArcadeGame()){
   arcadeLevels.set(selectedArcadeGame().id,d.arcadeDifficulty);sound.play('select');render(el);return;
  }
  if(arcadePage&&'arcadePlay'in d&&selectedArcadeGame()&&!runner?.open){
   const game=selectedArcadeGame();
   runner=openArcadeGame(game,{mode:d.arcadePlay,difficulty:arcadeLevels.get(game.id)||'normal',sound,arcadeRankings,applyWallet:arcadeReceipt});
   runner.addEventListener('close',()=>{runner=null;if(visible&&arcadePage)render();if(visible&&arcadePage)root.querySelector('[data-arcade-play]')?.focus({preventScroll:true});},{once:true});
   return;
  }
  if(d.remixId&&arcadePage){
   const remix=findPlayableRemix(Number(d.remixId));
   if(remix){selection=remix;sound.play('select');render(el);}
   return;
  }
  if('runner'in d&&selection){
   if(runner?.open)return;
   const stage=selection;
   const settle=command=>async(token,proof)=>{
    const {wallet:next,result}=await command(token,proof);
    if(result?.survivedSeconds!==undefined)arcadeRankings.refresh();
    const origin=runner?.querySelector('.runner-frame,.tidal-frame,canvas');
    arcadeReceipt(next,result?.demonKeys,origin,'remix/'+token+'/'+(result?.verifiedTicks??'result'));
    if(visible&&!playback)render();return result;
   };
   const open=stage.id===tidalVideoId&&d.runner==='normal'?openTidalVideo:openRunner;
   runner=open(stage,{sound,avatar:equippedCube(wallet),mode:d.runner,onStart:mode=>startRemix(stage.id,mode),
    onCheckpoint:settle(checkpointRemix),onResult:settle(recordRemix)});
   runner.addEventListener('close',()=>{runner=null;if(visible&&!playback)render(arcadePage&&el.isConnected?el:undefined)},{once:true});return;
  }
  if('edit'in d){editSquad();return;}
  if('start'in d){
   if(busy)return;
   const campaign=battleView==='campaign',remix=arcadePage?selection:null;
   const difficulty=campaign?campaignTier:remix?.tier||tier;
   const fromArcade=arcadePage;
   if(campaign)campaignBackdrop.prepare(stageFor(difficulty));
   commit(async()=>{const w=await enterArena([...(wallet.squad||[])],difficulty,remix?.id,{campaign});if(fromArcade&&location.hash==='#battle/arcade')location.hash='#battle/arena';return w},'start');return;
  }
  const b=wallet.battle;if(!b)return;
  if('moveLibrary'in d){showMoveLibrary(b);return}
  if('unit'in d){
   const [side,slot]=d.unit.split('-'),index=Number(slot);
   if(b.status!=='active'||side!=='enemies'||combatTarget(b.enemies,index)!==index||target===index)return;
   target=index;
   sound.play('select');render();return;
  }
  if('retreat'in d){showRetreat();return}
  if('stay'in d){el.closest('dialog').close();return}
  if('finish'in d||d.nextStage){
   commit(async()=>{
    const next=await leaveResults(b.id);
    if(d.nextStage&&stageUnlocked(next,Number(d.nextStage))){campaignTier=Number(d.nextStage);revealCampaignStage=true;}
    if(b.remix&&visible&&location.hash==='#battle/arena')location.hash='#battle/arcade';
    return next;
   },'leave');return;
  }
  if('move'in d||'withdraw'in d){if(d.move==='break')target=enemyIntent(b).index;root.querySelector(':is(.orders-sheet,.battle-retreat)[open]')?.close();commit(()=>battleAction(b.id,b.seq,d.move||'retreat',target),'turn')}
 };
 document.addEventListener('keydown',e=>{
  if(!visible||gym||arcadePage||!loaded||busy||e.repeat||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||wallet?.battle?.status!=='active'||document.querySelector('dialog[open]')||e.target.closest('input,select,textarea,[contenteditable="true"]'))return;
  const move=['strike','pulse','ultimate','break','guard'][Number(e.key)-1];
  const button=move&&root.querySelector('[data-move="'+move+'"]');
  if(button&&!button.disabled){e.preventDefault();sound.unlock();button.click()}
 });
 return {show,setWallet,refreshCollection};
}
