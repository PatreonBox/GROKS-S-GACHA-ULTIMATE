import {activeBan,unbannedSql} from './ban-status.mjs';
import {playerProgress,playerXpAtLevel} from '../web/player-progression.js';
import {cardCategories,normalizeWallet} from '../web/pack-engine.js';
import {impossibleCategory,impossibleCover,impossibleTier} from '../web/impossible-cards.js';
import {finishLabels} from '../web/card-finishes.js';
import {copiesByFinish,tradeBalance,tradeBundleTotal,tradeCounterMessageLimit,tradeDiscoveries,tradeKey,tradeLevel,tradeLevelNotice,tradeMaxGap,tradePreferences,tradeSearchTerm,validTradeMinimum} from '../web/trade-rules.js';
import {isUuid,one,reject} from './game-http.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {directoryPlayer,findPlayer,searchPlayers} from './player-directory.mjs';
import {socialPrivacy,tradingFriends} from './social.mjs';
import {updatedCollectionRep,collectionPowers,discordAvatar,rankingVersion} from './player-rankings.mjs';
import {browseCollection,exchangeCards,readBundle,snapshotBundle,tradableCopies,validCardId,validFinish,verifyTradeSerials} from './trade-cards.mjs';
import {seedAchievements,updateAchievements} from './progression.mjs';
import {addMarketQuotes,browseMarket,marketQuotes,tradeSamples} from './trade-market.mjs';
import {annotateTradeOverlaps,tradeOverlapCheck,closeCompetingTrades} from './trade-overlaps.mjs';

const offerLifetime=48*86_400_000;
const offerLimit=25;
const listSize=16;
const getTrade=(db,id)=>one(db,'SELECT * FROM game_trades WHERE trade_id=?',id);
const currentProfile=`EXISTS(SELECT 1 FROM game_profiles WHERE player_id=? AND revision=? AND ${unbannedSql()})`;
const resolvedTrade='EXISTS(SELECT 1 FROM game_trades WHERE trade_id=? AND resolution_id=?)';
const openOffer="status='pending' AND expires_at>? AND expires_at>unixepoch('now','subsec')*1000";
const payload=cards=>JSON.stringify(cards);
async function ownedSecrets(db,id){
 const {results}=await db.prepare(`SELECT level_id FROM game_cards WHERE player_id=?
  AND json_extract(card,'$.row[6]')=? AND json_extract(card,'$.copies')>0`).bind(id,impossibleCategory).all();
 return results.map(row=>row.level_id);
}
const marketTrusted=(record,wallet,adminOwner)=>record.owner!==adminOwner&&!record.leaderboard_excluded&&!wallet.legacyTransfer&&!wallet.marketExcluded;

function requireLevel(record){
 if(!record||activeBan(record))reject('This player is unavailable for trading.',403);
 if(playerProgress(JSON.parse(record.wallet).playerXp).level<tradeLevel)reject(tradeLevelNotice,403);
}

function readyPair(viewer,other,discordOnly){
 requireLevel(viewer);
 if(!other||other.player_id===viewer.player_id||activeBan(other)||other.owner.startsWith('guest:')||
   (discordOnly&&!other.owner.startsWith('discord:')))reject('This player is unavailable for trading.',404);
 requireLevel(other);
 const mine=tradePreferences(JSON.parse(viewer.wallet)),theirs=tradePreferences(JSON.parse(other.wallet));
 if(!mine.enabled)reject('Enable trading in Trade settings first.',403);
 if(!theirs.enabled)reject('This player has disabled trades.',403);
 return {mine,theirs};
}

function statusAt(trade,now){
 if(trade.status==='cancelled'&&trade.closed_reason==='late')return 'late';
 return trade.status==='pending'&&trade.expires_at<=now?'expired':trade.status;}
function tradeSummary(row,viewer,now){
 const outgoing=row.sender_id===viewer;
 return {id:row.trade_id,direction:outgoing?'outgoing':'incoming',status:statusAt(row,now),createdAt:row.created_at,
  expiresAt:row.expires_at,resolvedAt:row.resolved_at??(row.expires_at<=now?row.expires_at:null),
  ...(row.counter_of?{counterOf:row.counter_of}:{})};
}

