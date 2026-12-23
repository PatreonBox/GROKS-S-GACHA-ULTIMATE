import {plazaRequest} from './plaza.mjs';
import {hammerEnabled} from './hammer-preview.mjs';
import {publishReview,sharedReview} from './ghess-reviews.mjs';
import {boardRequest} from './ghess.mjs';
import {settleSafeKeys} from './clan-safe.mjs';
import {bannerResponse} from './clan-art.mjs';
import {trackCoinReceipts} from '../web/coin-economy.js';
import {contribute} from './clan-quests.mjs';
import {mineWalletRate,mineState,mineSkills} from '../web/mine-economy.js';
import {marketView,marketControls,fillOrder,profilePortfolio} from './gd-invest.mjs';
import {armySeries} from '../web/army-trilogy.js';
import {publicGameStats,equippedLook} from '../web/profile-cosmetics.js';
import {maxKingdom} from './kingdom-admin.mjs';
import {maxResidentRage} from '../web/kingdom-computer.js';
import {inviteDetails} from './referrals.mjs';
import {activeFeedCopies} from '../web/card-feeding.js';
import {recordPackPresence,validPackTab} from '../web/pack-stock.js';
import {cardCategories,difficulties,createCardPool,mergeBlocked,normalizeWallet} from '../web/pack-engine.js';
import {coinEconomyVersion,coinLimit,coinsFromSalePoints,normalizeCoinReceipt,roundCoins,validCoinAmount} from '../web/coin-economy.js';
import {newWallet,prepareGameAction} from '../web/game-rules.js';
import {hasAcceptedDisclaimer} from '../web/disclaimer-rules.js';
import {unlockAllCubes,equippedCube} from '../web/cube-catalog.js';
import {recordPlaytime} from './playtime.mjs';
import {playerReports} from './player-reports.mjs';
import {updatePresence} from './presence.mjs';
import {campaignStages,stageCleared} from '../web/campaign.js';
import {claimAwayMine,reserveAwayMine} from '../web/afk-mine.js';
import {mineEarnings,settleMine} from '../web/mine-economy.js';
import {createMergePlanner,validGemAmount} from '../web/card-economy.js';
import {applySaveTransfer,prepareSaveTransfer} from './save-transfer.mjs';
import {updatedCollectionRep,collectionRep,collectionPower,collectionPowers,powerIsCurrent,playerPosition,rankedPlayer,playerStandings,rankingVersion} from './player-rankings.mjs';
import {maxPlayerLevel,playerProgress,playerXpAtLevel} from '../web/player-progression.js';
import {featureLevel,hasKeptKingdom} from '../web/level-access.js';
import {playWords} from './geometry-words.mjs';
import {krillionRequest} from './krillion.mjs';
import {tradeLevelNotice} from '../web/trade-rules.js';
import {discoveredVisitors,kingdomVisitors,settleKingdomVisitors} from './kingdom-visitors.mjs';
import {kingdomDefences,kingdomForges,kingdomHouses,kingdomStats,maxTowerLevel,settleKingdomConstruction} from '../web/kingdom-rules.js';
import {impossibleCover} from '../web/impossible-cards.js';
import {earnedProfileBadges,selectedProfileBadges} from '../web/profile-showcase-rules.js';
import {bestCardShowcase,kingdomShowcase,showcaseCards} from './player-showcases.mjs';
import {GameRequestError,one,reject,isUuid} from './game-http.mjs';
import {launchReset} from './launch-reset.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {communityRequest,refreshTier,syncMembers} from './community.mjs';
import {questStart,questFinish} from './quests.mjs';
import {beforeReward,commandReward} from './reward-cues.mjs';
import {adminArenaRank,pvpArena,arenaStats,arenaDistribution,arenaQueueCount,hasArenaMatch} from './pvp-arena.mjs';
import {trading} from './trading.mjs';
import {friendlyMatches} from './friendly-matches.mjs';
import {directoryPlayer,findPlayer} from './player-directory.mjs';
import {social,socialPrivacy,profileContact,visibleClan} from './social.mjs';
import {achievementById,trainingLevels} from '../web/progression-rules.js';
import {achievementActionEvents,achievementStatistics,needsAchievementSeed,refreshAchievementWallet,seedAchievements,updateAchievements} from './progression.mjs';
import {playerModeration} from './player-moderation.mjs';
import {clearPlayerProgress,resetWallet,resetKingdomOption} from './save-reset.mjs';
import {arcadeRankings,writeArcadeScore} from './arcade-rankings.mjs';
import {difficultyMergeCourse} from '../web/level-difficulty-physics.js';
import {welcomeWiki,wikiRequest} from './kingdom-wiki.mjs';
import {statsFor as wikiStats} from '../web/battle-engine.js';
import {levelRewardTenths as wikiIndexPrize} from '../web/card-economy.js';
import {grantBoosterGift,grantDiscordKeyBonus,hasBugHunterBadge,playerNotifications} from './game-notifications.mjs';
import {cardRarity} from '../web/card-rarity.js';
import {demonCatalogue,bannerOddsBreakdown,bannerShowcaseLevels,browseDemonTargets,demonTargetSearch,standardCardBaseOdds} from '../web/demon-banner.js';
import {draftCardEditions} from './card-editions.mjs';
import {demonKeyRestockMs,keyLimit,releaseAchievementKeys,rewardDemonKeys} from '../web/demon-keys.js';
import {dailyRewardView,prepareDailyReward,restoreDailyReceipts} from './daily-rewards.mjs';
import {archivedMergeRequest,mergeHistory,recordMerge} from './merge-history.mjs';
import {publishPull} from './pull-links.mjs';
import {gachaHistory,recordGachaOpening} from './gacha-history.mjs';
import {announceGachaOpening,gachaAnnouncements,removeGachaAnnouncements} from './gacha-announcements.mjs';
import {activeBan,banResponse,requireUnbanned,unbannedSql} from './ban-status.mjs';
import {setLuckOverride} from './admin-luck.mjs';
import {playtestTarget} from '../web/admin-rules.js';

const guestCookie='__Host-gdlb-save';
const cookieLifetime=60*60*24*365;
const receiptLifetime=10*60*1000;
const dailyReceiptLifetime=2*demonKeyRestockMs;
const commandFields=new Set(['action','args','requestId']);
const maxBody=550000;
const maxTransferBody=2500000;
const encoder=new TextEncoder();
const json=(body,status=200,cookie)=>{
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
 if(cookie)headers['Set-Cookie']=cookie;
 return Response.json(body,{status,headers});
};
const hex=bytes=>Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
const digest=async value=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))));
const guestOwner=async token=>'guest:'+await digest(token);

function sameOrigin(request){
 const origin=request.headers.get('origin');
 if(origin!==new URL(request.url).origin||request.headers.get('Sec-Fetch-Site')==='cross-site')
  reject('Open the game on this site to play.',403);
}
async function readBody(request,limit=maxBody){
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))reject('JSON required.',415);
 if(!request.body||Number(request.headers.get('content-length'))>limit)reject('This action is too large.',413);
 const stream=request.body.getReader(),decoder=new TextDecoder();
 let length=0,text='';
 while(true){
  const {done,value}=await stream.read();
  if(done)break;
  length+=value.byteLength;
  if(length>limit){await stream.cancel();reject('This action is too large.',413);}
  text+=decoder.decode(value,{stream:true});
 }
 let body;
 try{body=JSON.parse(text+decoder.decode());}catch{reject('Invalid JSON.');}
 if(!body||typeof body!=='object'||Array.isArray(body))reject('Choose a valid game action.');
 return body;
}

function cookieSpec(url){
 // The secure prefix is used on the hosted HTTPS site. Local development has its own cookie.
 const secure=new URL(url).protocol==='https:';
 return {name:secure?guestCookie:'gdlb-preview-save',attributes:'; Path=/; HttpOnly; SameSite=Lax'+(secure?'; Secure':'')};
}
async function identity(request,db,initial,owner){
 const {name,attributes}=cookieSpec(request.url);
 const prefix=name+'=';
 const value=(request.headers.get('cookie')||'').split(';').map(part=>part.trim()).find(part=>part.startsWith(prefix))?.slice(prefix.length);
 const token=/^[a-f0-9]{64}$/.test(value||'')?value:null;
 const guest=token?await guestOwner(token):null;
 if(owner){
  let cookie;
  if(initial&&guest){
   const claimed=await db.prepare(`UPDATE game_profiles SET owner=?,revision=revision+1
    WHERE owner=? AND NOT EXISTS(SELECT 1 FROM game_profiles WHERE owner=?)`).bind(owner,guest,owner).run();
   if(claimed.meta.changes)cookie=prefix+'; Max-Age=0'+attributes;
  }
  return {owner,cookie,signedIn:true};
 }
 if(guest)return {owner:guest,signedIn:false};
 if(!initial){
  if(request.method==='GET'&&new URL(request.url).pathname==='/api/players')return {owner:null,signedIn:false};
  reject('Open the game again to restore your save.',401);
 }
 const secret=hex(crypto.getRandomValues(new Uint8Array(32)));
 return {owner:await guestOwner(secret),cookie:prefix+secret+'; Max-Age='+cookieLifetime+attributes,signedIn:false};
}

