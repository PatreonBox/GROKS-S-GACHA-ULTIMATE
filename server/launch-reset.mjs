import {grantLaunchInvites} from './referrals.mjs';
import {reject} from './game-http.mjs';
import {newWallet} from '../web/game-rules.js';
import {serializeWallet} from './wallet-storage.mjs';

// Explicit list. Accounts, access, moderation, bug reports, social history and
// the launch receipt are independent of gameplay and survive a season launch.
const gameplay=[
 'game_market_holdings','game_market',
 'krillion_seats','krillion_rooms','krillion_daily','krillion_answers','krillion_seen_prompts',
 'word_games','word_daily','fun_scores','game_arcade_scores','game_friendly_invites',
 'arena_season_results','arena_seasons','game_pvp_players','game_pvp_matches',
 'game_trade_items','game_trades','game_merge_results','game_merge_history',
 'game_gacha_announcements','game_gacha_history','game_cards','game_card_editions',
 'game_requests','arena_scores','game_scores','game_notifications'
];

export function launchReset(sql,command){
 const scheduled=sql.prepare('SELECT release_at FROM launch_schedule WHERE completed_at IS NULL').get();
 const available=!scheduled&&!sql.prepare('SELECT 1 FROM launch_marker WHERE id=1').get();
 const {locked_at:lock}=sql.prepare('SELECT locked_at FROM game_maintenance WHERE id=1').get();
 const {count}=sql.prepare('SELECT COUNT(*) AS count FROM game_profiles').get();
 if(!command)return {available,lock,count,...(scheduled?{scheduled:scheduled.release_at}:{})};
 if(scheduled)reject('The automatic opening reset is already scheduled.',409);
 if(!available)reject('The launch reset has already been used.',409);
 if(lock===null||command.lock!==lock||command.count!==count)reject('Lock the game and review the current player count first.',409);
 if(command.confirm!=='RESET ALL PLAYTEST SAVES')reject('The confirmation text did not match.');
 const now=Date.now();
 sql.prepare('INSERT INTO launch_marker (id,completed) VALUES(1,?)').run(now);
 clearPlaytestProgress(sql,now);
 return {available:false,count};
}

function clearPlaytestProgress(sql,now,openingNow=false){
 if(openingNow){
  // Keep shared links valid through the cutover. Only verified countdown
  // reservations belong to the live game. Historical playtest referrals do not.
  sql.exec(`UPDATE game_invite_signups SET inviter_id=NULL,friend_id=NULL,joined_at=NULL,paid_at=NULL,notification_id=NULL
   WHERE launch_reward=0 AND inviter_id IS NOT NULL`);
 }else{
  sql.exec('DELETE FROM game_invite_signups; DELETE FROM game_invite_codes');
 }
 for(const table of gameplay)sql.exec('DELETE FROM '+table);
 sql.exec('UPDATE game_discord_key_bonus SET redeemed_at=NULL');
 // Rebuild from starter values. Carry forward only privacy and display choices.
 const keep=['profileHidden','shareKingdom','shareBestCard','shareBadges','shareArcade','shareArmy',
  'shareInvest','shareEconomy','social','rareRevealMinimum','shareGachaPulls'];
 const update=sql.prepare(`UPDATE game_profiles SET revision=revision+1, wallet=?,
   last_request=NULL, updated_at=?, collection_power=NULL, base_power=NULL, power_version=0,
   ranking_xp=0, collection_rep=NULL WHERE player_id=?`);
 const select=sql.prepare('SELECT player_id,revision,wallet FROM game_profiles WHERE player_id>? ORDER BY player_id LIMIT 100');
 let cursor='';
 for(;;){
  const page=select.all(cursor);
  if(!page.length)break;
  for(const {player_id,revision,wallet} of page){
   const before=JSON.parse(wallet),fresh=newWallet();
   for(const key of keep)if(Object.hasOwn(before,key))fresh[key]=before[key];
   if(openingNow)grantLaunchInvites(sql,player_id,fresh,now);
   fresh.cardsRevision=revision+1;
   update.run(serializeWallet(fresh),now,player_id);
   cursor=player_id;
  }
 }
 sql.exec('UPDATE game_maintenance SET generation=generation+1 WHERE id=1');
}

// This release only. A later event, a freshly installed server, or a browser
// rehearsal must never be capable of clearing a live kingdom.
export const opening=Date.parse('2026-12-14T22:00:00+07:00');
export function scheduleLaunch(DB,releaseAt,clock=Date.now){
 if(releaseAt!==opening)return null;
 const state=DB.immediate(sql=>{
  if(sql.prepare('SELECT 1 FROM launch_marker WHERE id=1').get())return 'complete';
  const now=clock();
  if(now<opening)sql.prepare('INSERT OR IGNORE INTO launch_schedule(release_at,armed_at) VALUES(?,?)').run(opening,now);
  const row=sql.prepare('SELECT completed_at FROM launch_schedule WHERE release_at=?').get(opening);
  return !row?'unarmed':row.completed_at===null?'scheduled':'complete';
 });
 let status=state;
 function check(){
  if(status!=='scheduled'||clock()<opening)return false;
  // The marker and all gameplay changes commit or roll back together. If
  // the instance restarted across launch, an existing schedule still runs.
  const changed=DB.immediate(sql=>{
   const now=clock();
   if(now<opening)return null;
   const claimed=sql.prepare('UPDATE launch_schedule SET completed_at=? WHERE release_at=? AND completed_at IS NULL').run(now,opening);
   if(!claimed.changes||!sql.prepare('INSERT OR IGNORE INTO launch_marker(id,completed) VALUES(1,?)').run(now).changes)return false;
   clearPlaytestProgress(sql,now,true);
   return true;
  });
  if(changed!==null)status='complete';
  return changed===true;
 }
 // Requests whose body or remote lookups finish late cannot replay a playtest
 // action into a fresh save. Reads and writes share the same deadline.
 function playtestDB(){
  const guard=()=>{if(status!=='scheduled'||clock()>=opening)reject('The kingdom has opened. Please reload.',409)};
  return {
   immediate(fn){guard();return DB.immediate(fn)},
   batch(queries){guard();return DB.batch(queries)},
   prepare(query){return {bind(...args){
    const stmt=DB.prepare(query).bind(...args);
    return {run(){guard();return stmt.run()},all(){guard();return stmt.all()}};
   }}}
  };
 }
 const guarded=playtestDB();
 return {get status(){return status},check,get database(){return status==='scheduled'?guarded:DB}};
}