async function tradeOwnership(db,recipient,cards,full=false){
 if(!cards.length)return new Map();
 const ids=[...new Set(cards.map(card=>card.id))];
 const fields=full?'card':`json_extract(card,'$.copies') AS copies,
  json_extract(card,'$.holoCopies') AS holoCopies,json_extract(card,'$.antimatterCopies') AS antimatterCopies`;
 const {results}=await db.prepare(`SELECT level_id,${fields} FROM game_cards
  WHERE player_id=? AND level_id IN (SELECT value FROM json_each(?))`).bind(recipient,payload(ids)).all();
 return new Map(results.map(row=>[row.level_id,full?JSON.parse(row.card):row]));
}

function recipientKnowledge(card,collection){
 const held=collection.get(card.id);
 return {...card,recipientKnown:collection.has(card.id),recipientOwnsCard:(held?.copies||0)>0,
  recipientFinishKnown:copiesByFinish(held)[card.finish]>0};
}

function discoveries(cards,collection){
 return tradeDiscoveries(cards.map(card=>recipientKnowledge(card,collection)));
}

// Old receipts have no discovery snapshot. Earlier openings and outgoing cards can prove a duplicate.
async function legacyTradeDiscoveries(db,recipient,incoming,outgoing,at){
 const known=new Set(outgoing.map(card=>card.id));
 const unknown=incoming.filter(card=>card.newCopies===undefined&&!known.has(card.id)).map(card=>card.id);
 if(unknown.length){
  // Bound the amount of opening JSON read when someone browses old receipts.
  const {results}=await db.prepare(`WITH earlier AS (
   SELECT opening FROM game_gacha_history WHERE player_id=? AND opened_at>0 AND opened_at<?
   ORDER BY opened_at DESC,opening_id DESC LIMIT 32
  ) SELECT DISTINCT json_extract(r.value,'$[0]') AS level_id FROM earlier,json_each(earlier.opening,'$.rows') r
   WHERE json_extract(r.value,'$[0]') IN (SELECT value FROM json_each(?))`).bind(recipient,at,payload(unknown)).all();
  for(const row of results)known.add(row.level_id);
 }
 return incoming.map(card=>{
  const duplicate=known.has(card.id);
  known.add(card.id);
  return duplicate&&card.newCopies===undefined?{...card,newCopies:0}:card;
 });
}

async function describeTrade(db,trade,viewer,now){
 const summary=tradeSummary(trade,viewer,now),outgoing=summary.direction==='outgoing';
 const other=await findPlayer(db,outgoing?trade.recipient_id:trade.sender_id);
 if(!other)reject('Trade not found.',404);
 let offered=JSON.parse(trade.offered),requested=JSON.parse(trade.requested),viewerCopies;
 if(summary.status==='pending'){
  const both=[...offered,...requested];
  const [recipientCards,senderCards,offeredWithOverlaps,requestedWithOverlaps]=await Promise.all([
   tradeOwnership(db,trade.recipient_id,outgoing?offered:both,!outgoing),
   tradeOwnership(db,trade.sender_id,outgoing?both:requested,outgoing),
   annotateTradeOverlaps(db,trade.sender_id,offered,now,trade.trade_id,true),
   annotateTradeOverlaps(db,trade.recipient_id,requested,now,trade.trade_id,true)
  ]);
  viewerCopies=outgoing?senderCards:recipientCards;
  offered=discoveries(offeredWithOverlaps,recipientCards);
  requested=discoveries(requestedWithOverlaps,senderCards);
 }else if(summary.status==='completed'&&[...offered,...requested].some(card=>card.newCopies===undefined)){
  [offered,requested]=await Promise.all([legacyTradeDiscoveries(db,trade.recipient_id,offered,requested,trade.resolved_at),
   legacyTradeDiscoveries(db,trade.sender_id,requested,offered,trade.resolved_at)]);
 }
 let give=outgoing?offered:requested;
 if(viewerCopies)give=give.map(card=>({...card,owned:tradableCopies(viewerCopies.get(card.id),card.finish)}));
 const visibility=await socialPrivacy(db,viewer,other.player_id);
 if(!visibility.inventory)give=give.map(({newCopies,recipientKnown,recipientOwnsCard,recipientFinishKnown,...card})=>card);
 const get=outgoing?requested:offered;
 const counteredBy=summary.status==='cancelled'&&await one(db,'SELECT trade_id FROM game_trades WHERE counter_of=?',trade.trade_id);
 return {...summary,player:directoryPlayer(other),give,get,totals:{give:tradeBundleTotal(give),get:tradeBundleTotal(get)},
  ...(trade.message?{message:trade.message}:{}),...(counteredBy?{counteredBy:counteredBy.trade_id}:{})};
}

