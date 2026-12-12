import {one,isUuid,reject} from './game-http.mjs';
import {requireUnbanned,unbannedSql} from './ban-status.mjs';
import {seedAchievements,updateAchievements} from './progression.mjs';
import {serializeWallet} from './wallet-storage.mjs';
import {normalizeWallet} from '../web/pack-engine.js';
import {noLiferAchievement,playtimeGoalMs,playtimeHeartbeatMs} from '../web/playtime-rules.js';

export async function recordPlaytime(db,owner,body,now=Date.now()){
 if(!body||!isUuid(body.session)||!['playing','leave','idle'].includes(body.state)||Object.keys(body).some(key=>key!=='session'&&key!=='state'))
  reject('Invalid playtime check-in.');
 const {session,state}=body,active=state==='playing';
 for(let attempt=0;attempt<4;attempt++){
  const record=await one(db,'SELECT player_id,revision,wallet,banned_at,banned_until FROM game_profiles WHERE owner=?',owner);
  if(!record)reject('Open the game to start your save.',401);
  requireUnbanned(record);
  const saved=JSON.parse(record.wallet),progress=saved.achievementProgress??{};
  const complete=Object.hasOwn(saved.achievements||{},noLiferAchievement);
  const result={playtimeMs:progress.playtimeMs||0,complete,progressResetAt:saved.progressResetAt??null};
  if(complete)return result;
  const previous=saved.playtimeSession,sameSession=previous?.id===session;
  const elapsed=now-(previous?.at??now);
  const live=previous&&elapsed<=2*playtimeHeartbeatMs;
  if(elapsed<0||!active&&!sameSession||active&&(sameSession?elapsed<playtimeHeartbeatMs/2:live))return result;
  // Only adjacent check-ins from the same active page can count. The profile
  // revision also prevents concurrent requests from both claiming an interval.
  const credit=sameSession&&live&&state!=='idle'?elapsed:0;
  const playtimeMs=Math.min(playtimeGoalMs,result.playtimeMs+credit);
  progress.playtimeMs=playtimeMs;
  const where=' WHERE player_id=? AND owner=? AND revision=? AND '+unbannedSql();
  const claim=[record.player_id,owner,record.revision];
  if(playtimeMs===playtimeGoalMs){
   const wallet=normalizeWallet(saved);
   wallet.achievementProgress=progress;
   delete wallet.playtimeSession;
   const paid=wallet.achievementKeysPaid||0;
   await seedAchievements(db,record.player_id,wallet,now);
   updateAchievements(wallet,{},now);
   const {meta}=await db.prepare('UPDATE game_profiles SET wallet=?,ranking_xp=?,revision=revision+1'+where)
    .bind(serializeWallet(wallet),wallet.playerXp||0,...claim).run();
   if(meta.changes)return {...result,playtimeMs,complete:true,wallet,saveRevision:record.revision+1,
    achievementKeysReleased:(wallet.achievementKeysPaid||0)-paid};
  }else{
   const next=active?{id:session,at:now}:null;
   const {meta}=await db.prepare("UPDATE game_profiles SET wallet=json_set(wallet,'$.playtimeSession',json(?),'$.achievementProgress',json(?)),revision=revision+1"+where)
    .bind(JSON.stringify(next),JSON.stringify(progress),...claim).run();
   if(meta.changes)return {...result,playtimeMs};
  }
 }
 reject('The playtime clock is syncing. It will retry automatically.',409);
}
