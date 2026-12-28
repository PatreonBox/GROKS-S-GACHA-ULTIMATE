import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import {compactStat,combatLogText,formatDrawOdds,formatPackPrice} from '../web/display-numbers.js';
import {sectionGuideId,sectionGuides} from '../web/section-guides.js';
import {Group,Texture} from 'three';
import {makeLandscape} from '../client/kingdom-model.js';
import worker,{settleInactivePvp} from '../dist/server/index.js';
import {createGameDatabase} from './game-preview-db.mjs';
import {inventoryOdds,extremeReferenceTickets,extremeGroupShares,createCardPool,difficulties,fuseCollection,handFor,mostLikelyDifficulty,normalizeWallet,oddsFor,orderedPull,packs,quoteUpgrade,upgradePercent,rollPacks,packOddsVersion} from '../web/pack-engine.js';
import {allFeedLines,feedingOptions,feedPlanKey,feedQuote,feedValue,planFeeding,topFeedKey} from '../web/card-feeding.js';
import {xpAt,addCardXP,cardGrowth,cardLevelCap} from '../web/card-growth.js';
import {cashLimit,requiredFlow,laneCard,laneGroups,makeLane,laneOrder,stepLane,recoverLane,flowCost,laneTier} from '../web/lane-battle.js';
import {armyFrame,armyStats,armyTacticsVersion,makeArmyBattle,stepArmy} from '../web/army-battle.js';
import {armyEncounterVersion,armyRivals,armySeries,armySignatureVersion,beginArmyRun,configureTrilogy,replayArmy,seriesFinaleReward,trilogyStageKeys} from '../web/army-trilogy.js';
import {armyOrbit} from '../web/army-world.js';
import {arenaRank,arenaRanks,leaderboardTrophy,ratingChange} from '../web/pvp-ranks.js';
import {applyMove,arenaBuild,arenaCard,duelStatsVersion,legalMove,newDuel,placementMove,previewDuelGuard,previewDuelStrike,squadStrength} from '../web/pvp-rules.js';
import {discoveryDifficulties} from '../dist/discovery-index.mjs';
import {collectibleTotal} from '../web/data/discovery-index.js';
import {updateAchievements as awardStages} from '../web/progression-rules.js';
import {newWallet} from '../web/game-rules.js';
import {disclaimerVersion} from '../web/disclaimer-rules.js';
import {arenaPlayerXp,battleDamageTotals,tacticDescription,grantTraining,makeBattle,playTurn,statsFor} from '../web/battle-engine.js';
import {attackTiming,paintArmyCast} from '../web/combat-scene.js';
import {classicCampaignMoves,previousBossMoves} from '../web/main-list-moves.js';
import {skillsFor,arenaSkillsFor} from '../web/card-skills.js';
import {topDemonAttacks} from '../web/top-demon-attacks.js';
import {arenaAttackScenes,arenaAttackScene} from '../web/arena-move-catalog.js';
import {arenaSprite,motifSprite,propSprite,signatureSprite,ultimateSprite} from '../web/arena-sprites.js';
import {areaContacts} from '../web/card-combat.js';
import {defeatFromHit} from '../web/arena-defeat.js';
import {defeatFrames} from '../web/card-motion.js';
import {maxPracticeProgress,openPvpPractice,practiceCatalogue} from '../web/pvp-practice.js';
import {rankedBasicArt} from '../web/ranked-basic-art.js';
import {paintBasicContact,paintCombatContact,paintDemonCast,paintRankedBasic} from '../web/demon-cast.js';
import {arenaParticleProfile,paintArenaBurst} from '../web/arena-particles.js';
import {paintLightFlyby,paintLimboShuffle,paintTidalAttack} from '../web/arena-flybys.js';
import {arenaUltimates} from '../web/arena-ultimates.js';
import {paintUltimateCast} from '../web/ultimate-sprites.js';
import {arenaSoundFor} from '../web/arena-sounds.js';
import {gdArenaCore,gdArenaElements,gdArenaStings,gdBloopCues,gdArenaPhysical,kingdomBattleClips} from '../web/gd-arena-clips.js';
import {moveArt,skillArtwork} from '../web/combat-arts.js';
import {personalSignatureChoices} from '../web/extreme-signatures.js';
import {arenaLoadout} from '../web/arena-loadout.js';
import {shieldRatio,wardShield} from '../web/combat-shield.js';
import {drillAccuracy,drillStep,drillPace,activeDrillGate,activeDrillPace,makeDrill,portalDrillVersion,sawDrillVersion,sawWeaveVersion,sawTrackEdge,stepDrill} from '../web/drill-physics.js';
import {sawRunBarriers,sawRunCourse,sawRunRoad} from '../web/saw-run-physics.js';
import {gravityRise,paintDrillWorld,portalCubeHeight} from '../web/drill-world-models.js';
import {seededRandom,drillInput,replayDrill,replayRemix,replayEndlessRemix} from '../web/game-replay.js';
import {copyDifficultyBoard,difficultyDropMs,difficultyHeight,difficultyLine,difficultyMergeCourse,difficultyMergeVersion,difficultyFaces,difficultyWidth,extremeFace,highestDropFace,illFace,newDifficultyBoard,simulateDifficultyDrop,spawnDifficultyFace,stepDifficultyBoard} from '../web/level-difficulty-physics.js';
import {griefRecording,rareLevelTrack} from '../web/rare-level-tracks.js';
import {findRemix,remixCatalog,remixes} from '../web/remixes.js';
import {tidalVideoId} from '../web/tidal-video-rules.js';
import {STEP,createEndlessCourse,makeCourse,newAttempt,advanceRunner,pressRunner,tunnelAt,groundAt,beatPlatformY,beePosition,
 remixPhysicsVersion,remixStep} from '../web/remix-physics.js';
import {remixMusicTime} from '../web/remix-media.js';
import {rewardEndlessRemix,endlessMilestones} from '../web/remix-endless.js';
import {campaignStages,campaignStageLabel,campaignBounty,campaignFirstCoins,campaignMasterCoins,campaignKeyReward,campaignKnockoutCoins,campaignRewardVersion,configureCampaignBattle,stageUnlocked,stageFor,settleCampaignClear} from '../web/campaign.js';
import {campaignOutcome,campaignView} from '../web/campaign-view.js';
import {createMergePlanner,extremeOdds,extremeStage,extremeTable,levelRewardTenths,mergeOdds,mergeRewardTenths} from '../web/card-economy.js';
import {creditMineTaps,mineAwayLimit,mineCheckpointMs,mineEarnings,mineMachines,mineMachineRate,mineMachineLock,mineMilestoneProgress,mineSkill,mineSkillRequirements,mineSkills,mineTapBonus,mineTapPower,mineUnlockProgress,mineWalletRate,quoteMachine,quoteMineSkill,settleMine} from '../web/mine-economy.js';
import {reserveAwayMine} from '../web/afk-mine.js';
import {coinEconomyVersion,coinReward,roundCoins,startingCoins} from '../web/coin-economy.js';
import {playerProgress,playerXpAtLevel as playerXpAt,packPlayerXp,packXpAllowance} from '../web/player-progression.js';
import {playerXpTimeline,playerXpFrame} from '../web/player-progress-view.js';
import {setupLevelUps} from '../web/level-up.js';
import {dropAccess,dropEligible,dropAccessSummary} from '../web/drop-access.js';
import {featureLevel,levelCue,packLevels,unlockedBetween} from '../web/level-access.js';
import {buildingFootprint,buildingPlacementError,campfirePrice,collectForge,forgePlan,gemMine,gemMinePlan,housePlacementError,housePlan,insideFootprint,kingdomBounds,kingdomDaylight,kingdomStats,kingdomTrail,towerSkipCost,visitorSlots} from '../web/kingdom-rules.js';
import {computerPlan} from '../web/kingdom-computer.js';
import {houseGeometry,houseResidentCapacity,houseRoomCells} from '../web/kingdom-house-layout.js';
import {availableVisitorSlots,visitorEligible} from '../web/kingdom-visitor-catalog.js';
import {spikeDamage,spikeKind,spikePlan,spikePrice} from '../web/kingdom-defences.js';
import {kingdomSuggestions,kingdomSuggestionStatus,recommendedKingdomUpgrade} from '../web/kingdom-suggestions.js';
import {limboMiniAt,limboPattern,limboShuffle,limboWatchAt,limboTrackSeconds} from '../web/limbo-keys.js';
import {achievements,achievementById,achievementChallenge,achievementMaterial,achievementProgress,achievementXp} from '../web/progression-rules.js';
import {ico} from '../web/icons.js';
import {bannerGuarantees,bannerOdds,bannerOddsBreakdown,bannerPity,bannerPrice,demonBanners,demonCatalogue,demonPity,prepareDemonPull,rollDemonBanner} from '../web/demon-banner.js';
import {demonKeyDailyStock,demonKeyPrice,demonKeyRestockMs,demonKeyStock,starterDemonKeys} from '../web/demon-keys.js';
import {serializeWallet} from '../server/wallet-storage.mjs';
import {offlinePackRestockMs,packAvailability,packRestockMs,packStockLimit} from '../web/pack-stock.js';
import {cardRarity} from '../web/card-rarity.js';
import {finishPercent} from '../web/card-finishes.js';
import {kingdomVisitors} from '../server/kingdom-visitors.mjs';
import {kingdomNavigation} from '../client/kingdom-navigation.js';
import {createKingdomWalker,kingdomCubeAnimations} from '../client/kingdom-walkers.js';
import {routeKingdomTrail} from '../client/kingdom-trail.js';
import {rareTiers,revealTier} from '../web/rare-reveal-tiers.js';
import {cubeCatalog,cubeRewardForAchievement,cubeWithColors,neutralCubeColors,ownsCube,playerCube,saveCubeColors,visitorCube} from '../web/cube-catalog.js';
import {noLiferAchievement,playtimeGoalMs,playtimeHeartbeatMs} from '../web/playtime-rules.js';
import {paintIconPixels} from '../web/cube-appearance.js';
import {cardImageSources,levelImageSources,nextLevelImage} from '../web/level-art.js';
import {arenaScenePath,campaignScene,pvpScene,tierScene} from '../web/arena-scenes.js';
import {iconKitShapes} from '../web/icon-kit-data.js';
import {kingdomCreators} from '../server/kingdom-creator-catalog.mjs';
import {buildDrillAvatar} from '../client/drill-avatar.js';
import {cubeSculpture} from '../client/cube-sculptures.js';
import {createGeometry} from '../web/scene-gl.js';
import {softwareRendererFor} from '../web/scene-software.js';

const origin='https://game.example';
const pool=createCardPool(path=>JSON.parse(fs.readFileSync(new URL('../web'+path,import.meta.url),'utf8')));
const nonAchievementXp=wallet=>wallet.playerXp-(wallet.achievementRewardXp||0);

function fixture(account={}) {
 const {DB,sqlite}=createGameDatabase();
 function call(path='/api/game',{cookie,subject,body,signal,from=origin}={}){
  const headers=new Headers();
  if(cookie)headers.set('Cookie',cookie);
  if(subject)headers.set('oai-authenticated-user-id',subject);
  if(body){
   headers.set('Content-Type','application/json');
   headers.set('Origin',from);
  }
  return worker.fetch(new Request(origin+path,{method:body?'POST':'GET',headers,signal,body:body?JSON.stringify(body):undefined}),{DB,...account});
 }
 async function open(subject){
  const response=await call('/api/game',{subject});
  assert.equal(response.status,200);
  const cookie=response.headers.get('set-cookie');
  const id=sqlite.prepare('SELECT player_id FROM game_profiles ORDER BY rowid DESC LIMIT 1').get().player_id;
  return {cookie:cookie?.split(';')[0],subject,id};
 }
 const command=(session,action,args={},requestId=crypto.randomUUID())=>call('/api/game',{...session,body:{action,args,requestId}});
 const wallet=session=>call('/api/game',{...session}).then(r=>r.json()).then(data=>data.wallet);
 const store=(id,update)=>{
  const {wallet}=sqlite.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(id);
  const state=JSON.parse(wallet);update(state);
  sqlite.prepare('UPDATE game_profiles SET wallet=? WHERE player_id=?').run(JSON.stringify(state),id);
 };
 const addCards=(id,rows)=>{
  const add=sqlite.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?)');
  for(const row of rows)add.run(id,row[0],JSON.stringify({id:row[0],row,copies:2,holoCopies:0,antimatterCopies:0}));
 };
 return {call,open,command,wallet,store,addCards,sqlite,DB};
}

test('card odds and profile balances keep rare drops and quadrillions readable',()=>{
 assert.equal(formatDrawOdds(1.0782),'≈ 1 in 93');
 assert.equal(formatDrawOdds(0.002),'1 in 50K');
 assert.equal(formatDrawOdds(100/191430),'≈ 1 in 191.4K');
 assert.equal(formatDrawOdds(80),'1 in 1.25');
 assert.equal(formatDrawOdds(100),'1 in 1');
 assert.notEqual(formatDrawOdds(99.99),'1 in 1');
 for(const missing of [0,NaN,null])assert.equal(formatDrawOdds(missing),'Unavailable');
 assert.equal(compactStat(3_438_086_260_867_528),'3.4Q');
 assert.equal(compactStat(999_999),'1M');
 assert.equal(combatLogText('Artemis 13 used Crescent Shot on Acheron · 33551272 damage, knockout.'),'Artemis 13 used Crescent Shot on Acheron · 33.6M damage, knockout.');
 assert.equal(combatLogText('Card 123456 · +12,345 coins.'),'Card 123456 · +12.3K coins.');
 assert.equal(compactStat(4_187),'4.2K');
 assert.equal(compactStat(273_360_973_724.6),'273.4B');
 assert.equal(compactStat(245_324_324_324_324),'245.3T');
 assert.equal(compactStat(1e303),'1Ce');
 assert.equal(compactStat(-4.25e36),'-4.3UDc');
});

test('Help resolves to the current guide on reward, progression and shop routes',()=>{
 for(const [section,tier,id] of [
  ['leaderboard','daily-rewards','daily-rewards'],['progression','progression','progression'],
  ['progression','achievements','achievements'],['trading','trading','trading'],['gacha','keys','demon-key-shop'],
  ['gacha','banner-test','demon-banners'],['gacha','banners','demon-banners']
 ]){
  assert.equal(sectionGuideId(section,tier),id);
  assert.ok(sectionGuides[id].art&&sectionGuides[id].steps.length);
 }
});

test('guest profiles stay isolated and actions require the game origin',async()=>{
 const f=fixture(),a=await f.open(),b=await f.open();
 assert.notEqual(a.cookie,b.cookie);
 assert.match(a.cookie,/^__Host-gdlb-save=[a-f0-9]{64}$/);
 assert.equal((await f.command({},'mine.tap')).status,401);
 assert.equal((await f.call('/api/game',{...a,from:'https://elsewhere.example',
  body:{action:'mine.tap',args:{},requestId:crypto.randomUUID()}})).status,403);
 assert.equal((await f.command(a,'wallet.set',{coins:9000000})).status,400);
 f.store(a.id,w=>{w.playerXp=playerXpAt(3)});
 assert.equal((await f.command(a,'mine.code',{code:'john'})).status,200);
 assert.equal((await f.wallet(a)).coins,1150);
 assert.equal((await f.wallet(b)).coins,150);
});

test('pack purchase commits the debit, cards, and receipt together',async()=>{
 const f=fixture(),session=await f.open(),id=crypto.randomUUID();
 f.store(session.id,w=>{w.playerXp=playerXpAt(2)});
 const requests=await Promise.all([f.command(session,'pack.buy',{packId:'common',quantity:1},id),
  f.command(session,'pack.buy',{packId:'common',quantity:1},id)]);
 const pulls=await Promise.all(requests.map(async res=>{assert.equal(res.status,200);return (await res.json()).opening;}));
 assert.deepEqual(pulls[0],pulls[1]);
 assert.equal(pulls[0].opened,pulls[0].quantity);
 const paid=await f.wallet(session);
 assert.equal(paid.coins,75);
 assert.equal(paid.pending,null);
 assert.equal(paid.lastPull.id,pulls[0].id);
 assert.equal(nonAchievementXp(paid),playerXpAt(2)+5);
 assert.equal(paid.demonKeys,starterDemonKeys+(paid.achievementKeysPaid||0));
 const {cards}=await (await f.call('/api/game?view=cards',session)).json();
 assert.equal(cards.reduce((sum,entry)=>sum+entry.copies,0),4);
 assert.equal((await f.command(session,'pack.advance',{id:pulls[0].id,opened:1})).status,200);
 const complete=await f.wallet(session);
 assert.equal(complete.lastPull.id,pulls[0].id);
 assert.equal(complete.playerXp,paid.playerXp);
 assert.equal(complete.demonKeysToClaim,undefined);
});

test('pack shelf and receipt prices stay exact for every available quantity',()=>{
 const units={'':1,K:1e3,M:1e6,B:1e9};
 for(const pack of packs)for(let count=1;count<=packStockLimit;count++){
  const price=pack.price*count;
  const [,amount,suffix]=/^([0-9.]+)([KMB]?)$/.exec(formatPackPrice(price));
  assert.equal(Math.round(Number(amount)*units[suffix]),price);
 }
});

test('each coin pack charges its advertised price and rejects a one-coin shortfall',async()=>{
 const f=fixture(),player=await f.open();
 assert.deepEqual(packs.map(p=>p.price),[75,525,6000,75_000,450_000,2_250_000,45_000_000,675_000_000]);
 for(const {id:packId,price} of packs){
  f.store(player.id,w=>{w.coins=price-1;w.playerXp=playerXpAt(30)});
  const buy=()=>f.command(player,'pack.buy',{packId,quantity:1});
  assert.equal((await buy()).status,400);
  f.store(player.id,w=>{w.coins=price});
  const response=await buy();
  assert.equal(response.status,200);
  const {wallet,opening}=await response.json();
  assert.equal(wallet.coins,0);
  assert.equal(opening.coinCost,price);
 }
});

test('a paid draw keeps its original receipt after another purchase and a delayed retry',async t=>{
 const now=Date.now();
 t.mock.timers.enable({apis:['Date'],now});
 const f=fixture(),player=await f.open(),requestId=crypto.randomUUID();
 f.store(player.id,w=>{w.playerXp=playerXpAt(2)});
 const args={packId:'common',quantity:1};
 const purchase=await f.command(player,'pack.buy',args,requestId);
 assert.equal(purchase.status,200);
 const {opening:original}=await purchase.json();
 t.mock.timers.setTime(now+3*24*3600_000);
 const successor=(await f.command(player,'pack.buy',args).then(r=>r.json())).opening;
 assert.notEqual(successor.id,original.id);
 const before=await f.wallet(player);
 const replay=await f.command(player,'pack.buy',args,requestId);
 assert.equal(replay.status,200);
 const {opening,wallet}=await replay.json();
 assert.deepEqual(opening,original);
 assert.equal(wallet.lastPull.id,successor.id);
 assert.equal(wallet.coins,before.coins);
 assert.equal(wallet.playerXp,before.playerXp);
 assert.equal((await f.command(player,'pack.buy',{...args,quantity:2},requestId)).status,409);
});

test('Gacha activity reports fresh cards, unclaimed gems, and eligible merges',async()=>{
 const f=fixture(),session=await f.open();
 const row=(await pool('Easy')).at(-1);
 f.addCards(session.id,[row]);
 const at=Date.now()-10;
 f.sqlite.prepare("UPDATE game_cards SET card=json_set(card,'$.last',?) WHERE player_id=?").run(at,session.id);
 const activity=async()=>{
  const response=await f.call('/api/game?view=gacha-activity',session);
  assert.equal(response.status,200);
  return (await response.json()).activity;
 };
 assert.deepEqual(await activity(),{unclaimed:1,latest:at,mergeReady:true});
 const seen=await f.command(session,'collection.seen',{through:at});
 assert.equal((await seen.json()).wallet.collectionSeenThrough,at);
 assert.equal((await f.command(session,'collection.seen',{through:Date.now()+100000})).status,400);
 f.store(session.id,wallet=>{wallet.injuries={[row[0]]:Date.now()+100000};});
 assert.deepEqual(await activity(),{unclaimed:1,latest:at,mergeReady:false});
 const claim=await f.command(session,'card.claim',{tier:1,ids:[row[0]]});
 assert.equal(claim.status,200);
 assert.deepEqual(await activity(),{unclaimed:0,latest:at,mergeReady:false});
});

test('Gacha history saves completed openings once, paginates equal timestamps and stays private',async()=>{
 const f=fixture(),player=await f.open(),other=await f.open();
 const list=(query='',session=player)=>f.call('/api/game?view=gacha-history'+query,session);
 const first=async(query='')=>(await (await list(query)).json())['gacha-history'];
 assert.deepEqual(await first(),{entries:[],next:null});
 assert.equal((await list('',{})).status,401);
 f.store(player.id,w=>{w.playerXp=playerXpAt(2)});
 const bought=await f.command(player,'pack.buy',{packId:'common',quantity:2});
 const {opening:pending,wallet:paid}=await bought.json();
 assert.equal(paid.pending,null);
 assert.equal((await first()).entries[0].id,pending.id);
 const request=crypto.randomUUID();
 const finished=await Promise.all([request,request,crypto.randomUUID()].map(key=>
  f.command(player,'pack.advance',{id:pending.id,opened:2},key)));
 for(const response of finished)assert.equal(response.status,200);
 const [pack]= (await first()).entries;
 assert.deepEqual([pack.id,pack.quantity,pack.cards,pack.coinCost],[pending.id,2,8,150]);
 assert.ok(pack.openedAt>0);
 const detail=await first('&opening='+pending.id);
 assert.equal(detail.opening.opened,2);
 assert.deepEqual(detail.opening.rows,pending.rows);
 assert.deepEqual(detail.opening.serials,pending.serials);
 assert.equal((await list('&opening='+pending.id,other)).status,404);
 assert.deepEqual((await (await list('',other)).json())['gacha-history'].entries,[]);
 assert.deepEqual((await first('&source=banners')).entries,[]);

 f.store(player.id,w=>{w.playerXp=playerXpAt(20);w.demonKeys=20;
  w.demonBanner.pity={special:{legendary:98,mythic:203}};});
 const demon=(await (await f.command(player,'demon.pull',{banner:'special',quantity:1})).json()).opening;
 assert.deepEqual(demon.guarantees,[{draw:0,tier:'ancient'}]);
 assert.equal((await f.command(player,'pack.advance',{id:demon.id,opened:1})).status,200);
 const [banner]=(await first('&source=banners')).entries;
 assert.deepEqual([banner.id,banner.banner,banner.keyCost,banner.guarantees],[demon.id,'special',2,1]);
 assert.deepEqual((await first('&source=packs')).entries.map(entry=>entry.id),[pending.id]);
 assert.deepEqual((await first('&opening='+demon.id)).opening.guarantees,demon.guarantees);

 const insert=f.sqlite.prepare('INSERT INTO game_gacha_history(player_id,opening_id,opened_at,source,opening) VALUES(?,?,?,?,?)');
 for(let i=0;i<13;i++){
  const id=crypto.randomUUID();
  insert.run(player.id,id,pack.openedAt,'packs',JSON.stringify({...detail.opening,id}));
 }
 const newer=await first(),older=await first('&before='+encodeURIComponent(newer.next));
 assert.equal(newer.entries.length,12);
 assert.equal(older.entries.length,3);
 assert.equal(new Set([...newer.entries,...older.entries].map(row=>row.id)).size,15);
 assert.equal(older.next,null);
 assert.equal((await list('&before=bad')).status,400);
});

test('Coin announcements start at Ancient and keep their own 20 entries alongside Exotic+ Gacha',async()=>{
 const {announceGachaOpening}=await import('../server/gacha-announcements.mjs');
 const f=fixture(),player=await f.open(),viewer=await f.open();
 const announce=async(coinCost,ranks)=>{
  const rows=ranks.map((rank,i)=>[1000+i,'Level '+i,'Tester',0,0,0,'Extreme Demon',10,'XL',0,rank]);
  const opening={id:crypto.randomUUID(),rows,coinCost};
  const statements=announceGachaOpening(f.DB,player.id,opening,Date.now(),'? IS NOT NULL AND ?>=0 AND ? IS NOT NULL',0,'test');
  if(statements.length)await f.DB.batch(statements);
 };
 const feed=async(coin=false)=>{
  const res=await f.call('/api/game?view=gacha-announcements'+(coin?'&feed=coins':''),viewer);
  assert.equal(res.status,200);
  return (await res.json())['gacha-announcements'].entries.map(e=>e.card.rank);
 };
 await announce(100,[800,799,390]);
 await announce(0,[450,310]);
 assert.deepEqual(await feed(true),[390,799]);
 assert.deepEqual(await feed(),[310,390]);
 await announce(100,Array(25).fill(450));
 assert.deepEqual(await feed(true),Array(20).fill(450));
 assert.deepEqual(await feed(),[310,390]);
 await announce(0,Array(22).fill(100));
 assert.deepEqual(await feed(),Array(20).fill(100));
 assert.deepEqual(await feed(true),Array(20).fill(450));
 assert.equal((await f.command(player,'gacha.announcements.remove',{coinPack:true})).status,200);
 assert.deepEqual(await feed(true),[]);
 assert.equal((await feed()).length,20);
});

test('Gacha announcements share the latest 20 qualifying real pulls and enforce removal permissions',async t=>{
 const account={},f=fixture(account),player=await f.open(),other=await f.open();
 const feed=async session=>{
  const response=await f.call('/api/game?view=gacha-announcements',session);
  assert.equal(response.status,200);
  return (await response.json())['gacha-announcements'];
 };
 const forcedPity=session=>f.store(session.id,w=>{
  w.playerXp=playerXpAt(28);w.demonKeys=100;
  w.demonBanner.pity={pro:{mythic:199}};
 });
 const openPro=(session,requestId)=>f.command(session,'demon.pull',{banner:'pro',quantity:1},requestId);
 t.mock.method(crypto,'getRandomValues',array=>{array.fill(0);return array;});
 assert.deepEqual(await feed(other),{entries:[],sharing:true,admin:false});
 forcedPity(player);
 const request=crypto.randomUUID();
 const replies=await Promise.all([openPro(player,request),openPro(player,request)]);
 const openings=await Promise.all(replies.map(async res=>{assert.equal(res.status,200);return (await res.json()).opening;}));
 assert.equal(openings[0].id,openings[1].id);
 const [entry]= (await feed(other)).entries;
 assert.equal((await feed(other)).entries.length,1);
 assert.equal(entry.card.name,openings[0].rows[0][1]);
 assert.equal(entry.card.difficulty,'Extreme Demon');
 assert.equal(entry.card.rarity,'secret');
 assert.equal(entry.card.finish,'holo');
 assert.equal(entry.mine,false);
 assert.equal((await feed(player)).entries[0].mine,true);
 assert.equal((await f.command(other,'gacha.announcements.remove',{id:entry.id})).status,403);
 assert.equal((await feed(other)).entries[0].id,entry.id);
 assert.equal((await f.command(other,'gacha.announcements.remove',{all:true})).status,403);
 assert.equal((await f.command(player,'gacha.announcements.remove',{id:entry.id})).status,403);
 assert.equal((await f.command(player,'gacha.announcements.remove')).status,200);
 assert.equal((await feed(other)).entries.length,0);
 assert.equal((await f.call('/api/game?view=gacha-history&opening='+openings[0].id,player)).status,200);

 assert.equal((await f.command(player,'gacha.announcements.sharing',{enabled:false})).status,200);
 forcedPity(player);
 assert.equal((await openPro(player)).status,200);
 assert.deepEqual(await feed(player),{entries:[],sharing:false,admin:false});
 assert.equal((await f.command(player,'gacha.announcements.sharing',{enabled:true})).status,200);
 for(let i=0;i<22;i++){
  const session=i%2?other:player;
  forcedPity(session);
  assert.equal((await openPro(session)).status,200);
 }
 const latest=(await feed(player)).entries;
 assert.equal(latest.length,20);
 assert.ok(latest.every((row,index)=>!index||latest[index-1].id>row.id));
 assert.equal((await f.command(player,'gacha.announcements.remove')).status,200);
 assert.deepEqual((await feed(player)).entries,latest.filter(row=>!row.mine));
 const discord='123456789012345678';
 Object.assign(account,{discordUser:discord,adminDiscordId:discord});
 const owner=await f.open();
 const moderation=await feed(owner);
 assert.equal(moderation.admin,true);
 assert.equal((await f.command(owner,'gacha.announcements.remove',{id:moderation.entries[0].id})).status,200);
 assert.deepEqual((await feed(owner)).entries,moderation.entries.slice(1));
 assert.equal((await f.command(owner,'gacha.announcements.remove',{all:true})).status,200);
 assert.equal((await feed(owner)).entries.length,0);
});

test('History migration restores the last completed opening without inventing a date',async()=>{
 const f=fixture(),player=await f.open(),admin=await f.open();
 const id=crypto.randomUUID(),row=(await pool('Hard'))[0];
 const opening={id,packId:'common',opened:1,quantity:1,rows:[row],sizes:[1],holos:[]};
 f.store(player.id,w=>{w.lastPull=opening;});
 f.store(admin.id,w=>{w.lastPull={...opening,adminTest:true};});
 f.sqlite.exec('DROP TABLE game_gacha_history');
 f.sqlite.exec(fs.readFileSync(new URL('../drizzle/0015_gacha_history.sql',import.meta.url),'utf8'));
 const response=await f.call('/api/game?view=gacha-history&opening='+id,player);
 const saved=(await response.json())['gacha-history'];
 assert.deepEqual(saved,{openedAt:null,opening});
 assert.equal((await f.call('/api/game?view=gacha-history&opening='+id,admin)).status,404);
});

test('merge history commits the confirmed pairs and finishes once and separates them from gacha openings',async()=>{
 const f=fixture(),player=await f.open(),other=await f.open(),key=crypto.randomUUID();
 const list=async(query='',session=player)=>(await (await f.call('/api/game?view=merge-history'+query,session)).json())['merge-history'];
 const rows=await pool('Extreme Demon'),source=rows.find(row=>row[10]===1532);
 f.store(player.id,w=>{w.playerXp=playerXpAt(8);});
 f.addCards(player.id,[source]);
 f.sqlite.prepare("UPDATE game_cards SET card=json_set(card,'$.copies',3,'$.holoCopies',1,'$.antimatterCopies',1) WHERE player_id=?").run(player.id);
 assert.deepEqual(await list(),{entries:[],next:null});
 assert.equal((await f.call('/api/game?view=merge-history')).status,401);
 assert.equal((await f.command(player,'card.merge',{expectedReady:2})).status,400);
 assert.equal((await f.command(player,'card.merge',{expectedReady:1,expectedSources:[1]})).status,400);
 const args={id:source[0],expectedCopies:3,pairs:1,expectedRevision:0};
 const responses=await Promise.all([f.command(player,'card.merge',args,key),f.command(player,'card.merge',args,key)]);
 for(const response of responses){
  assert.equal(response.status,200);
  const result=(await response.json()).result;
  assert.equal(result.merge.id,key);
  assert.equal(result.groups,undefined);
 }
 const {entries}=await list();
 assert.deepEqual(entries.map(({id,mode,count,gems})=>({id,mode,count,gems})),[{id:key,mode:'selected',count:1,gems:1.4}]);
 const details=await list('&merge='+key),[group]=details.groups;
 assert.deepEqual([group.source[0],group.inputs,group.finish,group.count,group.gemTenths],[source[0],['standard','holo'],'holo',1,14]);
 assert.equal(group.row[0],details.receipt.row[0]);
 assert.ok(group.row[10]>=1527&&group.row[10]<=1531);
 assert.deepEqual(await list('',other),{entries:[],next:null});
 assert.equal((await f.call('/api/game?view=merge-history&merge='+key,other)).status,404);
 assert.equal((await f.call('/api/game?view=merge-history&before=invalid',player)).status,400);
 assert.equal((await f.call('/api/game?view=merge-history&merge='+key+'&offset=invalid',player)).status,400);
 const bulkInputs=rows.filter(row=>row[10]>=600&&row[10]%7===600%7&&row[10]<1500).slice(0,110);
 f.addCards(player.id,bulkInputs);
 assert.equal((await f.command(player,'card.merge',{expectedRevision:0})).status,400);
 const bulk=(await (await f.command(player,'card.merge',{expectedReady:bulkInputs.length})).json()).result.merge;
 assert.equal(bulk.mode,'all');
 assert.equal(bulk.count,bulkInputs.length);
 const all=[];
 let data=await list('&merge='+bulk.id);
 while(true){
  all.push(...data.groups);
  if(data.next===null)break;
  data=await list('&merge='+bulk.id+'&offset='+data.next);
 }
 assert.equal(all.length,bulkInputs.length);
 assert.deepEqual(new Set(all.map(g=>g.source[0])),new Set(bulkInputs.map(row=>row[0])));
 assert.equal(all.reduce((n,g)=>n+g.gemTenths,0),Math.round(bulk.gems*10));
 f.sqlite.prepare('DELETE FROM game_requests WHERE player_id=? AND request_id=?').run(player.id,key);
 const retried=(await (await f.command(player,'card.merge',args,key)).json()).result;
 assert.deepEqual(retried.merge,details.receipt);
 assert.equal((await list()).entries.length,2);
 const gacha=async()=>(await (await f.call('/api/game?view=gacha-history',player)).json())['gacha-history'];
 assert.deepEqual((await gacha()).entries,[]);
 const opened=(await (await f.command(player,'pack.buy',{packId:'common',quantity:1})).json()).opening;
 assert.equal((await gacha()).entries[0].id,opened.id);
 assert.equal((await list()).entries.length,2);
 const save=f.sqlite.prepare('INSERT INTO game_merge_history(player_id,merge_id,merged_at,receipt,group_count) VALUES(?,?,?,?,0)');
 for(let i=0;i<12;i++)save.run(player.id,crypto.randomUUID(),details.mergedAt,JSON.stringify(details.receipt));
 const newest=await list(),older=await list('&before='+encodeURIComponent(newest.next));
 assert.equal(newest.entries.length,12);
 assert.equal(older.entries.length,2);
 assert.equal(new Set([...newest.entries,...older.entries].map(item=>item.id)).size,14);
 assert.equal(older.next,null);
});

test('older merge summaries survive migration without invented pairs or dates',async()=>{
 const f=fixture(),p=await f.open(),other=await f.open(),row=(await pool('Hard'))[0];
 const lastMerge={from:'First',row,gems:.9,count:3,highlights:[{row,count:2,finish:'standard'}]};
 f.store(p.id,w=>{w.lastMerge=lastMerge;});
 f.sqlite.exec('DROP TABLE game_merge_results; DROP TABLE game_merge_history');
 f.sqlite.exec(fs.readFileSync(new URL('../drizzle/0016_merge_history.sql',import.meta.url),'utf8'));
 const path='/api/game?view=merge-history&merge=legacy',result=(await (await f.call(path,p)).json())['merge-history'];
 assert.equal(result.mergedAt,null);
 assert.deepEqual(result.receipt,lastMerge);
 assert.deepEqual(result.groups,[]);
 assert.equal((await f.call(path,other)).status,404);
});

function feedingPreview(f,player,targetId,sources,onlySpares=true){
 const query=f.sqlite.prepare('SELECT card FROM game_cards WHERE player_id=?');
 const cards=query.all(player.id).map(row=>JSON.parse(row.card));
 const target=cards.find(card=>card.id===targetId);
 const wallet=JSON.parse(f.sqlite.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(player.id).wallet);
 const options=feedingOptions(cards,wallet,target,onlySpares);
 const lines=sources?sources.map(({id,count})=>({...options.find(option=>option.id===id),count})):allFeedLines(options);
 const plan=planFeeding(cardGrowth(wallet.training?.[targetId],target.row[6]).room,lines);
 return {plan,expectedPlan:feedPlanKey(plan),confirmedTop:topFeedKey(plan),confirmedWaste:plan.wasted};
}

test('card feeding scales XP, leaves ineffective copies intact, and preserves spares atomically',async()=>{
 const f=fixture(),player=await f.open();
 const [target,other]=await pool('Hard'),[weaker]=await pool('Normal'),[cheap]=await pool('Auto'),[light]=await pool('Easy');
 const [extreme]=await pool('Extreme Demon');
 f.addCards(player.id,[target,other,weaker,cheap,light,extreme]);
 f.store(player.id,w=>{w.playerXp=playerXpAt(8)});
 const asSpare=row=>({row,copies:2});
 const worth=feedValue(target),same=feedQuote(asSpare(target),worth),less=feedQuote(asSpare(weaker),worth);
 assert.equal(same.xp,60);
 assert.ok(less.eligible&&less.xp>0&&less.xp<25*less.value/worth);
 assert.equal(feedQuote(asSpare(cheap),worth).xp,0);
 assert.equal(feedQuote(asSpare(light),worth).xp,1);
 const rankedXP=[1600,1000,600,200,100,50,10,1].map(rank=>{
  const row=[...extreme];row[10]=rank;
  return feedQuote(asSpare(row),worth).xp;
 });
 assert.deepEqual(rankedXP,[1237,1300,1362,1423,1486,1547,1609,1672]);
 assert.equal(feedQuote(asSpare(target),worth*20).eligible,true);
 assert.equal(feedQuote(asSpare(target),worth*20+1).eligible,true);
 assert.equal(feedQuote(asSpare(cheap),feedValue(extreme)).xp,0);
 const window=(await pool('Impossible')).find(row=>row[1]==='Open Window');
 const grief=(await pool('Extreme Demon')).find(row=>row[10]===1);
 const [insane]=await pool('Insane');
 assert.deepEqual([cheap,weaker,insane,grief].map(row=>feedQuote(asSpare(row),feedValue(window)).xp),[0,1,6,1201]);
 assert.equal(feedQuote(asSpare(target),worth*.4).valuable,true);
 assert.equal(feedQuote(asSpare(target),worth*.4+1).valuable,false);
 const remaining=async id=>{
  const {card}=f.sqlite.prepare('SELECT card FROM game_cards WHERE player_id=? AND level_id=?').get(player.id,id);
  return JSON.parse(card);
 };
 const line=row=>({id:row[0],count:1});
 const submit=(sources,id=crypto.randomUUID(),extra={})=>f.command(player,'card.feed',{targetId:target[0],sources,...extra},id);
 assert.equal((await f.command(player,'card.feed',{targetId:extreme[0],sources:[line(extreme),line(cheap)]})).status,400);
 assert.equal((await remaining(extreme[0])).copies,2);
 assert.equal((await remaining(other[0])).copies,2);
 assert.equal((await submit([line(other),line(other)])).status,400);
 assert.equal((await f.command(player,'card.feed',{targetId:extreme[0],sourceId:cheap[0],count:1,xp:40000})).status,400);
 f.sqlite.prepare("UPDATE game_cards SET card=json_set(card,'$.copies',3,'$.holoCopies',1,'$.antimatterCopies',1) WHERE player_id=? AND level_id=?").run(player.id,other[0]);
 const invalid=await submit([line(other),line(cheap)]);
 assert.equal(invalid.status,400);
 assert.match((await invalid.json()).error,/0 XP/);
 assert.equal((await remaining(cheap[0])).copies,2);
 assert.equal((await remaining(other[0])).copies,3);
 const id=crypto.randomUUID(),sources=[line(other),line(weaker),line(light)];
 const {confirmedTop}=feedingPreview(f,player,target[0],sources);
 assert.equal((await submit(sources)).status,400);
 const first=await submit(sources,id,{confirmedTop}),retry=await submit(sources,id,{confirmedTop});
 assert.equal(first.status,200);assert.equal(retry.status,200);
 const {result,wallet}=await first.json();
 assert.equal(result.consumed,3);
 assert.equal(result.xp,feedQuote(asSpare(other),worth).xp+less.xp+1);
 assert.equal(wallet.training[target[0]].xp,result.xp);
 assert.equal((await retry.json()).wallet.training[target[0]].xp,result.xp);
 const protectedCard=await remaining(other[0]);
 assert.deepEqual([protectedCard.copies,protectedCard.holoCopies,protectedCard.antimatterCopies],[2,1,1]);
 assert.equal((await remaining(weaker[0])).copies,1);
 assert.equal((await remaining(cheap[0])).copies,2);
 assert.equal((await submit(sources)).status,400);
 const cap=cardLevelCap('Hard');
 f.store(player.id,w=>{w.training[target[0]].xp=xpAt(cap)-1;});
 f.sqlite.prepare("UPDATE game_cards SET card=json_set(card,'$.copies',4) WHERE player_id=? AND level_id=?").run(player.id,target[0]);
 const legacyPreview=feedingPreview(f,player,target[0],[{id:target[0],count:3}]);
 const legacy=await f.command(player,'card.feed',{targetId:target[0],sourceId:target[0],count:3,confirmedTop:legacyPreview.confirmedTop});
 assert.equal(legacy.status,200);
 const capped=(await legacy.json()).result;
 assert.deepEqual([capped.consumed,capped.xp,capped.after,capped.source.copies],[1,1,cap,3]);
 assert.equal((await submit([line(target)])).status,400);
});

test('feeding a high-value spare requires confirmation and reports the exact XP overflow',async()=>{
 const f=fixture(),player=await f.open();
 const [target]=await pool('Auto'),[high]=await pool('Extreme Demon'),[hard]=await pool('Hard');
 f.addCards(player.id,[target,high,hard]);
 f.store(player.id,w=>{w.playerXp=playerXpAt(8);w.training={[target[0]]:{xp:18}};});
 const count=id=>JSON.parse(f.sqlite.prepare('SELECT card FROM game_cards WHERE player_id=? AND level_id=?').get(player.id,id).card).copies;
 const feeds=(target,sources,extra)=>f.command(player,'card.feed',{targetId:target[0],sources,...extra});
 const source={id:high[0],count:1};
 const room=xpAt(5)-18,overflow=feedQuote({row:high,copies:2},feedValue(target)).xp-room;
 assert.ok(overflow>0);
 const {confirmedTop}=feedingPreview(f,player,target[0],[source]);
 for(const extra of [{},{confirmedWaste:0},{confirmedWaste:overflow,expectedXP:17}]){
  assert.equal((await feeds(target,[source],{confirmedTop,...extra})).status,400);
  assert.equal(count(high[0]),2);
 }
 assert.equal((await feeds(hard,[source],{})).status,400);
 const response=await feeds(target,[source,{id:target[0],count:1}],{confirmedTop,confirmedWaste:overflow,expectedXP:18});
 assert.equal(response.status,200);
 const {result,wallet}=await response.json();
 assert.deepEqual([result.consumed,result.before,result.after,result.xp,result.wasted],[1,1,5,room,overflow]);
 assert.equal(count(target[0]),2);
 assert.equal(count(high[0]),1);
 assert.equal(wallet.training[target[0]].xp,xpAt(5));
});

test('bulk feeding protects top-15 spends, reserves active copies and rejects stale reviews',async()=>{
 const f=fixture(),player=await f.open(),[target]=await pool('Extreme Demon');
 const basics=(await pool('Hard')).slice(0,19),roster=[target,...basics];
 f.addCards(player.id,roster);
 const setCopies=f.sqlite.prepare("UPDATE game_cards SET card=json_set(card,'$.copies',?,'$.holoCopies',?,'$.antimatterCopies',?) WHERE player_id=? AND level_id=?");
 for(const row of roster)setCopies.run(1,0,0,player.id,row[0]);
 const [squad,foil,drill,army,ranked]=basics;
 setCopies.run(2,1,1,player.id,foil[0]);setCopies.run(3,0,0,player.id,army[0]);
 f.store(player.id,w=>{
  w.playerXp=playerXpAt(12);w.squad=[squad[0]];w.training={[ranked[0]]:{xp:xpAt(5),endurance:150}};
  w.drills={test:{id:drill[0]}};w.armyRun={id:'test',players:[{row:army},{row:army}]};
 });
 const preview=(spares=true)=>feedingPreview(f,player,target[0],undefined,spares);
 const request=(args,nonce)=>f.command(player,'card.feed',{targetId:target[0],all:true,...args},nonce);
 const copies=id=>JSON.parse(f.sqlite.prepare('SELECT card FROM game_cards WHERE player_id=? AND level_id=?').get(player.id,id).card).copies;
 const defaultPlan=preview();
 assert.deepEqual(defaultPlan.plan.items.map(i=>[i.id,i.count]),[[army[0],1]]);
 const visible=await f.wallet(player);
 assert.deepEqual(new Map(visible.feedReservations),new Map([[drill[0],1],[army[0],2]]));
 const full=preview(false);
 assert.ok(full.plan.items.find(i=>i.id===ranked[0]).rank<=15);
 assert.ok(full.plan.items.some(i=>!i.rank));
 for(const row of [target,drill,squad,foil])assert.ok(!full.plan.items.some(i=>i.id===row[0]));
 const args={onlySpares:false,expectedPlan:full.expectedPlan,confirmedTop:full.confirmedTop};
 assert.equal((await request({...args,confirmedTop:''})).status,400);
 assert.equal((await request({...args,onlySpares:true})).status,400);
 assert.equal((await request({...args,expectedPlan:'old'})).status,400);
 assert.equal(copies(ranked[0]),1);
 const changing=basics.at(-1)[0];setCopies.run(3,0,0,player.id,changing);
 assert.equal((await request(args)).status,400);
 assert.equal(copies(army[0]),3);
 const fresh=preview(false),nonce=crypto.randomUUID();
 const confirmed={onlySpares:false,expectedPlan:fresh.expectedPlan,confirmedTop:fresh.confirmedTop};
 const result=await request(confirmed,nonce);assert.equal(result.status,200);
 assert.equal((await result.json()).result.consumed,fresh.plan.consumed);
 assert.equal((await request(confirmed,nonce)).status,200);
 for(const row of [target,squad,drill])assert.equal(copies(row[0]),1);
 assert.equal(copies(foil[0]),2);assert.equal(copies(army[0]),2);
 assert.equal(copies(ranked[0]),0);assert.equal(copies(changing),0);
});

test('Feed all keeps high-ranking cards when cheaper copies fill the last XP slot',async()=>{
 const f=fixture(),player=await f.open(),[target,...rest]=await pool('Hard'),[cheap]=await pool('Easy'),[zero]=await pool('Auto');
 f.addCards(player.id,[target,cheap,zero,...rest.slice(0,17)]);
 f.store(player.id,w=>{w.playerXp=playerXpAt(8);w.training={[target[0]]:{xp:xpAt(cardLevelCap('Hard'))-1}}});
 const {plan,expectedPlan,confirmedTop}=feedingPreview(f,player,target[0]);
 assert.equal(confirmedTop,'');assert.equal(plan.items.length,1);assert.equal(plan.items[0].id,cheap[0]);
 const res=await f.command(player,'card.feed',{targetId:target[0],all:true,expectedPlan});
 assert.equal(res.status,200);assert.equal((await res.json()).result.xp,1);
 const check=f.sqlite.prepare("SELECT SUM(json_extract(card,'$.copies')) n FROM game_cards WHERE player_id=?");
 assert.equal(check.get(player.id).n,39);
});

test('card-level caps apply by difficulty and preserve earned XP and old combat snapshots',()=>{
 const caps=[5,20,20,20,25,25,30,35,40,45,50,50];
 const categories=[...difficulties,'Impossible'];
 assert.deepEqual(categories.map(cardLevelCap),caps);
 for(const [i,difficulty] of categories.entries()){
  const cap=caps[i],progress={xp:xpAt(cap)-1};
  assert.equal(cardGrowth(progress,difficulty).level,cap-1);
  assert.deepEqual(addCardXP(progress,10,difficulty),{before:cap-1,after:cap,xp:1});
  assert.equal(cardGrowth(progress,difficulty).ratio,1);
  assert.equal(progress.xp,xpAt(cap));
 }
 const oldAuto={xp:xpAt(20)};
 assert.equal(addCardXP(oldAuto,8,'Auto').after,5);
 assert.equal(oldAuto.xp,xpAt(20));
 const row=[3,'Extreme','Player',null,null,null,'Extreme Demon',10,'Long',null,1];
 const training={xp:xpAt(42),endurance:100,drillsVersion:1};
 const first=statsFor(row,{...training,xp:xpAt(20)}),later=statsFor(row,training);
 assert.equal(later.level,42);
 assert.equal(later.training.xp,training.xp);
 assert.ok(later.maxHp>first.maxHp&&later.attack>first.attack);
 assert.equal(statsFor(row,training,2).level,20);
 assert.equal(statsFor(row,training,2).maxHp,first.maxHp);
});

test('merges pay the source difficulty and current Extreme Demon rank in both modes',()=>{
 assert.deepEqual(difficulties.map((_,tier)=>mergeRewardTenths(tier)),[0,1,2,3,4,5,7,8,10,12,14]);
 const ranks=[1,10,11,50,51,150,151,500,501];
 assert.deepEqual(ranks.map(rank=>mergeRewardTenths(10,rank)),[30,30,26,26,22,22,18,18,14]);
 const row=[101,'Source',null,null,null,null,'Normal',3];
 const near=[102,'Harder Normal',null,null,null,null,'Normal',3];
 const promotion=[103,'Promotion',null,null,null,null,'Hard',4];
 const plan=card=>card===row?{near:[near],next:[promotion]}:{near:[],next:[]};
 for(const args of [{},{id:101,expectedCopies:4,pairs:2}]){
  const wallet={gems:7.5},cards=[{id:101,row,copies:4}];
  fuseCollection(wallet,cards,plan,args,max=>max===1000?999:0);
  assert.equal(wallet.gems,7.9);
  assert.equal(wallet.lastMerge.gems,.4);
  assert.equal(wallet.lastMerge.count,2);
  assert.equal(cards[0].copies,0);
 }
 const wallet={gems:7.5};
 fuseCollection(wallet,[{id:101,row,copies:2}],plan,{},()=>0);
 assert.equal(wallet.lastMerge.promotions,1);
 assert.equal(wallet.lastMerge.gems,.2);
 assert.equal(wallet.gems,7.7);

 const auto=[104,'Auto Source',null,null,null,null,'Auto',1];
 const easy=[105,'Easy Promotion',null,null,null,null,'Easy',2];
 const harderAuto=[108,'Harder Auto',null,null,null,null,'Auto',1];
 fuseCollection(wallet,[{id:104,row:auto,copies:2}],card=>card===auto?{near:[harderAuto],next:[easy]}:{near:[],next:[]},{},()=>0);
 assert.equal(wallet.lastMerge.promotions,1);
 assert.equal(wallet.lastMerge.gems,0);
 assert.equal(wallet.gems,7.7);

 const oldRank=[106,'Old rank',null,null,null,null,'Extreme Demon',10,null,null,11];
 const stronger=[107,'Stronger',null,null,null,null,'Extreme Demon',10,null,null,7];
 fuseCollection(wallet,[{id:106,row:oldRank,copies:2}],card=>card===oldRank?{near:[stronger],next:[],position:8}:{near:[],next:[]});
 assert.equal(wallet.lastMerge.gems,3);
 assert.equal(wallet.gems,10.7);
});

test('merges keep the one-tier chance separate from the two-tier chance',()=>{
 const byTier=difficulties.map(()=>[]);
 const card=(id,tier,stars,rank=0)=>{
  const row=[id,'Card '+id,null,null,null,null,difficulties[tier],stars,'Long',null,rank];
  byTier[tier].push(row);
  return row;
 };
 const easy=card(201,1,2),otherEasy=card(202,1,2),normal=card(203,2,3),hard=card(204,3,4);
 const insaneDemon=card(205,9,10);
 card(206,9,10);
 const extreme=card(207,10,10,12),betterExtreme=card(208,10,10,9);
 const plan=createMergePlanner(byTier,difficulties);
 assert.deepEqual(mergeOdds(plan(easy)),{same:942,one:50,two:8});
 assert.deepEqual(mergeOdds(plan(insaneDemon)),{same:950,one:50,two:0});
 assert.deepEqual(mergeOdds(plan(extreme)),{same:1000,one:0,two:0});
 for(const [roll,steps,expected] of [[0,2,hard],[7,2,hard],[8,1,normal],[57,1,normal],[58,0,otherEasy],[999,0,otherEasy]]){
  const wallet={gems:0},source={id:easy[0],row:easy,copies:2,holoCopies:1};
  const {changed}=fuseCollection(wallet,[source],plan,{id:source.id,expectedCopies:2,pairs:1},max=>max===1000?roll:0);
  assert.equal(wallet.lastMerge.row,expected);
  assert.equal(wallet.lastMerge.promoted,steps>0);
  assert.equal(wallet.lastMerge.promotionSteps,steps);
  assert.equal(wallet.lastMerge.promotions,Number(steps>0));
  assert.equal(wallet.lastMerge.doublePromotions,Number(steps===2));
  assert.equal(changed.get(expected[0]).holoCopies,1);
  assert.equal(wallet.gems,.1);
 }
 for(const [roll,steps] of [[0,1],[49,1],[50,0]]){
  const wallet={gems:0};
  fuseCollection(wallet,[{id:insaneDemon[0],row:insaneDemon,copies:2}],plan,{},max=>max===1000?roll:0);
  assert.equal(wallet.lastMerge.promotionSteps,steps);
 }
 const wallet={gems:0};
 const {changed}=fuseCollection(wallet,[{id:easy[0],row:easy,copies:2},{id:extreme[0],row:extreme,copies:2}],plan,{},()=>0);
 assert.equal(wallet.lastMerge.row,betterExtreme);
 assert.equal(wallet.lastMerge.promoted,false);
 assert.equal(wallet.lastMerge.promotionSteps,0);
 assert.equal(wallet.lastMerge.promotions,1);
 assert.equal(wallet.lastMerge.doublePromotions,1);
 assert.equal(changed.get(hard[0]).copies,1);
});

test('authorized legacy migration keeps existing progress and commits once across retries',async()=>{
 const f=fixture({allowLegacyBrowserTransfer:true}),session=await f.open(),other=await f.open();
 const revision=f.sqlite.prepare('SELECT revision FROM game_profiles WHERE player_id=?');
 const before=revision.get(session.id).revision;
 const [row]=await pool('Easy');
 f.store(session.id,wallet=>{wallet.coins=20000;wallet.gems=12;});
 f.addCards(session.id,[row]);
 const saved={id:crypto.randomUUID(),wallet:{coins:10000,gems:24,training:{[row[0]]:{xp:100}},
  campaign:{1:{turns:12,survivors:3,tempo:true,squad:true}},arenaBest:{tier:10,score:9999999}},
  cards:[[row[0],3,1,0,1,0.2],[Number.MAX_SAFE_INTEGER,1,0,0,0]]};
 const [first,retry]=await Promise.all([f.call('/api/game/transfer',{...session,body:saved}),
  f.call('/api/game/transfer',{...session,body:saved})]);
 assert.equal(first.status,200);
 assert.equal(retry.status,200);
 assert.deepEqual((await first.json()).result,{id:saved.id,cards:1,skipped:1});
 assert.deepEqual((await retry.json()).result,{id:saved.id,cards:1,skipped:1});
 const wallet=await f.wallet(session);
 assert.equal(wallet.coins,20000);
 assert.equal(wallet.gems,24);
 assert.equal(wallet.training[row[0]].xp,100);
 assert.equal(wallet.campaign[1].turns,12);
 assert.equal(wallet.arenaBest,undefined);
 assert.equal(revision.get(session.id).revision,before+1);
 const {cards}=await (await f.call('/api/game?view=cards',session)).json();
 assert.equal(cards.length,1);
 assert.equal(cards[0].copies,3);
 assert.equal(cards[0].holoCopies,1);
 assert.deepEqual(cards[0].row,row);
 assert.equal((await f.call('/api/game/transfer',{...session,body:{...saved,id:crypto.randomUUID()}})).status,409);
 assert.equal((await f.call('/api/game/transfer',{...other,body:saved})).status,409);
 assert.equal((await f.call('/api/players',{...session,body:{alias:'Player'}})).status,403);
 assert.equal((await f.wallet(other)).coins,150);
 const versioned={id:crypto.randomUUID(),wallet:{coinEconomyVersion,coins:937.8,campaign:{
  1:{firstVersion:3,turns:9,clearPrize:936,tempo:true},11:{firstVersion:4,turns:8,clearPrize:780,masteryPrize:390,tempo:true,squad:true}
 }},cards:[]};
 assert.equal((await f.call('/api/game/transfer',{...other,body:versioned})).status,200);
 const restored=await f.wallet(other);
 assert.equal(restored.coins,937.8);
 assert.deepEqual([restored.campaign[1].firstVersion,restored.campaign[1].clearPrize],[3,936]);
 assert.deepEqual([restored.campaign[11].firstVersion,restored.campaign[11].masteryPrize],[4,390]);
 assert.equal(stageUnlocked(restored,2),false);
});

test('server-clock mine earnings and idempotent credits',async()=>{
 const f=fixture(),session=await f.open();
 f.store(session.id,w=>{w.playerXp=playerXpAt(3)});
 const id=crypto.randomUUID();
 for(const response of await Promise.all([f.command(session,'mine.tap',{count:18},id),f.command(session,'mine.tap',{count:18},id)])){
  assert.equal(response.status,200);
  assert.equal((await response.json()).result.gain,16.3);
 }
 assert.equal((await f.wallet(session)).coins,166.3);
 for(const count of [0,25,1.5])assert.equal((await f.command(session,'mine.tap',{count})).status,400);
 const tapped=await f.command(session,'mine.tap',{count:14}).then(response=>response.json());
 assert.equal(tapped.result.accepted,14);
 assert.equal(nonAchievementXp(tapped.wallet),playerXpAt(3)+1);
 f.store(session.id,w=>{w.mine={collectedAt:Date.now()-6*60*60*1000,machines:{cursor:1},skills:{},remainder:0};});
 const receipt=await f.command(session,'mine.collect').then(res=>res.json()).then(data=>data.result.receipt);
 assert.equal(receipt.elapsed,5*60*60*1000);
 assert.equal(receipt.coins,900);
});

test('offline coin collection grants no XP even with completed construction and earned achievements waiting',async()=>{
 const f=fixture(),player=await f.open(),xp=playerXpAt(8),now=Date.now();
 f.store(player.id,w=>{
  w.playerXp=xp;
  w.mine={collectedAt:now-6*60*60*1000,machines:{cursor:25},skills:{},remainder:0};
  w.kingdom={towerLevel:1,towerConstruction:{level:2,startedAt:now-61_000,endsAt:now-1000}};
 });
 const requestId=crypto.randomUUID();
 for(const response of await Promise.all([
  f.command(player,'mine.return',{awayMs:null},requestId),
  f.command(player,'mine.return',{awayMs:null},requestId)
 ])){
  assert.equal(response.status,200);
  const {wallet,result,reward}=await response.json();
  assert.equal(result.reserved,45_000);
  assert.equal(wallet.coins,startingCoins);
  assert.equal(wallet.playerXp,xp);
  assert.equal(wallet.kingdom.towerConstruction.level,2);
  assert.equal(reward,undefined);
  assert.deepEqual(wallet.mine.afk.pending.rows,[{id:'cursor',coins:45_000,capacity:45_000}]);
  assert.ok(wallet.mine.afk.pending.awayMs>=6*3600000);
 }
 const claimId=crypto.randomUUID();
 for(const response of await Promise.all([
  f.command(player,'mine.afk.claim',{},claimId),
  f.command(player,'mine.afk.claim',{},claimId)
 ])){
  const {wallet,result,reward}=await response.json();
  assert.equal(result.coins,45_000);
  assert.equal(wallet.coins,startingCoins+45_000);
  assert.equal(wallet.playerXp,xp);
  assert.equal(wallet.mine.afk.pending,undefined);
  assert.deepEqual(reward,{bonus:false,keys:false,coin:true});
 }
 assert.equal((await f.command(player,'mine.afk.claim',{coins:999999})).status,400);
 const completed=await f.command(player,'kingdom.tower.finish').then(response=>response.json());
 assert.equal(completed.result.tower.completed,true);
 assert.equal(nonAchievementXp(completed.wallet),xp+150);
});

test('a full AFK mine preserves the final tenth across machines and cannot double claim it',()=>{
 const start=1_000_000,end=start+mineAwayLimit;
 for(const remainder of [0,900]){
  const wallet={coins:0,mine:{collectedAt:start,machines:{cursor:13,press:3},skills:{},remainder,productionVersion:5}};
  const expected=remainder?160_363.7:160_363.6;
  assert.equal(mineEarnings(wallet,end).coins,expected);
  assert.equal(reserveAwayMine(wallet,end,null).reserved,expected);
  assert.equal(reserveAwayMine(wallet,end,null).reserved,0);
  assert.equal(wallet.mine.afk.pending.coins,expected);
 }
});

test('AFK storage distinguishes real absence from open-tab time and caps unclaimed coins per machine',()=>{
 const start=1_000_000;
 const wallet={coins:150,mine:{collectedAt:start,machines:{cursor:8,press:1},skills:{},remainder:0,productionVersion:2}};
 const ready=reserveAwayMine(wallet,start+3600000,30000);
 assert.equal(ready.reserved,30);
 assert.equal(wallet.coins,150+3570);
 assert.deepEqual(wallet.mine.afk.pending.rows,[
  {id:'cursor',coins:12,capacity:7200},{id:'press',coins:18,capacity:10800}
 ]);
 assert.equal(reserveAwayMine(wallet,start+3600000,null).reserved,0);
 const end=start+3600000+2*mineAwayLimit;
 assert.equal(reserveAwayMine(wallet,end,null).reserved,65_454.5-30);
 assert.equal(reserveAwayMine(wallet,end+60000,null).reserved,0);
 assert.equal(wallet.mine.afk.pending.coins,65_454.5);
 assert.equal(wallet.mine.afk.pending.awayMs,30000+2*mineAwayLimit+60000);
 assert.equal(wallet.coins,150+3570);
});

test('the hosted game accepts balances from server rules and closes browser imports',async()=>{
 const f=fixture({guestOnly:true,discordEnabled:true,discordUser:'984512340198234765'}),player=await f.open();
 const before=await f.wallet(player);
 const transfer=await f.call('/api/game/transfer',{...player,body:{id:crypto.randomUUID(),wallet:{coins:800,gems:30},cards:[]}});
 assert.equal(transfer.status,403);
 const directWrite=await f.call('/api/game',{...player,body:{
  action:'guide.seen',args:{id:'demon-key-shop'},requestId:crypto.randomUUID(),wallet:{gems:30}
 }});
 assert.equal(directWrite.status,400);
 const result=await f.call('/api/game',player).then(response=>response.json());
 assert.equal(result.browserSaveTransfer,undefined);
 assert.equal(result.wallet.coins,before.coins);assert.equal(result.wallet.gems,before.gems);
 assert.equal(result.wallet.demonKeys,before.demonKeys);
 assert.equal(result.wallet.legacyTransfer,undefined);
 f.sqlite.close();
});

test('wallet storage rejects invalid coin, gem, key, Mana and Star balances',()=>{
 const wallet={coins:23.4,gems:15.3,demonKeys:5,kingdom:{mana:30,stars:1,earnedStars:2}};
 assert.deepEqual(JSON.parse(serializeWallet(wallet)),wallet);
 for(const patch of [{coins:-.1},{coins:Infinity},{gems:15.23},{gems:1e304},
  {demonKeys:2.5},{kingdom:{mana:-1}},{kingdom:{stars:NaN}},{kingdom:{earnedStars:2.5}}]){
  assert.throws(()=>serializeWallet({...wallet,...patch}),{status:409});
 }
});

test('mine purchases keep machine and skill costs unchanged at the lower income rate',async t=>{
 const now=Date.now();
 t.mock.timers.enable({apis:['Date'],now});
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.playerXp=playerXpAt(8);w.coins=94.7;});
 const buy=(action,args)=>f.command(player,action,args).then(response=>response.json());
 const machine=await buy('mine.machine',{id:'cursor',mode:1});
 assert.deepEqual(machine.result,{count:1,cost:20});
 assert.equal(machine.wallet.coins,74.7);
 assert.equal(mineWalletRate(machine.wallet),2/11);
 const skill=await buy('mine.skill',{id:'pick'});
 assert.equal(skill.wallet.coins,14.7);
 assert.deepEqual(quoteMachine({coins:350},'cursor',10),{count:10,cost:340,affordable:true});
 assert.deepEqual(quoteMachine({coins:350,mine:machine.wallet.mine},'cursor','max'),{count:9,cost:320,affordable:true});
 assert.deepEqual(mineMachines.map(({rate})=>rate),[.2,2.4,8.8,26,110,580,30000,220000,2100000].map(rate=>rate*(10/11)));
});

test('Mana Orb cubes require Level 8 and charge once across concurrent equips',async()=>{
 const f=fixture(),player=await f.open(),id='02';
 const buy=()=>f.command(player,'cube.equip',{id});
 f.store(player.id,w=>{w.playerXp=playerXpAt(7);w.coins=10_000;w.kingdom={mana:200};});
 const locked=await buy();
 assert.equal(locked.status,400);
 assert.match((await locked.json()).error,/Level 8.*Mana Orbs/);
 assert.equal((await f.wallet(player)).kingdom.mana,200);
 f.store(player.id,w=>{w.playerXp=playerXpAt(8);w.kingdom.mana=99;});
 const short=await buy();
 assert.equal(short.status,400);
 assert.match((await short.json()).error,/100 Mana Orbs.*Mana Forge/);
 f.store(player.id,w=>{w.kingdom.mana=200;});
 const attempts=await Promise.all([buy(),buy()]);
 assert(attempts.every(attempt=>attempt.status===200));
 const receipts=await Promise.all(attempts.map(attempt=>attempt.json()));
 assert.equal(receipts.filter(({result})=>result.purchased).length,1);
 const wallet=await f.wallet(player);
 assert.equal(wallet.coins,10_000);
 assert.equal(wallet.kingdom.mana,100);
 assert.deepEqual(wallet.ownedCubes,[id]);
 assert.equal(wallet.equippedCube,id);
});

test('achievement cubes equip when earned with no Level 8 gate or purchase',async()=>{
 const f=fixture(),player=await f.open(),id='0';
 const equip=()=>f.command(player,'cube.equip',{id});
 assert.equal((await equip()).status,400);
 f.store(player.id,w=>{w.playerXp=playerXpAt(1);w.achievementProgress={battle:1};});
 const result=await equip();
 assert.equal(result.status,200);
 const {wallet,result:{purchased}}=await result.json();
 assert.equal(purchased,false);
 assert(ownsCube(wallet,id));
 assert.equal(wallet.equippedCube,id);
 assert.equal(wallet.coins,150);
 assert.equal((await f.command(player,'cube.colors',{id,primary:'#813ae8',secondary:'#52f0cc'})).status,200);
});

test('cube colors and the optional glow are saved per cube and shown on public Kingdoms',async()=>{
 const f=fixture(),owner=await f.open('cube-painter'),viewer=await f.open('cube-viewer');
 const starterPalette={primary:'#813AE8',secondary:'#52f0cc',glow:'#FE7AC1',glowEnabled:true};
 const savedPalette={...starterPalette,primary:'#813ae8',glow:'#fe7ac1'};
 const otherPalette={primary:'#22ccdd',secondary:'#f05080'};
 f.store(owner.id,w=>{
  w.playerXp=playerXpAt(8);w.coins=5_000_000;w.kingdom={mana:2200};
  w.ownedCubes=['305'];w.equippedCube='305';w.cubeColors={'305':otherPalette};
 });
 const paint=(id,colors)=>f.command(owner,'cube.colors',{id,...colors});
 const carryover=await (await f.command(owner,'cube.equip',{id:'305'})).json();
 assert.equal(carryover.result.cube.name,'Cube #289');
 assert.deepEqual(carryover.result.cube.palette,{...neutralCubeColors,...otherPalette});
 assert.equal(carryover.result.purchased,false);
 assert.equal((await paint('459',otherPalette)).status,400);
 assert.equal((await paint('01',{...starterPalette,secondary:'rgb(12, 0, 0)'})).status,400);
 assert.equal((await paint('01',{...starterPalette,glowEnabled:'true'})).status,400);
 assert.equal((await paint('01',{...starterPalette,glow:'yellow'})).status,400);
 assert.equal((await paint('01',{primary:starterPalette.primary})).status,400);
 const saved=await (await paint('01',starterPalette)).json();
 assert.deepEqual(saved.result.cube.palette,savedPalette);
 assert.deepEqual(saved.wallet.cubeColors['01'],savedPalette);
 assert.equal(saved.wallet.coins,5_000_000);
 assert.equal((await f.command(owner,'cube.equip',{id:'459'})).status,400);
 f.store(owner.id,w=>{
  w.armySeries=Object.fromEntries(armySeries.slice(0,30).map(({key})=>[key,7]));
  w.achievementProgress.version=7;
 });
 const equipped=await (await f.command(owner,'cube.equip',{id:'459'})).json();
 assert.deepEqual(equipped.result.cube.palette,neutralCubeColors);
 assert.equal(equipped.result.purchased,false);
 assert.equal(equipped.wallet.kingdom.mana,2200);
 assert.equal((await paint('459',otherPalette)).status,200);
 const receipt=await (await f.command(owner,'cube.equip',{id:'01'})).json();
 assert.deepEqual(receipt.result.cube.palette,savedPalette);
 assert.equal(receipt.wallet.coins,equipped.wallet.coins);
 assert.deepEqual((await f.wallet(owner)).cubeColors,{'01':savedPalette,'459':{...neutralCubeColors,...otherPalette},'305':otherPalette});
 const showcase=async()=>(await (await f.call('/api/players?view=kingdom&player='+owner.id,viewer)).json()).kingdom;
 const kingdom=await showcase();
 assert.equal(kingdom.cube,'01');
 assert.deepEqual(kingdom.cubeColors,savedPalette);
 const oldClient=await (await paint('01',otherPalette)).json();
 assert.deepEqual(oldClient.result.cube.palette,{...savedPalette,...otherPalette});
 await paint('01',{...otherPalette,glowEnabled:false});
 assert.deepEqual((await showcase()).cubeColors,{...savedPalette,...otherPalette,glowEnabled:false});
});

test('Cube 133 uses the reference palette for the catalog and old equipped portrait, and remembers new colors',()=>{
 const stock=cubeCatalog.find(cube=>cube.kit==='133');
 const reference={primary:'#beb5ff',secondary:'#3c3c3c',glow:'#beb5ff',glowEnabled:true};
 const red={primary:'#ff0000',secondary:'#ffffff',glow:'#a88bff',glowEnabled:true};
 const wallet={ownedCubes:['133'],cubeColors:{'133':red}};
 assert.deepEqual(cubeWithColors(stock).palette,reference);
 assert.deepEqual(playerCube(wallet,'133').palette,reference);
 saveCubeColors(wallet,'133',red);
 assert.deepEqual(playerCube(wallet,'133').palette,red);
 const custom={primary:'#6688ff',secondary:'#ffffff',glow:'#00ff00',glowEnabled:false};
 wallet.cubeColors['133']=custom;
 assert.deepEqual(playerCube(wallet,'133').palette,custom);
});

test('large level previews try HD before compact images and preserve the dedicated Impossible art',()=>{
 const id=28420508,local='/assets/shots/'+id+'.webp',sources=levelImageSources(id,'high',local);
 assert.equal(sources[0],'/api/thumbnail/28420508/high.webp');
 assert.match(sources[1],/\/high$/);
 assert.equal(sources[2],local);
 assert.equal(levelImageSources(id,'small',local)[0],local);
 assert.equal(new Set(levelImageSources(id,'small','/api/thumbnail/'+id+'/small.webp')).size,2);
 const image={src:sources[0],getAttribute(){return this.src}};
 for(const url of sources.slice(1)){assert.ok(nextLevelImage(image,sources));assert.equal(image.src,url)}
 assert.match(image.src,/\/small$/);assert.equal(nextLevelImage(image,sources),false);
 assert.deepEqual(levelImageSources(2100000001,'high'),['/assets/impossible/1.avif']);
});

test('collectible prints load their own bundled artwork before remote thumbnails',()=>{
 const id=3150,local='/assets/shots/3150.webp',remote=levelImageSources(id,'high');
 assert.deepEqual(cardImageSources(id,'high',local),[local,...remote]);
 assert.deepEqual(cardImageSources(id,'high'),remote);
 assert.deepEqual(cardImageSources(2100000001,'high',local),['/assets/impossible/1.avif']);
});

test('Arena stages and modes have bundled scenery and battle cards prefer the sharpest available print',()=>{
 const campaign=campaignStages.map(campaignScene),tiers=difficulties.slice(1).map((_,i)=>tierScene(i+1));
 const rivals=[{}, {tutorial:true}, {sandboxPractice:true}].map(pvpScene);
 const remixed=remixCatalog.map(course=>course.levelId??course.id);
 for(const ids of [campaign,tiers,rivals])assert.equal(new Set(ids).size,ids.length);
 for(const id of new Set([...campaign,...tiers,...rivals,...remixed])){
  const scene=arenaScenePath(id);
  assert.ok(scene&&fs.statSync('web'+scene).size>0,String(id));
 }
 assert.equal(cardImageSources(29394058,'arena','/assets/shots/29394058.webp')[0],'/arena-scenes/29394058.avif');
 assert.deepEqual(cardImageSources(3150,'arena','/assets/shots/3150.webp').slice(0,2),
  ['/api/thumbnail/3150/high.webp','/assets/shots/3150.webp']);
 assert.deepEqual(cardImageSources(2100000001,'arena','/assets/shots/1.webp'),['/assets/impossible/1.avif']);
});

test('the Extreme Demons menu total includes every unique main-list level in the bundled AREDL snapshot',()=>{
 const read=name=>JSON.parse(fs.readFileSync(new URL('../web/data/'+name,import.meta.url),'utf8'));
 const ranked=read('demons.json').filter(item=>item.status==='MainList');
 assert.equal(read('start.json').demonTiers.extreme.count,new Set(ranked.map(d=>d.id)).size);
 assert.deepEqual(ranked.slice().sort((a,b)=>a.position-b.position).slice(0,5).map(d=>d.position),[1,2,3,4,5]);
});

test('the supplied cube kit has sculpted faces, painted details and independent palette channels',async()=>{
 const stock=cubeCatalog;
 assert.equal(stock.length,55);
 assert.equal(new Set(stock.map(cube=>cube.id)).size,stock.length);
 assert.equal(new Set(stock.map(cube=>cube.kit)).size,stock.length);
 assert(stock.every(cube=>cube.kit===cube.number&&cube.name==='Cube #'+cube.number));
 const skull=cubeRewardForAchievement('extreme-campaign-clear'),bunny=cubeRewardForAchievement('army-trilogy:30');
 assert.deepEqual([skull.id,skull.name,skull.icon],['170','Cube #240','/cube-faces/kit-240.webp']);
 assert.deepEqual([bunny.id,bunny.name,bunny.icon],['459','Cube #459','/cube-faces/kit-459.webp']);
 assert(ownsCube({ownedCubes:['459']},'459'));
 const guests=kingdomCreators.filter(guest=>guest.palette).map(visitorCube);
 const usedKits=new Set([...stock,...guests].map(cube=>cube.kit));
 assert.deepEqual([...usedKits].sort(),Object.keys(iconKitShapes).sort());
 for(const kit of usedKits){
  assert(iconKitShapes[kit].paths.every(({outer})=>outer.length>=3));
  if(kit!=='376')assert(fs.existsSync(new URL('../web/icon-kit/'+kit+'.png',import.meta.url)));
  assert(fs.existsSync(new URL('../web/cube-faces/kit-'+kit+'.webp',import.meta.url)));
 }
 const thickness=new Set();
 const illustratedKits=new Set(['98','107','109','115','127','159','240','268','296','308','371','458']);
 for(const cube of [...stock.map(cube=>cubeWithColors(cube)),...guests]){
  const {geometry,faceGeometry,material,depth,width,height,centerY}=cubeSculpture(cube);
  const {position,normal,uv}=(faceGeometry||geometry).attributes;
  const frontLevels=new Set();
  if(illustratedKits.has(cube.kit))assert(faceGeometry,cube.kit);
  if(faceGeometry){
   const front=Array.from({length:position.count},(_,i)=>position.getZ(i)>0).filter(Boolean).length;
   assert.ok(front>0&&front*2===position.count,'both caps have textured geometry for '+cube.kit);
  }
  for(let vertex=0;vertex<position.count;vertex++){
   const z=position.getZ(vertex);
   if(z>(faceGeometry?0:depth/2+.02))frontLevels.add(Math.round(z*1000));
   if(uv){
    assert(z*normal.getZ(vertex)>0,cube.kit);
    assert(Math.abs(uv.getX(vertex)-(position.getX(vertex)/width+.5))<.000005,cube.kit);
    assert(Math.abs(uv.getY(vertex)-((position.getY(vertex)-centerY)/height+.5))<.000005,cube.kit);
   }
  }
  assert(frontLevels.size>=2&&normal.array.every(Number.isFinite)&&geometry.attributes.color.array.every(Number.isFinite),cube.kit);
  if(cube.kit==='98')assert(Math.max(...frontLevels)/1000-depth/2<.06,'the cat markings stay close to the body');
  thickness.add(depth);
  geometry.dispose();material.dispose();faceGeometry?.dispose();
  const faceCanvas=faceGeometry?{width:120,height:120}:null;
  const {mesh}=await buildDrillAvatar(cube,createGeometry(),{faceCanvas,glowCanvas:null});
  assert(mesh.opaque.data.length>0&&mesh.opaque.data.every(Number.isFinite),cube.kit);
  assert.equal(Boolean(mesh.face),Boolean(faceGeometry),cube.kit);
  if(mesh.face)assert(mesh.face.data.length>0&&mesh.face.data.every(Number.isFinite),cube.kit);
  assert.equal(mesh.glow,undefined);
 }
 assert.ok(thickness.size>=5);
 const glowing=cubeWithColors(stock.find(cube=>cube.kit==='98'),{...neutralCubeColors,glowEnabled:true});
 const {mesh}=await buildDrillAvatar(glowing,createGeometry(),{faceCanvas:{width:120,height:120},glowCanvas:{width:148,height:148}});
 assert(mesh.face.data.length>0);
 assert(mesh.glow.data.length>0&&mesh.glow.data.every(Number.isFinite));
 assert.deepEqual(cubeWithColors(stock[0]).palette,neutralCubeColors);
 const mask=Uint8ClampedArray.of(255,0,0,255,0,255,0,255,0,0,17,188);
 assert.deepEqual([...paintIconPixels(mask,{primary:'#ff0000',secondary:'#00ddff'})],
  [255,0,0,255,0,221,255,255,17,17,17,188]);
 assert.deepEqual(kingdomCreators.map(guest=>visitorCube(guest).kit||null),
  ['111','409','30','133','1','35','139','459-bgram','84','123','35','30','459-sunix','151','232','371','30','1','90','483']);
 for(const guest of kingdomCreators.filter(guest=>guest.kit?.startsWith('459-')))assert.equal(visitorCube(guest).name,'Cube #459');
 for(const [slot,rarity] of [[15,'Legendary'],[18,'Legendary'],[19,'Mythic']])assert.equal(visitorSlots[slot].rarity,rarity);
});

test('the catalog awards each achievement at most one cube and reserves Mythics for Extreme Demon challenges',async()=>{
 const paid=cubeCatalog.filter(cube=>cube.unlock==='mana');
 const earned=cubeCatalog.filter(cube=>cube.unlock==='achievement');
 assert.equal(paid.length,7);
 assert.equal(earned.length,cubeCatalog.length-paid.length-1);
 const badgeIds=new Set();
 for(const cube of earned){
  const stage=achievementById(cube.achievementId);
  const badge=achievements.find(item=>item.stages.some(reward=>reward.id===stage?.id));
  assert(badge,cube.name+' has an achievement');
  assert(!badgeIds.has(badge.id),badge.name+' grants only one cube');
  badgeIds.add(badge.id);
  assert.equal(cubeRewardForAchievement(stage.id),cube);
  if(cube.rarity==='Mythic')assert.equal(achievementChallenge(stage),'Extreme Demon');
 }
 const wallet=newWallet();
 const firstChapter=campaignStages.filter(stage=>stage.tier===1);
 wallet.campaign=Object.fromEntries(firstChapter.map(stage=>[stage.id,{tempo:true,squad:true}]));
 const ids=['170','aurora-gate','462','classic','483'];
 awardStages(wallet);
 assert(ids.every(id=>!ownsCube(wallet,id)));
 const harderStages=campaignStages.filter(stage=>stage.tier===10);
 wallet.campaign=Object.fromEntries(harderStages.map(stage=>[stage.id,{tempo:true,squad:true}]));
 wallet.remixBest={[tidalVideoId]:100};
 const ranks=(await pool('Extreme Demon')).filter(row=>row[10]>0&&row[10]<=10).slice(0,10);
 assert.equal(ranks.length,10);
 awardStages(wallet,{records:ranks.map(row=>({id:row[0],row,copies:1})),discoveryDifficulties});
 assert(ids.every(id=>ownsCube(wallet,id)));
});

test('The Welcome Party can be completed by existing Kingdom saves without paying twice',()=>{
 const badge=achievements.find(item=>item.id==='kingdom-visits');
 assert.deepEqual(badge.stages.map(stage=>stage.goal),[2,8,12]);
 assert.ok(badge.goal<=availableVisitorSlots.length);
 const w=newWallet();
 awardStages(w,{visitors:8});
 assert.ok(ownsCube(w,'98'));
 awardStages(w,{visitors:11});
 assert.ok(!w.achievements[badge.id]);
 w.achievementProgress.visitors=12;
 assert.ok(awardStages(w).some(stage=>stage.id===badge.id));
 const paid=w.achievementRewardXp;
 assert.ok(!awardStages(w,{visitors:12}).some(stage=>stage.id===badge.id));
 assert.equal(w.achievementRewardXp,paid);
});

test('the Army medal ladder tracks distinct catalog trilogies and awards just Cube #459',()=>{
 const badge=achievements.find(item=>item.id==='army-trilogy');
 assert.deepEqual(achievements.filter(item=>item.stat==='army'),[badge]);
 assert.deepEqual(badge.stages.map(stage=>stage.goal),[1,3,5,10,20,30,armySeries.length]);
 const rewardCubes=badge.stages.map(stage=>cubeRewardForAchievement(stage.id)).filter(Boolean);
 assert.deepEqual(rewardCubes.map(cube=>[cube.id,cube.name]),[['459','Cube #459']]);
 const all=badge.stages.at(-1);
 assert.equal(all.material,'Radiant');
 const wallet={...newWallet(),armyTrilogy:{1:7,2:7,3:7},armySeries:{retired:7},
  achievements:{'army-one':1,'army-one:2':1},achievementRewards:{'army-one':1,'army-one:2':1}};
 const startingGems=wallet.gems;
 assert.equal(achievementProgress(wallet).army,0);
 assert.equal(awardStages(wallet).length,0);
 assert(ownsCube(wallet,'232'),'keep the previously earned Cube #232');
 for(const [i,{key}] of armySeries.entries()){
  if(i>30)break;
  wallet.armySeries[key]=i<29?7:3;
 }
 awardStages(wallet);
 assert.equal(wallet.gems,startingGems+10);
 assert.equal(achievementProgress(wallet).army,29);
 assert(!ownsCube(wallet,'459'));
 wallet.armySeries[armySeries[29].key]=7;
 const unlocked=awardStages(wallet);
 assert(unlocked.some(stage=>stage.id===rewardCubes[0].achievementId));
 assert(ownsCube(wallet,'459'));
 assert.equal(wallet.gems,startingGems+30);
 assert(!Object.hasOwn(wallet.achievements,all.id));
 for(const {key} of armySeries)wallet.armySeries[key]=7;
 assert(awardStages(wallet).some(stage=>stage.id===all.id));
 assert.equal(awardStages(wallet).length,0);
 assert.equal(wallet.gems,startingGems+70);
 assert.equal(wallet.achievementRewards['army-one'],1);
 assert.equal(wallet.achievementRewards['army-one:2'],1);
});

test('Cube preview reprojects the solid mesh when the camera matrix changes in place',()=>{
 const previous=globalThis.document,width=16,height=16;
 let pixels;
 const context={createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData(data){pixels=data.data}};
 const canvas={width,height,dataset:{},getContext:()=>context};
 globalThis.document={createElement:()=>canvas};
 try{
  const renderer=softwareRendererFor(canvas),mesh=createGeometry();
  const matrix=Float32Array.of(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1);
  mesh.surface([[-.9,-.6,0],[-.3,-.6,0],[-.6,.6,0]],'#ffffff',{light:1});
  const minX=()=>{
   let left=width;
   for(let i=3;i<pixels.length;i+=4)if(pixels[i])left=Math.min(left,Math.floor(i/4)%width);
   return left;
  };
  renderer.render(matrix,[mesh]);
  const before=minX();
  matrix[12]=1;
  renderer.render(matrix,[mesh]);
  assert.equal(minX(),before+width/2);
  renderer.dispose();
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});

test('legacy coin balances, building costs and current battle payouts rebase once across requests',async t=>{
 const now=Date.now();
 t.mock.timers.enable({apis:['Date'],now});
 const f=fixture(),session=await f.open(),requestId=crypto.randomUUID();
 f.store(session.id,wallet=>{
  delete wallet.coinEconomyVersion;
  Object.assign(wallet,{
   coins:1_507,gems:12.5,mine:{collectedAt:now-501,machines:{cursor:1},remainder:999},
   campaign:{1:{clearPrize:7200,masteryPrize:550,tempo:true,squad:true}},
   kingdom:{mana:40,houses:[{price:50_000}],storage:[{price:120_000}]},
   battle:{earned:105,enemies:[{hp:0,bounty:105},{hp:100,bounty:405}],
    events:[{kind:'knockout',amount:105},{kind:'strike',amount:105}],log:['A knocked out B · +105 coins.']},
   armyReceipt:{result:{coins:555,gems:3}}
  });
 });
 f.sqlite.prepare('INSERT INTO game_requests(player_id,request_id,result,created_at) VALUES(?,?,?,?)')
  .run(session.id,requestId,JSON.stringify({gain:18,accepted:18,retryAfter:0}),now);
 const wallets=await Promise.all([f.wallet(session),f.wallet(session),f.wallet(session)]);
 for(const wallet of wallets){
  assert.equal(wallet.coinEconomyVersion,coinEconomyVersion);
  assert.equal(wallet.coins,startingCoins);
  assert.equal(wallet.gems,12.5);
  assert.equal(wallet.kingdom.mana,40);
  assert.deepEqual([wallet.kingdom.houses[0].price,wallet.kingdom.storage[0].price],[5000,12000]);
  assert.deepEqual([wallet.campaign[1].clearPrize,wallet.campaign[1].masteryPrize],[720,55]);
  assert.equal(wallet.battle.earned,10);
  assert.deepEqual(wallet.battle.enemies.map(enemy=>enemy.bounty),[10,40]);
  assert.deepEqual(wallet.battle.events.map(event=>event.amount),[10,105]);
  assert.equal(wallet.battle.log[0],'A knocked out B · +10 coins.');
 }
 const response=await f.command(session,'mine.tap',{count:18},requestId).then(response=>response.json());
 assert.deepEqual(response.result,{gain:1,accepted:18,retryAfter:0});
 const persisted=JSON.parse(f.sqlite.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(session.id).wallet);
 assert.equal(persisted.coins,150);
 assert.equal(persisted.mine.remainder,999);
 assert.deepEqual(persisted.armyReceipt.result,{coins:55,gems:3});
});

test('fractional coin mining pays tenths without losing repeated short collections',()=>{
 const now=10_000,wallet={coins:0,mine:{collectedAt:now,machines:{cursor:1},remainder:0}};
 assert.equal(mineWalletRate(wallet),2/11);
 assert.deepEqual(settleMine(wallet,now+501),{coins:0,elapsed:501,remainder:250.5});
 const batchWallet=structuredClone(wallet);
 for(let ms=502;ms<=11501;ms++)settleMine(wallet,now+ms);
 assert.deepEqual(settleMine(batchWallet,now+11501),{coins:2,elapsed:11000,remainder:250.5});
 assert.equal(wallet.coins,2);
 assert.equal(wallet.mine.remainder,batchWallet.mine.remainder);
 assert.equal(mineEarnings(wallet,now+12601).coins,.2);
 const single={coins:0},batch={coins:0};
 for(let i=0;i<24;i++)creditMineTaps(single,1);
 creditMineTaps(batch,24);
 assert.equal(single.coins,21.8);
 assert.deepEqual(single,batch);
});

test('previously accumulated coin tap credit is carried into the balance once',async()=>{
 const f=fixture(),session=await f.open();
 f.store(session.id,wallet=>{wallet.coins=150;wallet.coinTapRemainder=7;wallet.mineTapSixths=5;});
 for(const wallet of await Promise.all([f.wallet(session),f.wallet(session)])){
  assert.equal(wallet.coins,150.8);
  assert.equal(wallet.coinTapRemainder,undefined);
  assert.equal(wallet.mineTapSixths,undefined);
 }
 const saved=JSON.parse(f.sqlite.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(session.id).wallet);
 assert.equal(saved.coins,150.8);
 assert.equal(saved.coinTapRemainder,undefined);
});

test('mine milestones double at 20 and the extra branches have prerequisites',()=>{
 const mine={machines:{mint:19},skills:{}};
 assert.equal(mineMachineRate(mine,'mint'),19*26*(10/11));
 mine.machines.mint=20;
 assert.equal(mineMachineRate(mine,'mint'),20*26*2*(10/11));
 assert.equal(mineSkills.length,58);
 assert.equal(mineSkills.filter(skill=>skill.gemCost>0).length,8);
 assert.equal(achievementById('mine-skills:5').goal,33);
 assert.equal(achievements.find(item=>item.id==='mine-skills').stages.at(-1).goal,mineSkills.length);
 assert.deepEqual(mineSkillRequirements({machines:{mint:8}},'receipts'),['Unlock Extra Shift and Mint Network','Own 12 Shopkeepers']);
 assert.deepEqual(mineSkillRequirements({machines:{mint:12},skills:{network:true,shifts:true}},'receipts'),[]);
});

test('Mine crew and tap skills scale active mining and retain fractional credit at high production',()=>{
 const mine={machines:{cursor:3},skills:{}};
 assert.equal(mineTapBonus(mine),0);
 mine.machines.cursor=4;
 assert.equal(mineTapPower(mine),1);
 mine.machines.cursor=8;
 assert.equal(mineTapPower(mine),12/11);
 mine.machines.foundry=1;
 Object.assign(mine.skills,{hammer:true,diamond:true,titan:true,pulsedriver:true});
 const flat=.2+3+21+95+460;
 const bonus=mineTapBonus(mine)-flat*10/11;
 const expected=mineWalletRate({mine})*.0125;
 assert.ok(bonus<=expected&&bonus>expected-.1);
 const batch={coins:0,mine},single={...batch};
 creditMineTaps(batch,24);
 for(let i=0;i<24;i++)creditMineTaps(single,1);
 assert.deepEqual(batch,single);
 mine.machines.foundry=200;
 const highBonus=Math.floor(mineWalletRate({mine})*11*.0125);
 assert.ok(highBonus>25_000);
 assert.equal(mineTapBonus(mine),(flat*10+highBonus)/11);
});

test('High-output mines slow down smoothly and settle the same rate they advertise',()=>{
 const now=10_000,wallet={coins:0,mine:{collectedAt:now,productionVersion:3,
  machines:{foundry:200},skills:{fusion:true,parallel:true}}};
 const rate=mineWalletRate(wallet);
 assert.ok(rate>1e6&&rate<528_000_000);
 const previous=settleMine(wallet,now+2000).coins;
 assert.equal(previous,Math.round(rate*22)/10);
 assert.equal(settleMine(wallet,now+4200).coins,previous);
 assert.equal(wallet.coins,previous*2);
});

test('A gem-priced Mine skill requires both currencies and charges a retried request only once',async t=>{
 const now=1_800_000_000_000,skill=mineSkill('mirrorpress');
 t.mock.timers.enable({apis:['Date'],now});
 const f=fixture(),player=await f.open();
 const coins=skill.price+123.5;
 f.store(player.id,w=>{
  w.coins=coins;w.gems=74.9;w.playerXp=playerXpAt(8);
  w.mine={collectedAt:now,productionVersion:3,machines:{press:40},skills:{parallel:true}};
 });
 const quote=quoteMineSkill(await f.wallet(player),skill.id);
 assert.equal(quote.gemsShort,.1);
 assert.equal(quote.coinsShort,0);
 assert.equal(quote.affordable,false);
 const buy=id=>f.command(player,'mine.skill',{id:skill.id},id);
 const denied=await buy();
 assert.equal(denied.status,400);
 assert.match((await denied.json()).error,/0\.1 more gems/);
 const before=await f.wallet(player);
 assert.equal(before.coins,coins);
 assert.equal(before.gems,74.9);
 assert.equal(before.mine.skills.mirrorpress,undefined);
 f.store(player.id,w=>{w.coins=skill.price-.1;w.gems=75.4;});
 assert.equal((await buy()).status,400);
 assert.equal((await f.wallet(player)).gems,75.4);
 f.store(player.id,w=>{w.coins=coins;});
 const request=crypto.randomUUID();
 for(const response of await Promise.all([buy(request),buy(request)])){
  assert.equal(response.status,200);
  const {wallet}=await response.json();
  assert.equal(wallet.coins,123.5);
  assert.equal(wallet.gems,.4);
  assert.equal(wallet.mine.skills.mirrorpress,true);
 }
 assert.equal((await buy()).status,400);
 const after=await f.wallet(player);
 assert.equal(after.coins,123.5);
 assert.equal(after.gems,.4);
 f.sqlite.close();
});

test('Mine progression shows actual prerequisites, milestone increases and market prices',()=>{
 const mine={machines:{cursor:12,press:5},skills:{}},wallet={coins:1000,mine};
 const locked=mineUnlockProgress(mine);
 assert.deepEqual([locked.machine.id,locked.required.id,locked.owned,locked.need,locked.ready],['spider','press',5,10,false]);
 mine.machines.press=10;
 const next=mineUnlockProgress(mine);
 assert.equal(next.cost,quoteMachine(wallet,'spider').cost);
 assert.equal(next.ready,true);
 assert.equal(mineMachineLock(mine,'mint'),'Own 10 Spider Grabs');
 mine.machines.spider=10;
 assert.equal(mineUnlockProgress(mine).machine.id,'mint');
 mine.machines.mint=10;
 assert.equal(mineUnlockProgress(mine).machine.id,'scratch');
 assert.equal(mineMachineRate(mine,'spider'),80);
 assert.equal(mineMachineLock(mine,'reactor'),'Own 12 Scratch units');
 assert.equal(mineMachineLock({machines:{reactor:2}},'reactor'),'');
 assert.deepEqual(mineMilestoneProgress(15),{count:15,target:20,ratio:.75,bonus:2});
 assert.deepEqual(mineMilestoneProgress(72),{count:72,target:80,ratio:.9,bonus:1.25});
 assert.equal(mineMilestoneProgress(400),null);
});

test('Late mine pricing and milestones remain reachable and carry forward uncollected earnings once',()=>{
 const now=10_000,wallet={coins:0,mine:{collectedAt:now,machines:{foundry:79},skills:{}}};
 assert.equal(mineMachineRate(wallet.mine,'foundry'),18_960_000*(10/11));
 wallet.mine.machines.foundry=80;
 assert.equal(mineMachineRate(wallet.mine,'foundry'),24_000_000*(10/11));
 const first=now+mineAwayLimit+3_600_000;
 assert.equal(settleMine(wallet,first).coins,9_600_000*mineAwayLimit/1000);
 assert.equal(settleMine(wallet,first+mineAwayLimit+1).coins,Math.floor(24_000_000*mineAwayLimit/110)/10);
 const cost=owned=>quoteMachine({coins:0,mine:{machines:{foundry:owned}}},'foundry').cost;
 const growth=owned=>cost(owned)/cost(owned-1);
 assert.ok(growth(75)>growth(76)&&growth(76)>growth(85)&&growth(85)>growth(95));
 assert.ok(cost(199)>cost(159)&&Number.isSafeInteger(cost(199)));
});

test('advanced mine skills require online production even when the player has enough coins',()=>{
 const now=1_800_000_000_000,final=mineSkill('vaultseal');
 const wallet={coins:final.price,mine:{collectedAt:now,productionVersion:3,workMs:final.workMs-mineCheckpointMs,
  machines:{foundry:60},skills:{archive:true}}};
 assert.deepEqual(mineSkillRequirements(wallet.mine,final.id),['Machine time online: 2h 59m / 3h']);
 reserveAwayMine(wallet,now+3_600_000,null);
 assert.equal(wallet.mine.workMs,final.workMs-mineCheckpointMs);
 settleMine(wallet,now+3_600_000+mineCheckpointMs);
 assert.equal(wallet.mine.workMs,final.workMs);
 assert.deepEqual(mineSkillRequirements(wallet.mine,final.id),[]);
});

test('GDInvest requires a working midgame mine and unlocks once, without boosting production',()=>{
 const w={coins:150_000_000, mine:{machines:{cursor:1},skills:{}}};
 assert.equal(mineUnlockProgress(w.mine).required.id,'cursor');
 w.mine.machines.cursor=12;
 assert.equal(mineUnlockProgress(w.mine).machine.id,'press');
 const quote=()=>quoteMineSkill(w,'gdInvest');
 assert.equal(quote().requirements.length,3);
 assert.equal(quote().affordable,false);
 w.mine.skills.cycle=true;
 w.mine.machines.scratch=20;
 w.mine.workMs=1_799_999;
 assert.equal(quote().affordable,false);
 w.mine.workMs++;
 assert.equal(quote().affordable,true);
 const rate=mineWalletRate(w);
 w.mine.skills.gdInvest=true;
 assert.equal(quote().affordable,false);
 assert.equal(mineWalletRate(w),rate);
});

test('Mine purchases initialize missing machine and skill maps in older saves',async t=>{
 t.mock.timers.enable({apis:['Date'],now:1_800_000_000_000});
 const f=fixture(),player=await f.open(),now=Date.now(),skill=mineSkills.find(item=>item.id==='pick');
 f.store(player.id,w=>{
  w.coins=100;
  w.playerXp=playerXpAt(3);
  w.mine={collectedAt:now,machines:{cursor:1}};
 });
 const request=crypto.randomUUID();
 const buy=()=>f.command(player,'mine.skill',{id:skill.id},request);
 const bought=await buy();
 assert.equal(bought.status,200);
 const {wallet}=await bought.json();
 assert.equal(wallet.mine.skills.pick,true);
 assert.equal(wallet.mine.machines.cursor,1);
 assert.equal(wallet.coins,100-skill.price);
 assert.equal(nonAchievementXp(wallet),playerXpAt(3)+skill.purchaseXp);
 assert.equal((await (await buy()).json()).wallet.coins,wallet.coins);
 f.store(player.id,w=>{delete w.mine.machines;});
 const machine=await f.command(player,'mine.machine',{id:'cursor',mode:1});
 assert.equal(machine.status,200);
 const next=(await machine.json()).wallet;
 assert.deepEqual(next.mine.machines,{cursor:1});
 assert.equal(next.mine.skills.pick,true);
 f.sqlite.close();
});

test('index gems use scaled tier rewards, a flat Impossible reward and preserve earlier claims',async()=>{
 assert.deepEqual([6,7,8,9].map(tier=>levelRewardTenths(tier,0,0)),[17,27,44,67]);
 assert.deepEqual([1,51,101,0].map(rank=>levelRewardTenths(10,rank,101)),[167,119,72,72]);
 assert.equal(levelRewardTenths(11,0,0),1500);
 const f=fixture(),player=await f.open();
 const rows=(await pool('Easy Demon')).slice(0,2);
 f.addCards(player.id,rows);
 const oldCard={id:rows[0][0],row:rows[0],copies:2,indexReward:3};
 f.sqlite.prepare('UPDATE game_cards SET card=? WHERE player_id=? AND level_id=?').run(JSON.stringify(oldCard),player.id,oldCard.id);
 const {wallet}=await f.command(player,'card.claim',{tier:6,ids:rows.map(row=>row[0])}).then(response=>response.json());
 assert.equal(wallet.gems,11.7);
 const {cards}=await f.call('/api/game?view=cards',player).then(response=>response.json());
 assert.equal(cards.find(card=>card.id===oldCard.id).indexReward,3);
});

test('Claim All pays each eligible index reward once across categories and the vault',async()=>{
 const f=fixture(),player=await f.open();
 const [auto]=await pool('Auto'),[easy]=await pool('Easy'),[normal]=await pool('Normal');
 const extremes=await pool('Extreme Demon'),extreme=extremes[0],[secret]=await pool('Impossible');
 const unknown=[990099001,'Unknown level','Fixture',0,0,0,'Easy',2];
 f.addCards(player.id,[auto,easy,normal,extreme,secret,unknown]);
 const single=await f.command(player,'card.claim',{tier:1,ids:[easy[0]]});
 assert.equal(single.status,200);
 const start=await f.wallet(player);
 const tenths=[levelRewardTenths(2,0,0),levelRewardTenths(10,extreme[10],extremeTable(extremes).last),levelRewardTenths(11,0,0)];
 const expected = tenths.reduce((sum,value)=>sum+value,0)/10;
 const requestId=crypto.randomUUID();
 const queued=await Promise.all([
  f.command(player,'card.claim',{all:true},requestId),
  f.command(player,'card.claim',{all:true},requestId)
 ]);
 for(const response of queued){
  assert.equal(response.status,200);
  const {wallet,result}=await response.json();
  assert.deepEqual(result,{gems:expected,count:3});
  assert.equal(wallet.gems,start.gems+expected);
  assert.equal(nonAchievementXp(wallet),nonAchievementXp(start)+3);
 }
 const retry=await f.command(player,'card.claim',{all:true});
 assert.equal(retry.status,200);
 assert.deepEqual((await retry.json()).result,{gems:0,count:0});
 const {cards}=await f.call('/api/game?view=cards',player).then(response=>response.json());
 const index=new Map(cards.map(card=>[card.id,card]));
 assert.deepEqual([normal,extreme,secret].map(([id])=>index.get(id).indexReward),tenths.map(n=>n/10));
 assert.equal(index.get(easy[0]).indexReward,levelRewardTenths(1,0,0)/10);
 assert.equal(index.get(auto[0]).indexReward,undefined);
 assert.equal(index.get(unknown[0]).indexReward,undefined);
});

test('level-up charges on screen, coalesces gains, and reveals controls at impact',async t=>{
 const previous=globalThis.document,played=[];
 let blocked=true,impact,opens=0;
 globalThis.document=Object.assign(new EventTarget(),{hidden:false,body:{dataset:{account:'ready'}},
  documentElement:{dataset:{},toggleAttribute(){}},querySelector:()=>blocked});
 const next={focus(){this.focused=true}},rewards={};
 const dialog=Object.assign(new EventTarget(),{dataset:{},focus(){},showModal(){opens++;this.open=true},
  querySelector:selector=>selector==='.level-rewards'?rewards:next});
 const sound={playLevelCharge(name){played.push(name);return new Promise(resolve=>{impact=resolve})}};
 const award=(from,to)=>document.dispatchEvent(new CustomEvent('gdlb-level-up',{detail:{from,to}}));
 t.mock.timers.enable({apis:['setTimeout']});
 try{
  setupLevelUps(dialog,sound);
  award(2,3);t.mock.timers.tick(140);
  assert.equal(opens,0);assert.deepEqual(played,[]);
  blocked=false;t.mock.timers.tick(140);
  assert.equal(opens,1);assert.equal(dialog.dataset.phase,'charging');
  assert.equal(rewards.inert,true);assert.equal(next.disabled,true);
  award(3,5);assert.match(dialog.querySelector('.level-up-content').innerHTML,/aria-label="Level 5"/);
  assert.deepEqual(played,['unlockGauntlet']);
  impact();await Promise.resolve();
  assert.equal(opens,1);assert.equal(dialog.dataset.phase,'ready');
  assert.equal(rewards.inert,false);assert.equal(next.disabled,false);assert.equal(next.focused,true);
 }finally{globalThis.document=previous}
});

test('XP gains show a full bar at the current level before starting the next one',()=>{
 const from=playerProgress(playerXpAt(4)-28),to=playerProgress(playerXpAt(5)+45);
 const timeline=playerXpTimeline(from,to);
 assert.deepEqual(playerXpFrame(timeline,0),from);
 const fill=timeline.segments[0].fill;
 const midway=playerXpFrame(timeline,fill/2);
 assert.equal(midway.level,3);
 assert(midway.xp>from.xp&&midway.ratio<1);
 assert.deepEqual(playerXpFrame(timeline,fill/2,false),from);
 for(const step of timeline.segments.slice(0,-1)){
  const full=playerXpFrame(timeline,step.until-1);
  const reset=playerXpFrame(timeline,step.until);
  assert.equal(full.level,step.start.level);
  assert.equal(full.ratio,1);
  assert.equal(reset.level,full.level+1);
  assert.equal(reset.ratio,0);
 }
 assert.deepEqual(playerXpFrame(timeline,timeline.duration),to);
});

test('larger XP gains get longer animations with bounded work for very large jumps',()=>{
 const from=playerProgress(12);
 const small=playerXpTimeline(from,playerProgress(17));
 const exact=playerXpTimeline(from,playerProgress(playerXpAt(1)));
 const huge=playerXpTimeline(from,playerProgress(playerXpAt(200)));
 assert.equal(small.segments.length,1);
 assert(exact.duration>small.duration);
 assert.equal(exact.segments.length,1);
 assert.equal(playerXpFrame(exact,exact.duration-1).ratio,1);
 assert.equal(playerXpFrame(exact,exact.duration).level,1);
 assert(huge.duration>exact.duration&&huge.duration<4000);
 assert(huge.segments.length<=5);
 assert.equal(playerXpFrame(huge,huge.duration).level,200);
});

test('player level starts at zero and pack experience credits each opening once',async()=>{
 const f=fixture(),player=await f.open();
 assert.deepEqual(playerProgress(0),{level:0,xp:0,goal:100,total:0,ratio:0});
 assert.equal(playerProgress(120).level,1);
 assert.equal(playerProgress(120).goal,169);
 assert.equal(playerProgress(120).total,120);
 assert.equal((await f.wallet(player)).playerXp,0);
 assert.equal((await f.command(player,'pack.buy',{packId:'common',quantity:1})).status,400);
 f.store(player.id,w=>{w.coins=750;w.playerXp=playerXpAt(2)});
 const bought=await f.command(player,'pack.buy',{packId:'common',quantity:10}).then(r=>r.json());
 assert.equal(nonAchievementXp(bought.wallet),playerXpAt(2)+50);
 assert.equal(bought.wallet.pending,null);
 const id=bought.opening.id;
 for(const opened of [1,1,3,2,10,10])assert.equal((await f.command(player,'pack.advance',{id,opened})).status,200);
 const wallet=await f.wallet(player);
 assert.equal(nonAchievementXp(wallet),playerXpAt(2)+50);
 assert.equal(wallet.lastPull.playerXpEarned,50);
 assert.deepEqual(packs.map(pack=>packPlayerXp(pack.id)),[5,5,5,5,5,5,10,15]);
 assert.deepEqual(Object.values(demonBanners).map(banner=>banner.xp),[5,5,5]);
 const premiumPrices=packs.filter(pack=>['mythic','godly'].includes(pack.id)).map(pack=>pack.price);
 f.store(player.id,w=>{w.playerXp=playerXpAt(30);w.coins=2*(premiumPrices[0]+premiumPrices[1]);});
 for(const [packId,xp] of [['mythic',10],['godly',15]]){
  const purchase=await f.command(player,'pack.buy',{packId,quantity:2});
  assert.equal(purchase.status,200,await purchase.clone().text());
  const {wallet:next,opening}=await purchase.json();
  assert.equal(next.pending,null);
  assert.equal(opening.playerXpEarned,xp*2);
 }
});

test('pack XP shares a rolling 50-opening cap without stopping card pulls',async t=>{
 const start=Date.now(),minute=60_000;
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open(),baseXp=playerXpAt(8);
 f.store(player.id,w=>{w.playerXp=baseXp;w.coins=3_000_000;w.demonKeys=80;});
 const command=async(action,args,requestId)=>{
  const response=await f.command(player,action,args,requestId);
  assert.equal(response.status,200);
  return (await response.json()).wallet;
 };
 const buy=(packId,quantity)=>command('pack.buy',{packId,quantity});
 const common=await buy('common',10);
 assert.equal(nonAchievementXp(common),baseXp+50);
 t.mock.timers.setTime(start+20*minute);
 const rare=await command('demon.pull',{banner:'standard',quantity:50});
 assert.equal(rare.pending,null);
 assert.equal(nonAchievementXp(rare),baseXp+250);
 assert.equal(rare.lastPull.playerXpEarned,200);
 assert.equal(rare.lastPull.playerXpCappedPacks,10);
 assert.deepEqual(packXpAllowance(rare),{remaining:0,nextAt:start+60*minute});
 const house=await command('kingdom.house',{x:-7.54,z:7.22,rotation:1});
 assert.equal(nonAchievementXp(house),baseXp+305);

 t.mock.timers.setTime(start+60*minute-1);
 const capped=await buy('common',1);
 assert.equal(nonAchievementXp(capped),baseXp+305);
 assert.equal(capped.lastPull.playerXpCappedPacks,1);
 assert.equal(capped.lastPull.rows.length,4);
 t.mock.timers.setTime(start+60*minute);
 assert.deepEqual(packXpAllowance(await f.wallet(player)),{remaining:10,nextAt:start+80*minute});
 const mixed=await buy('uncommon',10);
 assert.equal(nonAchievementXp(mixed),baseXp+355);
 assert.equal(mixed.lastPull.playerXpCappedPacks||0,0);
 t.mock.timers.setTime(start+80*minute);
 assert.equal(packXpAllowance(await f.wallet(player)).remaining,40);
});

test('power rankings backfill both copies and train only the selected print',async()=>{
 const f=fixture(),weak=await f.open('rank-weak'),strong=await f.open('rank-strong');
 const alpha=(await pool('Easy'))[0],beta=(await pool('Extreme Demon')).find(row=>row[10]===100);
 f.addCards(weak.id,[alpha]);
 f.addCards(strong.id,[alpha,beta]);
 f.store(strong.id,w=>{w.playerXp=120;w.training={[beta[0]]:{endurance:20,drillsVersion:1}}});
 const {rows}=await f.call('/api/players',strong).then(r=>r.json());
 const score=stats=>stats.maxHp+3*stats.attack;
 assert.equal(rows[0].power,2*score(statsFor(alpha))+score(statsFor(beta))+score(statsFor(beta,{endurance:20,drillsVersion:1})));
 assert.equal(rows[0].level,1);
 assert.equal(rows[0].mine,true);
 assert.equal(rows[1].power,2*score(statsFor(alpha)));
 const privateStats=await f.call('/api/game?view=profile',weak).then(r=>r.json());
 assert.equal(privateStats.profile.rank,2);
 assert.equal(privateStats.profile.privateRank,false);
});

test('ranked profiles respect privacy and Trading is gated at Level 15',async()=>{
 const f=fixture(),viewer=await f.open('profile-viewer'),owner=await f.open('profile-owner');
 const [row]=await pool('Easy');
 f.addCards(owner.id,[row]);
 f.store(owner.id,w=>{w.playerXp=playerXpAt(15)});
 f.store(viewer.id,w=>{w.playerXp=playerXpAt(14)});
 const profile=who=>f.call('/api/players?player='+owner.id,who);
 const {player,stats}=await (await profile(viewer)).json();
 assert.equal(player.id,owner.id);
 assert.equal(player.place,1);
 assert.equal(stats.level,15);
 assert.equal(stats.copies,2);
 assert.equal((await f.call('/api/players?view=trading',viewer)).status,403);
 const oldTrading=await (await f.call('/api/players?view=trading',owner)).json();
 assert.deepEqual(oldTrading,{rows:[],notice:'Only level 15+ people can trade.'});
 assert.equal((await f.command(owner,'profile.privacy',{hidden:'yes'})).status,400);
 assert.equal((await f.command(owner,'profile.privacy',{hidden:true})).status,200);
 assert.equal((await profile(viewer)).status,403);
 assert.equal((await profile(owner)).status,200);
 const standings=await (await f.call('/api/players',viewer)).json();
 assert.equal(standings.rows[0].profileHidden,true);
 assert.equal((await f.command(owner,'profile.privacy',{hidden:false})).status,200);
 assert.equal((await profile(viewer)).status,200);
});

test('public showcases honor independent sharing settings and expose the saved plot and strongest card',async()=>{
 const f=fixture(),viewer=await f.open('visitor'),owner=await f.open('showcase-owner');
 const [easy]=await pool('Easy'),extremes=await pool('Extreme Demon'),strong=extremes.find(row=>row[10]===1);
 f.addCards(owner.id,[easy,strong]);
 f.store(owner.id,w=>{
  w.playerXp=playerXpAt(8);
  w.kingdom={mana:400,towerLevel:2,landLevel:1,houses:[{id:'home',x:-8,z:7,rotation:1,price:5_000,level:2}],
   forges:[{id:'forge',kind:'forge',x:8,z:7,rotation:0,price:12_000,level:2,storedMana:20,collectedAt:Date.now()}]};
 });
 const read=(view='wallet',session=viewer)=>f.call('/api/players?player='+owner.id+'&view='+view,session);
 const summary=async()=>((await (await read()).json()).showcases);
 assert.deepEqual(await summary(),{kingdom:true,bestCard:true});
 const visit=await read('kingdom');
 assert.equal(visit.headers.get('cache-control'),'private, no-store');
 const {kingdom}=await visit.json();
 assert.equal(kingdom.towerLevel,2);
 assert.equal(kingdom.landLevel,1);
 assert.equal(kingdom.stars,.32);
 assert.deepEqual(kingdom.buildings[1],{id:'forge',x:8,z:7,rotation:0,kind:'forge',level:2});
 assert.equal('mana' in kingdom,false);
 const {bestCard}=await (await read('best-card')).json(),stats=statsFor(strong);
 assert.equal(bestCard.id,strong[0]);
 assert.equal(bestCard.power,stats.maxHp+3*stats.attack);
 assert.equal(bestCard.maxHp,300_000_000);
 assert.equal(bestCard.stars,strong[7]);
 const rawApex=bannerOdds('standard',0,{base:true,allRarities:true})[11].percent;
 assert.ok(Math.abs(bestCard.basePercent-rawApex)<1e-12);
 assert.ok(bestCard.basic.name&&bestCard.signature.name&&bestCard.signature.detail);
 assert.equal((await f.command(owner,'profile.privacy',{shareKingdom:'off',shareBestCard:false})).status,400);
 assert.deepEqual(await summary(),{kingdom:true,bestCard:true});
 assert.equal((await f.command(owner,'profile.privacy',{shareKingdom:false})).status,200);
 assert.deepEqual(await summary(),{kingdom:false,bestCard:true});
 assert.equal((await read('kingdom')).status,404);
 assert.equal((await read('best-card')).status,200);
 assert.equal((await f.command(owner,'profile.privacy',{shareKingdom:true,shareBestCard:false})).status,200);
 assert.deepEqual(await summary(),{kingdom:true,bestCard:false});
 assert.equal((await read('best-card')).status,404);
 assert.equal((await read('kingdom')).status,200);
 assert.equal((await f.command(owner,'profile.privacy',{hidden:true})).status,200);
 assert.equal((await read('kingdom')).status,403);
 assert.equal((await read('best-card')).status,403);
 assert.equal((await read('best-card',owner)).status,200);
});

test('Extreme bands outrank the prior trained band and the highest pulls are rarer',async()=>{
 const rows=await pool('Extreme Demon');
 const grief=rows.find(row=>row[10]===1),thinking=rows.find(row=>row[0]===119544028);
 assert.equal(statsFor(grief).maxHp,300_000_000);
 assert.equal(extremeStage(1629).hp,500_000);
 const trained={endurance:100,spike:100,saw:100,xp:xpAt(50),drillsVersion:1};
 const insane=(await pool('Insane Demon'))[0];
 assert.ok(statsFor(insane,trained).maxHp<statsFor(rows.find(row=>row[10]===1629)).maxHp);
 assert.ok(statsFor(thinking).maxHp>100_000_000);
 for(const [upper,lower] of [[10,11],[50,51],[150,151],[500,501]]){
  assert.ok(statsFor(rows.find(row=>row[10]===upper)).maxHp>statsFor(rows.find(row=>row[10]===lower),trained).maxHp);
 }
 const current=extremeTable(rows),old=extremeTable(rows,4);
 for(const rank of [1,4,10,50]){
  assert.ok(extremeOdds(rank,current,99)<extremeOdds(rank,old,99));
 }
});

test('Adjacent ranked Exotic cards keep distinct fully trained stats and retain their original base strength',async()=>{
 const rows=(await pool('Extreme Demon')).filter(row=>row[10]>=213&&row[10]<=230);
 const pairs=(version)=>rows.map(row=>{
  const stats=statsFor(row,maxPracticeProgress(row),version);
  return [stats.maxHp,stats.attack].join(':');
 });
 assert.equal(new Set(pairs(5)).size,1);
 assert.equal(new Set(pairs()).size,rows.length);
 for(const row of rows)assert.deepEqual(statsFor(row).maxHp,statsFor(row,undefined,5).maxHp);
});

test('house lots unlock after a finished Level 2 home and the 90K coin, 550 Mana tower upgrade',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open();
 const args={x:-7.54,z:7.22,rotation:1};
 assert.equal((await f.command(player,'kingdom.house',args)).status,400);
 assert.deepEqual((await f.wallet(player)).discoveredVisitors,[]);
 f.store(player.id,w=>{w.coins=127_500;w.playerXp=playerXpAt(8)});
 for(const invalid of [{x:-2.65,z:0,rotation:0},{x:30,z:7,rotation:0},{x:0,z:0,rotation:4}]){
  assert.equal((await f.command(player,'kingdom.house',invalid)).status,400);
 }
 const requestId=crypto.randomUUID();
 const results=await Promise.all([f.command(player,'kingdom.house',args,requestId),f.command(player,'kingdom.house',args,requestId)]);
 for(const response of results)assert.equal(response.status,200);
 assert.equal((await f.command(player,'kingdom.house',args)).status,400);
 const wallet=await f.wallet(player);
 const buildings=wallet.kingdom.houses;
 assert.equal(buildings.length,1);
 assert.equal(buildings[0].rotation,1);
 assert.equal(wallet.coins,120_000);
 assert.equal(nonAchievementXp(wallet),playerXpAt(8)+55);
 assert.deepEqual([kingdomStats(wallet).stars,kingdomStats(wallet).value,wallet.discoveredVisitors.length],[.3,7_500,0]);
 assert.ok(wallet.visitorRefreshAt>=start+600_000&&wallet.visitorRefreshAt<=start+1_800_000);
 const second={x:7.54,z:7.22,rotation:0,expectedPrice:15_000};
 assert.equal((await f.command(player,'kingdom.house',{...second,expectedPrice:5_000})).status,400);
 assert.equal((await f.command(player,'kingdom.tower',{level:1})).status,400);
 assert.equal((await f.command(player,'kingdom.house',second)).status,200);
 assert.equal((await f.command(player,'kingdom.house',{x:-8,z:-7,rotation:0,expectedPrice:30_000})).status,400);
 const full=await f.wallet(player);
 assert.equal(full.coins,105_000);
 assert.equal(kingdomStats(full).value,22_500);
 assert.deepEqual(full.discoveredVisitors,[]);
 const unfunded=await f.command(player,'kingdom.tower',{level:1});
 assert.equal(unfunded.status,400);
 assert.match((await unfunded.json()).error,/Level 2 GD House/);
 f.store(player.id,w=>{w.kingdom.houses[0].level=2});
 assert.match((await (await f.command(player,'kingdom.tower',{level:1})).json()).error,/550 Mana/);
 f.store(player.id,w=>{w.kingdom.mana=571});
 const upgradeRequest=crypto.randomUUID();
 const starts=await Promise.all([f.command(player,'kingdom.tower',{level:1},upgradeRequest),f.command(player,'kingdom.tower',{level:1},upgradeRequest)]);
 for(const response of starts){
  assert.equal(response.status,200);
  const {wallet,result}=await response.json();
  assert.deepEqual(result.tower.construction,{level:2,startedAt:start,endsAt:start+900_000,price:90_000});
  assert.equal(wallet.coins,15_000);
  assert.equal(wallet.kingdom.mana,21);
  assert.equal(nonAchievementXp(wallet),playerXpAt(8)+110);
  assert.equal(kingdomStats(wallet).tower.limit,2);
 }
 const third={x:-8,z:-7,rotation:0,expectedPrice:30_000};
 assert.equal((await f.command(player,'kingdom.tower',{level:1})).status,400);
 t.mock.timers.setTime(start+899_990);
 assert.equal((await f.command(player,'kingdom.tower.finish')).status,400);
 assert.equal((await f.command(player,'kingdom.house',third)).status,400);
 t.mock.timers.setTime(start+900_000);
 assert.equal(kingdomStats(await f.wallet(player)).tower.limit,3);
 const finishRequest=crypto.randomUUID();
 const completions=await Promise.all([f.command(player,'kingdom.tower.finish',{},finishRequest),f.command(player,'kingdom.tower.finish',{},finishRequest)]);
 for(const response of completions){
  assert.equal(response.status,200);
  const {wallet,result}=await response.json();
  assert.equal(result.tower.completed,true);
  assert.equal(wallet.kingdom.towerLevel,2);
  assert.equal(wallet.kingdom.towerConstruction,undefined);
  assert.equal(nonAchievementXp(wallet),playerXpAt(8)+110+150);
  assert.equal(wallet.coins,15_000);
  assert.equal(kingdomStats(wallet).value,112_500);
 }
 assert.equal((await f.command(player,'kingdom.house',third)).status,400);
 f.store(player.id,w=>{w.coins+=15_000;});
 assert.equal((await f.command(player,'kingdom.house',third)).status,200);
});

test('cubes can detour around the tower and visit trees, houses and forges',()=>{
 const nav=kingdomNavigation(kingdomBounds(),[{x:7,z:7,rotation:0,kind:'forge'},{x:-7,z:7,rotation:1}],[[-16,3]],true);
 assert.equal(nav.targets.tree.length,1);
 assert.equal(nav.targets.housing.length,1);
 assert.equal(nav.targets.production.length,4);
 assert.equal(new Set(nav.targets.production.map(p=>p.x+','+p.z)).size,4);
 assert.ok(nav.targets.production.every(p=>nav.passable(p)&&p.look.kind==='forge'));
 const route=nav.route({x:-8,z:0},{x:4,z:0});
 assert.ok(route.points.length>1);
 assert.ok(route.points.some(point=>Math.abs(point.z)>=2));
 assert.deepEqual(route.points.at(-1),{x:4,z:0});
 const poses=Object.values(kingdomCubeAnimations);
 assert.ok(poses.length>=11);
 assert.equal(new Set(poses.map(sample=>JSON.stringify(sample(.37)))).size,poses.length);
});

test('house upgrades spend 30 Mana once and add 0.02 stars after 100 seconds',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open();
 const houses=[{id:'west',x:-7,z:7,rotation:1,price:50_000},{id:'east',x:7,z:7,rotation:0,price:10_000}];
 f.store(player.id,w=>{w.playerXp=playerXpAt(8);w.kingdom={houses,mana:60}});
 const target={id:'west',level:1},requestId=crypto.randomUUID();
 const started=await Promise.all([f.command(player,'kingdom.house.upgrade',target,requestId),f.command(player,'kingdom.house.upgrade',target,requestId)]);
 for(const response of started){
  assert.equal(response.status,200);
  const {wallet,result}=await response.json();
  assert.deepEqual(result.house.construction,{level:2,startedAt:start,endsAt:start+100_000});
  assert.equal(wallet.kingdom.mana,30);
  assert.equal(kingdomStats(wallet).stars,.60);
 }
 assert.equal((await f.command(player,'kingdom.house.upgrade',target)).status,400);
 assert.equal((await f.command(player,'kingdom.house.upgrade',{id:'another-player',level:1})).status,400);
 t.mock.timers.setTime(start+99_990);
 assert.equal(kingdomStats(await f.wallet(player)).stars,.60);
 const early=await (await f.command(player,'kingdom.construction.finish')).json();
 assert.deepEqual(early.result.houses,[]);
 t.mock.timers.setTime(start+100_000);
 assert.equal(kingdomStats(await f.wallet(player)).stars,.62);
 const complete=await (await f.command(player,'kingdom.construction.finish')).json();
 assert.deepEqual(complete.result.houses,['west']);
 assert.equal(complete.wallet.kingdom.houses[0].level,2);
 assert.equal(complete.wallet.kingdom.houses[0].upgrade,undefined);
 assert.equal(complete.wallet.kingdom.houses[1].level,undefined);
 assert.equal(complete.wallet.kingdom.mana,30);
 assert.equal((await f.command(player,'kingdom.house.upgrade',target)).status,400);
});

test('the six-minute phases advance with the clock and cubes can use rotated house doors',()=>{
 assert.equal(kingdomDaylight(0).time,'06:00');
 assert.equal(kingdomDaylight(359_999).time,'17:59');
 assert.deepEqual(kingdomDaylight(360_000),{night:true,time:'18:00',remaining:360_000,light:.44});
 assert.equal(kingdomDaylight(539_999).time,'23:59');
 assert.equal(kingdomDaylight(540_000).time,'00:00');
 assert.equal(kingdomDaylight(719_999).time,'05:59');
 assert.equal(kingdomDaylight(180_000).light,1);
 assert.equal(kingdomDaylight(540_000).light,0);
 assert.equal(kingdomDaylight(719_999).remaining,1);
 assert.deepEqual(kingdomDaylight(18*720_000),kingdomDaylight(0));
 const house={id:'home',x:-8,z:8,rotation:1},nav=kingdomNavigation(kingdomBounds(),[house],[],false);
 const model={resident:new Group(),body:new Group()},hit=new Group();
 const walker=createKingdomWalker(model,{x:-3,z:8},0);
 let door=false,inside=false,left=false;
 for(let i=0;i<800;i++){
  if(walker.update(nav,.04,()=>0,true,hit,i<550)==='home')door=true;
  if(!model.resident.visible){
   assert.ok(door&&hit.userData.inactive);
   assert.ok(Math.abs(model.resident.position.x-house.x)<.5);
   assert.equal(model.resident.position.z,house.z);
   inside=true;
  }else if(inside&&model.resident.position.x>=-5.46){left=true;break}
 }
 assert.ok(door&&inside&&left);
});

test('Kingdom residents find another route around blocked doorways and welcome spots',()=>{
 const house={id:'home',x:5,z:4,level:4,rotation:0};
 const nav=kingdomNavigation(kingdomBounds(),[house],[],false);
 const {home}=nav.targets.housing[0],landing={x:1,z:6};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 for(const scenario of ['entry','exit','arrival']){
  const model={resident:new Group(),body:new Group()},hit=new Group();
  const walker=createKingdomWalker(model,{x:5,z:12},2,1,new Map(),scenario==='arrival'?landing:null);
  const obstruction={entry:home.threshold,exit:home.approach,arrival:landing}[scenario];
  if(scenario==='exit')walker.seatAt(home);
  let blocked=false,approached=false,escaped=false;
  for(let frame=0;frame<1000&&!escaped;frame++){
   const before=walker.position;
   if(scenario!=='entry'||before.z<home.approach.z+.25)blocked=true;
   if(blocked&&distance(before,obstruction)<3.2)approached=true;
   walker.update(nav,.04,()=>0,false,hit,false,p=>!blocked||distance(p,obstruction)>=.95,0,true);
   const after=walker.position;
   assert.ok(distance(before,after)<.16,scenario+' moved discontinuously');
   if(blocked&&distance(before,after)>.001)assert.ok(distance(after,obstruction)>=.95,scenario+' entered the blocked spot');
   if(approached&&!after.hidden&&distance(after,obstruction)>4)escaped=true;
  }
  assert.ok(escaped,scenario+' did not resume exploring');
 }
});

test('Kingdom trails persist, route around new footprints, and can be restored without changing follow settings',async()=>{
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.coins=30_000;w.playerXp=playerXpAt(8);});
 const points=[[0,4.3],[3.1,4.3],[6.3,4.3]],bounds=kingdomBounds();
 const original=await f.wallet(player);
 assert.ok(kingdomTrail(original).follow);
 const draw=await f.command(player,'kingdom.trail',{points,follow:true});
 assert.equal(draw.status,200);
 assert.deepEqual(kingdomTrail(await f.wallet(player)),{points,closed:false,follow:true,custom:true});
 assert.equal((await f.command(player,'kingdom.trail',{points:[[0,0],[99,3]]})).status,400);
 const house={x:3.1,z:4.3,rotation:.5,expectedPrice:7500};
 assert.equal((await f.command(player,'kingdom.house',house)).status,200);
 const plot=kingdomStats(await f.wallet(player)),nav=kingdomNavigation(bounds,plot.buildings,[],false);
 const trail=routeKingdomTrail(plot.trail,nav,bounds);
 assert.equal(trail.length,1);
 assert.ok(trail[0].points.length>4);
 assert.ok(trail[0].points.some(point=>Math.abs(point.z-4.3)>1));
 assert.ok(trail[0].points.every((point,i,list)=>!i||nav.clear(list[i-1],point)));
 assert.equal(buildingPlacementError([{x:8,z:0,rotation:0}],{x:11.31,z:0,rotation:0}),'');
 assert.match(buildingPlacementError([{x:8,z:0,rotation:0}],{x:10.9,z:0,rotation:0}),/already a building/);
 const reset=await f.command(player,'kingdom.trail',{points:null,follow:false});
 assert.equal(reset.status,200);
 const fallback=kingdomTrail(await f.wallet(player));
 assert.equal(fallback.custom,false);
 assert.equal(fallback.follow,false);
 assert.equal(fallback.closed,true);
});

test('campfires charge 2,500 once, and tired cubes can sleep outdoors until dawn',async()=>{
 const f=fixture(),player=await f.open(),requestId=crypto.randomUUID();
 f.store(player.id,w=>{w.coins=30_000;w.playerXp=playerXpAt(8);});
 const spot={x:5.5,z:1,rotation:0,expectedPrice:campfirePrice};
 assert.equal((await f.command(player,'kingdom.campfire',spot)).status,400);
 f.store(player.id,w=>{w.kingdom={towerLevel:2};});
 const fire=await f.command(player,'kingdom.campfire',spot,requestId);
 assert.equal(fire.status,200);
 assert.equal((await f.command(player,'kingdom.campfire',spot,requestId)).status,200);
 const wallet=await f.wallet(player),plot=kingdomStats(wallet);
 assert.equal(wallet.coins,27_500);
 assert.equal(plot.campfires.length,1);
 assert.equal((await f.command(player,'kingdom.campfire',spot)).status,400);
 const nav=kingdomNavigation(plot.land.bounds,plot.buildings,[],null);
 assert.ok(nav.targets.campfire.length);
 for(const [seed,sleepy] of [[0,true],[1,false]]){
  const model={resident:new Group(),body:new Group()},hit=new Group();
  const cube=createKingdomWalker(model,{x:4,z:-4},seed);
  for(let i=0;i<600;i++)cube.update(nav,.04,()=>0,false,hit,true);
  assert.equal(Boolean(cube.position.sleeping),sleepy);
  assert.ok(model.resident.visible);
  assert.ok(nav.passable(cube.position));
  cube.update(nav,.04,()=>0,false,hit,false);
  assert.equal(Boolean(cube.position.sleeping),false);
 }
});

test('Mana Forges give a placement grant and collect server-timed mana while land expands five times',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open(),bank=16_800_000_000;
 const spot={x:-7.54,z:7.22,rotation:1,expectedPrice:18_000};
 assert.equal((await f.command(player,'kingdom.forge',spot)).status,400);
 f.store(player.id,w=>{w.coins=bank;w.playerXp=playerXpAt(8)});
 const requestId=crypto.randomUUID();
 const results=await Promise.all([f.command(player,'kingdom.forge',spot,requestId),f.command(player,'kingdom.forge',spot,requestId)]);
 for(const response of results)assert.equal(response.status,200);
 const {wallet,result}=await results[0].json(),id=result.forge.id;
 assert.equal(wallet.coins,bank-18_000);
 assert.equal(wallet.kingdom.mana,100);
 assert.equal(wallet.kingdom.forges.length,1);
 assert.equal((await f.command(player,'kingdom.house',{...spot,expectedPrice:7_500})).status,400);
 t.mock.timers.setTime(start+49_990);
 assert.equal((await f.command(player,'kingdom.collect',{id})).status,400);
 t.mock.timers.setTime(start+55_200);
 const claim=crypto.randomUUID(),collects=await Promise.all([f.command(player,'kingdom.collect',{id},claim),f.command(player,'kingdom.collect',{id},claim)]);
 for(const response of collects){
  assert.equal(response.status,200);
  const collection=await response.json();
  assert.equal(collection.result.earned,5);
  assert.equal(collection.wallet.kingdom.mana,105);
 }
 assert.equal((await f.command(player,'kingdom.collect',{id})).status,400);
 const outer={x:13,z:8,rotation:0,expectedPrice:18_000};
 assert.equal((await f.command(player,'kingdom.forge',outer)).status,400);
 let spent=18_000;
 for(let level=0;level<5;level++){
  const response=await f.command(player,'kingdom.expand',{level});
  assert.equal(response.status,200);
  const expanded=await response.json();
  spent+=1_500_000*10**level;
  assert.equal(expanded.wallet.coins,bank-spent);
  assert.equal(kingdomStats(expanded.wallet).land.size,1.25**(level+1));
 }
 assert.equal((await f.command(player,'kingdom.expand',{level:5})).status,400);
 assert.equal((await f.command(player,'kingdom.forge',outer)).status,400);
 f.store(player.id,w=>{w.kingdom.towerLevel=4;});
 const second=await f.command(player,'kingdom.forge',outer);
 assert.equal(second.status,200);
 assert.equal((await f.wallet(player)).kingdom.mana,205);
});

test('forge caps and carries over storage and produces three Mana every ten seconds after upgrade',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open(),id='forge',args={id,level:1};
 const legacy={id,x:7,z:7,rotation:0,kind:'forge',price:12_000,collectedAt:start-9_000_000};
 f.store(player.id,w=>{w.coins=150_000;w.playerXp=playerXpAt(8);w.kingdom={forges:[legacy],mana:0}});
 assert.deepEqual(forgePlan(legacy),{level:1,rate:1,capacity:300,stored:300,construction:null});
 assert.equal((await f.command(player,'kingdom.forge.upgrade',args)).status,400);
 const initial=await (await f.command(player,'kingdom.collect',{id})).json();
 assert.equal(initial.result.earned,300);
 assert.equal(initial.wallet.coins,150_000);
 assert.equal((await f.command(player,'kingdom.collect',{id})).status,400);
 t.mock.timers.setTime(start+80_000);
 const locked=await f.command(player,'kingdom.forge.upgrade',args);
 assert.match((await locked.json()).error,/Tower.*Level 2|tower.*Level 2/);
 f.store(player.id,w=>{w.kingdom.towerLevel=2;});
 const upgraded=await (await f.command(player,'kingdom.forge.upgrade',args)).json();
 assert.deepEqual(upgraded.result.forge,{id,level:2,construction:{startedAt:start+80_000,endsAt:start+380_000}});
 assert.equal(upgraded.wallet.coins,0);
 assert.equal(upgraded.wallet.kingdom.mana,0);
 assert.equal((await f.command(player,'kingdom.forge.upgrade',args)).status,400);
 t.mock.timers.setTime(start+99_990);
 assert.equal(forgePlan(upgraded.wallet.kingdom.forges[0]).stored,9);
 t.mock.timers.setTime(start+390_000);
 assert.deepEqual(forgePlan(upgraded.wallet.kingdom.forges[0]),{level:2,rate:3,capacity:1200,stored:41,construction:null});
 t.mock.timers.setTime(start+8_600_010);
 const full=await (await f.command(player,'kingdom.collect',{id})).json();
 const oldBonus=upgraded.wallet.achievementBonusBp.mana||0,carry=upgraded.wallet.kingdom.achievementManaRemainder||0;
 assert.equal(full.result.earned,1200+Math.floor((1200*oldBonus+carry)/10_000));
 assert.equal(full.wallet.kingdom.mana,full.result.earned);
 assert.equal((await f.command(player,'kingdom.collect',{id})).status,400);
 t.mock.timers.setTime(start+8_620_000);
 assert.equal((await f.command(player,'kingdom.collect',{id})).status,400);
 t.mock.timers.setTime(start+8_620_010);
 const live=await (await f.command(player,'kingdom.collect',{id})).json();
 assert.equal(live.result.earned,6);
});

function topResidentPlot(now,houses){
 const positions=[[7,7],[8,-7],[-8,7],[-8,-7]];
 return {
  towerLevel:4,earnedStars:560,
  houses:positions.map(([x,z],i)=>({id:'home'+i,x,z,rotation:0,builtAt:now-600_000,...houses[i],level:4})),
  defences:[[-10,0],[10,0],[0,7],[0,-7]].map(([x,z],i)=>({id:'shooter'+i,kind:spikeKind,x,z,rotation:0,level:5})),
  visitorSchedule:Array.from({length:7},()=>now-60_000)
 };
}

test('Town Visits are available through 3.5 stars and future tiers keep distinct rating requirements',()=>{
 const houses=[];
 for(let z=-9;z<=10;z++)for(let x=-10;x<=10;x++){
  const spot={x,z,rotation:0};
  if(!housePlacementError(houses,spot))houses.push(spot);
 }
 assert.equal(visitorSlots.length,kingdomCreators.length);
 const kingdom=topResidentPlot(Date.now(),[]);
 const top=kingdomStats({kingdom});
 assert.equal(top.stars,2);
 assert.deepEqual([1,2,3,4].map(houseResidentCapacity),[1,1,2,2]);
 assert.equal(top.housingCapacity,8);
 assert.deepEqual(availableVisitorSlots.slice(0,7).map(slot=>slot.rarity),['Common','Common','Uncommon','Uncommon','Uncommon','Rare','Rare']);
 assert.ok(availableVisitorSlots.slice(0,7).every(slot=>visitorEligible(slot,top.stars,48)));
 assert.equal(visitorEligible(visitorSlots[6],top.stars,47),false);
 assert.equal(visitorEligible(visitorSlots[6],1.99,560),false);
 for(const [rarity,minimum] of [['Epic',3],['Legendary',3.5],['Mythic',4]]){
  const slots=visitorSlots.filter(slot=>slot.rarity===rarity);
  assert.equal(Math.min(...slots.map(slot=>slot.stars)),minimum);
  assert.ok(slots.every(slot=>visitorEligible(slot,5,560)===(slot.stars<=3.5)));
 }
 const {discoveredVisitors,visitorRefreshAt}=kingdomVisitors({kingdom});
 assert.deepEqual(discoveredVisitors.map(guest=>guest.slot),availableVisitorSlots.slice(0,7).map(slot=>slot.slot));
 assert.equal(visitorRefreshAt,null);
 assert.equal(kingdomStats({kingdom:{houses:houses.slice(0,17),towerLevel:5}}).stars,3.5);
});

test('Max Rage targets one standing cube, fades naturally and accepts no global switch',async()=>{
 const {maxResidentRage,residentRage}=await import('../web/kingdom-computer.js');
 const wallet={kingdom:{houses:[{id:'a',level:3,resident:'cube',roommate:'visitor:0'}],stayingVisitorSlots:[0]}};
 const now=120000;
 assert.throws(()=>maxResidentRage(wallet,{enabled:true},now));
 assert.throws(()=>maxResidentRage(wallet,{houseId:'a',resident:'visitor:38'},now));
 maxResidentRage(wallet,{houseId:'a',resident:'visitor:0'},now);
 assert.equal(residentRage(wallet,'visitor:0',now),100);
 assert.equal(residentRage(wallet,'cube',now),0);
 assert.equal(residentRage(wallet,'visitor:0',now+18000),99);
 assert.equal(residentRage(wallet,'visitor:0',now+1800000),0);
});

test('house computers charge once, track the assigned player, and keep partial Star cycles through upgrades, storage and moves',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open();
 const houses=[{id:'one',kind:'house',x:7,z:7,rotation:0},{id:'two',kind:'house',x:8,z:-7,rotation:0}];
 f.store(player.id,w=>{w.coins=100_000;w.playerXp=playerXpAt(10);w.kingdom={houses,mana:200};});
 const send=(action,args,requestId)=>f.command(player,'kingdom.'+action,args,requestId);
 const spot={houseId:'one',cell:2,rotation:3},key=crypto.randomUUID();
 assert.equal((await send('computer.place',{...spot,cell:6})).status,400);
 assert.equal((await send('computer.place',{...spot,houseId:'none'})).status,400);
 const buy=await Promise.all([send('computer.place',spot,key),send('computer.place',spot,key)]);
 for(const res of buy){assert.equal(res.status,200);const {wallet}=await res.json();assert.equal(wallet.coins,70_000);assert.equal(wallet.kingdom.mana,140);}
 assert.equal((await send('computer.place',{...spot,houseId:'two'})).status,400);
 assert.equal((await send('computer.play',{houseId:'one',resident:'cube',playing:true})).status,400);
 assert.equal((await send('house.assign',{houseId:'one',resident:'visitor:15'})).status,400);
 const act=(name,args={})=>send(name,{houseId:'one',...args});
 assert.equal((await act('house.assign',{resident:'cube'})).status,200);
 assert.equal((await send('house.assign',{houseId:'two',resident:'cube'})).status,400);
 assert.equal((await act('computer.play',{resident:'cube',playing:true})).status,400);
 t.mock.timers.setTime(start+100_000);
 assert.equal((await act('computer.play',{resident:'cube',playing:true})).status,200);
 t.mock.timers.setTime(start+400_000);
 let saved=await f.wallet(player),plan=computerPlan(saved.kingdom.houses[0]);
 assert.equal(plan.remainingMs,300_000);assert.equal(plan.stored,0);
 f.store(player.id,w=>Object.assign(w.kingdom,topResidentPlot(start,w.kingdom.houses)));
 assert.equal((await act('house.assign',{resident:'visitor:17'})).status,400);
 assert.equal((await act('house.assign',{resident:'visitor:5'})).status,200);
 plan=computerPlan((await f.wallet(player)).kingdom.houses[0]);assert.equal(plan.playing,false);assert.equal(plan.bonus,25);
 assert.equal((await act('computer.play',{resident:'visitor:5',playing:true})).status,200);
 t.mock.timers.setTime(start+450_000);
 assert.equal((await act('computer.upgrade')).status,200);
 assert.equal((await act('computer.upgrade')).status,400);
 saved=await f.wallet(player);assert.ok(saved.kingdom.houses[0].computer.construction);assert.equal(computerPlan(saved.kingdom.houses[0]).playing,false);
 t.mock.timers.setTime(start+650_000);
 assert.equal((await act('computer.play',{resident:'visitor:5',playing:true})).status,200);
 saved=await f.wallet(player);plan=computerPlan(saved.kingdom.houses[0]);
 assert.equal(saved.coins,25_000);assert.equal(saved.kingdom.mana,50);assert.equal(plan.rate,2.5);assert.equal(plan.remainingMs,95000);
 t.mock.timers.setTime(start+745_000);
 const claimKey=crypto.randomUUID(),claims=await Promise.all([send('computer.collect',{houseId:'one'},claimKey),send('computer.collect',{houseId:'one'},claimKey)]);
 for(const res of claims){const {wallet,result}=await res.json();assert.equal(result.earned,1);assert.equal(wallet.kingdom.stars,1);assert.equal(wallet.kingdom.earnedStars,561);}
 assert.equal((await act('computer.collect')).status,400);
 t.mock.timers.setTime(start+865_000);
 const moved=await send('computer.place',{houseId:'two',sourceHouseId:'one',cell:5,rotation:1});
 assert.equal(moved.status,200);
 saved=(await moved.json()).wallet;
 assert.equal(saved.kingdom.houses[0].computer,undefined);
 assert.equal(computerPlan(saved.kingdom.houses[1]).progress,.5);assert.equal(saved.kingdom.houses[1].computer.playing,false);
 assert.equal((await send('building.store',{id:'two'})).status,200);
 t.mock.timers.setTime(start+2_425_000);
 saved=await f.wallet(player);assert.equal(computerPlan(saved.kingdom.storage[0]).progress,.5);
 assert.equal(saved.kingdom.stars,1);
 assert.equal((await act('computer.place',{cell:1})).status,400); // Only 25,000 coins and 50 Mana left.
});

test('Housing reconciles crowded legacy plots and Tower Level 3 allows a second active computer',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),owner=await f.open();
 const cmd=(name,args)=>f.command(owner,'kingdom.'+name,args);
 f.store(owner.id,w=>{
  w.playerXp=playerXpAt(20);w.coins=100_000;
  const kingdom=topResidentPlot(start,[{resident:'visitor:10',roommate:'visitor:3'},{resident:'visitor:0'}]);
  for(const house of kingdom.houses.slice(1))house.level=2;
  w.kingdom={...kingdom,mana:200};
  w.kingdom.defences=kingdom.defences.slice(0,3).map((building,i)=>({...building,level:i<2?1:4}));
 });
 const clean=await f.wallet(owner);
 assert.equal(kingdomStats(clean).stars,1.49);
 assert.equal(clean.discoveredVisitors.length,7);
 assert.deepEqual(clean.discoveredVisitors.filter(guest=>guest.visiting).map(guest=>guest.slot),[1,2,3,4]);
 assert.equal(clean.discoveredVisitors[0].eligible,true);
 assert.equal(clean.kingdom.houses[0].resident,undefined);
 assert.equal(clean.kingdom.houses[0].roommate,'visitor:3');
 assert.equal(clean.kingdom.houses[1].resident,undefined);
 const first=await cmd('house.enter',{houseId:'home0',resident:'cube'});
 assert.equal((await first.json()).result.slot,'resident');
 const crowded=await cmd('house.enter',{houseId:'home0',resident:'visitor:4'});
 assert.equal((await crowded.json()).result.claimed,false);
 assert.equal((await cmd('house.assign',{houseId:'home1',resident:'visitor:0'})).status,400);
 assert.equal((await cmd('house.enter',{houseId:'home1',resident:'visitor:4'})).status,200);
 f.store(owner.id,w=>{w.kingdom.towerLevel=3;});
 for(const houseId of ['home0','home1'])assert.equal((await cmd('computer.place',{houseId,cell:1})).status,200);
 assert.equal((await cmd('computer.place',{houseId:'home2',cell:1})).status,400);
 t.mock.timers.setTime(start+100_000);
 for(const [houseId,resident] of [['home0','visitor:3'],['home1','visitor:4']])
  assert.equal((await cmd('computer.play',{houseId,resident,playing:true})).status,200);
 const active=(await f.wallet(owner)).kingdom.houses;
 assert.equal(computerPlan(active[0]).rate,1.15);
 assert.equal(computerPlan(active[1]).rate,1.2);
 assert.equal(active[0].computer.resident,'visitor:3');
});

test('feature and pack gates derive from player XP and cannot be opened early',async()=>{
 const f=fixture(),player=await f.open();
 const command=(action,args)=>f.command(player,action,args);
 for(const [action,args,level] of [['mine.tap',{},3],['drill.begin',{id:1,kind:'saw'},3],
  ['remix.begin',{id:34085027},4],['card.merge',{},5],['cube.equip',{id:'02'},8],['kingdom.house',{x:8,z:7,rotation:0},8],
  ['army.begin',{map:'harbor',chapter:0,tier:1,ids:[1]},8],['upgrade.buy',{key:'luck',expectedLevel:0},10]]){
  const resp=await command(action,args);
  assert.equal(resp.status,400);
  assert.match((await resp.json()).error,new RegExp('Level '+level));
 }
 for(const pack of packs.filter(pack=>packLevels[pack.id]>0)){
  const response=await command('pack.buy',{packId:pack.id,quantity:1});
  assert.equal(response.status,400);
  assert.match((await response.json()).error,new RegExp('Level '+packLevels[pack.id]));
 }
 assert.equal((await command('pack.buy',{packId:'common',quantity:50})).status,400);
 f.store(player.id,w=>{w.coins=20000;w.playerXp=playerXpAt(2)});
 assert.equal((await command('pack.buy',{packId:'rare',quantity:1})).status,200);
 const ready=await f.wallet(player);
 assert.equal(ready.lastPull.playerXpEarned,5);
 assert.equal(ready.pending,null);
 assert.deepEqual([2,4,5,7,8,10,14,20,30],[packLevels.rare,featureLevel('arcade'),featureLevel('merge'),featureLevel('bulk'),featureLevel('kingdom'),featureLevel('upgrades'),packLevels.legendary,packLevels.mythic,packLevels.godly]);
 assert.equal(featureLevel('puzzle'),5);
 assert.ok(unlockedBetween(4,5).some(item=>item.name==='Puzzle Games'));
 assert.equal(featureLevel('fun'),8);
 assert.deepEqual(unlockedBetween(7,8).map(item=>item.name),['Epic · Hard Demon','Fun Games','Kingdom','Arena','PVP Arena','Army mode','Cube shop','Legendary pack']);
 assert.deepEqual([levelCue(1,2),levelCue(1,3),levelCue(4,5),levelCue(3,6),levelCue(9,11)],
  ['levelSingle','levelMulti','levelMilestone','levelMilestone','levelMilestone']);
});

test('gacha upgrade prices increase linearly and bulk buys use the same price as individual levels',async()=>{
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.playerXp=playerXpAt(10);w.gems=25000;});
 const buy=(key,expectedLevel,mode)=>f.command(player,'upgrade.buy',{key,expectedLevel,mode});
 let balance=25000;
 for(const [key,cap,price,total,maximum] of [['luck',400,10,15000,100],['bonus',320,20,10000,80]]){
  assert.deepEqual(quoteUpgrade(key,0,balance,'max'),{count:cap,cost:total,affordable:true});
  for(let level=0;level<=cap;level++)assert.equal(upgradePercent(key,level),level*.25);
  assert.equal(upgradePercent(key,cap+1),maximum);
  assert.deepEqual(quoteUpgrade(key,0,price-.1,'max'),{count:0,cost:0,affordable:false});
  assert.equal(quoteUpgrade(key,0,2*price-.1,'max').count,1);
  for(const [level,mode,count] of [[0,1,1],[1,10,10],[11,'max',cap-11]]){
   const response=await buy(key,level,mode);
   assert.equal(response.status,200);
   const {wallet}=await response.json();
   let spent=0;
   for(let i=level;i<level+count;i++){
    const single=quoteUpgrade(key,i,total,1).cost;
    assert.equal(single,Math.round(10*(price+(2*total/cap-2*price)*i/(cap-1)))/10);
    spent+=Math.round(single*10);
   }
   balance=(Math.round(balance*10)-spent)/10;
   assert.equal(wallet[key],level+count);
   assert.equal(wallet.gems,balance);
   assert.equal((await buy(key,level,mode)).status,400);
  }
  assert.equal((await buy(key,cap,1)).status,400);
 }
 assert.equal(balance,0);
 const legacy=normalizeWallet({coinEconomyVersion,luck:500,bonus:96,gems:7});
 assert.deepEqual([legacy.luck,legacy.bonus,legacy.gems],[400,320,47104.5]);
 assert.deepEqual(normalizeWallet({...legacy}),legacy);
 assert.equal(upgradePercent('bonus',normalizeWallet({bonus:1}).bonus),5);
 assert.equal(upgradePercent('bonus',normalizeWallet({bonus:45}).bonus),45.5);
 const sales=normalizeWallet({coins:60,gems:60,cardSaleUnits:3450,coinEconomyVersion,upgradeVersion:1});
 assert.equal(sales.coins,63.5);
 assert.equal(sales.cardSaleUnits,undefined);
 assert.equal(normalizeWallet(sales).coins,63.5);
});

test('bonus-card roll boundaries match the upgrade on packs and Demon Banners',async()=>{
 const pools=await Promise.all(difficulties.map(pool)),catalogue=await demonCatalogue(pool);
 const wallet={playerXp:0,luck:0};
 for(const [level,threshold] of [[0,0],[1,25],[100,2500],[320,8000],[321,8000]]){
  wallet.bonus=level;
  for(const ticket of [Math.max(0,threshold-1),threshold]){
   const roll=limit=>limit===10000?ticket:0;
   const bonus=Number(ticket<threshold);
   assert.equal(rollPacks(packs[0],1,wallet,pools,roll).sizes[0],4+bonus);
   assert.equal(rollDemonBanner('standard',1,wallet,{catalogue},roll).sizes[0],5+bonus);
  }
 }
});

test('sign-in claims a verified guest save and preserves its cards',async()=>{
 const f=fixture(),guest=await f.open();
 f.store(guest.id,w=>{w.playerXp=playerXpAt(2)});
 await f.command(guest,'pack.buy',{packId:'common',quantity:1});
 const signIn=await f.call('/api/game',{...guest,subject:'fixture-account'});
 assert.equal(signIn.status,200);
 assert((await signIn.json()).signedIn);
 assert.match(signIn.headers.get('set-cookie'),/Max-Age=0/);
 const synced=await f.wallet({subject:'fixture-account'});
 assert.equal(synced.coins,75);
 const {cards}=await f.call('/api/game?view=cards',{subject:'fixture-account'}).then(res=>res.json());
 assert.equal(cards.reduce((sum,card)=>sum+card.copies,0),4);
});

test('arena scores use server-owned turns and reject client-only records',async()=>{
 const f=fixture(),player=await f.open('arena-tester');
 assert.equal((await f.call('/api/players',{...player,body:{alias:'Fixture',tier:10,turns:1,survivors:4}})).status,400);
 const rows=(await pool('Extreme Demon')).slice(0,4),ids=rows.map(row=>row[0]);
 assert.equal((await f.command(player,'arena.begin',{ids,tier:1,remixId:null,campaign:false})).status,400);
 f.addCards(player.id,rows);
 assert.equal((await f.command(player,'arena.begin',{ids,tier:1,remixId:null,campaign:false})).status,400);
 f.store(player.id,w=>{w.playerXp=playerXpAt(8);});
 let response=await f.command(player,'arena.begin',{ids,tier:1,remixId:null,campaign:false});
 assert.equal(response.status,200);
 let {battle}= (await response.json()).wallet;
 const changedActor=await f.command(player,'arena.move',{id:battle.id,seq:battle.seq,move:'strike',target:0,actor:1});
 assert.equal(changedActor.status,400);
 assert.equal((await f.wallet(player)).battle.seq,battle.seq);
 for(let turn=0;battle.status==='active'&&turn<15;turn++){
  const target=battle.enemies.findIndex(u=>u.hp>0),actor=battle.turn;
  response=await f.command(player,'arena.move',{id:battle.id,seq:battle.seq,move:'strike',target});
  assert.equal(response.status,200);
  battle=(await response.json()).wallet.battle;
  const attack=battle.events.find(event=>event.kind==='strike');
  assert.equal(attack.from,actor);
  assert.equal(attack.index,target);
  if(battle.status==='active')assert.equal(battle.turn,(actor+1)%ids.length);
 }
 assert.equal(battle.status,'won');
 assert.equal(battle.earned,roundCoins(battle.enemies.reduce((total,enemy)=>total+coinReward(enemy.bounty),0)));
 const board=await f.call('/api/players',{...player,body:{alias:'Fixture',tier:10,turns:1,survivors:4}});
 assert.equal(board.status,200);
 const {rows:posted}=await board.json();
 const power=rows.reduce((sum,row)=>{
  const {maxHp,attack}=statsFor(row);
  return sum+maxHp+3*attack;
 },0);
 assert.equal(posted[0].power,2*power);
 const finalWallet=await f.wallet(player);
 assert.equal(posted[0].level,playerProgress(finalWallet.playerXp).level);
 assert.equal(nonAchievementXp(finalWallet)-playerXpAt(8),49);
 assert.equal(arenaPlayerXp(battle),nonAchievementXp(finalWallet)-playerXpAt(8));
 assert.deepEqual(f.sqlite.prepare('SELECT tier,turns FROM game_scores WHERE player_id=?').get(player.id).turns,battle.seq);
});

test('minigame rewards are derived by replaying legal controls',async()=>{
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.playerXp=playerXpAt(4)});
 const row=(await pool('Easy'))[0];
 f.addCards(player.id,[row]);
 const board='/api/game?view=arcade-rankings&mode=training&course=saw';
 const ranks=async()=>(await f.call(board,player).then(res=>res.json()))['arcade-rankings'].rows;
 const drill=await f.command(player,'drill.begin',{id:row[0],kind:'saw'}).then(res=>res.json()).then(data=>data.result);
 assert.equal((await f.command(player,'drill.finish',{token:drill.token,proof:99})).status,400);
 assert.deepEqual(await ranks(),[]);
 const run=makeDrill('saw',seededRandom(drill.seed)),aim=activeDrillGate(run).x;
 drillInput(run,'aim',aim);
 const ticks=300;
 for(let i=0;i<ticks;i++)stepDrill(run,drillStep);
 assert(run.score>=1&&!run.failed);
 f.store(player.id,w=>{w.drills[drill.token].start-=4000;});
 const partial=await f.command(player,'drill.checkpoint',{token:drill.token,proof:{from:0,ticks:140,trace:[[0,'aim',aim]]}});
 assert.equal(partial.status,200);
 const saved=await f.command(player,'drill.finish',{token:drill.token,proof:{from:140,ticks,trace:[]}});
 assert.equal(saved.status,200);
 const training=await saved.json();
 assert.equal(training.wallet.drillBest[row[0]].saw,run.score);
 assert.equal(training.result.growth.xp,run.score*6);
 assert.deepEqual((await ranks()).map(({rank,score,mine})=>({rank,score,mine})),[{rank:1,score:run.score,mine:true}]);
 assert.equal(training.result.playerXpEarned,Math.min(36,Math.floor(run.score*20/13))+8);
 assert.equal(nonAchievementXp(training.wallet),playerXpAt(4)+training.result.playerXpEarned);
 assert.equal((await f.command(player,'drill.finish',{token:drill.token,proof:{ticks,trace:[]}})).status,400);
 const remix=findRemix(34085027),course=makeCourse(remix,{legacy:true}),runner=newAttempt(course);
 const attempt=await f.command(player,'remix.begin',{id:remix.id}).then(res=>res.json()).then(data=>data.result);
 let frames=0;
 do{frames++;}while(advanceRunner(runner,course,remix,STEP)==='running');
 f.store(player.id,w=>{w.remixRun.start-=frames*STEP*1000+1000;});
 const record=await f.command(player,'remix.finish',{token:attempt.token,proof:{ticks:frames,trace:[],key:null}});
 assert.equal(record.status,200);
 const {result}=await record.json();
 assert(result.percent<100);
 assert.equal(result.demonKeys,0);
});

test('Training carries partial upgrade credit between attempts',()=>{
 const wallet={},id=1,kind='saw';
 const score=clears=>{
  wallet.drills={fixture:{id,kind,capacity:10,rewardVersion:2}};
  return grantTraining(wallet,'fixture',clears,0,'Easy');
 };
 assert.equal(score(1).gained,0);
 assert.equal(score(2).gained,1);
 assert.equal(score(4).gained,1);
 assert.equal(score(6).gained,3);
 assert.equal(wallet.training[id].saw,5);
 assert.equal(wallet.training[id].xp,78);
 assert.equal(wallet.training[id].drillCredit?.saw,undefined);
});

test('Saw Weave only hits walls that exist and falls past the visible platform',()=>{
 const setup=x=>{
  const run=makeDrill('saw',seededRandom(42),sawWeaveVersion),gate=activeDrillGate(run);
  gate.x=162;run.x=run.aim=x;run.dist=gate.distance-32;
  return run;
 };
 const open=setup(sawTrackEdge-4);
 for(let i=0;i<25&&!open.score&&!open.failed;i++)stepDrill(open,drillStep);
 assert.equal(open.failed,false);
 assert.equal(open.score,1);
 const wall=setup(26);
 for(let i=0;i<25&&!wall.failed;i++)stepDrill(wall,drillStep);
 assert.equal(wall.failure,'collision');
 const fall=setup(sawTrackEdge+4);fall.dist=0;
 stepDrill(fall,drillStep);
 assert.equal(fall.failure,'fall');
 assert.equal(fall.score,0);
});

test('Saw Run moves the laser across both lanes and falls at the edge of the track',()=>{
 const setup=()=>makeDrill('saw',seededRandom(42),sawDrillVersion);
 const run=setup(),row=run.gates[1].rows[0];
 assert.equal(row.type,'laser');
 assert.equal(sawRunRoad(350,run.trackSeed,run.version).x,sawRunRoad(950,run.trackSeed,run.version).x);
 const [earlier]=sawRunBarriers(run,row,0),[later]=sawRunBarriers(run,row,1);
 assert.notEqual(earlier.left,later.left);
 run.time=1;run.dist=row.distance-54;run.gates[0].cleared=true;
 run.aim=run.x=(later.left+later.right)/2;
 stepDrill(run,drillStep);
 assert.equal(run.failure,'collision');
 const fall=setup();
 fall.aim=fall.x=sawRunRoad(fall.dist,fall.trackSeed,fall.version).edge+2;
 stepDrill(fall,drillStep);
 assert.equal(fall.failed,false);
 assert.equal(fall.sawGrounded,false);
 for(let i=0;i<140&&!fall.failed;i++)stepDrill(fall,drillStep);
 assert.equal(fall.failure,'fall');
 assert.equal(fall.score,0);
});

test('Accuracy improves mastery and verified XP for obstacle drills, including saved Spike Timings runs',async()=>{
 const f=fixture(),row=(await pool('Easy'))[0],seed=146;
 for(const [kind,version] of [['spike',1],['saw',sawDrillVersion],['endurance',portalDrillVersion]]){
  const player=await f.open();
  f.store(player.id,w=>{w.playerXp=playerXpAt(4)});f.addCards(player.id,[row]);
  const response=await f.command(player,'drill.begin',{id:row[0],kind,version});
  let session;
  if(kind==='spike'){
   assert.equal(response.status,400);
   session={token:crypto.randomUUID()};
   f.store(player.id,w=>{
    w.drills={[session.token]:{id:row[0],kind,version,rewardVersion:3,endless:true,capacity:3}};
   });
  }else session=(await response.json()).result;
  const run=makeDrill(kind,seededRandom(seed),version),trace=[];
  let gate,ticks=0;
  for(;ticks<2400&&run.score<3&&!run.failed;ticks++){
   const next=activeDrillGate(run),pace=activeDrillPace(run);
   const input=(action,value)=>{drillInput(run,action,value);trace.push([ticks,action,value]);};
   if(next!==gate){
    if(kind==='saw'){
     const row=next.rows[0],time=run.time+(row.distance-run.dist)/pace.speed;
     const [left,right]=sawRunBarriers(run,row,time),edge=sawRunRoad(row.distance,run.trackSeed,run.version).edge;
     const aim=right?(left.right+right.left)/2:left.left+edge>edge-left.right?(left.left-edge)/2:(left.right+edge)/2;
     input('aim',aim);
    }
    if(kind==='endurance')input('lane',run.inverted?2-next.lanes[0]:next.lanes[0]);
    gate=next;
   }
   if(kind==='spike'){
    const distance=(gate.distance-run.dist)/pace.speed;
    const target=gate.charge+(run.score===1?pace.opening*.67:0);
    if(!run.held&&distance<=.64)input('press',null);
    if(run.held&&run.charge>=target)input('release',null);
   }
   stepDrill(run,drillStep);
  }
  assert.equal(run.score,3,kind);
  assert.ok(run.perfect>=2,kind);
  f.store(player.id,w=>Object.assign(w.drills[session.token],{seed,start:Date.now()-ticks*drillStep*1000-850}));
  const saved=await f.command(player,'drill.finish',{token:session.token,proof:{ticks,trace}});
  assert.equal(saved.status,200,kind);
  const {result,wallet}=await saved.json();
  const accuracy=drillAccuracy(run);
  assert.equal(result.accuracy,accuracy,kind);
  assert.equal(result.perfect,run.perfect,kind);
  const scale=kind==='saw'?5/7:1;
  assert.equal(result.growth.xp,Math.floor((18+Math.floor(9*accuracy/100))*scale),kind);
  assert.equal(result.playerXpEarned,Math.floor((4+Math.floor(3*accuracy/150))*scale)+8,kind);
  assert.equal(result.progress.drillCredit[kind],(15+Math.floor(6*accuracy/100))%13,kind);
  if(kind==='saw'){
   assert.equal(wallet.drillBest[row[0]][sawRunCourse],3);
   assert.equal(wallet.trainingShop.clears,3);
   const rank=await f.call('/api/game?view=arcade-rankings&mode=training&course='+sawRunCourse,player).then(r=>r.json());
   assert.equal(rank['arcade-rankings'].rows[0].score,3);
  }
 }
});

test('Level Difficulty saves exact faces and score, with one rewind of the last two placements',async t=>{
 const f=fixture(),player=await f.open(),other=await f.open(),row=(await pool('Easy'))[0];
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 f.addCards(player.id,[row]);
 f.store(player.id,w=>{w.playerXp=playerXpAt(4);});
 const begin={id:row[0],version:difficultyMergeVersion};
 const send=(action,args,key)=>f.command(player,'difficulty.'+action,args,key);
 assert.equal((await f.command(other,'difficulty.begin',begin)).status,400);
 const fresh=(await (await send('begin',begin)).json()).result;
 assert.deepEqual([fresh.tier,fresh.next,fresh.seen],[0,[0,1],1]);
 assert.ok(!Object.hasOwn(fresh,'bag'));
 const first={token:fresh.token,seq:0,x:210};
 assert.equal((await send('drop',{...first,x:-1})).status,400);
 assert.equal((await send('undo',first)).status,400);
 const key=crypto.randomUUID();
 const placements=await Promise.all([send('drop',first,key),send('drop',first,key)]);
 for(const placement of placements){
  assert.equal(placement.status,200);
  assert.equal((await placement.json()).result.seq,1);
 }
 assert.equal((await send('drop',first)).status,400);
 assert.equal((await send('drop',{...first,seq:1})).status,400);
 t.mock.timers.setTime(start+difficultyDropMs);
 const placed=await send('drop',{...first,seq:1,score:1_000_000_000});
 assert.equal(placed.status,200);
 const {result:falling}=await placed.json();
 assert.equal(falling.board.score,0);
 assert.equal(falling.board.pieces.length,2);
 t.mock.timers.setTime(start+1750);
 const {wallet,result:merged}=await (await send('sync',{token:fresh.token,seq:2})).json();
 assert.equal(merged.board.score,1);
 assert.deepEqual(merged.board.pieces.map(p=>p.tier),[1]);
 const {merges,...saved}=merged;
 assert.deepEqual(merges.map(({tier,from})=>[tier,...from.map(face=>face.tier)]),[[1,0,0]]);
 assert.equal(wallet.difficultyResume.score,1);
 assert.ok(!Object.hasOwn(wallet,'difficultyRun'));
 assert.equal((await send('finish',{...first,seq:2})).status,400);
 const resumed=(await (await send('begin',begin)).json()).result;
 assert.deepEqual(resumed,{...saved,merges:[]});
 const undone=(await (await send('undo',{...first,seq:2})).json()).result;
 assert.deepEqual([undone.board.score,undone.board.pieces.length,undone.tier,undone.next,undone.undone],[0,0,0,[0,1],true]);
 assert.equal((await send('undo',{...first,seq:3})).status,400);
 const rerun=(await (await send('begin',begin)).json()).result;
 assert.deepEqual(rerun,undone);
});

test('Level Difficulty grants the Extreme Demon milestone once and ranks only banked server scores',async t=>{
 const f=fixture(),player=await f.open(),row=(await pool('Extreme Demon')).find(card=>card[10]===1);
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 f.addCards(player.id,[row]);
 f.store(player.id,w=>{w.playerXp=playerXpAt(4);});
 const send=(action,args,key)=>f.command(player,'difficulty.'+action,args,key);
 const {result:fresh}=await (await send('begin',{id:row[0],version:difficultyMergeVersion})).json();
 const tier=extremeFace-1;
 f.store(player.id,w=>{
  const run=w.difficultyRun;
  run.queue[0]=tier;
  run.board=copyDifficultyBoard({...run.board,serial:1,highest:tier,score:650,pieces:[{id:1,tier,x:210,y:difficultyHeight-difficultyFaces[tier].radius}]});
 });
 assert.equal((await send('drop',{token:fresh.token,seq:0,x:210})).status,200);
 t.mock.timers.setTime(start+1750);
 const {result:merged}=await (await send('sync',{token:fresh.token,seq:1})).json();
 assert.equal(merged.extreme,true);
 assert.equal(merged.board.overflow,false);
 assert.equal(merged.board.score,650+difficultyFaces[extremeFace].points);
 assert.deepEqual(merged.board.pieces.map(p=>p.tier),[extremeFace]);
 const scoreBoard='/api/game?view=arcade-rankings&mode=training&course='+difficultyMergeCourse;
 const rankings=async()=>(await f.call(scoreBoard,player).then(res=>res.json()))['arcade-rankings'].rows;
 assert.deepEqual(await rankings(),[]);
 assert.equal((await send('drop',{token:fresh.token,seq:1,x:20})).status,200);
 f.store(player.id,w=>{Object.assign(w.difficultyRun.board.pieces.at(-1),{x:-18,y:difficultyHeight+40,vy:1,side:-1});});
 t.mock.timers.setTime(start+1800);
 const finish={token:fresh.token,seq:2,score:999_999};
 const request=crypto.randomUUID();
 for(const res of await Promise.all([send('finish',finish,request),send('finish',finish,request)])){
  assert.equal(res.status,200);
  const {result,wallet}=await res.json();
  assert.equal(result.score,merged.board.score);
  assert.equal(wallet.trainingShop.points,result.score);
  assert.equal(result.growth.after,50);
  assert.equal(result.progress.spike,65);
  assert.equal(wallet.difficultyResume,null);
 }
 assert.equal((await send('finish',finish)).status,400);
 assert.deepEqual((await rankings()).map(rank=>rank.score),[merged.board.score]);
 const legacyRanks=await f.call('/api/game?view=arcade-rankings&mode=training&course=spike',player).then(r=>r.json());
 assert.deepEqual(legacyRanks['arcade-rankings'].rows,[]);
});

test('Level Difficulty migrates a saved drop queue and awards ILL only after two Extreme Demon faces merge',async t=>{
 const f=fixture(),player=await f.open(),row=(await pool('Extreme Demon')).find(card=>card[10]===1);
 const start=Date.now();t.mock.timers.enable({apis:['Date'],now:start});
 f.addCards(player.id,[row]);
 f.store(player.id,w=>{w.playerXp=playerXpAt(4);});
 const send=(action,args)=>f.command(player,'difficulty.'+action,args);
 const begin={id:row[0],version:difficultyMergeVersion};
 const {result:fresh}=await (await send('begin',begin)).json();
 const radius=difficultyFaces[extremeFace].radius;
 f.store(player.id,w=>{
  const run=w.difficultyRun;
  Object.assign(run,{version:1,level:50,mastery:80,queue:[6,6,5],bag:[6,5,3],extremeAt:702});
  Object.assign(run.board,{serial:2,highest:extremeFace,score:710,pieces:[
   {id:1,tier:extremeFace,x:210,y:difficultyHeight-radius,angle:0},
   {id:2,tier:extremeFace,x:210,y:difficultyHeight-3*radius,angle:0}
  ]});
 });
 const {result:resumed}=await (await send('begin',begin)).json();
 assert.equal(resumed.seq,1);
 assert.equal(resumed.board.score,710);
 assert.equal(resumed.tier,highestDropFace);
 assert.ok(resumed.next.every(tier=>tier<=highestDropFace));
 assert.equal(resumed.mastery,65);
 assert.equal((await send('drop',{token:fresh.token,seq:resumed.seq,x:64})).status,200);
 t.mock.timers.setTime(start+1400);
 const {result:merged}=await (await send('sync',{token:fresh.token,seq:resumed.seq+1})).json();
 assert.equal(merged.ill,true);
 assert.equal(merged.mastery,100);
 assert.ok(merged.board.pieces.some(piece=>piece.tier===illFace));
 f.store(player.id,w=>{w.difficultyRun.board.overflow=true;});
 const {result}=await (await send('finish',{token:fresh.token,seq:merged.seq})).json();
 assert.equal(result.score,710+difficultyFaces[illFace].points);
 assert.equal(result.progress.spike,100);
 assert.equal(result.growth.after,50);
});

test('Difficulty allows high stacks and only ends when a face falls away from the open cup',()=>{
 let board=newDifficultyBoard();
 for(let i=0;i<3;i++){
  const x=i===1?82:124;
  const local=simulateDifficultyDrop(board,illFace,x,true);
  const server=simulateDifficultyDrop(board,illFace,x);
  assert.deepEqual(local.board,server.board);
  assert.equal(local.merges.length,0);
  assert.equal(server.board.pieces.length,i+1);
  assert.deepEqual(local.frames.at(-1).pieces,server.board.pieces);
  board=server.board;
 }
 assert.equal(board.overflow,false);
 assert.ok(board.pieces.some(p=>p.y-difficultyFaces[p.tier].radius<difficultyLine));
 const outside=copyDifficultyBoard({...newDifficultyBoard(),sleeping:false,pieces:[{id:1,tier:0,x:-27,y:20}]});
 stepDifficultyBoard(outside,37);
 assert.ok(outside.pieces[0].y>difficultyLine);
 assert.equal(outside.pieces[0].angle,0);
 assert.equal(outside.overflow,false);
 stepDifficultyBoard(outside,190);
 assert.equal(outside.overflow,true);
 assert.ok(outside.pieces[0].y-difficultyFaces[0].radius>difficultyHeight);
 const spilled=copyDifficultyBoard(outside);
 const y=spilled.pieces[0].y;
 stepDifficultyBoard(outside,10);
 assert.equal(outside.pieces[0].y,y,'the saved board stops scoring at the spill');
 stepDifficultyBoard(spilled,3,null,{settleSpill:true});
 assert.ok(spilled.pieces[0].y>y&&spilled.overflow);
 stepDifficultyBoard(spilled,80,null,{settleSpill:true});
 assert.equal(spilled.pieces.length,0,'the visible spill keeps falling out of view');
 assert.equal(spilled.score,outside.score);

 const tall=copyDifficultyBoard({...newDifficultyBoard(),serial:1,pieces:[{id:1,tier:illFace,x:210,y:58}]});
 spawnDifficultyFace(tall,0,210);
 assert.equal(tall.pieces[1].y+difficultyFaces[0].radius,58-difficultyFaces[illFace].radius-6);
 spawnDifficultyFace(tall,0,36);
 assert.equal(tall.pieces[2].y,32,'an empty lane keeps the ordinary drop height');
});

test('Difficulty contains a compressed stack and stages a chain of two merges',()=>{
 const stressed=copyDifficultyBoard({...newDifficultyBoard(),sleeping:false,serial:12,
  pieces:Array.from({length:12},(_,i)=>({id:i+1,tier:i%2?illFace:extremeFace,x:210+i*.02,y:difficultyHeight-3,vy:20}))});
 for(let i=0;i<160&&!stressed.overflow;i++){
  stepDifficultyBoard(stressed,1);
  for(const piece of stressed.pieces){
   const {x,y,side,tier}=piece,{radius}=difficultyFaces[tier];
   if(side===0)assert.ok(y+radius<=difficultyHeight+1e-8);
   if(y>=difficultyLine){
    if(side===0)assert.ok(x>=radius&&x<=difficultyWidth-radius);
    else assert.ok(side<0?x<=-radius:x>=difficultyWidth+radius);
   }
  }
 }
 const chain=copyDifficultyBoard({...newDifficultyBoard(),sleeping:false,serial:3,
  pieces:[{id:1,tier:0,x:165,y:503},{id:2,tier:0,x:185,y:503},{id:3,tier:1,x:210,y:498}]});
 const merges=[];
 stepDifficultyBoard(chain,160,event=>merges.push(event));
 assert.deepEqual(merges.map(({tier,combo})=>[tier,combo]),[[1,1],[2,2]]);
 assert.ok(merges[1].tick-merges[0].tick>=16);
 assert.deepEqual(chain.pieces.map(p=>p.tier),[2]);
 assert.equal(chain.score,difficultyFaces[1].points+difficultyFaces[2].points);
});

test('Portal training keeps accelerating through gravity flips and banks legacy replays',async()=>{
 const f=fixture();
 const row=(await pool('Easy'))[0];
 const seed=42;
 for(const version of [2,3,portalDrillVersion]){
  const player=await f.open();
  f.store(player.id,w=>{w.playerXp=playerXpAt(4)});
  f.addCards(player.id,[row]);
  const args={id:row[0],kind:'endurance',version:portalDrillVersion};
  const {result:session}=await f.command(player,'drill.begin',args).then(res=>res.json());
  assert.equal(session.version,portalDrillVersion);
  f.store(player.id,w=>Object.assign(w.drills[session.token],{seed,version}));
  const outdated=await f.command(player,'drill.begin',{...args,version:undefined});
  assert.equal(outdated.status,400);
  assert.match((await outdated.json()).error,/Refresh the page/);
  const run=makeDrill('endurance',seededRandom(seed),version),trace=[];
  let lastGate,sawReverse=false,ticks=0;
  for(;ticks<4_000&&run.score<8&&!run.failed;ticks++){
   const expectedElapsed=run.inverted&&version===2?0:run.time;
   assert.equal(activeDrillPace(run).speed,drillPace('endurance',expectedElapsed).speed);
   sawReverse||=run.inverted;
   const gate=activeDrillGate(run);
   if(gate!==lastGate){
    const lane=gate.lanes[0],input=run.inverted?2-lane:lane;
    drillInput(run,'lane',input);trace.push([ticks,'lane',input]);lastGate=gate;
   }
   stepDrill(run,drillStep);
  }
  assert(sawReverse&&!run.failed&&run.score===8);
  const checkpoint=Math.floor(ticks/2);
  f.store(player.id,w=>{w.drills[session.token].start-=ticks*drillStep*1000+1000});
  assert.equal((await f.command(player,'drill.checkpoint',{token:session.token,proof:{
   from:0,ticks:checkpoint,trace:trace.filter(([tick])=>tick<checkpoint)
  }})).status,200);
  const saved=await f.command(player,'drill.finish',{token:session.token,proof:{
   from:checkpoint,ticks,trace:trace.filter(([tick])=>tick>=checkpoint)
  }});
  assert.equal(saved.status,200);
  assert.equal((await saved.json()).wallet.drillBest[row[0]].endurance,run.score);
 }
 const legacy=makeDrill('endurance',seededRandom(seed),1);
 legacy.time=22;legacy.inverted=true;
 assert.equal(activeDrillPace(legacy).speed,drillPace('endurance',22).speed);
 assert.equal(replayDrill({kind:'endurance',seed,start:1000},{ticks:0,trace:[]},1000).run.version,1);
});

test('Portal lane changes draw a fading trail behind the upright or inverted cube',()=>{
 const run=makeDrill('endurance',seededRandom(42));
 run.gates=[];
 function paint(reduce=false){
  const g=createGeometry();
  let pose;
  paintDrillWorld(g,run,reduce,{},{
   hasDeck:true,actor:{place(...args){pose=args;}}
  });
  const vertices=Array.from({length:g.translucent.data.length/9},(_,i)=>g.translucent.data.subarray(i*9,i*9+9));
  return {vertices,pose};
 }
 for(const [inverted,direction] of [[false,1],[true,-1]]){
  Object.assign(run,{x:direction*60,v:direction*640,inverted,lift:Number(inverted)});
  const {vertices,pose}=paint(),z=portalCubeHeight+run.lift*gravityRise;
  assert.equal(vertices.length,9);
  assert.ok(vertices.every(([x,,height])=>(run.x-x)*direction>0&&Math.abs(height-z)<18));
  assert.deepEqual(pose.slice(0,5),[run.x,0,z,inverted?Math.PI:0,1]);
  assert.equal(pose[5].straight,true);
  assert.ok(pose[5].width>1&&pose[5].height<1);
  const fast=Math.max(...vertices.map(vertex=>vertex[6]));
  run.v=direction*212;
  assert.ok(Math.max(...paint().vertices.map(vertex=>vertex[6]))<fast);
  assert.equal(paint(true).vertices.length,0);
  run.v=0;
  assert.equal(paint().vertices.length,0);
 }
});

test('Meme Arcade rewards a verified Tidal Wave cut once, including an older clear',async()=>{
 const f=fixture(),player=await f.open();
 const remix=findRemix(86407629),course=makeCourse(remix),runner=newAttempt(course),step=remixStep(remix),trace=[];
 f.store(player.id,w=>{w.playerXp=playerXpAt(4);w.ownedCubes=['02','13','39','22'];w.remixBest={[remix.id]:100};});
 let ticks=0,outcome;
 do{
  const {top,bottom}=tunnelAt(course,runner.x+9),held=runner.y>(top+bottom)/2;
  if(held!==runner.held){runner.held=held;trace.push([ticks,'held',held]);}
  outcome=advanceRunner(runner,course,remix,step);ticks++;
 }while(outcome==='running');
 assert.equal(outcome,'clear');
 assert.equal(remix.finish,94);
 async function start(){
  const {result}=await f.command(player,'remix.begin',{id:remix.id,mode:'normal',version:remixPhysicsVersion}).then(r=>r.json());
  f.store(player.id,w=>{w.remixRun.start-=ticks*step*1000+1000;});
  return {token:result.token,proof:{ticks,trace}};
 }
 const args=await start(),before=await f.wallet(player),requestId=crypto.randomUUID();
 assert(ownsCube(before,'classic'));
 assert(Object.hasOwn(before.achievementRewards,'cube-wardrobe:1'));
 const receipts=await Promise.all([f.command(player,'remix.finish',args,requestId),f.command(player,'remix.finish',args,requestId)]);
 for(const receipt of receipts){
  assert.equal(receipt.status,200);
  const {wallet,result}=await receipt.json();
  assert.deepEqual(result,{percent:100,playerXpEarned:0,cleared:true,demonKeys:2,newBest:false});
  assert.equal(wallet.demonKeys,before.demonKeys+2);
  assert.equal(wallet.coins,before.coins);
  assert.equal(wallet.remixKeyRewards[remix.id],2);
 }
 const replay=await f.command(player,'remix.finish',await start());
 assert.equal(replay.status,200);
 const {wallet,result}=await replay.json();
 assert.equal(result.demonKeys,0);
 assert.equal(wallet.demonKeys,before.demonKeys+2);
 f.store(player.id,w=>{w.remixKeyRewards[remix.id]=5;w.demonKeys=before.demonKeys+5;});
 const oldClaim=await f.command(player,'remix.finish',await start()).then(r=>r.json());
 assert.equal(oldClaim.result.demonKeys,0);
 assert.equal(oldClaim.wallet.demonKeys,before.demonKeys+5);
 assert.equal(oldClaim.wallet.remixKeyRewards[remix.id],5);
});

test('Normal waves keep their angle and mini speed while earlier arcade runs retain their physics',()=>{
 const cataclysm=findRemix(3979721);
 for(const [version,miniSpeed] of [[1,1.19],[2,1.37],[3,2]]){
  const course=makeCourse(cataclysm,{legacy:version===1,version});
  const wave=newAttempt(course,course.miniAt-1);
  wave.held=true;
  assert.equal(advanceRunner(wave,course,cataclysm,STEP),'running');
  assert.equal(wave.mini,true);
  assert.equal(wave.vy,-course.speed*miniSpeed);
  wave.held=false;
  assert.equal(advanceRunner(wave,course,cataclysm,STEP),'running');
  assert.equal(wave.vy,course.speed*miniSpeed);
 }
 const limbo=findRemix(86084399),course=makeCourse(limbo),wave=newAttempt(course);
 advanceRunner(wave,course,limbo,STEP);
 assert.equal(wave.angle,0);
 wave.held=true;advanceRunner(wave,course,limbo,STEP);
 assert.equal(wave.angle,-Math.PI/4);
 wave.held=false;advanceRunner(wave,course,limbo,STEP);
 assert.equal(wave.angle,Math.PI/4);
 assert.equal(course.mode,'wave');
 assert.equal(makeCourse(limbo,{version:2}).mode,'ship');
 assert.equal(createEndlessCourse(limbo,42,21).mode,'ship');
 assert.equal(createEndlessCourse(limbo,42).mode,'wave');
});

test('Endless Mini Games verify survival and award incremental keys and XP under one six-hour limit',async t=>{
 const now=Date.now(),reset=now+6*60*60*1000;
 t.mock.timers.enable({apis:['Date'],now});
 const f=fixture(),player=await f.open(),remix=findRemix(86407629);
 f.store(player.id,w=>{
  w.playerXp=playerXpAt(4);
  w.remixEndlessKeyWindow={keys:9,resetsAt:reset};
 });
 const open=async id=>{
  const response=await f.command(player,'remix.begin',{id,mode:'endless',version:remixPhysicsVersion});
  assert.equal(response.status,200);
  return (await response.json()).result;
 };
 const run=await open(remix.id),course=createEndlessCourse(remix,run.seed),runner=newAttempt(course),trace=[];
 assert.equal(run.interval,10);
 assert.equal(run.keysRemaining,1);
 assert.equal(run.resetsAt,reset);
 const step=remixStep(remix),before=await f.wallet(player),intervalTicks=Math.round(run.interval/step);
 for(let tick=0;tick<2*intervalTicks;tick++){
  const {top,bottom}=tunnelAt(course,runner.x+12),offset=runner.y-(top+bottom)/2;
  if(Math.abs(offset)>5&&(offset>0)!==runner.held){runner.held=offset>0;trace.push([tick,'held',runner.held]);}
  assert.equal(advanceRunner(runner,course,remix,step),'running');
 }
 const first={token:run.token,proof:{ticks:intervalTicks,trace:trace.filter(event=>event[0]<intervalTicks)}};
 assert.equal((await f.command(player,'remix.checkpoint',first)).status,400);
 t.mock.timers.setTime(now+run.interval*1000);
 const requestId=crypto.randomUUID();
 const responses=await Promise.all([f.command(player,'remix.checkpoint',first,requestId),f.command(player,'remix.checkpoint',first,requestId)]);
 for(const response of responses){
  assert.equal(response.status,200);
  const {result,wallet}=await response.json();
  assert.equal(result.verifiedTicks,intervalTicks);
  assert.equal(result.survivedSeconds,10);
  assert.equal(result.demonKeys,1);
  assert.equal(result.terminal,false);
  assert.equal(result.keysRemaining,0);
  assert.equal(result.resetsAt,reset);
  assert.equal(result.playerXpEarned,6);
  assert.equal(wallet.demonKeys,before.demonKeys+1);
 }
 const repeated=await f.command(player,'remix.checkpoint',first).then(response=>response.json());
 assert.equal(repeated.result.demonKeys,0);
 assert.equal(repeated.result.playerXpEarned,0);
 t.mock.timers.setTime(now+run.interval*2000);
 const second={token:run.token,proof:{from:intervalTicks,ticks:intervalTicks*2,trace:trace.filter(event=>event[0]>=intervalTicks)}};
 assert.equal((await f.command(player,'remix.finish',{...second,proof:{...second.proof,from:intervalTicks+1}})).status,400);
 const finished=await f.command(player,'remix.finish',second);
 assert.equal(finished.status,200);
 const {result:receipt,wallet}=await finished.json();
 assert.equal(receipt.terminal,true);
 assert.equal(receipt.newBest,true);
 assert.equal(receipt.demonKeys,0);
 assert.equal(receipt.playerXpEarned,7);
 assert.equal(wallet.remixEndlessBest[remix.id],20);
 assert.equal(wallet.remixBest?.[remix.id],undefined);
 assert.equal((await f.command(player,'remix.finish',second)).status,400);
 const board='/api/game?view=arcade-rankings&course='+remix.id;
 const standings=await f.call(board+'&mode=endless',player).then(res=>res.json());
 assert.deepEqual(standings['arcade-rankings'].rows.map(row=>row.score),[20]);
 assert.equal((await f.call(board+'&mode=normal',player)).status,400);
 const another=await open(86084399);
 assert.equal(another.keysRemaining,0);
 assert.equal((await f.command(player,'remix.finale',{token:another.token})).status,400);
 t.mock.timers.setTime(reset);
 const fresh=await open(34085027);
 assert.equal(fresh.interval,10);
 assert.equal(fresh.keysRemaining,10);
 assert.equal(fresh.resetsAt,null);
});

test('Endless rooms carry each course form and platform style across generated sections',()=>{
 for(const id of [4284013,3979721,86084399]){
  const remix=findRemix(id),session={seed:27,start:0,version:remixPhysicsVersion};
  const layout=createEndlessCourse(remix,session.seed),wave=newAttempt(layout),trace=[];
  assert.equal(layout.mode,'wave');
  let mini=false,inverted=false;
  const step=remixStep(remix),ticks=Math.round(40/step);
  for(let tick=0;tick<ticks;tick++){
   if(wave.time>=.685){
    const {top,bottom}=tunnelAt(layout,wave.x+8),upright=wave.gravity>0;
    const up=wave.held===upright;
    const held=(wave.y>(top+bottom)/2+(up?-6:6))===upright;
    if(held!==wave.held){wave.held=held;trace.push([tick,'held',held]);}
   }
   assert.equal(advanceRunner(wave,layout,remix,step),'running');
   mini||=wave.mini;inverted||=wave.gravity<0;
  }
  assert.ok(mini,remix.level);
  if(remix.mark==='RINGS')assert.ok(inverted);
  assert.equal(replayEndlessRemix(remix,session,{from:0,ticks,trace},40000).ticks,ticks);
  assert.equal(session.checkedState.x,wave.x);
 }
 const funk=createEndlessCourse(findRemix(44062068),27),retray=createEndlessCourse(findRemix(6508283),27);
 assert.ok(funk.detachedLedges);
 assert.ok(funk.beatPlatforms.slice(0,7).every((platform,i)=>!i||platform.base>funk.beatPlatforms[i-1].base));
 assert.ok(retray.speed<funk.speed);
 assert.equal(retray.beatPlatforms,undefined);
});

test('Endless replays skip missed keys, cap a course at five daily keys and continue beyond five minutes',()=>{
 const remix=findRemix(86407629),session={seed:2026,start:0,version:remixPhysicsVersion};
 const course=createEndlessCourse(remix,session.seed),runner=newAttempt(course),wallet={playerXp:0};
 const step=remixStep(remix),milestoneTicks=Math.round(10/step);
 let ticks=0;
 for(let elapsed=10;elapsed<=310;elapsed+=10){
  const from=ticks,trace=[];
  for(;ticks<from+milestoneTicks;ticks++){
   const {top,bottom}=tunnelAt(course,runner.x+12),distance=runner.x-course.speed*10;
   const skipFirst=distance>-150&&distance<55?36:0;
   const offset=runner.y-(top+bottom)/2-skipFirst;
   if(Math.abs(offset)>5&&(offset>0)!==runner.held){runner.held=offset>0;trace.push([ticks,'held',runner.held]);}
   assert.equal(advanceRunner(runner,course,remix,step),'running');
  }
  const result=rewardEndlessRemix(wallet,session,remix,replayEndlessRemix(remix,session,{from,ticks,trace},elapsed*1000),elapsed*1000);
  assert.equal(result.survivedSeconds,elapsed);
  assert.equal(result.terminal,false);
  assert.equal(result.demonKeys,elapsed>10&&elapsed<=110?1:0);
  assert.equal(session.checkedPickups,runner.pickedKeys);
  assert.equal(session.checkedState.x,runner.x);
 }
 assert.equal(wallet.remixEndlessBest[remix.id],310);
 assert.equal(wallet.remixEndlessKeyWindow.keys,10);
 assert.equal(wallet.playerXp,271);
});

test('Army rewards are replayed from a server-issued deployment and paid once',async()=>{
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.playerXp=playerXpAt(8)});
 const rows=(await pool('Extreme Demon')).slice(0,4);
 f.addCards(player.id,rows);
 const setup={map:'harbor',chapter:0,tier:1,ids:rows.map(row=>row[0])};
 const stale=await f.command(player,'army.begin',{...setup,encounterVersion:1});
 assert.match((await stale.json()).error,/Refresh the page/);
 const request=await f.command(player,'army.begin',{...setup,encounterVersion:armyEncounterVersion});
 assert.equal(request.status,200);
 const {result:run}=await request.json();
 assert.equal(run.tacticsVersion,armyTacticsVersion);
 assert.equal((await f.command(player,'army.finish',{id:run.id,frames:0,withdrawn:false})).status,400);
 const battle=beginArmyRun(run);
 while(battle.status==='fighting')stepArmy(battle,armyFrame);
 assert.equal(battle.status,'won');
 f.store(player.id,w=>{w.armyRun.started-=300000;});
 const complete=await f.command(player,'army.finish',{id:run.id,frames:battle.frames,withdrawn:false});
 assert.equal(complete.status,200);
 const {wallet,result}=await complete.json();
 assert(result.coins>0&&result.gems>0);
 const replay=await f.command(player,'army.finish',{id:run.id,frames:battle.frames,withdrawn:false}).then(r=>r.json());
 assert.equal(replay.wallet.coins,wallet.coins);
 assert.equal(replay.wallet.gems,wallet.gems);
});

test('Army trilogies show less inflated coin rewards and add Demon Keys only on the first verified clear',async()=>{
 const f=fixture(),player=await f.open(),series=armySeries.find(item=>item.stages[0].tier===1);
 const {tier}=series.stages[0],rows=[(await pool('Easy'))[0],...(await pool('Extreme Demon')).slice(0,4)];
 f.store(player.id,w=>{w.playerXp=playerXpAt(8)});
 f.addCards(player.id,rows);
 assert.ok(seriesFinaleReward(series).coins<seriesFinaleReward(series,1).coins);
 const args={map:series.map,chapter:0,tier,seriesKey:series.key,ids:rows.map(row=>row[0])};
 const stale=await f.command(player,'army.begin',args);
 assert.equal(stale.status,400);
 assert.match((await stale.json()).error,/Refresh the page/);
 const play=async()=>{
  const response=await f.command(player,'army.begin',{...args,encounterVersion:armyEncounterVersion});
  assert.equal(response.status,200);
  const {result:run}=await response.json();
  assert.equal(run.encounterVersion,armyEncounterVersion);
  const battle=beginArmyRun(run),legacy=beginArmyRun({...run,tacticsVersion:undefined,encounterVersion:undefined});
  assert.equal(battle.teams[1].at(-1).kit.signatureName,series.stages[0].ability.name);
  assert.ok(battle.teams[1].every((unit,i)=>unit.bounty<=legacy.teams[1][i].bounty));
  assert.equal(run.laneVersion,8);
  const lane=makeLane(run);
  while(lane.status==='fighting'){
   if(!laneOrder(lane,0)&&lane.flow<7)laneOrder(lane,10);
   stepLane(lane);
  }
  assert.equal(lane.status,'won');
  f.store(player.id,w=>{w.armyRun.started-=300000;});
  const receipt=await f.command(player,'army.finish',{id:run.id,frames:lane.tick,orders:lane.orders,withdrawn:false});
  assert.equal(receipt.status,200);
  return receipt.json();
 };
 const before=await f.wallet(player),first=await play(),repeat=await play();
 assert.equal(first.result.demonKeys,trilogyStageKeys(tier,0));
 assert.equal(first.result.playerXpEarned,first.wallet.playerXp-before.playerXp);
 assert.ok(first.result.playerXpEarned>0);
 assert.ok(first.wallet.demonKeys>=before.demonKeys+first.result.demonKeys);
 assert.equal(repeat.result.demonKeys,0);
});

test('trilogy difficulty, preview and first-clear key budgets follow the same encounter order',async()=>{
 const {seriesKeyBudget,seriesKeyPlan,seriesStageGems}=await import('../web/army-trilogy.js');
 let prior={power:0,coins:0,gems:0,keys:0,finale:0};
 for(const [i,series] of armySeries.entries()){
  const {power,order}=series.challenge,prize=seriesFinaleReward(series),keys=seriesKeyBudget(series);
  const plan=seriesKeyPlan({},series);
  assert.equal(order,i+1);assert.ok(power>=prior.power);
  assert.ok(prize.coins>=prior.coins&&prize.gems>=prior.gems&&keys>=prior.keys&&prize.demonKeys>=prior.finale);
  assert.equal(plan.stages.reduce((a,b)=>a+b)+plan.finale,keys);
  assert.ok(keys<=15&&seriesStageGems(series,2)>=seriesStageGems(series,0));
  const older={armySeries:{[series.key]:3}};
  const remaining=seriesKeyPlan(older,series);
  assert.ok(remaining.earned+remaining.stages[2]+remaining.finale<=15);
  assert.deepEqual(seriesKeyPlan({armySeries:{[series.key]:7}},series).stages,[0,0,0]);
  prior={power,coins:prize.coins,gems:prize.gems,keys,finale:prize.demonKeys};
 }
 assert.equal(prior.keys,15);
});

test('Army trilogy rivals follow the stage and stay unique regardless of the deployed squad',async()=>{
 const extremes=await pool('Extreme Demon'),easy=await pool('Easy');
 const apocalyptic=armySeries.find(series=>series.key==='apocalyptic');
 const [cataclysm,bloodbath,aftermath]=apocalyptic.stages.map(stage=>stage.row[0]);
 const lineup=armyRivals(extremes,10,2,apocalyptic,()=>true).map(({row})=>row);
 assert.equal(lineup.at(-1)[0],aftermath);
 assert.ok(lineup.some(row=>row[0]===cataclysm)&&lineup.some(row=>row[0]===bloodbath),'Earlier related stages can return');
 assert.ok(lineup.every(row=>row[10]>500),'A legacy-ranked captain is not paired with top-ranked rivals');
 const riot=armySeries.find(series=>series.key==='riot');
 const upcoming=armyRivals(extremes,10,2,riot,()=>true);
 assert.equal(upcoming.at(-1).statReference[10],1);
 assert.ok(upcoming.slice(0,-1).every(({row})=>row[10]>1&&row[10]<=50));
 assert.ok(upcoming.some(({row})=>row[0]===riot.stages[1].row[0]),'Acheron returns in the finale');
 for(const series of armySeries)for(const [chapter,stage] of series.stages.entries()){
  const rows=await pool(stage.row[6]);
  const rivals=armyRivals(rows,stage.tier,chapter,series,()=>true).map(({row})=>row);
  assert.equal(rivals.length,stage.count,stage.name);
  assert.equal(rivals.at(-1)[0],stage.row[0]);
  assert.equal(new Set(rivals.map(row=>row[0])).size,rivals.length);
  assert.equal(new Set(rivals.map(row=>row[1].trim().toLowerCase())).size,rivals.length);
  assert.ok(rivals.every(row=>row[6]===stage.row[6]));
  assert.ok(!rivals.some(row=>series.stages.slice(chapter+1).some(next=>next.row[0]===row[0])));
 }
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.playerXp=playerXpAt(8)});
 f.addCards(player.id,[easy[0],extremes[0]]);
 const args={map:apocalyptic.map,chapter:0,tier:10,seriesKey:apocalyptic.key,encounterVersion:armyEncounterVersion};
 assert.equal((await f.command(player,'army.begin',{...args,ids:[easy[0][0]]})).status,400);
 f.store(player.id,w=>{w.armySeries=Object.fromEntries(armySeries.filter(s=>laneTier(s)<10).map(s=>[s.key,7]))});
 const fresh=await f.command(player,'army.begin',{...args,ids:[easy[0][0]]});
 assert.equal(fresh.status,200);
 const {result:run,wallet}=await fresh.json();
 assert.equal(wallet.activeArmyRunId,run.id);
 assert.deepEqual((await f.call('/api/game?view=army-run',player).then(r=>r.json()))['army-run'],run);
 assert.equal((await f.command(player,'army.begin',{...args,ids:[extremes[0][0]]})).status,400);
 const retreat=await f.command(player,'army.finish',{id:run.id,frames:0,orders:[],withdrawn:true});
 assert.equal(retreat.status,200);
 assert.equal((await retreat.json()).wallet.activeArmyRunId,null);
 const strong=await f.command(player,'army.begin',{...args,ids:[extremes[0][0]]});
 assert.equal(strong.status,200);
 assert.deepEqual(run.rivals,(await strong.json()).result.rivals);
});

test('Army preview and issued units use card-sheet HP, attack, levels and drills on both sides',async()=>{
 const training={xp:xpAt(17),endurance:9,spike:13,saw:7};
 const values=unit=>[unit.maxHp,unit.attack,unit.level];
 for(const difficulty of [...difficulties,'Impossible']){
  const row=(await pool(difficulty))[0],card={row,training},sheet=statsFor(row,training);
  assert.deepEqual(values(armyStats(row,training)),values(sheet),difficulty);
  const preview=configureTrilogy(makeArmyBattle([card],Array(10).fill(card),'harbor',10,()=>.5,{preview:true}),2);
  assert.ok(preview.teams[1].at(-1).captain);
  for(const unit of preview.teams.flat())assert.deepEqual([unit.hp,...values(unit)],[sheet.maxHp,...values(sheet)],difficulty);
 }
 const f=fixture(),player=await f.open(),extremes=await pool('Extreme Demon'),acu=extremes.find(row=>row[1]==='Acu');
 const series=armySeries.find(item=>item.key==='riot'),stage=series.stages[2].row;
 f.addCards(player.id,[acu]);
 f.store(player.id,w=>{w.playerXp=playerXpAt(8);w.armySeries={...Object.fromEntries(armySeries.filter(s=>laneTier(s)<10).map(s=>[s.key,7])),riot:3};w.training={[acu[0]]:training};});
 const request=await f.command(player,'army.begin',{map:series.map,chapter:2,tier:10,seriesKey:series.key,ids:[acu[0]],encounterVersion:armyEncounterVersion});
 assert.equal(request.status,200);
 const {result:run}=await request.json(),battle=beginArmyRun(run),boss=battle.teams[1].at(-1);
 assert.deepEqual(values(battle.teams[0][0]),values(statsFor(acu,training)));
 assert.deepEqual(values(boss),values(statsFor(extremes.find(row=>row[10]===1))));
 assert.equal(boss.id,stage[0]);assert.equal(boss.rank,0);assert.ok(boss.benchmark);
 assert.equal(boss.kit.signatureName,series.stages[2].ability.name);
 for(const [i,rival] of battle.teams[1].slice(0,-1).entries())assert.deepEqual(values(rival),values(statsFor(run.rivals[i].row)));
 while(battle.status==='fighting')stepArmy(battle,armyFrame);
 const replay=replayArmy(run,battle.frames,false,run.started+300000);
 assert.deepEqual(replay.teams.map(team=>team.map(u=>u.hp)),battle.teams.map(team=>team.map(u=>u.hp)));

 // Once the real card enters the pool its own placement automatically supersedes the encounter benchmark.
 const published=[...stage];published[10]=19;
 const updated=armyRivals([...extremes,published],10,2,series,()=>true);
 assert.equal(updated.at(-1).statReference,undefined);
 const ratedBoss=beginArmyRun({...run,rivals:updated}).teams[1].at(-1);
 assert.deepEqual(values(ratedBoss),values(statsFor(published)));
 // Reconstruct the lineup in the original field report. Active version-one saves must still replay it.
 const reportAcu=[...acu];reportAcu[10]=1632; // Placement saved with this version-one fight.
 const oldRun={...run,encounterVersion:1,statsVersion:5,rivals:[...run.rivals.slice(0,8),{row:reportAcu},{row:stage}]};
 const old=beginArmyRun(oldRun);
 assert.deepEqual(old.teams[1].slice(-2).map(unit=>unit.maxHp),[6101,5739]);
 assert.equal(old.teams[1].at(-1).kit.signatureName,boss.kit.signatureName);
 while(old.status==='fighting')stepArmy(old,armyFrame);
 assert.equal(replayArmy(oldRun,old.frames,false,run.started+300000).status,old.status);
});

test('Each Army trilogy stage has a named encounter ability, including Cataclysm’s spatial wave',async()=>{
 const stages=armySeries.flatMap(series=>series.stages);
 const cards=new Map();
 for(const {row,ability} of stages){
  assert.ok(ability?.name&&ability.motif&&ability.description&&ability.counter,row[1]);
  assert.equal(ability.name,cards.get(row[0])??ability.name);
  cards.set(row[0],ability.name);
 }
 assert.equal(new Set(cards.values()).size,cards.size);
 assert.equal(new Set(stages.map(stage=>stage.ability.kind)).size,10);

 const series=armySeries.find(item=>item.key==='apocalyptic'),stage=series.stages[0];
 const players=(await pool('Easy')).slice(0,5).map(row=>({row}));
 const rivals=[...players.slice(0,3),{row:stage.row}];
 const run={map:series.map,chapter:0,tier:stage.tier,seriesKey:series.key,seed:42,
  encounterVersion:armyEncounterVersion,players,rivals};
 const battle=beginArmyRun(run),legacy=beginArmyRun({...run,encounterVersion:undefined});
 const [team,enemies]=battle.teams,captain=enemies.at(-1);
 assert.notEqual(captain.kit.signatureName,legacy.teams[1].at(-1).kit.signatureName);
 const positions=[[-120,0],[-145,65],[-190,-65],[-247,0],[-400,141]];
 team.forEach((unit,i)=>Object.assign(unit,{x:positions[i][0],y:positions[i][1],speed:0,next:999,hp:10000,maxHp:10000}));
 enemies.slice(0,-1).forEach((unit,i)=>Object.assign(unit,{x:420,y:-140+i*100,speed:0,next:999}));
 Object.assign(captain,{x:-25,y:0,speed:0,ready:0,next:0});
 const events=[];
 for(let i=0;i<100;i++)events.push(...stepArmy(battle,armyFrame));
 assert.ok(events.some(event=>event.kind==='cast'&&event.cast.event.name===stage.ability.name));
 assert.deepEqual(events.filter(event=>event.kind==='hit'&&event.unit===captain).map(event=>event.target.index).sort(),[0,1,2,3]);
 assert.equal(team[4].hp,10000);
});

test('Army orbit supports a complete turn and morale changes stay out of legacy replays',async()=>{
 for(const pitch of [.31,.94,1.37])for(const yaw of [-Math.PI,-1,0,1,Math.PI]){
  const basis=Object.values(armyOrbit(pitch,yaw,1.25));
  for(const axis of basis)assert.ok(Math.abs(Math.hypot(...axis)-1.25)<1e-10);
  for(let i=0;i<3;i++)assert.ok(Math.abs(basis[i].reduce((sum,n,j)=>sum+n*basis[(i+1)%3][j],0))<1e-10);
 }
 const [a,b]=(await pool('Easy')).slice(0,2).map(row=>({row}));
 const simulate=tacticsVersion=>{
  const battle=makeArmyBattle([a],[b],'harbor',1,()=>0,{tacticsVersion});
  const [[player],[rival]]=battle.teams;
  Object.assign(player,{x:-25,y:0,hp:Math.floor(player.maxHp*.20),next:80});
  Object.assign(rival,{x:25,y:0,attack:4,next:0});
  const events=[];
  for(let i=0;i<100;i++)events.push(...stepArmy(battle,armyFrame));
  return events.filter(event=>['Nope!','Tactical panic!','Checking the exits!'].includes(event.name)).map(event=>event.name);
 };
 assert.deepEqual(simulate(1),[]);
 const scare=simulate(armyTacticsVersion);
 assert.equal(scare.length,1);
 assert.deepEqual(scare,simulate(armyTacticsVersion));
});

test('the renamed campaign stages use four opponents from their own difficulty',async()=>{
 const chapters=[
  ['RETRY','Dream Signal','RAGE IN'],
  ['Fire in the Hole','Through Time','Internal arena'],
  ['Area confirmed','Alive town','Head Control'],
  ['Rock on the Ground','Spray Load','Cyan surge'],
  ['Insane Classics','Lunar Abyss','The Below'],
  ['REVIVE MOON','Laser Room','encode'],
  ['C','Human showdown','Heaven'],
  ['eight circles','Temple Run','After the Circles'],
  ['Magma Bound','That was not the wind.','Duelo servidor'],
  ['Niwha','Pan the sonic','Bleedlust','Hot sweat','Glungus','Harder machine','True Effect','8 Keys','2.1 Is harder','My emotions']
 ];
 assert.deepEqual(campaignStages.map(stage=>stage.name),chapters.flat());
 for(let i=0;i<chapters.length;i++){
  const stage=stageFor(i+1),ids=new Set((await pool(difficulties[i+1])).map(row=>row[0]));
  assert.equal(new Set(stage.team).size,4);
  for(const id of stage.team)assert.ok(ids.has(id),stage.name+' · '+id);
 }
 assert.equal(campaignStages.length,37);
 const opener=stageFor(37);
 const extremes=await pool('Extreme Demon');
 assert.deepEqual(opener.team.map(id=>extremes.find(row=>row[0]===id)[1].toLowerCase()),['acu','niwa','cataclysm','rauchkammer']);
 assert.equal(campaignStageLabel(opener),'Part 1 of 10');
 const finale=stageFor(30);
 assert.deepEqual([finale.number,finale.part,finale.captain,finale.team.at(-1)],[37,10,'GRIEF',149992717]);
 assert.equal(new Set(campaignStages.map(s=>s.team.at(-1))).size,37);
 const fresh={campaign:{}},legacy={campaign:{1:{tempo:true,squad:false}}};
 assert.equal(stageUnlocked(legacy,2),false);
 assert.equal(stageUnlocked(legacy,11),true);
 for(const stage of campaignStages){
  assert.equal(stage.number,Object.keys(fresh.campaign).length+1);
  assert.equal(stageUnlocked(fresh,stage.id),true);
  const next=campaignStages[stage.number];
  if(next)assert.equal(stageUnlocked(fresh,next.id),false);
  const cards=await pool(difficulties[stage.tier]);
  assert.ok(stage.team.length===4&&stage.team.every(id=>cards.some(row=>row[0]===id)));
  assert.equal(cards.find(row=>row[0]===stage.team.at(-1))[1].trim().toLowerCase(),stage.captain.toLowerCase());
  fresh.campaign[stage.id]={firstVersion:3,tempo:true,squad:true};
 }
 for(const [,id,name] of classicCampaignMoves)assert.equal(skillsFor({id,name}).signatureName,name);
});

test('Extreme campaign stages use sixty percent card stats and individually capped rewards',async()=>{
 const stages=campaignStages.filter(stage=>stage.tier===10);
 const rows=await pool('Extreme Demon'),byId=new Map(rows.map(row=>[row[0],row]));
 const legacy={campaign:Object.fromEntries(Array.from({length:30},(_,index)=>[index+1,{firstVersion:5,tempo:true,squad:true}]))};
 const wallet={coins:0,campaign:{29:{}}};
 assert.equal(stages.length,10);
 assert.equal(stageUnlocked({campaign:{29:{},31:{}}},31),true);
 let previousHP=0,previousAttack=0,previousPaid=0,previousEasiest=Infinity;
 for(const [i,stage] of stages.entries()){
  assert.equal(stage.part,i+1);
  assert.equal(stageUnlocked(legacy,stage.id),true);
  assert.equal(stageUnlocked(wallet,stage.id),true);
  if(i<5)assert.equal(stageUnlocked(wallet,stages[i+1].id),false);
  const enemies=stage.team.map(id=>byId.get(id));
  const ranks=enemies.map(row=>row[10]);
  assert.ok(ranks.every(rank=>rank<=stage.range[0]&&rank>=stage.range[1]));
  assert.ok(Math.max(...ranks)<previousEasiest);
  previousEasiest=Math.min(...ranks);
  const battle=makeBattle(rows.slice(0,4),enemies,10,()=>0,{},{},{campaign:true});
  configureCampaignBattle(battle,stage.id);
  for(const [index,enemy] of battle.enemies.entries()){
   const stats=statsFor(enemies[index]);
   assert.equal(enemy.hp,Math.round(stats.maxHp*.60),enemy.name);
   assert.equal(enemy.attack,Math.round(stats.attack*.60),enemy.name);
  }
  const hp=battle.enemies.reduce((sum,u)=>sum+u.hp,0),attack=battle.enemies.reduce((sum,u)=>sum+u.attack,0);
  assert.ok(hp>previousHP&&attack>previousAttack);
  previousHP=hp;previousAttack=attack;
  legacy.campaign[stage.id]??={firstVersion:6};
  function victory(){
   const start=wallet.coins,done=structuredClone(battle);
   for(const enemy of done.enemies)enemy.hp=0;
   settleCampaignClear(wallet,done,4);
   assert.equal(wallet.coins-start,done.earned);
   return done;
  }
  const first=victory();
  assert.equal(campaignFirstCoins(stage),first.campaignReceipt.clearPrize);
  assert.equal(campaignMasterCoins(stage,true),first.campaignReceipt.masteryPrize);
  assert.equal(first.earned,stage.maxCoins);
  if(stage.id===20)assert.equal(first.earned,30_000_000_000);
  else if(previousPaid)assert.ok(first.earned>previousPaid&&first.earned<previousPaid*10);
  previousPaid=first.earned;
  const replay=victory();
  assert.equal(replay.campaignReceipt.clearPrize,0);
  assert.equal(replay.campaignReceipt.masteryPrize,0);
  assert.equal(replay.earned,campaignBounty(stage.knockoutBounty*stage.team.length,false,campaignRewardVersion));
  assert.ok(Number.isSafeInteger(wallet.coins));
 }
 assert.equal(Object.keys(legacy.campaign).length,37);
});

test('the campaign API applies the finale coin cap, including knockouts and three-star mastery',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.now()});
 const f=fixture(),player=await f.open(),rows=(await pool('Extreme Demon')).slice(0,4);
 f.addCards(player.id,rows);
 f.store(player.id,w=>{w.campaign={29:{firstVersion:5}}});
 const ids=rows.map(row=>row[0]);
 const begin=(tier,squad=ids)=>f.command(player,'arena.begin',{ids:squad,tier,remixId:null,campaign:true});
 async function win(stage,squad=ids){
  const start=await begin(stage.id,squad);
  assert.equal(start.status,200);
  let {battle}=(await start.json()).wallet;
  assert.deepEqual(battle.enemies.map(unit=>unit.id),stage.team);
  for(const enemy of battle.enemies){
   const row=(await pool('Extreme Demon')).find(card=>card[0]===enemy.id);
   const stats=statsFor(row);
   assert.equal(enemy.hp,Math.round(stats.maxHp*.60));
   assert.equal(enemy.attack,Math.round(stats.attack*.60));
  }
  for(let i=0;i<24&&battle.status==='active';i++){
   const response=await f.command(player,'arena.move',{id:battle.id,seq:battle.seq,move:'strike',actor:battle.turn,target:battle.enemies.findIndex(unit=>unit.hp>0)});
   assert.equal(response.status,200);
   battle=(await response.json()).wallet.battle;
  }
  assert.equal(battle.status,'won');
  return battle;
 }
 assert.equal((await begin(32)).status,400);
 assert.equal((await begin(31)).status,400);
 const opener=await win(stageFor(37));
 assert.equal(opener.earned,3_000_000);
 assert.equal(opener.campaignReceipt.demonKeys,1);
 const first=(await win(stageFor(31),ids.slice(0,1))).campaignReceipt;
 assert.equal(first.survivors,1);
 assert.equal(first.medals,3);
 assert.equal(first.clearPrize,3_840_000);
 assert.equal(first.demonKeys,1);
 f.store(player.id,w=>{w.campaign[20]={firstVersion:5,clearPrize:13_000_000_000}});
 const before=(await f.wallet(player)).coins;
 const finale=await win(stageFor(30));
 assert.equal(finale.campaignReceipt.clearPrize,179_861_333_334);
 assert.equal(finale.campaignReceipt.masteryPrize,20_000_000_000);
 assert.equal(finale.campaignReceipt.demonKeys,100);
 assert.equal(finale.earned,200_000_000_000);
 assert.equal((await f.wallet(player)).coins,before+finale.earned);
 // A random knockout in the finale can leave a card unavailable for the replay.
 const injuries=(await f.wallet(player)).injuries||{};
 t.mock.timers.setTime(Math.max(Date.now(),...Object.values(injuries))+1);
 const replay=(await win(stageFor(30))).campaignReceipt;
 assert.equal(replay.clearPrize,0);
 assert.equal(replay.demonKeys,undefined);
 assert.equal((await f.wallet(player)).campaign[20].clearPrize,13_000_000_000);
});

test('an old Insane clear cannot skip the rest of the chapter',async()=>{
 const f=fixture(),player=await f.open();
 const rows=(await pool('Extreme Demon')).slice(0,4);
 f.addCards(player.id,rows);
 f.store(player.id,w=>{w.campaign={5:{firstVersion:2,tempo:true,squad:true}}});
 const begin=tier=>f.command(player,'arena.begin',{ids:rows.map(row=>row[0]),tier,remixId:null,campaign:true});
 assert.equal((await begin(6)).status,400);
 assert.equal((await begin(25)).status,400);
 assert.equal((await begin(15)).status,200);
 f.store(player.id,w=>{w.battle=null;w.campaign[15]={firstVersion:3};w.campaign[25]={firstVersion:3};});
 assert.equal((await begin(6)).status,200);
 f.store(player.id,w=>{w.battle=null;delete w.campaign[25];w.campaign[6]={firstVersion:2,tempo:true,squad:false};});
 assert.equal((await begin(6)).status,200);
 assert.deepEqual((await f.wallet(player)).campaign[6],{firstVersion:2,tempo:true,squad:false});
});

test('paid Mythic openings retain their version 13 and 14 rates',async()=>{
 const demonTickets=odds=>odds.slice(6,11).reduce((sum,tier)=>sum+tier.weight,0);
 for(const pack of packs)for(const luck of [0,200,500]){
  const previous=oddsFor(pack,luck,{playerLevel:30,version:13});
  const current=oddsFor(pack,luck,{playerLevel:30,version:14});
  assert.ok(demonTickets(current)<demonTickets(previous),pack.name);
  assert.equal(current[11]?.weight,previous[11]?.weight);
 }
 const pack=packs.find(p=>p.name==='Mythic');
 assert.equal(demonTickets(oddsFor(pack,0,{playerLevel:19,version:13})),990_000);
 assert.equal(demonTickets(oddsFor(pack,0,{playerLevel:19,version:14})),840_000);
 assert.equal(demonTickets(oddsFor(pack,0,{playerLevel:19})),710_000);
 const [row]=await pool('Medium Demon');
 const [saved]=orderedPull({packId:pack.id,packOddsVersion:13,playerLevelAtPurchase:19,luckAtPurchase:0,rows:[row]});
 assert.equal(saved.difficultyPercent,69);
 const [recent]=orderedPull({packId:pack.id,packOddsVersion:14,playerLevelAtPurchase:18,luckAtPurchase:0,rows:[row]});
 assert.equal(recent.difficultyPercent,58.5);
 assert.equal(oddsFor(pack,0,{playerLevel:18})[7].percent,33.33);
});

test('level 18 Mythic rolls the displayed odds at all five ticket boundaries',async()=>{
 const pack=packs.find(p=>p.name==='Mythic'),pools=await Promise.all([...difficulties,'Impossible'].map(pool));
 const tickets=[0,289_999,290_000,589_999,590_000,923_299,923_300,999_829,999_830,999_999,0,0];
 const run=rollPacks(pack,3,{playerXp:playerXpAt(18),luck:0,bonus:0},pools,n=>n===1_000_000?tickets.shift():0);
 assert.deepEqual(run.rows.slice(0,10).map(row=>row[6]),difficulties.slice(5,10).flatMap(name=>[name,name]));
 assert.deepEqual(run.drawDifficultyPercents.slice(0,10),[29,30,33.33,7.653,.017].flatMap(pct=>[pct,pct]));
});

test('level 19 Mythic Open Max caps old stock and debits only the 30 packs delivered',async()=>{
 const f=fixture(),player=await f.open(),pack=packs.find(p=>p.name==='Mythic');
 f.store(player.id,w=>{
  w.playerXp=playerXpAt(19);w.coins=100_000_000;w.luck=w.bonus=0;
  w.packStock={version:2,quantity:98,at:Date.now(),progress:0,leases:{}};
 });
 const buy=quantity=>f.command(player,'pack.buy',{packId:pack.id,quantity});
 assert.equal((await buy(31)).status,400);
 const response=await buy('max');
 assert.equal(response.status,200);
 const {wallet,opening}=await response.json();
 assert.equal(opening.quantity,30);
 assert.equal(opening.rows.length,120);
 assert.equal(opening.coinCost,67_500_000);
 assert.equal(wallet.coins,32_500_000);
 assert.equal(wallet.packStock.quantity,0);
 assert.equal((await buy(1)).status,400);
});

test('coin packs span four steps and keep the most likely tier near one in three with Luck',()=>{
 const peaks=['Auto','Normal','Hard','Insane','Easy Demon','Medium Demon','Hard Demon','Insane Demon'];
 for(const [i,pack] of packs.entries()){
  const full=oddsFor(pack,0,{playerLevel:30});
  assert.equal(mostLikelyDifficulty(full).category,peaks[i]);
  assert.deepEqual(full.flatMap((tier,j)=>tier.weight?[j]:[]),[i,i+1,i+2,i+3,i+4]);
  for(const playerLevel of [packLevels[pack.id],30])for(let luck=0;luck<=500;luck++){
   const odds=oddsFor(pack,luck,{playerLevel});
   const total=pack.id==='godly'?9_000_000:1_000_000;
   assert.equal(odds.reduce((sum,tier)=>sum+tier.weight,0),total);
   assert.ok(odds.every((tier,j)=>tier.weight>=0&&(!tier.weight||j>=i&&j<=i+4)));
   assert.ok(mostLikelyDifficulty(odds).weight<=Math.ceil(total/3));
  }
 }
 const mythic=packs.find(pack=>pack.id==='mythic');
 assert.deepEqual(oddsFor(mythic,0,{version:2}).slice(8).map(tier=>tier.percent),[0,40,60]);
 assert.deepEqual(oddsFor(mythic,0,{version:3}).slice(8).map(tier=>tier.percent),[2,88,10]);
 assert.deepEqual(oddsFor(mythic,0,{version:4}).slice(7).map(tier=>tier.percent),[3,19,72,6]);
});

test('Godly deals varied Demon difficulties, preserves the secret and keeps historical pull odds',async()=>{
 const godly=packs.at(-1),wallet={playerXp:playerXpAt(30),bonus:0,luck:0};
 const chance=luck=>oddsFor(godly,luck).slice(8).map(tier=>tier.percent);
 assert.deepEqual(chance(0),[33.16,33.33,3.809,.001]);
 assert.deepEqual(oddsFor(godly,0,{version:14}).slice(8).map(tier=>tier.percent),[21.85,68.39,3.809,.001]);
 assert.deepEqual(oddsFor(godly,0,{version:13}).slice(8).map(tier=>tier.percent),[23,71.99,4.009,.001]);
 assert.deepEqual(chance(200),[100/3,100/3,507718/90000,100/90000]);
 assert.deepEqual(oddsFor(godly,250,{version:8}).slice(8).map(tier=>tier.percent),[14.375,79.1854,5.9336,.001]);
 assert.deepEqual(chance(400),[100/3,100/3,672636/90000,100/90000]);
 assert.deepEqual(oddsFor(godly,500,{version:15}).slice(8).map(tier=>tier.percent),chance(400));
 assert.ok(chance(500)[2]>chance(400)[2]);
 assert.deepEqual(chance(10000),chance(500));
 assert.equal(oddsFor(godly,0,{version:5}).at(-1).percent,.01);
 const pools=await Promise.all([...difficulties,'Impossible'].map(pool));
 const tickets=[628_599,628_600,999_989,999_990];
 const run=rollPacks(godly,1,wallet,pools,n=>n===9_000_000?9*tickets.shift():n===10_000?9999:0);
 assert.equal(run.packOddsVersion,packOddsVersion);
 assert.deepEqual(run.rows.map(row=>row[6]),['Hard Demon','Insane Demon','Extreme Demon','Impossible']);
 assert.deepEqual(run.drawDifficultyPercents,chance(0));
 const extreme=run.rows[2];
 const actual=orderedPull(run,null,pools[10]).find(item=>item.row===extreme);
 for(const [version,expected] of [[3,99.99],[4,34.99]]){
  const oldRun={...run,rows:[extreme],sizes:undefined,packOddsVersion:version,drawDifficultyPercents:undefined,drawPercents:undefined};
  const [old]=orderedPull(oldRun,null,pools[10]);
  assert.equal(old.difficultyPercent,expected);
  assert.ok(Math.abs(old.percent-extremeOdds(extreme[10],extremeTable(pools[10]),expected,999_900))<1e-12);
  assert.ok(actual.percent<old.percent);
 }
});

test('50-draw results rank printed rarity before foil finishes and keep discoveries on the original draw',async()=>{
 const [legendary]=await pool('Insane Demon'),extremes=await pool('Extreme Demon');
 const apex=extremes.find(row=>row[10]===1),divine=extremes.find(row=>row[10]===4);
 const rows=Array(250).fill(legendary);
 rows[248]=divine;rows[249]=apex;
 const run={banner:'pro',packId:'godly',quantity:50,sizes:Array(50).fill(5),rows,
  packOddsVersion,oddsVersion:2,finishVersion:2,holos:[0],antimatters:[1],newIds:[legendary[0],apex[0]],
  drawDifficultyPercents:Array(250).fill(1),drawPercents:Array(250).fill(.5),drawRarityPercents:Array(250).fill(.001)};
 const result=orderedPull(run);
 assert.deepEqual(result.slice(0,4).map(item=>item.drawIndex),[249,248,1,0]);
 assert.deepEqual(result.filter(item=>item.fresh).map(item=>item.drawIndex),[249,0]);
 assert.deepEqual(orderedPull(run,0).slice(0,2).map(item=>item.finish),['antimatter','holo']);
 assert.equal(orderedPull(run,1).some(item=>item.fresh),false);
});

test('coin pack hands mark only the extra card across current, older and banner openings',async()=>{
 const poolRows=await Promise.all(difficulties.map(pool)),common=packs[0];
 const run=rollPacks(common,2,{playerXp:0,luck:0,bonus:90},poolRows,()=>0);
 assert.deepEqual(run.sizes,[5,5]);
 assert.equal(orderedPull(run,0).find(item=>item.bonus).drawIndex,4);
 assert.equal(orderedPull(run,1).find(item=>item.bonus).drawIndex,9);
 assert.equal(handFor({...run,sizes:undefined,rows:run.rows.slice(0,8)},1).length,4);
 for(const legacy of [{packOddsVersion:4},{banner:'standard'}]){
  const old={...run,...legacy,sizes:undefined};
  assert.equal(handFor(old,1).length,5);
  assert.ok(orderedPull(old).every(item=>!item.bonus));
  const extra={...old,rows:[...old.rows,old.rows[0]],sizes:[6,5]};
  assert.equal(orderedPull(extra).find(item=>item.bonus).drawIndex,5);
 }
});

test('named signature moves cast in both engines and draw finite 3D geometry',async()=>{
 const profiles=[
  [135661111,'Leviathan Breach','leviathan'],[89496627,'Inferno Breath','infernoBreath'],
  [73667628,'Obsidian Chomp','obsidianChomp'],[27690100,'Blood Ward','bloodWard'],
  [90477539,'Courtroom Chalk','courtroomChalk']
 ];
 const extreme=new Map((await pool('Extreme Demon')).map(row=>[row[0],row]));
 const rivals=(await pool('Easy')).slice(0,4);
 const rotation={depth:[0,0,1],right:[1,0,0],down:[0,1,0]},random=()=>.5;
 for(const [id,name,visual] of profiles){
  const row=extreme.get(id),battle=makeBattle([row,...rivals.slice(1)],rivals,10,random);
  battle.seq=1;battle.charge=3;battle.allies[0].level=38;
  battle.allies[0].hp=Math.round(battle.allies[0].maxHp*.42);
  for(const foe of battle.enemies)foe.hp=foe.maxHp=Math.max(5_000_000,battle.allies[0].attack*40);
  battle.enemies[0].shield=1_000_000;
  playTurn({battle,coins:0},battle.id,battle.seq,'ultimate',0,0,random);
  assert.ok(battle.events.some(e=>e.kind==='pulse'&&e.arenaScene===id&&e.name===topDemonAttacks.get(id).signature),name);
  if(visual==='bloodWard'){
   assert.ok(battle.events.some(e=>e.name==='Damage nullified'&&e.side==='allies'));
   assert.ok(battle.events.some(e=>e.kind==='retaliate'&&e.side==='allies'&&e.amount===0&&e.evasion==='Damage nullified'));
  }
  if(visual==='obsidianChomp')assert.equal(battle.enemies[0].shield,0);

  const army=makeArmyBattle([{row}],[{row:rivals[0]}],'harbor',10,random);
  const [[unit],[target]]=army.teams;
  Object.assign(unit,{ready:0,next:0,x:-20,y:0});
  Object.assign(target,{next:10,x:20,y:0,hp:10_000,maxHp:10_000});
  const cast=stepArmy(army,armyFrame).find(event=>event.kind==='cast')?.cast;
  assert.equal(cast?.event.visual,visual);
  assert.equal(cast.event.name,name);
  assert.ok(attackTiming(cast.event,false).duration>=1800);
  let faces=0;
  const geometry={surface(points){assert.ok(points.flat().every(Number.isFinite));faces++;}};
  for(const q of [.35,.54,.70,.86])paintArmyCast(geometry,{imageTexture:()=>null},rotation,cast,q);
  assert.ok(faces>=25,name);
 }
 const players=previousBossMoves.map(([,id])=>({row:extreme.get(id)}));
 const run={players,rivals:rivals.map(row=>({row})),map:'harbor',chapter:0,tier:10,seed:485};
 assert.deepEqual(beginArmyRun(run).teams[0].map(u=>u.kit.signatureName),previousBossMoves.map(row=>row[2]));
 assert.deepEqual(beginArmyRun({...run,signatureVersion:armySignatureVersion}).teams[0].map(u=>u.kit.signatureName),profiles.map(row=>row[1]));
});

test('every bundled Main List top 75 card uses its own basic motion and three-phase GD signature',async()=>{
 const ranked=(await pool('Extreme Demon')).filter(row=>row[10]>0&&row[10]<=75).sort((a,b)=>a[10]-b[10]);
 assert.deepEqual([...topDemonAttacks.keys()],ranked.map(row=>row[0]));
 const rivals=(await pool('Easy')).slice(0,4),random=()=>.5;
 for(const key of ['basic','signature','quip'])assert.equal(new Set([...topDemonAttacks.values()].map(scene=>scene[key])).size,75);
 assert.deepEqual([...rankedBasicArt.keys()].slice(0,75),[...topDemonAttacks.keys()]);
 const frames=new Set(),basics=new Set(),artwork=new Set();
 for(const [id,scene] of topDemonAttacks){
  const row=ranked[scene.rank-1],kit=arenaSkillsFor(row);
  assert.equal(kit.signatureScene,id);
  assert.equal(kit.native.rank,row[10]);
  for(const kind of ['basic','signature']){
   const icon=moveArt(kit[kind+'Art'],skillArtwork(kit,kind));
   assert.match(icon,/has-motif-art/);
   assert.doesNotMatch(icon,/skill-cover|ranked-moves-|\/assets\/shots\//);
   assert.ok(fs.existsSync('web'+icon.match(/url\(([^)]+)/)[1]));
   artwork.add(icon);
  }
  assert.ok(kit.detail&&!kit.detail.includes('undefined'),row[1]);
  const personal=arenaSkillsFor(row,personalSignatureChoices[0]);
  assert.equal(personal.signatureScene,undefined);
  assert.match(moveArt(personal.signatureArt,skillArtwork(personal,'signature')),/has-motif-art/);
  const battle=makeBattle([row,...rivals.slice(1)],rivals,10,random);
  battle.charge=3;battle.allies[0].level=38;
  for(const foe of battle.enemies)foe.hp=foe.maxHp=battle.allies[0].attack*40;
  playTurn({battle,coins:0},battle.id,battle.seq,'ultimate',0,0,random);
  const first=battle.events.find(event=>event.kind==='pulse');
  assert.equal(first?.arenaScene,id,row[1]);
  assert.equal(first.name,kit.native.copy?arenaSkillsFor(rivals[0]).signatureName:scene.signature);
  const draws=[];
  const stamp=(tile,...args)=>{
   assert.ok(tile==='prism'||propSprite(tile)||motifSprite(tile)||ultimateSprite(tile)||signatureSprite(tile)||arenaSprite(tile)!==arenaSprite('prism'),tile);
   assert.ok(args.every(Number.isFinite),row[1]);
   draws.push([tile,...args].map(v=>typeof v==='number'?Math.round(v):v).join(','));
  };
  const trace={a:{x:150,y:240},b:{x:250,y:120},angle:Math.atan2(-120,100),size:90,at:.65,scene,large:true,targets:[]};
  for(const t of [.18,.42,.62,.77,.93]){
   const before=draws.length;paintDemonCast(stamp,trace,t);
   assert.ok(draws.length>before,row[1]+' at '+t);
  }
  frames.add(draws.join('|'));
  draws.length=0;
  const basic=rankedBasicArt.get(id);
  for(const t of [.20,.43,.63,.81])paintRankedBasic(stamp,{...trace,basic},t);
  paintBasicContact(stamp,{x:250,y:120,size:90,phase:trace.angle,basic,heavy:false},.25);
  basics.add(draws.join('|'));
 }
 assert.equal(frames.size,75);
 assert.equal(basics.size,75);
 assert.equal(artwork.size,150);
 assert.deepEqual(rankedBasicArt.get(114283297),{path:'comet',projectile:'pinkComet',trail:'pinkDust',pattern:'shatter',impact:'pinkSpiral'});
});

test('card showcases display the arena loadout and different art for each move',async()=>{
 const {showcaseCards}=await import('../server/player-showcases.mjs');
 const {arenaLoadout}=await import('../web/arena-loadout.js');
 const {signatureDetail,technique}=await import('../web/card-skills.js');
 const extremes=await pool('Extreme Demon'),[easy]=await pool('Easy');
 const rows=[149992717,148598469,127323087,114283297].map(id=>extremes.find(row=>row[0]===id));
 rows.push(easy);
 const records=rows.map(row=>({id:row[0],row,copies:1}));
 const cards=showcaseCards(records,{showcaseCards:records.map(card=>card.id)});
 const emblems=card=>[card.basic,card.signature,card.ultimate].filter(Boolean).map(({art,artwork})=>
  moveArt(art,artwork).match(/class="skill-emblem" (?:style|src)="([^"]+)"/)?.[1]);
 for(const [index,card] of cards.entries()){
  const [basic,signature,ultimate]=arenaLoadout(rows[index]);
  assert.equal(card.basic.name,basic.kit.basicName);
  assert.equal(card.basic.detail,technique(basic.kit,basic.kit.basic).text);
  assert.equal(card.signature.name,signature.kit.signatureName);
  assert.equal(card.signature.detail,signatureDetail(signature.kit));
  assert.equal(card.signature.charge,signature.kit.cost);
  assert.equal(card.ultimate?.name,ultimate?.kit.signatureName);
  assert.equal(card.ultimate?.level,ultimate?.level);
  const icons=emblems(card);
  assert.ok(icons.every(Boolean),card.title);
  assert.equal(new Set(icons).size,icons.length,card.title);
 }
 assert.deepEqual([cards[0].basic.name,cards[0].signature.name,cards[0].ultimate.name],
  ['Practice Retry','Mourning Chorus','922-Hour Mirror']);
 assert.equal(new Set(cards.slice(0,4).map(card=>emblems(card)[0])).size,4);
});

test('The Bloop groups its actual area hits and knockouts without defeating a surviving card',async()=>{
 const caster=(await pool('Extreme Demon')).find(row=>row[0]===135661111);
 const rivals=(await pool('Easy')).slice(0,4),random=()=>.5;
 const battle=makeBattle([caster],rivals,10,random);
 battle.charge=3;battle.allies[0].level=38;
 Object.assign(battle.enemies[3],{hp:500_000_000,maxHp:500_000_000});
 playTurn({battle,coins:0},battle.id,0,'ultimate',0,0,random);
 const cast=battle.events.find(event=>event.kind==='pulse');
 const {hits,fallen}=areaContacts(battle.events).get(cast.castKey);
 assert.deepEqual(hits.map(event=>event.index),[1,2,3]);
 assert.deepEqual(fallen.map(event=>event.index),[0,1,2]);
 assert.ok(fallen.every(event=>event.defeat==='swallowed'));
 assert.equal(battle.enemies[3].defeat,undefined);
 assert.equal(battle.enemies.filter(e=>e.hp>0).length,1);
 const champion=arenaCard(caster,{xp:xpAt(38)}),enemies=rivals.map(row=>arenaCard(row));
 Object.assign(enemies[3],{hp:500_000_000,maxHp:500_000_000});
 const duel=newDuel([{cards:[champion]},{cards:enemies}],0);
 duel.sides[0].energy=3;
 applyMove(duel,{kind:'ultimate',target:0});
 assert.equal(duel.lastAction.area,true);
 assert.equal(duel.sides[1].cards.filter(e=>e.hp>0).length,1);
 assert.deepEqual(enemies.map(card=>card.defeat),['swallowed','swallowed','swallowed',undefined]);
 assert.ok(duel.lastAction.changes.filter(card=>card.hp===0).every(card=>card.defeat==='swallowed'));
});

test('lethal attacks use their element and fire changes to ash only at high overkill',async()=>{
 assert.equal(defeatFromHit({arenaScene:135661111},90,100),'flip');
 assert.equal(defeatFromHit({arenaScene:119544028,signature:true},0,100),'void');
 assert.equal(defeatFromHit({arenaScene:86407629},75,100),'soaked');
 assert.equal(defeatFromHit({art:'magma'},44,100),'burned');
 assert.equal(defeatFromHit({art:'magma'},45,100),'ashes');
 const flamewall=(await pool('Extreme Demon')).find(row=>row[0]===126242564);
 const [easy,rival]=await pool('Easy');
 const battle=makeBattle([flamewall],[easy,rival],10,()=>.5);
 battle.allies[0].attack=150;
 Object.assign(battle.enemies[0],{hp:100,maxHp:100});
 playTurn({battle,coins:0},battle.id,0,'strike',0,0,()=>.5);
 assert.equal(battle.enemies[0].defeat,'burned');
 // Infernal Arena is a fire tracker. Flamewall is a shield breaker and
 // must apply its bonus before the burn/ash check on shielded targets.
 const tracker=(await pool('Normal')).find(row=>row[0]===18533341);
 for(const [row,shield,absorbed,defeat] of [[tracker,0,0,'ashes'],[tracker,1,1,'burned'],[flamewall,1,0,'ashes']]){
  const caster={...arenaCard(row),attack:145},target={...arenaCard(easy),hp:100,maxHp:100,shield};
  const duel=newDuel([{cards:[caster]},{cards:[target]}],0);
  applyMove(duel,{kind:'strike',target:0});
  assert.equal(duel.lastAction.absorbed,absorbed,row[1]);
  assert.equal(target.defeat,defeat,row[1]);
 }
});

test('card flips keep the two 3D faces intact and fade cards that disappear',()=>{
 const impact={x:0,y:24,twist:1,force:1};
 const frames=mode=>defeatFrames(impact,mode,'translateZ(0px)','rotateY(180deg)');
 for(const mode of ['flip','burned','soaked'])assert.ok(frames(mode).every(frame=>!Object.hasOwn(frame,'opacity')));
 for(const mode of ['ashes','swallowed','void'])assert.equal(frames(mode).at(-1).opacity,0);
});

test('admin PvP practice offers the draw pools in every finish and runs a local max-level fight',async()=>{
 const rows=await Promise.all([...difficulties,'Impossible'].map(pool));
 const catalogue=practiceCatalogue(rows);
 assert.equal(catalogue.length,new Set(rows.flat().map(row=>row[0])).size);
 const unusual=catalogue.find(card=>card.row[6]==='Impossible');
 assert.deepEqual([unusual.copies,unusual.holoCopies,unusual.antimatterCopies],[3,1,1]);
 let saved;
 const lab=await openPvpPractice(()=>pool('Extreme Demon'),()=>catalogue,null,next=>{saved=structuredClone(next)});
 await lab.perform({action:'squad',ids:[unusual.id],finishes:{[unusual.id]:'antimatter'}});
 const [bloop]=catalogue.filter(c=>c.id===135661111);
 await lab.perform({action:'squad',side:'rival',ids:[bloop.id]});
 const {match,deck}=await lab.perform({action:'practice'});
 const stats=arenaBuild(unusual.row,maxPracticeProgress(unusual.row),false,'antimatter');
 assert.equal(deck[0].level,cardLevelCap(unusual.row[6]));
 assert.deepEqual([deck[0].maxHp,deck[0].attack,deck[0].role],[stats.maxHp,stats.attack,stats.role]);
 assert.deepEqual([match.sides[0].cards[0].maxHp,match.sides[0].cards[0].attack],[stats.maxHp,stats.attack]);
 assert.deepEqual(match.sides.map(side=>side.energy),[4,4]);
 assert.ok(match.friendly);
 const turn={action:'move',match:match.id,revision:match.revision,move:{kind:'signature',target:0}};
 const {match:acted,stats:rank}=await lab.perform(turn);
 assert.ok(acted.lastAction);assert.equal(acted.ratings,undefined);
 assert.deepEqual(rank,{elo:0,wins:0,losses:0,placements:0});
 await assert.rejects(lab.perform(turn),/changed/);
 const reopened=await openPvpPractice(()=>pool('Extreme Demon'),()=>catalogue,saved,()=>{});
 assert.equal(reopened.state().match.revision,acted.revision);
});

test('the first ten ranked Arena cards use distinct sprite cinematics and contact soundtracks',()=>{
 assert.deepEqual([...arenaUltimates.keys()],[...topDemonAttacks.keys()].slice(0,10));
 const effects={...gdArenaCore,...gdArenaElements,...gdBloopCues,...gdArenaPhysical,...kingdomBattleClips},scores=new Set();
 for(const [id,scene] of topDemonAttacks){
  const event={arenaScene:id,signature:true,kind:'pulse',art:scene.art};
  const score=arenaSoundFor(event),basic=arenaSoundFor({...event,signature:false});
  for(const [key,clip] of Object.entries({...score,music:undefined})){
   if(typeof clip==='string')assert.ok(effects[clip],key+' '+clip);
  }
  for(const clip of Object.values(basic))if(clip)assert.ok(effects[clip],clip);
  if(score.music==='grief')assert.equal(rareLevelTrack(id).src,griefRecording);
  else if(score.music)assert.ok(gdArenaStings[score.music]);
  if(score.beats)assert.ok(effects[score.beats.name]);
  scores.add([score.charge,score.release,score.hit,score.accent].join('/'));
  const ultimate=arenaUltimates.get(id);
  if(!ultimate)continue;
  const timing=attackTiming(event,false);
  assert.equal(timing.ultimate,ultimate);
  assert.equal(attackTiming(event,true).duration,170);
  assert.ok(timing.duration>=2100&&timing.duration<=2600);
  assert.ok(score.charge&&score.release&&score.hit&&score.accent);
  const trace={a:{x:250,y:640},b:{x:441,y:212},angle:Math.atan2(-428,191),size:110,at:timing.at,
   ultimate,scene,targets:[{x:551,y:213}]};
  const atlasTiles=new Set();
  let stamps=0;
  const stamp=(tile,...args)=>{
   assert.ok(tile==='prism'||motifSprite(tile)||ultimateSprite(tile)||signatureSprite(tile)||arenaSprite(tile)!==arenaSprite('prism'),tile);
   assert.ok(args.every(Number.isFinite),scene.signature);
   if(ultimateSprite(tile))atlasTiles.add(tile);
   stamps++;
  };
  for(const phase of [.12,.35,timing.at,timing.at+.16,.94]){
   stamps=0;paintUltimateCast(stamp,trace,phase);
   assert.ok(stamps>=8&&stamps<=50,scene.signature+' at '+phase+' used '+stamps+' sprites');
  }
  assert.ok(atlasTiles.size>=5,scene.signature);
 }
 assert.ok(scores.size>=60);
});

test('High demons have fixed moves and unlock Level 20 signatures and optional Level 38 Extreme ultimates',async()=>{
 const extremes=await pool('Extreme Demon'),rivals=(await pool('Easy')).slice(0,4);
 const named=new Set();let without=0;
 for(const card of extremes){
  const [strike,signature,ultimate]=arenaLoadout(card);
  assert.deepEqual([strike.level,signature.level],[1,20]);
  assert.ok(!signature.kit.detail.includes('undefined'),card[1]);
  named.add(signature.kit.signatureName);
  if(ultimate){
   assert.deepEqual([ultimate.level,ultimate.kit.cost],[38,3]);
   assert.notEqual(signature.kit.signatureName,ultimate.kit.signatureName,card[1]);
  }else without++;
 }
 assert.ok(without>0&&named.size>=extremes.length*.96);
 const insane=(await pool('Insane Demon')).map(arenaLoadout);
 assert.ok(insane.some(moves=>moves[2]?.kit.cost===3));
 assert.ok(insane.some(moves=>!moves[2]));
 for(const difficulty of ['Easy Demon','Medium Demon','Hard Demon'])for(const card of await pool(difficulty)){
  const moves=arenaLoadout(card);
  assert.equal(moves.length,2);
  assert.ok(moves[1].kit.cost<=2);
 }
 assert.deepEqual(arenaLoadout(rivals[0]).map(move=>move.level),[1,1]);

 const tidal=extremes.find(card=>card[0]===86407629);
 assert.equal(skillsFor(tidal).signatureName,'Shorebreak');
 const random=()=>.5,battle=makeBattle([tidal,...rivals.slice(1)],rivals,10,random);
 battle.charge=3;battle.techniques={[tidal[0]]:301};
 for(const [i,enemy] of battle.enemies.entries())enemy.hp=enemy.maxHp=10_000_000_000+i;
 const actor=battle.allies[0];
 for(const [level,signatureLocked,ultimateLocked] of [[1,true,true],[19,true,true],[20,false,true],[37,false,true],[38,false,false]]){
  actor.level=level;
  assert.equal(tacticDescription(battle,actor,'pulse').locked,signatureLocked);
  assert.equal(tacticDescription(battle,actor,'ultimate').locked,ultimateLocked);
 }
 actor.level=19;
 assert.throws(()=>playTurn({battle,coins:0},battle.id,0,'pulse',0,0,random),/level 20/);
 actor.level=37;
 assert.throws(()=>playTurn({battle,coins:0},battle.id,0,'ultimate',0,0,random),/level 38/);
 assert.equal(battle.seq,0);
 actor.level=20;
 playTurn({battle,coins:0},battle.id,0,'pulse',0,0,random);
 assert.ok(battle.events.some(event=>event.kind==='pulse'&&event.name==='Riptide Relay'&&event.index===0));
 assert.ok(battle.events.some(event=>event.kind==='follow'&&event.name==='Riptide Relay'&&event.index===1));

 const f=fixture(),player=await f.open(),squad=[tidal,...rivals.slice(1)];
 f.addCards(player.id,squad);
 const game=await f.command(player,'arena.begin',{ids:squad.map(row=>row[0]),tier:1,remixId:null,campaign:true});
 assert.equal(game.status,200);
 const {wallet:{battle:{id,seq}}}=await game.json();
 const equip=await f.command(player,'arena.technique',{id,seq,actor:0,choice:301});
 assert.equal(equip.status,400);
 assert.equal((await f.wallet(player)).battle.techniques,undefined);
});

test('each Extended List and Impossible card has its own playable Arena kit, sprites and contact cues',async()=>{
 const extended=(await pool('Extreme Demon')).filter(row=>row[10]>=76&&row[10]<=150);
 const impossible=await pool('Impossible'),cards=[...extended,...impossible];
 assert.equal(extended.length,75);assert.equal(impossible.length,10);
 const names=[new Set(),new Set(),new Set()];
 const sounds={...gdArenaCore,...gdArenaElements,...gdArenaPhysical,...kingdomBattleClips};
 const rivals=(await pool('Easy')).slice(0,4),random=()=>.5;
 const isSprite=tile=>tile==='prism'||propSprite(tile)||motifSprite(tile)||ultimateSprite(tile)||signatureSprite(tile)||arenaSprite(tile)!==arenaSprite('prism');
 for(const row of cards){
  const id=row[0],moves=arenaLoadout(row);
  assert.deepEqual(moves.map(m=>m.level),[1,20,38]);
  assert.equal(arenaAttackScenes.get(id).list,row[6]==='Impossible'?'Impossible List':'Extended List');
  const basic=rankedBasicArt.get(id);
  assert.ok([basic.projectile,basic.trail,basic.impact].every(isSprite),row[1]);
  for(const [i,move] of moves.entries()){
   const {kit}=move,slot=move.id,name=i?kit.signatureName:kit.basicName;
   names[i].add(name);
   const scene=arenaAttackScene(id,slot);
   assert.ok([scene.windup[1],scene.flight[1],scene.impact[1]].every(isSprite),name);
   const battle=makeBattle([row],rivals,10,random);
   battle.charge=3;battle.allies[0].level=38;
   for(const foe of battle.enemies)foe.hp=foe.maxHp=battle.allies[0].attack*50;
   playTurn({battle,coins:0},battle.id,0,slot,2,0,random);
   const hit=battle.events.find(e=>e.kind===(i?'pulse':'strike'));
   assert.equal(hit?.arenaScene,id,name);
   assert.equal(hit.index,2,name);
   assert.equal(hit.name,name);
   assert.ok(hit.amount>0,name);
   const score=arenaSoundFor(hit);
   assert.ok(sounds[score.release]&&sounds[score.hit],name);
  }
 }
 for(const slot of names)assert.equal(slot.size,cards.length);
});

test('Tidal Wave foam hits the chosen target and all actual casualties in one contact',async()=>{
 const tidal=(await pool('Extreme Demon')).find(row=>row[0]===86407629);
 const rivals=(await pool('Easy')).slice(0,4),random=()=>.5;
 const battle=makeBattle([tidal],rivals,10,random);
 battle.charge=3;battle.allies[0].level=38;
 playTurn({battle,coins:0},battle.id,0,'ultimate',2,0,random);
 const hit=battle.events.find(e=>e.kind==='pulse'),contacts=areaContacts(battle.events).get(hit.castKey);
 assert.equal(hit.index,2);
 assert.deepEqual(contacts.hits.map(e=>e.index),[0,1,3]);
 assert.deepEqual(contacts.fallen.map(e=>e.index),[2,0,1,3]);
 assert.ok(contacts.fallen.every(e=>e.defeat==='soaked'));
 assert.ok(attackTiming(hit,false).ultimate);
 const events=[];
 const stamp=(tile,x,y,...args)=>{assert.ok([x,y,...args].every(Number.isFinite));events.push({tile,x,y});};
 const ctx={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},globalAlpha:1};
 const a={x:212,y:538},b={x:350,y:175},targets=[{x:90,y:175},{x:205,y:175},{x:488,y:175}];
 const trace={a,b,targets,angle:Math.atan2(b.y-a.y,b.x-a.x),size:100,at:.66,large:true,slot:'ultimate'};
 paintTidalAttack(ctx,stamp,trace,.66);
 for(const target of [b,...targets]){
  assert.ok(events.some(p=>p.tile.startsWith('tdFoam')&&Math.abs(p.x-target.x)<1&&p.y>target.y));
 }
 assert.ok(events.some(p=>p.tile==='tdDart'&&p.x===b.x&&p.y===b.y));
 events.length=0;
 paintLightFlyby(ctx,stamp,trace,.66);
 assert.ok(events.some(p=>p.tile==='lightShip'&&p.x===b.x&&p.y===b.y));
 assert.equal(arenaSoundFor({arenaScene:5098465,signature:true}).release,'cutAir');
 assert.equal(arenaSoundFor({arenaScene:5098465,signature:false}).hit,'steelSnap');
 events.length=0;
 paintLimboShuffle(ctx,stamp,trace,.34);
 assert.equal(new Set(events.map(p=>p.tile)).size,8);

 const home=arenaCard(tidal),away=rivals.map(row=>arenaCard(row));
 home.level=38;
 const duel=newDuel([{cards:[home]},{cards:away}],0);
 duel.friendly=true;duel.sides[0].energy=4;
 applyMove(duel,{kind:'ultimate',target:2});
 assert.equal(duel.lastAction.moveSlot,'ultimate');assert.equal(duel.lastAction.to,2);
 assert.equal(duel.lastAction.area,true);
 assert.ok(duel.sides[1].cards.every(card=>!card.hp&&card.defeat==='soaked'));
});

test('the starter tutorial grants one ten-pull gift and requires an actual Campaign victory',async()=>{
 const f=fixture(),player=await f.open('first-tutorial-player');
 const initial=await f.wallet(player);
 const command=async (action,args={})=>{
  const response=await f.command(player,action,args);
  const data=await response.json();
  assert.equal(response.status,200,JSON.stringify(data));
  return data;
 };
 assert.equal((await f.command(player,'tutorial.start',{})).status,409);
 f.store(player.id,w=>{w.disclaimerVersion=disclaimerVersion-1});
 assert.equal((await f.command(player,'tutorial.skip',{})).status,409);
 assert.equal((await f.command(player,'disclaimer.confirm',{version:disclaimerVersion-1})).status,400);
 await command('disclaimer.confirm',{version:disclaimerVersion});
 assert.equal((await f.wallet(player)).disclaimerVersion,disclaimerVersion);
 const started=await command('tutorial.start');
 assert.equal(started.wallet.demonKeys,initial.demonKeys+10);
 assert.equal((await command('tutorial.start')).wallet.demonKeys,started.wallet.demonKeys);
 assert.equal((await f.command(player,'tutorial.next',{step:0})).status,400);
 const pulled=await command('demon.pull',{banner:'standard',quantity:10});
 assert.equal(pulled.opening.quantity,10);
 assert.equal(pulled.opening.starter,true);
 assert.equal(pulled.opening.rows.length,50);
 assert.equal(pulled.opening.rows.filter(row=>row[6]==='Insane').length,1);
 assert.ok(pulled.opening.rows.every(row=>['Auto','Easy','Normal','Insane'].includes(row[6])));
 assert.equal(pulled.wallet.tutorial.phase,'squad');
 assert.equal(pulled.wallet.playerXp,0);
 assert.ok(pulled.wallet.tutorial.pendingXp>=50);
 const lead=pulled.opening.rows.find(row=>row[6]==='Insane')[0];
 const ids=[...new Set([lead,...pulled.opening.rows.map(row=>row[0])])].slice(0,4);
 await command('arena.squad',{ids,finishes:{}});
 f.store(player.id,w=>{w.playerXp=0});
 let {wallet:{battle}}=await command('arena.begin',{ids,tier:1,remixId:null,campaign:true});
 assert.equal(battle.tutorial,true);
 assert.equal(battle.allies[0].level,1);
 assert.equal((await f.command(player,'arena.move',{id:battle.id,seq:0,move:'retreat',target:0})).status,400);
 for(let turn=0;turn<15&&battle.status==='active';turn++){
  const target=battle.enemies.findIndex(card=>card.hp);
  ({wallet:{battle}}=await command('arena.move',{id:battle.id,seq:battle.seq,move:'strike',target}));
 }
 assert.equal(battle.status,'won');
 assert.ok(battle.damageTaken>0,'surviving Campaign rivals fight back');
 await command('arena.leave',{id:battle.id});
 let wallet=await f.wallet(player);
 assert.equal(wallet.playerXp,playerXpAt(1));
 assert.equal(wallet.tutorial.phase,'tour');
 assert.equal(wallet.tutorial.step,0);
 const pendingXp=wallet.tutorial.pendingXp;
 for(let step=0;step<3;step++)wallet=(await command('tutorial.next',{step})).wallet;
 assert.equal(wallet.playerXp,playerXpAt(3));
 assert.equal(wallet.tutorial.pendingXp,Math.max(0,pendingXp+playerXpAt(1)-playerXpAt(3)));
 assert.equal((await f.command(player,'tutorial.next',{step:3})).status,400);
 await command('mine.tap',{count:3});
 await command('tutorial.next',{step:3});
 await command('tutorial.next',{step:4});
 assert.equal((await f.command(player,'tutorial.next',{step:5})).status,400);
 const pack=await command('pack.buy',{packId:'common',quantity:1});
 assert.equal(pack.opening.coinCost,75);
 assert.ok(pack.wallet.tutorial.packed);
 const last=(await command('tutorial.next',{step:5})).wallet;
 wallet=(await command('tutorial.next',{step:6})).wallet;
 assert.equal(wallet.tutorial.phase,'done');
 assert.equal(wallet.playerXp,last.playerXp+last.tutorial.pendingXp);
 assert.equal((await f.command(player,'tutorial.start',{})).status,400);
 const skip=await f.open('skip-tutorial-player');
 assert.equal((await f.command(skip,'tutorial.skip',{})).status,409);
 assert.equal((await f.command(skip,'disclaimer.confirm',{version:disclaimerVersion})).status,200);
 assert.equal((await f.command(skip,'tutorial.skip',{})).status,200);
 const skipped=await f.wallet(skip);
 assert.equal(skipped.tutorial.phase,'skipped');
 assert.equal(skipped.demonKeys,initial.demonKeys+10);
 await f.command(skip,'tutorial.skip');
 assert.equal((await f.wallet(skip)).demonKeys,skipped.demonKeys);
 const mid=await f.open('skip-during-tour');
 f.store(mid.id,w=>{w.disclaimerVersion=disclaimerVersion;w.playerXp=playerXpAt(3);w.tutorial={phase:'tour',version:2,step:4,pendingXp:18}});
 const before=await f.wallet(mid);
 assert.equal((await f.command(mid,'tutorial.skip')).status,200);
 assert.equal((await f.wallet(mid)).playerXp,before.playerXp+18);
});

test('campaign first clears and replays award different bounties once',async()=>{
 const f=fixture(),player=await f.open();
 const rows=(await pool('Extreme Demon')).slice(0,4);
 f.addCards(player.id,rows);
 const args={ids:rows.map(row=>row[0]),tier:1,remixId:null,campaign:true};
 async function clear(){
  const before=await f.wallet(player),coinsBefore=before.coins,xpBefore=nonAchievementXp(before);
  const start=await f.command(player,'arena.begin',args);
  assert.equal(start.status,200);
  let {battle}=(await start.json()).wallet;
  const base=battle.enemies.reduce((sum,unit)=>sum+unit.bounty,0);
  for(let i=0;battle.status==='active'&&i<12;i++){
   const move=await f.command(player,'arena.move',{id:battle.id,seq:battle.seq,move:'strike',
    target:battle.enemies.findIndex(u=>u.hp>0),actor:battle.turn});
   assert.equal(move.status,200);
   const {wallet:updated}=await move.json();
   battle=updated.battle;
   assert.equal(nonAchievementXp(updated)-xpBefore,arenaPlayerXp(battle));
  }
  assert.equal(battle.status,'won');
  assert.equal((await f.wallet(player)).coins-coinsBefore,battle.earned);
  return {base,battle};
 }
 const first=await clear(),second=await clear();
 assert.equal(first.battle.earned,Math.floor(first.base*65/6)+650+325);
 assert.equal(first.battle.campaignReceipt.clearPrize,650);
 assert.equal(first.battle.campaignRewardVersion,campaignRewardVersion);
 assert.equal(first.battle.campaignReceipt.demonKeys,2);
 assert.equal(arenaPlayerXp(first.battle),85);
 assert.equal(arenaPlayerXp({...first.battle,campaignRewardVersion:6}),120);
 assert.equal(arenaPlayerXp({...first.battle,status:'active',kills:3}),10);
 assert.equal(second.battle.earned,Math.floor(second.base*13/18));
 assert.equal(second.battle.campaignReceipt.clearPrize,0);
 assert.equal(second.battle.campaignReceipt.demonKeys,undefined);
 assert.equal(arenaPlayerXp(second.battle),35);
 args.tier=21;
 assert.equal((await f.command(player,'arena.begin',args)).status,400);
 args.tier=11;
 const medium=await clear();
 assert.equal(medium.battle.campaign,11);
 assert.equal(medium.battle.tier,1);
 args.tier=21;
 const hard=await clear();
 assert.equal(hard.battle.campaign,21);
 assert.equal(hard.battle.enemies.at(-1).name,stageFor(21).captain);
});

test('campaign replay victory reports the total after the final one-coin adjustment',()=>{
 const enemies=[20_000,20_000,20_001,20_001].map(bounty=>({hp:0,bounty}));
 const paid=enemies.reduce((sum,enemy)=>sum+campaignBounty(enemy.bounty,false),0);
 const wallet={coins:150+paid,campaign:{7:{firstVersion:5,tempo:true,squad:true}}};
 const battle={campaign:7,campaignRewardVersion:5,seq:4,kills:4,status:'won',earned:paid,enemies};
 settleCampaignClear(wallet,battle,4);
 assert.equal(battle.campaignReceipt.coins,1);
 assert.equal(battle.earned,57_779);
 assert.equal(wallet.coins-150,battle.earned);
 assert.match(campaignOutcome(battle),/title="\+57,779 coins earned"/);
 assert.match(campaignOutcome(battle),/\+57\.8K coins earned<\/strong>/);
});

test('the final campaign stage pays its scaled prize once and preserves active legacy battles',()=>{
 const keys=[2,2,2,3,4,5,5,5,6,10];
 assert.equal(campaignStages.length,37);
 for(const stage of campaignStages)assert.equal(campaignKeyReward(stage),stage.part?[1,1,3,5,8,12,18,25,40,100][stage.part-1]:keys[stage.tier-1]);
 assert.match(stageFor(30).captain,/grief/i);
 const w={coins:80};
 const battle={campaign:10,campaignRewardVersion:2,seq:15,earned:80,enemies:[{hp:0,bounty:100}]};
 settleCampaignClear(w,battle,2);
 assert.equal(battle.campaignReceipt.clearPrize,12_000_000_000);
 assert.equal(w.coins,12_000_001_200);
 const replay={...battle,seq:14,earned:80};
 settleCampaignClear(w,replay,3);
 assert.equal(replay.campaignReceipt.clearPrize,0);
 assert.equal(replay.campaignReceipt.masteryPrize,960_000);
 assert.equal(replay.earned,960_080);
 const legacy={campaign:10,seq:15,earned:200,enemies:[{hp:0,bounty:100}]},oldWallet={coins:200};
 settleCampaignClear(oldWallet,legacy,2);
 assert.equal(oldWallet.coins,30_000_003_000);
 const previous={campaign:1,campaignRewardVersion:3,seq:9,earned:104,enemies:[{hp:0,bounty:100}]};
 const previousWallet={coins:104};
 settleCampaignClear(previousWallet,previous,3);
 assert.deepEqual([previous.campaignReceipt.clearPrize,previous.campaignReceipt.masteryPrize,previous.earned],[936,468,2964]);
 assert.equal(stageUnlocked(previousWallet,2),false);
 const updated={campaign:30,campaignRewardVersion:4,seq:12,earned:13,enemies:[{hp:0,bounty:15}]};
 settleCampaignClear({coins:13},updated,3);
 assert.deepEqual([updated.campaignReceipt.clearPrize,updated.campaignReceipt.masteryPrize,updated.earned],[13_000_000_000,15_600_000,13_015_600_195]);
});

test('previously credited Extreme bounties count toward the new cap without removing saved coins',()=>{
 const oldPrize=500_000_000_000_000,stage=stageFor(30);
 const base={campaign:stage.id,campaignRewardVersion:7,seq:12,enemies:[...stage.team].map(()=>({hp:0,bounty:3_600_000_000_000}))};
 for(const alreadyPaid of [150_000_000_000,2_000_000_000_000]){
  const battle={...base,earned:alreadyPaid},wallet={coins:alreadyPaid};
  const expected=Math.max(0,stage.maxCoins-alreadyPaid);
  assert.equal(campaignKnockoutCoins(battle,battle.enemies[0]),expected?2_311_111:0);
  settleCampaignClear(wallet,battle,4);
  assert.equal(battle.campaignReceipt.coins,expected);
  assert.equal(wallet.coins,alreadyPaid+expected);
 }
 const preview=campaignView({campaign:{30:{clearPrize:oldPrize,masteryPrize:100_000_000_000_000,firstVersion:7,tempo:true,squad:true}}},
 30,{action:'',face:()=>'',colors:[]});
 assert.match(preview,/title="200,000,000,000 coins including bounties and mastery"/);
 assert.match(preview,/Win the battle/);
 assert.doesNotMatch(preview,/campaign-rules|Captain starts with|Rivals use 60%/);
 assert.doesNotMatch(preview,/500T|100T|500,000,000,000,000/);
});

test('water, fire, lightning, shards and piercing impacts use visibly distinct GD sprites',()=>{
 const sets=[];
 for(const art of ['wave','magma','storm','crystal','bullet','abyss','gear','lunar']){
  const sprites=[];
  const hit={x:135,y:105,size:105,phase:.67,art,heavy:true};
  paintCombatContact((tile,...args)=>{
   assert.ok(args.every(Number.isFinite));
   assert.ok(propSprite(tile)||motifSprite(tile)||ultimateSprite(tile)||signatureSprite(tile)||arenaSprite(tile)!==arenaSprite('prism'));
   assert.doesNotMatch(tile,/^burst/);
   sprites.push(tile);
  },hit,.28);
  assert.equal(sprites.length,2);
  const debris=[];
  paintArenaBurst((tile,ink,...args)=>{
   assert.ok(args.every(Number.isFinite));
   debris.push(tile);
  },{...hit,angle:hit.phase,profile:arenaParticleProfile(art,null,2)},.28);
  assert.ok(debris.length>=10&&new Set(debris).size>=3);
  sets.push([...sprites,...debris].join('/'));
 }
 assert.equal(new Set(sets).size,sets.length);
});

function addTowerTwoBuildings(kingdom,now){
 kingdom.forges=[{id:'forge',kind:'forge',x:2,z:-6,rotation:0,collectedAt:now}];
 kingdom.gemMines=[{id:'mine',kind:'gem-mine',x:0,z:8,rotation:0,collectedAt:now}];
 kingdom.campfires=[{id:'fire',kind:'campfire',x:4,z:1,rotation:0,level:1}];
 kingdom.defences=[{id:'turret',kind:'spike-shooter',x:-9,z:1,rotation:0,level:1}];
 kingdom.houses[0].computer={level:1,cell:0,rotation:0,stored:0,work:0,since:now,playing:false};
}

test('Construction skips cost five gems per started minute and stop charging on completion',()=>{
 const now=100_000;
 assert.equal(towerSkipCost(null,now),0);
 for(const [left,price] of [[-1,0],[0,0],[1,5],[59_999,5],[60_000,5],[60_001,10],[120_000,10],[120_001,15],[300_000,25],[900_000,75]]){
  assert.equal(towerSkipCost({endsAt:now+left},now),price);
 }
});

test('Level 3 tower requires Level 15 and the new costs, requires every Tower 2 building, grants 600 XP once, and retains three lots',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open(),houses=[
  {id:'north',x:-8,z:-7,rotation:0},{id:'west',x:-8,z:7,rotation:1},{id:'east',x:8,z:7,rotation:0}
 ];
 f.store(player.id,w=>{w.playerXp=playerXpAt(14);w.coins=225_000;w.gems=104.5;w.kingdom={towerLevel:2,mana:2499,houses};});
 const command=(action,args,id)=>f.command(player,'kingdom.'+action,args,id);
 assert.match((await (await command('tower',{level:2})).json()).error,/Level 15/);
 f.store(player.id,w=>{w.playerXp=playerXpAt(15);});
 assert.match((await (await command('tower',{level:2})).json()).error,/finished Computer/);
 f.store(player.id,w=>addTowerTwoBuildings(w.kingdom,start));
 assert.match((await (await command('tower',{level:2})).json()).error,/2\.9K Mana/);
 f.store(player.id,w=>{w.kingdom.mana=3000;});
 assert.equal((await command('house',{x:8,z:-7,rotation:0,expectedPrice:60_000})).status,400);
 const upgrade=await command('tower',{level:2}).then(r=>r.json());
 assert.deepEqual(upgrade.result.tower.construction,{level:3,startedAt:start,endsAt:start+2_400_000,price:180_000});
 assert.equal(upgrade.wallet.coins,45_000);
 assert.equal(upgrade.wallet.kingdom.mana,100);
 assert.equal((await command('tower.skip',{maxGems:200})).status,400);
 t.mock.timers.setTime(start+1_200_000);
 const requestId=crypto.randomUUID();
 for(const result of await Promise.all([command('tower.skip',{maxGems:100},requestId),command('tower.skip',{maxGems:100},requestId)])){
  const {wallet,result:receipt}=await result.json();
  assert.equal(receipt.tower.gems,100);
  assert.equal(wallet.gems,4.5);
  assert.equal(wallet.kingdom.towerLevel,3);
  assert.equal(nonAchievementXp(wallet),playerXpAt(15)+600);
  assert.ok(wallet.achievements['tower-3']);
  assert.equal(wallet.kingdom.houses.length,3);
 }
 assert.equal((await command('tower.skip',{maxGems:100})).status,400);
 assert.equal((await command('tower',{level:3})).status,400);
 const fourth=await command('house',{x:8,z:-7,rotation:.5,expectedPrice:60_000});
 assert.equal(fourth.status,400);
 assert.equal(kingdomStats(await f.wallet(player)).tower.limit,3);
 f.store(player.id,w=>{w.coins=2_000_000;w.kingdom.mana=6000;w.gems=351;});
 assert.match((await (await command('tower',{level:3})).json()).error,/Level 2 Mana Forge.*Level 2 Spike Shooter/);
 f.store(player.id,w=>{
  w.kingdom.houses[0].level=w.kingdom.houses[1].level=2;
  w.kingdom.forges[0].level=w.kingdom.defences[0].level=2;
 });
 const last=await (await command('tower',{level:3})).json();
 assert.equal(last.result.tower.construction.price,1_680_000);
 assert.equal(last.result.tower.construction.endsAt,start+5_400_000);
 assert.equal((await command('tower.skip',{maxGems:350})).status,200);
 assert.equal(kingdomStats(await f.wallet(player)).tower.limit,4);
 const newLot=await command('house',{x:8,z:-7,rotation:.5,expectedPrice:60_000});
 assert.equal(newLot.status,200);
 assert.equal((await newLot.json()).result.house.rotation,.5);
 assert.equal((await command('house',{x:10,z:9,rotation:0,expectedPrice:120_000})).status,400);
 assert.equal(kingdomStats({kingdom:{towerLevel:2,houses:houses.concat(houses)}}).houses.length,6);
});

test('Level 3 houses wait for Tower Level 2, charge both resources once and keep diagonal doors usable',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),owner=await f.open('manor-owner'),viewer=await f.open('manor-visitor');
 const house={id:'home',x:-8,z:7,rotation:1,level:2,price:50_000};
 f.store(owner.id,w=>{
  w.playerXp=playerXpAt(8);w.coins=165_000;
  w.kingdom={towerLevel:1,houses:[house],mana:240};
 });
 const command=(action,args,receipt)=>f.command(owner,'kingdom.'+action,args,receipt);
 const target={id:house.id,level:2};
 assert.match((await (await command('house.upgrade',target)).json()).error,/Tower Level 2/);
 f.store(owner.id,w=>{w.kingdom.towerLevel=2;});
 const requestId=crypto.randomUUID();
 for(const response of await Promise.all([command('house.upgrade',target,requestId),command('house.upgrade',target,requestId)])){
  assert.equal(response.status,200);
  const {wallet,result}=await response.json();
  assert.deepEqual(result.house.construction,{level:3,startedAt:start,endsAt:start+300_000});
  assert.equal(wallet.coins,15_000);
  assert.equal(wallet.kingdom.mana,40);
  assert.equal(kingdomStats(wallet).stars,.32);
 }
 const readPlot=async()=>((await (await f.call('/api/players?player='+owner.id+'&view=kingdom',viewer)).json()).kingdom);
 assert.equal((await readPlot()).buildings[0].upgradeLevel,3);
 t.mock.timers.setTime(start+300_000);
 const complete=await (await command('construction.finish')).json();
 assert.deepEqual(complete.result.houses,[house.id]);
 assert.equal(kingdomStats(complete.wallet).stars,.35);
 assert.equal((await command('house.upgrade',{...target,level:3})).status,400);
 assert.equal((await command('building.place',{id:house.id,mode:'move',x:-8,z:7,rotation:.25})).status,400);
 const rotated=await (await command('building.place',{id:house.id,mode:'move',x:-8,z:7,rotation:.5})).json();
 assert.equal(rotated.result.building.rotation,.5);
 assert.equal(rotated.result.building.level,3);
 assert.equal((await readPlot()).buildings[0].level,3);
 const footprint=buildingFootprint(rotated.result.building);
 assert.ok(!insideFootprint({x:footprint.left+.03,z:footprint.front-.03},footprint));
 const nav=kingdomNavigation(kingdomBounds(),[rotated.result.building],[],false);
 assert.ok(nav.homeRoute({x:-2,z:9},nav.targets.housing[0]));
});

test('suggested Kingdom upgrades follow current gates, costs and construction time',()=>{
 const start=Date.now(),houses=Array.from({length:3},(_,i)=>({id:String(i),x:i*4,z:7,rotation:0,level:2}));
 const kingdom={towerLevel:2,houses,mana:2500,forges:[{id:'forge',kind:'forge',x:8,z:-7,rotation:0,level:2}]};
 const options=(at,coins,level)=>kingdomSuggestions(kingdomStats({kingdom},at),coins,level,at);
 const locked=options(start,12_000,14).find(item=>item.id==='tower:3');
 assert.equal(locked.ready,false);
 assert.match(kingdomSuggestionStatus(locked,start),/14 \/ 15 player level/);
 assert.match(kingdomSuggestionStatus(locked,start),/12K \/ 180K coins/);
 assert.match(kingdomSuggestionStatus(locked,start),/Campfire/);
 addTowerTwoBuildings(kingdom,start);
 kingdom.mana=2900;
 assert.equal(recommendedKingdomUpgrade(options(start,180_000,15)).id,'tower:3');
 kingdom.towerConstruction={level:3,startedAt:start,endsAt:start+180_000};
 const tracked=recommendedKingdomUpgrade(options(start+90_000,100_000,15));
 assert.equal(tracked.progress,.5);
 assert.match(kingdomSuggestionStatus(tracked,start+90_000),/1:30 left/);
 assert.equal(options(start+180_000,100_000,15).some(item=>item.id==='tower:3'),false);
});

test('Clearing a tree keeps the terrain and every neighbouring tree instance intact',()=>{
 const previous=globalThis.document;
 const context={fillRect(){},ellipse(){},beginPath(){},moveTo(){},bezierCurveTo(){},fill(){},stroke(){}};
 globalThis.document={createElement:()=>({getContext:()=>context})};
 try{
  const loader={load:()=>new Texture()};
  const {ground,surface,fadeTree}=makeLandscape(loader,kingdomBounds());
  const original=[...ground.children],trees=original.filter(mesh=>mesh.isInstancedMesh).slice(0,3);
  const matrices=trees.map(mesh=>mesh.instanceMatrix.array.slice());
  fadeTree('tree-63',.4);
  const fading=ground.children.filter(mesh=>!original.includes(mesh));
  assert.equal(fading.length,3);
  assert.ok(fading.every(mesh=>mesh.material.opacity===.6));
  assert.equal(surface.parent,ground);
  for(const [k,mesh] of trees.entries()){
   const after=mesh.instanceMatrix.array,before=matrices[k];
   let count=0;
   for(let i=0;i<after.length;i+=16){
    if(after[i+12]===0&&after[i+14]===0){count++;continue;}
    assert.deepEqual(after.subarray(i,i+16),before.subarray(i,i+16));
   }
   assert.equal(count,fading[k].count);
   assert.equal(mesh.material.opacity,1);
  }
  fadeTree('tree-64',.25);
  fadeTree('tree-63',1);
  assert.ok(fading.every(mesh=>!mesh.parent));
  assert.equal(ground.children.length,original.length+3);
  fadeTree('tree-64',1);
  assert.deepEqual(ground.children,original);
  for(const id of ['tree-63','tree-64'])fadeTree(id,0);
  for(const [k,mesh] of trees.entries())assert.deepEqual(mesh.instanceMatrix.array,matrices[k]);

  const soft=makeLandscape(loader,kingdomBounds(),true);
  soft.fadeTree('tree-63',.4);
  assert.equal(soft.ground.children.filter(mesh=>mesh.material.opacity<1).length,2);
  soft.fadeTree('tree-63',1);
  assert.equal(soft.ground.children.filter(mesh=>!mesh.visible).length,2);
 }finally{
  if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
 }
});

test('Tree jobs persist across visits and clear independently by size without changing neighbours',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.playerXp=playerXpAt(8);w.kingdom={mana:900,removedTrees:['tree-64']};});
 const before=kingdomStats(await f.wallet(player)).trees;
 const jobs=[];
 for(const [price,duration] of [[500,200_000],[300,150_000],[100,100_000]]){
  const {id}=before.find(tree=>tree.price===price);
  const request=crypto.randomUUID();
  for(let i=0;i<2;i++){
   const r=await f.command(player,'kingdom.tree.clear',{id,endsAt:0},request).then(reply=>reply.json());
   assert.equal(r.result.endsAt,start+duration);
  }
  jobs.push(id);
 }
 const snapshot=await f.wallet(player);
 assert.equal(snapshot.kingdom.mana,0);
 assert.equal(snapshot.kingdom.treeClearings.length,3);
 for(const [elapsed,count] of [[99_990,0],[100_000,1],[149_990,1],[150_000,2],[200_000,3]]){
  t.mock.timers.setTime(start+elapsed);
  const gone=jobs.slice(3-count);
  const expected=before.filter(tree=>!gone.includes(tree.id));
  assert.deepEqual(kingdomStats(snapshot).trees,expected);
  const current=kingdomStats(await f.wallet(player));
  assert.deepEqual(current.trees,expected);
  assert.equal(current.treeClearings.length,3-count);
 }
 const final=await f.command(player,'kingdom.construction.finish').then(r=>r.json());
 assert.deepEqual(final.wallet.kingdom.removedTrees,['tree-64',...jobs.reverse()]);
 assert.equal(final.wallet.kingdom.treeClearings,undefined);
 assert.equal(final.wallet.kingdom.mana,0);
});

test('Trees clear once and buildings move, store and restore without repurchasing',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{
  w.playerXp=playerXpAt(8);w.coins=100_000;
  w.kingdom={mana:1000,towerLevel:2,forges:[{id:'forge',kind:'forge',rotation:0,level:2,x:8,z:7,collectedAt:start-50_000}]};
 });
 const command=(action,args)=>f.command(player,'kingdom.'+action,args);
 const tree=kingdomStats(await f.wallet(player)).trees.find(item=>item.price===100);
 assert.ok(tree);
 assert.match((await command('house',{x:tree.x,z:tree.z,rotation:0}).then(r=>r.json())).error,/tree/i);
 const removed=await command('tree.clear',{id:tree.id}).then(r=>r.json());
 assert.equal(removed.wallet.kingdom.mana,900);
 assert.equal(removed.result.endsAt,start+100_000);
 assert.ok(kingdomStats(removed.wallet).trees.some(item=>item.id===tree.id));
 assert.match((await command('tree.clear',{id:tree.id}).then(r=>r.json())).error,/already clearing/i);
 assert.equal((await command('tree.clear',{id:tree.id})).status,400);
 const stored=await command('building.store',{id:'forge'}).then(r=>r.json());
 assert.equal(stored.wallet.kingdom.forges.length,0);
 assert.equal(stored.wallet.kingdom.storage[0].storedMana,15);
 t.mock.timers.setTime(start+99_990);
 assert.match((await command('house',{x:tree.x,z:tree.z,rotation:0}).then(r=>r.json())).error,/tree/i);
 t.mock.timers.setTime(start+100_000);
 const done=await command('construction.finish').then(r=>r.json());
 assert.deepEqual(done.wallet.kingdom.removedTrees,[tree.id]);
 assert.equal(done.wallet.kingdom.treeClearings,undefined);
 assert.ok(!kingdomStats(done.wallet).trees.some(item=>item.id===tree.id));
 assert.equal((await command('tree.clear',{id:tree.id})).status,400);
 t.mock.timers.setTime(start+500_000);
 const back=await command('building.place',{id:'forge',mode:'restore',x:-8,z:7,rotation:1}).then(r=>r.json());
 assert.equal(back.wallet.kingdom.storage.length,0);
 assert.equal(back.wallet.coins,100_000);
 assert.equal(forgePlan(back.wallet.kingdom.forges[0]).stored,15);
 const moved=await command('building.place',{id:'forge',mode:'move',x:8,z:7,rotation:3}).then(r=>r.json());
 assert.equal(moved.result.building.rotation,3);
 assert.equal(moved.result.building.level,2);
 assert.equal(moved.wallet.kingdom.mana,900);
});

test('Old Kingdom visiting windows become permanent arrivals',()=>{
 const start=1_795_000_000_000,house=id=>({id,x:0,z:7,rotation:0,builtAt:start});
 const first={kingdom:{houses:[house('first')]}};
 assert.equal(kingdomVisitors(first,start+599_990).discoveredVisitors.length,0);
 const arrival=kingdomVisitors(first,start).visitorRefreshAt;
 assert.ok(arrival>=start+600_000&&arrival<=start+1_800_000);
 const arrived=kingdomVisitors(first,arrival);
 assert.equal(arrived.discoveredVisitors[0].eligible,true);
 assert.equal(arrived.discoveredVisitors[0].visiting,false);
 assert.equal(arrived.discoveredVisitors[0].arrivedAt,arrival);
 assert.equal(arrived.visitorRefreshAt,null);
 assert.deepEqual(kingdomVisitors(first,arrival+120_000),arrived);
 assert.deepEqual(kingdomVisitors(first,arrival+15*86_400_000),arrived);
 assert.ok(Array.from({length:20},(_,i)=>kingdomVisitors({kingdom:{houses:[house('plot-'+i),house('second')]}},start+1_799_990))
  .some(visit=>visit.discoveredVisitors.length===1));
});

test('A visitor stays across saves and a restored house starts a fresh wait before the first arrival',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),owner=await f.open('resident-owner'),viewer=await f.open('resident-viewer');
 f.store(owner.id,w=>{w.coins=7_500;w.playerXp=playerXpAt(8);});
 const command=(action,args)=>f.command(owner,'kingdom.'+action,args);
 const spot={x:-8,z:7,rotation:1};
 const built=await (await command('house',spot)).json(),id=built.result.house.id;
 assert.equal(built.wallet.discoveredVisitors.length,0);
 assert.ok(built.wallet.visitorRefreshAt>=start+600_000&&built.wallet.visitorRefreshAt<=start+1_800_000);
 t.mock.timers.setTime(start+599_990);
 assert.equal((await f.wallet(owner)).discoveredVisitors.length,0);
 assert.equal((await command('building.store',{id})).status,200);
 const later=start+60*60_000;
 t.mock.timers.setTime(later);
 assert.equal((await f.wallet(owner)).visitorRefreshAt,null);
 const restored=await (await command('building.place',{...spot,id,mode:'restore'})).json();
 const arrival=restored.wallet.visitorRefreshAt;
 assert.ok(arrival>=later+600_000&&arrival<=later+1_800_000);
 assert.equal(restored.wallet.discoveredVisitors.length,0);
 const readVisitors=async()=>((await (await f.call('/api/game?view=kingdom-visitors',owner)).json())['kingdom-visitors']);
 t.mock.timers.setTime(arrival-1);
 assert.deepEqual((await readVisitors()).discoveredVisitors,[]);
 t.mock.timers.setTime(arrival);
 const {discoveredVisitors}=await readVisitors();
 assert.equal(discoveredVisitors.length,1);
 assert.equal(discoveredVisitors[0].arrivedAt,arrival);
 assert.equal((await command('building.store',{id})).status,200);
 t.mock.timers.setTime(arrival+2*86_400_000);
 assert.deepEqual((await f.wallet(owner)).discoveredVisitors,discoveredVisitors.map(guest=>({...guest,eligible:false})));
 const {kingdom}=await (await f.call('/api/players?player='+owner.id+'&view=kingdom',viewer)).json();
 assert.equal(kingdom.stars,0);
 assert.deepEqual(kingdom.visitors,[]);
});

test('An arriving cube walks in from the plot edge and waves on the trail',()=>{
 const nav=kingdomNavigation(kingdomBounds(),[],[],false);
 const model={resident:new Group(),body:new Group()},hit=new Group();
 const walker=createKingdomWalker(model,{x:0,z:16},1,.81,new Set(),{x:0,z:4,look:{x:0,z:16}});
 let furthest=16,welcomed=false;
 for(let i=0;i<160;i++){
  const {z:before}=walker.position;
  walker.update(nav,.04,()=>0,false,hit);
  const {z}=walker.position;
  assert.ok(Math.abs(before-z)<=.15);
  furthest=Math.min(z,furthest);
  if(z===4&&model.body.rotation.z>.27){welcomed=true;break;}
 }
 assert.equal(furthest,4);
 assert.equal(welcomed,true);
});

test('Spike Shooter capacity, upgrades and hidden structure health follow server-owned levels',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),owner=await f.open('shooter-owner'),viewer=await f.open('shooter-viewer');
 const spot={x:8,z:7,rotation:.5,expectedPrice:spikePrice};
 const other={...spot,x:-8};
 const command=(action,args,receipt)=>f.command(owner,'kingdom.'+action,args,receipt);
 assert.equal((await command(spikeKind,spot)).status,400);
 f.store(owner.id,w=>{w.playerXp=playerXpAt(8);w.coins=100_000;w.kingdom={mana:2000};});
 const orders=await Promise.all([command(spikeKind,spot),command(spikeKind,other)]);
 assert.deepEqual(orders.map(res=>res.status).sort(),[200,400]);
 const created=await orders.find(res=>res.ok).json(),id=created.result.building.id;
 assert.equal(created.wallet.coins,100_000-spikePrice);
 assert.equal(created.result.building.rotation,.5);
 assert.equal(kingdomStats(created.wallet).stars,.02);
 const args={id,level:1},receipt=crypto.randomUUID();
 for(const response of await Promise.all([command(spikeKind+'.upgrade',args,receipt),command(spikeKind+'.upgrade',args,receipt)])){
  assert.equal(response.status,200);
  const {wallet}=await response.json(),plan=spikePlan(wallet.kingdom.defences[0]);
  assert.deepEqual([plan.level,plan.damage,plan.hp,plan.construction.level],[1,10,200,2]);
  assert.equal(wallet.kingdom.mana,1970);
 }
 assert.equal((await command('building.store',{id})).status,400);
 t.mock.timers.setTime(start+100_000);
 const first=await (await command('construction.finish',{})).json();
 assert.deepEqual(first.result.defences,[id]);
 assert.equal(kingdomStats(first.wallet).stars,.03);
 assert.deepEqual([spikePlan(first.wallet.kingdom.defences[0]).damage,spikePlan(first.wallet.kingdom.defences[0]).hp],[15,250]);
 const blocked=await command(spikeKind+'.upgrade',{id,level:2});
 assert.match((await blocked.json()).error,/Tower Level 2/);
 assert.equal((await command('building.store',{id})).status,200);
 assert.equal((await command(spikeKind,other)).status,400);
 const restored=await (await command('building.place',{...spot,mode:'restore',id})).json();
 assert.equal(restored.result.building.level,2);
 assert.equal(restored.wallet.coins,first.wallet.coins);
 f.store(owner.id,w=>{w.kingdom.towerLevel=2;});
 assert.equal(kingdomStats(await f.wallet(owner)).tower.defenceLimit,2);
 assert.equal((await command(spikeKind,other)).status,200);
 assert.equal((await command(spikeKind,{...spot,x:-8,z:-7})).status,400);
 const third=await command(spikeKind+'.upgrade',{id,level:2});
 assert.equal(third.status,200);
 t.mock.timers.setTime(start+300_000);
 const middle=await (await command('construction.finish',{})).json(),plan=spikePlan(middle.wallet.kingdom.defences[0]);
 assert.deepEqual([plan.damage,plan.hp],[22,320]);
 assert.match((await (await command(spikeKind+'.upgrade',{id,level:3})).json()).error,/Tower Level 3/);
 f.store(owner.id,w=>{w.kingdom.towerLevel=3;});
 assert.equal((await command(spikeKind+'.upgrade',{id,level:3})).status,200);
 t.mock.timers.setTime(start+600_000);
 const final=await (await command('construction.finish',{})).json(),max=spikePlan(final.wallet.kingdom.defences[0]);
 assert.deepEqual([max.level,max.hp,max.damage,max.next.towerLevel],[4,410,28,4]);
 assert.match((await (await command(spikeKind+'.upgrade',{id,level:4})).json()).error,/Tower Level 4/);
 assert.equal(kingdomStats(final.wallet).tower.hp,2200);
 assert.equal(kingdomStats(final.wallet).tower.defenceLimit,3);
 assert.deepEqual([1,2,3].map(level=>housePlan({level}).hp),[150,220,310]);
 const {kingdom}=await (await f.call('/api/players?player='+owner.id+'&view=kingdom',viewer)).json();
 const publicShooter=kingdom.buildings.find(item=>item.id===id);
 assert.deepEqual(publicShooter,{id,x:8,z:7,rotation:.5,kind:spikeKind,level:4});
 assert.equal(kingdom.stars,.07);
 assert.equal(Object.hasOwn(kingdom,'hp'),false);
 f.store(owner.id,w=>{w.kingdom.towerLevel=4;w.coins=120_000;});
 assert.equal((await command(spikeKind+'.upgrade',{id,level:4})).status,200);
 t.mock.timers.setTime(start+1_050_000);
 const upgraded=await (await command('construction.finish',{})).json(),top=spikePlan(upgraded.wallet.kingdom.defences[0]);
 assert.deepEqual([top.level,top.hp,top.damage,top.next],[5,520,spikeDamage[4],null]);
 assert.equal(kingdomStats(upgraded.wallet).stars,.08);
});

test('A Gem Mine unlocks at Tower Level 2, banks offline production, and caps and collects exactly once',async t=>{
 const start=Date.now(),tick=gemMine.interval;
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),owner=await f.open('gem-miner'),viewer=await f.open('mine-viewer');
 const spot={x:8,z:7,rotation:0,expectedPrice:22_500},command=(action,args,receipt)=>f.command(owner,'kingdom.'+action,args,receipt);
 f.store(owner.id,w=>{w.playerXp=playerXpAt(8);w.coins=22_523;w.gems=2.5;});
 assert.match((await (await command('gem-mine',spot)).json()).error,/Tower Level 2/);
 f.store(owner.id,w=>{w.kingdom={towerLevel:2,mana:799};});
 assert.match((await (await command('gem-mine',spot)).json()).error,/800 Mana/);
 f.store(owner.id,w=>{w.kingdom.mana=800;});
 assert.equal((await command('gem-mine',{...spot,expectedPrice:0})).status,400);
 assert.equal((await command('gem-mine',{...spot,x:-2.65,z:0})).status,400);
 const builds=await Promise.all([command('gem-mine',spot),command('gem-mine',{...spot,x:-8})]);
 assert.deepEqual(builds.map(res=>res.status).sort(),[200,400]);
 const created=await builds.find(res=>res.ok).json(),mine=created.result.building,id=mine.id;
 assert.equal(created.wallet.coins,23);
 assert.equal(created.wallet.kingdom.mana,0);
 assert.equal(created.wallet.gems,2.5);
 assert.equal(kingdomStats(created.wallet).houseLots,0);
 assert.equal(kingdomStats(created.wallet).buildings[0].kind,'gem-mine');
 t.mock.timers.setTime(start+tick-1);
 assert.equal(gemMinePlan(mine).stored,0);
 assert.equal((await command('gem-mine.collect',{id})).status,400);
 t.mock.timers.setTime(start+tick+10_000);
 const first=await (await command('gem-mine.collect',{id})).json();
 assert.equal(first.result.earned,1);
 assert.equal(first.wallet.gems,3.5);
 assert.equal(gemMinePlan(first.wallet.kingdom.gemMines[0]).progress,10_000);
 t.mock.timers.setTime(start+2*tick+50_000);
 const stored=await (await command('building.store',{id})).json();
 assert.equal(stored.wallet.kingdom.storage[0].storedGems,1);
 assert.equal(kingdomStats(stored.wallet).houseLots,0);
 assert.equal((await command('gem-mine',spot)).status,400);
 assert.equal((await command('gem-mine.collect',{id})).status,400);
 const restoredAt=start+45*tick;
 t.mock.timers.setTime(restoredAt);
 const restored=await (await command('building.place',{...spot,id,mode:'restore'})).json();
 assert.deepEqual(gemMinePlan(restored.result.building),{stored:1,capacity:20,progress:50_000});
 const moved=await (await command('building.place',{...spot,x:-8,id,mode:'move'})).json();
 assert.equal(moved.result.building.collectedAt,restoredAt);
 const {kingdom}=await (await f.call('/api/players?player='+owner.id+'&view=kingdom',viewer)).json();
 assert.deepEqual(kingdom.buildings,[{id,x:-8,z:7,rotation:0,kind:'gem-mine',level:1}]);
 t.mock.timers.setTime(restoredAt+50*tick);
 assert.equal(gemMinePlan(moved.result.building).stored,20);
 assert.equal((await f.wallet(owner)).gems,3.5);
 const receipt=crypto.randomUUID(),takes=await Promise.all([command('gem-mine.collect',{id},receipt),command('gem-mine.collect',{id},receipt)]);
 for(const response of takes){
  assert.equal(response.status,200);
  const {wallet,result}=await response.json();
  assert.equal(wallet.gems,23.5);
  assert.equal(result.earned,20);
  assert.deepEqual(gemMinePlan(wallet.kingdom.gemMines[0]),{stored:0,capacity:20,progress:0});
 }
 assert.equal((await command('gem-mine.collect',{id})).status,400);
});

test('LIMBO reveals keys at the mini portal, finishes after the outro and pays the verified clear once',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.playerXp=playerXpAt(4);});
 const remix=findRemix(86084399),course=makeCourse(remix),runner=newAttempt(course),trace=[];
 assert.equal(course.mode,'wave');
 assert.equal(course.miniAt/course.speed,limboMiniAt);
 assert.ok(course.hazards.every(h=>h.kind==='roof'||h.kind==='bank'));
 const easier=makeCourse(remix,{version:16});
 function centerTaps(layout){
  const wave=newAttempt(layout);
  let status,tick=0;
  do{
   if(tick%12===0)wave.held=wave.y>134+(wave.held?-20:20);
   status=advanceRunner(wave,layout,remix,STEP);tick++;
  }while(status==='running');
  return status;
 }
 assert.equal(centerTaps(easier),'clear');
 assert.equal(centerTaps(course),'crash');
 const approach=course.tunnel.filter(node=>node.x>course.speed*1.1&&node.x<course.miniAt-70);
 assert.ok(Math.max(...approach.map(node=>node.top))>=Math.min(...approach.map(node=>node.bottom)));
 const width=({top,bottom})=>bottom-top;
 const previous=makeCourse(remix,{version:23}),paced=makeCourse(remix,{version:25});
 for(let time=.7;time<limboMiniAt-.24;time+=.03){
  const now=tunnelAt(course,time*course.speed),before=tunnelAt(paced,time*paced.speed);
  assert.ok(Math.abs(now.top-before.top)<=8&&Math.abs(now.bottom-before.bottom)<=8);
 }
 const {at,duration}=limboShuffle.at(-1),shuffleEnds=at+duration;
 const shuffle=course.tunnel.filter(node=>node.x>=20*course.speed&&node.x<=course.end);
 const mini=course.tunnel.filter(node=>node.x>=course.miniAt&&node.x<=course.end);
 assert.ok(Math.min(...mini.map(width))>=192);
 assert.ok(Math.min(...shuffle.map(width))>=202);
 const roofs=shuffle.map(node=>node.top);
 assert.ok(Math.max(...roofs)-Math.min(...roofs)>=40);
 assert.equal(limboWatchAt,limboMiniAt);
 assert.ok(limboShuffle[0].at-limboWatchAt>=1);
 for(const [i,swap] of limboShuffle.entries())if(i){
  assert.ok(limboShuffle[i-1].at+limboShuffle[i-1].duration<=swap.at);
 }
 assert.equal(previous.duration,31);
 assert.equal(course.duration,limboTrackSeconds);
 assert.equal(course.musicLoop,false);
 assert.ok(shuffleEnds>22&&course.duration-shuffleEnds>.5&&course.duration-shuffleEnds<1);
 const step=remixStep(remix);
 let ticks=0,outcome;
 do{
  if(ticks%10===0){
   const distance=10*step*course.speed,ahead=runner.x+distance;
   const {top,bottom}=tunnelAt(course,ahead);
   const height=distance+Math.min(distance,Math.max(0,ahead-course.miniAt));
   const room=runner.held?runner.y-height-top:bottom-runner.y-height;
   if(room<14){runner.held=!runner.held;trace.push([ticks,'held',runner.held]);}
  }
  outcome=advanceRunner(runner,course,remix,step);ticks++;
 }while(outcome==='running');
 assert.equal(outcome,'clear');
 assert.equal(runner.mini,true);
 const {result:attempt}=await f.command(player,'remix.begin',{id:remix.id,mode:'normal',version:remixPhysicsVersion}).then(r=>r.json());
 assert.equal((await f.command(player,'remix.finale',{token:attempt.token,proof:{ticks:0,trace:[]}})).status,400);
 const {answer,starting,swaps}=limboPattern(attempt.keySeed);
 assert.equal(new Set(starting).size,8);
 assert.equal(swaps.length,16);
 assert.equal((await f.command(player,'remix.finish',{token:attempt.token,proof:{key:answer}})).status,400);
 t.mock.timers.setTime(start+Math.ceil(ticks*step*1000));
 const requestId=crypto.randomUUID(),args={token:attempt.token,proof:{ticks,trace,key:answer}};
 assert.equal((await f.command(player,'remix.finish',{token:attempt.token,proof:{ticks,trace}})).status,400);
 const wins=await Promise.all([f.command(player,'remix.finish',args,requestId),f.command(player,'remix.finish',args,requestId)]);
 for(const win of wins){
  const {wallet,result}=await win.json();
  assert.equal(result.playerXpEarned,100);
  assert.equal(result.newBest,true);
  assert.equal(result.cleared,true);
  assert.equal(result.demonKeys,5);
  assert.equal(wallet.remixKeyRewards[remix.id],5);
  assert.equal(wallet.limboClearMode,'wave');
  assert.equal(nonAchievementXp(wallet),playerXpAt(4)+100);
  assert.ok(wallet.achievements.limbo);
 }
 assert.equal((await f.command(player,'remix.finish',args)).status,400);
});

test('The Nightmare uses solid square walls and ledges in Normal and Endless',()=>{
 const remix=findRemix(13519),course=makeCourse(remix),ball=newAttempt(course);
 assert.equal(course.mode,'ball');
 assert.equal(course.end/course.speed,30);
 assert.ok(makeCourse(remix,{version:21}).end<course.end);
 assert.equal(makeCourse(remix,{version:3}).mode,'cube');
 assert.equal(createEndlessCourse(remix,25,2).mode,'cube');
 assert.ok(!makeCourse(remix,{version:12}).hazards.some(h=>h.kind==='block'));
 const stacks=course.hazards.filter(h=>h.kind==='block');
 assert.ok(stacks.length>=course.gates.length*4);
 assert.ok(stacks.every(h=>(h.maxX-h.minX)%h.tile===0&&(h.maxY-h.minY)%h.tile===0));
 const wall=stacks.find(h=>h.maxY===tunnelAt(course,h.minX).bottom);
 const late=newAttempt(course,wall.minX-25);
 Object.assign(late,{y:wall.minY+8,ground:false});
 let collision;
 do{collision=advanceRunner(late,course,remix,STEP);}while(collision==='running'&&late.x<wall.minX);
 assert.equal(collision,'crash');
 assert.ok(late.x<wall.minX);
 const ground=ball.y;
 advanceRunner(ball,course,remix,STEP);
 assert.equal(ball.y,ground);
 function play(layout,state,seconds=45){
  const flipped=new Set();let result;
  do{
   const next=layout.gates.find(gate=>!flipped.has(gate.index)&&gate.flipAt<=state.x);
   if(next&&state.ground&&state.gravity===(next.ceiling?-1:1)){
    pressRunner(state);state.held=false;flipped.add(next.index);
   }
   result=advanceRunner(state,layout,remix,STEP);
  }while(result==='running'&&state.time<seconds);
  return {result,flips:flipped.size};
 }
 assert.deepEqual(play(course,ball),{result:'clear',flips:course.gates.length});
 for(const seed of [25,42,13519]){
  const endless=createEndlessCourse(remix,seed);
  assert.equal(endless.mode,'ball');
  assert.equal(play(endless,newAttempt(endless)).result,'running');
 }
});

test('Bloodbath narrows the 3× passage by 0.22 blocks and replays a full ship clear',()=>{
 const remix=findRemix(10565740),course=makeCourse(remix),old=makeCourse(remix,{version:4}),gated=makeCourse(remix,{version:5});
 assert.equal(course.mode,'ship');
 assert.equal(old.mode,'cube');
 assert.equal(course.end/course.speed-old.end/old.speed,8);
 assert.equal(course.speed,468);
 assert.equal(course.end/course.speed,gated.end/gated.speed);
 assert.ok(gated.hazards.some(hazard=>hazard.kind==='block'));
 assert.ok(gated.hazards.some(hazard=>hazard.kind==='spike'));
 assert.ok(gated.gates.every(gate=>gate.gap===1.2*30));
 function checkClearance(route,width=1.98*30){
  const begin=route.tunnel[0].x,end=route.tunnel.at(-1).x;
  for(let x=begin;x<end;x+=11){
   const {top,bottom}=tunnelAt(route,x);
   assert.ok(Math.abs(bottom-top-width)<1e-10,`Passage changes width at ${x}`);
  }
  assert.ok(route.hazards.every(({kind})=>kind==='roof'||kind==='bank'));
 }
 checkClearance(course);
 checkClearance(makeCourse(remix,{version:19}),66);
 checkClearance(makeCourse(remix,{version:18}),75);
 assert.ok(Math.max(...course.tunnel.map(node=>node.top))>Math.min(...course.tunnel.map(node=>node.bottom)));
 const between=(course.gates[0].x+course.gates[1].x)/2,{top,bottom}=tunnelAt(course,between);
 for(const y of [top+1,bottom-1]){
  const crash=newAttempt(course,between);crash.y=y;
  assert.equal(advanceRunner(crash,course,remix,STEP),'crash');
 }
 const endless=createEndlessCourse(remix,42),boundary=endless.gates[10].x;
 assert.equal(endless.mode,'ship');
 assert.equal(endless.speed,course.speed);
 assert.equal(createEndlessCourse(remix,42,4).mode,'cube');
 assert.ok(createEndlessCourse(remix,42,5).gates.every(gate=>gate.gap===1.2*30));
 const shared=tunnelAt(endless,boundary+130);
 checkClearance(endless);
 endless.ensure(boundary);
 assert.ok(endless.firstGate>0);
 assert.deepEqual(tunnelAt(endless,boundary+130),shared);
 checkClearance(endless);
 for(const version of [6,remixPhysicsVersion]){
  const layout=makeCourse(remix,{version}),ship=newAttempt(layout),trace=[],step=remixStep(remix,version);
  const reference=version===remixPhysicsVersion,interval=reference?8:20;
  if(reference){
   const release=newAttempt(layout);
   advanceRunner(release,layout,remix,step);
   assert.ok(Math.abs(release.vy-.9582*3600*.36*step)<1e-9);
   for(const held of [true,false]){
    const previous=makeCourse(remix,{version:27});
    const oldShip=newAttempt(previous),newShip=newAttempt(layout);
    for(const ship of [oldShip,newShip])Object.assign(ship,{held,vy:held?180:-180});
    advanceRunner(oldShip,previous,remix,step);
    advanceRunner(newShip,layout,remix,step);
    assert.ok(Math.abs(newShip.vy)<Math.abs(oldShip.vy));
   }
  }
  let outcome,ticks=0;
  do{
   if(ticks%interval===0){
    const {top,bottom}=tunnelAt(layout,ship.x+layout.speed*(reference?.13:.15));
    const held=ship.y+ship.vy*(reference?.16:.22)>(top+bottom)/2;
    if(held!==ship.held){ship.held=held;trace.push([ticks,'held',held]);}
   }
   outcome=advanceRunner(ship,layout,remix,step);ticks++;
  }while(outcome==='running');
  assert.equal(outcome,'clear');
  assert.ok(Math.abs(ship.time-layout.end/layout.speed)<step);
  assert.equal(replayRemix(remix,{version,start:0},{ticks,trace},19000),100);
 }
});

test('Only the four featured courses allow new Mini Games attempts and Endless rankings',async()=>{
 const f=fixture(),player=await f.open(),active=[86407629,10565740,34085027,86084399];
 assert.deepEqual(remixes.map(remix=>remix.id),active);
 const ids=remixCatalog.map(remix=>remix.id).filter(id=>!active.includes(id));
 const quanteuse=findRemix(37456092); // Keep this published arcade ID for existing clears and keys.
 assert.equal(quanteuse.name,'Quanteuse Processing');
 assert.equal(quanteuse.levelId,117692518);
 assert.equal(quanteuse.art,'/arcade-art/level-117692518.webp');
 f.store(player.id,w=>{w.playerXp=playerXpAt(4);w.remixBest=Object.fromEntries(ids.map(id=>[id,100]));});
 for(const id of [...active,...ids]){
  const status=active.includes(id)?200:400;
  for(const mode of ['normal','endless'])
   assert.equal((await f.command(player,'remix.begin',{id,mode})).status,status);
  assert.equal((await f.call('/api/game?view=arcade-rankings&mode=endless&course='+id,player)).status,status);
 }
 const arena=await f.command(player,'arena.begin',{remixId:quanteuse.id,tier:quanteuse.tier,campaign:false});
 assert.match((await arena.json()).error,/valid remix arena/);
 assert.deepEqual((await f.wallet(player)).remixBest,Object.fromEntries(ids.map(id=>[id,100])));
});

test('the server still replays pending archived cube attempts with the original layout version',async()=>{
 const f=fixture(),player=await f.open(),remix=findRemix(6508283);
 for(const version of [6,remixPhysicsVersion]){
  const token=crypto.randomUUID();
  const course=makeCourse(remix,{version}),run=newAttempt(course),step=remixStep(remix,version);
  let ticks=0;
  while(advanceRunner(run,course,remix,step)==='running')ticks++;
  ticks++;
  f.store(player.id,w=>{w.playerXp=playerXpAt(4);w.remixRun={id:remix.id,token,mode:'normal',version,rewardVersion:2,start:Date.now()-ticks*step*1000};});
  const receipt=await f.command(player,'remix.finish',{token,proof:{ticks,trace:[]}});
  assert.equal(receipt.status,200);
  assert.equal((await receipt.json()).result.percent,Math.floor(run.x/course.end*100));
 }
});

test('Nine Circles uses its bundled artist recording and starts with the wave',()=>{
 const remix=findRemix(4284013),course=makeCourse(remix);
 assert.equal(remix.music,'nine-circles');
 assert.equal(course.musicSync,true);
 assert.equal(course.duration,32);
 assert.equal(course.gates.length,9);
 assert.ok(Math.abs(course.speedPortals.find(p=>p.tier===3).speed-468.000156)<1e-6);
 const mp3=fs.readFileSync(new URL('../web/arcade-audio/nine-circles.mp3',import.meta.url));
 assert.equal(mp3.subarray(0,3).toString(),'ID3');
 assert.ok(mp3.subarray(0,220).includes(Buffer.from('NIGHTkilla')));
});

test('archived arcade cubes use the shared reference motion and clear with early and late inputs',()=>{
 for(const remix of remixCatalog.filter(r=>r.mode==='cube'&&!r.retired)){
  const course=makeCourse(remix),previous=makeCourse(remix,{version:6});
  assert.equal(Boolean(course.detachedLedges),remix.mark==='99%');
  const step=remixStep(remix),physics=course.cubePhysics;
  assert.equal(step,1/240);
  assert.equal(physics.velocity,11.1800318*60);
  assert.equal(physics.gravity,.958199024*60**2);
  assert.equal(endlessMilestones(Math.round(10/step)-1,remix,remixPhysicsVersion),0);
  assert.equal(endlessMilestones(Math.round(10/step),remix,remixPhysicsVersion),1);
  assert.ok(course.gaps.length>=5);
  assert.ok(previous.floor.some(node=>node.y!==previous.floor[0].y));
  const jumps=course.gates.map(g=>g.x-(course.finale?0:55));
  if(course.finale)jumps.push(course.finaleJump);
  jumps.sort((a,b)=>a-b);
  for(const direction of [-1,1]){
   const runner=newAttempt(course),trace=[];
   const inputs=jumps.map((x,i)=>x+4*direction*(i%2?1:-1));
   let next=0,ticks=0,result;
   do{
    if(runner.x>=inputs[next]){
     pressRunner(runner);runner.held=false;trace.push([ticks,'press',null],[ticks,'held',false]);next++;
    }
    result=advanceRunner(runner,course,remix,step);ticks++;
   }while(result==='running');
   assert.equal(result,'clear',remix.level);
   assert.equal(replayRemix(remix,{version:remixPhysicsVersion,start:0},{ticks,trace},ticks*step*1000),100);
  }
  const endlessly=createEndlessCourse(remix,42);
  for(const x of [0,5900,14500]){
   endlessly.ensure(x);
   assert.ok(endlessly.floor.every(node=>node.y===course.floor[0].y));
   assert.ok(endlessly.gaps.length>0);
  }
 }
});

test('current normal and Endless spikes fit a tile and earlier layouts keep their original hitboxes',()=>{
 const triangular=course=>course.hazards.filter(({kind})=>kind==='spike'||kind==='ceiling');
 for(const id of [6508283,13519,44062068]){
  const remix=findRemix(id),previous=triangular(makeCourse(remix,{version:8}));
  assert.ok(previous.some(s=>s.maxY-s.minY>s.maxX-s.minX));
  for(const course of [makeCourse(remix),createEndlessCourse(remix,42)]){
   const spikes=triangular(course);
   assert.ok(spikes.length>0);
   for(const s of spikes){
    const width=s.maxX-s.minX;
    assert.ok(width<=30&&s.maxY-s.minY<=width);
   }
  }
 }
});

test('Future Funk keeps its previous descending chart available to earlier replays',()=>{
 const remix=findRemix(44062068),version=25,course=makeCourse(remix,{version});
 assert.equal(course.orbs.length,3);
 const previous=makeCourse(remix,{version:18}),original=makeCourse(remix,{version:19});
 const shorter=makeCourse(remix,{version:20});
 assert.equal(course.end,original.end);
 assert.equal(course.speed,original.speed);
 assert.equal(course.finale,original.finale);
 assert.equal(course.finaleJump,original.finaleJump);
 assert.deepEqual(course.gates,original.gates);
 assert.deepEqual(course.beatPlatforms.slice(0,12),original.beatPlatforms.slice(0,12));
 assert.ok(shorter.end<course.end);
 assert.equal(remixMusicTime(shorter,0),course.beat*4);
 assert.equal(course.musicLead,undefined);
 assert.ok(course.musicContinuous);
 assert.equal(makeCourse(remix,{version:24}).musicExcerpt,'future-funk-full-length');
 assert.equal(course.musicExcerpt,undefined);
 assert.ok(Math.abs(remixMusicTime(course,0)-23.535)<.001);
 assert.ok(course.orbs.every(orb=>orb.power<course.cubePhysics.velocity*.7));
 for(let time=0;time<course.end/course.speed;time+=.25){
  assert.ok(Math.abs(remixMusicTime(course,time+.25)-remixMusicTime(course,time)-.25)<1e-10);
 }
 for(let i=1;i<course.beatPlatforms.length;i++){
  const prev=course.beatPlatforms[i-1],next=course.beatPlatforms[i];
  assert.ok(prev.right<next.left);
  assert.equal(groundAt(course,(prev.right+next.left)/2),null);
  assert.ok(beatPlatformY(course,prev,prev.right)<beatPlatformY(course,next,next.left));
 }
 const beats=c=>c.orbs.map(({x})=>Math.round(remixMusicTime(c,x/c.speed)*100));
 assert.deepEqual(beats(course),[3256,3306,3356]);
 assert.deepEqual(beats(previous),[3256,3306,3356]);
 assert.deepEqual(beats(makeCourse(remix,{version:11})),[2855,2905,2955]);
 assert.deepEqual(beats(makeCourse(remix,{version:10})),[3255,3305,3355]);
 assert.equal(course.orbs.at(-1).x/course.end,.99);
 const prefix=course.gates.filter(g=>g.x<course.finale).map(g=>g.x-55);
 for(const {practice,missed} of [{practice:false,missed:-1},...[-1,0,1,2].map(missed=>({practice:true,missed}))]){
  const runner=newAttempt(course,practice?course.finale:0),trace=[];
  const inputs=[...(practice?[]:prefix),course.finaleJump,...course.orbs.filter((_,i)=>i!==missed).map(orb=>orb.x)];
  let next=0,ticks=0,result;
  do{
   if(runner.x>=inputs[next]){
    pressRunner(runner);runner.held=false;next++;
    trace.push([ticks,'press',null],[ticks,'held',false]);
   }
   result=advanceRunner(runner,course,remix,STEP);
   ticks++;
  }while(result==='running');
  assert.equal(result,missed>=0?'crash':'clear');
  if(missed<0)assert.deepEqual([...runner.orbs],[0,1,2]);
  if(!practice)assert.equal(replayRemix(remix,{version,start:0},{ticks,trace},runner.time*1000),100);
 }
});

test('Future Funk starts at 3:57, requires three pink orbs from 4:20 and clears at 4:23',()=>{
 const remix=findRemix(44062068),course=makeCourse(remix),step=remixStep(remix);
 assert.equal(course.mode,'cube');
 assert.equal(course.duration,26);
 assert.equal(course.musicExcerpt,'future-funk-357');
 assert.equal(course.musicLoop,false);
 assert.equal(course.videoBackdrop,'/arcade-video/future-funk-medal.mp4');
 assert.equal(course.videoLead,2.024);
 assert.equal(remixMusicTime(course,0),0);
 assert.deepEqual(course.orbs.map(orb=>Math.round(100*orb.x/course.speed)),[2300,2328,2358]);
 assert.ok(course.orbs.every(orb=>orb.power<.7*course.cubePhysics.velocity));
 assert.ok(course.beatPlatforms.every((platform,i,all)=>!i||platform.base>all[i-1].base&&platform.left>all[i-1].right));
 for(const {practice,miss} of [{practice:false,miss:-1},...[-1,0,1,2].map(miss=>({practice:true,miss}))]){
  const runner=newAttempt(course,practice?course.finale:0),trace=[];
  const cues=[...course.gates.map(gate=>gate.x),course.finaleJump].filter(x=>x>=runner.x&&x!==course.orbs[miss]?.x).sort((a,b)=>a-b);
  let n=0,ticks=0,status;
  do{
   if(runner.x>=cues[n]){
    pressRunner(runner);runner.held=false;n++;trace.push([ticks,'press',null],[ticks,'held',false]);
   }
   status=advanceRunner(runner,course,remix,step);ticks++;
  }while(status==='running');
  assert.equal(status,miss<0?'clear':'crash');
  if(!practice){
   assert.equal(ticks,26/step);
   assert.equal(replayRemix(remix,{version:remixPhysicsVersion,start:0},{ticks,trace},ticks*step*1000),100);
  }
 }
});

test('iSpy rolls in ball mode and has a reachable route that requires every blue gravity orb',()=>{
 const remix=findRemix(89886591),course=makeCourse(remix),step=remixStep(remix);
 assert.equal(course.mode,'ball');
 assert.ok(Math.abs(course.speed-468)<.001);
 assert.equal(course.duration,31);
 assert.equal(course.videoBackdrop,'/arcade-video/ispy-medal.mp4');
 assert.equal(course.poster,'/arcade-art/ispy-medal.webp');
 assert.ok(course.blackBanks);
 assert.equal(createEndlessCourse(remix,243).speed,course.speed);
 assert.equal(makeCourse(remix,{version:19}).speed,282);
 assert.ok(course.gates.length>makeCourse(remix,{version:21}).gates.length);
 assert.ok(new Set(course.hazards.filter(hazard=>hazard.kind==='block').map(block=>block.maxY-block.minY)).size>=3);
 assert.equal(makeCourse(remix,{version:9}).mode,'cube');
 assert.equal(createEndlessCourse(remix,243).mode,'ball');
 assert.equal(createEndlessCourse(remix,243,9).mode,'cube');
 assert.ok(course.spyCues.length>course.gates.length);
 const launch=newAttempt(course);
 pressRunner(launch);advanceRunner(launch,course,remix,step);
 assert.ok(Math.abs(launch.vy+11.230032*60*.3+.9582*3600*step*.6)<1e-9);
 for(const {miss,shift} of [{miss:false,shift:-9},{miss:false,shift:9},{miss:true,shift:0}]){
  const runner=newAttempt(course),trace=[];
  const inputs=[...course.spyCues,...course.orbs.slice(Number(miss))].map(cue=>cue.x+shift).sort((a,b)=>a-b);
  let next=0,ticks=0,result;
  do{
   if(runner.x>=inputs[next]){
    pressRunner(runner);runner.held=false;next++;
    trace.push([ticks,'press',null],[ticks,'held',false]);
   }
   result=advanceRunner(runner,course,remix,step);ticks++;
  }while(result==='running');
  assert.equal(result,miss?'crash':'clear');
  if(!miss){
   assert.equal(runner.orbs.size,course.requiredOrbs);
   assert.equal(replayRemix(remix,{version:remixPhysicsVersion,start:0},{ticks,trace},runner.time*1000),100);
  }
 }
});

test('According to B uses moving bees and staggered structures in a full 3× flight',()=>{
 const remix=findRemix(34085027),course=makeCourse(remix),ship=newAttempt(course),step=remixStep(remix),trace=[];
 const bees=course.hazards.filter(hazard=>hazard.kind==='bee'),first=bees[0];
 assert.ok(new Set(bees.map(bee=>bee.radius)).size>4);
 assert.equal(course.speed,468);
 assert.equal(createEndlessCourse(remix,42).speed,468);
 assert.equal(course.end/course.speed,23.952);
 assert.ok(course.hazards.some(hazard=>hazard.kind==='comb'));
 const time=.72,{x,y}=beePosition(first,time);
 assert.notDeepEqual(beePosition(first,0),{x,y});
 const contact={...newAttempt(course,x-2),y:y+first.radius+4,time};
 assert.ok(Math.hypot(contact.x-first.x,contact.y-first.y)>first.radius+contact.radius);
 assert.equal(advanceRunner(contact,course,remix,step),'crash');
 let outcome,ticks=0;
 do{
  const look=ship.x+74;
  const index=course.gates.findIndex(gate=>gate.x+90>=look);
  const gate=course.gates[index],previous=course.gates[index-1];
  let target=140;
  if(gate){
   const blend=previous?Math.max(0,Math.min(1,(look-previous.x-91)/(gate.x-previous.x-190))):Math.min(1,look/(gate.x-160));
   target=(previous?.lane??134)*(1-blend)+gate.lane*blend;
  }
  const held=ship.y+ship.vy*.17>target;
  if(ship.held!==held){ship.held=held;trace.push([ticks,'held',held]);}
  outcome=advanceRunner(ship,course,remix,step);ticks++;
 }while(outcome==='running');
 assert.equal(outcome,'clear');
 assert.ok(Math.abs(ship.time-23.952)<step);
 assert.equal(replayRemix(remix,{version:remixPhysicsVersion,start:0},{ticks,trace},ticks*step*1000),100);
});

test('Achievements use server progress including legacy collections, training and trilogies',async()=>{
 assert.equal(achievements.length,76);
 assert.equal(new Set(achievements.map(item=>item.id)).size,achievements.length);
 const stages=achievements.flatMap(item=>item.stages);
 assert(stages.length>150);
 assert.equal(new Set(stages.map(stage=>stage.id)).size,stages.length);
 assert.deepEqual(achievementXp,{Easy:20,Normal:45,Hard:70,Harder:85,Insane:100,Demon:150});
 for(const item of achievements){
  assert(item.stages.length>=1);
  let previousRating=-1;
  for(const [i,stage] of item.stages.entries()){
   assert.equal(stage.stage,i+1);
   assert(stage.goal>(item.stages[i-1]?.goal||0));
   assert.equal(stage.xp,achievementXp[stage.difficulty]);
   assert.equal(achievementById(stage.id).name,item.name);
   const rating=difficulties.indexOf(achievementChallenge(stage));
   assert(rating>0&&rating>=previousRating,item.name+' stage '+stage.stage);
   previousRating=rating;
  }
 }
 const pity=achievementById('pity-insurance');
 assert.equal(achievementChallenge(pity),'Hard Demon');
 assert.equal(pity.keys,7);
 const f=fixture(),player=await f.open();
 const picks=await Promise.all(difficulties.map(async difficulty=>(await pool(difficulty)).slice(0,5)));
 f.addCards(player.id,picks.flat());
 f.store(player.id,w=>{
  w.achievementProgress={};
  w.playerXp=playerXpAt(19);w.training={1:{xp:4750,spike:31,saw:28,endurance:22}};
  w.armyTrilogy={1:7,2:3,3:7};w.armySeries=Object.fromEntries(armySeries.slice(0,3).map(({key})=>[key,7]));w.remixWins={6508283:20};
 });
 const wallet=await f.wallet(player);
 assert.equal(Object.keys(wallet.achievements).filter(id=>id.startsWith('card-')).length,11);
 assert.ok(wallet.achievements['training-100:1']&&wallet.achievements['army-three']&&wallet.achievements['battle-first:2']);
 assert.equal(achievementProgress(wallet).training,100);
 assert.equal(featureLevel('progression'),0);
 assert.ok(!unlockedBetween(0,1).some(item=>item.name==='Progression'));
});

test('No Lifer awards Mythic Cube #308 at 288 hours without overlapping, idle or offline playtime',async t=>{
 const f=fixture(),member=await f.open('playtime-member');
 t.after(()=>f.sqlite.close());
 let now=Date.now();
 t.mock.method(Date,'now',()=>now);
 const first=crypto.randomUUID(),second=crypto.randomUUID();
 const url='/api/game?view=playtime';
 const post=(session,state='playing',extra={})=>f.call(url,{...member,body:{session,state,...extra}});
 const heartbeat=async(...args)=>{
  const response=await post(...args);
  assert.equal(response.status,200);
  return response.json();
 };
 assert.equal((await post(first,'playing',{duration:playtimeGoalMs})).status,400);
 assert.equal((await f.call(url,{body:{session:first,state:'playing'}})).status,401);
 assert.equal((await heartbeat(first)).playtimeMs,0);
 now+=playtimeHeartbeatMs;
 const overlaps=await Promise.all([heartbeat(first),heartbeat(first),heartbeat(second)]);
 assert.deepEqual(overlaps.slice(0,2).map(value=>value.playtimeMs),[playtimeHeartbeatMs,playtimeHeartbeatMs]);
 now+=4000;
 await heartbeat(second,'leave');
 assert.equal((await heartbeat(first,'leave')).playtimeMs,playtimeHeartbeatMs+4000);
 now+=24*60*60*1000;
 assert.equal((await heartbeat(second)).playtimeMs,playtimeHeartbeatMs+4000);
 now+=60_000;
 assert.equal((await heartbeat(second)).playtimeMs,playtimeHeartbeatMs+4000);
 now+=playtimeHeartbeatMs;
 assert.equal((await heartbeat(second)).playtimeMs,2*playtimeHeartbeatMs+4000);
 now+=10_000;
 assert.equal((await heartbeat(second,'idle')).playtimeMs,2*playtimeHeartbeatMs+4000);
 assert.equal((await heartbeat(first)).playtimeMs,2*playtimeHeartbeatMs+4000);
 f.store(member.id,w=>{w.achievementProgress.playtimeMs=playtimeGoalMs-playtimeHeartbeatMs;});
 now+=playtimeHeartbeatMs-1;
 const short=await heartbeat(first);
 assert.equal(short.playtimeMs,playtimeGoalMs-1);
 assert.equal(short.complete,false);
 assert(!ownsCube(await f.wallet(member),'308'));
 now++;
 const reached=await heartbeat(first,'leave');
 assert.equal(reached.playtimeMs,288*3_600_000);
 assert.equal(reached.complete,true);
 assert.equal(reached.wallet.achievements[noLiferAchievement],now);
 assert.equal(reached.wallet.playtimeSession,undefined);
 assert(ownsCube(reached.wallet,'308'));
 assert.equal(cubeRewardForAchievement(noLiferAchievement).rarity,'Mythic');
 const repeated=await heartbeat(second);
 assert.equal(repeated.wallet,undefined);
 assert.equal(repeated.complete,true);
 assert.equal((await f.wallet(member)).achievementRewards[noLiferAchievement],now);
});

test('Owner unlock commands apply only to the owner and do not duplicate achievement prizes',async t=>{
 const discord='123456789012345678',f=fixture({discordUser:discord,adminDiscordId:discord});
 const other=fixture({discordUser:'123456789012345679',adminDiscordId:discord});
 t.after(()=>{f.sqlite.close();other.sqlite.close();});
 const owner=await f.open(),member=await other.open();
 const cubes='admin.cubes.unlock',badges='admin.achievements.unlock';
 for(const action of [cubes,badges,'admin.mine.unlock','admin.training.unlock','admin.army.complete']){
  assert.equal((await other.command(member,action)).status,403);
  assert.equal((await f.command(owner,action,{playerId:member.id})).status,400);
 }
 f.store(owner.id,w=>{awardStages(w,{wins:1},1000);});
 const {wallet:{trainingShop}}=await (await f.command(owner,'admin.training.unlock')).json();
 assert.deepEqual([trainingShop.hammer,trainingShop.undo,trainingShop.bigger,trainingShop.enabled,trainingShop.shieldOn],[2,2,1,true,true]);
 const unlock=await (await f.command(owner,'admin.mine.unlock')).json();
 assert.equal(unlock.result.total,mineSkills.length);
 assert.ok(mineSkills.every(s=>unlock.wallet.mine.skills[s.id]));
 assert.equal((await (await f.command(owner,'admin.mine.unlock')).json()).result.unlocked,0);
 const beforeArmy=await f.wallet(owner);
 const {wallet:completed,result:armyReceipt}=await (await f.command(owner,'admin.army.complete')).json();
 assert.equal(armyReceipt.completed,armySeries.length);
 assert.ok(armySeries.every(a=>completed.armySeries[a.key]===7));
 assert.ok(completed.achievements['army-all']);
 assert.equal(completed.gems,beforeArmy.gems+70); // Only Field Marshal milestones, no first clears.
 assert.equal(completed.armySeriesKeys,undefined);
 const again=(await (await f.command(owner,'admin.army.complete')).json()).wallet;
 for(const k of ['gems','demonKeys','coins','playerXp'])assert.equal(completed[k],again[k]);
 const cubeResult=await (await f.command(owner,cubes)).json();
 assert.equal(cubeResult.result.total,cubeCatalog.length);
 assert(cubeCatalog.every(cube=>ownsCube(cubeResult.wallet,cube.id)));
 assert.equal(cubeResult.wallet.achievements[noLiferAchievement],undefined);
 assert.equal((await (await f.command(owner,cubes)).json()).result.unlocked,0);
 const id=crypto.randomUUID(),earned=await (await f.command(owner,badges,{},id)).json();
 const stageIds=achievements.flatMap(item=>item.stages.map(stage=>stage.id));
 assert.equal(earned.result.total,stageIds.length);
 assert.equal(earned.wallet.achievements['battle-first'],1000);
 assert(stageIds.every(key=>Object.hasOwn(earned.wallet.achievements,key)));
 assert.deepEqual((await (await f.command(owner,badges,{},id)).json()).result,earned.result);
 const repeat=await (await f.command(owner,badges)).json();
 assert.equal(repeat.result.unlocked,0);
 for(const field of ['achievementRewardXp','achievementBonusBp','achievementKeysPaid','achievementRewards','gems'])
  assert.deepEqual(repeat.wallet[field],earned.wallet[field],field);
 assert.equal(f.sqlite.prepare('SELECT leaderboard_excluded FROM game_profiles WHERE player_id=?').get(owner.id).leaderboard_excluded,1);
});

test('Badge materials follow the stage count and added stages preserve earned milestones',async()=>{
 const materials=['Wood','Brass','Bronze','Silver','Gold','Platinum','Diamond'];
 for(let total=1;total<=7;total++){
  const actual=Array.from({length:total},(_,i)=>achievementMaterial(i+1,total));
  assert.deepEqual(actual,materials.slice(Math.max(0,5-total),Math.max(5,total)));
 }
 const seal=achievements.find(item=>item.id==='opened-packs'),binder=achievements.find(item=>item.id==='binder-milestones');
 assert.equal(seal.stages.length,7);
 assert.deepEqual(seal.stages.slice(0,3).map(({id,goal})=>[id,goal]),[['opened-packs:1',10],['opened-packs:2',50],['opened-packs',250]]);
 assert.equal(binder.stages.length,7);
 assert.equal(binder.stages.at(-1).material,'Radiant');
 assert.equal(binder.stages[2].id,'binder-milestones');
 const f=fixture(),player=await f.open(),earnedAt=Date.now()-60_000;
 const saved=Object.fromEntries(seal.stages.slice(0,3).map(({id})=>[id,earnedAt]));
 f.store(player.id,w=>{w.achievementProgress={version:3,packs:5_000};w.achievements={...saved};w.achievementRewards={...saved};});
 const wallet=await f.wallet(player);
 for(const {id} of seal.stages.slice(0,3))assert.equal(wallet.achievements[id],earnedAt);
 for(const {id} of seal.stages.slice(3,6))assert.ok(wallet.achievements[id]>earnedAt);
 assert.equal(wallet.achievements['opened-packs:7'],undefined);
 assert.equal(wallet.achievementRewardXp,400);
 assert.equal((await f.wallet(player)).achievementRewardXp,400);
});

test('New badge tracks have distinct art and count only actual multi-mode progress',()=>{
 assert.equal(new Set(achievements.map(item=>item.icon||item.symbol)).size,71);
 for(const badge of achievements.filter(item=>!item.icon)){
  const sprite={crown:'crown',battle:'arena-swords',aim:'search-lens'}[badge.symbol];
  if(sprite)assert.ok(ico(badge.symbol).includes('/assets/ui/'+sprite+'.webp'));
  else assert.match(ico(badge.symbol),/<(?:path|ellipse|circle|rect) /);
 }
 const cards={a:{spike:42,saw:11,endurance:5},b:{spike:1,saw:44,endurance:42}};
 const wallet={luck:21,bonus:11,remixBest:{6508283:100,86407629:100,86084399:100},training:cards,
  mine:{machines:{cursor:8,press:6,mint:4}},kingdom:{houses:[{}],gemMines:[{}],storage:[{kind:'forge'}]}};
 const progress=achievementProgress(wallet);
 assert.equal(progress.upgradePair,11);
 assert.equal(progress.tripleDrill,5);
 assert.equal(progress.arcadeModes,1);
 assert.equal(achievementProgress({...wallet,limboKeysCleared:true}).arcadeModes,1);
 const shipBest={...wallet,remixBest:{...wallet.remixBest,34085027:100}};
 assert.equal(achievementProgress(shipBest).arcadeModes,2);
 assert.deepEqual(achievements.find(item=>item.id==='arcade-clears').stages.map(stage=>stage.goal),[2,3,4]);
 assert.deepEqual(achievements.find(item=>item.id==='arcade-modes').stages.map(stage=>stage.goal),[1,2]);
 assert.equal(progress.machineVariety,3);
 assert.equal(progress.buildingVariety,2);
});

test('Legacy revealed Banner draws backfill once and only newly opened guarantees count',async()=>{
 const f=fixture(),player=await f.open(),id=crypto.randomUUID(),requestId=crypto.randomUUID();
 const row=(await pool('Easy'))[0];
 f.addCards(player.id,[row]);
 f.store(player.id,w=>{
  w.achievementProgress={version:2};w.playerXp=5;
  w.lastPull={id:'old-banner',banner:'standard',opened:1,guarantees:[{draw:0,tier:'legendary'}]};
  w.pending={id,banner:'special',packId:'mythic',quantity:3,opened:1,playerXpEarned:5,rows:Array(15).fill(row),
   guarantees:[{draw:0,tier:'mythic'},{draw:2,tier:'legendary'}]};
 });
 const {cards:before}=await f.call('/api/game?view=cards',player).then(r=>r.json());
 const [first,second]=await Promise.all([f.wallet(player),f.wallet(player)]);
 for(const wallet of [first,second,await f.wallet(player)]){
  assert.equal(wallet.pending,null);
  assert.equal(wallet.lastPull.opened,3);
  assert.equal(wallet.lastPull.playerXpEarned,15);
  assert.equal(nonAchievementXp(wallet),15);
  assert.equal(wallet.achievementProgress.specialChests,3);
  assert.equal(wallet.achievementProgress.bannerGuarantees,3);
  assert.equal(achievementProgress(wallet).bannerVariety,2);
  assert.ok(wallet.achievements['pity-insurance:1']);
  assert.ok(wallet.achievements['banner-passport:1']);
  assert.equal(wallet.demonKeys,starterDemonKeys+wallet.achievementKeysPaid);
 }
 assert.equal((await f.command(player,'pack.advance',{id,opened:3},requestId)).status,200);
 const {cards:after}=await f.call('/api/game?view=cards',player).then(r=>r.json());
 assert.deepEqual(after,before);
 const {'gacha-history':{entries}}=await f.call('/api/game?view=gacha-history',player).then(r=>r.json());
 assert.deepEqual(entries.map(e=>e.id),[id]);
});

test('Achievement rewards backfill once across concurrent reads and reject client-supplied progress',async()=>{
 const f=fixture(),player=await f.open(),old=Date.now()-1000;
 f.addCards(player.id,(await pool('Easy')).slice(0,20));
 f.store(player.id,w=>{
  w.achievementProgress={version:4};
  w.achievements={'card-easy':old};w.achievementRewards={...w.achievements};
  w.playerXp=20;w.achievementRewardXp=20;w.achievementBonusBp={mine:10};
 });
 const [first,second]=await Promise.all([f.wallet(player),f.wallet(player)]);
 for(const wallet of [first,second,await f.wallet(player)]){
  assert.equal(wallet.achievements['card-easy'],old);
  assert.ok(wallet.achievements['card-easy:discovery:1']>old);
  assert.ok(wallet.achievements['card-easy:discovery:2']>old);
  assert.equal(wallet.achievements['card-easy:discovery:3'],undefined);
  assert.equal(wallet.achievementRewards['card-easy:discovery:1'],undefined);
  assert.equal(wallet.playerXp,65);
  assert.equal(wallet.achievementRewardXp,65);
  assert.deepEqual(wallet.achievementBonusBp,{mine:25});
  const mine={machines:{cursor:60},skills:{}};
  assert.equal(mineWalletRate({...wallet,mine}),96.2*(10/11));
 }
 const stored=f.sqlite.prepare('SELECT ranking_xp FROM game_profiles WHERE player_id=?').get(player.id);
 assert.equal(stored.ranking_xp,65);
 assert.equal((await f.command(player,'achievement.complete',{id:'card-easy:discovery:3',xp:1000})).status,400);
 assert.equal((await f.wallet(player)).playerXp,65);
});

test('Difficulty badges use seven goals and only unique cards from their own Card Index',async()=>{
 const badges=achievements.filter(badge=>badge.discoveryDifficulty);
 assert.deepEqual(badges.map(badge=>badge.discoveryDifficulty),difficulties);
 for(const badge of badges){
  const total=new Set((await pool(badge.discoveryDifficulty)).map(row=>row[0])).size;
  const eighty=Math.ceil(total*.8);
  assert.deepEqual(badge.stages.map(stage=>stage.goal),[5,20,75,200,Math.max(375,Math.ceil(total*.5)),eighty,total]);
  const ratings=badge.stages.map(stage=>difficulties.indexOf(achievementChallenge(stage)));
  assert.ok(ratings.every((rank,i)=>rank>0&&(i===0||rank>=ratings[i-1])));
  assert.ok(ratings[6]>=difficulties.indexOf('Hard Demon'));
  assert.match(badge.stages[5].description,/80% of this difficulty/);
  assert.match(badge.stages[6].description,/100% of this difficulty/);
 }
 const easyDemon=badges.find(badge=>badge.discoveryDifficulty==='Easy Demon');
 assert.deepEqual(easyDemon.stages.slice(-2).map(achievementChallenge),['Insane Demon','Extreme Demon']);
 const f=fixture(),player=await f.open(),hard=await pool('Hard'),badge=badges.find(item=>item.discoveryDifficulty==='Hard');
 const [first,second,third,fourth,fifth,sixth,seventh]=badge.stages;
 f.addCards(player.id,[...hard.slice(0,sixth.goal-1),[9_000_001_112,...hard[0].slice(1)],(await pool('Hard Demon'))[0]]);
 const old=Date.now()-1000;
 f.store(player.id,w=>{w.achievementProgress={version:4};w.achievements={'card-hard:3':old};w.achievementRewards={...w.achievements};});
 const before=await f.wallet(player);
 assert.equal(before.achievementProgress.byDifficulty[difficulties.indexOf('Hard')],sixth.goal-1);
 for(const stage of [first,second,third,fourth,fifth])assert.ok(before.achievements[stage.id]);
 assert.equal(before.achievements[sixth.id],undefined);
 assert.equal(before.achievements[seventh.id],undefined);
 assert.equal(before.achievementRewards[third.id],undefined);
 f.addCards(player.id,hard.slice(sixth.goal-1));
 f.store(player.id,w=>{w.achievementProgress.discoveryIndexVersion='previous';});
 const completed=await f.wallet(player);
 assert.ok(completed.achievements[sixth.id]&&completed.achievements[seventh.id]);
 assert.equal(completed.achievementProgress.byDifficulty[difficulties.indexOf('Hard')],hard.length);
});

test('Full Insane Demon collections include the shared level after a save refresh and only pay once',async()=>{
 const f=fixture(),player=await f.open(),rows=await pool('Insane Demon');
 const badge=achievements.find(item=>item.discoveryDifficulty==='Insane Demon').stages.at(-1);
 const index=difficulties.indexOf('Insane Demon');
 const shared=rows.find(row=>Number(row[0])===78873287);
 assert.ok(shared);
 f.addCards(player.id,rows.filter(row=>row!==shared));
 f.store(player.id,w=>{w.achievementProgress={version:12}});
 const partial=await f.wallet(player);
 assert.equal(partial.achievementProgress.byDifficulty[index],badge.goal-1);
 assert.equal(partial.achievements[badge.id],undefined);
 f.addCards(player.id,[shared]);
 f.store(player.id,w=>{w.achievementProgress.version=12});
 const complete=await f.wallet(player);
 assert.equal(complete.achievementProgress.byDifficulty[index],badge.goal);
 assert.equal(complete.achievementProgress.byDifficulty[index+1],1);
 assert.ok(complete.achievements[badge.id]);
 f.store(player.id,w=>{w.achievementProgress.version=12});
 const again=await f.wallet(player);
 assert.equal(again.demonKeys,complete.demonKeys);
 assert.equal(again.playerXp,complete.playerXp);
});

test("Zoink's Furry unlocks at exactly 40 streams for saved mines",async()=>{
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.playerXp=playerXpAt(20);w.mine={machines:{stream:39},skills:{}};w.coins=1e14});
 const buy=()=>f.command(player,'mine.machine',{id:'furry',mode:1});
 assert.equal((await buy()).status,400);
 f.store(player.id,w=>{w.mine.machines.stream=40});
 assert.equal((await buy()).status,200);
 const wallet=await f.wallet(player);
 assert.equal(wallet.mine.machines.furry,1);
 assert.equal(wallet.mine.machines.stream,40);
 assert.ok(wallet.coins<1e14);
});

test('Small Mana achievement boosts carry across collections',()=>{
 const wallet={achievementBonusBp:{mana:25},kingdom:{mana:0,forges:[{id:'forge',level:1,collectedAt:1000}]}};
 for(let i=1;i<=80;i++)collectForge(wallet,'forge',1000+i*50000);
 assert.equal(wallet.kingdom.mana,401);
 assert.equal(wallet.kingdom.achievementManaRemainder,0);
});

test('Demon Keys are granted once when old saves initialize',async t=>{
 const now=Date.now();
 t.mock.timers.enable({apis:['Date'],now});
 const f=fixture(),player=await f.open(),returning=await f.open();
 assert.equal((await f.wallet(player)).demonKeys,starterDemonKeys);
 f.store(returning.id,w=>{
  delete w.demonBanner;delete w.demonKeys;
  w.campaign={1:{},2:{}};
  w.achievementProgress={version:2};
  w.achievements={'campaign-clears:1':now-60_000};
  w.achievementRewards={...w.achievements};
 });
 const migrated=await Promise.all([f.wallet(returning),f.wallet(returning)]);
 for(const wallet of migrated)assert.equal(wallet.demonKeys,starterDemonKeys+20);
 assert.equal((await f.wallet(returning)).demonKeys,starterDemonKeys+20);
 f.sqlite.close();
});

test('Demon Key stock costs 15 gems per key, caps at 50 and restocks daily',async t=>{
 const reset=Date.UTC(2026,11,2),start=reset-60_000;
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),a=await f.open(),b=await f.open();
 const buy=(player,quantity,requestId)=>f.command(player,'demon.keys.buy',{quantity},requestId);
 f.store(a.id,w=>{
  w.gems=900.3;
  // Existing offers and pity data can stay in old records.
  w.demonBanner={...w.demonBanner,offerEndsAt:reset+60_000,pity:{standard:{legendary:39}}};
 });
 f.store(b.id,w=>{
  w.gems=29.9;
  w.demonBanner.keyShop={day:Math.floor(start/demonKeyRestockMs),purchased:20};
 });
 const starting=await f.wallet(a);
 assert.equal(demonKeyPrice,15);assert.equal(demonKeyDailyStock,50);
 assert.equal(demonKeyStock(starting,start).remaining,50);
 assert.equal(demonKeyStock(starting,start).restocksAt,reset);
 assert.equal((await buy(b,2)).status,400);
 assert.equal((await f.wallet(b)).gems,29.9);
 for(const args of [{quantity:0},{quantity:1.5},{quantity:51},{quantity:'1'},{offer:true},{quantity:1,price:15}]){
  assert.equal((await f.command(a,'demon.keys.buy',args)).status,400);
 }

 const request=crypto.randomUUID();
 const retries=await Promise.all([buy(a,12,request),buy(a,12,request.toUpperCase())]);
 for(const response of retries){
  assert.equal(response.status,200);
  const {wallet,result}=await response.json();
  assert.deepEqual(result,{keys:12,gems:180});
  assert.equal(wallet.gems,720.3);
  assert.equal(wallet.demonKeys,starting.demonKeys+12);
  assert.equal(demonKeyStock(wallet,start).remaining,38);
 }
 assert.equal((await buy(a,8,request)).status,409);
 assert.equal((await f.command(a,'guide.seen',{id:'demon-key-shop'},request)).status,409);
 const competing=await Promise.all([buy(a,38),buy(a,38)]);
 assert.deepEqual(competing.map(response=>response.status).sort(),[200,400]);
 const soldOut=await f.wallet(a);
 assert.equal(soldOut.demonKeys,starting.demonKeys+50);
 assert.equal(soldOut.gems,150.3);
 assert.equal(soldOut.demonBanner.pity.standard.legendary,39);
 assert.equal(demonKeyStock(soldOut,start).remaining,0);
 assert.equal(demonKeyStock(await f.wallet(b),start).remaining,30);
 assert.equal(demonKeyStock(soldOut,start-demonKeyRestockMs).remaining,0);

 t.mock.timers.setTime(reset-1);
 assert.equal((await buy(a,1)).status,400);
 t.mock.timers.setTime(reset);
 assert.equal(demonKeyStock(await f.wallet(a),reset).remaining,50);
 const after=await buy(a,1).then(response=>response.json());
 assert.equal(after.wallet.gems,135.3);
 assert.equal(demonKeyStock(after.wallet,reset).remaining,49);
 assert.equal(demonKeyStock(after.wallet,reset).restocksAt,reset+demonKeyRestockMs);
 assert.equal(demonKeyStock(after.wallet,reset+4*demonKeyRestockMs).remaining,50);
 t.mock.timers.setTime(reset+15*60_000);
 assert.equal((await f.command(a,'guide.seen',{id:'demon-key-shop'})).status,200);
 const retry=await buy(a,12,request);
 assert.equal(retry.status,200);
 assert.equal((await retry.json()).wallet.gems,135.3);
 assert.equal((await f.wallet(a)).demonKeys,starting.demonKeys+51);
 f.sqlite.close();
});

test('launch rewards reveal one day ahead and pay each of the fourteen days once',async t=>{
 const dayMs=demonKeyRestockMs,start=Date.UTC(2026,11,1,19);
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),a=await f.open(),b=await f.open();
 const read=async player=>(await (await f.call('/api/game?view=daily-rewards',player)).json())['daily-rewards'];
 const claim=(day,request)=>f.command(a,'daily.reward.claim',{day},request);
 async function collect(day,award){
  const response=await claim(day);
  assert.equal(response.status,200);
  const {wallet,result}=await response.json();
  assert.deepEqual(result,{day,...award});
  return wallet;
 }
 const initial=await read(a),starting=await f.wallet(a);
 assert.equal(initial.status,'ready');
 assert.deepEqual(initial.current,{day:1,keys:10,gems:50});
 assert.deepEqual(initial.next,{day:2,keys:15,gems:100});
 assert.equal((await claim(2)).status,400);
 assert.equal((await f.command(a,'daily.reward.claim',{day:1,keys:999})).status,400);

 const request=crypto.randomUUID();
 for(const response of await Promise.all([claim(1,request),claim(1,request)])){
  assert.equal(response.status,200);
  const {wallet,result}=await response.json();
  assert.deepEqual(result,{day:1,keys:10,gems:50});
  assert.equal(wallet.demonKeys,starting.demonKeys+10);
  assert.equal(wallet.gems,starting.gems+50);
 }
 const first=await read(a);
 assert.equal(first.status,'claimed');
 assert.deepEqual(first.history,[{day:1,keys:10,gems:50}]);
 assert.equal(first.current.day,1);
 assert.equal(first.next.day,2);
 assert.equal(first.nextAt,Date.UTC(2026,11,2));
 assert.equal((await claim(1)).status,400);
 assert.equal((await claim(2)).status,400);
 assert.equal((await read(b)).current.day,1);

 t.mock.timers.setTime(first.nextAt);
 assert.equal((await read(a)).next.day,3);
 await collect(2,{keys:15,gems:100});
 t.mock.timers.setTime(first.nextAt+4*dayMs);
 assert.deepEqual((await read(a)).current,{day:3,keys:20,gems:100});
 assert.deepEqual((await read(a)).next,{day:4,draws:10});
 await collect(3,{keys:20,gems:100});

 t.mock.timers.setTime(first.nextAt+5*dayMs);
 assert.deepEqual((await read(a)).next,{day:5,coinPercent:30});
 f.store(a.id,w=>{w.playerXp=playerXpAt(2)});
 const purchase=await f.command(a,'pack.buy',{packId:'common',quantity:1}).then(r=>r.json());
 assert.equal(purchase.wallet.pending,null);
 assert.equal((await read(a)).status,'ready');
 const beforePro=await f.wallet(a);
 assert.ok(playerProgress(beforePro.playerXp).level<demonBanners.pro.level);
 const claims=await Promise.all([claim(4),claim(4)]);
 assert.deepEqual(claims.map(response=>response.status).sort(),[200,400]);
 const {wallet,result,opening}=await claims.find(response=>response.ok).json();
 assert.deepEqual(result,{day:4,draws:10});
 assert.equal(opening.banner,'pro');
 assert.equal(opening.quantity,10);
 assert.equal(opening.keyCost,0);
 assert.equal(opening.rows.length,50);
 assert.equal(wallet.demonKeys,beforePro.demonKeys+(wallet.achievementKeysPaid||0)-(beforePro.achievementKeysPaid||0));
 assert.equal(wallet.pending,null);
 assert.equal(wallet.lastPull.id,opening.id);
 assert.equal(opening.playerXpEarned,10*demonBanners.pro.xp);
 assert.equal((await read(a)).status,'claimed');
 const dailyHistory=await (await f.call('/api/game?view=gacha-history&source=daily',a)).json();
 assert.deepEqual(dailyHistory['gacha-history'].entries.map(entry=>[entry.id,entry.dailyRewardDay,entry.quantity,entry.keyCost]),[[opening.id,4,10,0]]);

 t.mock.timers.setTime(first.nextAt+6*dayMs);
 f.store(a.id,w=>{w.coins=1500;});
 assert.deepEqual((await read(a)).current,{day:5,coinPercent:30,coins:450});
 f.store(a.id,w=>{w.coins=1234.5;});
 const afterCoins=await collect(5,{coins:370.4});
 assert.equal(afterCoins.coins,1604.9);
 assert.equal((await read(a)).current.coins,370.4);
 // A save made by the original weekly calendar may only have the request receipt left.
 f.store(a.id,w=>{delete w.dailyRewards.receipts;});
 assert.equal((await read(a)).history[4].coins,370.4);
 t.mock.timers.setTime(first.nextAt+7*dayMs);
 await collect(6,{keys:25,gems:150});
 t.mock.timers.setTime(first.nextAt+8*dayMs);
 const final=await collect(7,{keys:30,gems:200});
 assert.equal(final.gems,starting.gems+600);
 assert.equal((await read(a)).next.day,8);
 assert.equal((await claim(8)).status,400);
 const advance=n=>t.mock.timers.setTime(first.nextAt+(n+1)*dayMs);
 advance(8);await collect(8,{keys:40});
 advance(9);await collect(9,{gems:1000});
 advance(10);await collect(10,{keys:50});
 advance(11);
 const {boost}=await import('../web/plaza/rates.js');
 const at=Date.now(),minute=60000;
 f.store(a.id,w=>{w.rhythm=[{id:'double',from:at-minute,until:at+minute}]});
 const eleven=await collect(11,{luck:3,minutes:30});
 assert.equal(boost(eleven,'luck',at+30*minute-1),3);
 assert.equal(boost(eleven,'luck',at+30*minute),2);
 assert.equal(boost(eleven,'luck',at+31*minute),1);
 advance(12);
 const chest=await (await claim(12)).json();
 assert.equal(chest.opening.banner,'standard');
 assert.equal(chest.opening.quantity,50);
 assert.equal(chest.opening.keyCost,0);
 assert.equal(chest.opening.dailyRewardDay,12);
 assert.equal((await claim(12)).status,400);
 advance(13);
 const regular=(await f.wallet(a)).demonKeys;
 const thirteen=await collect(13,{specialKeys:20});
 assert.equal(thirteen.specialKeys,20);
 assert.equal(thirteen.demonKeys,regular);
 advance(14);
 const fourteen=await collect(14,{keys:100,luck:2,minutes:30});
 assert.equal(fourteen.specialKeys,20);
 assert.equal(fourteen.demonKeys,regular+100);
 assert.equal(boost(fourteen,'luck'),2);
 assert.equal(boost(fourteen,'luck',Date.now()+30*minute),1);
 advance(15);
 assert.equal((await claim(15)).status,400);
 const done=await read(a);
 assert.equal(done.status,'complete');
 assert.deepEqual(done.history.map(reward=>reward.day),[1,2,3,4,5,6,7,8,9,10,11,12,13,14]);
 assert.deepEqual(done.history[4],{day:5,coins:370.4,coinPercent:30});
 assert.deepEqual(done.history[3],{day:4,draws:10});
 assert.equal(done.current,null);
 assert.equal(done.next,null);
 assert.equal((await claim(1)).status,400);
 f.sqlite.close();
});

test('Pro pity reaches Celestial+ at 50 draws and Secret+ at 200',async()=>{
 const catalogue=await demonCatalogue(pool);
 const floors={standard:['legendary','mythic'],special:['mythic','ancient'],pro:['celestial','secret']};
 for(const [id,[lower,upper]] of Object.entries(floors)){
  const rules=bannerGuarantees(id);
  assert.deepEqual(rules.map(goal=>[goal.limit,goal.rarity.id]),[[50,lower],[200,upper]]);
  assert.deepEqual(rules.map(goal=>goal.unlock),{standard:[10,14],special:[14,16],pro:[20,22]}[id]);
  const wallet={playerXp:playerXpAt(22),bonus:0,luck:0,demonBanner:{pity:{}}};
  const run=rollDemonBanner(id,200,wallet,{catalogue},()=>0);
  assert.deepEqual(run.guarantees,[[49,lower],[99,lower],[149,lower],[199,upper]].map(([draw,tier])=>({draw,tier})));
  for(const {draw,tier} of run.guarantees)assert.equal(cardRarity(run.rows[draw*5]).id,tier);
  assert.deepEqual(run.pity,{legendary:0,mythic:0});
  const regularHit=rollDemonBanner(id,1,{...wallet,demonBanner:{pity:{[id]:{legendary:9,mythic:11}}}},{catalogue},max=>max-1);
  assert.deepEqual(regularHit.guarantees,[]);
  assert.deepEqual(regularHit.pity,{legendary:0,mythic:0});
 }
 const locked={playerXp:playerXpAt(4),bonus:0,demonBanner:{pity:{special:{legendary:49,mythic:199}}}};
 const paused=rollDemonBanner('special',1,locked,{catalogue},()=>0);
 assert.deepEqual(paused.pity,{legendary:49,mythic:199});
 assert.deepEqual(paused.guarantees,[]);
});

test('Difficulty and rank-band odds match the saved draw, its focus, its guarantee and its finish',async()=>{
 const catalogue=await demonCatalogue(pool),wallet={playerXp:playerXpAt(28),luck:250,bonus:0};
 const target=catalogue.groups[4].find(row=>row[6]==='Extreme Demon');
 for(const id of ['standard','special','pro']){
  const prepared=await prepareDemonPull({banner:id,...(id==='special'?{targetId:target[0]}:{})},pool);
  const sheet=await bannerOddsBreakdown(pool,wallet,id,prepared.target?.[0]);
  for(const key of ['base','adjusted'])assert.ok(Math.abs(sheet.reduce((sum,row)=>sum+row[key],0)-100)<1e-9);
  assert.deepEqual(sheet.filter(row=>row.index===2).map(row=>row.category),['Insane','Easy Demon']);
  const legendary=sheet.filter(row=>row.index===4);
  assert.deepEqual(legendary.map(row=>row.category),['Insane Demon','Extreme Demon']);
  assert.ok(legendary[0].base>legendary[1].base&&legendary[0].base!==legendary[0].adjusted);
  if(id!=='pro'){
   assert.equal(Math.round(100/legendary[0].base),64);assert.equal(Math.round(100/legendary[1].base),300);
   assert.equal(Math.round(100/sheet.find(row=>row.index===5).base),465);
   assert.ok(sheet.slice(0,-1).every((row,i)=>!i||row.base<sheet[i-1].base));
  }
  assert.equal(sheet.at(-1).adjusted,100/(id==='pro'?40_000:90_000));
  const run=rollDemonBanner(id,1,wallet,{...prepared,selection:{card:target,finish:'holo'}},()=>0);
  const saved=orderedPull(JSON.parse(JSON.stringify(run))).find(card=>card.drawIndex===0);
  assert.match(saved.groupLabel,/#1500\+/);
  assert.ok(Math.abs(saved.basePercent-legendary[1].base*finishPercent('holo')/100)<1e-12);
  assert.ok(Math.abs(saved.rollPercent-legendary[1].adjusted*finishPercent('holo')/100)<1e-12);
  const peers=catalogue.buckets[4].pools.get('Extreme Demon').rows.length;
  assert.ok(Math.abs(saved.baseCardPercent-saved.basePercent/peers)<1e-12);
  assert.ok(Math.abs(saved.adjustedCardPercent-saved.rollPercent/peers*(id==='special'?20:1))<1e-12);
 }
 const nearGuarantee={...wallet,demonBanner:{pity:{standard:{legendary:49,mythic:0}}}};
 const run=rollDemonBanner('standard',1,nearGuarantee,{catalogue},()=>0);
 const seen=orderedPull(run).find(card=>card.drawIndex===0);
 assert.equal(cardRarity(seen.row).id,'legendary');
 assert.ok(seen.rollPercent>seen.basePercent*10);
 delete run.drawBaseGroupPercents;delete run.drawGroupPercents;
 assert.equal(orderedPull(run).find(card=>card.drawIndex===0).basePercent,undefined);
});

test('A retreat keeps earned bounties and counts actual HP damage across shields and overkill',async()=>{
 const rows=(await pool('Easy')).slice(0,4),random=()=>.5;
 const battle=makeBattle(rows,rows,1,random),wallet={battle,coins:0};
 battle.enemies[0].hp=3;battle.enemies[0].shield=1;
 playTurn(wallet,battle.id,0,'strike',0,0,random);
 assert.equal(battle.kills,1);assert.ok(battle.earned>0);assert.equal(wallet.coins,battle.earned);
 const contact=battle.events.filter(event=>Object.hasOwn(event,'absorbed'));
 assert.equal(contact.find(event=>event.side==='enemies').amount,3);
 assert.equal(contact.find(event=>event.side==='enemies').absorbed,1);
 for(const [side,total] of [['enemies','damageDealt'],['allies','damageTaken']]){
  assert.equal(battle[total],contact.filter(event=>event.side===side).reduce((sum,event)=>sum+event.amount,0));
 }
 const totals=battleDamageTotals(battle),coins=wallet.coins;
 playTurn(wallet,battle.id,1,'retreat',0,1,random);
 assert.deepEqual(battleDamageTotals(battle),totals);assert.equal(totals.damageLowerBound,false);
 assert.equal(battle.seq-1,1);assert.equal(wallet.coins,coins);assert.equal(arenaPlayerXp(battle),5);
 const old={...battle,damageDealt:undefined,damageTaken:undefined};
 assert.equal(battleDamageTotals(old).damageLowerBound,true);
});

test('Extended badges preserve paid stages and grant each new milestone once',()=>{
 const wallet=newWallet(),now=Date.now();
 for(const [id,stat,goals] of [['holo-binder','holos',[1,20,50,250,500]],['training-100','training',[50,200,500,1500,5000,8500,12500]],
  ['mine-100','mine',[3,10,25,50,75]]]){
  const stages=achievements.find(item=>item.id===id).stages;
  assert.deepEqual(stages.map(stage=>stage.goal),goals);
  assert.equal(stages[2].id,id);
  wallet.achievements??={};wallet.achievementRewards??={};wallet.achievementProgress??={};
  for(const stage of stages.slice(0,3)){wallet.achievements[stage.id]=42;wallet.achievementRewards[stage.id]=42;}
  wallet.achievementProgress[stat]=goals[4]-1;
  assert.ok(awardStages(wallet,{},now).some(stage=>stage.id===stages[3].id));
  assert.equal(wallet.achievements[stages[4].id],undefined);
  wallet.achievementProgress[stat]++;
  assert.ok(awardStages(wallet,{},now+1).some(stage=>stage.id===stages[4].id));
  assert.deepEqual(awardStages(wallet,{},now+2),[]);
  for(const stage of stages.slice(0,3))assert.equal(wallet.achievementRewards[stage.id],42);
 }
});

test('paid Pro banner draws can reach each advertised guarantee at its unlock level',async()=>{
 const f=fixture(),player=await f.open();
 const setup=level=>f.store(player.id,w=>{
  w.playerXp=playerXpAt(level);w.demonKeys=10;w.demonBanner.pity={pro:{legendary:49,mythic:199}};
 });
 const pull=()=>f.command(player,'demon.pull',{banner:'pro',quantity:1});
 setup(6);
 assert.equal((await pull()).status,400);
 for(const [level,rarity] of [[20,'celestial'],[22,'secret']]){
  setup(level);
  const res=await pull();
  assert.equal(res.status,200);
  assert.deepEqual((await res.json()).opening.guarantees,[{draw:0,tier:rarity}]);
 }
});

test('Open Max unlocks at level 7 for both packs and partial Demon Key draws',async()=>{
 const f=fixture(),player=await f.open();
 const setLevel=level=>f.store(player.id,w=>{w.playerXp=playerXpAt(level);w.coins=100000;w.demonKeys=23});
 for(const [action,args,count] of [['demon.pull',{banner:'standard',quantity:'max'},23],['pack.buy',{packId:'common',quantity:'max'},30]]){
  setLevel(6);
  const blocked=await f.command(player,action,args);
  assert.equal(blocked.status,400);assert.match((await blocked.json()).error,/Level 7/);
  assert.equal((await f.wallet(player)).pending,null);
  setLevel(7);
  const response=await f.command(player,action,args);
  assert.equal(response.status,200);
  const {wallet,opening}=await response.json();
  assert.equal(wallet.pending,null);
  assert.equal(opening.quantity,count);
  assert.equal(opening.opened,count);
 }
});

test('Boosted Impossible rates respect caps on regular, featured and pity banner slots',async()=>{
 const catalogue=await demonCatalogue(pool),level=playerXpAt(30);
 for(const banner of ['standard','special','pro']){
  const target=banner==='special'?catalogue.groups.at(-2)[0]:undefined;
  const oneIn=banner==='pro'?40_000:90_000,rate=100/oneIn;
  for(const due of [false,true]){
   const pity=due?{legendary:demonPity.legendary-1,mythic:demonPity.mythic-1}:{};
   const wallet={playerXp:level,luck:500,bonus:0,demonBanner:{pity:{[banner]:pity}}};
   const roll=offset=>rollDemonBanner(banner,1,wallet,{catalogue,target},n=>n>=8_000_000?n-n/oneIn+offset:n-1);
   const inside=roll(0);
   assert(inside.rows.every(row=>row[6]==='Impossible'));
   assert(inside.drawRarityPercents.every(percent=>percent===rate));
   assert(inside.drawPercents.every(percent=>Math.abs(percent-rate/10*finishPercent('standard')/100)<1e-12));
   assert(roll(-1).rows.every(row=>row[6]!=='Impossible'));
  }
 }
});

test('Demon banner groups, feature gates, key prices and pity are server-proven',async()=>{
 for(const level of [0,5,20,100,1000])for(const luck of [0,25,500,1_000_000]){
  const standard=bannerOdds('standard',level,{luck}),pro=bannerOdds('pro',level,{luck});
  assert.equal(standard.reduce((total,group)=>total+group.weight,0),72_000_000);
  assert.equal(pro.reduce((total,group)=>total+group.weight,0),72_000_000);
  const premium=standard.slice(4,-1).reduce((sum,tier)=>sum+tier.weight,0);
  if(10*premium+pro.at(-1).weight<=71_280_000){
   for(const tier of standard.slice(4,-1))assert.equal(pro[tier.index].weight,10*tier.weight);
  }else{
   assert.equal(pro.slice(4).reduce((sum,tier)=>sum+tier.weight,0),71_280_000);
   assert.ok(pro.every(tier=>tier.index<=dropAccess(level).rarity?tier.weight>0:tier.weight===0));
  }
  for(const [odds,base,cap] of [[standard,100_000,90_000],[pro,50_000,40_000]]){
   const rate=odds.at(-1).percent;
   if(level<28)assert.equal(rate,0);
   else if(!luck)assert.equal(rate,100/base);
   else assert.ok(rate>100/base&&rate<=100/cap);
  }
 }
 const catalogue=await demonCatalogue(pool);
 assert.equal(catalogue.groups.at(-1).length,10);
 const wallet={playerXp:0,bonus:90,luck:0,demonBanner:{pity:{standard:{legendary:demonPity.legendary-1,mythic:demonPity.mythic-1}}}};
 const paused=rollDemonBanner('standard',1,wallet,{catalogue},()=>0);
 assert.deepEqual(paused.guarantees,[]);
 assert.deepEqual(paused.pity,wallet.demonBanner.pity.standard);
 const certain=rollDemonBanner('standard',1,{...wallet,playerXp:playerXpAt(14)},{catalogue},()=>0);
 assert.equal(certain.rows.length,6);
 assert.equal(cardRarity(certain.rows[0]).id,'mythic');
 assert.deepEqual(certain.pity,{legendary:0,mythic:0});
 assert.deepEqual(certain.guarantees,[{draw:0,tier:'mythic'}]);
 const impossible=catalogue.groups.at(-1)[0];
 await assert.rejects(prepareDemonPull({banner:'special',targetId:impossible[0]},pool),/focus card/);
 const firstPool=catalogue.buckets[0].parts[0].rows,focused=firstPool.at(-1);
 const prepared=await prepareDemonPull({banner:'special',targetId:focused[0]},pool);
 assert.equal(rollDemonBanner('special',1,wallet,prepared,()=>0).rows[0][0],focused[0]);
 const fullWallet={...wallet,playerXp:playerXpAt(28),bonus:0};
 const natural=rollDemonBanner('special',1,fullWallet,{catalogue},cap=>cap===firstPool.length?cap-1:0);
 const target=rollDemonBanner('special',1,fullWallet,prepared,()=>0);
 assert.equal(natural.rows[0][0],focused[0]);
 const cardForFocusTicket=ticket=>rollDemonBanner('special',1,fullWallet,prepared,
  cap=>cap===firstPool.length?ticket:0).rows[0][0];
 assert.equal(cardForFocusTicket(19),focused[0]);
 assert.notEqual(cardForFocusTicket(20),focused[0]);
 assert.ok(Math.abs(target.drawPercents[0]/natural.drawPercents[0]-20)<1e-10);
 const apex=catalogue.groups.at(-2)[0];
 const apexChance=rollDemonBanner('special',1,fullWallet,{catalogue,selection:{card:apex}},()=>0).drawPercents[0];
 const featuredApex=rollDemonBanner('special',1,fullWallet,{catalogue,selection:{card:apex},target:apex},()=>0).drawPercents[0];
 assert.ok(Math.abs(featuredApex/apexChance-20)<1e-10);

 const f=fixture(),player=await f.open(),pull=(banner,quantity,id=crypto.randomUUID())=>f.command(player,'demon.pull',{banner,quantity},id);
 assert.equal((await pull('special',1)).status,400);
 assert.equal((await pull('pro',1)).status,400);
 assert.equal((await pull('standard',50)).status,400);
 assert.deepEqual(['standard','special','pro'].map(banner=>bannerPrice(banner,1)),[1,2,5]);
 const specialPlayer=await f.open('special-price-check');
 const specialPull=quantity=>f.command(specialPlayer,'demon.pull',{banner:'special',quantity});
 f.store(specialPlayer.id,w=>{w.playerXp=playerXpAt(7);w.demonKeys=1;});
 assert.equal((await specialPull(1)).status,400);
 for(const [quantity,keys,draws] of [[1,3,1],[10,21,10],[50,101,50],['max',25,12]]){
  f.store(specialPlayer.id,w=>{w.pending=null;w.demonKeys=keys;});
  const priorKeys=(await f.wallet(specialPlayer)).achievementKeysPaid||0;
  const response=await specialPull(quantity);
  assert.equal(response.status,200);
  const {wallet:after}=await response.json();
  assert.equal(after.pending,null);
  assert.equal(after.lastPull.quantity,draws);
  assert.equal(after.lastPull.keyCost,2*draws);
  assert.equal(after.demonKeys,1+(after.achievementKeysPaid||0)-priorKeys);
 }
 f.store(player.id,w=>{w.playerXp=playerXpAt(20);w.demonKeys=64;w.demonBanner.pity={standard:{legendary:40,mythic:50}};});
 const request=crypto.randomUUID();
 const paid=await Promise.all([pull('pro','max',request),pull('pro','max',request)]);
 const results=await Promise.all(paid.map(response=>response.json()));
 assert.deepEqual(results[0].opening,results[1].opening);
 const cubeReward=cubeRewardForAchievement('opened-packs:1');
 for(const {wallet:after,opening} of results){
  assert.equal(after.pending,null);
  assert.equal(opening.banner,'pro');
  assert.equal(opening.quantity,12);
  assert.equal(opening.keyCost,60);
  assert.equal(opening.rows.length,60);
  assert.equal(opening.playerXpEarned,60);
  assert.equal(after.demonKeys,4+after.achievementKeysPaid);
  assert.equal(after.demonKeysToClaim,undefined);
  assert.deepEqual(bannerPity(after,'standard'),{legendary:40,mythic:50});
  assert(ownsCube(after,cubeReward.id));
 }
 const saved=await f.wallet(player);
 assert.equal(saved.lastPull.id,results[0].opening.id);
 assert.equal((await f.command(player,'demon.keys.claim')).status,400);
});

test('achievement keys from an existing wallet are added automatically on refresh once',async()=>{
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.demonKeys=20;w.demonKeysToClaim=9});
 const responses=await Promise.all([f.call('/api/game',player),f.call('/api/game',player)]);
 const data=await Promise.all(responses.map(response=>response.json()));
 for(const {wallet} of data){
  assert.equal(wallet.demonKeys,29);
  assert.equal(wallet.demonKeysToClaim,undefined);
  assert.equal(wallet.achievementKeysPaid,9);
 }
 assert.deepEqual(data.map(result=>result.achievementKeysReleased||0).sort(),[0,9]);
});

test('30 shared packs refill in one online minute or ten offline minutes without doubling across tabs',async t=>{
 const start=Date.now();
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),player=await f.open(),another=await f.open(),tab=crypto.randomUUID(),otherTab=crypto.randomUUID();
 const balance=10_000_000;
 f.store(player.id,w=>{w.coins=balance;w.playerXp=playerXpAt(featureLevel('bulk'));});
 const buy=(packId,quantity)=>f.command(player,'pack.buy',{packId,quantity,presence:tab});
 async function presence(tab,visible,elapsed){
  t.mock.timers.setTime(start+elapsed);
  assert.equal((await f.call('/api/game?view=pack-presence',{...player,body:{tab,visible}})).status,200);
 }
 const [common,uncommon]=packs;
 assert.equal(packStockLimit,30);
 for(const count of [31,99,100])assert.equal((await buy('common',count)).status,400);
 const first=(await (await buy('common',25)).json()).wallet;
 assert.equal(first.lastPull.quantity,25);assert.equal(first.packStock.quantity,5);
 assert.equal(first.coins,balance-25*common.price);
 assert.equal(first.pending,null);
 assert.equal((await buy('uncommon',6)).status,400);
 const second=(await (await buy('uncommon','max')).json()).wallet;
 assert.equal(second.lastPull.quantity,5);assert.equal(second.lastPull.rows.length,20);
 assert.equal(second.coins,first.coins-5*uncommon.price);
 assert.equal(second.packStock.quantity,0);
 assert.equal(second.pending,null);
 assert.equal(second.lastPull.playerXpCappedPacks||0,0);
 assert.equal(packAvailability(await f.wallet(another),start).quantity,30);
 await presence(tab,true,25_000);
 await presence(otherTab,true,35_000);
 await presence(tab,false,49_000);
 t.mock.timers.setTime(start+packRestockMs-1);
 assert.equal((await buy('common',1)).status,400);
 assert.equal(packAvailability(await f.wallet(player)).quantity,0);
 await presence(otherTab,false,packRestockMs);
 assert.deepEqual(packAvailability(await f.wallet(player)),{quantity:1,nextAt:start+packRestockMs+offlinePackRestockMs});
 t.mock.timers.setTime(start+packRestockMs+offlinePackRestockMs-1);
 assert.equal(packAvailability(await f.wallet(player)).quantity,1);
 t.mock.timers.setTime(start+packRestockMs+offlinePackRestockMs);
 assert.equal(packAvailability(await f.wallet(player)).quantity,2);
 t.mock.timers.setTime(start+100*offlinePackRestockMs);
 assert.deepEqual(packAvailability(await f.wallet(player)),{quantity:30,nextAt:0});
 const full=(await (await buy('common',30)).json()).wallet;
 assert.equal(full.lastPull.quantity,30);
 assert.equal(full.pending,null);
 // A previously paid opening still accepts the old quantity at its final step.
 const oldCard=(await pool('Auto'))[0],oldId=crypto.randomUUID();
 f.store(player.id,w=>{w.pending={id:oldId,packId:'common',packOddsVersion:4,quantity:100,opened:99,rows:Array(500).fill(oldCard)};});
 assert.equal((await f.command(player,'pack.advance',{id:oldId,opened:100})).status,200);
 assert.equal((await f.wallet(player)).lastPull.rows.length,500);
});

test('Older shared and per-tier stock migrates to the current limit and keeps refill progress',()=>{
 const start=3_600_000,rate=offlinePackRestockMs;
 const tier=quantity=>({quantity,nextAt:start+3*packRestockMs,interval:3*packRestockMs});
 const wallet={packStock:{common:tier(0),uncommon:tier(0),rare:tier(0),'super-rare':tier(0),epic:tier(15)}};
 assert.deepEqual(packAvailability(wallet,start),{quantity:15,nextAt:start+rate});
 assert.deepEqual(packAvailability(wallet,start+rate-1),{quantity:15,nextAt:start+rate});
 assert.deepEqual(packAvailability(wallet,start+rate),{quantity:16,nextAt:start+2*rate});
 assert.deepEqual(packAvailability(wallet,start+15*rate),{quantity:30,nextAt:0});
 const partial={packStock:{version:2,quantity:12,at:start,progress:rate/2,leases:{}}};
 assert.deepEqual(packAvailability(partial,start),{quantity:12,nextAt:start+rate/2});
 const shared={packStock:{quantity:4,nextAt:start+packRestockMs}};
 assert.deepEqual(packAvailability(shared,start+2*rate),{quantity:6,nextAt:start+3*rate});
 assert.deepEqual(packAvailability({packStock:{quantity:145,nextAt:start+packRestockMs}},start),{quantity:30,nextAt:0});
 assert.deepEqual(packAvailability({packStock:{version:2,quantity:99,at:start,progress:0,leases:{}}},start),{quantity:30,nextAt:0});
});

test('Special banner picker browses every eligible level without exposing hidden levels',async()=>{
 const f=fixture(),player=await f.open();
 const browse=async params=>{
  const response=await f.call('/api/game?'+new URLSearchParams({view:'demon-featured-levels',...params}),player);
  assert.equal(response.status,200);
  return response.json();
 };
 const first=await browse({}),second=await browse({page:'2'});
 const eligible=new Set((await Promise.all(difficulties.slice(0,5).map(pool))).flat().map(row=>row[0]));
 assert.equal(first.total,eligible.size);
 assert.equal(first.page,1);
 assert.equal(second.page,2);
 assert.equal(second.start,first.rows.length);
 assert(first.rows.every(row=>eligible.has(row[0])&&!second.rows.some(other=>row[0]===other[0])));
 const named=await browse({q:'Dark Paradise',category:'Easy'});
 assert(named.rows.some(row=>row[1]==='Dark Paradise'));
 assert(named.rows.every(row=>row[6]==='Easy'));
 assert.deepEqual((await browse({q:'11280109'})).rows,[]);
 assert.deepEqual((await browse({category:'Impossible',impossible:'1'})).rows,[]);
 assert.deepEqual((await browse({category:'Easy Demon'})).rows,[]);
 f.store(player.id,w=>{w.playerXp=playerXpAt(14);});
 const ranked=await browse({category:'Extreme Demon'});
 assert.ok(ranked.rows.length);
 assert.ok(ranked.rows.every(row=>!row[10]||row[10]>=800));
 const top=(await pool('Extreme Demon')).find(row=>row[10]===1);
 assert.equal((await f.command(player,'demon.pull',{banner:'special',targetId:top[0],quantity:1})).status,400);
 f.store(player.id,w=>{w.playerXp=playerXpAt(24);});
 assert.ok((await browse({category:'Extreme Demon'})).total>ranked.total);
});

test('Difficulty caps apply to refocused banner and coin rolls at every unlock threshold',async()=>{
 const catalogue=await demonCatalogue(pool);
 const pools=await Promise.all([...difficulties,'Impossible'].map(pool));
 const milestones=[[0,1],[2,2],[4,2],[6,3],[8,3],[10,4],[12,4],[14,5],[16,6],[18,7],[20,8],[22,9],[24,11],[28,12]];
 for(let level=0;level<=28;level++){
  const [milestone,maximum]=milestones.findLast(([at])=>at<=level);
  const access=dropAccess(level),wallet={playerXp:playerXpAt(level),luck:500,bonus:0};
  assert.equal(access.level,milestone);
  assert.equal(access.rarity,maximum);
  assert.equal(bannerOdds('standard',level).findLast(tier=>tier.weight>0).index,maximum);
  for(const pack of packs){
   const odds=oddsFor(pack,wallet.luck,{playerLevel:level});
   assert.equal(odds.reduce((sum,{weight})=>sum+weight,0),pack.id==="godly"?9_000_000:1_000_000);
   assert.ok(odds.every(({weight},i)=>i<=access.tier||!weight));
   const result=rollPacks(pack,1,wallet,pools,range=>range-1);
   assert.ok(result.rows.every(row=>dropEligible(row,access)&&cardRarity(row,row[10]||0).index<=maximum));
   assert.equal(result.playerLevelAtPurchase,level);
  }
  for(const banner of ['standard','special','pro']){
   const result=rollDemonBanner(banner,1,wallet,{catalogue},range=>range-1);
   assert.ok(result.rows.every(row=>dropEligible(row,access)&&cardRarity(row,row[10]||0).index<=maximum));
  }
 }
 const highRank=[0,0,0,0,0,0,'Extreme Demon',0,0,0,1];
 const insane=pools[9][0];
 assert.equal(dropEligible(insane,dropAccess(5)),false);
 assert.equal(dropEligible(insane,dropAccess(9)),false);
 assert.equal(dropEligible(insane,dropAccess(10)),true);
 assert.equal(dropEligible(insane,dropAccess(5,10)),true);
 assert.equal(oddsFor(packs.at(-1),0,{playerLevel:5})[9].weight,0);
 assert.ok(oddsFor(packs.at(-1),0,{playerLevel:5,version:10})[9].weight>0);
 assert.equal(dropEligible(highRank,dropAccess(23)),false);
 assert.equal(dropEligible(highRank,dropAccess(24)),true);
 assert.equal(dropEligible(highRank,dropAccess(9,7)),true);
 assert.equal(dropEligible(highRank,dropAccess(13,6)),false);
 assert.equal(dropEligible(pools.at(-1)[0],dropAccess(27)),false);
 assert.equal(dropEligible(pools.at(-1)[0],dropAccess(28)),true);
 assert.match(dropAccessSummary(27),/Level 28 unlocks Impossible/);
});

test('New unlocks ease into the banner table and share consistent draw and quote odds',async()=>{
 const catalogue=await demonCatalogue(pool);
 for(const id of ['standard','special','pro'])for(const luck of [0,400]){
  const rate=level=>bannerOdds(id,level,{luck})[4].percent;
  assert.equal(rate(9),0);
  for(let level=10;level<=14;level++)assert.ok(rate(level)>rate(level-1));
  assert.ok(rate(10)<rate(28)*.1);
  assert.ok(rate(13)<rate(28)*.65);
 }
 const wallet={playerXp:playerXpAt(12),luck:120,bonus:0};
 const sheet=await bannerOddsBreakdown(pool,wallet,'standard');
 const legendary=sheet.filter(row=>row.index===4);
 const weights=bannerOdds('standard',12,{luck:wallet.luck});
 assert.deepEqual(legendary.map(row=>row.category),['Insane Demon','Extreme Demon']);
 assert.ok(Math.abs(legendary.reduce((total,row)=>total+row.adjusted,0)-weights[4].percent)<1e-10);
 assert.ok(legendary[1].adjusted<legendary[0].adjusted*.08);
 const opening=rollDemonBanner('standard',1,wallet,{catalogue},n=>n-1);
 assert.equal(opening.rows[0][6],'Extreme Demon');
 assert.equal(opening.drawGroupPercents[0],legendary[1].adjusted);
});

test('Coin packs hold back new difficulty and rank odds while preserving saved openings',async()=>{
 const pools=await Promise.all([...difficulties,'Impossible'].map(pool));
 const pack=packs.find(pack=>pack.id==='epic');
 const quote=(playerLevel,version)=>oddsFor(pack,0,{playerLevel,version})[8].percent;
 assert.deepEqual([7,8,9,10,11,12,28].map(level=>quote(level)),[0,.004,.0088,.0168,.0272,.04,.04]);
 const oldPercent=quote(8,11);
 assert.ok(oldPercent>quote(8));
 const opening=rollPacks(pack,1,{playerXp:playerXpAt(8),luck:0,bonus:0},pools,n=>n-1);
 assert.equal(opening.rows[0][6],'Hard Demon');
 assert.equal(opening.drawDifficultyPercents[0],quote(8));
 const saved=orderedPull({...opening,packOddsVersion:11,drawDifficultyPercents:undefined});
 assert.equal(saved[0].difficultyPercent,oldPercent);

 const ancient=packs.find(pack=>pack.id==='mythic'),ranks=pools[10],tier=oddsFor(ancient,0,{playerLevel:20})[10].percent;
 const rankRate=(rank,level)=>extremeOdds(rank,extremeTable(ranks,undefined,level),tier);
 assert.equal(rankRate(75,20),0);
 assert.ok(rankRate(76,20)>0&&rankRate(76,20)<rankRate(76,24));
 assert.ok(rankRate(1,24)>0&&rankRate(1,24)<rankRate(1,28));
 const run=rollPacks(ancient,1,{playerXp:playerXpAt(20),luck:0,bonus:0},pools,
  n=>n===1_000_000?n-1:n===10_000?n-1:0);
 assert.ok(run.rows[0][10]>=76);
 assert.ok(Math.abs(orderedPull(run)[0].percent-rankRate(run.rows[0][10],20))<1e-12);
});

test('Banner previews cover ten difficulties and use eligible levels with art',async()=>{
 const f=fixture(),player=await f.open(),categories=difficulties.slice(1);
 const previews=async level=>{
  f.store(player.id,w=>{w.playerXp=playerXpAt(level);});
  const response=await f.call('/api/game?view=banner-levels',player);
  assert.equal(response.status,200);
  const groups=(await response.json())['banner-levels'];
  assert.equal(groups.length,10);
  return groups;
 };
 const starter=await previews(0),restricted=await previews(14),complete=await previews(24);
 assert.ok(starter.slice(0,4).every(group=>group.length));
 assert.ok(starter.slice(4).every(group=>!group.length));
 assert.ok(complete.every(group=>group.length));
 const catalogue=await demonCatalogue(pool),extremes=restricted.at(-1);
 assert.ok(extremes.length&&extremes.length<complete.at(-1).length);
 assert.ok(extremes.every(({id})=>dropEligible(catalogue.levels.get(id),dropAccess(14))));
 for(const [index,group] of complete.entries()){
  for(const {id,name,standardWeight,proWeight} of group){
   const row=catalogue.levels.get(id);
   assert.equal(row[6],categories[index]);
   assert.equal(row[1],name);
   assert.ok(standardWeight>0&&proWeight>0);
   if(cardRarity(row).index>=4)assert.ok(Math.abs(proWeight/standardWeight-10)<1e-8);
   const art=new URL('../web/assets/shots/'+id,import.meta.url);
   assert.ok(['.webp','.avif'].some(extension=>fs.existsSync(new URL(art.href+extension))));
  }
 }
});

test('Rare cutscene preferences save per player and filter by the minimum reveal tier',async()=>{
 const f=fixture(),player=await f.open(),other=await f.open();
 const legacy=await f.wallet(player);
 for(const tier of rareTiers){
  assert.equal(revealTier(100/tier.n,legacy.rareRevealMinimum),tier);
  assert.equal(revealTier(100/tier.n,tier.effect),tier);
  assert.equal(revealTier(101/tier.n,tier.effect),null);
  assert.equal(revealTier(100/tier.n,'off'),null);
 }
 assert.equal((await f.command(player,'settings.rare-reveal',{minimum:'eclipse'})).status,200);
 assert.equal((await f.wallet(player)).rareRevealMinimum,'eclipse');
 assert.equal(revealTier(100/432_755,'eclipse'),null);
 assert.equal(revealTier(100/510_000,'eclipse').effect,'eclipse');
 assert.equal((await f.command(player,'settings.rare-reveal',{minimum:'off'})).status,200);
 assert.equal((await f.wallet(player)).rareRevealMinimum,'off');
 assert.equal((await f.command(player,'settings.rare-reveal',{minimum:'ancient'})).status,400);
 assert.equal((await f.wallet(player)).rareRevealMinimum,'off');
 assert.equal((await f.wallet(other)).rareRevealMinimum,undefined);
});

test('Owner-only Gacha testing saves the chosen card and finish through the regular opening',async t=>{
 const regular=fixture(),member=await regular.open();
 const search=(f,user,query='')=>f.call('/api/game?view=admin-gacha-levels'+query,user);
 assert.equal((await search(regular,member)).status,403);
 const hidden=2100000001;
 assert.deepEqual(await (await regular.call('/api/game?view=demon-targets&q='+hidden,member)).json(),{rows:[]});
 assert.equal((await regular.command(member,'admin.gacha.open',{banner:'pro',levelId:hidden,finish:'antimatter'})).status,403);
 const discord='123456789012345678',f=fixture({discordUser:discord,adminDiscordId:discord}),owner=await f.open();
 const {rows,total}=await (await search(f,owner,'&category=Impossible')).json();
 assert.equal(total,10);
 const chosen=rows.at(-1),levelId=chosen[0];
 assert.deepEqual((await (await search(f,owner,'&q='+levelId)).json()).rows,[chosen]);
 const firstPage=await (await search(f,owner)).json();
 const secondPage=await (await search(f,owner,'&page=2')).json();
 assert.ok(firstPage.total>24&&firstPage.rows.every(row=>secondPage.rows.every(other=>row[0]!==other[0])));
 const pity={standard:{legendary:17,mythic:53},pro:{legendary:7,mythic:13}};
 f.store(owner.id,w=>{w.demonBanner.pity=pity;});
 for(const invalid of [{levelId:999},{category:'Easy'},{finish:'rainbow'},{finish:['holo']}]){
  assert.equal((await f.command(owner,'admin.gacha.open',{banner:'pro',levelId,...invalid})).status,400);
 }
 assert.equal((await f.wallet(owner)).pending,null);

 f.store(owner.id,w=>{w.playerXp=playerXpAt(27)});
 assert.equal((await f.command(owner,'admin.gacha.open',{banner:'standard',levelId})).status,400);
 assert.equal((await f.command(owner,'admin.gacha.open',{banner:'standard',category:'Impossible'})).status,400);
 f.store(owner.id,w=>{w.playerXp=playerXpAt(28)});

 // The base banner rolls Holo Auto cards. A selected card must replace just the first slot.
 t.mock.method(crypto,'getRandomValues',array=>{array.fill(0);return array});
 for(const [i,[banner,finish]] of [['standard','standard'],['special','holo'],['pro','antimatter']].entries()){
  const before=await f.wallet(owner);
  const payload={banner,levelId,finish},request=crypto.randomUUID();
  const response=await f.command(owner,'admin.gacha.open',payload,request);
  assert.equal(response.status,200);
  const {wallet:{pending,demonKeys,demonBanner,achievementKeysPaid},opening:pull}=await response.json();
  assert.equal(pending,null);
  assert.equal(pull.banner,banner);
  assert.equal(pull.adminTest,true);
  assert.equal(pull.opened,1);
  assert.equal(pull.keyCost,0);
  assert.equal(pull.rows.length,5);
  assert.deepEqual(pull.rows[0],chosen);
  assert.ok(pull.rows.slice(1).every(row=>row[6]==='Auto'));
  assert.ok(pull.drawPercents[0]>0&&pull.drawPercents[0]<.021);
  assert.equal(pull.holos.includes(0),finish==='holo');
  assert.equal(pull.antimatters.includes(0),finish==='antimatter');
  assert.equal(demonKeys,before.demonKeys+(achievementKeysPaid||0)-(before.achievementKeysPaid||0));
  assert.deepEqual(demonBanner.pity,pity);
  assert.equal((await f.wallet(owner)).lastPull.id,pull.id);
  const duplicate=await (await f.command(owner,'admin.gacha.open',payload,request)).json();
  assert.equal(duplicate.opening.id,pull.id);
  const {cards}=await (await f.call('/api/game?view=cards',owner)).json();
  const card=cards.find(item=>item.id===levelId);
  assert.deepEqual([card.copies,card.holoCopies,card.antimatterCopies],[i+1,Number(i>0),Number(i>1)]);
  assert.equal(cards.reduce((sum,item)=>sum+item.copies,0),(i+1)*5);
  const advance=await f.command(owner,'pack.advance',{id:pull.id,opened:1});
  assert.equal(advance.status,200);
  const {wallet:after}=await advance.json();
  assert.equal(after.pending,null);
  assert.equal(after.lastPull.id,pull.id);
  assert.equal(after.lastPull.playerXpEarned,undefined);
  assert.equal(after.packXpOpenings,undefined);
  assert.equal(after.achievementProgress?.packs||0,0);
  assert.deepEqual(after.demonBanner.pity,pity);
 }
 assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS n FROM game_card_editions').get().n,0);
 assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS n FROM game_gacha_announcements').get().n,0);
 assert.equal(f.sqlite.prepare('SELECT leaderboard_excluded FROM game_profiles WHERE player_id=?').get(owner.id).leaderboard_excluded,1);
 // The ordinary endpoint cannot set a result, even for the test owner.
 const paid=await regular.command(member,'demon.pull',{banner:'standard',quantity:1,levelId,finish:'antimatter'});
 assert.equal(paid.status,200);
 const {opening:regularPull}=await paid.json();
 assert.ok(regularPull.rows.every(row=>row[0]!==levelId));
 assert.equal(regularPull.adminTest,undefined);
 assert.deepEqual(regularPull.antimatters,[]);
});

test('owner card commands grant the complete catalog once and max levels on existing copies',async t=>{
 const discord='123456789012345678',f=fixture({discordUser:discord,adminDiscordId:discord});
 const other=fixture({discordUser:'123456789012345679',adminDiscordId:discord});
 t.after(()=>{f.sqlite.close();other.sqlite.close();});
 const owner=await f.open(),member=await other.open();
 const grant='admin.cards.grant',max='admin.cards.max';
 for(const action of [grant,max]){
  assert.equal((await other.command(member,action)).status,403);
  assert.equal((await f.command(owner,action,{playerId:member.id})).status,400);
 }
 const empty=await (await f.command(owner,max)).json();
 assert.deepEqual(empty.result,{maxed:0,total:0});
 const catalogue=new Map((await Promise.all([...difficulties,'Impossible'].map(pool))).flat().map(row=>[row[0],row]));
 const ranked=catalogue.get(149992717),auto=(await pool('Auto'))[0];
 const card={id:ranked[0],row:ranked,copies:1_000_002,holoCopies:1,antimatterCopies:1,
  leadCopy:'holo:s13',serials:{holo:[13]},prints:{'standard:u1':{condition:1,training:{xp:80,saw:7}}}};
 const saveCard=f.sqlite.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?)');
 saveCard.run(owner.id,card.id,JSON.stringify(card));
 saveCard.run(owner.id,auto[0],JSON.stringify({id:auto[0],row:auto,copies:0,indexReward:15}));
 f.store(owner.id,w=>{w.training={[card.id]:{xp:25,spike:3}};});
 const requestId=crypto.randomUUID();
 const grants=await Promise.all([f.command(owner,grant,{},requestId),f.command(owner,grant,{},requestId)]);
 for(const response of grants){
  assert.equal(response.status,200);
  const {result,wallet,opening}=await response.json();
  assert.deepEqual(result,{granted:catalogue.size-1,total:catalogue.size});
  assert.equal(wallet.lastPull,undefined);
  assert.equal(opening,undefined);
 }
 const loadCards=async()=>(await (await f.call('/api/game?view=cards',owner)).json()).cards;
 const granted=await loadCards();
 assert.deepEqual(new Set(granted.map(c=>c.id)),new Set(catalogue.keys()));
 assert.deepEqual(granted.find(c=>c.id===card.id),card);
 assert.equal(granted.find(c=>c.id===auto[0]).indexReward,15);
 assert.equal(granted.find(c=>c.id===2100000001).copies,1);
 assert.equal((await (await f.command(owner,grant)).json()).result.granted,0);
 assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS n FROM game_card_editions').get().n,0);
 assert.equal(f.sqlite.prepare('SELECT leaderboard_excluded FROM game_profiles WHERE player_id=?').get(owner.id).leaderboard_excluded,1);

 const response=await f.command(owner,max);
 assert.equal(response.status,200);
 const {result,wallet}=await response.json();
 assert.deepEqual(result,{maxed:catalogue.size,total:catalogue.size});
 const {copyProgress,chooseCopy,receiveCopies,takeCopies,leadCopy}=await import('../web/card-copies.js');
 const cards=await loadCards();
 for(const c of cards)assert.equal(cardGrowth(copyProgress(c,wallet,leadCopy(c)),c.row[6]).maxed,true);
 const existing=cards.find(c=>c.id===card.id);
 assert.equal(existing.prints['standard:u1'].condition,1);
 assert.equal(copyProgress(existing,wallet,'standard:u1').saw,7);
 assert.equal(copyProgress(existing,wallet,'holo:s13').spike,3);
 const xp=xpAt(cardLevelCap('Extreme Demon'));
 assert.equal(copyProgress(existing,wallet,'standard:u1000000').xp,xp);
 assert.equal(copyProgress(existing,wallet,'antimatter:u1').xp,xp);
 assert.equal(Object.keys(existing.prints).length,1,'large stacks keep compact training data');
 assert.equal((await (await f.command(owner,max)).json()).result.maxed,0);

 chooseCopy(existing,wallet,'standard:u1000000');
 assert.equal(wallet.training[card.id].xp,xp);
 receiveCopies(existing,wallet,'standard',[],[],1);
 assert.equal(copyProgress(existing,wallet,'standard:u1000001'),undefined);
 takeCopies(existing,wallet,'standard',1,{keys:['standard:u1000000']});
 assert.equal(wallet.training[card.id].xp,xp);
});

test('Exotic and higher editions mint unique serials across simultaneous pulls, merges and retries',async t=>{
 const f=fixture(),a=await f.open('serial-player-a'),b=await f.open('serial-player-b');
 const godly=packs.find(pack=>pack.id==='godly');
 for(const {id} of [a,b])f.store(id,w=>{w.playerXp=playerXpAt(30);w.coins=godly.price;});
 const extremeTicket=oddsFor(godly,0,{playerLevel:30}).slice(0,10).reduce((sum,tier)=>sum+tier.weight,0);
 let coinRolls=0;
 t.mock.method(crypto,'getRandomValues',array=>{
  array.fill(array instanceof Uint32Array&&coinRolls++%3===0?extremeTicket:0);
  return array;
 });
 const action={packId:godly.id,quantity:1},requestId=crypto.randomUUID();
 const responses=await Promise.all([f.command(a,'pack.buy',action,requestId),f.command(b,'pack.buy',action)]);
 assert(responses.every(r=>r.status===200));
 const [first,second]=await Promise.all(responses.map(r=>r.json()));
 const {opening:pending}=first,levelId=pending.rows[0][0];
 assert.equal(cardRarity(pending.rows[0]).id,'apex');
 assert(pending.rows.every(row=>row[0]===levelId)&&second.opening.rows.every(row=>row[0]===levelId));
 const all=[...Object.values(pending.serials),...Object.values(second.opening.serials)].sort((x,y)=>x-y);
 assert.deepEqual(all,[1,2,3,4,5,6,7,8]);
 const retry=await (await f.command(a,'pack.buy',action,requestId)).json();
 assert.deepEqual(retry.opening.serials,pending.serials);
 const {cards}=await (await f.call('/api/game?view=cards',a)).json();
 assert.deepEqual(cards[0].serials.holo,Object.values(pending.serials));
 assert.equal(f.sqlite.prepare('SELECT last_number FROM game_card_editions WHERE level_id=? AND finish=?').get(levelId,'holo').last_number,8);

 await f.command(a,'pack.advance',{id:pending.id,opened:1});
 const next=(await pool('Extreme Demon')).find(row=>row[10]===2);
 f.addCards(a.id,[next]);
 const merged=await f.command(a,'card.merge',{id:next[0],expectedCopies:2,pairs:1});
 assert.equal(merged.status,200);
 const {serial,gems}=(await merged.json()).wallet.lastMerge;
 assert.equal(serial,1);
 assert.equal(gems,3);
 const after=await (await f.call('/api/game?view=cards',a)).json();
 assert.deepEqual(after.cards.find(card=>card.id===levelId).serials.standard,[1]);

 const discord='123456789012345678',admin=fixture({discordUser:discord,adminDiscordId:discord}),owner=await admin.open();
 admin.store(owner.id,w=>{w.playerXp=playerXpAt(30);w.coins=godly.price;});
 coinRolls=0;
 const ownerPull=await admin.command(owner,'pack.buy',action);
 assert.equal(ownerPull.status,200);
 assert.equal((await ownerPull.json()).opening.serials,undefined);
 assert.equal(admin.sqlite.prepare('SELECT COUNT(*) AS n FROM game_card_editions').get().n,0);
});

test('first physical entry claims an empty home and competing or repeated arrivals keep that resident',async()=>{
 const f=fixture(),p=await f.open(),now=Date.now();
 f.store(p.id,w=>{
  w.playerXp=playerXpAt(9);
  w.kingdom={houses:[{id:'a',x:7,z:6,rotation:0},{id:'b',x:-7,z:6,rotation:0}],visitorSchedule:[now-2000]};
 });
 const enter=(houseId,resident)=>f.command(p,'kingdom.house.enter',{houseId,resident}).then(r=>r.json());
 const attempts=await Promise.all([enter('a','visitor:0'),enter('a','cube')]);
 assert.equal(attempts.filter(r=>r.result.claimed).length,1);
 const first=(await f.wallet(p)).kingdom.houses[0].resident;
 assert.equal((await enter('b',first)).result.claimed,false);
 assert.equal((await enter('a',first)).result.claimed,false);
 assert.equal((await f.command(p,'kingdom.house.enter',{houseId:'b',resident:'visitor:17'})).status,400);
 assert.equal((await f.wallet(p)).kingdom.houses[0].resident,first);
});

test('a computer counts only played time, breaks offline, preserves its replay and charges one repair',async t=>{
 const start=Date.now();t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),p=await f.open(),houseId='desk';
 f.store(p.id,w=>{
  w.coins=50_000;w.gems=12;w.playerXp=playerXpAt(10);
  w.kingdom={mana:100,houses:[{id:houseId,level:1,x:7,z:7,rotation:0,resident:'cube'}]};
 });
 const act=(action,args={},key)=>f.command(p,'kingdom.'+action,{houseId,...args},key);
 const placed=await (await act('computer.place',{cell:0})).json();
 const site=placed.wallet.kingdom.houses[0].computer.construction;
 assert.equal(site.endsAt-site.startedAt,100_000);
 assert.equal((await act('building.skip',{kind:'computer',id:houseId,startedAt:site.startedAt+1,maxGems:10})).status,400);
 const quote={kind:'computer',id:houseId,startedAt:site.startedAt,maxGems:10},skipId=crypto.randomUUID();
 assert.equal((await act('building.skip',{...quote,maxGems:9})).status,400);
 assert.equal((await f.wallet(p)).gems,12);
 await Promise.all([act('building.skip',quote,skipId),act('building.skip',quote,skipId)]);
 assert.equal((await f.wallet(p)).gems,2);
 // Put the saved next successful draw at the first ten-minute mark; use only ordinary player commands after this.
 f.store(p.id,w=>{w.kingdom.houses[0].computer.safeMs=600_000;});
 const play=playing=>act('computer.play',{resident:'cube',playing});
 await play(true);t.mock.timers.setTime(start+250_000);await play(false);
 t.mock.timers.setTime(start+6_250_000);let saved=await f.wallet(p);
 assert.equal(saved.kingdom.houses[0].computer.safeMs,350_000);
 await play(true);await play(true);
 t.mock.timers.setTime(start+6_600_000+3600_000);
 saved=await f.wallet(p);
 const pc=saved.kingdom.houses[0].computer,event=pc.broken;
 assert.equal(event.at,start+6_600_000);assert.ok(['keyboard','screen'].includes(event.damage));
 assert.equal(event.resident,'cube');assert.equal(event.actor,'cube:01');assert.equal(pc.playing,false);
 assert.equal(pc.stored,1);assert.equal(pc.safeMs,0);
 assert.deepEqual((await f.wallet(p)).kingdom.houses[0].computer.broken,event);
 assert.equal((await play(true)).status,400);
 assert.equal((await (await act('computer.collect')).json()).result.earned,1);
 const key=crypto.randomUUID();
 for(const res of await Promise.all([act('computer.repair',{at:event.at},key),act('computer.repair',{at:event.at},key)])){
  const {wallet}=await res.json();assert.equal(wallet.coins,14_000);assert.equal(wallet.kingdom.mana,28);
  assert.equal(wallet.kingdom.houses[0].computer.broken,undefined);
 }
 assert.equal((await act('computer.repair',{at:event.at})).status,400);
 assert.equal((await play(true)).status,200);
});

test('extra legacy forges and campfires retain investment in storage and campfire upgrades follow tower limits',async t=>{
 const start=Date.now();t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),p=await f.open();
 f.store(p.id,w=>{
  w.coins=100_000;w.playerXp=playerXpAt(15);w.gems=65;
  w.kingdom={towerLevel:1,mana:900,forges:['f1','f2'].map((id,i)=>({id,kind:'forge',price:18_000,collectedAt:start-150_000,x:6,z:i?7:-7,rotation:0})),
   campfires:[{id:'c',kind:'campfire',price:2500,x:-7,z:7,rotation:0}]};
 });
 const cmd=(name,args)=>f.command(p,'kingdom.'+name,args);
 let saved=await f.wallet(p);
 assert.equal(saved.kingdom.forges.length,1);assert.equal(saved.kingdom.campfires.length,0);
 assert.equal(saved.kingdom.storage.find(x=>x.id==='f2').storedMana,15);
 assert.equal((await cmd('building.place',{id:'f2',mode:'restore',x:6,z:7,rotation:0})).status,400);
 f.store(p.id,w=>{w.kingdom.towerLevel=2;});
 assert.equal((await cmd('building.place',{id:'c',mode:'restore',x:-7,z:7,rotation:0})).status,200);
 for(const level of [1,2,3]){
  if(level>1){
   assert.equal((await cmd('campfire.upgrade',{id:'c',level})).status,400);
   f.store(p.id,w=>{w.kingdom.towerLevel=level+1;});
  }
  const res=await (await cmd('campfire.upgrade',{id:'c',level})).json();
  const site=res.result.campfire.construction;
  assert.equal((await cmd('building.skip',{id:'c',kind:'campfire',startedAt:site.startedAt,maxGems:[10,20,35][level-1]})).status,200);
 }
 saved=await f.wallet(p);assert.equal(saved.gems,0);assert.equal(saved.kingdom.campfires[0].level,4);
 assert.equal((await cmd('building.place',{id:'f2',mode:'restore',x:6,z:7,rotation:0})).status,200);
 assert.equal((await cmd('forge',{x:7,z:0,rotation:0})).status,400);
});

test('Computers bank thirty hours of Stars, stop, and return to play after collecting the full stash',async t=>{
 const start=Date.now(),period=30*60*60_000;
 t.mock.timers.enable({apis:['Date'],now:start});
 const f=fixture(),p=await f.open(),houseId='pc-house';
 f.store(p.id,w=>{
  w.playerXp=playerXpAt(8);
  w.kingdom={mana:200,...topResidentPlot(start,[{id:houseId,resident:'visitor:6',computer:{
   level:2,cell:1,rotation:0,stored:0,work:0,since:start,safeMs:period+600_000
  }}])};
 });
 const act=(action,args={},receipt)=>f.command(p,'kingdom.computer.'+action,{houseId,...args},receipt);
 assert.equal((await act('play',{resident:'visitor:6',playing:true})).status,200);
 t.mock.timers.setTime(start+period-1);
 const nearly=computerPlan((await f.wallet(p)).kingdom.houses[0]);
 assert.equal(nearly.playing,true);assert.equal(nearly.stored,827);
 t.mock.timers.setTime(start+4*period);
 const saved=(await f.wallet(p)).kingdom.houses[0];
 assert.equal(saved.computer.playing,false);assert.equal(saved.computer.waitingForClaim,true);
 assert.equal(saved.computer.safeMs,600_000);assert.equal(saved.computer.broken,undefined);
 assert.equal(computerPlan(saved).stored,828);assert.equal(computerPlan(saved).full,true);
 assert.equal((await act('play',{resident:'visitor:6',playing:true})).status,400);
 const receipt=crypto.randomUUID();
 const responses=await Promise.all([act('collect',{},receipt),act('collect',{},receipt)]);
 for(const response of responses){
  const {wallet,result}=await response.json();
  assert.equal(result.earned,828);assert.equal(wallet.kingdom.stars,828);
  assert.equal(wallet.kingdom.houses[0].computer.playing,true);
  assert.equal(wallet.kingdom.houses[0].computer.waitingForClaim,undefined);
 }
 t.mock.timers.setTime(start+4*period+300_000);
 assert.equal(computerPlan((await f.wallet(p)).kingdom.houses[0]).stored,2);
});

test('nearby houses can start close together and move before a larger upgrade',async t=>{
 const start=Date.now(),f=fixture(),p=await f.open();
 t.mock.timers.enable({apis:['Date'],now:start});
 const cmd=(name,args)=>f.command(p,'kingdom.'+name,args);
 f.store(p.id,w=>{w.playerXp=playerXpAt(20);w.coins=600_000;w.kingdom={mana:1000,towerLevel:2};});
 const houses=[];
 for(const x of [6,9.5]){
  const response=await cmd('house',{x,z:7,rotation:0,expectedPrice:kingdomStats(await f.wallet(p)).houseCost});
  assert.equal(response.status,200);
  houses.push((await response.json()).result.house.id);
 }
 for(const id of houses)assert.equal((await cmd('house.upgrade',{id,level:1})).status,200);
 t.mock.timers.setTime(start+100_010);
 await cmd('construction.finish',{});
 const before=await f.wallet(p);
 assert.deepEqual(before.kingdom.houses.map(h=>h.level),[2,2]);
 const blocked=await cmd('house.upgrade',{id:houses[0],level:2});
 assert.equal(blocked.status,400);
 assert.match((await blocked.json()).error,/needs more space.*already a building here/);
 const after=await f.wallet(p);
 assert.equal(after.coins,before.coins);
 assert.equal(after.kingdom.mana,before.kingdom.mana);
 assert.equal(after.kingdom.houses[0].upgrade,undefined);
 assert.equal((await cmd('building.place',{id:houses[0],mode:'move',x:-7,z:7,rotation:0})).status,200);
 assert.equal((await cmd('house.upgrade',{id:houses[0],level:2})).status,200);
});

test('Tower 4 houses have a larger footprint and twelve server-validated desk positions',async t=>{
 const start=Date.now(),f=fixture(),p=await f.open(),id='manor';
 t.mock.timers.enable({apis:['Date'],now:start});
 const cmd=(name,args)=>f.command(p,'kingdom.'+name,args);
 const old={id,level:3,x:8,z:7,rotation:0};
 f.store(p.id,w=>{w.playerXp=playerXpAt(20);w.coins=600_000;w.gems=50;w.kingdom={mana:1000,towerLevel:3,houses:[old]};});
 assert.equal((await cmd('house.upgrade',{id,level:3})).status,400);
 f.store(p.id,w=>{w.kingdom.towerLevel=4;});
 assert.equal((await cmd('computer.place',{houseId:id,cell:11})).status,400);
 const started=await (await cmd('house.upgrade',{id,level:3})).json();
 assert.equal(started.result.house.construction.level,4);
 assert.equal((await cmd('building.skip',{id,kind:'house',startedAt:start,maxGems:50})).status,200);
 const home=(await f.wallet(p)).kingdom.houses[0];
 assert.equal(home.level,4);assert.equal(houseRoomCells(home.level).length,12);
 assert.deepEqual([1,2,3,4].map(level=>houseRoomCells(level).length),[6,6,9,12]);
 assert.ok(buildingFootprint(home).right>buildingFootprint(old).right);
 const nav=kingdomNavigation(kingdomBounds(),[home],[],false);
 assert.ok(nav.targets.housing[0].home.entry.front>houseGeometry(3).entry.front);
 assert.equal((await cmd('computer.place',{houseId:id,cell:11})).status,200);
});

test('Radiant requires the entire actual catalog including Impossible and pays once',async()=>{
 const catalog=[...discoveryDifficulties],goal=achievements.find(a=>a.id==='binder-milestones').stages.at(-1);
 assert.equal(collectibleTotal,catalog.length);assert.equal(goal.goal,catalog.length);
 assert.equal(goal.info,'The person who achieved this will get a special prize');
 const missing=catalog.find(([,tier])=>tier===difficulties.length)[0];
 const records=catalog.filter(([id])=>id!==missing).map(([id,tier])=>({id,row:[id,'Card','','','','',difficulties[tier]||'Impossible']}));
 records.push(records[0],{id:-999,row:[-999,'Unknown']});
 const wallet=newWallet();wallet.achievements={'binder-milestones':42};
 awardStages(wallet,{records,discoveryDifficulties});assert.equal(wallet.achievementProgress.indexed,collectibleTotal-1);
 assert.equal(wallet.achievements[goal.id],undefined);
 records.push({id:missing,row:[missing,'Impossible','','','','','Impossible']});
 assert.ok(awardStages(wallet,{records,discoveryDifficulties}).some(s=>s.id===goal.id));
 assert.ok(wallet.achievementRewards[goal.id]);assert.equal(wallet.achievements['binder-milestones'],42);
 assert.equal(awardStages(wallet,{records,discoveryDifficulties}).length,0);
});

test('population trophies follow both tables and Elo starts and caps at the specified values',()=>{
 for(const [population,places] of [[100,[1,5,10,15,25,50,80,100]],[2000,[1,10,50,100,200,500,1000,1001]]]){
  const expected=['gold','gold','silver','bronze','green','diamond','violet','coral'];
  places.forEach((place,i)=>{
   assert.equal(leaderboardTrophy(place,population).color,expected[i]);
   if(i)assert.equal(leaderboardTrophy(places[i-1]+1,population).color,expected[i]);
  });
  assert.equal(leaderboardTrophy(1,population).numbered,true);
  assert.equal(leaderboardTrophy(2,population).numbered,false);
 }
 assert.equal(leaderboardTrophy(2,2).color,'gold');
 const families=[['Grey',2],['Violet',2],['Pink',3],['Teal',3],['Coral',3],['Emerald',3],['Bronze',3],['Silver',3],['Gold',3],['Diamond',3]];
 const names=families.flatMap(([family,count])=>Array.from({length:count},(_,i)=>family+' '+(i+1)));
 assert.deepEqual(arenaRanks.map(rank=>rank.name),[...names,'Champion']);
 for(const [score,rank] of [[0,'Grey 1'],[99,'Grey 1'],[100,'Grey 2'],[199,'Grey 2'],[200,'Violet 1'],[9999,'Diamond 3'],[10000,'Champion'],[15000,'Champion']])
  assert.equal(arenaRank(score).name,rank);
 arenaRanks.slice(1).forEach((rank,i)=>{
  assert.ok(rank.start>arenaRanks[i].start);
  assert.equal(arenaRank(rank.start-1),arenaRanks[i]);
  assert.equal(arenaRank(rank.start),rank);
 });
 assert.equal(arenaRanks.at(-1).start,10000);
 const close=ratingChange(800,800,true,.55,false),decisive=ratingChange(800,800,true,.93,false);
 assert.ok(decisive.delta>close.delta);
 assert.equal(ratingChange(14999,15000,true,1,false).after,15000);assert.equal(ratingChange(0,0,false,0,false).after,0);
});

test('a player cannot replace a live PvP or Army battle from another mode',async()=>{
 const f=fixture(),p=await f.open('encounter-resume-guard');
 const ids=(await pool('Easy')).slice(0,4).map(row=>row[0]);
 f.addCards(p.id,(await pool('Easy')).slice(0,4));
 f.store(p.id,w=>{w.playerXp=playerXpAt(8);});
 const arena=body=>f.call('/api/pvp',{...p,body});
 const match=await arena({action:'practice'}).then(r=>r.json());
 assert.equal(match.status,'battle');
 assert.equal((await f.command(p,'arena.begin',{ids,tier:1})).status,409);
 const args={map:'harbor',chapter:0,tier:1,ids,encounterVersion:armyEncounterVersion};
 assert.equal((await f.command(p,'army.begin',args)).status,409);
 const {id,revision}=match.match;
 assert.equal((await arena({action:'forfeit',match:id,revision})).status,200);
 assert.equal((await arena({action:'dismiss',match:id})).status,200);
 const run=await f.command(p,'army.begin',args);
 assert.equal(run.status,200);
 assert.equal((await arena({action:'practice'})).status,409);
 assert.equal((await f.command(p,'arena.begin',{ids,tier:1})).status,400);
});

test('two independent authenticated players complete placements and play a live rated match through the API',async()=>{
 const f=fixture(),a=await f.open('tester-one'),b=await f.open('tester-two'),c=await f.open('outsider');
 const call=(p,body)=>f.call('/api/pvp',{...p,body});
 for(const p of [a,b,c])f.store(p.id,w=>{w.playerXp=playerXpAt(8);});
 const read=async(p,body)=>{const r=await call(p,body),d=await r.json();assert.equal(r.status,200,JSON.stringify(d).slice(0,250));return d;};
 const moveBody=(m,move)=>({action:'move',match:m.id,revision:m.revision,move});
 assert.equal((await call(await f.open())).status,401);
 const initial=await read(a);assert.equal(initial.deck.length,4);assert.ok(initial.deck.every(c=>c.loan));
 for(const p of [a,b])for(let i=0;i<3;i++){
  let d=await read(p,{action:'practice'});assert.equal(d.match.placement,true);assert.equal(d.match.seat,0);assert.equal(d.stats.placements,i);
  if(i===0){
   let moves=0;
   while(d.status==='battle'&&moves++<105){
    const m=d.match;
    if(m.turn===m.seat){d=await read(p,moveBody(m,placementMove(m,()=>.2)));continue;}
    f.sqlite.prepare('UPDATE game_pvp_matches SET deadline=0 WHERE id=?').run(m.id);d=await read(p);
   }
   assert.equal(d.status,'finished');assert.ok(d.match.turns>5);
  }else d=await read(p,{action:'forfeit',match:d.match.id,revision:d.match.revision});
  assert.equal(d.stats.placements,i+1);
  assert.deepEqual((await read(p)).match.ratings,d.match.ratings);
  assert.equal((await read(p,{action:'dismiss',match:d.match.id})).status,'idle');
 }
 const waiting=await read(a,{action:'join'});assert.equal(waiting.status,'queued');
 assert.equal((await read(a)).status,'queued');assert.equal((await read(b,{action:'join'})).status,'battle');
 const pa=await read(a),pb=await read(b);assert.equal(pa.match.id,pb.match.id);assert.notEqual(pa.match.seat,pb.match.seat);assert.equal(pa.match.placement,false);
 const sessions=[];sessions[pa.match.seat]=a;sessions[pb.match.seat]=b;
 let m=pa.match;
 const first=moveBody(m,{kind:'strike',target:0});
 assert.equal((await call(c,first)).status,409);
 assert.equal((await call(sessions[1-m.turn],first)).status,409);
 const path='/api/pvp?match='+m.id+'&after='+m.revision;
 const outsider=await f.call(path,c).then(r=>r.json());
 assert.equal(outsider.match,undefined);
 const controller=new AbortController();
 const aborted=f.call(path,{...sessions[1-m.turn],signal:controller.signal});
 controller.abort();
 assert.equal((await aborted).status,200);
 let delivered=false;
 const feed=f.call(path,{...sessions[1-m.turn],signal:AbortSignal.timeout(1000)}).then(async r=>{
  const data=await r.json();delivered=true;return data;
 });
 await new Promise(resolve=>setTimeout(resolve,20));
 assert.equal(delivered,false);
 const repeat=await Promise.all([call(sessions[m.turn],first),call(sessions[m.turn],first)]);
 assert.deepEqual(repeat.map(r=>r.status).sort(),[200,409]);
 const incoming=(await feed).match;
 assert.equal(incoming.revision,m.revision+1);
 assert.equal(incoming.actions[0].name,m.sides[m.turn].cards[0].basic);
 assert.deepEqual(incoming.actions[0].changes.map(({side,index,hp})=>[side,index,hp]),[
  [1-m.turn,0,incoming.sides[1-m.turn].cards[0].hp]
 ]);
 m=(await read(a)).match;assert.equal(m.turns,1);
 while(m.winner===null){m=(await read(sessions[m.turn],moveBody(m,placementMove(m,()=>.3)))).match;}
 assert.deepEqual(m.actions.map(action=>action.turn),Array.from({length:Math.min(6,m.turns)},(_,i)=>Math.max(0,m.turns-6)+i+1));
 const ends=await Promise.all(sessions.map(p=>read(p)));
 for(const [seat,d] of ends.entries()){
  assert.equal(d.status,'finished');assert.equal(d.stats.elo,m.ratings[seat].after);
  assert.equal(d.stats.wins+d.stats.losses,4);assert.equal(d.stats.placements,3);
  const profile=await f.call('/api/game?view=profile',sessions[seat]).then(r=>r.json());assert.deepEqual(profile.profile.arena,d.stats);
 }
 const winner=sessions[m.winner];await read(winner,{action:'dismiss',match:m.id});
 assert.equal((await read(winner,{action:'join'})).status,'queued');
 assert.equal((await read(sessions[1-m.winner])).match.id,m.id);
 assert.equal((await read(winner,{action:'leave'})).status,'idle');
 f.sqlite.close();
});

test('premium finishes boost combat stats from the owned copy while prior Army runs keep their numbers',async()=>{
 const {tradeCard}=await import('../server/trade-cards.mjs');
 const rows=(await pool('Extreme Demon')).slice(0,4),row=rows[0],id=row[0];
 const training={xp:xpAt(12)},standard=statsFor(row,training);
 const run={map:'harbor',chapter:0,tier:10,seed:123,rivals:rows.map(row=>({row}))};
 for(const [finish,multiplier] of [['holo',1.4],['antimatter',2.2]]){
  const expected=[Math.round(standard.maxHp*multiplier),Math.round(standard.attack*multiplier)];
  const print={finish},players=[{row,training,...print}];
  const campaign=makeBattle([row],[row],10,()=>.5,{[id]:training},{[id]:print}).allies[0];
  const army=makeArmyBattle(players,run.rivals,run.map,run.tier).teams[0][0];
  const pvp=arenaCard(row,training,false,finish);
  const trade=tradeCard(row,finish,{training:{[id]:training}});
  for(const card of [campaign,army,pvp,trade])assert.deepEqual([card.maxHp??card.hp,card.attack],expected);
  const old=beginArmyRun({...run,statsVersion:3,encounterVersion:2,players}).teams[0][0];
  assert.deepEqual([old.maxHp,old.attack],[standard.maxHp,standard.attack]);
  assert.equal(trade.basePower,tradeCard(row,'standard').basePower);
 }
});

test('wear follows the deployed print in each combat mode and leaves older snapshots intact',async()=>{
 const {armyPrint,squadPrint}=await import('../web/squad-print.js');
 const {strongestOwnedPrint}=await import('../server/player-rankings.mjs');
 const [row]=await pool('Extreme Demon'),id=row[0],progress={xp:xpAt(14)},wallet={training:{[id]:progress}};
 const healthy=statsFor(row,progress);
 for(const [condition,factor] of [[1,.85],[2,.7],[3,.2]]){
  const card={id,row,copies:1,prints:{'standard:u1':{condition}}};
  const print=squadPrint(card),army=armyPrint(card,wallet);
  const expected=[healthy.maxHp,healthy.attack].map(amount=>Math.round(amount*factor));
  const campaign=makeBattle([row],[row],10,()=>.5,wallet.training,{[id]:print}).allies[0];
  const duel=arenaCard(row,progress,false,print.finish,print.paper.condition);
  const fighter=makeArmyBattle([{row,...army}],[{row}],'harbor',10).teams[0][0];
  const {stats:best}=strongestOwnedPrint(card,wallet);
  for(const unit of [campaign,duel,fighter,best])assert.deepEqual([unit.maxHp,unit.attack],expected);
  assert.equal(statsFor(row,progress,4,'standard',condition).attack,healthy.attack);
  if(condition===3)assert.equal(strongestOwnedPrint({...card,copies:2},wallet).key,'standard:u2');
 }
});

test('PvP uses native card damage and shields while preserving existing duel rules',async()=>{
 const [row,rival]=await pool('Extreme Demon');
 const progress={spike:19,saw:19,endurance:20,xp:2800,drillsVersion:1};
 const native=arenaCard(row,progress),opponent=arenaCard(rival,null);
 const stats=statsFor(row,progress);
 assert.equal(native.maxHp,stats.maxHp);assert.equal(native.attack,stats.attack);assert.equal(native.level,stats.level);
 assert.ok(native.attack>arenaCard(row,null).attack);
 const sides=(a,b)=>[{elo:300,cards:[{...a}]},{elo:300,cards:[{...b}]}];
 const duel=newDuel(sides(native,opponent),0);
 const [actor,target]=duel.sides.map(side=>side.cards[0]);
 const gain=previewDuelGuard(actor,duel.statsVersion);
 assert.equal(gain,Math.round(actor.maxHp*.12));
 assert.ok(gain>55);
 assert.equal(shieldRatio(20_000_000,1_200_000_000),1/60);
 const legacyGain=Math.min(Math.round(actor.attack*.95),Math.round(actor.maxHp*.32));
 assert.equal(previewDuelGuard(actor,1),legacyGain,'existing native-stat duels retain their guard cap');
 applyMove(duel,{kind:'guard'});assert.equal(actor.shield,gain);
 const damage=previewDuelStrike(target,actor,false);
 applyMove(duel,{kind:'strike',target:0});
 assert.equal(duel.lastAction.amount,damage);assert.equal(actor.hp,stats.maxHp-damage);
 assert.equal(duel.lastAction.rawDamage,target.attack);
 actor.shield=0;
 actor.level=19;
 assert.equal(legalMove(duel,{kind:'signature',target:0}),false);
 actor.level=20;
 assert.equal(legalMove(duel,{kind:'signature',target:0}),true);
 assert.equal(legalMove(duel,{kind:'ultimate',target:0}),false);
 actor.level=38;
 assert.equal(legalMove(duel,{kind:'ultimate',target:0}),true);
 applyMove(duel,{kind:'ultimate',target:0});
 assert.equal(duel.lastAction.ultimate,true);
 assert.equal(duel.sides[0].energy,0);
 assert.equal(wardShield({maxHp:1000},.55),128);

 const old={maxHp:160,hp:160,attack:42,shield:48};
 const legacy=newDuel(sides({...native,...old},{...opponent,...old}),0);
 delete legacy.statsVersion;
 assert.equal(previewDuelGuard(legacy.sides[0].cards[0],legacy.statsVersion),7);
 applyMove(legacy,{kind:'guard'});assert.equal(legacy.sides[0].cards[0].shield,55);
 assert.equal(legacy.sides[0].cards[0].maxHp,160);assert.equal(legacy.sides[0].cards[0].attack,42);
});

test('existing PvP matches keep their stored card stats throughout play and dismissal',async()=>{
 const f=fixture(),a=await f.open('legacy-match-a'),b=await f.open('legacy-match-b');
 const arena=async(p,body)=>{
  const result=await f.call('/api/pvp',{...p,body});
  assert.equal(result.status,200);return result.json();
 };
 for(const p of [a,b])f.store(p.id,w=>{w.playerXp=playerXpAt(8);});
 assert.equal((await arena(a,{action:'join'})).status,'queued');
 const {match}=await arena(b,{action:'join'});
 const {state}=f.sqlite.prepare('SELECT state FROM game_pvp_matches WHERE id=?').get(match.id);
 const legacy=JSON.parse(state);
 delete legacy.statsVersion;
 for(const side of legacy.sides)for(const card of side.cards){
  delete card.statsVersion;
  Object.assign(card,{hp:150,maxHp:150,attack:42,shield:48});
 }
 f.sqlite.prepare('UPDATE game_pvp_matches SET state=? WHERE id=?').run(JSON.stringify(legacy),match.id);
 const active=match.seat===match.turn?b:a;
 const move=await arena(active,{action:'move',match:match.id,revision:match.revision,move:{kind:'guard'}});
 const guarded=move.match.sides[match.turn].cards[0];
 assert.deepEqual([guarded.hp,guarded.maxHp,guarded.attack,guarded.shield],[150,150,42,55]);
 const result=await arena(active,{action:'forfeit',match:match.id,revision:move.match.revision});
 assert.equal(result.status,'finished');
 assert.deepEqual((await arena(active)).match.sides,result.match.sides);
 const dismissed=await arena(active,{action:'dismiss',match:match.id});
 assert.ok(dismissed.deck.every(card=>card.statsVersion===duelStatsVersion&&card.maxHp>150));
 f.sqlite.close();
});

test('two zero-Elo players retain full card stats after matchmaking expands',async()=>{
 const f=fixture(),a=await f.open('new-ladder-a'),b=await f.open('new-ladder-b'),viewer=await f.open('queue-viewer');
 const arena=async(p,body)=>{
  const result=await f.call('/api/pvp',{...p,body});
  assert.equal(result.status,200);return result.json();
 };
 const queue=()=>f.call('/api/pvp?view=queue',viewer).then(r=>r.json()).then(d=>d.searching);
 for(const p of [a,b,viewer])f.store(p.id,w=>{w.playerXp=playerXpAt(8);});
 const cards=(await pool('Extreme Demon')).slice(0,4);
 f.addCards(b.id,cards);
 const progress={spike:19,saw:19,endurance:20,xp:2800,drillsVersion:1};
 f.store(b.id,w=>{w.training={[cards[0][0]]:progress};});
 assert.equal((await arena(b,{action:'squad',ids:cards.map(row=>row[0])})).status,'idle');
 assert.equal(await queue(),0);
 const first=await arena(a,{action:'join'});
 assert.equal(first.status,'queued');assert.equal(first.stats.elo,0);assert.equal(first.searching,1);
 assert.equal((await arena(a,{action:'join'})).searching,1);assert.equal(await queue(),1);
 const legacy=first.deck.map(({statsVersion,...card})=>({...card,hp:120,maxHp:120,attack:34}));
 f.sqlite.prepare('UPDATE game_pvp_players SET deck=?,strength=222 WHERE player_id=?').run(JSON.stringify(legacy),a.id);
 assert.equal(await queue(),0);
 const refreshed=await arena(a);
 assert.equal(refreshed.since,first.since);assert.deepEqual(refreshed.deck,first.deck);assert.equal(await queue(),1);
 assert.equal((await arena(a,{action:'leave'})).searching,0);
 await arena(a,{action:'join'});
 f.sqlite.prepare('UPDATE game_pvp_players SET seen_at=1 WHERE player_id=?').run(a.id);
 assert.equal(await queue(),0);assert.equal((await arena(a)).status,'idle');
 await arena(a,{action:'join'});
 f.store(a.id,w=>{w.playerXp=playerXpAt(8)-1;});assert.equal(await queue(),0);
 f.store(a.id,w=>{w.playerXp=playerXpAt(8);});
 const rival=await arena(b,{action:'join'});
 assert.equal(rival.status,'queued');assert.equal(rival.stats.elo,0);assert.equal(rival.searching,2);
 const heads=rival.deck.map(card=>({maxHp:card.maxHp,attack:card.attack,level:card.level}));
 assert.deepEqual(heads,cards.map((row,i)=>{
  const {maxHp,attack,level}=statsFor(row,i===0?progress:null);
  return {maxHp,attack,level};
 }));
 assert.ok(heads[0].maxHp>statsFor(cards[0]).maxHp);
 assert.equal(await queue(),2);
 assert.equal((await f.call('/api/pvp',{...a,body:{action:'practice'}})).status,409);
 assert.ok(squadStrength(rival.deck)>10*squadStrength(first.deck));
 f.sqlite.prepare('UPDATE game_pvp_players SET queued_at=?').run(Date.now()-15000);
 const [la,lb]=await Promise.all([arena(a),arena(b)]);
 assert.equal(la.status,'battle');assert.equal(lb.status,'battle');assert.equal(la.match.id,lb.match.id);
 assert.notEqual(la.match.seat,lb.match.seat);assert.equal(la.match.placement,false);
 assert.deepEqual(la.match.placementSeats,[true,true]);assert.equal(la.match.statsVersion,duelStatsVersion);
 assert.deepEqual(la.match.sides[la.match.seat].cards,first.deck);
 assert.deepEqual(la.match.sides[lb.match.seat].cards,rival.deck);
 assert.equal(await queue(),0);assert.equal(f.sqlite.prepare('SELECT COUNT(*) AS n FROM game_pvp_matches').get().n,1);
 const done=await arena(a,{action:'forfeit',match:la.match.id,revision:la.match.revision});
 const opponent=await arena(b);
 assert.equal(done.stats.placements,1);assert.equal(opponent.stats.placements,1);
 assert.ok(opponent.stats.elo>0);assert.equal(done.match.ratings[la.match.seat].after,0);
 f.sqlite.close();
});

test('live matchmaking respects rating and squad strength, expires stale queues and settles missed turns once',async()=>{
 const f=fixture(),a=await f.open('queue-a'),b=await f.open('queue-b'),c=await f.open('queue-c');
 const arena=(p,body)=>f.call('/api/pvp',{...p,body}).then(r=>r.json());
 for(const [p,elo] of [[a,300],[b,1250],[c,310]]){
  f.store(p.id,w=>{w.playerXp=playerXpAt(8);});
  await arena(p);f.sqlite.prepare('UPDATE game_pvp_players SET placements=3,elo=? WHERE player_id=?').run(elo,p.id);
 }
 const cards=(await pool('Extreme Demon')).slice(0,4);
 f.addCards(a.id,cards);
 assert.equal((await arena(a,{action:'join'})).status,'queued');assert.equal((await arena(b,{action:'join'})).status,'queued');
 assert.equal((await arena(c,{action:'join'})).status,'queued');
 f.sqlite.prepare('UPDATE game_pvp_players SET seen_at=1 WHERE player_id=?').run(c.id);
 assert.equal((await arena(c)).status,'idle');
 f.addCards(c.id,cards);
 const live=await arena(c,{action:'join'});assert.equal(live.status,'battle');
 assert.ok(live.match.deadline-live.match.now<=180000&&live.match.deadline-live.match.now>179000);
 assert.equal(await f.call('/api/game',a).then(r=>r.json()).then(x=>x.arenaMatchActive),true);
 assert.equal((await arena(c,{action:'leave'})).status,'battle');assert.equal((await arena(b)).status,'queued');
 f.sqlite.prepare('UPDATE game_pvp_matches SET deadline=0 WHERE id=?').run(live.match.id);
 await Promise.all([settleInactivePvp(f.DB),settleInactivePvp(f.DB)]);
 assert.equal(f.sqlite.prepare('SELECT finished FROM game_pvp_matches WHERE id=?').get(live.match.id).finished,1);
 const results=await Promise.all([arena(a),arena(c)]);assert.ok(results.every(d=>d.status==='finished'&&d.match.reason==='Inactivity timeout'));
 assert.equal(results[0].stats.wins+results[1].stats.wins,1);
 assert.equal(results[0].stats.losses+results[1].stats.losses,1);
 f.sqlite.close();
});

test('campaigns accept solo cards but PvP requires four even on legacy saves',async()=>{
 const f=fixture(),user=await f.open('solo-squad-tester');
 const rows=(await pool('Extreme Demon')).slice(0,5),id=rows[0][0];
 f.addCards(user.id,rows);
 f.sqlite.prepare(`UPDATE game_cards SET card=json_set(card,'$.holoCopies',1,'$.serials',json(?)) WHERE player_id=? AND level_id=?`)
  .run(JSON.stringify({holo:[17],standard:[33]}),user.id,id);
 f.store(user.id,w=>{w.playerXp=playerXpAt(8);});
 const deploy=ids=>f.command(user,'arena.squad',{ids,finishes:{[id]:'standard'}});
 assert.equal((await deploy([])).status,400);
 assert.equal((await deploy(rows.map(row=>row[0]))).status,400);
 assert.equal((await deploy([id,id])).status,400);
 assert.equal((await deploy([id])).status,200);
 assert.deepEqual((await f.wallet(user)).squad,[id]);
 const start=await f.command(user,'arena.begin',{ids:[id],tier:1,campaign:true});
 assert.equal(start.status,200);
 let battle=(await start.json()).wallet.battle;
 assert.deepEqual(battle.allies.map(({id,finish,edition})=>[id,finish,edition]),[[id,'standard',33]]);
 while(battle.status==='active'){
  const move=await f.command(user,'arena.move',{id:battle.id,seq:battle.seq,move:'strike',actor:0,target:battle.enemies.findIndex(c=>c.hp>0)});
  assert.equal(move.status,200);battle=(await move.json()).wallet.battle;
 }
 assert.equal(battle.status,'won');await f.command(user,'arena.leave',{id:battle.id});
 const pvp=body=>f.call('/api/pvp',{...user,body});
 assert.equal((await pvp({action:'squad',ids:[]})).status,400);
 assert.equal((await pvp({action:'squad',ids:[id],finishes:{[id]:'antimatter'}})).status,400);
 assert.equal((await pvp({action:'squad',ids:[id],finishes:{[id]:'holo'}})).status,400);
 f.sqlite.prepare('UPDATE game_pvp_players SET squad=? WHERE player_id=?').run(JSON.stringify({ids:[id]}),user.id);
 assert.equal((await (await pvp()).json()).deck.length,1);
 for(const action of ['practice','join'])assert.equal((await pvp({action})).status,409);
 const ids=rows.slice(0,4).map(r=>r[0]);
 assert.equal((await pvp({action:'squad',ids,finishes:{[id]:'holo'}})).status,200);
 const deck=(await (await pvp()).json()).deck;
 assert.deepEqual(deck.map(c=>c.id),ids);
 const placement=(await (await pvp({action:'practice'})).json()).match;
 assert.equal(placement.sides[0].cards.length,4);assert.equal(placement.sides[1].cards.length,4);
 assert.equal(placement.sides[0].cards[0].edition,17);
 f.sqlite.close();
});

test('Multiplayer opens at Level 8, saves its own ordered squad and reports actual rank distribution',async()=>{
 const f=fixture(),a=await f.open('pvp-squad-editor'),b=await f.open('pvp-rank-member');
 const read=(p,body)=>f.call('/api/pvp',{...p,body});
 f.store(a.id,w=>{w.playerXp=playerXpAt(8)-1;});
 assert.equal((await read(a)).status,403);
 assert.equal((await read(a,{action:'join'})).status,403);
 assert.equal((await f.call('/api/pvp?view=ranks',a)).status,403);
 assert.equal((await f.call('/api/pvp?view=queue',a)).status,403);
 const cards=(await pool('Easy')).slice(5,10),ids=cards.map(row=>row[0]);
 f.addCards(a.id,cards);
 f.store(a.id,w=>{w.playerXp=playerXpAt(8);w.squad=ids.slice(0,4);});
 const selected=[ids[4],ids[1],ids[2],ids[3]];
 const save=await read(a,{action:'squad',ids:selected});assert.equal(save.status,200);
 const deck=(await save.json()).deck;
 assert.deepEqual(deck.map(card=>card.id),selected);
 assert.ok(deck.every(card=>!card.loan));
 assert.deepEqual((await f.wallet(a)).squad,ids.slice(0,4));
 assert.equal((await read(a,{action:'squad',ids:[ids[0],ids[0]]})).status,400);
 assert.equal((await read(a,{action:'squad',ids:[123456789]})).status,400);
 assert.deepEqual((await (await read(a)).json()).deck,deck);
 const placement=await read(a,{action:'practice'}).then(r=>r.json());
 assert.deepEqual(placement.match.sides[0].cards.map(card=>card.id),deck.map(card=>card.id));
 assert.equal((await read(a,{action:'squad',ids:[]})).status,409);
 assert.deepEqual((await f.call('/api/pvp?view=ranks',a).then(r=>r.json())).total,0);
 f.store(b.id,w=>{w.playerXp=playerXpAt(8);});
 await read(b);
 const synced=f.sqlite.prepare('UPDATE game_pvp_players SET elo=?,placements=3 WHERE player_id=?');
 synced.run(120,a.id);synced.run(12000,b.id);
 const ranked=await f.call('/api/pvp?view=ranks',a).then(r=>r.json());
 assert.equal(ranked.total,2);assert.equal(ranked.counts[100],1);assert.equal(ranked.counts[10000],1);
 f.sqlite.close();
});

test('profile Rep, pinned cards and earned badges serve the same saved showcase to its owner and visitors',async()=>{
 const f=fixture(),owner=await f.open('rep-owner'),visitor=await f.open('rep-visitor');
 const [easy,second]=await pool('Easy');
 const strong=(await pool('Extreme Demon')).find(row=>row[10]===1);
 f.addCards(owner.id,[easy,strong]);f.addCards(visitor.id,[easy]);
 f.store(owner.id,w=>{w.playerXp=playerXpAt(2);w.achievements={'mine-100':1,'battle-first':1};});
 f.sqlite.prepare("UPDATE game_cards SET card=json_set(card,'$.copies',4,'$.holoCopies',1,'$.antimatterCopies',2) WHERE player_id=? AND level_id=?").run(owner.id,strong[0]);
 const tradePower=row=>{const {maxHp,attack}=statsFor(row);return maxHp+3*attack;};
 const rep=(2*tradePower(easy)+(1+3+2*9)*tradePower(strong))/1000;
 const self=view=>f.call('/api/game?view='+view,owner).then(r=>r.json());
 const visit=view=>f.call('/api/players?player='+owner.id+'&view='+view,visitor).then(r=>r.json());
 const ownStats=(await self('profile')).profile,publicStats=(await visit('stats')).stats;
 assert.equal(ownStats.rep,rep);assert.equal(ownStats.repPlace,1);assert.equal(publicStats.rep,rep);assert.equal(publicStats.repPlace,1);
 assert.equal((await f.call('/api/game?view=profile',visitor).then(r=>r.json())).profile.repPlace,2);
 assert.deepEqual((await visit('best-card')).cards.map(card=>card.id),[strong[0],easy[0]]);
 assert.equal((await f.command(owner,'profile.cards',{ids:[second[0]]})).status,400);
 assert.equal((await f.command(owner,'profile.cards',{ids:[easy[0],easy[0]]})).status,400);
 assert.equal((await f.command(owner,'profile.cards',{ids:[easy[0]]})).status,200);
 assert.deepEqual((await visit('best-card')).cards.map(card=>card.id),[easy[0]]);
 assert.deepEqual((await self('profile-showcase'))['profile-showcase'].cardIds,[easy[0]]);
 assert.equal((await f.command(owner,'profile.cards',{ids:[]})).status,200);
 assert.equal((await visit('best-card')).bestCard.id,strong[0]);
 const view=(await self('profile-showcase'))['profile-showcase'],earned=view.earned;
 assert.ok(earned.length>=2);assert.equal(view.badges.length,1);assert.equal(view.badges[0].id,earned[0].id);
 assert.equal((await f.command(owner,'profile.badges',{ids:['fake']})).status,400);
 assert.equal((await f.command(owner,'profile.badges',{ids:Array(6).fill(earned[0].id)})).status,400);
 const picks=[earned[1].id,earned[0].id];
 assert.equal((await f.command(owner,'profile.badges',{ids:picks})).status,200);
 assert.deepEqual((await visit('stats')).stats.badges.map(badge=>badge.id),picks);
 assert.equal((await f.command(owner,'profile.privacy',{shareBadges:false})).status,200);
 assert.deepEqual((await visit('stats')).stats.badges,[]);
 assert.deepEqual((await self('profile-showcase'))['profile-showcase'].badgeIds,picks);
 assert.equal((await f.command(owner,'pack.buy',{packId:'common',quantity:1})).status,200);
 const {cards}=await self('cards');
 const after=cards.reduce((sum,card)=>sum+tradePower(card.row)*(card.copies+2*(card.holoCopies||0)+8*(card.antimatterCopies||0)),0)/1000;
 assert.ok(after>rep);
 assert.equal((await visit('stats')).stats.rep,after);
 assert.equal((await self('profile')).profile.rep,after);
});

test('physical copies retain separate XP, crease directions and stable stock numbers after transfers',async()=>{
 const {copyAt,copyPages,chooseCopy,copyProgress,leadCopy,bendPaper,flexStrength,takeCopies,receiveCopies,copySnapshot,hasCopy}=await import('../web/card-copies.js');
 const {collectionRep}=await import('../server/player-rankings.mjs');
 const row=[901,'GRIEF','IcEDCave',0,0,0,'Extreme Demon',10,'Classic',0,1];
 const card={id:901,row,copies:6,holoCopies:1,antimatterCopies:1,serials:{standard:[7,12]}},w={training:{901:{xp:xpAt(20)}}};
 const a=copyAt(card,'antimatter'),b='standard:s12',c='standard:s7',h=copyAt(card,'holo');
 assert.equal(leadCopy(card),a);
 chooseCopy(card,w,b);assert.equal(copyProgress(card,w,a).xp,xpAt(20));assert.equal(copyProgress(card,w,b),undefined);
 w.training[901]={xp:xpAt(30)};chooseCopy(card,w,c);
 assert.equal(copyProgress(card,w,b).xp,xpAt(30));assert.equal(copyProgress(card,w,c),undefined);
 const {strongestOwnedPrint}=await import('../server/player-rankings.mjs');
 const {showcaseCards}=await import('../server/player-showcases.mjs');
 assert.equal(strongestOwnedPrint(card,w).key,a);
 assert.equal(showcaseCards([card],w)[0].level,20);
 assert.equal(showcaseCards([card],w)[0].maxHp,statsFor(row,{xp:xpAt(20)},undefined,'antimatter').maxHp);
 assert.equal(showcaseCards([card],{...w,showcaseCards:[901]})[0].level,1);
 assert.ok(flexStrength(card,w,b)>flexStrength(card,w,c));
 assert.ok(flexStrength(card,w,a)>flexStrength(card,w,h)&&flexStrength(card,w,h)>flexStrength(card,w,c));
 const cheap={...card,row:[902,'Easy','',0,0,0,'Easy',2]};assert.ok(flexStrength(card,w,c)>flexStrength(cheap,w,c));
 const before=collectionRep([card]);const hard=(corner,direction)=>bendPaper(card,w,b,{force:100,corner,direction,acknowledged:true});
 assert.throws(()=>bendPaper(card,w,b,{force:100,corner:0,direction:1}),/Confirm/);
 let bends=0;
 while(!card.prints[b].condition){hard(0,1);bends++;}
 assert.ok(bends>=3);assert.equal(card.prints[b].condition,1);
 const first=card.prints[b].corners[0];hard(2,-1);
 assert.equal(card.prints[b].corners[0],first);assert.ok(card.prints[b].corners[2]<0);
 assert.equal(card.prints[c]?.condition,undefined);assert.ok(collectionRep([card])<before);
 const saved=copySnapshot(card,w,b),target={id:901,row,copies:0},recipient={};
 takeCopies(card,w,'standard',1,{keys:[b]});receiveCopies(target,recipient,'standard',[saved],[12],1);
 assert.deepEqual(copySnapshot(target,recipient,b),saved);assert.equal(hasCopy(card,b),false);
 assert.equal(copyProgress(target,recipient,b).xp,xpAt(30));assert.equal(copyProgress(card,w,a).xp,xpAt(20));
 const big={id:902,row:cheap.row,copies:1_000_000};takeCopies(big,{},'standard',999_997,{protect:'standard:u999999'});
 assert.deepEqual(copyPages(big,0),['standard:u1','standard:u2','standard:u999999']);big.copies+=2;
 assert.deepEqual(copyPages(big,0),['standard:u1','standard:u2','standard:u999999','standard:u1000001','standard:u1000002']);
});

test('friends can accept, play and finish card duels without changing either player’s ranked record',async()=>{
 const f=fixture(),a=await f.open('friendly-host'),b=await f.open('friendly-guest'),outsider=await f.open('friendly-outsider');
 const social=(p,action,player)=>f.call('/api/social',{...p,body:{action,player}});
 const friendly=(p,body)=>f.call('/api/pvp?view=friendly',{...p,body});
 const read=async(result,status=200)=>{
  const response=await result,data=await response.json();
  assert.equal(response.status,status,JSON.stringify(data).slice(0,280));
  return data;
 };
 const arena=(p,body)=>read(f.call('/api/pvp',{...p,body}));
 for(const p of [a,b,outsider])f.store(p.id,w=>{w.playerXp=playerXpAt(8);});
 await read(friendly(outsider,{action:'invite',player:a.id}),403);
 await read(social(a,'request',b.id));await read(social(b,'accept',a.id));
 f.sqlite.prepare('INSERT INTO game_pvp_players(player_id,elo,wins,losses,placements) VALUES(?,813,12,4,3)').run(a.id);
 const beforeA=(await arena(a)).stats,beforeB=(await arena(b)).stats;
 const invite=async()=>{const data=await read(friendly(a,{action:'invite',player:b.id}));return data.outgoing[0].id;};
 let id=await invite();
 assert.equal((await read(friendly(b))).incoming[0].id,id);
 assert.equal((await read(friendly(outsider))).incoming.length,0);
 await read(friendly(outsider,{action:'accept',id}),404);
 await read(friendly(a,{action:'accept',id}),404);
 await read(friendly(b,{action:'cancel',id}),404);
 await read(friendly(b,{action:'decline',id}));
 await read(friendly(b,{action:'accept',id}),404);
 id=await invite();await read(friendly(a,{action:'cancel',id}));
 id=await invite();f.sqlite.prepare('UPDATE game_friendly_invites SET expires_at=0 WHERE id=?').run(id);
 await read(friendly(b,{action:'accept',id}),404);
 id=await invite();await read(social(b,'remove',a.id));await read(friendly(b,{action:'accept',id}),404);
 await read(social(b,'request',a.id));await read(social(a,'accept',b.id));
 id=await invite();
 assert.equal((await arena(a,{action:'join'})).status,'queued');
 await read(friendly(b,{action:'accept',id}),409);
 await arena(a,{action:'leave'});
 const accepted=await read(friendly(b,{action:'accept',id}));
 assert.equal(accepted.matchId,id);assert.equal((await read(friendly(a))).matchId,id);
 assert.equal((await read(friendly(b,{action:'accept',id}))).matchId,id);
 const host=await arena(a),guest=await arena(b),sessions=[];
 assert.equal(host.match.friendly,true);assert.equal(host.match.id,guest.match.id);
 sessions[host.match.seat]=a;sessions[guest.match.seat]=b;
 let match=host.match;
 while(match.winner===null){
  match=(await arena(sessions[match.turn],{action:'move',match:id,revision:match.revision,move:placementMove(match,()=>.3)})).match;
 }
 assert.ok(match.turns>0);assert.equal(match.ratings,undefined);
 assert.deepEqual((await arena(a)).stats,beforeA);assert.deepEqual((await arena(b)).stats,beforeB);
 for(const p of sessions){await arena(p,{action:'dismiss',match:id});assert.equal((await read(friendly(p))).matchId,null);}
 // Timeout settles through the same periodic worker used by unattended ranked games.
 id=await invite();await read(friendly(b,{action:'accept',id}));
 f.sqlite.prepare('UPDATE game_pvp_matches SET deadline=0 WHERE id=?').run(id);
 await settleInactivePvp(f.DB,Date.now());
 assert.equal((await arena(a)).match.reason,'Inactivity timeout');
 assert.deepEqual((await arena(a)).stats,beforeA);assert.deepEqual((await arena(b)).stats,beforeB);
});


test('a tear follows its grip and grain, keeps both halves of the stock, and misses empty space',async()=>{
 const {fragments,tearPieces,area,insidePoint,contains,perimeterEdges,foldedSurfaces,tearLines}=await import('../web/paper-geometry.js');
 const {handlePaperGesture,tearThreshold,flexStrength,paperPullForce}=await import('../web/card-copies.js');
 assert.equal(paperPullForce(.6,.5).tear,0,'A long slow fold stays intact');
 assert.equal(paperPullForce(.3,.5).bend,100);
 assert.ok(paperPullForce(.18,4).tear<tearThreshold(1),'A short flick releases the sheet');
 assert.equal(paperPullForce(.68,3.5).tear,100);
 const sheet=fragments({}),grip={x:40,y:88,angle:-31};
 const pieces=tearPieces(sheet,grip,1);
 assert.equal(pieces.length,2);
 assert.ok(Math.abs(area(sheet[0].poly)-pieces.reduce((sum,p)=>sum+area(p.poly),0))<4);
 const canonical=e=>[e.a.join(','),e.b.join(',')].sort().join('/');
 const seams=pieces.map(({poly})=>perimeterEdges(poly,poly).filter(e=>e.torn));
 assert.ok(seams[0].length>12);
 assert.deepEqual(seams[0].map(canonical).sort(),seams[1].map(canonical).sort());
 assert.ok(seams[0].some(e=>e.a[0]===grip.x&&e.a[1]===grip.y));
 assert.notDeepEqual(tearPieces(sheet,{...grip,curve:16},1),pieces);
 assert.equal(tearPieces(pieces,{x:0,y:0,angle:25},3),pieces);
 const cuts=tearLines(pieces.map(p=>p.poly));assert.ok(cuts.length&&cuts.every(line=>line.length>1));
 const faces=foldedSurfaces(sheet[0],[{x:14,y:75,angle:82,side:1,inset:14,depth:40},
  {x:42,y:30,angle:-12,side:1,inset:10,depth:-33}]);
 assert.ok(faces.length>=4);
 const vertices=new Map();
 for(const {poly,map} of faces)for(const [x,y] of poly){
  const pos=[0,1,2].map(i=>x*map[i]+y*map[3+i]+map[6+i]),key=[x,y].join(',');
  if(vertices.has(key))assert.ok(pos.every((v,i)=>Math.abs(v-vertices.get(key)[i])<.12),'Folded facets must meet on their shared hinge');
  vertices.set(key,pos);
 }
 const held=insidePoint(pieces[1].poly);
 assert.ok(contains(pieces[1].poly,held.x,held.y));
 assert.ok(tearPieces(pieces,{...held,angle:-17},2).includes(pieces[0]));
 const row=[1,'Card','Author',0,0,0,'Easy'],card={id:1,row,copies:2,antimatterCopies:1,prints:{'standard:u1':{tension:140}}};
 const wallet={},key='standard:u1',args={...grip,force:55,depth:1,confirmed:true};
 for(let i=0;i<12;i++)assert.equal(handlePaperGesture('break',card,wallet,key,args),null);
 assert.deepEqual(card.prints[key],{tension:140});
 const base=tearThreshold(flexStrength(card,wallet,key)),foil=tearThreshold(flexStrength(card,wallet,'antimatter:u1'));
 assert.ok(base<foil);
 assert.equal(handlePaperGesture('break',card,wallet,'antimatter:u1',{...args,force:base}),null);
 assert.equal(handlePaperGesture('break',card,wallet,key,{...args,force:base}).condition,3);
});
test('Trilogy gates require complete sets, and cash and cooldowns replay exactly',()=>{
 const wallet={armySeries:{}};
 for(const g of laneGroups(wallet)){
  assert.ok(laneGroups(wallet)[g.tier-1].open);
  for(const s of g.list.slice(0,g.needed))wallet.armySeries[s.key]=3;
  if(g.tier<10)assert.equal(laneGroups(wallet)[g.tier].open,false);
  for(const s of g.list.slice(0,g.needed))wallet.armySeries[s.key]=7;
 }
 const entry={row:armySeries[0].stages[0].row};
 const run={laneVersion:4,seriesKey:armySeries[0].key,chapter:0,towerLevel:3,players:Array(10).fill(entry),rivals:Array(4).fill(entry)};
 const sim=makeLane(run);
 assert.ok(sim.towers[0].hp>makeLane({...run,towerLevel:1}).towers[0].hp);
 assert.equal(laneOrder(sim,9),true);
 assert.equal(laneOrder(sim,9),false);
 while(sim.status==='fighting'){
  if(sim.flow<7)laneOrder(sim,10);
  if(sim.flow===7||sim.tick%140===0)laneOrder(sim,0);
  stepLane(sim);
 }
 assert.equal(sim.flow,7);
 assert.equal(flowCost(7),Infinity);
 assert.deepEqual(recoverLane(run,sim.orders,sim.tick),sim);
 assert.throws(()=>recoverLane(run,[[0,2],[0,2]],10));
 assert.throws(()=>recoverLane(run,[[0,10],[0,10]],10));
});

test('Army v2 saves retain income gates and v1 saves retain original costs',async()=>{
 const [row]=JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../web/data/impossible.json',import.meta.url),'utf8'));
 const elite={row,training:{xp:xpAt(50)},finish:'antimatter',edition:7};
 const starter={row:armySeries[0].stages[0].row};
 const run={laneVersion:2,seriesKey:armySeries[0].key,chapter:0,towerLevel:3,players:[elite,starter],rivals:[starter,starter,starter,starter]};
 const s=makeLane(run),unit=s.deck[0];
 assert.equal(unit.finish,elite.finish);
 assert.equal(unit.edition,7);
 assert.ok(unit.cost>cashLimit(6,2)&&unit.cost<=cashLimit(7,2));
 assert.equal(requiredFlow(unit.cost,2),7);
 assert.equal(requiredFlow(laneCard(starter).cost),1);
 assert.throws(()=>recoverLane(run,[[0,0]],0),/Invalid deployment/);
 for(let i=1;i<=6;i++){
  assert.equal(s.flow,i);
  assert.ok(flowCost(i,2)<=cashLimit(i,2));
  while(s.cash<flowCost(i,2)&&s.status==='fighting')stepLane(s);
  assert.equal(laneOrder(s,0),false);
  assert.ok(laneOrder(s,10));
 }
 while(s.cash<unit.cost&&s.status==='fighting')stepLane(s);
 assert.ok(laneOrder(s,0));
 assert.deepEqual(recoverLane(run,s.orders,s.tick),s);
 const legacy=makeLane({...run,laneVersion:1});
 assert.equal(legacy.cash,350);
 assert.equal(legacy.deck[0].cost,1358);
 for(let n=0;n<510;n++)stepLane(legacy);
 assert.equal(laneOrder(legacy,0),true);
 assert.deepEqual(recoverLane({...run,laneVersion:1},legacy.orders,legacy.tick),legacy);
});

test('Army visual effects leave the server combat replay unchanged',()=>{
 const entry={row:armySeries[0].stages[0].row};
 const run={seriesKey:armySeries[0].key,chapter:0,players:[entry],rivals:Array(4).fill(entry)};
 const s=makeLane(run);
 let strike=false,ko=false;
 while(s.status==='fighting'){
  laneOrder(s,0);stepLane(s,true);
  if(s.effects.some(f=>f.damage&&typeof f.ranged==='boolean'))strike=true;
  if(s.effects.some(f=>f.ko))ko=true;
 }
 assert.ok(strike&&ko);
 assert.deepEqual({...s,effects:[]},recoverLane(run,s.orders,s.tick));
});

test('Army v3 saves still deploy all ILL prints at base Flow',async()=>{
 const rows=JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../web/data/impossible.json',import.meta.url),'utf8'));
 const players=rows.map(row=>({row,training:{xp:xpAt(50)}}));
 const unit={row:armySeries[0].stages[0].row};
 const run={laneVersion:3,seriesKey:armySeries[0].key,chapter:0,towerLevel:5,players,rivals:[unit]};
 const s=makeLane(run);
 assert.ok(s.deck.every(c=>c.cost>=4000&&c.cost<=5000&&requiredFlow(c.cost,s.version)===1));
 assert.equal(new Set(s.deck.map(c=>c.cost)).size,rows.length);
 assert.ok(new Set(s.deck.map(c=>c.cooldown)).size>4);
 assert.ok(laneCard(unit).cooldown<Math.min(...s.deck.map(c=>c.cooldown)));
 assert.equal(laneOrder(s,0),false);
 while(s.cash<s.deck[0].cost&&s.status==='fighting')stepLane(s);
 assert.equal(s.flow,1);
 assert.ok(laneOrder(s,0));
 assert.equal(s.ready[0],s.tick+s.deck[0].cooldown);
 assert.deepEqual(recoverLane(run,s.orders,s.tick),s);
});
test('Overlapping melee allies swing together and lethal trades count one bounty',()=>{
 const row=armySeries.flatMap(g=>g.stages).map(c=>c.row).find(row=>laneCard({row}).style==='Melee');
 const card={row};
 const s=makeLane({laneVersion:4,seriesKey:armySeries[0].key,chapter:0,players:[card,card],rivals:[card]});
 s.cash=cashLimit(1,4);
 assert.ok(laneOrder(s,0));assert.ok(laneOrder(s,1));
 s.enemies[0].spawn=1;s.enemies[0].x=162;s.enemies[0].hp=1;
 const cash=s.cash;
 stepLane(s,true);
 assert.equal(s.effects.filter(f=>f.side===0).length,2);
 assert.equal(s.effects.filter(f=>f.side===1).length,1);
 assert.equal(s.effects.filter(f=>f.bounty).length,1);
 assert.equal(s.kills,1);
 assert.equal(s.cash,cash+4+65+9*s.enemies[0].tier);
});

test('Legacy v4 Army Flow raises the wallet limit each battle, with a reachable final tier and deterministic replay',async()=>{
 const rows=JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../web/data/impossible.json',import.meta.url),'utf8'));
 const players=rows.map(row=>({row,training:{xp:xpAt(50)}}));
 const run={laneVersion:4,seriesKey:armySeries[0].key,chapter:0,towerLevel:5,players,rivals:[{row:armySeries[0].stages[0].row}]};
 const s=makeLane(run);
 assert.deepEqual([s.version,s.flow,s.cash],[4,1,300]);
 assert.deepEqual(Array.from({length:7},(_,i)=>cashLimit(i+1,4)),[450,950,1650,2450,3300,4250,5500]);
 assert.ok(s.deck.every(unit=>unit.cost>=4000&&unit.cost<=5000&&requiredFlow(unit.cost,4)>=6&&requiredFlow(unit.cost,4)<=7));
 const expensive=s.deck.findIndex(unit=>unit.cost>cashLimit(6,4));
 assert.ok(expensive>=0);
 for(let i=1;i<=6;i++){
  assert.equal(s.flow,i);
  assert.ok(flowCost(i,4)<=cashLimit(i,4));
  const limit=i===1?cashLimit(i,4):flowCost(i,4);
  while(s.cash<limit&&s.status==='fighting')stepLane(s);
  assert.equal(laneOrder(s,expensive),false);
  assert.ok(laneOrder(s,10));
 }
 assert.equal(laneOrder(s,10),false);
 while(s.cash<s.deck[expensive].cost&&s.status==='fighting')stepLane(s);
 assert.ok(laneOrder(s,expensive));
 assert.deepEqual(recoverLane(run,s.orders,s.tick),s);
 assert.equal(makeLane(run).cash,300);
});

test('Economy routes preserve old links and locked machines only tease at 80% of both requirements',async()=>{
 const {readRoute}=await import('../web/demon-tiers.js');
 const {mineDiscovery}=await import('../web/mine-economy.js');
 for(const [url,tier] of [['#economy','mine'],['#gacha/mine','mine'],['#gacha/upgrades','upgrades'],['#cubes','cubes']]){
  assert.deepEqual(readRoute(url),{section:'economy',tier});
 }
 const reveal=(coins,cursor=0)=>mineDiscovery({coins,mine:{machines:{cursor}}});
 const initial=reveal(0);
 assert.equal(initial.filter(m=>m.visible).length,2);
 assert.ok(initial.every(m=>!m.known));
 assert.equal(reveal(initial[0].cost).filter(m=>m.visible).length,3);
 const price=initial[1].cost;
 assert.equal(reveal(price,9)[1].near,false);
 assert.equal(reveal(price*.79,12)[1].near,false);
 assert.equal(reveal(price*.8,10)[1].near,true);
 assert.equal(reveal(price,11)[1].known,false);
 assert.equal(reveal(price,12)[1].known,true);
 assert.equal(reveal(price,12).filter(m=>m.visible).length,4);
 assert.equal(reveal(0,1)[0].known,true);
});

test('Training shops debit each tier exactly once, enforce run locks and capture the selected Saw Run speed',async()=>{
 const f=fixture(),p=await f.open(),row=(await pool('Easy'))[0];
 f.addCards(p.id,[row]);
 f.store(p.id,w=>{w.playerXp=playerXpAt(4);w.trainingShop={points:31000,totalPoints:31000,clears:149,totalClears:149};});
 const buy=(id,level=0,enabled)=>f.command(p,'training.shop',{id,level,enabled,price:0});
 const start=()=>f.command(p,'difficulty.begin',{id:row[0],version:difficultyMergeVersion});
 assert.equal((await buy('hammer')).status,400);
 assert.equal((await buy('boost')).status,400);
 f.store(p.id,w=>Object.assign(w.trainingShop,{completed:true,clears:150,totalClears:150}));
 const board=(await (await start()).json()).result;
 assert.equal((await buy('bigger')).status,400);
 assert.equal((await f.command(p,'difficulty.sync',{token:board.token,seq:0,leaving:true})).status,200);
 for(const [name,level,balance] of [['hammer',0,29000],['hammer',1,25000],['undo',0,20000],['undo',1,12000],['bigger',0,0]]){
  const res=await buy(name,level);
  assert.equal(res.status,200,name);
  const {wallet:{trainingShop:shop}}=await res.json();
  assert.deepEqual([shop[name],shop.points,shop.totalPoints],[level+1,balance,31000]);
  assert.equal((await buy(name,level)).status,400);
 }
 const fresh=(await (await start()).json()).result;
 assert.deepEqual([fresh.hammers,fresh.undos,fresh.bigger],[2,3,1]);
 assert.equal((await buy('boost',0,true)).status,400);
 const boost=(await (await buy('boost')).json()).wallet.trainingShop;
 assert.deepEqual([boost.clears,boost.enabled,boost.totalClears],[0,true,150]);
 for(const enabled of [false,true]){
  assert.equal((await buy('boost',1,enabled)).status,200);
  const {result}=await (await f.command(p,'drill.begin',{id:row[0],kind:'saw',version:sawDrillVersion,boostStart:!enabled})).json();
  assert.equal(result.boostStart,enabled);
  assert.equal((await buy('boost',1,!enabled)).status,400);
  assert.equal((await f.command(p,'drill.finish',{token:result.token,proof:{ticks:0,trace:[]}})).status,200);
 }
});

test('Bigger balls covers ten consecutive drops including previews, undo restores its count and Hammer only spends on valid hits',async()=>{
 const {openDifficultyRun,placeDifficultyFace,undoDifficultyFaces,useDifficultyTool}=await import('../web/level-difficulty-run.js');
 const row=(await pool('Easy'))[0],wallet={trainingShop:{bigger:1,undo:2,hammer:2}};
 const run=openDifficultyRun(wallet,{row,id:row[0]},0);
 run.queue=[2,5,3,4,0,0,0,0,1,2,3,4,5];
 const tool=(name,id,now=0)=>useDifficultyTool(wallet,run,{tool:name,pieceId:id},now);
 const active=tool('bigger');
 assert.deepEqual([active.tier,...active.next,active.boostLeft],[3,6,4,10]);
 assert.throws(()=>tool('bigger'),/No size boost/);
 const place=i=>placeDifficultyFace(wallet,run,70+140*(i%3),500*i,()=>0);
 place(0);place(1);
 const restored=undoDifficultyFaces(wallet,run,1000);
 assert.deepEqual([restored.undos,restored.boostLeft,restored.tier,...restored.next],[2,10,3,6,4]);
 for(let i=2;i<12;i++){
  const next=place(i);
  assert.equal(next.boostLeft,11-i);
  assert.equal(next.tier,run.queue[0]+Number(i<11));
  assert.equal(next.next[0],run.queue[1]+Number(i<10));
  assert.equal(next.next[1],run.queue[2]+Number(i<9));
 }
 const now=5500;
 run.board=newDifficultyBoard();
 spawnDifficultyFace(run.board,9,110);
 spawnDifficultyFace(run.board,8,310);
 assert.ok(tool('hammer',99,now).missed);
 assert.throws(()=>tool('hammer',1,now),/Hard Demon/);
 assert.equal(run.hammers,2);
 const hit=tool('hammer',2,now);
 assert.equal(hit.hammers,1);
 assert.deepEqual(hit.board.pieces.map(p=>p.tier),[9]);
 assert.throws(()=>undoDifficultyFaces(wallet,run,now),/two more drops/);
});

test('Saw Run boost ramps respect the 700% ceiling and alternate single and paired moving decks',async()=>{
 const {sawTerrainAt,moveSawOverTerrain,sawDeckSupports,twinPlatforms,sawObstaclePosition}=await import('../web/saw-run-terrain.js');
 for(const seed of [0,3,19,211])for(const boost of [true,false])for(const time of [0,80,260,420]){
  const run=makeDrill('saw',seededRandom(seed),sawDrillVersion,boost);
  run.time=time;
  const floor=d=>sawTerrainAt(d,run.trackSeed,run.version);
  const lip=3*2560+680;
  run.dist=lip-1;
  assert.ok(floor(run.dist).booster);
  run.sawHeight=floor(run.dist).height;
  let peak=0;
  for(let i=0;i<280&&run.sawBoostLandedAt===undefined;i++){
   const {speed}=activeDrillPace(run),at=run.dist+speed*drillStep;
   if(i>0)assert.equal(speed,Math.min(390*7,activeDrillPace({...run,launchAt:undefined}).speed*3));
   run.time+=drillStep;
   assert.ok(moveSawOverTerrain(run,at,drillStep,speed));
   run.dist=at;
   peak=Math.max(peak,run.sawHeight);
  }
  assert.ok(run.sawGrounded&&peak>250&&run.dist>=lip+2140&&run.dist<lip+2200);
  assert.ok(sawObstaclePosition(lip,run.trackSeed,40,0,false,run.version)>run.dist+1000);
  const at=5*2560+1190,deck=floor(at);
  assert.ok(deck.bridge.twin);
  assert.notDeepEqual(twinPlatforms(deck.bridge,time),twinPlatforms(deck.bridge,time+1));
  const platforms=twinPlatforms(deck.bridge,run.time),later=floor(at+8*2560).bridge;
  assert.equal(platforms.length+twinPlatforms(later,time).length,3);
  assert.equal(twinPlatforms(sawTerrainAt(at,run.trackSeed,10).bridge,time).length,2);
  for(const p of platforms)assert.equal(sawDeckSupports(deck,at,p.x,run),true);
  if(deck.bridge.single)assert.equal(sawDeckSupports(deck,at,platforms[0].x>0?-155:155,run),false);
  else for(const x of [-102,102])assert.equal(sawDeckSupports(deck,at,x,run),true);
  assert.equal(sawDeckSupports(deck,at,0,{...run,time:0}),twinPlatforms(deck.bridge,0).some(p=>Math.abs(p.x)<=p.half));
 }
 const session={version:sawDrillVersion,kind:'saw',boostStart:true,seed:37,start:0};
 const start=makeDrill('saw',seededRandom(session.seed),sawDrillVersion,true);
 assert.equal(activeDrillPace(start).speed,390*2.5);
 const play=(ticks,checkpoint)=>replayDrill({...session,checkpoint},{ticks,trace:[],from:checkpoint?.ticks||0},3000);
 assert.deepEqual(play(100,play(50)),play(100));
});

test('End game banks 70 percent of the authoritative score once, a spill banks 100 percent',async()=>{
 const f=fixture(),p=await f.open(),row=(await pool('Easy'))[0];
 f.addCards(p.id,[row]);
 f.store(p.id,w=>w.playerXp=playerXpAt(4));
 for(const [overflow,points] of [[false,864],[true,1235]]){
  const res=await f.command(p,'difficulty.begin',{id:row[0],version:difficultyMergeVersion});
  const {result:{token}}=await res.json();
  const finish=(seq,early)=>f.command(p,'difficulty.finish',{token,seq,early,score:99999});
  assert.equal((await finish(0,true)).status,400);
  f.store(p.id,w=>{const r=w.difficultyRun;r.seq=2;r.board.score=1235;r.board.overflow=overflow;});
  if(!overflow)assert.equal((await finish(2,false)).status,400);
  const {result,wallet}=await (await finish(2,true)).json();
  assert.equal(result.early,!overflow);assert.equal(result.banked,points);
  assert.equal(wallet.trainingShop.points,overflow?2099:864);
  assert.equal((await finish(2,true)).status,400);
 }
});

test('Shielded Run costs 200 clears and protects once per run independently of Boost Start',async()=>{
 const f=fixture(),p=await f.open(),row=(await pool('Easy'))[0];
 f.addCards(p.id,[row]);
 f.store(p.id,w=>{w.playerXp=playerXpAt(4);w.trainingShop={boost:1,enabled:false,clears:199,totalClears:349}});
 const buy=(level=0,enabled)=>f.command(p,'training.shop',{id:'shield',level,enabled});
 assert.equal((await buy()).status,400);
 f.store(p.id,w=>{w.trainingShop.clears++});
 const {wallet:{trainingShop:shop}}=await (await buy()).json();
 assert.deepEqual([shop.clears,shop.shieldOn,shop.enabled],[0,true,false]);
 for(const enabled of [true,false,true]){
  assert.equal((await buy(1,enabled)).status,200);
  const {result}=await (await f.command(p,'drill.begin',{id:row[0],kind:'saw',version:sawDrillVersion,shield:!enabled})).json();
  assert.equal(result.shield,enabled);assert.equal(result.boostStart,false);
  assert.equal((await buy(1,!enabled)).status,400);
  assert.equal((await f.command(p,'drill.finish',{token:result.token,proof:{ticks:0,trace:[]}})).status,200);
 }
 for(const shield of [true,false]){
  const run=makeDrill('saw',seededRandom(51),sawDrillVersion,false,shield);
  let saved=0;
  for(let i=0;i<6000&&!run.failed;i++){
   stepDrill(run,drillStep,0);
   if(run.event?.quality==='shield'){saved++;assert.equal(run.shield,false);assert.equal(run.failed,false)}
  }
  assert.equal(saved,Number(shield));assert.ok(run.failed);
 }
});

test('All three launch codes pay exactly once per account including parallel and mixed-case retries',async()=>{
 const f=fixture(),a=await f.open(),b=await f.open();
 for(const p of [a,b])f.store(p.id,w=>{w.playerXp=playerXpAt(3);w.demonBanner={};w.demonKeys=70;w.gems=2.5});
 const claim=(p,code)=>f.command(p,'mine.code',{code});
 for(const [code,keys,gems,coins] of [['Release',10,20,5000],['Sry4delay',20,0,0],['Delaysucks',20,0,0]]){
  const before=await f.wallet(a);
  const res=await Promise.all([claim(a,code),claim(a,' '+code.toUpperCase()+' ')]);
  assert.equal(res.filter(r=>r.status===200).length,1);
  const after=await f.wallet(a);
  assert.deepEqual([after.demonKeys-before.demonKeys,after.gems-before.gems,after.coins-before.coins],[keys,gems,coins]);
  assert.notEqual((await claim(a,code)).status,200);
  assert.equal((await claim(b,code)).status,200);
 }
 assert.equal((await f.wallet(b)).demonKeys,120);
});
test('New minigames have five progressive badge tiers with a final Diamond',()=>{
 for(const kind of ['orb','guess','krillion','words','wordle','minesweeper','nonogram']){
  const item=achievements.find(x=>x.id==='mini-'+kind);
  assert.equal(item.stages.length,5);
  assert.equal(item.stages.at(-1).material,'Diamond');
  assert.ok(item.goal>=60);
 }
});

test('Army guidance recommends only open chapters and handles the last trilogy',async()=>{
 const {nextArmyStage,laneUnlocked}=await import('../web/lane-battle.js');
 const wallet={armySeries:{}},first=armySeries[0];
 wallet.armySeries[first.key]=3;
 assert.equal(nextArmyStage(wallet,first).chapter,2);
 wallet.armySeries[first.key]=7;
 const normal=nextArmyStage(wallet,first);
 assert.equal(normal.tier,2);
 assert.equal(normal.series.name,'Hexagon HyperDrive');
 assert.equal(normal.chapter,0);
 const groups=laneGroups(wallet);
 for(const g of groups.slice(0,5))for(const series of g.list)wallet.armySeries[series.key]=7;
 const [a,b]=groups[5].list;
 wallet.armySeries[a.key]=7;wallet.armySeries[b.key]=1;
 let next=nextArmyStage(wallet,a);
 assert.equal(next.series,b);assert.equal(next.chapter,1);
 const visited=new Set();
 while(next){
  const {series,chapter}=next,key=series.key+'/'+chapter;
  assert.ok(!visited.has(key)&&laneUnlocked(wallet,series,chapter),key);
  visited.add(key);
  wallet.armySeries[series.key]|=1<<chapter;
  next=nextArmyStage(wallet,series);
 }
 assert.ok(armySeries.every(s=>wallet.armySeries[s.key]===7));
});

test('Army v7 elite Flow gates and stats affect new player deployments only',async()=>{
 const rows=await pool('Extreme Demon'),series=armySeries[0];
 const roster=[...rows.filter(r=>[6,7,8,11,151].includes(r[10])),(await pool('Impossible'))[0]];
 assert.equal(roster.length,6);
 for(const row of roster){
  const card={row},run={laneVersion:7,seriesKey:series.key,chapter:0,towerLevel:5,players:[card],rivals:[card]};
  const s=makeLane(run),prev=makeLane({...run,laneVersion:5}),unit=s.deck[0],old=prev.deck[0];
  const [flow,hp,atk]=row[6]==='Impossible'?[7,10,15]:row[10]<=10?[6,8,12]:row[10]===11?[5,5,8]:[4,3,5];
  assert.equal(unit.flow,flow);
  assert.equal(unit.cost,old.cost);
  assert.equal(unit.maxHp,Math.round(old.maxHp*(100+hp)/100));
  assert.equal(unit.attack,Math.round(old.attack*(100+atk)/100));
  assert.equal(s.enemies[0].attack,prev.enemies[0].attack);
  assert.equal(s.enemies[0].hp,prev.enemies[0].hp);
  s.cash=cashLimit(flow-1,7);s.flow=flow-1;
  assert.equal(laneOrder(s,0),false);
  s.flow=flow;s.cash=cashLimit(flow,7);
  assert.ok(laneOrder(s,0));
  assert.equal(laneOrder(s,0),false);
  prev.flow=requiredFlow(old.cost,5);prev.cash=old.cost;
  assert.ok(laneOrder(prev,0));
 }
});

test('Army and PvP use distinct GD impacts with recorded release and hit clips',async()=>{
 const {attackFinish}=await import('../web/attack-particles.js');
 const {laneMove,contactTicks}=await import('../web/lane-feedback.js');
 const clips={...gdArenaCore,...gdArenaElements,...gdBloopCues,...gdArenaPhysical,...kingdomBattleClips};
 const styles=new Set();
 for(const [id,scene] of arenaAttackScenes){
  styles.add(attackFinish(id,scene.art).join('/'));
  for(const slot of ['strike','pulse','ultimate']){
   const f={sourceCard:id,slot,signature:slot!=='strike',art:scene.art,damage:1};
   const move=laneMove(f),sound=arenaSoundFor(move);
   assert.ok(contactTicks(f)>0&&contactTicks(f)<12);
   assert.equal(move.arenaScene,id);
   assert.ok(clips[sound.release]&&clips[sound.hit],id+' '+slot);
  }
 }
 assert.ok(styles.size>=115);
 assert.deepEqual([126242564,86407629,142896409].map(id=>attackFinish(id)[0]),['embers','spray','rail']);
});

test('Live Army Flow takes time, cannot be rushed and replays the same cooldown',()=>{
 const series=armySeries[0],starter={row:series.stages[0].row};
 const run={seriesKey:series.key,chapter:0,towerLevel:5,players:[starter],rivals:[starter]};
 const s=makeLane(run);
 assert.equal(s.version,8);
 assert.equal(flowCost(1),280);
 for(let i=0;i<59;i++)stepLane(s);
 assert.equal(s.cash,550);
 assert.equal(laneOrder(s,10),false);
 stepLane(s);
 assert.ok(laneOrder(s,10));
 assert.equal(s.flow,2);
 assert.equal(s.flowReady,160);
 assert.equal(laneOrder(s,10),false);
 assert.throws(()=>recoverLane(run,[[59,10]],60),/Invalid deployment/);
 assert.deepEqual(recoverLane(run,s.orders,s.tick),s);
 const funded=makeLane(run);
 // A full bank and even an uncontested lane cannot bypass any cooldown.
 funded.enemies[0].speed=0;
 for(let i=1;i<=6;i++){
  funded.cash=cashLimit(i);
  while(funded.tick<funded.flowReady){assert.equal(laneOrder(funded,10),false);stepLane(funded)}
  assert.ok(laneOrder(funded,10));
 }
 assert.equal(funded.flow,7);
 assert.equal(funded.tick,38*20);
});

test('Army starters stay affordable after training and player Demon bonuses climb with difficulty',async()=>{
 const {startCash,cashPerSecond,canOrder}=await import('../web/lane-battle.js');
 assert.deepEqual([startCash(),cashPerSecond(1),startCash(7),cashPerSecond(1,7)],[550,70,300,44]);
 for(const name of difficulties.slice(0,6)){
  const row=(await pool(name))[0],player={row,training:{xp:xpAt(50)},finish:'antimatter'};
  const lane=makeLane({seriesKey:armySeries[0].key,chapter:0,players:[player],rivals:[{row}]});
  assert.ok(canOrder(lane,0),name);
 }
 const bonuses=[[2,8,8],[2,18,18],[2,32,32],[3,50,50],[4,120,125],[5,130,135],[6,140,145],[7,160,165]];
 const extremes=await pool('Extreme Demon');
 const rows=[...await Promise.all(difficulties.slice(6,10).map(async name=>(await pool(name))[0])),
  ...[151,11,1].map(rank=>extremes.find(row=>row[10]===rank)),(await pool('Impossible'))[0]];
 rows.forEach((row,i)=>{
  const unit=laneCard({row}),base=laneCard({row},8,false),[flow,hp,atk]=bonuses[i];
  assert.equal(unit.flow,flow);
  assert.equal(base.boost,undefined);
  assert.equal(unit.maxHp,Math.round(base.maxHp*(100+hp)/100));
  assert.equal(unit.attack,Math.round(base.attack*(100+atk)/100));
  assert.ok(unit.cost<=cashLimit(flow));
 });
});

test('Army loans one starter only when all available prints are Demons',async()=>{
 const {armyTrialSlots}=await import('../web/lane-battle.js');
 const {armyTrialIds}=await import('../web/army-trilogy.js');
 const {prepareGameAction}=await import('../web/game-rules.js');
 const row=(await pool('Hard Demon'))[0],demon={id:row[0],row,copies:1},now=123456;
 const w={...newWallet(),playerXp:playerXpAt(8)},series=armySeries[0],id=armyTrialIds[0];
 const easy={id,row:(await pool('Easy')).find(r=>r[0]===id),copies:1};
 assert.deepEqual(armyTrialSlots([],w,now),armyTrialIds);
 assert.deepEqual(armyTrialSlots([demon],w,now),[id]);
 assert.deepEqual(armyTrialSlots([demon,easy],w,now),[]);
 assert.deepEqual(armyTrialSlots([demon],{injuries:{[demon.id]:now+1}},now),[]);
 const start=async ids=>(await prepareGameAction('army.begin',{ids,seriesKey:series.key,map:series.map,
  chapter:0,tier:series.stages[0].tier,encounterVersion:armyEncounterVersion},pool)).apply(w,[demon],new Map(),now,true);
 await assert.rejects(start([id,id]),/owned Army/);
 await assert.rejects(start([armyTrialIds[1]]),/owned Army/);
 const run=await start([id,demon.id]);
 assert.ok(laneOrder(makeLane(run),0));
});

test('Dorabae 6-2 staggers waves and is winnable with untrained Insane and Hard Demon cards',async()=>{
 const {activeRivals,laneHz}=await import('../web/lane-battle.js');
 const series=armySeries.find(s=>s.key==='choose-way'),chapter=1,tier=series.stages[chapter].tier;
 const rows=await pool(difficulties[tier]),hard=await pool('Hard Demon');
 const run={seriesKey:series.key,chapter,tier,towerLevel:1,encounterVersion:armyEncounterVersion,
  players:[{row:rows.find(r=>r[0]===12057578)},{row:hard.find(r=>r[0]===4284013)}], // Unity and Nine Circles
  rivals:armyRivals(rows,tier,chapter,series)};
 const s=makeLane(run);
 assert.ok(laneOrder(s,0));
 let spawns=0,last=0;
 while(s.status==='fighting'&&s.tick<120*laneHz){
  if(s.tick%10===0)laneOrder(s,s.flow===1?10:1);
  stepLane(s);
  const living=activeRivals(s);
  assert.ok(living.filter(r=>!r.boss).length<=3);
  assert.ok(living.filter(r=>r.boss).length<=1);
  if(s.kills+living.length!==spawns){
   assert.equal(s.kills+living.length,++spawns);
   assert.ok(s.tick-last>=3*laneHz);
   last=s.tick;
  }
 }
 assert.equal(s.status,'won');
 assert.deepEqual(recoverLane(run,s.orders,s.tick),s);
 const idle=makeLane(run);
 while(idle.status==='fighting'&&idle.tick<120*laneHz){
  stepLane(idle);
  assert.ok(activeRivals(idle).filter(r=>!r.boss).length<=3);
 }
 assert.equal(idle.status,'lost');
});

test('A living boss blocks a second boss and the return clock starts on defeat',()=>{
 const entry={row:armySeries[0].stages[0].row};
 const s=makeLane({seriesKey:armySeries[0].key,chapter:0,players:[entry],rivals:[entry]});
 s.towers[0].hp=1e9;
 const first=s.nextBoss;
 while(s.tick<=first+s.bossInterval)stepLane(s);
 assert.equal(s.bosses,1);
 assert.equal(s.nextBoss,null);
 assert.ok(laneOrder(s,0));
 s.enemies[0].hp=1;s.enemies[0].x=s.units[0].x+1;
 stepLane(s);
 assert.equal(s.nextBoss,s.tick+s.bossInterval);
 const due=s.nextBoss;
 s.towers[1].hp=1e9;
 while(s.tick<due-1)stepLane(s);
 assert.equal(s.bosses,1);
 stepLane(s);
 assert.equal(s.bosses,2);
});

test('Legacy v7 Army bosses overlap, regulars respawn, and the old draw timer does not stop waves',async()=>{
 const {activeRivals,laneTimeout}=await import('../web/lane-battle.js');
 const series=armySeries[0],entry={row:series.stages[0].row};
 const s=makeLane({laneVersion:7,seriesKey:series.key,chapter:0,players:[entry],rivals:[entry,entry]});
 s.towers[0].hp=1e9;
 const first=s.nextBoss;
 while(s.tick<first+s.bossInterval-1)stepLane(s);
 assert.equal(s.bosses,1);
 stepLane(s);
 const bosses=activeRivals(s).filter(u=>u.boss);
 assert.equal(bosses.length,2);
 assert.equal(bosses[1].spawn-bosses[0].spawn,s.bossInterval);
 assert.equal(bosses[1].kit.signatureName,series.stages[0].ability.name);
 assert.equal(bosses[1].ready,0);
 assert.ok(activeRivals(s).filter(u=>!u.boss).length>1);
 while(s.tick<=laneTimeout)stepLane(s);
 assert.equal(s.status,'fighting');
 assert.ok(s.bosses>6);
});

test('A tower in reach wins targeting priority even before the tenth rival or boss arrives',()=>{
 const series=armySeries[0],entry={row:series.stages[0].row};
 const run={seriesKey:series.key,chapter:0,players:[entry],rivals:Array(10).fill(entry)};
 const s=makeLane(run);
 s.cash=450;assert.ok(laneOrder(s,0));
 s.units[0].x=s.towers[1].x-80;s.towers[1].hp=1;
 s.enemies[0].spawn=1;
 stepLane(s,true);
 assert.equal(s.status,'won');
 assert.equal(s.next,1);
 assert.equal(s.kills,0);
 assert.equal(s.enemies[0].hp,s.enemies[0].maxHp);
 assert.equal(s.effects[0].tower,true);
 const old=makeLane({...run,laneVersion:4});
 old.cash=450;laneOrder(old,0);
 old.units[0].x=old.towers[1].x-80;old.towers[1].hp=1;
 stepLane(old);
 assert.equal(old.towers[1].hp,1);
 assert.equal(old.status,'fighting');
});

test('Every Extreme and Impossible card uses a finite attack period and resolves its opening ability in Army',async()=>{
 const basic={row:(await pool('Easy'))[0]},series=armySeries[0];
 const cards=[...await pool('Extreme Demon'),...await pool('Impossible')];
 const periods=new Set();
 for(const row of cards){
  const s=makeLane({seriesKey:series.key,chapter:0,players:[{row}],rivals:[basic,basic]});
  s.flow=7;s.cash=cashLimit(7);assert.ok(laneOrder(s,0));
  const unit=s.units[0],target=s.enemies[0];
  unit.x=850;target.x=940;target.spawn=1;target.hp=target.maxHp=80000;
  stepLane(s,true);
  const special=s.effects.find(f=>f.side===0&&f.signature);
  assert.ok(special?.art&&special.sourceCard===row[0],row[1]);
  assert.ok(Number.isFinite(unit.ready)&&unit.ready>0&&Number.isFinite(target.hp));
  assert.ok(unit.period>0&&unit.timer===unit.period);
  periods.add(unit.period);
 }
 assert.ok(periods.size>2);
});

test('starter draws can be split across visits without repeating the Insane or changing standard pulls',async()=>{
 const f=fixture(),player=await f.open('split-starter-draws');
 const run=async (action,args={})=>{
  const response=await f.command(player,action,args);
  assert.equal(response.status,200,action);
  return response.json();
 };
 const pull=quantity=>run('demon.pull',{banner:'standard',quantity});
 await run('disclaimer.confirm',{version:disclaimerVersion});
 await run('tutorial.start');
 const first=await pull(1);
 assert.equal(first.opening.rows.filter(row=>row[6]==='Insane').length,1);
 assert.equal(first.wallet.tutorial.draws,1);
 assert.equal((await f.command(player,'demon.pull',{banner:'standard',quantity:10})).status,400);
 await run('tutorial.start');
 const next=await pull(1),rest=await pull(8);
 assert.equal(next.wallet.tutorial.draws,2);
 assert.ok([...next.opening.rows,...rest.opening.rows].every(row=>['Auto','Easy','Normal'].includes(row[6])));
 assert.equal(rest.wallet.tutorial.phase,'squad');
 assert.equal(rest.wallet.demonKeys-(rest.wallet.achievementKeysPaid||0),first.wallet.demonKeys-(first.wallet.achievementKeysPaid||0)-9);
 assert.equal((await f.command(player,'demon.pull',{banner:'standard',quantity:8})).status,400);
 assert.ok(!(await pull(1)).opening.starter);
});

test('GDInvest locks, validates, settles once, and shares prices and demand between profiles',async t=>{
 const now=1_800_000_000_000;
 t.mock.timers.enable({apis:['Date'],now});
 const f=fixture(),a=await f.open(),b=await f.open();
 const market=p=>f.call('/api/game?view=invest',p);
 assert.equal((await market(a)).status,403);
 assert.equal((await f.command(a,'invest.trade',{})).status,403);
 const skill=mineSkill('gdInvest');
 for(const p of [a,b]){
  f.store(p.id,w=>{w.playerXp=playerXpAt(15);w.coins=skill.price+10_000_000;
   w.mine={skills:{cycle:true},machines:{scratch:20},workMs:skill.workMs,collectedAt:now,productionVersion:4};});
  assert.equal((await f.command(p,'mine.skill',{id:'gdInvest'})).status,200);
 }
 const read=async p=>(await (await market(p)).json()).invest;
 const [before,other]=await Promise.all([read(a),read(b)]);
 assert.deepEqual(before.quotes,other.quotes);
 assert.equal(Object.keys(before.quotes).length,6);
 for(const q of Object.values(before.quotes))assert.ok(q.prices.length===721&&q.prices.every(n=>Number.isSafeInteger(n)&&n>0));
 const order={tick:before.tick,side:'buy',symbol:'GDK',units:10};
 const trade=(args,id)=>f.command(a,'invest.trade',{...order,...args},id);
 for(const args of [{symbol:'__proto__'},{side:'sell'},{price:1},{units:-1},{units:1.5},{units:'2'},{units:1e7},{units:1e12},{tick:order.tick-1}])
  {const res=await trade(args);assert.ok([400,409].includes(res.status),JSON.stringify([args,res.status]));}
 const id=crypto.randomUUID(),placed=await Promise.all([trade({},id),trade({},id)]);
 for(const r of placed)assert.equal(r.status,200);
 const {result}=await placed[0].json();
 assert.equal(result.price,before.quotes.GDK.prices.at(-1));
 assert.equal(result.total,result.price*10+Math.ceil(result.price*10/400));
 const after=await read(a);
 assert.equal(after.coins,before.coins-result.total);
 assert.equal(after.book.positions.GDK.units,10);
 assert.equal(after.book.orders,1);
 assert.equal((await read(b)).book.orders,undefined);
 assert.equal((await trade({})).status,429);
 t.mock.timers.setTime(now+10000);
 assert.equal((await trade({})).status,409);
 const update=await read(b);
 assert.equal(update.quotes.GDK.held,10);
 assert.deepEqual(update.quotes,(await read(a)).quotes);
 assert.deepEqual(update.quotes.GDK.prices.slice(0,-1),before.quotes.GDK.prices.slice(1));
 const sell=async units=>trade({tick:update.tick,side:'sell',units});
 assert.equal((await sell(11)).status,400);
 const partial=(await (await sell(4)).json()).result;
 t.mock.timers.setTime(now+12000);
 const left=(await (await sell(6)).json()).result;
 const book=(await read(a)).book;
 assert.deepEqual(book.positions,{});
 assert.equal(book.realized,partial.total+left.total-result.total);
 assert.equal(book.orders,3);
 assert.equal(f.sqlite.prepare('SELECT units FROM game_market_holdings WHERE player_id=?').get(a.id).units,0);
});

test('GDInvest controls are owner-only, bounded, replay safe, private during events and expiring',async t=>{
 const now=1_800_000_000_000;
 t.mock.timers.enable({apis:['Date'],now});
 const discord='123456789012345678',account={discordUser:discord,adminDiscordId:discord};
 const f=fixture(account),p=await f.open();
 const api=(body,from)=>f.call('/api/game?view=admin-market',{...p,body,from});
 const cmd={symbol:'POB',direction:'up',strength:2,minutes:2,revision:null,requestId:crypto.randomUUID()};
 const quotes=async()=> (await (await f.call('/api/game?view=invest',p)).json()).invest.quotes;
 f.store(p.id,w=>{w.playerXp=playerXpAt(15);w.mine={skills:{gdInvest:true}}});
 const before=await quotes();
 assert.equal((await api(cmd,'https://other.example')).status,403);
 const initial=await (await api()).json();
 assert.equal(initial.rows.length,6);
 for(const bad of [{symbol:'xxx'},{direction:'bad'},{direction:'clear'},{strength:3},{strength:-1},{minutes:60},{revision:1},{requestId:''},{price:1}]){
  assert.equal((await api({...cmd,...bad})).status,400);
 }
 const action=async body=>{
  const r=await api(body);assert.equal(r.status,200);
  return (await r.json()).rows.find(r=>r.symbol===cmd.symbol);
 };
 const row=await action(cmd);
 assert.equal(row.price,before.POB.prices.at(-1));
 assert.equal(row.event.end-row.event.start,12);
 assert.equal(row.revision,cmd.requestId);
 const during=await quotes();
 assert.deepEqual(Object.keys(during.POB).sort(),['held','prices']);
 assert.deepEqual(during.POB.prices,before.POB.prices);
 assert.equal('revision' in during.POB,false);
 assert.deepEqual(during.RBY,before.RBY);
 t.mock.timers.setTime(now+10000);
 assert.deepEqual((await action(cmd)).event,row.event);
 assert.equal((await api({...cmd,requestId:crypto.randomUUID()})).status,409);
 t.mock.timers.setTime(now+120000);
 assert.equal((await quotes()).POB.event,undefined);
 assert.equal((await action(cmd)).event,undefined);
 const wild=await action({...cmd,revision:row.revision,direction:'wild',requestId:crypto.randomUUID()});
 const down=await action({...cmd,revision:wild.revision,direction:'down',requestId:crypto.randomUUID()});
 assert.equal(down.event.direction,'down');
 const stop={symbol:'POB',direction:'clear',requestId:crypto.randomUUID(),revision:down.revision};
 assert.equal((await action(stop)).event,undefined);
 assert.equal((await quotes()).POB.event,undefined);
 account.discordUser='123456789012345679';
 await f.open();
 assert.equal((await api()).status,403);
 assert.equal((await api(cmd)).status,403);
});

test('GDInvest preserves the old two-hour chart and last price on upgrade',async()=>{
 const {exchange}=await import('../server/gd-invest.mjs');
 const {listings}=await import('../web/invest-rules.js');
 const f=fixture(),now=1_800_000_000_000;
 const old=Object.fromEntries(listings.map(({symbol,base})=>[symbol,{prices:Array.from({length:241},(_,i)=>base+i),held:2,momentum:0}]));
 f.sqlite.prepare('INSERT INTO game_market(id,tick,quotes) VALUES(1,?,?)').run(now/30000,JSON.stringify(old));
 const market=await exchange(f.DB,now);
 assert.equal(market.tick,now/10000);
 for(const {symbol} of listings){
  const a=market.quotes[symbol];
  assert.equal(a.prices.length,721);
  assert.deepEqual(a.prices.filter((v,i)=>i%3===0),old[symbol].prices);
  assert.equal(a.held,2);
 }
 assert.deepEqual(await exchange(f.DB,now+9999),market);
 const later=await exchange(f.DB,now+86400000);
 assert.equal(later.quotes.SLV.prices.length,721);
});

test('GDInvest steers prices gradually and keeps big swings within guardrails',async()=>{
 const {advanceMarket}=await import('../server/market-motion.mjs');
 const {listings}=await import('../web/invest-rules.js');
 const steer=direction=>{
  const quotes={GDK:{prices:[52000],momentum:0,event:{direction,strength:2,start:0,end:12}}};
  advanceMarket(quotes,1,12,{},()=>.5);
  assert.equal(quotes.GDK.event,undefined);
  return quotes.GDK.prices;
 };
 const up=steer('up'),down=steer('down');
 assert.ok(up.at(-1)>78000&&down.at(-1)<31000);
 assert.ok(up[1]<55500&&down[1]>48500);
 let seed=42;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
 const quotes={};
 let rallies=0,dips=0,steady=0;
 for(let batch=0;batch<120;batch++){
  advanceMarket(quotes,batch*720+1,720,{},rng);
  for(const {symbol,base,volatility} of listings){
   const a=quotes[symbol].prices;
   assert.ok(a.every((price,i)=>price>=base*.3&&price<=base*3&&(!i||Math.abs(price-a[i-1])<=(.045+2*volatility)*a[i-1]+.501)));
   for(let i=90;i<=720;i+=90){
    if(symbol==='POB'&&a[i]/a[i-90]>=1.5)rallies++;
    if(symbol==='POB'&&a[i]/a[i-90]<=.5)dips++;
    if(symbol==='GDK'&&a[i]/a[i-90]>=1.5)steady++;
   }
  }
 }
 assert.ok(rallies>15&&rallies<150&&dips>0&&steady<rallies);
});

test('GDInvest stays private by default, economy privacy removes server fields, ledger stays private',async()=>{
 const f=fixture(),p=await f.open(),v=await f.open();
 f.store(p.id,w=>{w.playerXp=playerXpAt(14);w.mine={skills:{gdInvest:true}};w.invest={orders:1,history:[{}],positions:{SLV:{units:4,cost:30000}}};});
 const lookup=async()=> (await (await f.call('/api/players?player='+p.id,v)).json()).stats;
 assert.equal((await lookup()).invest,undefined);
 assert.equal((await f.command(p,'profile.privacy',{shareInvest:true,shareEconomy:false})).status,200);
 const stats=await lookup();
 assert.equal(stats.coins,undefined);assert.equal(stats.gems,undefined);assert.equal(stats.mine,undefined);
 assert.equal(stats.invest.positions[0].units,4);
 assert.equal(stats.invest.history,undefined);
 assert.equal((await f.command(p,'profile.privacy',{shareInvest:false})).status,200);
 assert.equal((await lookup()).invest,undefined);
});

test('The post-tutorial XP curve and endgame mine stay in bounds online and away',()=>{
 assert.deepEqual([1,2,20].map(playerXpAt),[100,269,14920]);
 const w={coins:0,mine:{collectedAt:1000,productionVersion:4,machines:Object.fromEntries(mineMachines.map(m=>[m.id,200])),
  skills:Object.fromEntries(mineSkills.map(s=>[s.id,true]))},achievementBonusBp:{mine:1130}};
 assert.ok(mineWalletRate(w)>1.818e9&&mineWalletRate(w)<=4e9);
 w.achievementBonusBp.mine=100000;
 assert.equal(mineWalletRate(w),4e9);
 assert.equal(settleMine(w,1000+mineAwayLimit).coins,36e12);
 assert.equal(settleMine(w,1000+2*mineAwayLimit).coins,72e12);
});

test('market rollout preserves player levels, threshold edges and leaderboard XP in existing saves',async()=>{
 const f=fixture(),p=await f.open();
 const sql=fs.readFileSync(new URL('../drizzle/0038_invest.sql',import.meta.url),'utf8').split('--> statement-breakpoint')[0];
 for(const [oldXp,expected,level] of [[0,0,0],[99,99,0],[100,100,1],[229,268,1],[230,269,2],[11499,14919,19],[11500,14920,20]]){
  f.store(p.id,w=>{w.playerXp=oldXp;w.keys=71});
  f.sqlite.prepare('UPDATE game_profiles SET ranking_xp=? WHERE player_id=?').run(oldXp,p.id);
  f.sqlite.exec(sql);
  const r=f.sqlite.prepare('SELECT wallet,ranking_xp FROM game_profiles WHERE player_id=?').get(p.id);
  const wallet=JSON.parse(r.wallet);
  assert.equal(wallet.playerXp,expected);
  assert.equal(r.ranking_xp,expected);
  assert.equal(playerProgress(wallet.playerXp).level,level);
  assert.equal(wallet.keys,71);
 }
});

function wikiFixture(){
 const account={discordUser:'122223333444455550',adminDiscordId:'122223333444455550'};
 const f=fixture(account);
 const as=i=>{account.discordUser=account.adminDiscordId.slice(0,-1)+i};
 const enter=async i=>{as(i);return f.open()};
 async function api(i,action,payload={},status=200){
  as(i);
  const response=await f.call('/api/game?view=wiki',{body:{action,request:crypto.randomUUID(),...payload}});
  const data=await response.json();assert.equal(response.status,status,action+' '+JSON.stringify(data).slice(0,260));
  return data;
 }
 const notices=async i=>{as(i);return (await f.call('/api/game?view=notifications&wiki=1')).json()};
 return {f,enter,as,api,notices};
}
test('Kingdom Wiki uses the game identity, announces once and separates account saves',async()=>{
 const {enter,api,notices,f}=wikiFixture();
 const a=await enter(0);await enter(1);
 assert.equal((await api(0,'boot')).me.admin,true);
 assert.equal((await api(1,'boot')).me.admin,false);
 const launch=await notices(1);assert.ok(launch.list.find(n=>n.kind==='wiki-launch'&&n.wikiTarget==='home'));
 assert.equal((await notices(1)).list.filter(n=>n.kind==='wiki-launch').length,1);
 await api(1,'save',{topic:'cube/459',on:true});await api(1,'task',{index:3,on:true});
 const state=await api(1,'boot');assert.deepEqual(state.saved,['cube/459']);assert.equal(state.tasks,8);
 const other=await api(0,'boot');assert.deepEqual(other.saved,[]);assert.equal(other.tasks,0);
 await api(1,'post',{topic:'help',author:a.id,text:'Pretending to be someone else'},400);
 await api(1,'post',{topic:'help',text:'<svg onload="bad()">'},400);
 await api(1,'protect',{topic:'cards',on:true},403);
 await api(1,'read',{topic:'card/99999999999'},404);
 const guest=fixture(),g=await guest.open();
 assert.equal((await guest.call('/api/game?view=wiki',{...g,body:{action:'boot'}})).status,401);
 assert.equal((await f.call('/api/game?view=wiki',{body:{action:'boot'},from:'https://other.invalid'})).status,403);
});
test('Kingdom Wiki checks exact ILL ownership for every request and revokes the last copy',async()=>{
 const {enter,api,f,notices}=wikiFixture();await enter(0);const a=await enter(1),b=await enter(2);
 const [first,second]=await pool('Impossible'),topic='card/'+first[0];
 f.addCards(a.id,[first]);f.addCards(b.id,[second]);
 assert.deepEqual((await api(1,'boot')).owned.map(r=>r[0]),[first[0]]);
 assert.equal((await api(1,'boot')).owned[0][1],first[1]);
 const x=await api(1,'post',{topic,text:'Private thread',question:true});const post=x.posts[0].id;
 await api(1,'save',{topic,on:true});
 await api(1,'edit',{topic,intro:'Our guide',body:'How we use this level in a squad.',reason:'Team play',base:0});
 for(const n of [0,2]){
  for(const action of ['read','save','post','edit','history','vote','accept','report','remove','protect','restore','redact']){
   await api(n,action,{topic,post,on:true,text:'This must stay private'},404);
  }
  const results=await api(n,'boot');assert.ok(!JSON.stringify(results).includes(first[1]));
  assert.deepEqual(results.questions,[]);assert.deepEqual(results.recent,[]);
 }
 await api(0,'read',{topic:'secret-vault'},404);
 await api(1,'post',{topic:'cards',text:'Look at '+first[1]},400);
 f.addCards(b.id,[first]);
 assert.equal((await api(2,'read',{topic})).posts[0].text,'Private thread');
 await api(2,'post',{topic,parent:post,text:'I have this one too.'});
 assert.ok(!(await notices(1)).list.some(n=>n.wikiTarget?.includes(topic)));
 f.sqlite.prepare("UPDATE game_cards SET card=json_set(card,'$.copies',0) WHERE player_id=? AND level_id=?").run(a.id,first[0]);
 await api(1,'read',{topic},404);await api(1,'post',{topic,text:'Can I still post?'},404);
 assert.deepEqual((await api(1,'boot')).saved,[]);assert.deepEqual((await api(1,'check')).owned,[]);
 f.sqlite.prepare("DELETE FROM game_cards WHERE player_id=? AND level_id=?").run(a.id,first[0]);
 await api(1,'history',{topic},404);
});
test('Kingdom Wiki allows edits, handles stale versions, restores and moderates',async()=>{
 const {enter,api}=wikiFixture();await enter(0);await enter(1);await enter(2);
 const initial={base:0,title:'My first guide',intro:'Squad ideas',body:'How to make your first squad.',reason:'Testing'};
 const {topic}=await api(1,'create',initial);
 const second=await api(2,'edit',{...initial,topic,base:1,reason:'Update',body:'One more approach to building a squad.'});
 assert.equal(second.version,2);
 await api(1,'edit',{...initial,topic,base:1},409);
 const history=await api(1,'history',{topic});assert.deepEqual(history.history.map(r=>r.version),[2,1]);
 assert.equal((await api(1,'restore',{topic,base:2,version:1})).edit.body,initial.body);
 await api(2,'report',{topic,post:0});
 assert.equal((await api(0,'boot')).flags.length,1);
 await api(0,'protect',{topic,on:true});
 await api(2,'edit',{...initial,topic,base:3},403);
 await api(0,'hide',{topic,on:true});
 await api(1,'read',{topic},404);assert.deepEqual((await api(1,'boot')).articles,[]);
 await api(0,'hide',{topic,on:false});
 assert.equal((await api(2,'read',{topic})).version,3);
});
test('Kingdom Wiki routes replies and accepted answers, rejects spoofing and duplicate actions',async()=>{
 const {api,enter,notices}=wikiFixture();await enter(0);await enter(1);await enter(2);
 const topic='cube/459',payload={topic,question:true,text:'How do I earn it?',request:crypto.randomUUID()};
 const parent=(await api(1,'post',payload)).posts[0].id;
 assert.equal((await api(1,'post',payload)).posts.length,1);
 assert.equal((await api(2,'boot')).questions[0].id,parent);
 const post=(await api(2,'post',{topic,parent,text:'Clear 30 different Army trilogies.'})).posts[0].id;
 assert.ok((await notices(1)).list.some(n=>n.kind==='wiki-reply'&&n.wikiTarget===topic+'~'+parent));
 await api(2,'accept',{topic,post},403);
 await api(1,'vote',{topic,post,on:true});
 await api(1,'accept',{topic,post});
 assert.ok((await notices(2)).list.some(n=>n.kind==='wiki-solved'));
 assert.equal((await api(1,'boot')).questions.length,0);
 await api(1,'remove',{topic,post},403);
 await api(0,'remove',{topic,post});
 assert.equal((await api(1,'boot')).questions.length,1);
});


test('Level Difficulty cushions a clean landing, settles and keeps the presentation out of the saved board',()=>{
 const b=newDifficultyBoard(),hits=[];
 spawnDifficultyFace(b,0,210);
 const server=copyDifficultyBoard(b);
 let rebound=0,landingTick=0;
 for(let i=0;i<180&&!b.sleeping;i++){
  stepDifficultyBoard(b,1,null,{onImpact:(...hit)=>hits.push(hit)});
  const p=b.pieces[0];
  if(hits.length){
   landingTick||=b.tick;
   rebound=Math.max(rebound,difficultyHeight-difficultyFaces[p.tier].radius-p.y);
  }
 }
 assert.equal(hits.length,1);
 assert.deepEqual(hits[0].slice(0,3),[1,0,-1]);
 assert.equal(landingTick,75);
 assert.ok(rebound>16&&rebound<20);
 assert.ok(b.sleeping&&b.tick<=150);
 stepDifficultyBoard(server,180);
 assert.deepEqual(b,server);
 assert.equal(b.score,0);
 assert.equal(b.pieces[0].x,210);
});

test('Level Difficulty tips a straight tower without steering a normal pair or handing out merges',()=>{
 let b=newDifficultyBoard();
 for(const tier of [0,1,2])b=simulateDifficultyDrop(b,tier,210).board;
 assert.equal(b.score,0);
 assert.equal(b.pieces.length,3);
 assert.ok(b.sleeping&&b.pieces.every(p=>p.y>450));
 assert.ok(b.pieces.some(p=>p.x<190)&&b.pieces.some(p=>p.x>230));
 const single=simulateDifficultyDrop(newDifficultyBoard(),0,210).board;
 const hit=simulateDifficultyDrop(single,0,210);
 assert.equal(hit.merges.length,1);
 assert.equal(hit.board.pieces[0].x,210);
 const miss=simulateDifficultyDrop(single,0,237);
 assert.equal(miss.board.score,0);
 assert.equal(miss.board.pieces.length,2);
});

test('Level Difficulty preserves high-speed contacts and limits extreme rebounds without changing the tick rate',()=>{
 const b=copyDifficultyBoard({...newDifficultyBoard(),sleeping:false,serial:2,
  pieces:[{id:1,tier:0,x:100,y:200,vy:21},{id:2,tier:0,x:125,y:210}]});
 const events=[];
 stepDifficultyBoard(b,1,e=>events.push(e));
 assert.equal(b.tick,1);
 assert.equal(events.length,1);
 assert.equal(b.score,1);
 const hard=copyDifficultyBoard({...newDifficultyBoard(),sleeping:false,serial:1,
  pieces:[{id:1,tier:0,x:15,y:497,vy:21}]});
 stepDifficultyBoard(hard,1);
 const p=hard.pieces[0];
 assert.ok(Math.abs(p.vy+2.6)<1e-9);
 assert.ok(p.y<=difficultyHeight-13);
 stepDifficultyBoard(hard,160);
 assert.ok(hard.sleeping&&!hard.overflow);
 assert.equal(hard.pieces[0].x,15);
});

test('Level Difficulty agrees across render rates during rapid drops, including contacts and chain reactions',()=>{
 const live=newDifficultyBoard(),result=newDifficultyBoard(),events=[],expected=[];
 let impacts=0;
 const cycle=[0,0,1,3,1,3,4,1,2,0,0,1,2,3,2,4,1,1,3,0,5,3];
 for(let i=0;i<60;i++){
  const x=i<4?210:i%5===0?difficultyWidth:i%7===0?0:(i*127)%difficultyWidth;
  for(const b of [live,result])spawnDifficultyFace(b,cycle[i%cycle.length],x);
  for(const duration of [2,5,8,1,3,21])stepDifficultyBoard(live,duration,e=>events.push(e),{onImpact:()=>impacts++});
  stepDifficultyBoard(result,40,e=>expected.push(e));
  assert.deepEqual(live,result);
  assert.deepEqual(events,expected);
  if(live.overflow)break;
 }
 assert.ok(impacts>0&&events.length>3);
 assert.ok(events.every((event,i)=>!i||event.tick-events[i-1].tick>=17));
 assert.equal(live.score,events.reduce((v,e)=>v+e.points,0));
});

test('Level Difficulty resumes a v6 save with its queued drops, active boost, used tools and undo history intact',async()=>{
 const {openDifficultyRun,placeDifficultyFace,updateDifficultyRun,verifyDifficultyRun,undoDifficultyFaces}=await import('../web/level-difficulty-run.js');
 const row=(await pool('Easy'))[0],card={row,id:row[0]},wallet={trainingShop:{bigger:1,hammer:2,undo:2}};
 const run=openDifficultyRun(wallet,card,0);
 Object.assign(run,{version:6,bigger:0,boostLeft:9,undos:2,hammers:1});
 placeDifficultyFace(wallet,run,185,0,()=>0);
 placeDifficultyFace(wallet,run,215,400,()=>0);
 run.board.score=35;
 const saved=structuredClone(run);
 updateDifficultyRun(run,card,1500);
 assert.equal(run.version,difficultyMergeVersion);
 assert.notEqual(saved.token,run.token);
 assert.throws(()=>verifyDifficultyRun(wallet,saved.token,saved.seq));
 assert.deepEqual({...run,version:6,simulatedAt:400,token:saved.token},saved);
 const undo=undoDifficultyFaces(wallet,run,1500);
 assert.deepEqual([undo.undos,undo.hammers,undo.bigger,undo.boostLeft],[1,1,0,9]);
 assert.deepEqual(undo.board.pieces,[]);
 const unused=openDifficultyRun({},card,0);unused.version=6;
 updateDifficultyRun(unused,card,900);
 assert.equal(unused.seq,0);
});


test('Star Upgrades charge the same tenths singly or in bulk and preserve lifetime Stars',async()=>{
 const f=fixture(),player=await f.open();
 f.store(player.id,w=>{w.playerXp=playerXpAt(30);w.kingdom={stars:30000.1,earnedStars:30100}});
 for(const [key,cap,total] of [['starAttack',300,15000],['starHealth',400,15000]]){
  let prior=0,sum=0;
  for(let i=0;i<cap;i++){
   const cost=quoteUpgrade(key,i,total,1).cost;
   if(i===0)assert.equal(cost,1);
   assert.ok(cost>=prior);prior=cost;sum+=Math.round(cost*10);
   assert.equal(upgradePercent(key,i+1),(i+1)/10);
  }
  assert.equal(sum,total*10);
  assert.deepEqual(quoteUpgrade(key,0,total,'max'),{count:cap,cost:total,affordable:true});
  const result=await f.command(player,'upgrade.buy',{key,mode:'max',expectedLevel:0});
  assert.equal(result.status,200);
  assert.equal((await result.json()).wallet[key],cap);
  assert.equal((await f.command(player,'upgrade.buy',{key,mode:1,expectedLevel:cap})).status,400);
 }
 const w=await f.wallet(player);
 assert.equal(w.kingdom.stars,.1);
 assert.equal(w.kingdom.earnedStars,30100);
});

test('Pro draws cap at 200, charge 1000 keys once and support an affordable repeat',async()=>{
 const f=fixture(),player=await f.open(),id=crypto.randomUUID();
 f.store(player.id,w=>{w.playerXp=playerXpAt(30);w.demonKeys=1304;});
 const draw=(quantity,request=crypto.randomUUID())=>f.command(player,'demon.pull',{banner:'pro',quantity},request);
 assert.equal((await draw(201)).status,400);
 const result=await draw('max',id),payload=await result.json();
 assert.equal(result.status,200,payload.error);
 assert.equal(payload.opening.quantity,200);
 assert.equal(payload.wallet.lastPull.keyCost,1000);
 assert.deepEqual((await (await draw('max',id)).json()).opening,payload.opening);
 const repeat=await (await draw(37)).json();
 assert.equal(repeat.opening.quantity,37);
 assert.equal(repeat.wallet.lastPull.keyCost,185);
});

test('Tower 5 is a timed, double-price upgrade with additional placement slots',async()=>{
 const {upgradeTower,towerPlan,campfireLimit,houseStars}=await import('../web/kingdom-rules.js');
 const {computerLimit,computerHz}=await import('../web/kingdom-computer.js');
 const k={mana:11800,towerLevel:4,houses:[{level:4,computer:{level:2}},{level:4},{},{}],forges:[{level:2},{level:2}]};
 const w={coins:3360000,kingdom:k},now=1000000;
 const old=towerPlan({kingdom:{towerLevel:3}}).next,next=towerPlan(w).next;
 for(const key of ['mana','price','buildMs'])assert.equal(next[key],2*old[key]);
 upgradeTower(w,4,now);
 assert.equal(w.coins,0);assert.equal(w.kingdom.mana,0);
 assert.equal(towerPlan(w,now+next.buildMs-1).level,4);
 const after=towerPlan(w,now+next.buildMs);
 assert.deepEqual([after.level,after.limit,after.defenceLimit,campfireLimit(5),computerLimit(5)],[5,5,5,2,3]);
 assert.equal(houseStars(5),.64);assert.equal(computerHz(3),120);
});

test('Army styles change movement on new lanes and owned finishes are allocated per slot',async()=>{
 const f=fixture(),player=await f.open(),row=(await pool('Easy'))[0],id=row[0];
 f.store(player.id,w=>{w.playerXp=playerXpAt(15)});
 const card={id,row,copies:3,holoCopies:1,antimatterCopies:1,serials:{holo:[23],antimatter:[32]}};
 f.sqlite.prepare('INSERT INTO game_cards(player_id,level_id,card) VALUES(?,?,?)').run(player.id,id,JSON.stringify(card));
 const series=armySeries[0],args={map:series.map,chapter:0,tier:series.stages[0].tier,seriesKey:series.key,encounterVersion:armyEncounterVersion,ids:[id,id]};
 for(const finishes of [['holo','holo'],['holo'],['standard','ultra'],['antimatter','antimatter'],null]){
  assert.equal((await f.command(player,'army.begin',{...args,finishes})).status,400);
 }
 const result=await f.command(player,'army.begin',{...args,finishes:['holo','antimatter']});
 const info=await result.json();
 assert.equal(result.status,200,info.error);
 const run=info.result;
 assert.deepEqual(run.players.map(p=>[p.finish,p.edition]),[['holo',23],['antimatter',32]]);
 assert.equal(run.laneVersion,8);
 const deployed=makeLane(run).deck[0],prior=makeLane({...run,laneVersion:6}).deck[0];
 assert.ok(deployed.combatStyle&&deployed.stylePerk);
 assert.ok(deployed.reach>prior.reach||deployed.speed>prior.speed||deployed.cooldown<prior.cooldown);
 assert.equal(prior.combatStyle,undefined);
 f.sqlite.close();
});


test('The house film cracks the panel in stages, splits both keyboard halves and restores all desk models',async()=>{
 const {makeKingdomComputer,animateKingdomComputer}=await import('../web/kingdom-computer-art.js');
 const {smashSequence}=await import('../web/owner/rage.js');
 for(const level of [1,2,3]){
  const station=makeKingdomComputer(level),body=new Group();
  const find=name=>station.getObjectByName(name),screen=find('computer-glass'),keys=find('computer-keyboard');
  const original=screen.position.clone();
  for(const key of ['full-rage','screen-smash','keys-smash']){
   const event=smashSequence(key);
   const frame=t=>animateKingdomComputer(station,body,t,'actor',false,{damage:event,smashTime:t});
   frame(0);
   assert.ok(screen.visible&&keys.visible);
   for(const [i,at] of event.glass.entries()){
    frame(at+.05);
    if(i<3)assert.ok(find('spider-crack-'+i).visible&&screen.visible);
    else assert.ok(!screen.visible&&find('fractured-circuit').parent.visible);
   }
   frame(event.hits.at(-1)+.68);
   assert.equal(keys.visible,!event.keys.length);
   assert.equal(screen.visible,!event.glass.length);
   if(event.keys.length){
    const left=find('keyboard-left'),right=find('keyboard-right');
    assert.ok(left.visible&&right.visible&&right.position.x-left.position.x>.29);
   }
   station.traverse(child=>{
    if(child.geometry)assert.ok(child.geometry.attributes.position.array.every(Number.isFinite),child.name);
   });
   animateKingdomComputer(station,body,0);
   assert.ok(screen.visible&&keys.visible&&screen.position.equals(original));
   assert.ok(!find('smash-props').visible&&!find('computer-debris').visible);
   assert.equal(station.children.filter(c=>c.name==='smash-props').length,1);
  }
 }
});

test('Prism RGB is embedded at the front of the desk and animates with the tower even when idle',async()=>{
 const {makeKingdomComputer,animateKingdomComputer}=await import('../web/kingdom-computer-art.js');
 const station=makeKingdomComputer(3),strip=station.getObjectByName('computer-rgb'),fans=station.getObjectByName('computer-fans');
 assert.equal(fans.parent.name,'computer-unit');
 strip.geometry.computeBoundingBox();
 const {min,max}=strip.geometry.boundingBox;
 assert.ok(min.z<.152&&max.z>=.152&&max.z<.156&&min.y>.39&&max.y<.46);
 const colors=m=>Array.from(m.geometry.attributes.color.array);
 const a=colors(strip),b=colors(fans);
 animateKingdomComputer(station,null,2);
 assert.notDeepEqual(colors(strip),a);assert.notDeepEqual(colors(fans),b);
 animateKingdomComputer(station,null,7,0,true);
 assert.deepEqual(colors(strip),a);assert.deepEqual(colors(fans),b);
 assert.equal(makeKingdomComputer(2).getObjectByName('computer-rgb'),undefined);
});

test('Only the owner can see unique discoveries across players and after spending the final copy',async()=>{
 const path='/api/game?view=admin-discoveries',regular=fixture(),user=await regular.open();
 assert.equal((await regular.call(path,user)).status,403);
 const discord='123456789012345678',f=fixture({discordUser:discord,adminDiscordId:discord}),owner=await f.open();
 const read=async query=>{const res=await f.call(path+query,owner);assert.equal(res.status,200);assert.match(res.headers.get('cache-control'),/no-store/);return res.json()};
 const second=crypto.randomUUID();
 f.sqlite.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)').run(second,'discord:123456789012345679','{}',0);
 const levels=(await pool('Easy')).slice(0,44),rare=(await pool('Impossible'))[1];
 f.addCards(owner.id,[...levels,rare]);f.addCards(second,levels.slice(0,2));
 f.sqlite.prepare("UPDATE game_cards SET card=json_set(card,'$.copies',0) WHERE level_id=?").run(rare[0]);
 const first=await read(''),next=await read('&page=2');
 assert.deepEqual([first.total,first.matched,first.rows.length,next.rows.length],[45,45,40,5]);
 assert.equal(new Set(first.rows.concat(next.rows).map(r=>r.id)).size,45);
 assert.deepEqual(Object.keys(first.rows[0]).sort(),['difficulty','id','name','rank','rarity']);
 assert.equal(first.rows[0].id,rare[0]);
 assert.equal((await read('&q='+rare[0])).rows[0].name,rare[1]);
 assert.equal((await read('&q='+encodeURIComponent(rare[1].toLowerCase())+'&category=Impossible')).matched,1);
 assert.equal((await read('&player='+second)).total,2);
 assert.equal((await read('&player='+owner.id+'&category=Impossible')).matched,1);
 assert.equal((await f.call(path+'&player=invalid',owner)).status,400);
 f.sqlite.prepare('DELETE FROM game_cards WHERE player_id=?').run(owner.id);
 assert.equal((await read('')).total,45);
});

test('Coin pack receipt, inventory and reveal agree on rank band, including the top ticket and one finish roll',async()=>{
 const pools=await Promise.all([...difficulties,'Impossible'].map(pool)),ranks=pools[10],pack=packs.at(-1);
 const level=30,luck=250,quote=inventoryOdds(ranks,pack.id,luck,level),table=extremeTable(ranks,undefined,level);
 const groups=extremeGroupShares(table);
 assert.ok(Math.abs(Object.values(groups).reduce((a,b)=>a+b,0)-1)<1e-9);
 const run=rollPacks(pack,1,{playerXp:playerXpAt(level),luck,bonus:0},pools,n=>n===9_000_000?8_995_000:n===10_000?9999:0);
 assert.ok(run.extremeShares);
 const draw=orderedPull(JSON.parse(JSON.stringify(run)))[0],row=draw.row;
 assert.equal(row[6],'Extreme Demon');
 assert.equal(row[10],1);
 const base=oddsFor(pack,0,{playerLevel:level})[10].percent;
 const adjusted=oddsFor(pack,luck,{playerLevel:level})[10].percent;
 for(const n of [1,5,57,150,305,465,1111,1505]){
  const row=ranks.find(r=>r[10]===n),group=cardRarity(row,row[10]).index;
  const chance=ranks.filter(r=>cardRarity(r,r[10]||0).index===group)
   .reduce((sum,r)=>sum+extremeOdds(r[10],table,1,extremeReferenceTickets()),0);
  const card=quote({id:row[0],row});
  assert.ok(Math.abs(card.rollPercent-adjusted*chance)<1e-9);
  assert.ok(Math.abs(card.basePercent-base*chance)<1e-9);
  assert.ok(card.rollPercent>card.adjustedCardPercent);
  const foil=quote({id:row[0],row,holoCopies:1});
  assert.ok(Math.abs(foil.rollPercent-card.rollPercent*.02)<1e-12);
 }
 assert.equal(draw.rollPercent,quote({id:row[0],row}).rollPercent);
 assert.equal(draw.basePercent,quote({id:row[0],row}).basePercent);
 assert.equal(draw.groupLabel,'Extreme Demon #1–3');
 assert.ok(draw.rollPercent>draw.adjustedCardPercent);
 const vault=pools[11][1],impossible=quote({id:vault[0],row:vault});
 assert.equal(impossible.basePercent,oddsFor(pack,0,{playerLevel:level})[11].percent);
 assert.equal(impossible.rollPercent,oddsFor(pack,luck,{playerLevel:level})[11].percent);
});

test('Special chest keys pay per chest and never pay for other banners',async()=>{
 const f=fixture(),player=await f.open();
 const {maxBannerDraws}=await import('../web/demon-banner.js');
 f.store(player.id,w=>{w.playerXp=playerXpAt(30);w.demonKeys=13;w.specialKeys=3;w.demonBanner={splitKeys:true}});
 const pull=(banner,quantity=1,req)=>f.command(player,'demon.pull',{banner,quantity},req);
 const w=await f.wallet(player);
 assert.equal(maxBannerDraws(w,'special'),9);
 assert.equal(maxBannerDraws(w,'standard'),13);
 assert.equal((await pull('special',10)).status,400);
 assert.equal((await f.wallet(player)).specialKeys,3);
 const one=await (await pull('special')).json();
 assert.equal(one.opening.specialKeyCost,1);
 assert.equal(one.opening.keyCost,0);
 assert.equal(one.wallet.specialKeys,2);
 const normal=await (await pull('standard')).json();
 assert.equal(normal.wallet.specialKeys,2);
 assert.equal(normal.opening.keyCost,1);
 f.store(player.id,w=>{w.demonKeys=16});
 const req=crypto.randomUUID();
 for(const response of await Promise.all([pull('special',10,req),pull('special',10,req)])){
  const mixed=await response.json();
  assert.equal(mixed.opening.keyCost,16);
  assert.equal(mixed.opening.specialKeyCost,2);
  assert.equal(mixed.wallet.specialKeys,0);
 }
 f.store(player.id,w=>{w.demonKeys=2});
 assert.equal((await (await pull('special')).json()).opening.keyCost,2);
 f.sqlite.close();
});