async function profile(db,owner,create){
 const query='SELECT player_id,owner,revision,wallet,banned_at,banned_until,leaderboard_excluded,collection_power,base_power,power_version,collection_rep FROM game_profiles WHERE owner=?';
 let record=await one(db,query,owner);
 if(record||!create)return record;
 await db.prepare('INSERT OR IGNORE INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)')
  .bind(crypto.randomUUID(),owner,serializeWallet(newWallet()),Date.now()).run();
 record=await one(db,query,owner);
 return record;
}

async function savePackPresence(db,owner,{tab,visible}){
 if(!validPackTab(tab)||typeof visible!=='boolean')reject('Invalid pack presence.');
 for(let attempt=0;attempt<4;attempt++){
  const record=await profile(db,owner,false);
  if(!record)reject('Open the game to start your save.',401);
  requireUnbanned(record);
  const now=Date.now(),wallet=JSON.parse(record.wallet);
  if(!wallet.packStock)return {packStock:null,now};
  const stock=recordPackPresence(wallet,tab,visible,now);
  const {meta}=await db.prepare(`UPDATE game_profiles SET wallet=json_set(wallet,'$.packStock',json(?)),revision=revision+1
   WHERE player_id=? AND owner=? AND revision=? AND ${unbannedSql()}`)
   .bind(JSON.stringify(stock),record.player_id,owner,record.revision).run();
  if(meta.changes)return {packStock:stock,now};
 }
 reject('The pack timer is syncing. It will retry automatically.',409);
}

function visibleWallet(wallet){
 const {questBook,tapLimit,minePlayerXp,drills,remixRun,puzzleRun,armyRun,armyReceipt,difficultyRun,playtimeSession,...review}=wallet;
 const feedReservations=activeFeedCopies(wallet);
 const now=Date.now();
 const difficultyResume=difficultyRun?.seq>0?{id:difficultyRun.cardId,name:difficultyRun.name,score:difficultyRun.board.score}:null;
 return {...review,...(feedReservations.length?{feedReservations}:{}),difficultyResume,activeArmyRunId:armyRun?.id??null,kingdomClock:now,...(wallet.kingdom?.towerConstruction?{towerClock:now}:{}),...kingdomVisitors(wallet,now)};
}
async function inventory(db,id){
 const {results}=await db.prepare('SELECT card FROM game_cards WHERE player_id=?').bind(id).all();
 return results.map(entry=>JSON.parse(entry.card));
}

async function collectionCounts(db,playerId,collectibleIds){
 const {results}=await db.prepare(`SELECT level_id,json_extract(card,'$.copies') AS copies
  FROM game_cards WHERE player_id=?`).bind(playerId).all();
 let unique=0,copies=0;
 for(const entry of results){
  if(collectibleIds.has(entry.level_id))unique++;
  copies+=Math.max(0,entry.copies||0);
 }
 return {unique,copies,collectible:collectibleIds.size};
}

function canShowProfile(record,saved,adminOwner,testRankingOwners){
 if(!saved||activeBan(record))return false;
 if(testRankingOwners)return testRankingOwners.includes(record.owner);
 return !record.leaderboard_excluded&&record.owner!==adminOwner&&!saved.legacyTransfer;
}

async function profileStats(db,record,collectibleIds,{adminOwner,discordOnly,admin,knownPosition,rankHidden,testRankingOwners,discordRoles,showBadges=true}){
 const wallet=normalizeWallet(JSON.parse(record.wallet));
 const discordId=record.owner.startsWith('discord:')?record.owner.slice(8):null;
 const [counts,roles]=await Promise.all([collectionCounts(db,record.player_id,collectibleIds),showBadges&&discordId&&discordRoles?.(discordId)]);
 const privateRank=!testRankingOwners?.includes(record.owner)&&Boolean(admin||record.leaderboard_excluded||wallet.legacyTransfer);
 const position=rankHidden||privateRank?null:knownPosition??await playerPosition(db,{adminOwner,testRankingOwners,discordOnly:Number(discordOnly),playerId:record.player_id,inventory});
 const cachedRep=position?.repUnits??record.collection_rep;
 const records=!powerIsCurrent(record)||cachedRep==null?await inventory(db,record.player_id):null;
 return {...publicGameStats(wallet),cube:equippedCube(wallet),look:equippedLook(wallet),badges:showBadges?selectedProfileBadges(wallet):[],rep:(cachedRep??collectionRep(records))/1000,repPlace:position?.repPlace??null,
  mine:mineWalletRate(wallet),coins:roundCoins(wallet.coins+mineEarnings(wallet).coins),gems:wallet.gems,...counts,...(roles?{roles}:{}),
  ...(showBadges&&!roles?.badges?.includes('bug-hunter')&&record.owner.startsWith('discord:')&&await hasBugHunterBadge(db,record.owner.slice(8))?{bugHunter:true}:{}),
  level:playerProgress(wallet.playerXp).level,rank:position?.place??null,population:position?.population??0,arena:await arenaStats(db,record.player_id),privateRank,...(rankHidden?{rankHidden:true}:{}),
  power:powerIsCurrent(record)?record.collection_power:collectionPower(records,wallet),
  campaignTotal:campaignStages.length,
  campaignClears:campaignStages.reduce((count,stage)=>count+Number(stageCleared(wallet,stage.id)),0)};
}

async function commit(db,{owner,record,wallet,changes,requestId,action,fingerprint,result,reward,now,power,basePower,rep,transferId,admin=false,reset=false,editions=[],opening,mergeGroups,arcadeScore,contribution,announcementAdmin=false}){
 const id=record.player_id,version=record.revision+1;
 // Concurrent retries share a request ID. Only the winning write may update cards.
 const writeId=crypto.randomUUID();
 const guard='EXISTS(SELECT 1 FROM game_profiles WHERE player_id=? AND revision=? AND last_request=?)';
 const transferGuard=transferId?` AND NOT EXISTS(
  SELECT 1 FROM game_profiles WHERE json_extract(wallet,'$.legacyTransfer.id')=?)`:'';
 const battleGuard=['army.begin','arena.begin'].includes(action)?` AND NOT EXISTS(
  SELECT 1 FROM game_pvp_players q JOIN game_pvp_matches m ON m.id=q.match_id
  WHERE q.player_id=game_profiles.player_id AND m.finished=0)`:'';
 const quoteGuard=action==='invest.trade'?' AND (SELECT tick FROM game_market WHERE id=1)=?':'';
 const editionUpdates=editions.length?JSON.stringify(editions):null;
 const editionGuard=editionUpdates?` AND NOT EXISTS(SELECT 1 FROM json_each(?) e LEFT JOIN game_card_editions s
  ON s.level_id=json_extract(e.value,'$.id') AND s.finish=json_extract(e.value,'$.finish')
  WHERE COALESCE(s.last_number,0)<>json_extract(e.value,'$.previous'))`:'';
 if(changes.size||reset)wallet.cardsRevision=version;
 const statements=[db.prepare(`UPDATE game_profiles SET wallet=?, revision=?, last_request=?,updated_at=?,
  leaderboard_excluded=MAX(leaderboard_excluded,?),collection_rep=?,collection_power=?,base_power=?,power_version=?,ranking_xp=?
  WHERE player_id=? AND owner=? AND revision=? AND ${unbannedSql()}
   AND NOT EXISTS(SELECT 1 FROM game_requests WHERE player_id=? AND request_id=?)`+transferGuard+editionGuard+battleGuard+quoteGuard)
  .bind(serializeWallet(wallet),version,writeId,now,Number(admin),rep,power,basePower,rankingVersion,wallet.playerXp||0,
   id,owner,record.revision,id,requestId,...(transferId?[transferId]:[]),...(editionUpdates?[editionUpdates]:[]),...(quoteGuard?[result.tick]:[]))];
 if(quoteGuard&&!announcementAdmin)statements.push(db.prepare(`INSERT INTO game_market_holdings(player_id,symbol,units)
  SELECT ?,?,? WHERE ${guard} ON CONFLICT(player_id,symbol) DO UPDATE SET units=excluded.units`)
  .bind(id,result.symbol,wallet.invest.positions[result.symbol]?.units||0,id,version,writeId));
 if(reset)statements.push(db.prepare('DELETE FROM game_market_holdings WHERE player_id=? AND '+guard).bind(id,id,version,writeId));
 if(editionUpdates)statements.push(db.prepare(`INSERT INTO game_card_editions(level_id,finish,last_number)
  SELECT json_extract(value,'$.id'),json_extract(value,'$.finish'),json_extract(value,'$.next')
  FROM json_each(?) WHERE ${guard} ON CONFLICT(level_id,finish) DO UPDATE SET last_number=excluded.last_number`)
  .bind(editionUpdates,id,version,writeId));
 if(reset)statements.push(...clearPlayerProgress(db,id,now,guard,[id,version,writeId]));
 if(arcadeScore?.score>0)statements.push(writeArcadeScore(db,id,arcadeScore,now,guard,[id,version,writeId]));
 const cards=[...changes.values()];
 for(let i=0;i<cards.length;i+=250){
  const chunk=JSON.stringify(cards.slice(i,i+250));
  statements.push(db.prepare(`INSERT INTO game_cards(player_id,level_id,card)
   SELECT ?,json_extract(value,'$.id'),value FROM json_each(?) WHERE ${guard}
   ON CONFLICT(player_id,level_id) DO UPDATE SET card=excluded.card`).bind(id,chunk,id,version,writeId));
 }
 if(mergeGroups)statements.push(...recordMerge(db,id,wallet.lastMerge,mergeGroups,{fingerprint,preview:result.preview},now,guard,version,writeId));
 if(opening&&!opening.adminTest){
  statements.push(recordGachaOpening(db,id,opening,now,guard,version,writeId));
  if(wallet.shareGachaPulls!==false)statements.push(...announceGachaOpening(db,id,opening,now,guard,version,writeId));
 }
 if(action==='gacha.announcements.remove')statements.push(removeGachaAnnouncements(db,id,result,announcementAdmin,guard,version,writeId));
 statements.push(
  db.prepare(`INSERT INTO game_requests(player_id,request_id,result,created_at)
   SELECT ?,?,?,? WHERE ${guard}`).bind(id,requestId,JSON.stringify({action,fingerprint,coinEconomyVersion,result,reward,openingId:opening?.id,
    testOpening:opening?.adminTest?opening:undefined}),now,id,version,writeId),
  db.prepare(`DELETE FROM game_requests WHERE player_id=? AND created_at<?
   AND json_extract(result,'$.openingId') IS NULL
   AND (created_at<? OR COALESCE(json_extract(result,'$.action'),'') NOT IN ('demon.keys.buy','daily.reward.claim'))`)
   .bind(id,now-receiptLifetime,now-dailyReceiptLifetime)
 );
 const [change]=await db.batch(statements,contribution?(sql,[write])=>{
  if(write.meta.changes===1)contribute(sql,id,wallet,contribution,now);
 }:undefined);
 return Number(change.meta.changes)===1;
}

