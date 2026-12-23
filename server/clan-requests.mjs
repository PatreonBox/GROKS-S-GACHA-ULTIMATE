import {reject} from './game-http.mjs';
import {playerProgress} from '../web/player-progression.js';

const reviewers=['moderator','coowner','owner'];
export const needsApproval=config=>config.visibility==='public'&&config.joinMode==='request';
function eligibleRoles(config){
 const first=reviewers.indexOf(config.reviewRole);
 return needsApproval(config)&&first>=0?reviewers.slice(first):[];
}
export const canReview=(config,role)=>eligibleRoles(config).includes(role);

export function joinSettings(body,prior={}){
 if(body.visibility!=='public'){
  if(body.joinMode==='request')reject('Only public clans can use join requests.');
  return {};
 }
 // Old clients omit these fields. Saving a motto must never reopen a gated clan.
 const joinMode=body.joinMode??prior.joinMode??'open';
 if(joinMode==='open')return {joinMode};
 if(joinMode!=='request')reject('Choose how players join.');
 const reviewRole=body.reviewRole??prior.reviewRole??'coowner';
 if(!reviewers.includes(reviewRole))reject('Only moderators, co-owners or owners can review requests.');
 return {joinMode,reviewRole};
}

const applicants=`FROM game_clan_join_requests r JOIN game_profiles p ON p.player_id=r.player
 LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
 LEFT JOIN game_scores s ON s.player_id=r.player`;
const displayName="coalesce(nullif(d.display_name,''),d.username,s.alias,'Player')";

export function pendingRequests(sql,clan){
 return sql.prepare(`SELECT r.id AS requestId,r.player AS id,${displayName} AS name,
  p.ranking_xp AS xp,coalesce(p.collection_power,0) AS power,coalesce(v.elo,0) AS elo,
  coalesce(json_extract(p.wallet,'$.kingdom.towerLevel'),1) AS tower
  ${applicants} LEFT JOIN game_pvp_players v ON v.player_id=r.player
  WHERE r.clan=? ORDER BY r.requested_at,r.rowid`).all(clan)
  .map(({xp,...item})=>({...item,level:playerProgress(xp).level}));
}

// Called on application, rank changes, transfer and policy edits in the same
// transaction. Existing reviewers keep their original read/unread state.
export function routeRequests(sql,clan,config,now,requestId=null){
 if(!needsApproval(config)){
  sql.prepare(`INSERT INTO game_notifications(player_id,kind,created_at,clan_event,clan_name,clan_ref)
   SELECT r.player,'discord-key-bonus',?,'clan-request-closed',c.name,c.id
   FROM game_clan_join_requests r JOIN game_clans c ON c.id=r.clan WHERE r.clan=?`).run(now,clan);
  sql.prepare('DELETE FROM game_clan_join_requests WHERE clan=?').run(clan);
  return;
 }
 const roles=JSON.stringify(eligibleRoles(config));
 if(!requestId)sql.prepare(`DELETE FROM game_notifications WHERE clan_request IS NOT NULL AND clan_ref=?
  AND player_id NOT IN (SELECT player FROM game_clan_members WHERE clan=? AND role IN (SELECT value FROM json_each(?)))`)
  .run(clan,clan,roles);
 sql.prepare(`INSERT INTO game_notifications(player_id,kind,created_at,clan_event,clan_name,clan_ref,clan_detail,clan_request)
  SELECT m.player,'discord-key-bonus',?,'clan-request',c.name,c.id,${displayName},r.id
  ${applicants} JOIN game_clans c ON c.id=r.clan JOIN game_clan_members m ON m.clan=r.clan
  WHERE r.clan=? AND m.role IN (SELECT value FROM json_each(?)) AND (? IS NULL OR r.id=?)
  ON CONFLICT(clan_request,player_id) WHERE clan_request IS NOT NULL DO NOTHING`)
  .run(now,clan,roles,requestId,requestId);
}

export function requestEntry(sql,clan,config,player,now){
 const id=crypto.randomUUID();
 const result=sql.prepare(`INSERT INTO game_clan_join_requests(id,clan,player,requested_at)
  VALUES(?,?,?,?) ON CONFLICT(clan,player) DO NOTHING`).run(id,clan,player,now);
 if(result.changes)routeRequests(sql,clan,config,now,id);
}
