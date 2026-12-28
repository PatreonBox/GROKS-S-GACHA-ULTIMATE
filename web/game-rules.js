import {homeDisplay} from './home-collection.js';
import {boost} from './plaza/rates.js';
import {earnGems} from './card-economy.js';
import {orderLook} from './profile-cosmetics.js';
import {beginPuzzle,finishPuzzle} from './puzzle-rules.js';
import {creditArcadeKeys} from './arcade-keys.js';
import {tutorialDraws,tutorialTaps,startTutorial,tutorialPull,prepareTutorialBattle,tutorialVictory,finishTutorialStep,skipTutorial} from './tutorial-rules.js';
import {handleOwnedCopy} from './card-handling.js';
import {anchorCopy,combatProgress,maxOwnedCopyLevels,preferredCopy} from './card-copies.js';
import {armyPrint,armyPrintIndex,squadFinishes,squadPrint} from './squad-print.js';
import {cardCategories,difficulties,packs,rollPacks,upgrades,upgradeVersion,upgradeBalance,quoteUpgrade,randomBelow,
 grantCoinCode,applyFeeding,fuseCollection} from './pack-engine.js';
import {createMergePlanner,extremeTable,gemTenths,gemBalance,levelRewardTenths} from './card-economy.js';
import {starterCube,cubeCatalogVersion,claimCube,ownsCube,saveCubeColors} from './cube-catalog.js';
import {settleMine,creditMineTaps,mineTapBatch,buyMineMachine,buyMineSkill,mineMachines} from './mine-economy.js';
import {changeCoins,coinEconomyVersion,startingCoins} from './coin-economy.js';
import {arenaPlayerXp,combatStatsVersion,makeBattle,playTurn,grantTraining,grantDifficultyTraining} from './battle-engine.js';
import {campaignKeyReward,stageFor,stageForBattle,stageUnlocked,configureCampaignBattle} from './campaign.js';
import {trainingCapacity,drillTypes} from './card-skills.js';
import {legacyLimboChoiceAt,limboPattern} from './limbo-keys.js';
import {findPlayableRemix,findRemix,remixKeyReward} from './remixes.js';
import {armyMaps,armyLimit,armyTacticsVersion} from './army-battle.js';
import {armyTrialSlots,laneUnlocked,laneVersion,replayLane} from './lane-battle.js';
import {armyTrialIds,armyEncounterVersion,armySignatureVersion,armyRewardVersion,armyRivals,findArmySeries,chapterUnlocked,seriesUnlocked,replayArmy,grantArmyLoot} from './army-trilogy.js';
import {replayDrill,replayRemix,replayEndlessRemix,replayTidalVideo} from './game-replay.js';
import {drillAccuracy,drillVersion} from './drill-physics.js';
import {sawRunXpScale} from './saw-run-physics.js';
import {difficultyMergeVersion} from './level-difficulty-physics.js';
import {bankTraining,shopOrder} from './training-upgrades.js';
import {useDifficultyTool,advanceDifficultyRun,difficultyRunView,openDifficultyRun,placeDifficultyFace,undoDifficultyFaces,updateDifficultyRun,verifyDifficultyRun} from './level-difficulty-run.js';
import {flightRemixVersion,remixPhysicsVersion} from './remix-physics.js';
import {tidalVideoId,tidalVideoMode,tidalVideoVersion} from './tidal-video-rules.js';
import {endlessKeyInterval,endlessKeyStatus,endlessMilestones,rewardEndlessRemix} from './remix-endless.js';
import {awardPackXp,awardPlayerXp,minePlayerXp,playerProgress} from './player-progression.js';
import {featureLevel,features,hasKeptKingdom,packLevels,towerPlayerLevel} from './level-access.js';
import {buildCampfire,buildForge,buildGemMine,buildHouse,buildSpikeShooter,clearKingdomTree,collectForge,collectGemMine,expandLand,placeKingdomBuilding,settleKingdomConstruction,skipBuilding,upgradeCampfire,skipTower,storeKingdomBuilding,towerExperience,towerPlan,updateKingdomTrail,upgradeForge,upgradeHouse,upgradeSpikeShooter,upgradeTower} from './kingdom-rules.js';
import {computerHouses,computerResident,stopHouseSession,enterHouse,repairHouseComputer,placeHouseComputer,assignHouseResident,playHouseComputer,upgradeHouseComputer,collectHouseStars} from './kingdom-computer.js';
import {validTradeMinimum} from './trade-rules.js';
import {earnedProfileBadges,cardShowcaseLimit,badgeShowcaseLimit,saveShowcaseIds} from './profile-showcase-rules.js';
import {achievementBoost} from './achievement-boosts.js';
import {bannerDrawLimit,bannerPayment,demonBanners,maxBannerDraws,prepareDemonPull,prepareDemonTest,rollDemonBanner} from './demon-banner.js';
import {spendKeys,buyDemonKeys,claimDemonKeys,initDemonKeys,rewardDemonKeys} from './demon-keys.js';
import {packAvailability,packStockLimit,pendingPackLimit,spendPackStock} from './pack-stock.js';
import {validRevealMinimum} from './rare-reveal-tiers.js';
import {disclaimerVersion,hasAcceptedDisclaimer} from './disclaimer-rules.js';

