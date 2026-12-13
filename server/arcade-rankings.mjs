import {drillTypes} from '../web/card-skills.js';
import {findPlayableRemix} from '../web/remixes.js';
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
 const remix=mode==='endless'?findPlayableRemix(course):null;
 const trainingCourse=Object.hasOwn(drillTypes,course)||Object.values(drillTypes).some(drill=>drill.course===course);
 if(mode==='training'?!trainingCourse:!remix||String(remix.id)!==course)
  reject('Choose a training game or an Endless course.');
 if(options.hidden&&!options.testRankingOwners)return {rows:[],hidden:true};
 const scope=rankScope(options);
 const {results}=await db.prepare(`WITH ranked AS (SELECT s.score,s.player_id,s.recorded_at,
  COALESCE(NULLIF(d.display_name,''),NULLIF(d.username,''),l.alias,'Player ' || substr(p.player_id,-4)) AS name,
  d.discord_id,d.avatar_hash,d.default_avatar_index,
  RANK() OVER (ORDER BY s.score DESC) AS rank
  FROM game_arcade_scores s JOIN game_profiles p ON p.player_id=s.player_id
  LEFT JOIN game_discord_profiles d ON p.owner='discord:' || d.discord_id
  LEFT JOIN game_scores l ON l.player_id=p.player_id
  WHERE s.mode=? AND s.course=? AND ${scope.where}
   AND (COALESCE(json_extract(p.wallet,'$.profileHidden'),0)=0 OR p.player_id=?)
  ), leaders AS (SELECT * FROM ranked ORDER BY score DESC,recorded_at,player_id LIMIT 25)
  SELECT * FROM leaders UNION SELECT * FROM ranked WHERE player_id=? ORDER BY score DESC,recorded_at,player_id`)
  .bind(mode,course,...scope.args,viewer.player_id,viewer.player_id).all();
 return {myRank:results.find(row=>row.player_id===viewer.player_id)?.rank||null,rows:results.slice(0,25).map(row=>({id:row.player_id,rank:row.rank,name:row.name,avatar:discordAvatar(row),score:row.score,mine:row.player_id===viewer.player_id}))};
}
