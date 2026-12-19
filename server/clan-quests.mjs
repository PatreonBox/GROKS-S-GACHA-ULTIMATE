import {earnGems} from '../web/card-economy.js';
import {rewardDemonKeys} from '../web/demon-keys.js';
import {gemTenths,gemBalance} from '../web/card-economy.js';
import {serializeWallet} from './wallet-storage.mjs';

export function clanNotice(sql,player,clan,kind,now){
 sql.prepare(`INSERT INTO game_notifications(player_id,kind,created_at,clan_event,clan_name,clan_ref)
  VALUES(?,'discord-key-bonus',?,?,?,?)`).run(player,now,kind,clan.name,clan.id);
}
export function broadcastClan(sql,clan,kind,detail,now,exclude=''){
 sql.prepare(`INSERT INTO game_notifications(player_id,kind,created_at,clan_event,clan_name,clan_ref,clan_detail)
  SELECT m.player,'discord-key-bonus',?,?,c.name,c.id,? FROM game_clan_members m
  JOIN game_clans c ON c.id=m.clan WHERE c.id=? AND m.player<>?`).run(now,'clan-'+kind,detail,clan,exclude);
}
const missions=[
 {field:'viral_at',event:'clan-viral',title:'Go viral',reward:{keys:30,gems:60},
  goals:[['members','Active members',8],['coins','Coins earned together',300000000000],['prints','Cards pulled',10000]]},
 {field:'relay_at',event:'clan-relay',title:'Arcade relay',reward:{keys:40,gems:80},
  goals:[['saw','Saw Run clears',2000],['suika','Level Difficulty runs with 1,200+ points',20]]},
 {field:'rhythm_at',event:'clan-rhythm',title:'Rhythm Clan',reward:{keys:100,gems:500},
  goals:[['rhythm_points','Rhythm points',50000],['rhythm_ms','Time in rhythm games',10800000],['rhythm_spent','Rhythm tokens spent',20000]]}
];
export function clanMissions(sql,clan,members){
 const row=sql.prepare('SELECT * FROM game_clan_progress WHERE clan=?').get(clan);
 return missions.map(({field,title,reward,goals},index)=>({
  title,reward,completedAt:row[field],locked:index>0&&!row[missions[index-1].field],requires:missions[index-1]?.title,
  goals:goals.map(([key,label,target])=>({label,target,value:row[field]?target:
    Math.min(target,key==='members'?members:Math.floor(row[key]))}))
 }));
}

// Called inside the transaction that added the member or committed the command.
// Award the current roster exactly once, including offline members.
export function contribute(sql,id,wallet,delta,now){
 const clan=sql.prepare(`SELECT c.id,c.name FROM game_clan_members m JOIN game_clans c ON c.id=m.clan
  WHERE m.player=? AND m.joined_at<=?`).get(id,now);
 if(!clan)return;
 const row=sql.prepare('SELECT * FROM game_clan_progress WHERE clan=?').get(clan.id);
 if(row.rhythm_at)return;
 const {field,event,reward}=missions[row.relay_at?2:row.viral_at?1:0];
 if(!row.viral_at){
  if(delta&&(delta.coins||delta.prints)){
   row.coins=Math.min(300000000000,Math.round((row.coins+(delta.coins||0))*10)/10);
   row.prints=Math.min(10000,row.prints+(delta.prints||0));
   sql.prepare('UPDATE game_clan_progress SET coins=?,prints=? WHERE clan=?').run(row.coins,row.prints,clan.id);
  }
  if(row.coins<300000000000||row.prints<10000||
   sql.prepare('SELECT count(*) n FROM game_clan_members WHERE clan=?').get(clan.id).n<8)return;
 }else if(!row.relay_at){
  if(!delta?.sawClears&&!delta?.suika)return;
  row.saw=Math.min(2000,row.saw+(delta.sawClears||0));
  row.suika=Math.min(20,row.suika+(delta.suika||0));
  sql.prepare('UPDATE game_clan_progress SET saw=?,suika=? WHERE clan=?').run(row.saw,row.suika,clan.id);
  if(row.saw<2000||row.suika<20)return;
 }else{
  if(!delta?.rhythmPoints&&!delta?.rhythmMs&&!delta?.rhythmSpent)return;
  const points=Math.min(50000,row.rhythm_points+(delta.rhythmPoints||0));
  const ms=Math.min(10800000,row.rhythm_ms+(delta.rhythmMs||0));
  const spent=Math.min(20000,row.rhythm_spent+(delta.rhythmSpent||0));
  sql.prepare('UPDATE game_clan_progress SET rhythm_points=?,rhythm_ms=?,rhythm_spent=? WHERE clan=?').run(points,ms,spent,clan.id);
  if(points<50000||ms<10800000||spent<20000)return;
 }
 if(!sql.prepare(`UPDATE game_clan_progress SET ${field}=? WHERE clan=? AND ${field} IS NULL`).run(now,clan.id).changes)return;
 const members=sql.prepare(`SELECT player,wallet FROM game_clan_members m JOIN game_profiles p ON p.player_id=m.player
  WHERE clan=?`).all(clan.id);
 const save=sql.prepare('UPDATE game_profiles SET wallet=?,revision=revision+?,updated_at=? WHERE player_id=?');
 for(const member of members){
  // The triggering command already advanced its own revision. Return its new balance too.
  const inCommand=member.player===id&&!!wallet;
  const w=inCommand?wallet:JSON.parse(member.wallet);
  rewardDemonKeys(w,reward.keys);
  earnGems(w,10*reward.gems);
  save.run(serializeWallet(w),inCommand?0:1,now,member.player);
  clanNotice(sql,member.player,clan,event,now);
 }
}