export function newWallet() {
 return {coins:startingCoins,coinEconomyVersion,upgradeVersion,gems:10,luck:0,bonus:0,pending:null,playerXp:0,cubeCatalogVersion,equippedCube:starterCube.id};
}
const levelId = value => Number.isSafeInteger(value)&&value>0;
const launchCodes={
 release:{amount:5000,gems:20,keys:10},sry4delay:{amount:0,gems:0,keys:20},delaysucks:{amount:0,gems:0,keys:20}
};
const key = value => typeof value==='string'&&value.length>0&&value.length<=80;
const within = (value,min,max) => Number.isSafeInteger(value)&&value>=min&&value<=max;
const tidalAttemptVersions=new Map([[tidalVideoMode,tidalVideoVersion],['video-wave-outro',9],['video-timed-wave',8],['video-shoreline',7],['video-contact',6]]);
function requireRule(valid,message) {if(!valid)throw Error(message);}
function requireLevel(wallet,level,name){
 requireRule(level===0||playerProgress(wallet.playerXp).level>=level,'Reach Level '+level+' to unlock '+name+'.');
}
const gatedActions={
 'mine.tap':'mine','mine.machine':'mine','mine.skill':'mine','mine.code':'mine',
 'kingdom.house':'kingdom','kingdom.tower':'kingdom','kingdom.tower.finish':'kingdom',
 'kingdom.forge':'kingdom','kingdom.collect':'kingdom','kingdom.expand':'kingdom','kingdom.campfire':'kingdom','kingdom.trail':'kingdom',
 'kingdom.computer.place':'kingdom','kingdom.house.assign':'kingdom','kingdom.display':'kingdom','kingdom.house.enter':'kingdom','kingdom.computer.repair':'kingdom','kingdom.campfire.upgrade':'kingdom','kingdom.building.skip':'kingdom','kingdom.computer.play':'kingdom',
 'kingdom.computer.upgrade':'kingdom','kingdom.computer.collect':'kingdom',
 'kingdom.gem-mine':'kingdom','kingdom.gem-mine.collect':'kingdom',
 'kingdom.spike-shooter':'kingdom','kingdom.spike-shooter.upgrade':'kingdom',
 'kingdom.house.upgrade':'kingdom','kingdom.forge.upgrade':'kingdom','kingdom.construction.finish':'kingdom',
 'kingdom.tower.skip':'kingdom','kingdom.building.store':'kingdom','kingdom.building.place':'kingdom','kingdom.tree.clear':'kingdom',
 'trade.settings':'trading',
 'upgrade.buy':'upgrades','card.feed':'training','drill.begin':'training',
 'profile.cosmetic':'arcade','training.shop':'training','difficulty.tool':'training','difficulty.begin':'training','difficulty.drop':'training','difficulty.sync':'training','difficulty.undo':'training','difficulty.finish':'training',
 'card.merge':'merge','puzzle.begin':'puzzle','puzzle.finish':'puzzle','puzzle.preview':'puzzle','remix.begin':'arcade','remix.finale':'arcade','remix.checkpoint':'arcade','army.begin':'army'
};
const randomUnit = () => randomBelow(0x100000000)/0x100000000;
async function allPools(getPool,categories) {
 const rows = await Promise.all(categories.map(getPool));
 requireRule(rows.every(list=>list.length),'A required card list is unavailable.');
 return rows;
}
function indexRewardAmounts(rows,tier,wanted,amounts=new Map()){
 const last=tier===10?extremeTable(rows).last:0;
 for(const row of rows){
  if(!wanted||wanted.has(row[0]))amounts.set(row[0],levelRewardTenths(tier,row[10],last));
 }
 return amounts;
}
function ownedSquad(records,ids) {
 requireRule(Array.isArray(ids)&&within(ids.length,1,4)&&new Set(ids).size===ids.length&&ids.every(levelId),'Equip one to four different level cards.');
 const owned=new Map(records.filter(c=>c.copies>0).map(c=>[c.id,c]));
 requireRule(ids.every(id=>owned.has(id)),'Choose cards from your collection.');
 return owned;
}
function readySquad(wallet,ids,now) {
 requireRule(!wallet.armyRun,'Retreat or finish your active Army battle first.');
 requireRule(wallet.battle?.status!=='active','Finish the current battle first.');
 requireRule(ids.every(id=>(wallet.injuries?.[id]||0)<=now),'An equipped card is recovering.');
}
function awardPack(wallet,records,changes,pack,quantity,pools,now,mintSerial,presence) {
 requireLevel(wallet,packLevels[pack.id],pack.name+' packs');
 if(quantity==='max'){
  requireLevel(wallet,featureLevel('bulk'),'Open Max');
  const stock=packAvailability(wallet,now).quantity;
  requireRule(stock>0,'Shared pack stock is empty.');
  quantity=Math.min(stock,Math.floor(wallet.coins/pack.price));
  requireRule(quantity>0,'You need more coins for this pull.');
 }
 const price=quantity*pack.price;
 requireRule(wallet.coins>=price,'You need more coins for this pull.');
 spendPackStock(wallet,quantity,now,presence);
 const pull=rollPacks(pack,quantity,wallet,pools);
 changeCoins(wallet,-price);
 saveOpening(wallet,records,changes,{...pull,coinCost:price},now,mintSerial);
 const lesson=wallet.tutorial;
 if(lesson?.phase==='tour'&&lesson.version===2&&lesson.step===5)lesson.packed=true;
}

function awardDemonPull(wallet,records,changes,{banner,quantity},prepared,now,mintSerial){
 const definition=demonBanners[banner];
 requireLevel(wallet,definition.level,definition.name+' Demon banner');
 initDemonKeys(wallet);
 if(quantity==='max'){
  requireLevel(wallet,featureLevel('bulk'),'Open Max');
  quantity=maxBannerDraws(wallet,banner);
 }
 requireRule(within(quantity,1,bannerDrawLimit),'You need more Demon Keys for this draw.');
 const {keyCost,specialKeyCost}=bannerPayment(wallet,banner,quantity);
 requireRule(wallet.demonKeys>=keyCost,'You need '+keyCost+' Demon Keys for these draws.');
 const starter=wallet.tutorial?.phase==='pull';
 if(starter)requireRule(banner==='standard'&&(quantity===1||quantity===tutorialDraws-wallet.tutorial.draws)&&quantity<=tutorialDraws-wallet.tutorial.draws,'Choose one Standard draw or finish your starter draws.');
 else if(quantity!==1&&quantity!==10)requireLevel(wallet,featureLevel('bulk'),'Custom draws');
 const pull=rollDemonBanner(banner,quantity,wallet,{...prepared,starter});
 spendKeys(wallet,keyCost);
 if(specialKeyCost){
  wallet.specialKeys-=specialKeyCost;
  pull.specialKeyCost=specialKeyCost;
  pull.keyCost=keyCost;
 }
 saveDemonOpening(wallet,records,changes,pull,now,mintSerial);
 tutorialPull(wallet,banner,quantity);
}

export function saveDemonOpening(wallet,records,changes,pull,now,mintSerial){
 const pities=wallet.demonBanner.pity??={};
 pities[pull.banner]=pull.pity;
 saveOpening(wallet,records,changes,pull,now,mintSerial);
}

function saveOpening(wallet,records,changes,pull,now,mintSerial){
 const owned=new Map(records.map(c=>[c.id,c]));
 const holo=new Set(pull.holos),antimatter=new Set(pull.antimatters);
 const newIds=[];
 pull.rows.forEach((row,index)=>{
  const id=row[0];
  let entry=owned.get(id);
  if(!entry){entry={id,row,copies:0,holoCopies:0,antimatterCopies:0};owned.set(id,entry);newIds.push(id);}
  anchorCopy(entry,wallet);
  entry.row=row;
  entry.copies+=1;
  entry.holoCopies=(entry.holoCopies||0)+Number(holo.has(index));
  entry.antimatterCopies=(entry.antimatterCopies||0)+Number(antimatter.has(index));
  entry.everHolo=Boolean(entry.everHolo||entry.holoCopies);
  entry.everAntimatter=Boolean(entry.everAntimatter||entry.antimatterCopies);
  entry.last=now;
  const serial=mintSerial?.(entry,antimatter.has(index)?'antimatter':holo.has(index)?'holo':'standard');
  if(serial!==undefined)(pull.serials??={})[index]=serial;
  changes.set(id,entry);
 });
 finalizeOpening(wallet,{...pull,id:crypto.randomUUID(),opened:0,gemsEarned:0,newIds},now);
}

