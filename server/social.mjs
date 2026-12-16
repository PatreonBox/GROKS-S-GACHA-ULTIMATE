import {activeBan,unbannedSql} from './ban-status.mjs';
import {isUuid,one,reject} from './game-http.mjs';
import {directoryPlayer,findPlayer} from './player-directory.mjs';

const pair=(a,b)=>a<b?[a,b]:[b,a];
const all=async(db,sql,...values)=>(await db.prepare(sql).bind(...values).all()).results;
const pageSize=30;
const scopes=['anyone','friends','private'];
const settingKeys=['requests','flexes','badges','inventory','messages','clanInvites','roomChat','clanProfile'];
const accepted='SELECT 1 FROM game_friendships WHERE player_a=? AND player_b=? AND accepted=1';
export async function areFriends(db,a,b){
 return Boolean(a&&b&&a!==b&&await one(db,accepted,...pair(a,b)));
}

function preferences(w){
 const s=w.social||{};
 return {requests:s.requests!==false,clanInvites:s.clanInvites??'anyone',clanProfile:s.clanProfile??'anyone',roomChat:s.roomChat??'anyone',messages:s.messages??'friends',flexes:s.flexes??(w.shareBestCard===false?'private':'anyone'),
  badges:s.badges??(w.shareBadges===false?'private':'anyone'),inventory:s.inventory??'anyone'};
}
function visibility(wallet,self,friend){
 const settings=preferences(wallet);
 const allowed=s=>Boolean(self||!wallet.profileHidden&&(s==='anyone'||s==='friends'&&friend));
 return {flexes:allowed(settings.flexes),badges:allowed(settings.badges),inventory:allowed(settings.inventory)};
}
export async function socialPrivacy(db,viewer,target,wallet){
 if(!wallet){
  const record=await one(db,`SELECT wallet FROM game_profiles WHERE player_id=? AND ${unbannedSql()}`,target);
  if(!record)return {flexes:false,badges:false,inventory:false};
  wallet=JSON.parse(record.wallet);
 }
 const self=viewer===target;
 const settings=preferences(wallet);
 const friend=!self&&['flexes','badges','inventory'].some(key=>settings[key]==='friends')&&await areFriends(db,viewer,target);
 return visibility(wallet,self,friend);
}

// Project public directory and preference fields without loading whole wallets for a friend list.
const publicWallet=`json_object('playerXp',json_extract(p.wallet,'$.playerXp'),
 'profileHidden',json_extract(p.wallet,'$.profileHidden'),'social',json_extract(p.wallet,'$.social'),
 'shareBestCard',CASE WHEN json_extract(p.wallet,'$.shareBestCard')=0 THEN json('false') ELSE json('true') END,
 'shareBadges',CASE WHEN json_extract(p.wallet,'$.shareBadges')=0 THEN json('false') ELSE json('true') END)`;
const publicFields=`p.player_id,substr(p.owner,9) AS discord_id,d.username,d.display_name,d.avatar_hash,
 d.default_avatar_index,s.alias,${publicWallet} AS wallet,
 EXISTS(SELECT 1 FROM game_clan_members WHERE player=p.player_id) joined_clan`;
const directory=` FROM game_profiles p
 LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
 LEFT JOIN game_scores s ON p.player_id=s.player_id`;
