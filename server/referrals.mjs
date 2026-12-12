import {activeBan} from './ban-status.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {rewardDemonKeys,keyLimit,initDemonKeys} from '../web/demon-keys.js';
import {one} from './game-http.mjs';

const maximum=10,bonus=10;
export async function inviteDetails(db,record){
 const player=record.player_id;
 const lookup='SELECT code,(SELECT COUNT(*) FROM game_invite_signups WHERE inviter_id=?) AS invited FROM game_invite_codes WHERE player_id=?';
 let data=await one(db,lookup,player,player);
 if(!data){
  await db.prepare('INSERT OR IGNORE INTO game_invite_codes(player_id,code) VALUES(?,?)')
   .bind(player,crypto.randomUUID().replaceAll('-','').slice(0,20)).run();
  data=await one(db,lookup,player,player);
 }
 return {...data,maximum,bonus};
}

// Called synchronously inside the successful Discord sign-in transaction.
export function recordSignup(sqlite,identity,id,code,now){
 const first=sqlite.prepare('INSERT OR IGNORE INTO game_invite_signups(identity_hash) VALUES(?)').run(identity);
 if(!first.changes||!code)return;
 const existing=sqlite.prepare(`SELECT 1 FROM game_discord_profiles WHERE discord_id=?
  UNION ALL SELECT 1 FROM game_profiles WHERE owner=?
  UNION ALL SELECT 1 FROM game_discord_sessions WHERE discord_id=?
  UNION ALL SELECT 1 FROM game_discord_key_bonus WHERE discord_id=? AND redeemed_at IS NOT NULL`)
  .get(id,'discord:'+id,id,id);
 if(existing)return;
 const inviter=sqlite.prepare(`SELECT p.* FROM game_invite_codes c JOIN game_profiles p USING(player_id)
  WHERE c.code=? AND p.owner LIKE 'discord:%' AND p.owner<>?
  AND (SELECT COUNT(*) FROM game_invite_signups WHERE inviter_id=p.player_id)<?`).get(code,'discord:'+id,maximum);
 if(!inviter||activeBan(inviter,now))return;
 const wallet=JSON.parse(inviter.wallet);
 initDemonKeys(wallet);
 if(wallet.demonKeys>keyLimit-bonus)return;
 rewardDemonKeys(wallet,bonus);
 sqlite.prepare('UPDATE game_profiles SET wallet=?,revision=revision+1,updated_at=? WHERE player_id=?')
  .run(serializeWallet(wallet),now,inviter.player_id);
 sqlite.prepare('UPDATE game_invite_signups SET inviter_id=? WHERE identity_hash=?').run(inviter.player_id,identity);
 sqlite.prepare(`INSERT INTO game_notifications(player_id,kind,created_at,referral_bonus)
  VALUES(?,'discord-key-bonus',?,?)`).run(inviter.player_id,now,bonus);
}
