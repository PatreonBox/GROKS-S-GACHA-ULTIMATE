import {featureLevel} from '../web/level-access.js';
import {playerProgress} from '../web/player-progression.js';
import {activeBan} from './ban-status.mjs';

export const chessLevel=featureLevel('puzzle');
export const canPlayChess=row=>!!row&&!activeBan(row)&&playerProgress(row.xp).level>=chessLevel;

// The shelf can load before a level-up. Check current server XP for play
// and the signed-in player's own terminal position for analysis.
export function chessAssetAllowed(env,key){
 if(!env?.discordEnabled||!env.discordUser)return false;
 const analysis=key.startsWith('/ghess/analysis/');
 if(!analysis&&key!=='/ghess/board.js')return true;
 return env.DB?.immediate(sql=>{
  const row=sql.prepare(`SELECT json_extract(wallet,'$.playerXp') AS xp,banned_at,banned_until,
   json_extract(state,'$.game.end.at') AS finished
   FROM game_profiles LEFT JOIN game_board_matches USING(player_id) WHERE owner=?`).get('discord:'+env.discordUser);
  return canPlayChess(row)&&(!analysis||!!row.finished);
 });
}
