import {activeBan,unbannedSql} from './ban-status.mjs';
import {boosterKeys,demonKeyDiscordBonus,keyLimit,rewardDemonKeys,initDemonKeys} from '../web/demon-keys.js';
import {one,reject} from './game-http.mjs';
import {serializeWallet} from './wallet-storage.mjs';

const pageSize=30;
// The receipt, not the presence of an inbox item, prevents a second payment.
export function deliverThanksGifts(db,now=Date.now()){
 return db.immediate(sql=>{
  const due=sql.prepare('SELECT player_id FROM game_thanks_gifts WHERE paid_at IS NULL').all();
  const find=sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?');
  const credit=sql.prepare(`UPDATE game_profiles SET wallet=json_set(wallet,'$.demonKeys',?,'$.demonBanner',json(?)),
    revision=revision+1 WHERE player_id=?`);
  // As with invite rewards, specialize the existing non-trade notification via its receipt.
  const notice=sql.prepare("INSERT INTO game_notifications(player_id,kind,created_at) VALUES(?,'discord-key-bonus',?)");
  const receipt=sql.prepare('UPDATE game_thanks_gifts SET paid_at=?,notification_id=? WHERE player_id=?');
  let paid=0;
  for(const {player_id:id} of due){
   const wallet=JSON.parse(find.get(id).wallet);
   if(rewardDemonKeys(wallet,10)!==10)continue;
   credit.run(wallet.demonKeys,JSON.stringify(wallet.demonBanner),id);
   receipt.run(now,notice.run(id,now).lastInsertRowid,id);
   paid++;
  }
  return {paid,pending:due.length-paid};
 });
}

const bonusRecord=(db,id)=>one(db,`SELECT redeemed_at,EXISTS(SELECT 1 FROM launch_schedule WHERE completed_at IS NULL) AS waiting
 FROM game_discord_key_bonus WHERE discord_id=? AND verified_at IS NOT NULL`,id);
export const hasBugHunterBadge=async(db,id)=>Boolean(await one(db,
 'SELECT 1 FROM game_discord_bug_hunters WHERE discord_id=? AND verified_at IS NOT NULL',id));

export async function grantDiscordKeyBonus(db,record,id,now=Date.now()){
 const bonus=await bonusRecord(db,id);
 if(!bonus||bonus.redeemed_at!==null)return {record,verified:Boolean(bonus),claimed:Boolean(bonus)};
 // A tester may still open a playtest wallet. Keep the reservation for
 // the first live wallet read instead of spending it before the reset.
 if(bonus.waiting)return {record,verified:true,claimed:false};
 const owner='discord:'+id;
 for(let attempt=0;attempt<4&&record&&!activeBan(record,now);attempt++){
  const wallet=JSON.parse(record.wallet);
  initDemonKeys(wallet);
  if(wallet.demonKeys>keyLimit-demonKeyDiscordBonus)return {record,verified:true,claimed:false};
  rewardDemonKeys(wallet,demonKeyDiscordBonus);
  const updated=serializeWallet(wallet);
  const [credited]=await db.batch([
   db.prepare(`UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=?
    WHERE player_id=? AND owner=? AND revision=? AND ${unbannedSql()}
     AND EXISTS(SELECT 1 FROM game_discord_key_bonus WHERE discord_id=? AND verified_at IS NOT NULL AND redeemed_at IS NULL)`)
    .bind(updated,now,record.player_id,owner,record.revision,id),
   db.prepare(`UPDATE game_discord_key_bonus SET redeemed_at=?
    WHERE discord_id=? AND verified_at IS NOT NULL AND redeemed_at IS NULL AND changes()=1`).bind(now,id)
  ]);
  if(credited.meta.changes){
   return {record:{...record,wallet:updated,revision:record.revision+1},verified:true,claimed:true,keyBonus:{keys:demonKeyDiscordBonus}};
  }
  const current=await one(db,'SELECT player_id,owner,wallet,revision,banned_at,banned_until FROM game_profiles WHERE owner=?',owner);
  const receipt=await bonusRecord(db,id);
  if(receipt?.redeemed_at!=null)return {record:current,verified:true,claimed:true};
  record=current;
 }
 return {record,verified:true,claimed:false};
}