function accountScope(env){
 const clauses=[unbannedSql('p'),"p.owner NOT LIKE 'guest:%'"];
 const values=[];
 if(env.discordEnabled)clauses.push("p.owner LIKE 'discord:%'");
 if(env.testRankingOwners){
  clauses.push('p.owner IN (SELECT value FROM json_each(?))');
  values.push(JSON.stringify(env.testRankingOwners));
 }
 return {sql:clauses.join(' AND '),values};
}
function relation(row,id){return row.accepted?'friend':!row.requested_by?'none':row.requested_by===id?'outgoing':'incoming';}
function playerEntry(row,id){
 const rel=relation(row,id),wallet=JSON.parse(row.wallet),settings=preferences(wallet);
 return {...directoryPlayer(row),relation:rel,unread:row.unread||0,
  requests:settings.requests,messages:settings.messages,
  acceptsClan:!row.joined_clan&&(settings.clanInvites==='anyone'||settings.clanInvites==='friends'&&rel==='friend'),
  visibility:visibility(wallet,row.player_id===id,rel==='friend')};
}
// Read membership, friendship and the player's sharing preference on the same snapshot.
export function visibleClan(db,viewer,target){
 return one(db,`SELECT c.name,json_extract(a.design,'$.icon') icon FROM game_profiles p JOIN game_clan_members m ON m.player=p.player_id
  JOIN game_clans c ON c.id=m.clan LEFT JOIN game_clan_designs a ON a.clan=c.id WHERE p.player_id=? AND (p.player_id=? OR (
   coalesce(json_extract(p.wallet,'$.profileHidden'),0)=0 AND json_extract(c.settings,'$.visibility')<>'private' AND (
   coalesce(json_extract(p.wallet,'$.social.clanProfile'),'anyone')='anyone' OR
   (json_extract(p.wallet,'$.social.clanProfile')='friends' AND EXISTS(
     SELECT 1 FROM game_friendships WHERE player_a=min(?,?) AND player_b=max(?,?) AND accepted=1)))))`,
  target,viewer??null,viewer??null,target,viewer??null,target);
}
const invitingClan=(db,id)=>one(db,`SELECT clan FROM game_clan_members WHERE player=? AND role<>'member'`,id);
export async function profileContact(db,viewer,record){
 if(!viewer||record.player_id===viewer.player_id||record.owner.startsWith('guest:'))return null;
 const row=await one(db,`SELECT accepted,requested_by,EXISTS(SELECT 1 FROM game_clan_members WHERE player=?) joined_clan
  FROM (SELECT 1) LEFT JOIN game_friendships ON player_a=? AND player_b=?`,record.player_id,...pair(viewer.player_id,record.player_id));
 return {person:playerEntry({...record,...row},viewer.player_id),clan:(await invitingClan(db,viewer.player_id))?.clan,messages:preferences(JSON.parse(viewer.wallet)).messages};
}
const joinRelationship=`LEFT JOIN game_friendships f ON f.player_a=min(p.player_id,?) AND f.player_b=max(p.player_id,?)`;
const friendDirectory=`FROM game_friendships f JOIN game_profiles p ON p.player_id=CASE f.player_a WHEN ? THEN f.player_b ELSE f.player_a END
 LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id LEFT JOIN game_scores s ON p.player_id=s.player_id
 WHERE (f.player_a=? OR f.player_b=?)`;
