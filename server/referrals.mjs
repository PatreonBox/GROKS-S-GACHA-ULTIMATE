import {activeBan} from './ban-status.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {newWallet} from '../web/game-rules.js';
import {rewardDemonKeys,keyLimit,initDemonKeys} from '../web/demon-keys.js';
import {one} from './game-http.mjs';

const maximum=10,bonus=10,friendBonus=3;
const codeForPlayer=()=>crypto.randomUUID().replaceAll('-','').slice(0,20);
const friendsQuery=`SELECT CASE WHEN json_extract(p.wallet,'$.profileHidden')=1 THEN NULL ELSE d.username END AS username,
 s.joined_at AS joinedAt,s.paid_at AS paidAt
 FROM game_invite_signups s
 LEFT JOIN game_profiles p ON p.player_id=s.friend_id
 LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
 WHERE s.inviter_id=? AND (s.launch_reward=1 OR ?=0) ORDER BY s.joined_at DESC,s.rowid DESC LIMIT 10`;
function details(code,rows){
 return {code,maximum,bonus,invited:rows.length,earned:rows.length*bonus,
  friends:rows.map(row=>({...row,keys:bonus}))};
}
export async function inviteDetails(db,record){
 const player=record.player_id;
 const lookup=`SELECT code,EXISTS(SELECT 1 FROM launch_schedule WHERE completed_at IS NULL) AS waiting
  FROM game_invite_codes WHERE player_id=?`;
 let data=await one(db,lookup,player);
 if(!data){
  await db.prepare('INSERT OR IGNORE INTO game_invite_codes(player_id,code) VALUES(?,?)')
   .bind(player,codeForPlayer()).run();
  data=await one(db,lookup,player);
 }
 const {results}=await db.prepare(friendsQuery).bind(player,data.waiting).all();
 return details(data.code,results);
}

function playerFor(sql,id,now,invited=false){
 const owner='discord:'+id;
 const player=sql.prepare('SELECT player_id FROM game_profiles WHERE owner=?').get(owner);
 if(player)return player.player_id;
 const uuid=crypto.randomUUID(),wallet=newWallet();
 if(invited)rewardDemonKeys(wallet,friendBonus);
 sql.prepare('INSERT INTO game_profiles(player_id,owner,wallet,updated_at) VALUES(?,?,?,?)')
  .run(uuid,owner,serializeWallet(wallet),now);
 if(invited)receipt(sql,uuid,now,friendBonus);
 return uuid;
}

export function inviteHost(sql,code,countdown){
 const row=sql.prepare(`SELECT p.banned_at,p.banned_until,
  CASE WHEN json_extract(p.wallet,'$.profileHidden')=1 THEN NULL ELSE d.username END AS username
  FROM game_invite_codes c JOIN game_profiles p USING(player_id)
  LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
  WHERE c.code=? AND p.owner LIKE 'discord:%' AND (SELECT COUNT(*) FROM game_invite_signups s
   WHERE s.inviter_id=p.player_id AND (s.launch_reward=1 OR ?=0))<?`).get(code,Number(countdown),maximum);
 if(!row||activeBan(row))return null;
 // Only a public Discord handle may be shown to a visitor with the link.
 return {username:/^[a-z0-9_.]{2,32}$/i.test(row.username||'')?row.username:null};
}
export const validCountdownCode=(sql,code)=>!!inviteHost(sql,code,true);

// This runs in the sign-in transaction, including when no code was supplied.
export function registerCountdown(sql,id,now){
 const player=playerFor(sql,id,now);
 sql.prepare('INSERT OR IGNORE INTO game_invite_codes(player_id,code) VALUES(?,?)').run(player,codeForPlayer());
}
export function countdownInvites(sql,id){
 const lookup=sql.prepare(`SELECT p.player_id,p.banned_at,p.banned_until,c.code FROM game_profiles p
  LEFT JOIN game_invite_codes c USING(player_id) WHERE p.owner=?`);
 let account=lookup.get('discord:'+id);
 if(account&&activeBan(account))return null;
 // A valid session may predate both the countdown and its first game save.
 if(!account?.code){
  registerCountdown(sql,id,Date.now());
  account=lookup.get('discord:'+id);
 }
 const player=account.player_id;
 return {...details(account.code,sql.prepare(friendsQuery).all(player,1)),
  discordVerified:!!sql.prepare('SELECT 1 FROM game_discord_key_bonus WHERE discord_id=? AND verified_at IS NOT NULL').get(id),
  referred:!!sql.prepare('SELECT 1 FROM game_invite_signups WHERE friend_id=? AND inviter_id IS NOT NULL AND launch_reward=1').get(player)};
}