// Check from the background inbox refresh so Discord latency cannot hold up
// gameplay. The cache only limits role requests. The receipt enforces one gift.
const boosterChecks=new WeakMap();
export async function grantBoosterGift(db,player,id,lookup,now=Date.now()){
 if(!lookup||!/^\d{17,20}$/.test(id||''))return;
 let checks=boosterChecks.get(db);
 if(!checks){checks=new Map();boosterChecks.set(db,checks)}
 if(checks.get(id)>now)return;
 if(checks.size>=4096)checks.delete(checks.keys().next().value);
 checks.set(id,now+300_000);
 if(await one(db,'SELECT 1 FROM game_booster_gifts WHERE discord_id=?',id))return;
 let roles;
 try{roles=await lookup(id)}catch{roles=null}
 if(!roles||roles.unavailable){checks.set(id,now+45_000);return}
 if(!roles.badges?.includes('booster'))return;

 // Re-read under the write lock after Discord returns. Only the authenticated
 // account can receive a gift, even across tab races, resets and role changes.
 return db.immediate(sql=>{
  const owner='discord:'+id;
  const row=sql.prepare(`SELECT wallet FROM game_profiles
   WHERE player_id=? AND owner=? AND ${unbannedSql()}
    AND NOT EXISTS(SELECT 1 FROM game_booster_gifts WHERE discord_id=?)
    AND NOT EXISTS(SELECT 1 FROM launch_schedule WHERE completed_at IS NULL)`).get(player,owner,id);
  if(!row)return;
  const w=JSON.parse(row.wallet);
  if(rewardDemonKeys(w,boosterKeys)!==boosterKeys)return;
  sql.prepare('UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=? WHERE player_id=?')
   .run(serializeWallet(w),Date.now(),player);
  const notice=sql.prepare("INSERT INTO game_notifications(player_id,kind,created_at) VALUES(?,'discord-key-bonus',?)").run(player,now);
  sql.prepare('INSERT INTO game_booster_gifts(discord_id,paid_at,notification_id) VALUES(?,?,?)')
   .run(id,now,notice.lastInsertRowid);
  return {keys:boosterKeys};
 });
}

export async function playerNotifications(db,player,body){
 if(body){
  const {through,id}=body;
  const cutoff=Number.isSafeInteger(through)&&through>0&&id===undefined;
  const single=Number.isSafeInteger(id)&&id>0&&through===undefined;
  if(!cutoff&&!single)reject('Choose a notification to mark read.');
  await db.prepare(`UPDATE game_notifications SET read_at=? WHERE player_id=? AND read_at IS NULL AND id ${cutoff?'<=':'='} ?`)
   .bind(Date.now(),player,cutoff?through:id).run();
 }
 const {results}=await db.prepare(`WITH unread AS (
  SELECT COUNT(*) AS count FROM game_notifications WHERE player_id=? AND read_at IS NULL
 ) SELECT unread.count AS unread,n.id,n.wiki_target,n.clan_name,n.clan_detail,b.report,CASE WHEN b.report IS NOT NULL THEN 'ghess-report' WHEN n.clan_event IS NOT NULL THEN n.clan_event WHEN n.wiki_event IS NOT NULL THEN n.wiki_event WHEN gift.notification_id IS NOT NULL THEN 'thanks-for-playing'
  WHEN boost.notification_id IS NOT NULL THEN 'booster-gift'
  WHEN n.friend_event IS NOT NULL THEN n.friend_event WHEN n.referral_bonus IN (3,5) THEN 'invite-gift'
  WHEN n.referral_bonus>=15 AND n.referral_bonus%15=0 THEN 'invite-adjustment'
  WHEN n.referral_bonus>0 THEN 'referral' ELSE n.kind END AS kind,n.referral_bonus,n.trade_id,n.created_at,n.read_at,
  CASE WHEN n.referral_bonus>0 THEN CASE WHEN json_extract(p.wallet,'$.profileHidden')=1 THEN NULL ELSE d.username END
   ELSE COALESCE(NULLIF(d.display_name,''),NULLIF(d.username,''),s.alias) END AS player_name
  FROM unread LEFT JOIN game_notifications n ON n.player_id=?
  LEFT JOIN game_board_reports b ON b.notification_id=n.id
  LEFT JOIN game_thanks_gifts gift ON gift.notification_id=n.id
  LEFT JOIN game_booster_gifts boost ON boost.notification_id=n.id
  LEFT JOIN game_trades t ON t.trade_id=n.trade_id
  LEFT JOIN game_invite_signups i ON i.notification_id=n.id AND i.inviter_id=n.player_id
  LEFT JOIN game_profiles p ON p.player_id=CASE WHEN n.friend_event IS NOT NULL THEN n.friend_actor
   WHEN n.referral_bonus>0 THEN i.friend_id WHEN t.sender_id=n.player_id THEN t.recipient_id ELSE t.sender_id END
  LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
  LEFT JOIN game_scores s ON p.player_id=s.player_id
  ORDER BY n.id DESC LIMIT ?`).bind(player,player,pageSize).all();
 return {unread:results[0]?.unread||0,list:results.filter(row=>row.id!==null).map(row=>({
  id:row.id,kind:row.kind,...(row.report?{report:row.report}:{}),...(row.clan_detail?{clanDetail:row.clan_detail}:{}),...(row.wiki_target?{wikiTarget:row.wiki_target}:{}),...(row.referral_bonus?{amount:row.referral_bonus}:{}),tradeId:row.trade_id,createdAt:row.created_at,read:row.read_at!==null,playerName:row.clan_name??row.player_name
 }))};
}