function ownedTrade(trade,viewer){
 if(!trade||![trade.sender_id,trade.recipient_id].includes(viewer))reject('Trade not found.',404);
 return trade;
}

async function listTrades(db,viewer,view,page,now,resetAt){
 const filters={incoming:"t.recipient_id=? AND t.status='pending' AND t.expires_at>?",
  outgoing:"t.sender_id=? AND t.status='pending' AND t.expires_at>?",
  history:"(t.sender_id=? OR t.recipient_id=?) AND (t.status<>'pending' OR t.expires_at<=?)"};
 const sortAt=view==='history'?"CASE WHEN t.status='pending' THEN t.expires_at ELSE COALESCE(t.resolved_at,t.created_at) END":'t.created_at';
 const {results}=await db.prepare(`WITH entries AS (
  SELECT t.*,CASE WHEN t.sender_id=? THEN t.recipient_id ELSE t.sender_id END AS other_id FROM game_trades t
  WHERE ${filters[view]} AND t.created_at>=? ORDER BY ${sortAt} DESC,t.trade_id DESC LIMIT ? OFFSET ?
 ) SELECT t.*,COALESCE(NULLIF(d.display_name,''),NULLIF(d.username,''),s.alias,'Player '||substr(t.other_id,-4)) AS name,
  COALESCE(d.username,'') AS username,substr(p.owner,9) AS discord_id,d.avatar_hash,d.default_avatar_index FROM entries t JOIN game_profiles p ON p.player_id=t.other_id
  LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id LEFT JOIN game_scores s ON p.player_id=s.player_id
  ORDER BY ${sortAt} DESC,t.trade_id DESC`)
  .bind(viewer,viewer,...(view==='history'?[viewer]:[]),now,resetAt,listSize+1,page*listSize).all();
 const count=saved=>JSON.parse(saved).reduce((sum,card)=>sum+card.count,0);
 return {trades:results.slice(0,listSize).map(row=>{
  const summary=tradeSummary(row,viewer,now),outgoing=summary.direction==='outgoing';
  return {...summary,player:{id:row.other_id,name:row.name,username:row.username,avatar:discordAvatar(row)},
   giveCount:count(outgoing?row.offered:row.requested),getCount:count(outgoing?row.requested:row.offered)};
 }),more:results.length>listSize};
}

async function overview(db,viewer,now){
 const {incoming,outgoing}=await one(db,`SELECT
  (SELECT COUNT(*) FROM game_trades WHERE recipient_id=? AND status='pending' AND expires_at>?) AS incoming,
  (SELECT COUNT(*) FROM game_trades WHERE sender_id=? AND status='pending' AND expires_at>?) AS outgoing`,
 viewer.player_id,now,viewer.player_id,now);
 return {incoming,outgoing,settings:tradePreferences(JSON.parse(viewer.wallet)),hasSecrets:(await ownedSecrets(db,viewer.player_id)).length>0};
}

function tradeBundles(offer,request){
 const offered=readBundle(offer),requested=readBundle(request),keys=new Set(offered.map(tradeKey));
 if(requested.some(card=>keys.has(tradeKey(card))))reject('An identical card finish cannot be on both sides.');
 return [offered,requested];
}

