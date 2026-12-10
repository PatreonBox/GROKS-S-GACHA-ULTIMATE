import {drillTypes} from '../web/card-skills.js';
import {findRemix} from '../web/remixes.js';
import {discordAvatar,rankScope} from './player-rankings.mjs';
import {reject} from './game-http.mjs';

export function writeArcadeScore(db,playerId,{mode,course,score},now,guard,params){
 return db.prepare(`INSERT INTO game_arcade_scores(player_id,mode,course,score,recorded_at)
  SELECT ?,?,?,?,? WHERE ${guard}
  ON CONFLICT(player_id,mode,course) DO UPDATE SET score=excluded.score,recorded_at=excluded.recorded_at
   WHERE excluded.score>game_arcade_scores.score`).bind(playerId,mode,course,score,now,...params);
}

export async function arcadeRankings(db,viewer,params,options){
 const mode=params.get('mode'),course=params.get('course');
 const remix=mode==='endless'?findRemix(Number(course)):null;
 const trainingCourse=Object.hasOwn(drillTypes,course)||Object.values(drillTypes).some(drill=>drill.course===course);
 if(mode==='training'?!trainingCourse:!remix||remix.retired||String(remix.id)!==course)
  reject('Choose a training game or an Endless course.');
 if(options.hidden&&!options.testRankingOwners)return {rows:[],hidden:true};
 const scope=rankScope(options);
 const {results}=await db.prepare(`SELECT s.score,s.player_id,
  COALESCE(NULLIF(d.display_name,''),NULLIF(d.username,''),l.alias,'Player ' || substr(p.player_id,-4)) AS name,
  d.discord_id,d.avatar_hash,d.default_avatar_index,
  RANK() OVER (ORDER BY s.score DESC) AS rank
  FROM game_arcade_scores s JOIN game_profiles p ON p.player_id=s.player_id
  LEFT JOIN game_discord_profiles d ON p.owner='discord:' || d.discord_id
  LEFT JOIN game_scores l ON l.player_id=p.player_id
  WHERE s.mode=? AND s.course=? AND ${scope.where}
   AND (COALESCE(json_extract(p.wallet,'$.profileHidden'),0)=0 OR p.player_id=?)
  ORDER BY s.score DESC,s.recorded_at,s.player_id LIMIT 25`)
  .bind(mode,course,...scope.args,viewer.player_id).all();
 return {rows:results.map(row=>({rank:row.rank,name:row.name,avatar:discordAvatar(row),score:row.score,mine:row.player_id===viewer.player_id}))};
}