const nameOrder='COALESCE(d.display_name,d.username,s.alias,p.player_id) COLLATE NOCASE,p.player_id';
export async function tradingFriends(db,id,env){
 const scope=accountScope(env);
 const rows=await all(db,`SELECT ${publicFields},COALESCE(json_type(p.wallet,'$.trade.enabled'),'true')<>'false' AS trade_enabled
  ${friendDirectory} AND f.accepted=1 AND ${scope.sql} ORDER BY ${nameOrder}`,id,id,id,...scope.values);
 return rows.map(row=>({...directoryPlayer(row),tradeEnabled:Boolean(row.trade_enabled),
  canBrowse:visibility(JSON.parse(row.wallet),false,true).inventory}));
}
async function overview(db,id,env){
 const scope=accountScope(env);
 const rows=await all(db,`SELECT ${publicFields},f.accepted,f.requested_by,
  (SELECT COUNT(*) FROM game_direct_messages m WHERE m.player_a=f.player_a AND m.player_b=f.player_b
   AND m.sender=p.player_id AND m.read_at IS NULL AND f.accepted=1) AS unread
  ${friendDirectory} AND ${scope.sql}
  ORDER BY unread DESC,${nameOrder}`,id,id,id,...scope.values);
 const own=await one(db,`SELECT ${publicWallet} AS wallet FROM game_profiles p WHERE player_id=?`,id);
 const result={clan:(await invitingClan(db,id))?.clan,friends:[],chats:[],incoming:[],outgoing:[],settings:preferences(JSON.parse(own.wallet)),unread:0};
 for(const row of rows){
  const entry=playerEntry(row,id);
  if(entry.messages==='private'||result.settings.messages==='private')entry.unread=0;
  result[entry.relation==='friend'?'friends':entry.relation].push(entry);
  result.unread+=entry.unread;
 }
 if(result.settings.messages==='anyone'){
  // Pending requests can also be open conversations. Count each unread message once.
  const chats=await all(db,`SELECT ${publicFields},f.accepted,f.requested_by,m.unread ${directory} ${joinRelationship}
   JOIN (SELECT CASE WHEN player_a=? THEN player_b ELSE player_a END AS contact,
      MAX(id) AS latest,SUM(sender<>? AND read_at IS NULL) AS unread
     FROM game_direct_messages WHERE player_a=? OR player_b=? GROUP BY contact) m ON m.contact=p.player_id
   WHERE COALESCE(f.accepted,0)=0 AND json_extract(p.wallet,'$.social.messages')='anyone'
    AND ${scope.sql} ORDER BY m.latest DESC`,id,id,id,id,id,id,...scope.values);
  for(const row of chats){
   const entry=playerEntry(row,id);
   result.chats.push(entry);result.unread+=entry.unread;
  }
 }
 return result;
}
function searchTerm(value){
 const term=(value||'').trim().replace(/^@/,'');
 if(term.length>100)reject('Search with 100 characters or fewer.');
 return term;
}
async function discovery(db,id,url,env,suggest){
 const scope=accountScope(env);
 const term=searchTerm(url.searchParams.get('q'));
 let filter,params;
 if(suggest){
  const discordStatus=env.discordFriendStatus||'unavailable';
  if(discordStatus!=='ready')return {players:[],discordStatus};
  const ids=typeof env.discordFriendIds==='function'?await env.discordFriendIds():env.discordFriendIds;
  if(!Array.isArray(ids)||!ids.length)return {players:[],discordStatus};
  filter=`f.player_a IS NULL AND COALESCE(json_extract(p.wallet,'$.social.requests'),1)<>0
   AND p.owner IN (SELECT 'discord:'||value FROM json_each(?))`;
  params=[JSON.stringify([...new Set(ids.filter(v=>typeof v==='string'&&/^\d{17,20}$/.test(v)))])];
 }else{
  if(!term)return {players:[]};
  filter=`(instr(lower(d.username),lower(?))>0 OR instr(lower(d.display_name),lower(?))>0
   OR instr(lower(s.alias),lower(?))>0 OR p.owner='discord:'||? OR p.player_id=?)`;
  params=[term,term,term,term,term];
 }
 const rows=await all(db,`SELECT ${publicFields},f.accepted,f.requested_by${directory}
  ${joinRelationship} WHERE p.player_id<>? AND ${scope.sql} AND ${filter}
  ORDER BY COALESCE(d.display_name,d.username,s.alias,p.player_id) COLLATE NOCASE,p.player_id LIMIT 30`,
 id,id,id,...scope.values,...params);
 return {players:rows.map(row=>playerEntry(row,id)),...(suggest?{discordStatus:'ready'}:{})};
}
async function targetPlayer(db,player,env){
 if(!isUuid(player))reject('Choose a player.',400);
 const row=await findPlayer(db,player);
 if(!row||activeBan(row)||row.owner.startsWith('guest:')||env.discordEnabled&&!row.owner.startsWith('discord:')||
  env.testRankingOwners&&!env.testRankingOwners.includes(row.owner))reject('This player is unavailable.',404);
 return row;
}
async function updateSettings(db,id,settings){
 if(!settings||Array.isArray(settings)||typeof settings!=='object')reject('Choose valid social settings.');
 const entries=Object.entries(settings);
 if(!entries.length||entries.some(([key,value])=>!settingKeys.includes(key)||(key==='requests'?typeof value!=='boolean':!scopes.includes(value))))
  reject('Choose valid social settings.');
 const patch={social:settings};
 if('flexes' in settings)patch.shareBestCard=settings.flexes!=='private';
 if('badges' in settings)patch.shareBadges=settings.badges!=='private';
 await db.prepare(`UPDATE game_profiles SET wallet=json_patch(wallet,?),revision=revision+1,updated_at=? WHERE player_id=? AND ${unbannedSql()}`)
  .bind(JSON.stringify(patch),Date.now(),id).run();
 if(settings.clanInvites&&settings.clanInvites!=='anyone'){
  db.immediate(sql=>{
   sql.prepare(`DELETE FROM game_clan_invites WHERE player=? AND (?='private' OR NOT EXISTS(
    SELECT 1 FROM game_friendships WHERE player_a=min(player,sender) AND player_b=max(player,sender) AND accepted=1))`)
    .run(id,settings.clanInvites);
   sql.prepare(`DELETE FROM game_notifications WHERE player_id=? AND clan_event='clan-invite'
    AND NOT EXISTS(SELECT 1 FROM game_clan_invites WHERE player=player_id AND clan=clan_ref)`).run(id);
  });
 }
}
async function changeRelation(db,id,other,action){
 const [a,b]=pair(id,other),now=Date.now();
 // Both statements run on the same connection in one transaction. A retry
 // that did not change the relationship must not send another notification.
 const notice=kind=>db.prepare(`INSERT INTO game_notifications(player_id,kind,created_at,friend_actor,friend_event)
  SELECT ?,'discord-key-bonus',?,?,? WHERE changes()=1`).bind(other,now,id,kind);
 if(action==='request'){
  // Repeated clicks leave one request. A reciprocal request is mutual acceptance.
  const request=db.prepare(`INSERT INTO game_friendships(player_a,player_b,requested_by,accepted,updated_at)
   SELECT ?,?,?,0,? WHERE EXISTS(SELECT 1 FROM game_profiles WHERE player_id=? AND ${unbannedSql()} AND COALESCE(json_extract(wallet,'$.social.requests'),1)<>0)
   ON CONFLICT(player_a,player_b) DO UPDATE SET accepted=1,updated_at=excluded.updated_at
   WHERE game_friendships.accepted=0 AND game_friendships.requested_by<>excluded.requested_by`).bind(a,b,id,now,other);
  const [{meta}]=await db.batch([request,db.prepare(`INSERT INTO game_notifications(player_id,kind,created_at,friend_actor,friend_event)
   SELECT ?,'discord-key-bonus',?,?,CASE WHEN accepted=1 THEN 'friend-accepted' ELSE 'friend-request' END
   FROM game_friendships WHERE player_a=? AND player_b=? AND changes()=1`).bind(other,now,id,a,b)]);
  if(!meta.changes&&!await one(db,'SELECT 1 FROM game_friendships WHERE player_a=? AND player_b=?',a,b))reject('This player has turned off friend requests.',403);
  return;
 }
 const conditions={accept:'accepted=0 AND requested_by<>?',decline:'accepted=0 AND requested_by<>?',cancel:'accepted=0 AND requested_by=?',remove:'accepted=1'};
 if(!Object.hasOwn(conditions,action))reject('Unknown friend action.');
 const update=action==='accept'?'UPDATE game_friendships SET accepted=1,updated_at=?':'DELETE FROM game_friendships';
 const args=[...(action==='accept'?[now]:[]),a,b,...(action==='remove'?[]:[id])];
 const event={accept:'friend-accepted',decline:'friend-declined',cancel:'friend-cancelled',remove:'friend-removed'}[action];
 const [result]=await db.batch([db.prepare(update+' WHERE player_a=? AND player_b=? AND '+conditions[action]).bind(...args),notice(event)]);
 if(!result.meta.changes)reject('This friendship has changed. Refresh your friends list.',409);
}
// Validate both directions in the statement that reads or writes a message.
// Old wallets retain friends-only delivery until their owners change it.
const messagePolicy=alias=>`coalesce(json_extract(${alias}.wallet,'$.social.messages'),'friends')`;
const allowedChat=`SELECT 1 FROM game_profiles a JOIN game_profiles b ON b.player_id<>a.player_id
 WHERE a.player_id=? AND b.player_id=? AND ${unbannedSql('a')} AND ${unbannedSql('b')}
 AND ${messagePolicy('a')} IN ('friends','anyone') AND ${messagePolicy('b')} IN ('friends','anyone')
 AND ((${messagePolicy('a')}='anyone' AND ${messagePolicy('b')}='anyone')
  OR EXISTS(SELECT 1 FROM game_friendships f WHERE f.player_a=a.player_id AND f.player_b=b.player_id AND f.accepted=1))`;