function requireBalance(give,get){
 if(!tradeBalance(tradeBundleTotal(give),tradeBundleTotal(get)).allowed){
  reject('Both sides must be within '+tradeMaxGap+'% in trade value.',409);
 }
}

async function confirmOverlap(db,confirmed,{sql,params}){
 const {parties:conflictParties}=await one(db,sql,...params);
 if(conflictParties<=(confirmed??0))return null;
 // An older open game tab has no confirmation UI.
 if(confirmed===undefined)reject('A copy is already in another trade. Refresh to review the overlap.',409,{conflictParties});
 return {conflictParties};
}

async function proposal(db,viewer,args,requestId,context){
 const {inventory,adminOwner,discordOnly}=context,{counterOf,overlapConfirmed}=args;
 if(!counterOf&&(!isUuid(args.player)||args.player===viewer.player_id))reject('Choose another player to trade with.');
 const [offered,requested]=tradeBundles(args.offered,args.requested);
 for(let attempt=0;attempt<4;attempt++){
  const previous=await getTrade(db,requestId);
  if(previous){
   if(previous.sender_id!==viewer.player_id||(previous.counter_of??null)!==(counterOf??null)||
    !counterOf&&previous.recipient_id!==args.player)reject('This proposal is unavailable.',409);
   return {trade:await describeTrade(db,previous,viewer.player_id,Date.now())};
  }
  const original=counterOf?ownedTrade(await getTrade(db,counterOf),viewer.player_id):null,now=Date.now();
  if(original&&original.recipient_id!==viewer.player_id)reject('Only the recipient can counter this offer.',403);
  if(original&&statusAt(original,now)!=='pending'){
   if(await getTrade(db,requestId))continue;
   reject('This offer is no longer open for a counter.',409);
  }
  const player=original?.sender_id??args.player;
  const [sender,recipient]=await Promise.all([findPlayer(db,viewer.player_id),findPlayer(db,player)]);
  const {mine,theirs}=readyPair(sender,recipient,discordOnly);
  const a=JSON.parse(sender.wallet),b=JSON.parse(recipient.wallet);
  const hasInventory=(await socialPrivacy(db,sender.player_id,player,b)).inventory;
  if(!hasInventory&&!original)reject('This player keeps their inventory private.',403);
  const exposed=new Map((original?JSON.parse(original.offered):[]).map(card=>[tradeKey(card),card]));
  const permittedRequest=hasInventory?requested:requested.map(card=>{
   const known=exposed.get(tradeKey(card)),keys=known?.paperCopies?.map(copy=>copy.key);
   if(!known||card.count>known.count||card.keys?.some(key=>!keys?.includes(key))){
    reject('Only copies already shown in the original trade are available to counter.',403);
   }
   return {...card,...(keys&&!card.keys?{keys:keys.slice(0,card.count)}:{})};
  });
  const [left,right]=await Promise.all([inventory(db,sender.player_id),inventory(db,recipient.player_id)]);
  const known=new Set(left.filter(card=>card.copies>0).map(card=>card.id));
  if(requested.some(card=>impossibleCover(card.id)&&!known.has(card.id)&&!exposed.has(tradeKey(card))))reject('That card is unavailable.',404);
  const leftCards=new Map(left.map(card=>[card.id,card])),rightCards=new Map(right.map(card=>[card.id,card]));
  const selections=[discoveries(snapshotBundle(offered,leftCards,a,theirs.minimum,now),rightCards),
   discoveries(snapshotBundle(permittedRequest,rightCards,b,mine.minimum,now),leftCards)];
  requireBalance(...selections);
  const overlap=tradeOverlapCheck([sender.player_id,player],selections,now,counterOf);
  const conflict=await confirmOverlap(db,overlapConfirmed,overlap);
  if(conflict)return conflict;
  const quotes=await addMarketQuotes(db,selections.flat(),now),offer=quotes.slice(0,offered.length),want=quotes.slice(offered.length);
  const eligible=Number(marketTrusted(sender,a,adminOwner)&&marketTrusted(recipient,b,adminOwner));
  const items=[...offer.map(card=>({...card,side:'offered'})),...want.map(card=>({...card,side:'requested'}))];
  // Profile revisions guard sharing settings. Friendship changes use their own table.
  const needsFriend=hasInventory&&b.social?.inventory==='friends';
  const friendshipGuard=needsFriend?' AND EXISTS(SELECT 1 FROM game_friendships WHERE player_a=? AND player_b=? AND accepted=1)':'';
  const pair=needsFriend?[sender.player_id,player].sort():[];
  const counterGuard=original?` AND EXISTS(SELECT 1 FROM game_trades WHERE trade_id=? AND ${openOffer})`:'';
  const cancelOriginal=original?[db.prepare(`UPDATE game_trades SET status='cancelled',resolved_at=?,resolution_id=?
   WHERE trade_id=? AND status='pending' AND EXISTS(SELECT 1 FROM game_trades WHERE trade_id=? AND counter_of=?)`)
   .bind(now,requestId,counterOf,requestId,counterOf)]:[];
  const [entry]=await db.batch([
   db.prepare(`INSERT INTO game_trades(trade_id,sender_id,recipient_id,offered,requested,created_at,expires_at,market_eligible,counter_of,message)
    SELECT ?,?,?,?,?,?,?,?,?,? WHERE ${currentProfile} AND ${currentProfile}${friendshipGuard}${counterGuard}
     AND (${overlap.sql})<=?
     AND (SELECT COUNT(*) FROM game_trades WHERE sender_id=? AND status='pending' AND expires_at>?)<?
    ON CONFLICT(trade_id) DO NOTHING`)
    .bind(requestId,sender.player_id,player,payload(offer),payload(want),now,now+offerLifetime,eligible,counterOf??null,args.message??null,
     sender.player_id,sender.revision,player,recipient.revision,...pair,...(original?[counterOf,now]:[]),
     ...overlap.params,overlapConfirmed??0,sender.player_id,now,offerLimit),
   db.prepare(`INSERT OR IGNORE INTO game_trade_items(trade_id,side,level_id,tier,finish)
    SELECT ?,json_extract(value,'$.side'),json_extract(value,'$.id'),json_extract(value,'$.tier'),json_extract(value,'$.finish')
    FROM json_each(?) WHERE changes()=1`).bind(requestId,payload(items)),
   ...cancelOriginal
  ]);
  if(entry.meta.changes)return {trade:await describeTrade(db,await getTrade(db,requestId),viewer.player_id,now)};
  if((await overview(db,sender,now)).outgoing>=offerLimit&&!await getTrade(db,requestId)){
   reject('Cancel an outgoing offer before sending another. You have '+offerLimit+' open offers.',409);
  }
 }
 reject('A collection changed while making this offer. Refresh and try again.',409);
}

