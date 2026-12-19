import {rankScope,discordAvatar} from './player-rankings.mjs';
const utcDay=now=>Math.floor(now/86400000);
export function recordScore(sql,id,height,guesses,now){
 if(!height&&!guesses)return;
 sql.prepare(`INSERT INTO fun_scores(day,player_id,height,guesses) VALUES(?,?,?,?)
 ON CONFLICT(day,player_id) DO UPDATE SET height=max(height,excluded.height),guesses=guesses+excluded.guesses`)
 .run(utcDay(now),id,height,guesses);
}

export function standings(sql,id,kind,weekly,now=Date.now(),options={adminOwner:'',discordOnly:0}){
 const scope=rankScope(options);
 const day=utcDay(now),first=weekly?day-7:day,last=weekly?day-1:day;
 const list=sql.prepare(`SELECT s.player_id, ${kind==='guess'?'sum(s.guesses)':'max(s.height)'} score,
  coalesce(nullif(d.display_name,''),d.username,'Player') name,d.discord_id,d.avatar_hash,d.default_avatar_index FROM fun_scores s
  JOIN game_profiles p USING(player_id) LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
  WHERE s.day BETWEEN ? AND ? AND ${scope.where}
  GROUP BY s.player_id HAVING score>0 ORDER BY score DESC,s.player_id`).all(first,last,...scope.args);
 let rank=0;
 const rows=list.slice(0,30).map((r,i)=>{
  if(i===0||list[i-1].score>r.score)rank=i+1;
  return {rank,id:r.player_id,name:r.name,avatar:discordAvatar(r),score:r.score,self:r.player_id===id};
 });
 const best=list.find(p=>p.player_id===id)?.score||0;
 return {rows,total:list.length,best,weekly,rank:best?1+list.filter(r=>r.score>best).length:null};
}

export function comparison(sql,id,score,now){
 const others=sql.prepare('SELECT height FROM fun_scores JOIN game_profiles USING(player_id) WHERE day=? AND height>0 AND player_id<>? AND leaderboard_excluded=0').all(utcDay(now),id);
 if(!others.length)return null;
 const width=Math.max(10,Math.ceil(others.reduce((n,p)=>Math.max(n,p.height),score)/100)*10);
 const buckets=Array(10).fill(0),bucket=ft=>Math.max(0,Math.ceil(ft/width)-1);
 for(const p of others)buckets[bucket(p.height)]++;
 const beaten=others.filter(p=>p.height<score).length;
 return {total:others.length,percent:Math.floor(beaten*100/others.length),buckets,index:bucket(score),width};
}

export function permitted(sql,r,id){
 if(r.bans?.some(b=>b.id===id))return false;
 if(!r.friendsOnly||r.host===id)return true;
 const [a,b]=[r.host,id].sort();
 return !!sql.prepare('SELECT 1 FROM game_friendships WHERE player_a=? AND player_b=? AND accepted=1').get(a,b);
}
export const mayWatch=r=>!r.solo&&(r.allowWatch??!r.wager);
export function directory(sql,id,kind,watch,now=Date.now()){
 // Never return live game state or the codes of unlisted rooms.
 const rows=sql.prepare(`SELECT code,phase,json_extract(game,'$.players[0].name') AS name,
   json_array_length(game,'$.players') AS count,json_extract(game,'$.maxPlayers') AS maxPlayers,json_extract(game,'$.wager') AS wager,
   json_extract(game,'$.friendsOnly') AS friendsOnly,json_extract(game,'$.kind') AS kind
   FROM krillion_rooms WHERE phase!='finished' AND deadline>? AND json_extract(game,'$.listed')=1
   AND json_extract(game,'$.kind')=? AND json_extract(game,'$.solo')=0
   AND (json_extract(game,'$.kind')!='guess' OR json_extract(game,'$.hostRole') IS NOT NULL)
   AND ${watch?"json_extract(game,'$.allowWatch')=1":"phase='lobby' AND json_array_length(game,'$.players')<coalesce(json_extract(game,'$.maxPlayers'),"+(kind==='guess'?2:4)+")"}
   AND NOT EXISTS(SELECT 1 FROM json_each(game,'$.bans') WHERE json_extract(value,'$.id')=?)
   AND (coalesce(json_extract(game,'$.friendsOnly'),0)=0 OR EXISTS(
    SELECT 1 FROM game_friendships WHERE accepted=1 AND player_a=min(?,json_extract(game,'$.host'))
    AND player_b=max(?,json_extract(game,'$.host'))))
   AND NOT EXISTS(SELECT 1 FROM json_each(game,'$.players') WHERE json_extract(value,'$.id')=?)
   ORDER BY (phase='lobby') ${watch?'ASC':'DESC'},deadline DESC LIMIT 24`).all(now,kind,id,id,id,id);
 return {rooms:rows};
}
