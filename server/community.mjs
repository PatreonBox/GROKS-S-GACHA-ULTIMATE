import {collectionPowers,rankingVersion} from './player-rankings.mjs';
import {earnGems} from '../web/card-economy.js';
import {deposit,safeBalance,safeBonuses,settleSafeKeys} from './clan-safe.mjs';
import {safeTier} from '../web/clan-safe.js';
import {features} from '../web/level-access.js';
import {designFor,customize,reportBanner,reports} from './clan-art.mjs';
import {clanMissions,clanNotice,contribute,broadcastClan} from './clan-quests.mjs';
import {activeBan,unbannedSql} from './ban-status.mjs';
import {canReview,joinSettings,needsApproval,pendingRequests,requestEntry,routeRequests} from './clan-requests.mjs';
import {reject,isUuid} from './game-http.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {normalizeWallet} from '../web/pack-engine.js';
import {initDemonKeys,rewardDemonKeys,spendKeys} from '../web/demon-keys.js';
import {gemBalance,gemTenths} from '../web/card-economy.js';
import {changeCoins} from '../web/coin-economy.js';
import {settleMine} from '../web/mine-economy.js';
import {playerProgress} from '../web/player-progression.js';
import {dayMs,syncQuests,questView,claimQuest,refreshQuest} from './quests.mjs';

export const tiers=[
 {level:0,elo:0,power:0,xp:2,coins:3,keys:0,gems:0,boost:0},
 {level:50,elo:500,power:1e9,xp:5,coins:5,keys:0,gems:20,boost:10},
 {level:250,elo:4000,power:30e9,xp:8,coins:10,keys:10,gems:50,boost:18},
 {level:500,elo:12000,power:200e9,xp:15,coins:25,keys:20,gems:120,boost:26}
];
const roles=['member','trusted','moderator','coowner','owner'];
const stats=['level','elo','power','tower'];
const pass=(p,min)=>stats.every(k=>p[k]>=(min[k]||0));
const threshold=min=>tiers.findLastIndex(t=>pass({...min,power:min.basePower,tower:0},t));
export function expansion(capacity){
 if(capacity>=150)return null;
 return capacity<50?{slots:10,gems:[1000,2000,3000,5000][capacity/10-1]}:{slots:1,gems:7000};
}
const clean=(s,max,min=0)=>{
 if(typeof s!=='string')reject('Enter valid text.');
 const value=s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
 if(value.length<min||value.length>max)reject('Use '+min+' to '+max+' characters.');
 return value;
};
const permit=ok=>{if(!ok)reject('You do not have permission for that clan action.',403);};
const memberSql=`SELECT p.player_id id,coalesce(nullif(d.display_name,''),d.username,s.alias,'Player') name,
 coalesce(v.elo,0) elo,p.ranking_xp xp,coalesce(p.collection_power,0) power,coalesce(p.base_power,p.collection_power,0) basePower,p.power_version,
 coalesce(json_extract(p.wallet,'$.kingdom.towerLevel'),1) tower,m.role,m.joined_at joined
 FROM game_clan_members m JOIN game_profiles p ON p.player_id=m.player
 LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
 LEFT JOIN game_scores s ON s.player_id=m.player
 LEFT JOIN game_pvp_players v ON v.player_id=m.player WHERE m.clan=? ORDER BY m.joined_at`;