function adjustAdminWallet(wallet,args){
 const {field,mode,amount}=args||{};
 if(field==='luckOverride'&&(mode==='set'||mode==='clear')){
  if(mode==='set'&&amount==null)reject('Enter a Luck percentage.');
  setLuckOverride(wallet,mode==='clear'?null:amount);
  return {field,value:wallet.luckOverride??null};
 }
 if(!Number.isFinite(amount)||amount<0)reject('Enter a valid amount.');
 if(field==='luck'&&(mode==='set'||mode==='add')){
  const next=(mode==='add'?(wallet.luck||0):0)+amount;
  if(!Number.isSafeInteger(amount)||!Number.isSafeInteger(next))reject('Enter a whole luck percentage within the save limit.');
  wallet.luck=next;
  return {field,value:next};
 }
 if(field==='coins'&&(mode==='set'||mode==='add')){
  const next=(mode==='add'?wallet.coins:0)+amount;
  if(!validCoinAmount(amount)||next>coinLimit||mode==='add'&&!amount)reject('Use a coin amount with at most one decimal place, within the wallet limit.');
  wallet.coins=roundCoins(next);
 }else if(field==='demonKeys'&&(mode==='add'||mode==='set')){
  if(!Number.isSafeInteger(amount)||amount>keyLimit||mode==='add'&&(amount<1||amount>keyLimit-wallet.demonKeys))
   reject('Enter a whole Demon Key amount within the wallet limit.');
  if(mode==='add')rewardDemonKeys(wallet,amount);else wallet.demonKeys=amount;
  wallet.marketExcluded=true;
 }else if(field==='gems'&&mode==='set'){
  if(!validGemAmount(amount))reject('Use at most one decimal place, within the gem balance limit.');
  wallet.gems=amount;
 }else if(field==='level'&&mode==='set'){
  const xp=playerXpAtLevel(amount);
  if(!Number.isSafeInteger(amount)||amount>maxPlayerLevel||!Number.isSafeInteger(xp))reject('Enter a level within the game limit.');
  wallet.playerXp=xp;
  return {field,value:amount};
 }else if(field==='mana'&&mode==='set'){
  if(!Number.isSafeInteger(amount))reject('Enter a whole Mana amount within the wallet limit.');
  wallet.kingdom={...wallet.kingdom,mana:amount};
  return {field,value:amount};
 }else if(field==='tower'&&mode==='set'){
  if(!Number.isInteger(amount)||amount<1||amount>maxTowerLevel)reject('Choose a tower level from 1 to '+maxTowerLevel+'.');
  if(wallet.kingdom?.towerConstruction)reject('Finish the current tower construction first.');
  wallet.kingdom={...wallet.kingdom,towerLevel:amount};
  return {field,value:amount};
 }else reject('Choose a valid admin adjustment.');
 return {field,value:wallet[field]};
}

function finishAdminConstruction(wallet,now){
 const sites=[wallet.kingdom?.towerConstruction,...(wallet.kingdom?.treeClearings||[]),...[...kingdomHouses(wallet),...kingdomForges(wallet),...kingdomDefences(wallet),...(wallet.kingdom?.campfires||[])].flatMap(item=>[item.upgrade,item.computer?.construction])].filter(Boolean);
 if(!sites.length)reject('Start a Kingdom upgrade first.');
 for(const site of sites)site.endsAt=Math.min(site.endsAt,now);
 return settleKingdomConstruction(wallet,now);
}