function transferWrites(db,{record,wallet,records,changes},tradeId,writeId,now){
 const player=record.player_id,version=record.revision+1;
 wallet.cardsRevision=version;
 const {power,basePower}=collectionPowers(records,wallet,changes);
 return [db.prepare(`UPDATE game_profiles SET wallet=?,revision=?,last_request=?,updated_at=?,
   collection_rep=?,collection_power=?,base_power=?,power_version=?,ranking_xp=? WHERE player_id=? AND ${resolvedTrade}`)
  .bind(serializeWallet(wallet),version,writeId,now,updatedCollectionRep(records,changes,null),power,basePower,rankingVersion,wallet.playerXp||0,player,tradeId,writeId),
 db.prepare(`INSERT INTO game_cards(player_id,level_id,card)
   SELECT ?,json_extract(value,'$.id'),value FROM json_each(?) WHERE ${resolvedTrade}
   ON CONFLICT(player_id,level_id) DO UPDATE SET card=excluded.card`)
  .bind(player,payload([...changes.values()]),tradeId,writeId)];
}

async function acceptTrade(db,trade,context,now,overlapConfirmed){
 const {inventory,adminOwner,discordOnly}=context,id=trade.trade_id;
 const [sender,recipient]=await Promise.all([findPlayer(db,trade.sender_id),findPlayer(db,trade.recipient_id)]);
 const {mine,theirs}=readyPair(sender,recipient,discordOnly);
 const a=normalizeWallet(JSON.parse(sender.wallet)),b=normalizeWallet(JSON.parse(recipient.wallet));
 const [left,right]=await Promise.all([inventory(db,sender.player_id),inventory(db,recipient.player_id)]);
 const leftCards=new Map(left.map(card=>[card.id,card])),rightCards=new Map(right.map(card=>[card.id,card]));
 const savedOffer=JSON.parse(trade.offered),savedRequest=JSON.parse(trade.requested);
 const [offered,requested]=tradeBundles(savedOffer,savedRequest);
 const gave=snapshotBundle(offered,leftCards,a,theirs.minimum,now,savedOffer),got=snapshotBundle(requested,rightCards,b,mine.minimum,now,savedRequest);
 requireBalance(gave,got);
 verifyTradeSerials(savedOffer,gave);verifyTradeSerials(savedRequest,got);
 const overlap=tradeOverlapCheck([sender.player_id,recipient.player_id],[gave,got],now,id);
 const conflict=await confirmOverlap(db,overlapConfirmed,overlap);
 if(conflict)return conflict;
 const receipts=await addMarketQuotes(db,[...discoveries(gave,rightCards),...discoveries(got,leftCards)],now),writeId=crypto.randomUUID();
 const withRows=(cards,collection)=>cards.map(card=>({...card,row:collection.get(card.id).row}));
 const aChanges=exchangeCards(a,leftCards,gave,withRows(got,rightCards),now);
 const bChanges=exchangeCards(b,rightCards,got,withRows(gave,leftCards),now);
 await Promise.all([seedAchievements(db,sender.player_id,a,now,left),seedAchievements(db,recipient.player_id,b,now,right)]);
 const events={foilTrades:Number(gave.some(card=>card.finish!=='standard')&&got.some(card=>card.finish!=='standard'))};
 updateAchievements(a,{records:left,changes:aChanges,traded:1,events},now);
 updateAchievements(b,{records:right,changes:bChanges,traded:1,events},now);
 const eligible=Number(trade.market_eligible&&marketTrusted(sender,a,adminOwner)&&marketTrusted(recipient,b,adminOwner));
 const writes=[db.prepare(`UPDATE game_trades SET status='completed',resolved_at=?,resolution_id=?,offered=?,requested=?,market_eligible=?
   WHERE trade_id=? AND ${openOffer} AND ${currentProfile} AND ${currentProfile} AND (${overlap.sql})<=?`)
  .bind(now,writeId,payload(receipts.slice(0,gave.length)),payload(receipts.slice(gave.length)),eligible,id,now,
   sender.player_id,sender.revision,recipient.player_id,recipient.revision,...overlap.params,overlapConfirmed??0),
 closeCompetingTrades(db,overlap,now,id,writeId),
 ...transferWrites(db,{record:sender,wallet:a,records:left,changes:aChanges},id,writeId,now),
 ...transferWrites(db,{record:recipient,wallet:b,records:right,changes:bChanges},id,writeId,now)];
 if(eligible)writes.push(db.prepare(`UPDATE game_trade_items AS i SET sample=(
  SELECT json_extract(value,'$.sample') FROM json_each(?) WHERE json_extract(value,'$.side')=i.side
   AND json_extract(value,'$.id')=i.level_id AND json_extract(value,'$.finish')=i.finish
  ) WHERE i.trade_id=? AND ${resolvedTrade}`).bind(payload(tradeSamples(receipts.slice(0,gave.length),receipts.slice(gave.length))),id,id,writeId));
 const [change]=await db.batch(writes);
 return {updated:Boolean(change.meta.changes)};
}