const messageFields='id,sender,text,created_at AS createdAt';
async function messages(db,id,other,url){
 if(!await one(db,allowedChat,...pair(id,other)))reject('Messages are off or limited to friends.',403);
 const before=url.searchParams.get('before');
 if(before!==null&&(!/^\d+$/.test(before)||!Number.isSafeInteger(Number(before))||Number(before)<1))reject('Choose a valid message page.');
 const [a,b]=pair(id,other);
 const rows=await all(db,`SELECT ${messageFields} FROM game_direct_messages WHERE player_a=? AND player_b=?
   AND id<? AND EXISTS(${allowedChat}) ORDER BY id DESC LIMIT ?`,a,b,before?Number(before):Number.MAX_SAFE_INTEGER,a,b,pageSize+1);
 const list=rows.slice(0,pageSize).reverse();
 if(list.length&&!before){
  await db.prepare(`UPDATE game_direct_messages SET read_at=? WHERE player_a=? AND player_b=? AND sender=? AND read_at IS NULL AND id<=? AND EXISTS(${allowedChat})`)
   .bind(Date.now(),a,b,other,list.at(-1).id,a,b).run();
 }
 return {messages:list,hasMore:rows.length>pageSize};
}
async function sendMessage(db,id,other,body){
 if(typeof body.text!=='string'||!isUuid(body.requestId))reject('Choose a message and a valid request ID.');
 const text=body.text.trim();
 if(!text||text.length>1000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(text))reject('Write a message between 1 and 1,000 characters.');
 const [a,b]=pair(id,other),now=Date.now();
 const saved=await one(db,`INSERT INTO game_direct_messages(player_a,player_b,sender,request_id,text,created_at)
  SELECT ?,?,?,?,?,? WHERE EXISTS(${allowedChat}) ON CONFLICT(sender,request_id) DO NOTHING
  RETURNING ${messageFields}`,a,b,id,body.requestId,text,now,a,b);
 if(saved)return {message:saved};
 const message=await one(db,`SELECT ${messageFields} FROM game_direct_messages
  WHERE sender=? AND request_id=? AND player_a=? AND player_b=? AND EXISTS(${allowedChat})`,id,body.requestId,a,b,a,b);
 if(!message){
  if(!await one(db,allowedChat,...pair(id,other)))reject('Messages are off or limited to friends.',403);
  reject('This message has changed. Send it again.',409);
 }
 if(text!==message.text)reject('This message request was already used.',409);
 return {message};
}
async function collection(db,id,target,url){
 const other=target.player_id,wallet=JSON.parse(target.wallet);
 if(!(await socialPrivacy(db,id,other,wallet)).inventory)reject('This inventory is private.',403);
 const q=searchTerm(url.searchParams.get('q'));
 const rawPage=url.searchParams.get('page')||'0',page=Number(rawPage);
 if(!/^\d+$/.test(rawPage)||!Number.isSafeInteger(page)||page>1000000)reject('Choose a valid inventory page.');
 const where=`player_id=? AND json_extract(card,'$.copies')>0`+(q?` AND (instr(lower(json_extract(card,'$.row[1]')),lower(?))>0 OR CAST(level_id AS TEXT)=?)`:'');
 const args=[other,...(q?[q,q]:[])];
 const [count,rows]=await Promise.all([one(db,'SELECT COUNT(*) AS total FROM game_cards WHERE '+where,...args),
  all(db,'SELECT card FROM game_cards WHERE '+where+' ORDER BY level_id LIMIT ? OFFSET ?',...args,pageSize,page*pageSize)]);
 const cards=rows.map(({card})=>{const c=JSON.parse(card);return {...c,training:wallet.training?.[c.id]||{}};});
 if(!(await socialPrivacy(db,id,other)).inventory)reject('This inventory is private.',403);
 return {player:directoryPlayer(target),cards,total:count.total,page,hasMore:(page+1)*pageSize<count.total};
}
export async function social(db,record,url,body,env={}){
 const id=record.player_id,view=url.searchParams.get('view')||'overview';
 if(body?.action==='settings'){
  await updateSettings(db,id,body.settings);return overview(db,id,env);
 }
 if(!body){
  if(view==='overview')return overview(db,id,env);
  if(view==='suggestions'||view==='search')return discovery(db,id,url,env,view==='suggestions');
  if(!['messages','inventory'].includes(view))reject('Unknown friends view.');
 }
 const target=await targetPlayer(db,body?body.player:url.searchParams.get('player'),env),other=target.player_id;
 if(!body&&view==='inventory')return collection(db,id,target,url);
 if(id===other)reject('Choose another player.');
 if(!body)return messages(db,id,other,url);
 if(body.action==='message')return sendMessage(db,id,other,body);
 await changeRelation(db,id,other,body.action);return overview(db,id,env);
}