async function play(db,session,command,getPool,hasArt,administrator){
 const {action,args,requestId:providedId}=command;
 if(Object.keys(command).some(field=>!commandFields.has(field))||typeof action!=='string'||action.length>80||
    !args||typeof args!=='object'||Array.isArray(args))reject('Choose a valid game action.');
 if(!isUuid(providedId))reject('Invalid game request.');
 const requestId=providedId.toLowerCase();
 const kingdomControls=action==='admin.kingdom.max'||action==='admin.kingdom.rage';
 const testing=action==='admin.kingdom.finish';
 const testOpening=action==='admin.gacha.open';
 const cardAdmin=action==='admin.cards.grant'||action==='admin.cards.max';
 const unlockAdmin=action==='admin.mine.unlock'||action==='admin.training.unlock'||action==='admin.cubes.unlock'||action==='admin.achievements.unlock';
 const chargeControl=action==='admin.arena.infiniteCharge';
 const armyComplete=action==='admin.army.complete';
 const admin=armyComplete||chargeControl||action==='admin.adjust'||action==='admin.reset'||testing||kingdomControls||testOpening||cardAdmin||unlockAdmin;
 const reset=action==='admin.reset';
 const passiveMine=['mine.collect','mine.return','mine.afk.claim'].includes(action);
 const dailyClaim=action==='daily.reward.claim';
 if(action==='puzzle.preview'&&!administrator)reject('Only the owner can preview answers.',403);
 if(admin&&!administrator)reject('Admin tools are unavailable for this account.',403);
 if(action==='gacha.announcements.remove'&&!administrator&&(args.all===true||args.id!==undefined))
  reject('Only the owner can remove individual announcements or clear the entire feed.',403);
 if(cardAdmin&&Object.keys(args).length)reject('This card command applies to your own save.');
 if((unlockAdmin||armyComplete)&&Object.keys(args).length)reject('This unlock command applies to your own save.');
 if(reset&&args?.confirmation!=='RESET')reject('Type RESET to confirm this save reset.');
 const resetKingdom=reset&&resetKingdomOption(args.resetKingdom);
 const fingerprint=await digest(JSON.stringify([action,args]));
 let prepared;
 for(let attempt=0;attempt<4;attempt++){
  const record=await profile(db,session.owner,false);
  if(!record)reject('Reload the page to reconnect to your save.',401);
  requireUnbanned(record);
  const previous=await one(db,'SELECT result FROM game_requests WHERE player_id=? AND request_id=?',record.player_id,requestId);
  let wallet=normalizeWallet(JSON.parse(record.wallet));
  if(action.startsWith('tutorial.')&&!hasAcceptedDisclaimer(wallet))reject('Read and confirm the game disclaimer before using the tutorial.',409);
  if(wallet.pending){
   await refreshAchievementWallet(db,record);
   continue;
  }
  const archived=!previous&&action==='card.merge'?await archivedMergeRequest(db,record.player_id,requestId,fingerprint):null;
  if(previous||archived){
   const receipt=previous?JSON.parse(previous.result):{coinEconomyVersion,result:archived};
   if(receipt?.saveReset)reject('This request was recorded before your save reset.',409);
   if(receipt?.fingerprint&&receipt.fingerprint!==fingerprint)reject('This request ID belongs to a different action.',409);
   // The receipt may have committed after the profile read.
   const current=await profile(db,session.owner,false);
   if(!current)reject('Reload the page to reconnect to your save.',401);
   requireUnbanned(current);
   const saved=passiveMine?{wallet:normalizeWallet(JSON.parse(current.wallet)),saveRevision:current.revision}:
    await refreshAchievementWallet(db,current);
   let result=receipt?.coinEconomyVersion===coinEconomyVersion?receipt.result:normalizeCoinReceipt(action,receipt);
   if(action==='card.sellRipped'&&result?.paid>0&&!result.saleCurrency)result={...result,paid:coinsFromSalePoints(result.paid),saleCurrency:'coins'};
   let opening=receipt.testOpening;
   if(receipt.openingId&&!opening){
    const last=saved.wallet.lastPull;
    if(last?.id===receipt.openingId)opening=last;
    else {
     const archived=await one(db,'SELECT opening FROM game_gacha_history WHERE player_id=? AND opening_id=?',record.player_id,receipt.openingId);
     if(archived)opening=JSON.parse(archived.opening);
    }
   }
   return {...saved,wallet:visibleWallet(saved.wallet),result,reward:receipt?.reward,opening};
  }
  const changes=new Map(),now=Date.now(),priorRewards=beforeReward(wallet);
  settleSafeKeys(wallet,now);
  if(['army.begin','arena.begin'].includes(action)&&await hasArenaMatch(db,record.player_id))
   reject('Retreat or finish your active PvP match first.',409);
  const track=session.signedIn&&!admin?questStart(wallet,record.player_id,now):null;
  const income=track&&wallet.clanBonus?trackCoinReceipts(wallet):null;
  const priorOpening=wallet.lastPull?.id,priorRemix=wallet.remixRun;
  const trainingVersion=wallet.trainingRevision,battleWasActive=wallet.battle?.status==='active',trainingAction=['card.feed','drill.finish','difficulty.finish'].includes(action);
  const editionDraft=administrator?null:draftCardEditions();
  const singlePrint=['card.favorite','card.touch','card.break','card.bend','card.selectCopy'].includes(action)&&
   powerIsCurrent(record)&&record.collection_power<Number.MAX_SAFE_INTEGER&&record.collection_rep!=null&&
   record.collection_rep<Number.MAX_SAFE_INTEGER&&!needsAchievementSeed(wallet);
  let result,records,priorPrintPower;
  if(reset){
   wallet=resetWallet(wallet,resetKingdom,now);
   result={reset:true,resetKingdom};
  }else if(action==='invest.trade'){
   result=await fillOrder(db,wallet,args,now);
  }else if(passiveMine){
   if(action==='mine.return')result=reserveAwayMine(wallet,now,args.awayMs);
   else if(action==='mine.afk.claim'){
    try{result=claimAwayMine(wallet,now);}catch(error){reject(error.message);}
   }else result={receipt:settleMine(wallet,now)};
  }else if(admin&&!testOpening&&!cardAdmin){
   await seedAchievements(db,record.player_id,wallet,now);
   settleMine(wallet,now);
   settleKingdomVisitors(wallet,now);
   if(armyComplete){
    if(wallet.armyRun)reject('Finish or retreat from your Army battle first.');
    wallet.armySeries??={};
    for(const series of armySeries)wallet.armySeries[series.key]=7;
    result={completed:armySeries.length};
   }else if(chargeControl){
    if(typeof args.enabled!=='boolean')reject('Choose On or Off.');
    wallet.infiniteCharge=args.enabled;
    const b=wallet.battle;
    if(b?.status==='active'&&!!b.infiniteCharge!==args.enabled){
     if(args.enabled){b.savedCharge=b.charge;b.charge=3}
     else{b.charge=b.savedCharge??1;delete b.savedCharge}
     b.infiniteCharge=args.enabled;
    }
    result={enabled:args.enabled};
   }else if(kingdomControls){
    try{result=action==='admin.kingdom.max'?maxKingdom(wallet,now):maxResidentRage(wallet,args,now)}
    catch(e){reject(e.message)}
   }else if(testing)result=finishAdminConstruction(wallet,now);
   else if(action==='admin.training.unlock'){
    const store=wallet.trainingShop??={};
    Object.assign(store,{undo:2,hammer:2,bigger:1,boost:1,enabled:true,shield:1,shieldOn:true,completed:true});
    if(wallet.difficultyRun?.seq===0)delete wallet.difficultyRun;
    result={total:5};
   }
   else if(action==='admin.cubes.unlock')result=unlockAllCubes(wallet);
   else if(action==='admin.mine.unlock'){
    settleMine(wallet,now);
    const mine=mineState(wallet,now);
    let unlocked=0;
    for(const {id} of mineSkills)if(mine.skills[id]!==true){mine.skills[id]=true;unlocked++}
    result={unlocked,total:mineSkills.length};
   }
   else if(action==='admin.achievements.unlock'){
    const unlocked=updateAchievements(wallet,{unlockAll:true},now).length;
    result={unlocked,total:Object.keys(wallet.achievements).filter(achievementById).length};
   }
   else{
    settleKingdomConstruction(wallet,now);
    if(args?.field==='level')updateAchievements(wallet,{visitors:discoveredVisitors(wallet,now).length},now);
    result=adjustAdminWallet(wallet,args);
   }
   settleKingdomVisitors(wallet,now,true);
   updateAchievements(wallet,{visitors:discoveredVisitors(wallet,now).length},now);
  }else{
   try{prepared??=await (dailyClaim?prepareDailyReward(args,getPool):prepareGameAction(action,args,getPool,hasArt));}
   catch(error){reject(error instanceof TypeError?'Choose a valid game action.':error.message);}
   if(singlePrint){
    const entry=Number.isSafeInteger(args.id)&&await one(db,'SELECT card FROM game_cards WHERE player_id=? AND level_id=?',record.player_id,args.id);
    records=entry?[JSON.parse(entry.card)]:[];
    priorPrintPower=collectionPowers(records,wallet);
   }else if(prepared.cards)records=await inventory(db,record.player_id);
   const deferDemonKeys=testOpening;
   await seedAchievements(db,record.player_id,wallet,now,records,deferDemonKeys);
   const lastTraining=trainingAction?trainingLevels(wallet):0;
   const kingdomAction=action.startsWith('kingdom.');
   const before={battleActive:battleWasActive,kills:wallet.battle?.kills||0,
    openingId:priorOpening};
   if(kingdomAction)settleKingdomVisitors(wallet,now);
   if(dailyClaim)await restoreDailyReceipts(db,record.player_id,wallet);
   try{result=prepared.apply(wallet,records?.map(card=>({...card}))||[],changes,now,true,editionDraft?.mint);}
   catch(error){reject(error instanceof TypeError?'Choose a valid game action.':error.message);}
   if(kingdomAction)settleKingdomVisitors(wallet,now,true);
   if(!cardAdmin)updateAchievements(wallet,{records:changes.size&&!singlePrint?records:undefined,changes,deferDemonKeys,
    wins:Number(action==='arena.move'&&battleWasActive&&wallet.battle?.status==='won'),
    trained:trainingAction?Math.max(0,trainingLevels(wallet)-lastTraining):0,
    events:achievementActionEvents(wallet,action,result,before),
    visitors:wallet.kingdom?discoveredVisitors(wallet,now).length:0},now);
  }
  if(!passiveMine)releaseAchievementKeys(wallet);
  let power=record.collection_power,basePower=record.base_power??power,rep=record.collection_rep;
  if(reset){basePower=power=0;rep=0;}
  else if(singlePrint){
   if(changes.size){
    const updated=collectionPowers(records,wallet,changes);
    power=Math.min(Number.MAX_SAFE_INTEGER,power-priorPrintPower.power+updated.power);
    basePower=Math.min(Number.MAX_SAFE_INTEGER,basePower-priorPrintPower.basePower+updated.basePower);
   }
   rep=updatedCollectionRep(records,changes,rep);
  }
  else if(!powerIsCurrent(record)||changes.size||wallet.trainingRevision!==trainingVersion){
   records??=await inventory(db,record.player_id);
   ({power,basePower}=collectionPowers(records,wallet,changes));
   if(changes.size||!powerIsCurrent(record))rep=updatedCollectionRep(records,changes,powerIsCurrent(record)?rep:null);
  }
  const events=track&&questFinish(wallet,track,action,args,result);
  let contribution;
  if(income){
   // Earnings only. Market proceeds and old AFK reserves are not new coins.
   const coins=action==='invest.trade'||action==='mine.afk.claim'?0:
    income()+(action==='mine.return'?Math.max(0,result.reserved||0):0);
   const {prints=0,sawClears=0,suika=0}=events;
   if(coins||prints||sawClears||suika)contribution={coins,prints,sawClears,suika};
  }
  const changedClan=session.signedIn&&(reset||wallet.clanBonus&&(power!==record.collection_power||!passiveMine))&&
   db.immediate(sql=>refreshTier(sql,record.player_id,wallet,basePower,now));
  if(changedClan&&!reset){
   // A tier change affects every card, even after a one-print edit.
   if(singlePrint||!records)records=await inventory(db,record.player_id);
   power=collectionPower(records,wallet,changes);
  }
  const opening=wallet.lastPull?.id!==priorOpening?wallet.lastPull:undefined;
  const editions=await editionDraft?.resolve(db,changes,opening,
   action==='card.merge'?wallet.lastMerge:null);
  let mergeGroups;
  if(action==='card.merge'){
   mergeGroups=result.groups;
   wallet.lastMerge.id=requestId;
   wallet.lastMerge.mode=args.id==null?'all':'selected';
   result={preview:result.preview,merge:wallet.lastMerge};
  }
  const reward=admin?undefined:commandReward(action,args,result,wallet,priorRewards);
  let arcadeScore;
  if(action==='drill.finish')arcadeScore={mode:'training',course:result.course,score:result.score};
  if(action==='difficulty.finish')arcadeScore={mode:'training',course:difficultyMergeCourse,score:result.score};
  if(['remix.finish','remix.checkpoint'].includes(action)&&priorRemix?.mode==='endless')
   arcadeScore={mode:'endless',course:String(priorRemix.id),score:result.survivedSeconds};
  if(await commit(db,{owner:session.owner,record,wallet,changes,requestId,action,fingerprint,result,reward,now,power,basePower,rep,admin,reset,editions,opening,mergeGroups,arcadeScore,contribution,announcementAdmin:administrator})){
   if(changedClan)db.immediate(sql=>syncMembers(sql,changedClan,now));
   return {wallet:visibleWallet(wallet),saveRevision:record.revision+1,result,reward,opening};
  }
 }
 reject('Your save changed in another tab. Please try again.',409);
}

