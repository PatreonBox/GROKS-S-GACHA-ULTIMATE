import {reject,isUuid} from './game-http.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {normalizeWallet} from '../web/pack-engine.js';
import {initDemonKeys,rewardDemonKeys} from '../web/demon-keys.js';
import {gemBalance,gemTenths} from '../web/card-economy.js';
import {changeCoins} from '../web/coin-economy.js';
import {settleMine} from '../web/mine-economy.js';
import {playerProgress} from '../web/player-progression.js';
import {dayMs,syncQuests,questView,claimQuest,refreshQuest} from './quests.mjs';

export const tiers=[
 {level:0,elo:0,power:0,xp:2,coins:3,keys:0,gems:0,boost:0},
 {level:50,elo:2000,power:1e9,xp:5,coins:5,keys:0,gems:20,boost:10},
 {level:250,elo:8500,power:30e9,xp:8,coins:10,keys:10,gems:50,boost:18},
 {level:500,elo:22000,power:200e9,xp:15,coins:25,keys:20,gems:120,boost:26}
];
const roles=['member','trusted','moderator','coowner','owner'];
const stats=['level','elo','power','tower'];
const pass=(p,min)=>stats.every(k=>p[k]>=(min[k]||0));
const threshold=(min)=>tiers.findLastIndex(t=>pass({...min,tower:0},t));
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
 coalesce(v.elo,0) elo,p.ranking_xp xp,coalesce(p.collection_power,0) power,
 coalesce(json_extract(p.wallet,'$.kingdom.towerLevel'),1) tower,m.role,m.joined_at joined
 FROM game_clan_members m JOIN game_profiles p ON p.player_id=m.player
 LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
 LEFT JOIN game_scores s ON s.player_id=m.player
 LEFT JOIN game_pvp_players v ON v.player_id=m.player WHERE m.clan=? ORDER BY m.joined_at`;
function roster(sql,id){
 return sql.prepare(memberSql).all(id).map(({xp,...member})=>({...member,level:playerProgress(xp).level}))
  .sort((a,b)=>roles.indexOf(b.role)-roles.indexOf(a.role));
}
function totals(members){
 const total={level:0,elo:0,power:0};
 for(const m of members)for(const k in total)total[k]+=m[k];
 return total;
}
function applyTier(w,tier,now){
 if((w.clanBonus?.tier??-1)===tier)return;
 settleMine(w,now);
 if(tier<0){delete w.clanBonus;return;}
 const {xp,coins,boost:power}=tiers[tier];
 w.clanBonus={tier,xp,coins,power};
}
// Use unboosted power, including the in-flight change that has not committed yet.
export function refreshTier(sql,id,w,power,now){
 const clan=sql.prepare('SELECT clan FROM game_clan_members WHERE player=?').get(id)?.clan;
 if(!clan)return applyTier(w,-1,now);
 const members=roster(sql,clan);
 Object.assign(members.find(m=>m.id===id),{level:playerProgress(w.playerXp).level,power:power||0});
 const tier=threshold(totals(members)),changed=w.clanBonus?.tier!==tier;
 applyTier(w,tier,now);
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
 settleMine(w,now);
 save(sql,id,w,now);
}
export function syncMembers(sql,clan,now){
 const members=roster(sql,clan),tier=threshold(totals(members));
 for(const m of members){
  const w=JSON.parse(sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(m.id).wallet);
  if(w.clanBonus?.tier===tier)continue;
  applyTier(w,tier,now);save(sql,m.id,w,now);
 }
}
function settings(body,level){
 if(!['public','invite','private'].includes(body.visibility))reject('Choose an access mode.');
 const value={visibility:body.visibility,description:clean(body.description??'',130),banner:level>=2?clean(body.banner??'',40):''};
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
function describe(sql,row,player,now,full=false){
 const members=roster(sql,row.id),total=totals(members),tier=threshold(total);
 const config=JSON.parse(row.settings);
 if(tier<2){config.banner='';delete config.color;}
 const invited=!!sql.prepare('SELECT 1 FROM game_clan_invites WHERE clan=? AND player=? AND expires>?').get(row.id,player,now);
 return {id:row.id,name:row.name,capacity:row.capacity,config,total,tier,invited,count:members.length,
  ...(full?{members,role:members.find(m=>m.id===player)?.role,expand:expansion(row.capacity),
   claimed:!!sql.prepare('SELECT 1 FROM game_clan_rewards WHERE player=? AND day>=?').get(player,Math.floor(now/dayMs))}:{})};
}
function deduct(w,gems,coins=0,keys=0){
 initDemonKeys(w);
 if(w.gems<gems||w.coins<coins||w.demonKeys<keys)reject('You do not have enough currency.',409);
 w.gems=gemBalance(gemTenths(w.gems)-10*gems);changeCoins(w,-coins);w.demonKeys-=keys;
}
const current=(sql,id)=>sql.prepare('SELECT c.*,m.role FROM game_clan_members m JOIN game_clans c ON m.clan=c.id WHERE m.player=?').get(id);

// Requires community access and a signed-in player, inside BEGIN IMMEDIATE.
export function communityRequest(sql,owner,body,now=Date.now()){
 const {panel,op='read'}=body;
 const row=sql.prepare('SELECT player_id,revision,wallet,collection_power FROM game_profiles WHERE owner=?').get(owner);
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
 const level=playerProgress(w.playerXp).level;
 let view;
 if(panel==='quests'){
  const before=JSON.stringify(w.questBook);
  const state=syncQuests(w,id,now);
  const priorTier=w.clanBonus?.tier;
  let paid;
  if(op==='claim')paid=claimQuest(w,body.quest,now);
  else if(op==='refresh')refreshQuest(w,body.quest,now);
  else if(op!=='read')reject('Unknown quest action.');
  if(before!==JSON.stringify(state)){
   if(mine)refreshTier(sql,id,w,row.collection_power,now);
   save(sql,id,w,now);
   if(mine&&priorTier!==w.clanBonus?.tier)syncMembers(sql,mine.id,now);
  }
  view={quests:questView(state),serverNow:now,...(paid?{paid}:{})};
 }else if(panel==='clans'){
  if(op==='create'||op==='join'){
   if(mine)reject('Leave your current clan first.',409);
   if(level<16)reject('Clans unlock at level 16.',403);
   let clan;
   if(op==='create'){
    const name=clean(body.name,24,3),config=settings(body,0);
    if(sql.prepare('SELECT 1 FROM game_clans WHERE name=? COLLATE NOCASE').get(name))reject('That clan name is taken.',409);
    clan=crypto.randomUUID();
    deduct(w,1500,100000000,3);save(sql,id,w,now);
    sql.prepare('INSERT INTO game_clans(id,name,owner,settings,created_at) VALUES(?,?,?,?,?)').run(clan,name,id,JSON.stringify(config),now);
   }else{
    const found=sql.prepare('SELECT * FROM game_clans WHERE id=?').get(clean(body.clan,40,1));
    if(!found)reject('Clan no longer available.',404);
    const target=describe(sql,found,id,now);
    if(target.config.visibility!=='public'&&!target.invited)reject('This clan requires an invitation.',403);
    if(target.count>=target.capacity)reject('Clan is full.',409);
    const elo=sql.prepare('SELECT elo FROM game_pvp_players WHERE player_id=?').get(id)?.elo||0;
    if(!pass({level,elo,power:row.collection_power||0,tower:w.kingdom?.towerLevel||1},target.config))reject('You do not meet the clan requirements.',403);
    clan=found.id;
   }
   sql.prepare('INSERT INTO game_clan_members VALUES(?,?,?,?)').run(id,clan,op==='create'?'owner':'member',now);
   sql.prepare('DELETE FROM game_clan_invites WHERE player=?').run(id);
   syncMembers(sql,clan,now);
  }else if(op!=='read'){
   permit(mine&&body.clan===mine.id);
   const clan=mine.id,rank=roles.indexOf(mine.role),info=describe(sql,mine,id,now,true);
   if(op==='leave'){
    if(rank===4&&info.count>1)reject('Transfer ownership before leaving.',409);
    if(rank===4&&body.confirm!==mine.name)reject('Type the clan name to disband.');
    settleDeparture(sql,id,w,now);
    if(rank===4){
     sql.prepare('DELETE FROM game_clans WHERE id=?').run(clan);
    }else sql.prepare('DELETE FROM game_clan_members WHERE player=?').run(id);
   }else if(op==='settings'){
    permit(rank>=2);
    sql.prepare('UPDATE game_clans SET settings=? WHERE id=?').run(JSON.stringify(settings(body,info.tier)),clan);
   }else if(op==='expand'){
    permit(rank>=3);
    if(body.capacity!==mine.capacity||!info.expand)reject('Check the latest member capacity.',409);
    deduct(w,info.expand.gems);save(sql,id,w,now);
    sql.prepare('UPDATE game_clans SET capacity=capacity+? WHERE id=?').run(info.expand.slots,clan);
   }else if(op==='claim'){
    const reward=tiers[info.tier];
    if(info.claimed||!reward.gems||body.day!==day)reject('Check your current daily benefits.',409);
    sql.prepare('INSERT OR REPLACE INTO game_clan_rewards VALUES(?,?)').run(id,day);
    w.gems=gemBalance(gemTenths(w.gems)+10*reward.gems);
    rewardDemonKeys(w,reward.keys);save(sql,id,w,now);
   }else if(op==='invite'){
    permit(rank>=1);
    const username=clean(body.player,64,1).replace(/^@/,'');
    const invitee=sql.prepare(`SELECT p.player_id id FROM game_profiles p LEFT JOIN game_discord_profiles d ON p.owner='discord:'||d.discord_id
     WHERE p.player_id=? OR d.username=? COLLATE NOCASE LIMIT 1`).get(username,username);
    if(!invitee||current(sql,invitee.id))reject('That player is unavailable.',409);
    sql.prepare('INSERT OR REPLACE INTO game_clan_invites VALUES(?,?,?)').run(clan,invitee.id,now+7*dayMs);
   }else if(['kick','role','transfer'].includes(op)){
    const target=info.members.find(m=>m.id===body.player);
    permit(rank>=2&&target&&roles.indexOf(target.role)<rank);
    if(op==='kick'){
     const departing=sql.prepare('SELECT wallet FROM game_profiles WHERE player_id=?').get(target.id);
     settleDeparture(sql,target.id,JSON.parse(departing.wallet),now);
     sql.prepare('DELETE FROM game_clan_members WHERE player=?').run(target.id);
    }else if(op==='transfer'){
     permit(rank===4&&body.confirm===mine.name);
     sql.prepare('UPDATE game_clans SET owner=? WHERE id=?').run(target.id,clan);
     sql.prepare("UPDATE game_clan_members SET role='coowner' WHERE player=?").run(id);
     sql.prepare("UPDATE game_clan_members SET role='owner' WHERE player=?").run(target.id);
    }else{
     permit(rank>=3&&roles.includes(body.role)&&roles.indexOf(body.role)<rank);
     sql.prepare('UPDATE game_clan_members SET role=? WHERE player=?').run(body.role,target.id);
    }
   }else if(op==='remove-message'){
    permit(rank>=2&&Number.isSafeInteger(body.messageId));
    sql.prepare('DELETE FROM game_clan_chat WHERE id=? AND clan=?').run(body.messageId,clan);
   }else reject('Unknown clan action.');
   if(op==='leave'||op==='kick')syncMembers(sql,clan,now);
  }
  const joined=current(sql,id);
  const clan=joined?describe(sql,joined,id,now,true):null;
  if(clan&&op==='read'&&w.clanBonus?.tier!==clan.tier)syncMembers(sql,clan.id,now);
  const search=clean(body.q??'',40);
  const list=sql.prepare(`SELECT c.* FROM game_clans c LEFT JOIN game_clan_invites i ON c.id=i.clan AND i.player=? AND i.expires>?
   WHERE (json_extract(c.settings,'$.visibility')!='private' OR i.player IS NOT NULL OR c.id=?)
   AND instr(lower(c.name),lower(?))>0 ORDER BY i.expires DESC,c.created_at DESC LIMIT 30`).all(id,now,clan?.id??'',search);
  const me={level,power:row.collection_power||0,tower:w.kingdom?.towerLevel||1,
   elo:sql.prepare('SELECT elo FROM game_pvp_players WHERE player_id=?').get(id)?.elo||0};
  view={player:id,level,day,tiers,clan,list:list.map(item=>{
   const card=describe(sql,item,id,now);
   const missing=stats.filter(key=>me[key]<card.config[key]);
   return {...card,missing};
  })};
 }else reject('Choose Quests or Clans.');
 const updated=sql.prepare('SELECT revision,wallet FROM game_profiles WHERE player_id=?').get(id);
 if(updated.revision!==row.revision&&!(panel==='quests'&&op==='read')){
  view.wallet=JSON.parse(updated.wallet);view.saveRevision=updated.revision;
 }
 return view;
}