async function resolveTrade(db,viewer,id,action,context,overlapConfirmed){
 if(!isUuid(id))reject('Trade not found.',404);
 const status={accept:'completed',decline:'declined',cancel:'cancelled'}[action];
 for(let attempt=0;attempt<4;attempt++){
  const trade=ownedTrade(await getTrade(db,id),viewer.player_id),now=Date.now();
  const permitted=action==='cancel'?trade.sender_id:trade.recipient_id;
  if(permitted!==viewer.player_id)reject('This action is unavailable for this trade.',403);
  const current=statusAt(trade,now);
  if(current===status)return {trade:await describeTrade(db,trade,viewer.player_id,now)};
  if(current==='late')reject('Too late. Another trade already took this copy.',409);
  if(current!=='pending')reject('This offer is already '+current+'.',409);
  const result=action==='accept'?await acceptTrade(db,trade,context,now,overlapConfirmed):{updated:Boolean((await db.prepare(`UPDATE game_trades
   SET status=?,resolved_at=? WHERE trade_id=? AND ${openOffer}
    AND EXISTS(SELECT 1 FROM game_profiles WHERE player_id=? AND ${unbannedSql()})`)
   .bind(status,now,id,now,viewer.player_id).run()).meta.changes)};
  if(result.conflictParties)return result;
  if(result.updated)return {trade:await describeTrade(db,await getTrade(db,id),viewer.player_id,now)};
 }
 reject('This trade changed. Refresh and try again.',409);
}