function receipt(sql,player,now,amount){
 return sql.prepare(`INSERT INTO game_notifications(player_id,kind,created_at,referral_bonus)
  VALUES(?,'discord-key-bonus',?,?)`).run(player,now,amount).lastInsertRowid;
}
function notify(sql,player,identity,now){
 const notification=receipt(sql,player,now,bonus);
 sql.prepare('UPDATE game_invite_signups SET paid_at=?,notification_id=? WHERE identity_hash=?')
  .run(now,notification,identity);
}

// Called within the opening transaction, on a fresh wallet. No reward is
// spendable in the playtest and a rollback also removes its notification.
export function grantLaunchInvites(sql,player,wallet,now){
 if(sql.prepare('SELECT 1 FROM game_invite_signups WHERE friend_id=? AND inviter_id IS NOT NULL AND launch_reward=1').get(player)){
  rewardDemonKeys(wallet,friendBonus);
  receipt(sql,player,now,friendBonus);
 }
 const pending=sql.prepare(`SELECT identity_hash FROM game_invite_signups
  WHERE inviter_id=? AND launch_reward=1 AND paid_at IS NULL ORDER BY joined_at LIMIT 10`).all(player);
 for(const row of pending){
  rewardDemonKeys(wallet,bonus);
  notify(sql,player,row.identity_hash,now);
 }
}

// Discord has verified the account. Only one sign-in may claim this identity.
export function recordSignup(sql,identity,id,code,now,countdown=false,browser=null){
 const first=sql.prepare('INSERT OR IGNORE INTO game_invite_signups(identity_hash) VALUES(?)').run(identity);
 if(!first.changes||!code)return false;
 const existing=sql.prepare(`SELECT 1 FROM game_discord_profiles WHERE discord_id=?
  UNION ALL SELECT 1 FROM game_profiles WHERE owner=?
  UNION ALL SELECT 1 FROM game_discord_sessions WHERE discord_id=?
  UNION ALL SELECT 1 FROM game_discord_key_bonus WHERE discord_id=? AND redeemed_at IS NOT NULL`)
  .get(id,'discord:'+id,id,id);
 if(existing)return false;
 const inviter=sql.prepare(`SELECT p.* FROM game_invite_codes c JOIN game_profiles p USING(player_id)
  WHERE c.code=? AND p.owner LIKE 'discord:%' AND p.owner<>?
  AND NOT EXISTS(SELECT 1 FROM game_browser_accounts b WHERE b.browser_hash=? AND 'discord:'||b.discord_id=p.owner)
  AND (SELECT COUNT(*) FROM game_invite_signups s WHERE s.inviter_id=p.player_id AND (s.launch_reward=1 OR ?=0))<?`)
  .get(code,'discord:'+id,browser,Number(countdown),maximum);
 if(!inviter||activeBan(inviter,now))return false;
 if(!countdown){
  const wallet=JSON.parse(inviter.wallet);
  initDemonKeys(wallet);
  if(wallet.demonKeys>keyLimit-bonus)return false;
  rewardDemonKeys(wallet,bonus);
  sql.prepare('UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=? WHERE player_id=?')
   .run(serializeWallet(wallet),now,inviter.player_id);
  notify(sql,inviter.player_id,identity,now);
 }
 const friend=playerFor(sql,id,now,!countdown);
 sql.prepare('UPDATE game_invite_signups SET inviter_id=?,friend_id=?,joined_at=?,launch_reward=? WHERE identity_hash=?')
  .run(inviter.player_id,friend,now,Number(countdown),identity);
 return true;
}
