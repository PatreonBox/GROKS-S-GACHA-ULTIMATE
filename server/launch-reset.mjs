import {reject} from './game-http.mjs';
import {newWallet} from '../web/game-rules.js';
import {serializeWallet} from './wallet-storage.mjs';

// Explicit list. Accounts, access, moderation, bug reports, social history and
// the launch receipt are independent of gameplay and survive a season launch.
const gameplay=[
 'krillion_seats','krillion_rooms','krillion_daily','krillion_answers','krillion_seen_prompts',
 'word_games','word_daily','fun_scores','game_arcade_scores','game_friendly_invites',
 'arena_season_results','arena_seasons','game_pvp_players','game_pvp_matches',
 'game_trade_items','game_trades','game_merge_results','game_merge_history',
 'game_gacha_announcements','game_gacha_history','game_cards','game_card_editions',
 'game_requests','arena_scores','game_scores','game_notifications','game_invite_signups','game_invite_codes'
];

export function launchReset(sql,command){
 const available=!sql.prepare('SELECT 1 FROM launch_marker WHERE id=1').get();
 const {locked_at:lock}=sql.prepare('SELECT locked_at FROM game_maintenance WHERE id=1').get();
 const {count}=sql.prepare('SELECT COUNT(*) AS count FROM game_profiles').get();
 if(!command)return {available,lock,count};
 if(!available)reject('The launch reset has already been used.',409);
 if(lock===null||command.lock!==lock||command.count!==count)reject('Lock the game and review the current player count first.',409);
 if(command.confirm!=='RESET ALL PLAYTEST SAVES')reject('The confirmation text did not match.');
 const now=Date.now();
 sql.prepare('INSERT INTO launch_marker (id,completed) VALUES(1,?)').run(now);
 for(const table of gameplay)sql.exec('DELETE FROM '+table);
 sql.exec('UPDATE game_discord_key_bonus SET redeemed_at=NULL');
 sql.prepare(`UPDATE game_profiles SET revision=revision+1, wallet=json_set(?,'$.cardsRevision',revision+1),
   last_request=NULL, updated_at=?, collection_power=NULL, power_version=0,
   ranking_xp=0, collection_rep=NULL`).run(serializeWallet(newWallet()),now);
 sql.exec('UPDATE game_maintenance SET generation=generation+1 WHERE id=1');
 return {available:false,count};
}