// Membership changes run inside the community transaction. Refresh affected
// inventories there, so other players never see yesterday's combat boosts.
function refreshPower(sql,id,w){
 const rows=sql.prepare('SELECT card FROM game_cards WHERE player_id=?').all(id);
 if(!rows.length)return;
 w??=JSON.parse(sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(id).wallet);
 const totals=collectionPowers(rows.map(r=>JSON.parse(r.card)),w);
 sql.prepare('UPDATE game_profiles SET collection_power=?,base_power=?,power_version=? WHERE player_id=?')
  .run(totals.power,totals.basePower,rankingVersion,id);
 return totals;
}
function roster(sql,id){
 return sql.prepare(memberSql).all(id).map(({xp,power_version,...member})=>{
  if(power_version!==rankingVersion)Object.assign(member,refreshPower(sql,member.id));
  return {...member,level:playerProgress(xp).level};
 }).sort((a,b)=>roles.indexOf(b.role)-roles.indexOf(a.role));
}
function totals(members){
 const total={level:0,elo:0,power:0,basePower:0};
 for(const m of members)for(const k in total)total[k]+=m[k];
 return total;
}
function applyTier(w,tier,now,safe=0){
 if((w.clanBonus?.tier??-1)===tier&&(w.clanBonus?.safe||0)===safe)return;
 settleSafeKeys(w,now);
 settleMine(w,now);
 if(tier<0){delete w.clanBonus;return;}
 const {xp,coins,boost:power}=tiers[tier];
 w.clanBonus=safeBonuses(w,{tier,xp,coins,power},safe,now);
}
// Use unboosted power, including the in-flight change that has not committed yet.
export function refreshTier(sql,id,w,power,now){
 const clan=sql.prepare('SELECT clan FROM game_clan_members WHERE player=?').get(id)?.clan;
 if(!clan)return applyTier(w,-1,now);
 const members=roster(sql,clan);
 Object.assign(members.find(m=>m.id===id),{level:playerProgress(w.playerXp).level,basePower:power||0});
 const tier=threshold(totals(members)),safe=safeTier(safeBalance(sql,clan));
 const changed=w.clanBonus?.tier!==tier||(w.clanBonus?.safe||0)!==safe;
 applyTier(w,tier,now,safe);
 if(changed)return clan;
}
function save(sql,player,w,now){
 sql.prepare('UPDATE game_profiles SET wallet=?,ranking_xp=?,revision=revision+1,updated_at=? WHERE player_id=?')
  .run(serializeWallet(w),w.playerXp||0,now,player);
}
// Settle the departing member while their previous mine rate is still valid.
// The clan_exit trigger then removes the bonus atomically with membership.
function settleDeparture(sql,id,w,now){
 if(!w.clanBonus)return;
 settleSafeKeys(w,now);
 settleMine(w,now);
 save(sql,id,w,now);
}
export function syncMembers(sql,clan,now){
 const members=roster(sql,clan),tier=threshold(totals(members));
 // Compare the last announced tier with the committed roster. A read or retry
 // never sends a second notification for the same tier.
 const prior=sql.prepare('SELECT benefit_tier,safe_coins FROM game_clan_progress WHERE clan=?').get(clan);
 const safe=safeTier(prior?.safe_coins||0);
 if(prior&&prior.benefit_tier!==tier){
  sql.prepare('UPDATE game_clan_progress SET benefit_tier=? WHERE clan=?').run(tier,clan);
  broadcastClan(sql,clan,'bonus','Benefits '+(prior.benefit_tier<tier?'leveled up to ':'changed to ')+'Level '+tier+'.',now);
 }
 for(const m of members){
  const w=JSON.parse(sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(m.id).wallet);
  if(w.clanBonus?.tier===tier&&(w.clanBonus?.safe||0)===safe)continue;
  applyTier(w,tier,now,safe);save(sql,m.id,w,now);refreshPower(sql,m.id,w);
 }
}
function settings(body,level,prior){
 if(!['public','invite','private'].includes(body.visibility))reject('Choose an access mode.');
 const value={visibility:body.visibility,...joinSettings(body,prior),motto:clean(body.motto??'',80),description:clean(body.description??'',300),banner:level>=2?clean(body.banner??'',40):''};
 if(level>=2&&typeof body.color==='string'&&/^#[a-fA-F0-9]{6}$/.test(body.color))value.color=body.color;
 if(!['','aurora','volcano','galaxy','ice','sunrise','emerald'].includes(value.banner))reject('Choose a clan banner.');
 for(const key of stats){
  const n=body[key]??0;
  if(!Number.isSafeInteger(n)||n<0||n>({level:10000,elo:15000,power:9e15,tower:100})[key])reject('Choose a valid minimum '+key+'.');
  value[key]=n;
 }
 return value;
}
function chat(sql,id){
 return sql.prepare(`SELECT c.id,c.body,c.sent,c.player,coalesce(nullif(d.display_name,''),d.username,s.alias,'Player') name
 FROM game_clan_chat c JOIN game_profiles p ON p.player_id=c.player
 LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
 LEFT JOIN game_scores s ON s.player_id=c.player WHERE c.clan=? ORDER BY c.id DESC LIMIT 50`).all(id).reverse();
}
function cooldown(sql,id,now){
 return sql.prepare('SELECT until_ms untilMs,reason FROM game_clan_cooldowns WHERE player=? AND until_ms>?').get(id,now);
}
function banned(sql,clan,id){
 return !!sql.prepare('SELECT 1 FROM game_clan_bans WHERE clan=? AND player=?').get(clan,id);
}
function exitClan(sql,clan,id,reason,now){
 sql.prepare('INSERT OR REPLACE INTO game_clan_cooldowns VALUES(?,?,?)').run(id,now+2*dayMs,reason);
 if(reason==='ban')sql.prepare('INSERT INTO game_clan_bans VALUES(?,?,?)').run(clan.id,id,now);
 sql.prepare('DELETE FROM game_clan_invites WHERE player=? OR (sender=? AND clan=?)').run(id,id,clan.id);
 clanNotice(sql,id,clan,'clan-'+reason,now);
}
function inviteAllowed(sql,id,sender,scope){
 if(scope==='anyone'||!scope)return true;
 return scope==='friends'&&!!sender&&!!sql.prepare(`SELECT 1 FROM game_friendships
  WHERE player_a=min(?,?) AND player_b=max(?,?) AND accepted=1`).get(id,sender,id,sender);
}
function describe(sql,row,player,now,full=false){
 const members=roster(sql,row.id),total=totals(members),tier=threshold(total);
 const config=JSON.parse(row.settings);
 const design=designFor(sql,row.id,full);
 const invited=!!sql.prepare('SELECT 1 FROM game_clan_invites WHERE clan=? AND player=? AND expires>?').get(row.id,player,now);
 const missions=full?clanMissions(sql,row.id,members.length):undefined;
 return {id:row.id,name:row.name,capacity:row.capacity,config,design,total,tier,invited,count:members.length,
  ...(full?{members,missions,safeCoins:safeBalance(sql,row.id),role:members.find(m=>m.id===player)?.role,expand:expansion(row.capacity),
   claimed:!!sql.prepare('SELECT 1 FROM game_clan_rewards WHERE player=? AND day>=?').get(player,Math.floor(now/dayMs))}:{})};
}
function deduct(w,gems,coins=0,keys=0){
 initDemonKeys(w);
 if(w.gems<gems||w.coins<coins||w.demonKeys<keys)reject('You do not have enough currency.',409);
 w.gems=gemBalance(gemTenths(w.gems)-10*gems);changeCoins(w,-coins);spendKeys(w,keys);
}
const current=(sql,id)=>sql.prepare('SELECT c.*,m.role FROM game_clan_members m JOIN game_clans c ON m.clan=c.id WHERE m.player=?').get(id);

function checkEntry(sql,id,level,now,membership=current(sql,id)){
 if(membership)reject('Already in a clan. Leave that clan first.',409);
 if(cooldown(sql,id,now))reject('Wait 48 hours after leaving a clan before joining or creating one.',409);
 if(level<features.clans.level)reject('Clans unlock at level '+features.clans.level+'.',403);
}
function checkRequirements(sql,target,id,level,power,w){
 if(banned(sql,target.id,id))reject('This player is permanently banned from this clan.',403);
 if(target.count>=target.capacity)reject('Clan is full.',409);
 const elo=sql.prepare('SELECT elo FROM game_pvp_players WHERE player_id=?').get(id)?.elo||0;
 if(!pass({level,elo,power:power||0,tower:w.kingdom?.towerLevel||1},target.config))reject('Player does not meet the clan requirements.',403);
}
function addMember(sql,clan,id,now,source='join'){
 const created=source==='create';
 sql.prepare('INSERT INTO game_clan_members VALUES(?,?,?,?)').run(id,clan,created?'owner':'member',now);
 sql.prepare('DELETE FROM game_clan_invites WHERE player=?').run(id);
 sql.prepare("UPDATE game_notifications SET read_at=? WHERE player_id=? AND clan_event='clan-invite' AND read_at IS NULL").run(now,id);
 const joinedName=roster(sql,clan).find(m=>m.id===id).name;
 // An approved applicant gets a personal decision instead of a second roster alert.
 broadcastClan(sql,clan,'team',created?'Your clan was created.':joinedName+' joined the clan.',now,source==='approve'?id:'');
 syncMembers(sql,clan,now);
 contribute(sql,id,null,null,now);
}
function decideRequest(sql,mine,info,requestId,approve,now){
 permit(canReview(info.config,mine.role));
 const request=sql.prepare('SELECT player FROM game_clan_join_requests WHERE clan=? AND id=?').get(mine.id,requestId);
 if(!request)reject('This request is no longer pending.',409);
 const id=request.player;
 if(approve){
  const applicant=sql.prepare('SELECT wallet,collection_power,power_version,banned_at,banned_until FROM game_profiles WHERE player_id=?').get(id);
  if(!applicant||activeBan(applicant,now))reject('That player cannot join right now.',409);
  const wallet=normalizeWallet(JSON.parse(applicant.wallet)),level=playerProgress(wallet.playerXp).level;
  if(wallet.pending)reject('The applicant is opening a pack. Try again shortly.',409);
  checkEntry(sql,id,level,now);
  const fresh=applicant.power_version!==rankingVersion?refreshPower(sql,id,wallet):null;
  checkRequirements(sql,info,id,level,fresh?.power??applicant.collection_power,wallet);
  // The membership trigger resolves every other application from this player.
  addMember(sql,mine.id,id,now,'approve');
 }else sql.prepare('DELETE FROM game_clan_join_requests WHERE id=?').run(requestId);
 clanNotice(sql,id,mine,approve?'clan-approved':'clan-declined',now);
}

// Requires community access and a signed-in player, inside BEGIN IMMEDIATE.
export function communityRequest(sql,owner,body,now=Date.now(),admin=false){
 const {panel,op='read'}=body;
 const row=sql.prepare('SELECT player_id,revision,wallet,collection_power,base_power,power_version FROM game_profiles WHERE owner=?').get(owner);
 if(!row)reject('Sign in to your game save first.',401);
 const id=row.player_id,day=Math.floor(now/dayMs);
 const mine=current(sql,id);
 if(op==='chat'){
  permit(panel==='clans'&&mine&&body.clan===mine.id);
  if(body.message!==undefined){
   const message=clean(body.message,240,1);
   if(!isUuid(body.requestId))reject('Invalid chat request.');
   const last=sql.prepare('SELECT sent,request_id FROM game_clan_chat WHERE clan=? AND player=? ORDER BY id DESC LIMIT 1').get(mine.id,id);
   if(last?.request_id!==body.requestId){
    if(last&&now-last.sent<1100)reject('Slow down for a second.',429);
    sql.prepare('INSERT OR IGNORE INTO game_clan_chat(clan,player,body,sent,request_id) VALUES(?,?,?,?,?)').run(mine.id,id,message,now,body.requestId);
    sql.prepare('DELETE FROM game_clan_chat WHERE clan=? AND id IN (SELECT id FROM game_clan_chat WHERE clan=? ORDER BY id DESC LIMIT -1 OFFSET 100)').run(mine.id,mine.id);
   }
  }
  return {chat:chat(sql,mine.id)};
 }
 const w=normalizeWallet(JSON.parse(row.wallet));
 if(w.pending)reject('Finish your pack opening first.',409);
 if(row.power_version!==rankingVersion){
  const totals=refreshPower(sql,id,w);
  if(totals){row.collection_power=totals.power;row.base_power=totals.basePower}
 }
 if(mine&&settleSafeKeys(w,now))save(sql,id,w,now);
 const level=playerProgress(w.playerXp).level;
 let view,claim;
 if(panel==='quests'){
  const before=JSON.stringify(w.questBook);
  const state=syncQuests(w,id,now);
  if(op==='claim')claim=claimQuest(w,body.quest,now);
  else if(op==='refresh')refreshQuest(w,body.quest,now);
  else if(op!=='read')reject('Unknown quest action.');
  if(before!==JSON.stringify(state)){
   const changed=mine&&refreshTier(sql,id,w,row.base_power??row.collection_power,now);
   save(sql,id,w,now);
   if(changed){refreshPower(sql,id,w);syncMembers(sql,mine.id,now)}
  }
  view={quests:questView(state),serverNow:now};
 }else if(panel==='clans'){
  // Recheck invitations after privacy changes or a friendship ending.
  if(!mine){
   for(const inv of sql.prepare('SELECT clan,sender,expires FROM game_clan_invites WHERE player=?').all(id)){
    if(inv.expires>now&&inviteAllowed(sql,id,inv.sender,w.social?.clanInvites))continue;
    sql.prepare('DELETE FROM game_clan_invites WHERE player=? AND clan=?').run(id,inv.clan);
    sql.prepare("DELETE FROM game_notifications WHERE player_id=? AND clan_ref=? AND clan_event='clan-invite'").run(id,inv.clan);
   }
  }
  if(op==='flag-banner'){
   reportBanner(sql,id,clean(body.image,40,1),now);
  }else if(op==='clear-report'||op==='ban-clan'){
   permit(admin);
   const report=reports(sql).find(r=>r.image===body.image);
   if(!report)reject('Report already resolved.',409);
   if(op==='ban-clan'){
    permit(body.confirm===report.name);
    const target={id:report.clan,name:report.name};
    sql.prepare('INSERT INTO game_clan_blocked_names VALUES(?)').run(target.name);
    for(const m of roster(sql,target.id)){
     exitClan(sql,target,m.id,'closed',now);
    }
    sql.prepare('DELETE FROM game_clans WHERE id=?').run(target.id);
   }else{
    sql.prepare('DELETE FROM game_clan_reports WHERE image=?').run(report.image);
    const active=designFor(sql,report.clan,true);
    if(active.saved!==report.image)sql.prepare('DELETE FROM game_clan_images WHERE id=?').run(report.image);
   }
  }else if(op==='withdraw'){
   const done=sql.prepare('DELETE FROM game_clan_join_requests WHERE id=? AND player=? AND clan=?')
    .run(clean(body.requestId,40,1),id,clean(body.clan,40,1));
   if(!done.changes)reject('This request is no longer pending.',409);
  }else if(op==='dismiss'){
   const clan=clean(body.clan,40,1);
   sql.prepare('DELETE FROM game_clan_invites WHERE player=? AND clan=?').run(id,clan);
   sql.prepare("UPDATE game_notifications SET read_at=? WHERE player_id=? AND clan_ref=? AND clan_event='clan-invite'").run(now,id,clan);
  }else if(op==='create'||op==='join'||op==='request'){
   checkEntry(sql,id,level,now,mine);
   if(op==='create'){
    const name=clean(body.name,24,3),config=settings(body,0);
    if(sql.prepare('SELECT 1 FROM game_clan_blocked_names WHERE name=?').get(name))reject('This name is unavailable.',409);
    if(sql.prepare('SELECT 1 FROM game_clans WHERE name=? COLLATE NOCASE').get(name))reject('That clan name is taken.',409);
    const clan=crypto.randomUUID();
    deduct(w,1500,100000000,3);save(sql,id,w,now);
    sql.prepare('INSERT INTO game_clans(id,name,owner,settings,created_at) VALUES(?,?,?,?,?)').run(clan,name,id,JSON.stringify(config),now);
    addMember(sql,clan,id,now,'create');
   }else{
    const found=sql.prepare('SELECT * FROM game_clans WHERE id=?').get(clean(body.clan,40,1));
    if(!found)reject('Clan no longer available.',404);
    const target=describe(sql,found,id,now);
    if(target.config.visibility!=='public'&&!target.invited)reject('This clan requires an invitation.',403);
    checkRequirements(sql,target,id,level,row.collection_power,w);
    if(needsApproval(target.config)){
     if(op!=='request')reject('This clan requires approval. Send a join request.',409);
     requestEntry(sql,found.id,target.config,id,now);
     if(target.invited)sql.prepare("UPDATE game_notifications SET read_at=? WHERE player_id=? AND clan_ref=? AND clan_event='clan-invite' AND read_at IS NULL").run(now,id,found.id);
    }else{
     if(op==='request')reject('This clan no longer takes requests.',409);
     addMember(sql,found.id,id,now);
    }
   }
  }else if(op!=='read'){
   permit(mine&&body.clan===mine.id);
   const clan=mine.id,rank=roles.indexOf(mine.role),info=describe(sql,mine,id,now,true);
   if(op==='approve'||op==='decline'){
    decideRequest(sql,mine,info,clean(body.requestId,40,1),op==='approve',now);
   }else if(op==='leave'){
    if(rank===4&&info.count>1)reject('Transfer ownership before leaving.',409);
    if(rank===4&&body.confirm!==mine.name)reject('Type the clan name to disband.');
    if(rank!==4)broadcastClan(sql,clan,'team',info.members.find(m=>m.id===id).name+' left the clan.',now,id);
    exitClan(sql,mine,id,rank===4?'disband':'leave',now);
    settleDeparture(sql,id,w,now);
    if(rank===4){
     sql.prepare('DELETE FROM game_clans WHERE id=?').run(clan);
    }else sql.prepare('DELETE FROM game_clan_members WHERE player=?').run(id);
   }else if(op==='deposit'){
    const next=deposit(sql,clan,w,body);
    save(sql,id,w,now);
    if(next>safeTier(info.safeCoins)){
     syncMembers(sql,clan,now);
     broadcastClan(sql,clan,'bonus','Clan Safe reached Level '+next+'. New benefits are active.',now);
    }
   }else if(op==='customize'){
    permit(rank>=3);
    const d=info.design;
    const iconChanged=customize(sql,clan,body,(gems,keys)=>{deduct(w,gems,0,keys);save(sql,id,w,now);},now,rank===4);
    const parts=[];
    if(iconChanged)parts.push('icon');
    if(body.frame!==(d.frame||''))parts.push('frame');
    if(body.upload||!!d.image!==!!body.custom||d.from&&(d.from!==body.from||d.to!==body.to))parts.push('banner');
    broadcastClan(sql,clan,'update','Updated the clan '+(parts.join(' and ')||'banner')+'.',now);
   }else if(op==='settings'){
    permit(rank>=3);
    const next={...settings(body,info.tier,info.config),banner:info.config.banner,color:info.config.color};
    // A co-owner cannot switch to open access to bypass an owner-only queue.
    if(needsApproval(info.config)&&info.config.reviewRole==='owner'&&rank<4)
     permit(needsApproval(next)&&next.reviewRole==='owner');
    const value=JSON.stringify(next);
    if(mine.settings!==value){
     sql.prepare('UPDATE game_clans SET settings=? WHERE id=?').run(value,clan);
     if(needsApproval(info.config)&&(!needsApproval(next)||next.reviewRole!==info.config.reviewRole))routeRequests(sql,clan,next,now);
     broadcastClan(sql,clan,'update','Clan details or entry requirements changed.',now);
    }
   }else if(op==='expand'){
    permit(rank>=3);
    if(body.capacity!==mine.capacity||!info.expand)reject('Check the latest member capacity.',409);
    deduct(w,info.expand.gems);save(sql,id,w,now);
    sql.prepare('UPDATE game_clans SET capacity=capacity+? WHERE id=?').run(info.expand.slots,clan);
    broadcastClan(sql,clan,'update','Member limit raised to '+(mine.capacity+info.expand.slots)+'.',now);
   }else if(op==='claim'){
    const reward=tiers[info.tier];
    if(info.claimed||!reward.gems||body.day!==day)reject('Check your current daily benefits.',409);
    sql.prepare('INSERT OR REPLACE INTO game_clan_rewards VALUES(?,?)').run(id,day);
    const gems=earnGems(w,10*reward.gems),keys=rewardDemonKeys(w,reward.keys);
    claim={paid:{xp:0,gems:gems/10,keys},bonus:{tier:info.tier,clanGems:(gems-10*reward.gems)/10}};
    save(sql,id,w,now);
   }else if(op==='invite'){
    permit(rank>=1);
    const username=clean(body.player,64,1).replace(/^@/,'');
    const invitee=sql.prepare(`SELECT p.player_id id,json_extract(p.wallet,'$.social.clanInvites') scope,p.ranking_xp xp
     FROM game_profiles p LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
     WHERE (p.player_id=? OR d.username=? COLLATE NOCASE) AND p.owner NOT LIKE 'guest:%' AND ${unbannedSql('p')}`).get(username,username);
    if(!invitee||current(sql,invitee.id)||banned(sql,clan,invitee.id)||cooldown(sql,invitee.id,now)||
     playerProgress(invitee.xp).level<features.clans.level)reject('That player cannot join right now.',409);
    if(!inviteAllowed(sql,invitee.id,id,invitee.scope))reject('This player limits clan invites.',403);
    if(sql.prepare('SELECT 1 FROM game_clan_join_requests WHERE clan=? AND player=?').get(clan,invitee.id))reject('That player cannot be invited right now.',409);
    if(info.count>=info.capacity)reject('Clan is full.',409);
    if(sql.prepare(`SELECT 1 FROM game_clan_invites WHERE clan=? AND player=? AND expires>?`).get(clan,invitee.id,now)||
     sql.prepare(`SELECT 1 FROM game_notifications WHERE player_id=? AND clan_ref=? AND clan_event='clan-invite' AND created_at>?`)
      .get(invitee.id,clan,now-dayMs))reject('Already invited. Try again later.',409);
    if(sql.prepare('SELECT count(*) n FROM game_clan_invites WHERE sender=? AND expires>?').get(id,now+7*dayMs-3600000).n>=20)
     reject('Invite limit reached. Try again later.',429);
    sql.prepare('INSERT OR REPLACE INTO game_clan_invites(player,clan,expires,sender) VALUES(?,?,?,?)').run(invitee.id,clan,now+7*dayMs,id);
    clanNotice(sql,invitee.id,mine,'clan-invite',now);
   }else if(['kick','ban','role','transfer'].includes(op)){
    const target=info.members.find(m=>m.id===body.player);
    permit(rank>=2&&target&&roles.indexOf(target.role)<rank);
    if(op==='kick'||op==='ban'){
     broadcastClan(sql,clan,'team',target.name+(op==='ban'?' was banned.':' was kicked.'),now,target.id);
     exitClan(sql,mine,target.id,op,now);
     const departing=sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(target.id);
     settleDeparture(sql,target.id,JSON.parse(departing.wallet),now);
     sql.prepare('DELETE FROM game_clan_members WHERE player=?').run(target.id);
    }else if(op==='transfer'){
     permit(rank===4&&body.confirm===mine.name);
     broadcastClan(sql,clan,'rank',target.name+' is the new owner.',now);
     sql.prepare('UPDATE game_clans SET owner=? WHERE id=?').run(target.id,clan);
     sql.prepare("UPDATE game_clan_members SET role='coowner' WHERE player=?").run(id);
     sql.prepare("UPDATE game_clan_members SET role='owner' WHERE player=?").run(target.id);
    }else{
     permit(rank>=3&&roles.includes(body.role)&&roles.indexOf(body.role)<rank);
     if(body.role===target.role)reject('Member already has that role.',409);
     const verb=roles.indexOf(body.role)>roles.indexOf(target.role)?' was promoted to ':' was demoted to ';
     broadcastClan(sql,clan,'rank',target.name+verb+({trusted:'trusted member',coowner:'co-owner'}[body.role]||body.role)+'.',now);
     sql.prepare('UPDATE game_clan_members SET role=? WHERE player=?').run(body.role,target.id);
    }
   }else if(op==='remove-message'){
    permit(rank>=2&&Number.isSafeInteger(body.messageId));
    sql.prepare('DELETE FROM game_clan_chat WHERE id=? AND clan=?').run(body.messageId,clan);
   }else reject('Unknown clan action.');
   if(op==='leave'||op==='kick'||op==='ban')syncMembers(sql,clan,now);
   if((op==='role'||op==='transfer')&&needsApproval(info.config))routeRequests(sql,clan,info.config,now);
  }
  const joined=current(sql,id);
  let clan=joined?describe(sql,joined,id,now,true):null;
  if(clan&&op==='read'&&w.clanBonus?.tier!==clan.tier){
   syncMembers(sql,clan.id,now);
   clan=describe(sql,joined,id,now,true);
  }
  if(clan&&canReview(clan.config,joined.role))clan.requests=pendingRequests(sql,clan.id);
  const search=clean(body.q??'',40);
  const list=sql.prepare(`SELECT c.*,r.id requestId FROM game_clans c LEFT JOIN game_clan_invites i ON c.id=i.clan AND i.player=? AND i.expires>?
   LEFT JOIN game_clan_join_requests r ON r.clan=c.id AND r.player=?
   WHERE (json_extract(c.settings,'$.visibility')!='private' OR i.player IS NOT NULL OR c.id=?)
   AND NOT EXISTS(SELECT 1 FROM game_clan_bans b WHERE b.clan=c.id AND b.player=?)
   AND instr(lower(c.name),lower(?))>0 ORDER BY r.requested_at DESC,i.expires DESC,c.created_at DESC LIMIT 30`).all(id,now,id,clan?.id??'',id,search);
  const me={level,power:row.collection_power||0,tower:w.kingdom?.towerLevel||1,
   elo:sql.prepare('SELECT elo FROM game_pvp_players WHERE player_id=?').get(id)?.elo||0};
  view={player:id,level,day,tiers,clan,...(admin?{reports:reports(sql)}:{}),serverNow:now,cooldown:cooldown(sql,id,now),list:list.map(item=>{
   const card=describe(sql,item,id,now);
   const missing=stats.filter(key=>me[key]<card.config[key]);
   return {...card,missing,...(item.requestId?{requestId:item.requestId}:{})};
  })};
 }else reject('Choose Quests or Clans.');
 const updated=sql.prepare('SELECT revision,wallet FROM game_profiles WHERE player_id=?').get(id);
 if(updated.revision!==row.revision&&!(panel==='quests'&&op==='read')){
  view.wallet=JSON.parse(updated.wallet);view.saveRevision=updated.revision;
 }
 if(view.clan){
  const currentWallet=view.wallet||w;
  view.safeWallet={coins:currentWallet.coins,nextKeyAt:currentWallet.clanBonus?.nextKeyAt};
 }
 return claim?{...view,...claim}:view;
}