export function finalizeOpening(wallet,run,now){
 const remaining=Math.max(0,run.quantity-(run.opened||0));
 if(remaining&&!run.adminTest){
  const {xp,capped}=awardPackXp(wallet,run.packId,remaining,now,demonBanners[run.banner]?.xp);
  run.playerXpEarned=(run.playerXpEarned||0)+xp;
  if(capped)run.playerXpCappedPacks=(run.playerXpCappedPacks||0)+capped;
 }
 run.opened=run.quantity;
 wallet.lastPull=run;
 wallet.pending=null;
}

export function creditArenaProgress(w,battle,previousXp=0){
 if(battle.campaignReceipt?.first){
  const keys=rewardDemonKeys(w,campaignKeyReward(stageForBattle(battle)));
  battle.campaignReceipt.demonKeys=keys;
  w.campaign[battle.campaign].demonKeys=keys;
 }
 awardPlayerXp(w,arenaPlayerXp(battle)-previousXp);
}
export async function arenaSetup({tier,remixId,campaign},getPool) {
 requireRule(typeof campaign==='boolean'&&Number.isSafeInteger(tier)&&(campaign?stageFor(tier):within(tier,1,10)),'Choose a battle difficulty.');
 const remix=findPlayableRemix(remixId);
 requireRule(remixId==null||remix&&remix.tier===tier&&!campaign,'Choose a valid remix arena.');
 const byId=new Map((await getPool(difficulties[campaign?stageFor(tier).tier:tier])).map(row=>[row[0],row]));
 if(campaign) return {enemies:stageFor(tier).team.map(id=>byId.get(id)),remix};
 const boss=remix&&byId.get(remix.levelId??remix.id);
 requireRule(!remix||boss,'The featured level could not load.');
 if(boss)byId.delete(boss[0]);
 const draft=[...byId.values()],count=boss?3:4;
 requireRule(draft.length>=count,'The opposing squad could not load.');
 for(let i=0;i<count;i++){const j=i+randomBelow(draft.length-i);[draft[i],draft[j]]=[draft[j],draft[i]];}
 return {enemies:[...draft.slice(0,count),...(boss?[boss]:[])],remix};
}

async function armySetup({map,chapter,seriesKey,tier,ids},getPool,hasArt) {
 requireRule(Object.hasOwn(armyMaps,map)&&within(chapter,0,2)&&within(tier,1,10)&&
  Array.isArray(ids)&&ids.length>0&&ids.length<=armyLimit&&ids.every(levelId),'Choose a valid Army deployment.');
 const series=seriesKey==null?null:findArmySeries(seriesKey);
 requireRule(seriesKey==null||series?.stages[chapter]?.tier===tier,'Choose a valid trilogy stage.');
 const rows=await getPool(difficulties[tier]);
 const starterRows=await getPool('Easy');
 return {rivals:armyRivals(rows,tier,chapter,series,hasArt),starterRows,series};
}
function armyPlayers(wallet,records,ids,starterRows,now,finishes,series) {
 requireRule(finishes===undefined||Array.isArray(finishes)&&finishes.length===ids.length,'Select one finish per Army slot.');
 const owned=new Map(records.filter(c=>c.copies>0).map(c=>[c.id,c]));
 const trials=series?armyTrialSlots([...owned.values()],wallet,now):owned.size?[]:armyTrialIds;
 if(trials.length)for(const row of starterRows)if(trials.includes(row[0]))owned.set(row[0],{id:row[0],row,copies:1});
 const count=new Map(),prints=new Map();
 return ids.map((id,slot)=>{
  const card=owned.get(id),used=(count.get(id)||0)+1;
  requireRule(card&&card.copies>=used&&(wallet.injuries?.[id]||0)<=now,'Choose healthy, owned Army fighters.');
  count.set(id,used);
  let index=used-1;
  if(finishes!==undefined){
   const finish=finishes[slot];
   requireRule(typeof finish==='string','Choose a card finish.');
   const key=id+'/'+finish,offset=prints.get(key)||0;
   index=armyPrintIndex(card,finish,offset);
   prints.set(key,offset+1);
  }
  return {row:card.row,...armyPrint(card,wallet,index)};
 });
}