export async function trading(db,viewer,url,body,context){
 if(!viewer||viewer.owner.startsWith('guest:'))reject('Sign in to open Trading.',401);
 const params=url.searchParams,view=params.get('view')||'overview',now=Date.now();
 if(!body&&view==='quotes'){
  const id=Number(params.get('id'));
  if(!validCardId(id))reject('Choose a card to look up.');
  if(impossibleCover(id)&&!(await ownedSecrets(db,viewer.player_id)).includes(id))reject('That card is unavailable.',404);
  const finishes=Object.keys(finishLabels),quotes=await marketQuotes(db,finishes.map(finish=>({id,finish})),now);
  return {quotes:Object.fromEntries(finishes.map(finish=>[finish,quotes.get(tradeKey({id,finish}))]))};
 }
 requireLevel(viewer);
 if(body){
  const {action,args,requestId}=body;
  if(!isUuid(requestId)||!args||typeof args!=='object'||Array.isArray(args))reject('Choose a valid trade action.');
  const {overlapConfirmed}=args;
  if(overlapConfirmed!==undefined&&(!Number.isSafeInteger(overlapConfirmed)||overlapConfirmed<0))reject('Choose a valid trade confirmation.');
  if(action==='propose')return proposal(db,viewer,{player:args.player,offered:args.offered,requested:args.requested,overlapConfirmed},requestId,context);
  if(action==='counter'){
   if(!isUuid(args.id))reject('Trade not found.',404);
   const message=args.message===undefined?'':typeof args.message==='string'?args.message.trim():null;
   if(message===null||message.length>tradeCounterMessageLimit)reject('A counter message can be up to '+tradeCounterMessageLimit+' characters.');
   return proposal(db,viewer,{offered:args.offered,requested:args.requested,counterOf:args.id,message,overlapConfirmed},requestId,context);
  }
  if(['accept','decline','cancel'].includes(action))return resolveTrade(db,viewer,args.id,action,context,overlapConfirmed);
  reject('Choose a valid trade action.');
 }
 const page=Number(params.get('page')||0),term=(params.get('q')||'').trim().slice(0,80),id=params.get('id')||'';
 const finish=params.get('finish')||'',difficulty=params.get('tier')==null?null:Number(params.get('tier'));
 if(!Number.isSafeInteger(page)||page<0||page>1_000_000||(finish&&!validFinish(finish))||(difficulty!==null&&!validTradeMinimum(difficulty)))reject('Choose a valid filter.');
 if(view==='overview')return overview(db,viewer,now);
 if(view==='friends'){
  const enabled=tradePreferences(JSON.parse(viewer.wallet)).enabled;
  return {enabled,players:enabled?await tradingFriends(db,viewer.player_id,{discordEnabled:context.discordOnly,testRankingOwners:context.testRankingOwners}):[]};
 }
 if(['incoming','outgoing','history'].includes(view))return listTrades(db,viewer.player_id,view,page,now,JSON.parse(viewer.wallet).progressResetAt||0);
 if(view==='status'){
  const row=ownedTrade(isUuid(id)&&await one(db,'SELECT status,closed_reason,expires_at,created_at,sender_id,recipient_id FROM game_trades WHERE trade_id=?',id),viewer.player_id);
  if(row.created_at<(JSON.parse(viewer.wallet).progressResetAt||0))reject('Trade not found.',404);
  return {status:statusAt(row,now)};
 }
 if(view==='detail'){
  const trade=ownedTrade(isUuid(id)&&await getTrade(db,id),viewer.player_id);
  if(trade.created_at<(JSON.parse(viewer.wallet).progressResetAt||0))reject('Trade not found.',404);
  return {trade:await describeTrade(db,trade,viewer.player_id,now)};
 }
 if(view==='market'){
  const secretIds=await ownedSecrets(db,viewer.player_id);
  if(difficulty===impossibleTier&&!secretIds.length)return {cards:[],more:false,hasSecrets:false};
  const sort=params.get('sort')||'demand';
  if(!['demand','value','name','rank'].includes(sort))reject('Choose a market order.');
  return {...await browseMarket(db,context.getPool,{term,sort,tier:difficulty,finish:finish||'standard',page,now,secretIds}),hasSecrets:secretIds.length>0};
 }
 if(view==='find'){
  if(!tradePreferences(JSON.parse(viewer.wallet)).enabled)reject('Enable trading in Trade settings first.',403);
  const rows=await searchPlayers(db,tradeSearchTerm(term),{exclude:viewer.player_id,discordOnly:context.discordOnly,
   minXp:playerXpAtLevel(tradeLevel),enabledOnly:true});
  return {players:rows.map(directoryPlayer)};
 }
 if(!['partner','collection'].includes(view))reject('Unknown trade view.');
 const other=isUuid(id)&&await findPlayer(db,id);
 const {mine,theirs}=readyPair(viewer,other,context.discordOnly);
 const visibility=await socialPrivacy(db,viewer.player_id,other.player_id,JSON.parse(other.wallet));
 if(view==='partner')return {player:directoryPlayer(other),canBrowse:visibility.inventory,minimum:{give:theirs.minimum,get:mine.minimum}};
 const side=params.get('side');
 if(!['give','get'].includes(side))reject('Choose which collection to view.');
 const own=side==='give',record=own?viewer:other;
 if(!own&&!visibility.inventory)reject('This player keeps their inventory private.',403);
 const counterOf=params.get('counterOf');
 if(counterOf!==null){
  const original=ownedTrade(isUuid(counterOf)&&await getTrade(db,counterOf),viewer.player_id);
  if(original.recipient_id!==viewer.player_id||original.sender_id!==other.player_id||statusAt(original,now)!=='pending'){
   reject('This offer is no longer open for a counter.',409);
  }
 }
 const {cards,more}=await browseCollection(db,record.player_id,JSON.parse(record.wallet),
  {term,finish,page,now,difficulty,copyPage:params.has('copyPage')?Number(params.get('copyPage')):undefined,secretIds:await ownedSecrets(db,viewer.player_id),minimum:own?theirs.minimum:mine.minimum});
 const [quotes,tagged,known]=await Promise.all([
  marketQuotes(db,cards,now),annotateTradeOverlaps(db,record.player_id,cards,now,counterOf),
  own&&!visibility.inventory?null:tradeOwnership(db,own?other.player_id:viewer.player_id,cards)
 ]);
 const currentVisibility=await socialPrivacy(db,viewer.player_id,other.player_id);
 if(!own&&!currentVisibility.inventory)reject('This player keeps their inventory private.',403);
 return {cards:tagged.map(card=>{
  const quoted={...card,market:quotes.get(tradeKey(card))};
  return known&&(!own||currentVisibility.inventory)?recipientKnowledge(quoted,known):quoted;
 }),more};
}