async function transferSave(db,session,body,getPool){
 if(!isUuid(body.id))reject('This browser save could not be identified.');
 const transferId=body.id.toLowerCase();
 let prepared;
 for(let attempt=0;attempt<4;attempt++){
  const record=await profile(db,session.owner,false);
  if(!record)reject('Reload the page to reconnect to your save.',401);
  requireUnbanned(record);
  const wallet=normalizeWallet(JSON.parse(record.wallet));
  if(wallet.legacyTransfer){
   if(wallet.legacyTransfer.id!==transferId)reject('This online save already has a browser transfer.',409);
   return {wallet:visibleWallet(wallet),saveRevision:record.revision,result:wallet.legacyTransfer};
  }
  if(await one(db,"SELECT 1 FROM game_profiles WHERE json_extract(wallet,'$.legacyTransfer.id')=?",transferId))
   reject('This browser save was already transferred to another online save.',409);
  try{prepared??=await prepareSaveTransfer(body,getPool);}
  catch(error){reject(error.message);}
  const records=await inventory(db,record.player_id),now=Date.now();
  await seedAchievements(db,record.player_id,wallet,now,records);
  const {changes,result}=applySaveTransfer(wallet,records,prepared,now);
  updateAchievements(wallet,{records,changes,train:true},now);
  wallet.legacyTransfer={id:transferId,...result};
  if(JSON.stringify(wallet).length>1700000)reject('This browser save is too large to transfer.',413);
  const {power,basePower}=collectionPowers(records,wallet,changes);
  if(await commit(db,{owner:session.owner,record,wallet,changes,requestId:crypto.randomUUID(),result,now,power,basePower,rep:updatedCollectionRep(records,changes,null),transferId})){
   return {wallet:visibleWallet(wallet),saveRevision:record.revision+1,result:wallet.legacyTransfer};
  }
 }
 reject('Your save changed in another tab. Please try again.',409);
}