const rules={
 'disclaimer.confirm':{run:({w,args})=>{
  requireRule(Object.keys(args).length===1&&args.version===disclaimerVersion,'Refresh the game to read the current disclaimer.');
  if(!hasAcceptedDisclaimer(w))w.disclaimerVersion=disclaimerVersion;
 }},
 'tutorial.start':{run:({w})=>startTutorial(w)},
 'tutorial.next':{run:({w,args:{step}})=>finishTutorialStep(w,step)},
 'tutorial.skip':{run:({w})=>skipTutorial(w)},
 'collection.seen':{run:({w,now,args:{through}})=>{
  requireRule(within(through,0,now),'Collection timestamp is invalid.');
  w.collectionSeenThrough=Math.max(w.collectionSeenThrough||0,through);
 }},
 'guide.seen':{run:({w,args:{id}})=>{
  requireRule(typeof id==='string'&&/^[a-z0-9-]{1,80}$/.test(id),'Choose a guide.');
  const seen=w.guideSeen??=[];
  if(!seen.includes(id)&&seen.length<128)seen.push(id);
 }},
 'mine.tap':{run:({w,args:{count=1},now,online})=>{
  requireRule(within(count,1,mineTapBatch),'Choose a valid number of taps.');
  let accepted=count,retryAfter=0;
  if(online){
   const burst=36,refill=.016;
   const old=w.tapLimit;
   const credit=Math.min(burst,old?old.credit+Math.max(0,now-old.at)*refill:burst);
   accepted=Math.min(count,Math.floor(credit));
   w.tapLimit={at:now,credit:credit-accepted};
   if(accepted<count)retryAfter=Math.ceil((Math.min(mineTapBatch,count-accepted)-w.tapLimit.credit)/refill);
  }
  const gain=creditMineTaps(w,accepted);
  minePlayerXp(w,accepted,now);
  const lesson=w.tutorial;
  if(lesson?.phase==='tour'&&lesson.version===2&&lesson.step===3)
   lesson.taps=Math.min(tutorialTaps,(lesson.taps||0)+accepted);
  return {gain,accepted,retryAfter};
 }},
 'mine.machine':{run:({w,args,now})=>{
  const result=buyMineMachine(w,args.id,args.mode,now);
  awardPlayerXp(w,result.count*mineMachines.find(machine=>machine.id===args.id).xp);
  return result;
 }},
 'mine.skill':{run:({w,args,now})=>{
  requireRule(key(args.id),'Choose a mine skill.');
  const skill=buyMineSkill(w,args.id,now);
  awardPlayerXp(w,skill.purchaseXp);
 }},
 'mine.code':{run:({w,args})=>{requireRule(key(args.code),'Enter a valid code.');const code=args.code.trim().toLowerCase();
  if(!Object.hasOwn(launchCodes,code))return {amount:grantCoinCode(w,code)};
  if(w.redeemedCodes?.[code])throw Error('You’ve already redeemed this code.');
  const {amount,gems,keys}=launchCodes[code];
  if(changeCoins(w,amount)!==amount||rewardDemonKeys(w,keys)!==keys)throw Error('Make room in your wallet before redeeming.');
  w.gems=gemBalance(gemTenths(w.gems||0)+10*gems);
  (w.redeemedCodes??={})[code]=true;
  return {amount,gems,keys};}},
 'cube.equip':{run:({w,args,now})=>{
  requireRule(key(args.id),'Choose a cube.');
  if(w.equippedCube!==args.id)for(const home of computerHouses(w)){
   if(computerResident(home)==='cube')stopHouseSession(home,now,w);
  }
  const buying=!ownsCube(w,args.id),cube=claimCube(w,args.id);
  if(buying)awardPlayerXp(w,cube.purchaseXp);
  return {cube,purchased:buying};
 }},
 'cube.colors':{run:({w,args})=>({cube:saveCubeColors(w,args.id,args)})},
 'kingdom.house':{run:({w,args,now})=>{
  const house=buildHouse(w,args,now);
  awardPlayerXp(w,55);
  return {house};
 }},
 'kingdom.computer.place':{run:({w,args,now})=>placeHouseComputer(w,args,now)},
 'kingdom.house.enter':{run:({w,args,now})=>enterHouse(w,args,now)},
 'kingdom.computer.repair':{run:({w,args,now})=>repairHouseComputer(w,args,now)},
 'kingdom.building.skip':{run:({w,args,now})=>skipBuilding(w,args,now)},
 'kingdom.campfire.upgrade':{run:({w,args,now})=>({campfire:upgradeCampfire(w,args.id,args.level,now)})},
 'kingdom.display':{cards:true,run:({w,records,args,now})=>homeDisplay(w,records,args,now)},
 'kingdom.house.assign':{run:({w,args,now})=>assignHouseResident(w,args,now)},
 'kingdom.computer.play':{run:({w,args,now})=>playHouseComputer(w,args,now)},
 'kingdom.computer.upgrade':{run:({w,args,now})=>upgradeHouseComputer(w,args,now)},
 'kingdom.computer.collect':{run:({w,args,now})=>collectHouseStars(w,args,now)},
 'kingdom.forge':{run:({w,args,now})=>({forge:buildForge(w,args,now)})},
 'kingdom.campfire':{run:({w,args,now})=>({building:buildCampfire(w,args,now)})},
 'kingdom.trail':{run:({w,args})=>updateKingdomTrail(w,args)},
 'kingdom.gem-mine':{run:({w,args,now})=>({building:buildGemMine(w,args,now)})},
 'kingdom.spike-shooter':{run:({w,args,now})=>({building:buildSpikeShooter(w,args,now)})},
 'kingdom.house.upgrade':{run:({w,args,now})=>({house:upgradeHouse(w,args.id,args.level,now)})},
 'kingdom.forge.upgrade':{run:({w,args,now})=>({forge:upgradeForge(w,args.id,args.level,now)})},
 'kingdom.spike-shooter.upgrade':{run:({w,args,now})=>({'spike-shooter':upgradeSpikeShooter(w,args.id,args.level,now)})},
 'kingdom.collect':{run:({w,args,now})=>collectForge(w,args.id,now)},
 'kingdom.gem-mine.collect':{run:({w,args,now})=>collectGemMine(w,args.id,now)},
 'kingdom.expand':{run:({w,args})=>expandLand(w,args.level)},
 'kingdom.building.store':{run:({w,args,now})=>storeKingdomBuilding(w,args.id,now)},
 'kingdom.building.place':{run:({w,args,now})=>placeKingdomBuilding(w,args,now)},
 'kingdom.tree.clear':{run:({w,args,now})=>clearKingdomTree(w,args.id,now)},
 'kingdom.tower.skip':{run:({w,args,now,finishedTower})=>{
  if(finishedTower)return {tower:finishedTower};
  const tower=skipTower(w,args.maxGems,now);
  awardPlayerXp(w,towerExperience(tower.level));
  return {tower};
 }},
 'profile.showcase':{cards:true,run:({w,records,args})=>{
  const {cards,badges,flexes,badgeAudience}=args;
  requireRule([flexes,badgeAudience].every(v=>['private','anyone','friends'].includes(v)),'Choose who may see your showcase.');
  saveShowcaseIds(w,'showcaseCards',cards,new Set(records.filter(c=>c.copies>0).map(c=>c.id)),cardShowcaseLimit);
  saveShowcaseIds(w,'showcaseBadges',badges,new Set(earnedProfileBadges(w).map(b=>b.id)),badgeShowcaseLimit);
  w.social={...w.social,flexes,badges:badgeAudience};
  w.shareBestCard=flexes!=='private';w.shareBadges=badgeAudience!=='private';
 }},
 'profile.cards':{cards:true,run:({w,records,args})=>{
  const owned=new Set(records.filter(card=>card.copies>0).map(card=>card.id));
  saveShowcaseIds(w,'showcaseCards',args.ids,owned,cardShowcaseLimit);
 }},
 'profile.badges':{run:({w,args})=>{
  const earned=new Set(earnedProfileBadges(w).map(badge=>badge.id));
  saveShowcaseIds(w,'showcaseBadges',args.ids,earned,badgeShowcaseLimit);
 }},
 'profile.cosmetic':{run:({w,args})=>orderLook(w,args,requireRule)},
 'profile.privacy':{run:({w,args})=>{
  const setting={hidden:'profileHidden',shareKingdom:'shareKingdom',shareBestCard:'shareBestCard',shareBadges:'shareBadges',shareArcade:'shareArcade',shareArmy:'shareArmy',shareInvest:'shareInvest',shareEconomy:'shareEconomy'};
  const entries=Object.entries(args);
  requireRule(entries.length&&entries.every(([key,value])=>Object.hasOwn(setting,key)&&typeof value==='boolean'),'Choose a profile visibility setting.');
  for(const [key,value] of entries){
   w[setting[key]]=value;
   if(w.social&&(key==='shareBadges'||key==='shareBestCard'))w.social={...w.social,[key==='shareBadges'?'badges':'flexes']:value?'anyone':'private'};
  }
 }},
 'settings.rare-reveal':{run:({w,args})=>{
  requireRule(validRevealMinimum(args.minimum),'Choose a rare cutscene tier or Off.');
  w.rareRevealMinimum=args.minimum;
 }},
 'gacha.announcements.sharing':{run:({w,args})=>{
  requireRule(typeof args.enabled==='boolean','Choose whether to share future pulls.');
  w.shareGachaPulls=args.enabled;
 }},
 'gacha.announcements.remove':{run:({args})=>{
  const {id,all}=args;
  requireRule((id===undefined||Number.isSafeInteger(id)&&id>0)&&(all===undefined||all===true&&id===undefined),
   'Choose valid announcements to remove.');
  return {id,all,coinPack:args.coinPack===true};
 }},
 'trade.settings':{run:({w,args})=>{
  requireRule(typeof args.enabled==='boolean'&&validTradeMinimum(args.minimum),'Choose valid Trade settings.');
  w.trade={enabled:args.enabled,minimum:args.minimum};
 }},
 'kingdom.tower':{run:({w,args,now})=>{
  const plan=towerPlan(w,now);
  if(plan.next)requireLevel(w,towerPlayerLevel(plan.level+1),'Tower Level '+(plan.level+1));
  const tower=upgradeTower(w,args.level,now);
  return {tower};
 }},
 'kingdom.tower.finish':{run:({w,finishedTower})=>{
  requireRule(!w.kingdom?.towerConstruction,'Your tower upgrade is still under construction.');
  return {tower:finishedTower};
 }},
 'kingdom.construction.finish':{run:({finishedTower,finishedHouses,finishedForges,finishedDefences})=>({tower:finishedTower,houses:finishedHouses,forges:finishedForges,defences:finishedDefences})},
 'pack.buy':{cards:true,prepare:async ({packId,quantity},getPool)=>{
  const pack=packs.find(item=>item.id===packId);
  requireRule(pack&&(quantity==='max'||within(quantity,1,packStockLimit)),'Choose between 1 and '+packStockLimit+' packs.');
  return {pack,pools:await allPools(getPool,pack.id==='godly'?cardCategories:difficulties)};
 },run:({w,records,changes,args,prepared,now,mintSerial})=>awardPack(w,records,changes,prepared.pack,args.quantity,prepared.pools,now,mintSerial,args.presence)},
 'demon.keys.buy':{run:({w,args,now})=>buyDemonKeys(w,args,now)},
 'demon.keys.claim':{run:({w})=>claimDemonKeys(w)},
 'demon.pull':{cards:true,prepare:async (args,getPool)=>{
  requireRule(args.quantity==='max'||within(args.quantity,1,bannerDrawLimit),'Choose 1 to '+bannerDrawLimit+' draws.');
  return prepareDemonPull(args,getPool);
 },run:({w,records,changes,args,prepared,now,mintSerial})=>awardDemonPull(w,records,changes,args,prepared,now,mintSerial)},
 'admin.gacha.open':{cards:true,prepare:prepareDemonTest,run:({w,records,changes,args,prepared,now})=>{
  const {pity,...pull}=rollDemonBanner(args.banner,1,w,prepared);
  saveOpening(w,records,changes,{...pull,adminTest:true,keyCost:0},now);
 }},
 'admin.cards.grant':{cards:true,prepare:async (_args,getPool)=>{
  const pools=await allPools(getPool,cardCategories);
  return new Map(pools.flat().map(row=>[row[0],row]));
 },run:({records,changes,prepared,now})=>{
  const owned=new Map(records.map(card=>[card.id,card]));
  for(const [id,row] of prepared){
   const card=owned.get(id);
   if(card?.copies>0)continue;
   changes.set(id,{...card,id,row,copies:1,holoCopies:0,antimatterCopies:0,last:now});
  }
  return {granted:changes.size,total:prepared.size};
 }},
 'admin.cards.max':{cards:true,run:({w,records,changes})=>{
  let total=0;
  for(const card of records){
   if(!card.copies)continue;
   total++;
   if(maxOwnedCopyLevels(card,w))changes.set(card.id,card);
  }
  if(changes.size)w.trainingRevision=(w.trainingRevision||0)+1;
  return {maxed:changes.size,total};
 }},
 // Legacy clients can acknowledge an opening that has already been credited.
 'pack.advance':{run:({args})=>{
  requireRule(key(args.id)&&within(args.opened,0,pendingPackLimit),'Choose a valid opening step.');
 }},
 'upgrade.buy':{run:({w,args:{key:id,expectedLevel,mode=1}})=>{
  requireRule(Object.hasOwn(upgrades,id),'Unknown upgrade.');
  const level=w[id]||0;
  requireRule(level<upgrades[id].max,'This upgrade is at its maximum.');
  requireRule(level===expectedLevel,'Your upgrade level changed. Check the new price.');
  const balance=upgradeBalance(w,id),stars=upgrades[id].stars;
  const {count,cost,affordable}=quoteUpgrade(id,level,balance,mode);
  requireRule(affordable,stars?'You need more Stars.':'You need more gems.');
  const left=(gemTenths(balance)-gemTenths(cost))/10;
  if(stars){
   w.kingdom.stars=left;
   w.trainingRevision=(w.trainingRevision||0)+1;
  }else{
   w.gems=left;
   awardPlayerXp(w,4*count);
  }
  w[id]=level+count;
 }},
 'card.touch':{cards:true,run:ctx=>handleOwnedCopy('touch',ctx)},
 'card.break':{cards:true,run:ctx=>handleOwnedCopy('break',ctx)},
 'card.bend':{cards:true,run:ctx=>handleOwnedCopy('bend',ctx)},
 'card.favorite':{cards:true,run:ctx=>handleOwnedCopy('favorite',ctx)},
 'card.selectCopy':{cards:true,run:ctx=>handleOwnedCopy('select',ctx)},
 'card.sellRipped':{cards:true,run:ctx=>handleOwnedCopy('sell',ctx)},
 'card.feed':{cards:true,run:({w,records,changes,args,now})=>{
  const result=applyFeeding(w,records,args,changes,now);
  const playerXpEarned=Math.min(35,result.consumed*3);
  awardPlayerXp(w,playerXpEarned);
  return {...result,playerXpEarned};
 }},
 'card.claim':{cards:true,prepare:async ({tier,ids,all},getPool)=>{
  if(all===true){
   requireRule(tier===undefined&&ids===undefined,'Choose either the whole index or specific levels.');
   const lists=await allPools(getPool,cardCategories.slice(1));
   const amounts=new Map();
   for(const [i,rows] of lists.entries())indexRewardAmounts(rows,i+1,null,amounts);
   return {amounts,all};
  }
  requireRule(within(tier,1,cardCategories.length-1)&&Array.isArray(ids)&&ids.length>0&&ids.length<=20000&&ids.every(levelId),
   'Choose a discovered level with a gem reward.');
  return {amounts:indexRewardAmounts(await getPool(cardCategories[tier]),tier,new Set(ids))};
 },run:({w,records,changes,prepared:{amounts,all}})=>{
  let tenths=0,count=0;
  for(const card of records){
   if(card.indexReward!==undefined)continue;
   const amount=amounts.get(card.id);
   if(!amount)continue;
   card.indexReward=amount/10;changes.set(card.id,card);tenths+=amount;count++;
  }
  if(!count&&all)return {gems:0,count:0};
  requireRule(count,'There are no unclaimed gems for those levels.');
  tenths=earnGems(w,tenths*boost(w,'gems'));
  awardPlayerXp(w,count);
  return {gems:tenths/10,count};
 }},
 'card.merge':{cards:true,prepare:async (_,getPool)=>createMergePlanner(await allPools(getPool,difficulties),difficulties),
  run:({w,records,changes,args,prepared,now,mintSerial})=>{
   const {changed,preview,groups}=fuseCollection(w,records,prepared,args,randomBelow,now,mintSerial);
   for(const [id,card] of changed)changes.set(id,card);
   awardPlayerXp(w,w.lastMerge.count*3);
   return {preview,groups};
 }},
 'arena.squad':{cards:true,run:({w,records,args:{ids,finishes},now})=>{
  const owned=ownedSquad(records,ids);
  readySquad(w,ids,now);
  w.squadFinishes=squadFinishes(owned,ids,finishes);
  w.squad=[...ids];
  if(w.tutorial?.phase==='squad')w.tutorial.phase='battle';
 }},
 'arena.begin':{cards:true,prepare:arenaSetup,run:({w,records,args:{ids,tier,campaign},prepared:{enemies,remix},now})=>{
  if(remix)requireLevel(w,featureLevel('arcade'),features.arcade.name);
  else if(!campaign)requireLevel(w,featureLevel('arena'),features.arena.name);
  const owned=ownedSquad(records,ids);
  const allies=ids.map(id=>owned.get(id).row);
  readySquad(w,ids,now);
  requireRule(!campaign||stageUnlocked(w,tier),'Clear the previous campaign stage first.');
  requireRule(enemies.length===4&&enemies.every(Boolean),'The opposing squad could not load.');
  w.squad=[...ids];
  const training=Object.fromEntries(ids.map(id=>[id,combatProgress(owned.get(id),w,preferredCopy(owned.get(id),w.squadFinishes?.[id]))]));
  const prints=Object.fromEntries(ids.map(id=>[id,squadPrint(owned.get(id),w.squadFinishes?.[id])]));
  w.battle=makeBattle(allies,enemies,campaign?stageFor(tier).tier:tier,randomUnit,training,prints,{campaign});
  w.squadFinishes=Object.fromEntries(w.battle.allies.map(unit=>[unit.id,unit.finish]));
  const hpBoost=achievementBoost(w,'battle');
  for(const ally of w.battle.allies)ally.hp=ally.maxHp+=Math.floor(ally.maxHp*hpBoost/100);
  if(campaign)configureCampaignBattle(w.battle,tier);
  prepareTutorialBattle(w,w.battle,campaign&&tier===1);
  if(remix){
   w.battle.remix=remix.id;
   w.battle.charge=(remix.id===6508283?2:1)+Number(w.remixBest?.[remix.id]===100);
  }
  if(w.infiniteCharge)Object.assign(w.battle,{infiniteCharge:true,savedCharge:w.battle.charge,charge:3});
  for(const [id,until] of Object.entries(w.injuries||{}))if(until<=now)delete w.injuries[id];
 }},
 'arena.move':{run:({w,args:{id,seq,move,target,actor},now})=>{
  requireRule(key(id)&&within(seq,0,100000)&&(within(target,0,3)||move==='retreat')&&(actor==null||within(actor,0,3)),'Choose a valid arena move.');
  const previousXp=arenaPlayerXp(w.battle);
  requireRule(actor==null||actor===w.battle?.turn,'This ally is waiting for its turn.');
  const battle=playTurn(w,id,seq,move,target,now,randomUnit);
  creditArenaProgress(w,battle,previousXp);
  tutorialVictory(w,battle);
 }},
 'arena.technique':{run:()=>requireRule(false,'Card moves are fixed. Level up the card to unlock them.')},
 'arena.leave':{run:({w,args:{id}})=>{if(w.battle?.id===id&&w.battle?.status!=='active')w.battle=null;}},
 'training.shop':{run:({w,args})=>shopOrder(w,args)},
 'difficulty.tool':{run:({w,args,now})=>
  useDifficultyTool(w,verifyDifficultyRun(w,args.token,args.seq),args,now)},
 'difficulty.begin':{cards:true,run:({w,records,args:{id,version},now})=>{
  requireRule(version===difficultyMergeVersion,'Refresh the page to play Level Difficulty.');
  const saved=w.difficultyRun;
  if(saved&&(saved.seq>0||saved.cardId===id)){
   updateDifficultyRun(saved,records.find(entry=>entry.id===saved.cardId&&entry.copies>0),now);
   return advanceDifficultyRun(w,saved,now);
  }
  const card=records.find(entry=>entry.id===id&&entry.copies>0);
  requireRule(levelId(id)&&card,'Choose an owned training card.');
  requireRule((w.injuries?.[id]||0)<=now,'This card is recovering.');
  delete w.difficultyRun;
  return difficultyRunView(openDifficultyRun(w,card,now),w,now);
 }},
 'difficulty.drop':{run:({w,args:{token,seq,x},now})=>
  placeDifficultyFace(w,verifyDifficultyRun(w,token,seq),x,now,randomBelow)},
 'difficulty.sync':{run:({w,args:{token,seq,leaving},now})=>{
  const result=advanceDifficultyRun(w,verifyDifficultyRun(w,token,seq),now);
  // An untouched board has no resume entry. Let returning players shop before the first drop.
  if(leaving===true&&seq===0)delete w.difficultyRun;
  return result;
 }},
 'difficulty.undo':{run:({w,args:{token,seq},now})=>
  undoDifficultyFaces(w,verifyDifficultyRun(w,token,seq),now)},
 'difficulty.finish':{cards:true,run:({w,records,args:{token,seq,early},now})=>{
  const run=verifyDifficultyRun(w,token,seq);
  advanceDifficultyRun(w,run,now);
  requireRule(run.board.overflow||early===true&&run.seq>0,'Drop a face before ending the game.');
  const card=records.find(entry=>entry.id===run.cardId&&entry.copies>0);
  const result=grantDifficultyTraining(w,run,card);
  result.early=!run.board.overflow;
  result.banked=result.early?Math.floor(run.board.score*7/10):run.board.score;
  bankTraining(w,false,result.banked);
  delete w.difficultyRun;
  awardPlayerXp(w,result.playerXpEarned);
  return result;
 }},
 'drill.begin':{cards:true,run:({w,records,args:{id,kind,version:clientVersion},now})=>{
  requireRule(kind!=='spike','Refresh the page to play Level Difficulty.');
  const card=records.find(entry=>entry.id===id);
  requireRule(levelId(id)&&Object.hasOwn(drillTypes,kind)&&card?.copies>0,'Choose an owned card and a drill.');
  requireRule((w.injuries?.[id]||0)<=now,'This card is recovering.');
  const currentVersion=drillVersion(kind),legacy=clientVersion===undefined&&kind!=='endurance';
  requireRule(legacy||clientVersion===currentVersion,'Refresh the page to play the updated training course.');
  const version=legacy?1:currentVersion;
  const token=crypto.randomUUID(),seed=randomBelow(0x100000000);
  const boostStart=kind==='saw'&&!legacy&&w.trainingShop?.boost===1&&w.trainingShop.enabled===true;
  const shield=kind==='saw'&&!legacy&&w.trainingShop?.shield===1&&w.trainingShop.shieldOn===true;
  w.drills={[token]:{id,kind,seed,version,boostStart,shield,rewardVersion:legacy?2:3,start:now,endless:true,capacity:trainingCapacity(card.row)}};
  return {token,seed,version,boostStart,shield};
 }},
 'drill.checkpoint':{run:({w,args:{token,proof},now})=>{
  const drill=key(token)&&Object.hasOwn(w.drills||{},token)&&w.drills[token];
  requireRule(drill&&Number.isInteger(drill.seed),'Start a new training run.');
  if(drill.checkpoint&&drill.checkpoint.ticks===proof?.ticks)return {ticks:proof.ticks};
  drill.checkpoint=replayDrill(drill,proof,now);
  return {ticks:drill.checkpoint.ticks};
 }},
 'drill.finish':{cards:true,run:({w,records,args:{token,proof},now})=>{
  const drill=key(token)&&Object.hasOwn(w.drills||{},token)&&w.drills[token];
  const card=drill&&records.find(entry=>entry.id===drill.id&&entry.copies>0);
  requireRule(card&&Number.isInteger(drill.seed),'Start a new training run.');
  const run=replayDrill(drill,proof,now).run,{score,perfect}=run;
  const accuracy=drillAccuracy(run),result=grantTraining(w,token,score,now,card.row[6],accuracy);
  if(drill.kind==='saw'&&drill.version>=3)bankTraining(w,true,score);
  const accuracyXp=drill.rewardVersion>=3?Math.floor(score*accuracy/150):0;
  const clearedXp=Math.floor(score*(drill.rewardVersion>=2?20/13:2))+accuracyXp;
  const playerXpEarned=Math.min(36,Math.floor(clearedXp*sawRunXpScale(drill.kind,drill.version)))+(result.newBest?8:0);
  awardPlayerXp(w,playerXpEarned);
  return {...result,perfect,accuracy,failed:run.failed,playerXpEarned};
 }},
 'puzzle.preview':{run:({w,args})=>{
  requireRule(w.puzzleRun&&w.puzzleRun.token===args.token,'This puzzle has ended.');
  delete w.puzzleRun;
 }},
 'puzzle.begin':{run:beginPuzzle},
 'puzzle.finish':{run:finishPuzzle},
 'remix.begin':{run:({w,args:{id,mode:requestedMode,version:clientVersion},now})=>{
  const remix=levelId(id)&&findPlayableRemix(id);
  const video=id===tidalVideoId?tidalAttemptVersions.get(requestedMode):null;
  const mode=video?'normal':requestedMode??'normal';
  requireRule(remix,'Choose a featured level.');
  requireRule(id!==tidalVideoId||!['video','video-sync','video-orbs','video-overlay','video-rhythm'].includes(requestedMode),'Refresh the page to play the updated Tidal Wave.');
  requireRule(video||requestedMode===undefined||requestedMode==='normal'||requestedMode==='endless','Choose Normal or Endless mode.');
  const token=crypto.randomUUID();
  requireRule(clientVersion==null||clientVersion===remixPhysicsVersion,'Refresh the page to play the updated course.');
  const version=requestedMode===undefined?1:clientVersion??6;
  const liveKeys=id===86084399&&mode==='normal'&&version>=4;
  w.remixRun={id,token,start:now,mode,version,rewardVersion:2,keyVersion:id===86084399?(liveKeys?3:2):0};
  if(video)w.remixRun.video=video;
  if(mode==='endless'){
   const seed=randomBelow(0x100000000);
   w.remixRun.seed=seed;
   w.remixRun.startingBest=w.remixEndlessBest?.[id]||0;
   return {token,mode,seed,interval:endlessKeyInterval(remix,version),...endlessKeyStatus(w,now,id)};
  }
  if(liveKeys){
   const keySeed=randomBelow(0x100000000);
   w.remixRun.keySeed=keySeed;
   return {token,mode,keySeed};
  }
  return {token,mode};
 }},
 'remix.checkpoint':{run:({w,args:{token,proof},now})=>{
  const run=w.remixRun;
  requireRule(key(token)&&run?.token===token&&run.mode==='endless','Start a new Endless attempt.');
  const remix=findRemix(run.id);
  const previous=run.checkedTicks||0,ticks=proof?.ticks;
  requireRule(Number.isSafeInteger(ticks)&&(ticks===previous||endlessMilestones(ticks,remix,run.version??2)>endlessMilestones(previous,remix,run.version??2)),
   'Keep playing to reach the next Endless checkpoint.');
  return rewardEndlessRemix(w,run,remix,replayEndlessRemix(remix,run,proof,now),now);
 }},
 'remix.finale':{run:({w,args:{token,proof},now})=>{
  const run=w.remixRun;
  requireRule(run?.id===86084399&&run.token===token&&run.mode!=='endless'&&run.keyVersion!==3,'Start a new LIMBO attempt.');
  if(!run.finale){
   replayRemix(findRemix(run.id),run,proof,now,{finale:true});
   run.keyVersion=2;
   run.finale={seed:randomBelow(0x100000000),start:now};
  }
  return {seed:run.finale.seed};
 }},
 'remix.finish':{run:({w,args:{token,proof},now})=>{
  const run=w.remixRun;
  requireRule(key(token)&&run?.token===token,'Start a new Games attempt.');
  const remix=findRemix(run.id);
  if(run.mode==='endless'){
   const priorBest=w.remixEndlessBest?.[run.id]||0;
   const receipt=rewardEndlessRemix(w,run,remix,replayEndlessRemix(remix,run,proof,now),now);
   delete w.remixRun;
   return {...receipt,terminal:true,newBest:receipt.survivedSeconds>(run.startingBest??priorBest)};
  }
  const limbo=remix.mark==='KEY',finale=limbo&&run.finale,liveKeys=limbo&&run.keyVersion===3;
  let percent;
  if(finale){
   requireRule(within(proof?.key,0,7)&&now-finale.start>=legacyLimboChoiceAt-250,'Wait for the keys to finish shuffling.');
   percent=proof.key===limboPattern(finale.seed).answer?100:99;
  }else{
   percent=run.video?replayTidalVideo(run,proof,now):replayRemix(remix,run,proof,now);
   if(limbo&&percent===100){
    if(liveKeys)requireRule(within(proof?.key,0,7),'Choose the key after finishing the wave.');
    percent=liveKeys&&proof.key===limboPattern(run.keySeed).answer?100:99;
   }
  }
  const cleared=percent===100;
  w.remixBest??={};
  const prior=w.remixBest[run.id]||0,best=Math.max(prior,percent);
  const recordXp=run.rewardVersion>=2?Math.floor(best*3/13)-Math.floor(prior*3/13):Math.floor((best-prior)*.3);
  const playerXpEarned=(finale||liveKeys)&&cleared?100:recordXp;
  w.remixBest[run.id]=best;
  if(limbo&&cleared){
   if(!w.limboKeysCleared)w.limboClearMode=run.version>=3?'wave':'ship';
   w.limboKeysCleared=true;
  }
  if(remix.mark==='DRAIN'&&cleared&&prior<100&&run.version>=5)w.bloodbathClearMode='ship';
  if(remix.mark==='GEO'&&cleared&&prior<100&&run.version>=flightRemixVersion)w.amethystClearMode='ufo';
  let demonKeys=0;
  if(cleared&&!w.remixKeyRewards?.[run.id]){
   demonKeys=creditArcadeKeys(w,run.id,remixKeyReward(remix),now);
   if(demonKeys)(w.remixKeyRewards??={})[run.id]=demonKeys;
  }
  awardPlayerXp(w,playerXpEarned);
  delete w.remixRun;
  return {percent,playerXpEarned,cleared,demonKeys,newBest:percent>prior};
 }},
 'army.begin':{cards:true,prepare:armySetup,run:({w,records,args:{map,chapter,tier,ids,encounterVersion,finishes},prepared,now})=>{
  requireRule(!w.armyRun&&w.battle?.status!=='active','Retreat or finish your active battle first.');
  const {series,rivals,starterRows}=prepared;
  requireRule(encounterVersion===armyEncounterVersion,'Refresh the page to play the updated Army battles.');
  requireRule(series?seriesUnlocked(w,series.key,chapter):chapterUnlocked(w,tier,chapter),'Clear the previous Army stage first.');
  if(series)requireRule(laneUnlocked(w,series,chapter),'Complete 30% of the previous difficulty first.');
  const run={id:crypto.randomUUID(),map,chapter,tier,seriesKey:series?.key,started:now,seed:randomBelow(0x100000000),
   ...(series?{laneVersion,towerLevel:w.kingdom?.towerLevel||1}:{}),
   signatureVersion:armySignatureVersion,rewardVersion:armyRewardVersion,statsVersion:combatStatsVersion,tacticsVersion:armyTacticsVersion,
   encounterVersion:armyEncounterVersion,
   rivals,players:armyPlayers(w,records,ids,starterRows,now,finishes,series)};
  w.armyRun=run;
  return run;
 }},
 'army.finish':{run:({w,args:{id,frames,withdrawn,orders},now})=>{
  if(w.armyReceipt?.id===id)return w.armyReceipt.result;
  requireRule(key(id)&&w.armyRun?.id===id,'Start an Army battle before claiming rewards.');
  const battle=w.armyRun.laneVersion?replayLane(w.armyRun,orders,frames,withdrawn,now):replayArmy(w.armyRun,frames,withdrawn,now);
  const result={...grantArmyLoot(w,battle),status:battle.status};
  const xpBefore=w.playerXp||0;
  awardPlayerXp(w,result.defeated*(2+2*battle.tier)+(battle.status==='won'?21+5*battle.tier:0)+(result.first?26:0));
  result.playerXpEarned=(w.playerXp||0)-xpBefore;
  w.armyReceipt={id,result};
  delete w.armyRun;
  return result;
 }}
};

export async function prepareGameAction(name,args,getPool,hasArt=()=>true){
 requireRule(typeof name==='string'&&Object.hasOwn(rules,name)&&args&&typeof args==='object'&&!Array.isArray(args),'Unknown game action.');
 const rule=rules[name];
 const prepared=await rule.prepare?.(args,getPool,hasArt);
 return {cards:rule.cards,apply(w,records,changes,now,online,mintSerial){
  initDemonKeys(w);
  const {tower:finishedTower,houses:finishedHouses,forges:finishedForges,defences:finishedDefences}=settleKingdomConstruction(w,now);
  const feature=Object.hasOwn(gatedActions,name)?features[gatedActions[name]]:null;
  if(feature&&!(feature===features.kingdom&&hasKeptKingdom(w)))requireLevel(w,feature.level,feature.name);
  settleMine(w,now);
  return rule.run({w,records,changes,args,prepared,now,online,finishedTower,finishedHouses,finishedForges,finishedDefences,mintSerial})??null;
 }};
}