export function gameRoutes(readJson,hasArt){
 const getPool=createCardPool(readJson);
 let collectibleIds,mergePlanner,vault;
 async function wikiData(topic){
  if(!vault) vault=new Map((await getPool('Impossible')).map(row=>{
   const {maxHp,attack,role}=wikiStats(row);
   return [row[0],[row[0],row[1],row[2],11,12,row[10],maxHp,attack,role,wikiIndexPrize(11,0,0)/10,28]];
  }));
  return {secrets:vault,cardIds:typeof topic==='string'&&topic.startsWith('card/')?await getCollectibleIds():new Set()};
 }
 function getCollectibleIds(){
  collectibleIds??=Promise.all(cardCategories.map(getPool)).then(pools=>{
   const ids=new Set();
   for(const rows of pools)for(const row of rows)ids.add(row[0]);
   return ids;
  }).catch(error=>{collectibleIds=undefined;throw error;});
  return collectibleIds;
 }
 async function discoveries(db,params){
  const player=params.get('player'),category=params.get('category'),query=(params.get('q')||'').trim().toLowerCase().slice(0,80);
  if(player!==null&&!isUuid(player))reject('Choose a player from Manage players.');
  if(category&&!cardCategories.includes(category))reject('Choose a valid difficulty.');
  // Keep consumed prints in a player's index. Do not return owner IDs, copies or serials.
  const {results}=player?await db.prepare(`SELECT d.* FROM game_cards c JOIN game_discovered_levels d USING(level_id)
   WHERE c.player_id=?`).bind(player).all():await db.prepare('SELECT * FROM game_discovered_levels').bind().all();
  const {levels}=await demonCatalogue(getPool),matches=[];
  for(const item of results){
   const id=item.level_id,current=levels.get(id),difficulty=current?.[6]||item.difficulty||'Unrated';
   if(category&&category!==difficulty)continue;
   const name=current?.[1]||item.title||'Level '+id;
   if(query&&!name.toLowerCase().includes(query)&&String(id)!==query)continue;
   const rank=current?current[10]||0:item.list_rank||0;
   matches.push({id,name,difficulty,rank,rarity:cardRarity({difficulty},rank).index});
  }
  matches.sort((a,b)=>b.rarity-a.rarity||(a.rank||Infinity)-(b.rank||Infinity)||a.name.localeCompare(b.name)||a.id-b.id);
  const pages=Math.max(1,Math.ceil(matches.length/40)),page=Math.min(pages,Math.max(1,Math.trunc(Number(params.get('page')))||1));
  return {total:results.length,matched:matches.length,page,pages,rows:matches.slice((page-1)*40,page*40)};
 }
 async function profileCards(records,wallet){
  return Promise.all(showcaseCards(records,wallet).map(async card=>({...card,...(hasArt(card.id)?{art:'/assets/shots/'+card.id+'.webp'}:{}),basePercent:await standardCardBaseOdds(getPool,card.id)})));
 }
 async function discordBotProfile(db,discordId,adminOwner){
  if(!/^\d{17,20}$/.test(discordId||''))reject('A Discord member ID is required.',400);
  const owner='discord:'+discordId;
  const record=await profile(db,owner,false);
  const saved=record&&JSON.parse(record.wallet);
  if(!canShowProfile(record,saved,adminOwner)||saved.profileHidden)reject('This player profile is unavailable.',404);

  const level=playerProgress(saved.playerXp).level;
  const stats={level,...await collectionCounts(db,record.player_id,await getCollectibleIds()),
   campaignClears:campaignStages.reduce((count,stage)=>count+Number(stageCleared(saved,stage.id)),0),
   campaignTotal:campaignStages.length};
  const visibility=await socialPrivacy(db,null,record.player_id,saved);
  const best=visibility.flexes?bestCardShowcase(await inventory(db,record.player_id),saved):null;
  const plot=saved.shareKingdom!==false&&(level>=featureLevel('kingdom')||hasKeptKingdom(saved))?kingdomStats(saved):null;

  // Check the current settings again after reading the collection so a privacy change takes effect immediately.
  const current=await profile(db,owner,false);
  const currentWallet=current&&JSON.parse(current.wallet);
  if(!canShowProfile(current,currentWallet,adminOwner)||currentWallet.profileHidden||current.player_id!==record.player_id)
   reject('This player profile is unavailable.',404);
  const result={stats};
  if(best&&(await socialPrivacy(db,null,current.player_id,currentWallet)).flexes){
   const {id,title,creator,difficulty,rank,finish,level,stage,power,maxHp,attack,basic,signature}=best;
   result.bestCard={id,title,creator,difficulty,rank,finish,level,stage,power,maxHp,attack,
    basic:basic.name,signature:signature.name,
    art:impossibleCover(id)||(hasArt(id)?'/assets/shots/'+id+'.webp':'/api/thumbnail/'+id+'/small')};
  }
  if(plot&&currentWallet.shareKingdom!==false&&(playerProgress(currentWallet.playerXp).level>=featureLevel('kingdom')||hasKeptKingdom(currentWallet))){
   result.kingdom={stars:plot.stars,towerLevel:plot.tower.level,landLevel:plot.land.level};
  }
  return result;
 }
 async function gachaActivity(db,record){
  const wallet=JSON.parse(record.wallet);
  const cards=await inventory(db,record.player_id);
  if(!cards.length)return {unclaimed:0,latest:0,mergeReady:false};
  const collectible=await getCollectibleIds();
  const unclaimed=cards.filter(card=>card.row[6]!=='Auto'&&card.indexReward===undefined&&collectible.has(card.id)).length;
  const latest=cards.reduce((date,card)=>card.copies>0?Math.max(date,card.last||0):date,0);
  const candidates=cards.filter(card=>card.copies>=2&&!mergeBlocked(card,wallet));
  if(candidates.length){
   mergePlanner??=Promise.all(difficulties.map(getPool)).then(pools=>createMergePlanner(pools,difficulties))
    .catch(error=>{mergePlanner=undefined;throw error;});
   const plan=await mergePlanner;
   return {unclaimed,latest,mergeReady:candidates.some(card=>plan(card.row).near.length>0)};
  }
  return {unclaimed,latest,mergeReady:false};
 }
 return async function handleGame(request,env){
  const db=env?.DB;
  if(!db)return json({error:'The online save is temporarily unavailable.'},503);
  const chatgpt=!env.guestOnly;
  const accountProvider=env.discordEnabled?'discord':chatgpt?'chatgpt':null;
  const requiresSignIn=Boolean(env.discordEnabled);
  try{
   const url=new URL(request.url);
   const adminOwner=/^\d{17,20}$/.test(env.adminDiscordId||'')?'discord:'+env.adminDiscordId:'';
   if(url.pathname==='/api/discord/profile'){
    if(!env.discordBotProfileAuthorized)reject('This route is unavailable.',404);
    if(request.method!=='GET')reject('Method not supported.',405);
    return json(await discordBotProfile(db,url.searchParams.get('member'),adminOwner));
   }
   if(!['GET','POST'].includes(request.method))reject('Method not supported.',405);
   const isTransfer=url.pathname==='/api/game/transfer';
   const isReport=url.pathname==='/api/game/report';
   if((isTransfer||isReport)&&request.method!=='POST')reject('Method not supported.',405);
   if(request.method==='POST')sameOrigin(request);
   const view=url.searchParams.get('view')||'wallet';
   if(url.pathname==='/api/game'&&view==='ghess-review'&&request.method==='GET'){
    return json(sharedReview(db,url.searchParams.get('code')));
   }
   const initial=request.method==='GET'&&view==='wallet'&&url.pathname==='/api/game';
   const subject=chatgpt?request.headers.get('oai-authenticated-user-id'):null;
   const owner=env.discordUser?'discord:'+env.discordUser:subject?'account:'+subject:null;
   const admin=Boolean(adminOwner&&owner===adminOwner);
   const account={signedIn:Boolean(owner),accountSignIn:Boolean(accountProvider),accountProvider,requiresSignIn};
   if(admin)account.admin=true;
   if(env.allowLegacyBrowserTransfer===true)account.browserSaveTransfer=true;
   if(env.discordProfile)account.playerProfile=env.discordProfile;
   if(requiresSignIn&&!env.discordUser){
    if(initial)return json(account);
    reject('Sign in with Discord to play.',401);
   }
   const ban=owner&&activeBan(await one(db,'SELECT banned_at,banned_until FROM game_profiles WHERE owner=?',owner));
   if(ban){
    const notice=banResponse(ban);
    if(initial)return json({...account,...notice});
    reject(notice.error,403,notice);
   }
   const socialProfile=url.pathname==='/api/players'&&request.method==='GET'&&url.searchParams.has('player')&&url.searchParams.get('source')==='social';
   if(socialProfile&&!owner)reject('Sign in to view a social profile.',401);
   if(env.playerLeaderboardHidden&&!env.testRankingOwners&&url.pathname==='/api/players'&&!socialProfile){
    if(request.method==='GET'&&!url.searchParams.has('player'))return json({rows:[],playerLeaderboardHidden:true,canPost:false});
    reject('Player rankings are temporarily hidden.',404);
   }
   if(isReport){
    if(!env.discordUser)reject('Sign in to report a bug.',401);
    if(!env.submitBugReport)reject('Bug reports are temporarily unavailable.',503);
    const {body,status}=env.submitBugReport(env.discordUser,env.discordProfile,await readBody(request,16_000));
    return json(body,status);
   }
   if(isTransfer&&!account.browserSaveTransfer)reject('Browser save imports are closed. Use your online save.',403);
   const session=await identity(request,db,initial,owner);
   if(url.pathname==='/api/game'&&view==='pull-link'){
    if(request.method!=='POST')reject('Choose a pull to share.',405);
    if(!session.signedIn)reject('Sign in to share your pull.',401);
    return json(publishPull(db,session.owner,await readBody(request,512)));
   }
   if(url.pathname==='/api/game'&&view==='plaza'){
    if(!session.signedIn)reject('Sign in to visit Kingdom Plaza.',401);
    if(request.method!=='POST')reject('Choose a Plaza action.',405);
    const input=await readBody(request,4096);
    return json(db.immediate(sql=>plazaRequest(sql,session.owner,input,Date.now(),adminOwner,hammerEnabled(env))));
   }
   if(url.pathname==='/api/game'&&view==='wiki'){
    if(!session.signedIn)reject('Sign in to open the wiki.',401);
    if(request.method!=='POST')reject('Choose a wiki action.',405);
    const input=await readBody(request,24576),source=await wikiData(input?.topic);
    return json(db.immediate(sql=>wikiRequest(sql,session.owner,admin,input,source)));
   }
   if(url.pathname==='/api/game'&&view==='ghess-review'){
    if(!env.discordEnabled||!env.discordUser)reject('Sign in to share a game.',401);
    return json(publishReview(db,owner,await readBody(request,65536)));
   }
   if(url.pathname==='/api/game'&&view==='ghess'){
    if(!env.discordEnabled||!env.discordUser)reject('Sign in to GDK to play.',401);
    if(request.method!=='POST')reject('Method not supported.',405);
    return json(await boardRequest(db,owner,await readBody(request,1024),{admin,profile:env.discordProfile,signal:request.signal}));
   }
   if(url.pathname==='/api/game'&&view==='fair-play'){
    if(!session.signedIn)reject('Sign in to report a player.',401);
    if(request.method!=='POST')reject('Method not supported.',405);
    const input=await readBody(request,4096);
    return json(db.immediate(sql=>playerReports(sql,owner,admin,input,Date.now(),adminOwner)));
   }
   if(url.pathname==='/api/game'&&view==='admin-market'){
    if(!admin)reject('Only the game owner can manage market events.',403);
    const input=request.method==='POST'?await readBody(request,1024):undefined;
    return json(await marketControls(db,input));
   }
   if(url.pathname==='/api/game'&&view==='clan-banner'&&request.method==='GET'){
    if(!session.signedIn)reject('Sign in to view clan banners.',401);
    return db.immediate(sql=>bannerResponse(sql,url.searchParams.get('image'),owner,admin));
   }
   if(url.pathname==='/api/game'&&view==='community'){
    if(!session.signedIn)reject('Sign in to open quests and clans.',401);
    if(request.method!=='POST')reject('Method not supported.',405);
    const input=await readBody(request,url.searchParams.has('upload')?225000:4096);
    if(!input||typeof input!=='object'||Array.isArray(input))reject('Choose Quests or Clans.');
    const data=db.immediate(sql=>communityRequest(sql,owner,input,Date.now(),admin));
    if(data.wallet)data.wallet=visibleWallet(data.wallet);
    return json(data);
   }
   if(url.pathname==='/api/game'&&view==='pack-presence'){
    if(request.method!=='POST')reject('Method not supported.',405);
    return json(await savePackPresence(db,session.owner,await readBody(request,1024)));
   }
   if(url.pathname==='/api/game'&&view==='playtime'){
    if(request.method!=='POST')reject('Method not supported.',405);
    const {wallet,...clock}=await recordPlaytime(db,session.owner,await readBody(request,1024));
    return json(wallet?{...clock,wallet:visibleWallet(wallet),...account}:clock);
   }
   if(url.pathname==='/api/game'&&view==='notifications'){
    const record=owner&&await one(db,'SELECT player_id FROM game_profiles WHERE owner=?',session.owner);
    if(!record)reject('Sign in to open notifications.',401);
    const body=request.method==='POST'?await readBody(request,6000):null;
    if(url.searchParams.get('wiki')==='1')welcomeWiki(db,record.player_id);
    const presence=body?.presence?await updatePresence(db,record.player_id,body.presence):null;
    if(presence?.left)return json(presence);
    const keyBonus=(!body||presence)?await grantBoosterGift(db,record.player_id,env.discordUser,env.discordRoles):null;
    return json({...await playerNotifications(db,record.player_id,presence?null:body),
     ...(presence?{presence}:{}),...(keyBonus?{keyBonus}:{})});
   }
   if(url.pathname==='/api/admin/players'){
    if(!admin)reject('Admin tools are unavailable for this account.',403);
    const record=await profile(db,session.owner,false);
    return json(await playerModeration(db,record,url,request.method==='POST'?await readBody(request,4096):null,getPool));
   }
   if(url.pathname==='/api/admin/playtest'){
    if(!admin)reject('Admin tools are unavailable for this account.',403);
    if(!env.managePlaytest)reject('Playtest access is available on the Discord game server.',404);
    if(request.method==='GET')return json(env.managePlaytest());
    const {action,target:value}=await readBody(request,1024),target=playtestTarget(value);
    if(!target)reject('Enter an exact Discord username or user ID.');
    if(target===env.discordUser||target==='@'+env.discordProfile?.username?.toLowerCase())reject('The owner already has access.');
    if(action!=='grant'&&action!=='revoke')reject('Choose whether to grant or revoke playtest access.');
    return json(env.managePlaytest(target,action==='grant'));
   }
   if(url.pathname==='/api/game'&&view==='launch-reset'){
    if(!admin)reject('Only the game owner can access launch controls.',403);
    const command=request.method==='POST'?await readBody(request,512):null;
    return json(db.immediate(sql=>launchReset(sql,command)));
   }
   if(url.pathname==='/api/game'&&view==='admin-arena'){
    if(!admin)reject('Admin tools are unavailable for this account.',403);
    const record=await profile(db,session.owner,false);
    return json(await adminArenaRank(db,record,request.method==='POST'?await readBody(request,1024):null));
   }
   if(url.pathname==='/api/game'&&view==='geometry-words'){
    if(!owner)reject('Sign in to play Geometry Wordle.',401);
    if(request.method!=='POST')reject('Choose a game mode.',405);
    const record=await profile(db,owner,false);
    if(!record)reject('Open the game to start your save.',401);
    const cmd=await readBody(request,512);
    return json(db.immediate(sql=>playWords(sql,record.player_id,cmd)));
   }
   if(url.pathname==='/api/krillion'){
    if(!owner)reject('Sign in to play GDKrillion.',401);
    const record=await profile(db,owner,false);
    if(!record)reject('Open the game to start your save.',401);
    return json(await krillionRequest(db,record,request,url,request.method==='POST'?await readBody(request,2048):null,readJson,
     {adminOwner,discordOnly:Number(requiresSignIn),testRankingOwners:env.testRankingOwners}));
   }
   if(url.pathname==='/api/pvp'){
    if(!owner)reject('Sign in to play in PVP Arena.',401);
    const record=await profile(db,owner,false);
    if(view==='friendly')return json(await friendlyMatches(db,record,request.method==='POST'?await readBody(request,1024):null,{inventory,getPool,testOwners:env.testRankingOwners}));
    if(request.method==='GET'&&view==='ranks')return json(await arenaDistribution(db,record,env.testRankingOwners));
    if(request.method==='GET'&&view==='queue')return json(await arenaQueueCount(db,record));
    const match=url.searchParams.get('match'),after=url.searchParams.get('after');
    const watch=request.method==='GET'&&isUuid(match)&&/^\d{1,7}$/.test(after||'')?
     {match,after:Number(after),signal:request.signal}:null;
    return json(await pvpArena(db,record,request.method==='POST'?await readBody(request,2048):null,{inventory,getPool},watch));
   }
   if(url.pathname==='/api/social'){
    const record=owner&&await one(db,`SELECT player_id FROM game_profiles WHERE owner=? AND ${unbannedSql()}`,owner);
    if(!record)reject('Sign in to use Friends.',401);
    return json(await social(db,record,url,request.method==='POST'?await readBody(request,8000):null,env));
   }
   if(url.pathname==='/api/trades'){
    const record=await profile(db,session.owner,false);
    return json(await trading(db,record,url,request.method==='POST'?await readBody(request,16000):null,
     {inventory,getPool,adminOwner,discordOnly:requiresSignIn,testRankingOwners:env.testRankingOwners}));
   }
   if(url.pathname==='/api/players'){
    const target=url.searchParams.get('player');
    if(target!==null&&request.method==='GET'){
     if(!isUuid(target))reject('This player profile is unavailable.',404);
     const viewer=await profile(db,session.owner,false);
     const options={adminOwner,testRankingOwners:env.testRankingOwners,discordOnly:Number(requiresSignIn),playerId:viewer?.player_id||'',inventory};
     const record=await findPlayer(db,target),saved=record&&JSON.parse(record.wallet);
     if(!record||activeBan(record))reject('This player profile is unavailable.',404);
     let player;
     if(socialProfile){
      if(!viewer||record.owner.startsWith('guest:')||requiresSignIn&&!record.owner.startsWith('discord:')||
       env.testRankingOwners&&!env.testRankingOwners.includes(record.owner))reject('This player profile is unavailable.',404);
      const person=directoryPlayer(record);
      player={id:target,alias:person.name,avatar:person.avatar,mine:viewer.player_id===target};
     }else{
      if(!canShowProfile(record,saved,adminOwner,env.testRankingOwners))reject('This player profile is unavailable.',404);
      player=await rankedPlayer(db,options,target);
      if(!player)reject('This player profile is unavailable.',404);
     }
     if(saved.profileHidden&&!player.mine)reject('This player keeps their profile private.',403);
     const visibility=await socialPrivacy(db,viewer?.player_id,target,saved);
     const shareKingdom=(player.mine||saved.shareKingdom!==false)&&(playerProgress(saved.playerXp).level>=featureLevel('kingdom')||hasKeptKingdom(saved));
     const shareBestCard=visibility.flexes;
     if(view==='kingdom'){
      if(!shareKingdom)reject('This Kingdom is unavailable to visit.',404);
      return json({kingdom:kingdomShowcase(saved)});
     }
     if(view==='best-card'){
      if(!shareBestCard)reject('This best card showcase is unavailable.',404);
      const cards=await profileCards(await inventory(db,target),saved);
      if(!(await socialPrivacy(db,viewer?.player_id,target)).flexes)reject('This best card showcase is unavailable.',404);
      return json({bestCard:cards[0]??null,cards});
     }
     const stats=await profileStats(db,record,await getCollectibleIds(),{...options,knownPosition:player,rankHidden:socialProfile,discordRoles:env.discordRoles,showBadges:visibility.badges});
     // Role lookups may complete after a friendship or sharing preference has changed.
     const current=await profile(db,record.owner,false),currentWallet=current&&JSON.parse(current.wallet);
     if(!current||activeBan(current)||current.player_id!==target)reject('This player profile is unavailable.',404);
     if(currentWallet.profileHidden&&!player.mine)reject('This player keeps their profile private.',403);
     const allowed=await socialPrivacy(db,viewer?.player_id,target,currentWallet);
     if(player.mine||currentWallet.shareInvest===true)stats.invest=await profilePortfolio(db,currentWallet);
     if(!player.mine&&currentWallet.shareEconomy===false){delete stats.coins;delete stats.gems;delete stats.mine;}
     stats.cube=equippedCube(currentWallet);
     if(!player.mine&&currentWallet.shareArmy===false)delete stats.army;
     if(!player.mine&&currentWallet.shareArcade===false)delete stats.arcade;
     if(!allowed.badges){stats.badges=[];delete stats.roles;delete stats.bugHunter;}
     const clan=await visibleClan(db,viewer?.player_id,target);
     if(clan){stats.clan=clan.name;stats.clanIcon=clan.icon}
     const contact=await profileContact(db,viewer,{...record,wallet:current.wallet});
     const canManage=Boolean(admin&&viewer&&viewer.player_id!==target&&record.owner.startsWith('discord:'));
     return json({player,stats,...(canManage?{canManage:true}:{}),...(contact?{contact}:{}),showcases:{kingdom:shareKingdom&&(player.mine||currentWallet.shareKingdom!==false),bestCard:allowed.flexes&&stats.copies>0}});
    }
    return await standings(request,db,session,chatgpt,adminOwner,requiresSignIn,request.method==='GET'&&view==='trading',env.testRankingOwners,env.pendingTestInvites);
   }
   if(isTransfer)return json({...await transferSave(db,session,await readBody(request,maxTransferBody),getPool),...account});
   if(request.method==='POST'){
    const body=await readBody(request);
    return json({...await play(db,session,body,getPool,hasArt,admin),...account});
   }
   const record=await profile(db,session.owner,initial);
   if(!record)reject('Open the game to start your save.',401);
   if(view==='wallet'){
    const bonus=env.discordUser?await grantDiscordKeyBonus(db,record,env.discordUser):{record};
    // First settle the arriving tab's mine interval at the rate it earned.
    // Achievement refresh can award an income boost and checkpoint the mine.
    const initialWallet=initial&&request.headers.get('X-Mine-Visit')==='1'?normalizeWallet(JSON.parse(bonus.record.wallet)):null;
    const saved=initialWallet?.mine?.collectedAt&&!initialWallet.pending&&!(initialWallet.clanBonus?.nextKeyAt<=Date.now())?{wallet:initialWallet,saveRevision:bonus.record.revision}:
     await refreshAchievementWallet(db,bonus.record);
    const arenaMatchActive=Boolean(owner&&await hasArenaMatch(db,record.player_id));
    return json({...saved,wallet:{...visibleWallet(saved.wallet),activePvpMatch:arenaMatchActive},...account,arenaMatchActive,
     ...(env.discordUser?{discordMembershipVerified:bonus.verified,discordKeyBonusClaimed:bonus.claimed}:{}),
     ...(bonus.keyBonus?{keyBonus:bonus.keyBonus}:{})},200,session.cookie);
   }
   if(view==='invest')return json({invest:await marketView(db,normalizeWallet(JSON.parse(record.wallet)))});
   if(view==='kingdom-visitors'){const clock=Date.now();return json({'kingdom-visitors':{clock,...kingdomVisitors(JSON.parse(record.wallet),clock)}});}
   if(view==='army-run')return json({'army-run':JSON.parse(record.wallet).armyRun??null});
   if(view==='daily-rewards'){
    const wallet=normalizeWallet(JSON.parse(record.wallet));
    await restoreDailyReceipts(db,record.player_id,wallet);
    return json({'daily-rewards':dailyRewardView(wallet)});
   }
   if(view==='cards')return json({cards:await inventory(db,record.player_id)});
   if(view==='arcade-rankings')return json({'arcade-rankings':await arcadeRankings(db,record,url.searchParams,{
    adminOwner,discordOnly:Number(requiresSignIn),testRankingOwners:env.testRankingOwners,hidden:env.playerLeaderboardHidden
   })});
   if(view==='achievement-stats')return json({'achievement-stats':await achievementStatistics(db,{adminOwner,discordOnly:requiresSignIn})});
   if(view==='banner-odds'){
    const target=url.searchParams.get('target');
    return json({'banner-odds':await bannerOddsBreakdown(getPool,normalizeWallet(JSON.parse(record.wallet)),
     url.searchParams.get('banner'),target===null?undefined:Number(target),{details:url.searchParams.get('details')==='1'})});
   }
   if(view==='banner-levels')return json({'banner-levels':await bannerShowcaseLevels(getPool,hasArt,JSON.parse(record.wallet))});
   if(view==='demon-featured-levels')return json(await browseDemonTargets(getPool,{
    query:url.searchParams.get('q')||'',category:url.searchParams.get('category'),page:Number(url.searchParams.get('page')),
    playerLevel:playerProgress(JSON.parse(record.wallet).playerXp).level
   }));
   if(view==='admin-discoveries'){
    if(!admin)reject('Admin tools are unavailable for this account.',403);
    return json(await discoveries(db,url.searchParams));
   }
   if(view==='admin-gacha-levels'){
    if(!admin)reject('Admin tools are unavailable for this account.',403);
    return json(await browseDemonTargets(getPool,{query:url.searchParams.get('q')||'',
     category:url.searchParams.get('category'),page:Number(url.searchParams.get('page')),includeImpossible:true}));
   }
   if(view==='demon-targets'){
    const category=url.searchParams.get('category');
    const impossible=url.searchParams.get('impossible')==='1'||category==='Impossible';
    if(impossible&&!admin)reject('Admin tools are unavailable for this account.',403);
    return json({rows:await demonTargetSearch(getPool,url.searchParams.get('q')||'',{
     category,impossible,playerLevel:admin?undefined:playerProgress(JSON.parse(record.wallet).playerXp).level
    })});
   }
   if(view==='gacha-activity')return json({activity:await gachaActivity(db,record)});
   if(view==='gacha-announcements'){
    const coinPack=url.searchParams.get('feed')==='coins';
    const feed=await gachaAnnouncements(db,record,admin,coinPack);
    if(!coinPack&&env.discordUser&&record)feed.invite=await inviteDetails(db,record);
    return json({'gacha-announcements':feed});
   }
   if(view==='merge-history')return json({'merge-history':await mergeHistory(db,record.player_id,url.searchParams)});
   if(view==='gacha-history'&&JSON.parse(record.wallet).pending)await refreshAchievementWallet(db,record);
   if(view==='gacha-history')return json({'gacha-history':await gachaHistory(db,record.player_id,{
    opening:url.searchParams.get('opening'),before:url.searchParams.get('before'),source:url.searchParams.get('source')
   })});
   if(view==='profile-showcase'){
    const wallet=JSON.parse(record.wallet),cards=await profileCards(await inventory(db,record.player_id),wallet);
    const earned=earnedProfileBadges(wallet);
    return json({'profile-showcase':{cards,cardIds:(wallet.showcaseCards||[]).filter(id=>cards.some(card=>card.id===id)),
     badgeIds:wallet.showcaseBadges||[],badges:selectedProfileBadges(wallet,earned),earned,shareBadges:wallet.shareBadges!==false,
     flexes:wallet.social?.flexes??(wallet.shareBestCard===false?'private':'anyone'),
     badgeAudience:wallet.social?.badges??(wallet.shareBadges===false?'private':'anyone')}});
   }
   if(view==='profile-card-search'){
    const term=(url.searchParams.get('q')||'').trim().slice(0,100).toLowerCase();
    const page=Math.max(0,Math.min(5000,parseInt(url.searchParams.get('page'),10)||0));
    const {results}=await db.prepare(`SELECT level_id AS id,json_extract(card,'$.row[1]') AS title,
     json_extract(card,'$.row[2]') AS creator,json_extract(card,'$.row[6]') AS difficulty,
     json_extract(card,'$.copies') AS copies,json_extract(card,'$.holoCopies') AS holo,
     json_extract(card,'$.antimatterCopies') AS antimatter FROM game_cards WHERE player_id=? AND copies>0
     AND (?='' OR instr(lower(title),?)>0 OR instr(lower(creator),?)>0 OR instr(lower(difficulty),?)>0 OR CAST(level_id AS TEXT)=?)
     ORDER BY title COLLATE NOCASE,level_id LIMIT 25 OFFSET ?`).bind(record.player_id,term,term,term,term,term.replace(/^#/,''),24*page).all();
    return json({'profile-card-search':{more:results.length>24,items:results.slice(0,24).map(row=>({...row,
     title:row.title||'Level '+row.id,...(hasArt(row.id)?{art:'/assets/shots/'+row.id+'.webp'}:{})}))}});
   }
   if(view==='profile'){
    const clan=await visibleClan(db,record.player_id,record.player_id);
    return json({profile:{...await profileStats(db,record,await getCollectibleIds(),{
    adminOwner,discordOnly:requiresSignIn,admin,discordRoles:env.discordRoles,testRankingOwners:env.testRankingOwners,rankHidden:env.playerLeaderboardHidden&&!env.testRankingOwners
    }),...(clan?{clan:clan.name,clanIcon:clan.icon}:{}),invest:await profilePortfolio(db,JSON.parse(record.wallet))}});
   }
   reject('Unknown save view.');
  }catch(error){
   if(error instanceof GameRequestError)return json({error:error.message,...error.details},error.status);
   if(error.message?.includes('krillion_locked'))return json({error:'That card is in a Fun match wager. Try again after the match.'},409);
   console.error('Game API failed:',error.message);
   return json({error:'The game server could not save this change. Try again.'},503);
  }
 };
}

async function standings(request,db,session,accountSignIn,adminOwner,discordOnly,trading,testRankingOwners,invited){
 const record=await profile(db,session.owner,false);
 const wallet=record&&JSON.parse(record.wallet);
 const legacyProgress=!testRankingOwners&&Boolean(wallet?.legacyTransfer);
 const privateProfile=!testRankingOwners&&Boolean(record?.leaderboard_excluded||(adminOwner&&session.owner===adminOwner));
 const canPost=Boolean(record&&!privateProfile&&!legacyProgress&&(session.signedIn||!accountSignIn));
 if(trading){
  const level=featureLevel('trading');
  if(playerProgress(wallet?.playerXp).level<level)reject(tradeLevelNotice,403);
  return json({rows:[],notice:tradeLevelNotice});
 }
 if(request.method==='POST'){
  if(privateProfile)reject('This profile is excluded from public player rankings.',403);
  if(legacyProgress)reject('Transferred browser progress is playable online. Public rankings use progress earned online.',403);
  if(!canPost)reject(accountSignIn?'Sign in to post a score.':'Open the game to start your save.',401);
  const {alias}=await readBody(request);
  if(typeof alias!=='string'||!/^[\p{L}\p{N}_ .-]{2,24}$/u.test(alias.trim()))reject('Enter a 2–24 character player name.');
  const best=wallet?.arenaBest;
  if(!best)reject('Win an online arena battle before posting a score.');
  await db.prepare(`INSERT INTO game_scores(player_id,alias,tier,survivors,turns,score,posted_at)
   SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM game_profiles WHERE player_id=? AND ${unbannedSql()})
   ON CONFLICT(player_id) DO UPDATE SET
   alias=excluded.alias,tier=excluded.tier,survivors=excluded.survivors,turns=excluded.turns,
   score=excluded.score,posted_at=CASE WHEN excluded.score>game_scores.score THEN excluded.posted_at ELSE game_scores.posted_at END
   WHERE excluded.score>=game_scores.score`).bind(record.player_id,alias.trim(),best.tier,best.survivors,best.turns,best.score,Date.now(),record.player_id).run();
 }
 let page=Math.max(0,Math.min(100000,parseInt(new URL(request.url).searchParams.get('page'),10)||0));
 const options={adminOwner,testRankingOwners,discordOnly:Number(discordOnly),playerId:record?.player_id||'',inventory};
 const q=(new URL(request.url).searchParams.get('q')||'').trim().replace(/^@/,'').slice(0,100);
 if(q&&request.method==='GET'){
  const rows=await playerStandings(db,{...options,q,page});
  return json({rows,page,matches:rows[0]?.matches||0});
 }
 let rows=await playerStandings(db,{...options,page});
 if(page&&!rows.length){page=0;rows=await playerStandings(db,options);}
 return json({rows,page,...(testRankingOwners&&invited?.length?{invited}:{}),population:rows[0]?.population||0,signedIn:session.signedIn,canPost,legacyProgress,privateProfile});
}
