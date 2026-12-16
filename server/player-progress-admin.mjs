import {reject} from './game-http.mjs';
import {seedAchievements,updateAchievements} from './progression.mjs';
import {initDemonKeys,releaseAchievementKeys} from '../web/demon-keys.js';
import {campaignStages,medalCount,settleCampaignClear,configureCampaignBattle,campaignKnockoutCoins} from '../web/campaign.js';
import {arenaSetup,creditArenaProgress} from '../web/game-rules.js';
import {arenaPlayerXp,makeBattle} from '../web/battle-engine.js';
import {earnCoins,roundCoins} from '../web/coin-economy.js';
import {mineLevelCap,mineMachines,mineState,settleMine} from '../web/mine-economy.js';
import {armySeries,findArmySeries} from '../web/army-trilogy.js';

const mastered=(w,s)=>medalCount(w.campaign?.[s.id])===3;
const cleared=w=>campaignStages.filter(s=>w.campaign?.[s.id]).length;
const trilogyCount=w=>armySeries.filter(s=>(w.armySeries?.[s.key]&7)===7).length;
export const progressActions=['campaign','campaignThrough','army','armyChapter','mine'];
export function progressView(w){
 return {mana:w.kingdom?.mana||0,gems:w.gems||0,campaign:cleared(w),
  mastered:campaignStages.filter(s=>mastered(w,s)).map(s=>s.number),
  army:trilogyCount(w),trilogies:Object.fromEntries(armySeries.map(s=>[s.key,w.armySeries?.[s.key]||0])),
  machines:Object.fromEntries(mineMachines.map(m=>[m.id,w.mine?.machines?.[m.id]||0]))};
}
export function progressTarget({action,machine,series}){
 return action==='mine'?machine:action==='armyChapter'?series:null;
}
export function validateProgress(body){
 const {action,amount,machine,series}=body;
 if(!Number.isSafeInteger(amount)||amount<0)reject('Choose a whole number.');
 if(action==='mine'&&(!mineMachines.some(m=>m.id===machine)&&machine!=='all'||amount>mineLevelCap))
  reject('Choose a mine machine and a value up to '+mineLevelCap+'.');
 if(action==='army'&&amount>armySeries.length)reject('Choose up to '+armySeries.length+' trilogies.');
 if(action==='armyChapter'&&(!findArmySeries(series)||amount>3))reject('Choose a trilogy and 0–3 chapters.');
 if(action.startsWith('campaign')&&(amount<1||amount>campaignStages.length))reject('Choose an existing campaign stage.');
}

// The selector uses visible stage numbers. Old saves have non-sequential IDs.
// Use the normal campaign reward schedule with the midpoint bounty roll.
async function grantStage(w,stage,getPool,now){
 if(mastered(w,stage))return false;
 const prior=w.campaign?.[stage.id];
 const {enemies}=await arenaSetup({campaign:true,tier:stage.id},getPool);
 if(enemies.some(row=>!row))reject('Could not load this campaign stage.',409);
 const battle=makeBattle([],enemies,stage.tier,()=>.5,{},{},{campaign:true});
 configureCampaignBattle(battle,stage.id);
 battle.status='won';battle.seq=stage.turns;
 // A prior win is only eligible for its outstanding mastery prize.
 if(!prior)for(const unit of battle.enemies){
  unit.hp=0;
  battle.earned=roundCoins(battle.earned+earnCoins(w,campaignKnockoutCoins(battle,unit)));
  battle.kills++;
 }
 const previousXp=prior?arenaPlayerXp(battle):0;
 settleCampaignClear(w,battle,4);
 creditArenaProgress(w,battle,previousXp);
 updateAchievements(w,prior?{}:{wins:1,events:{knockouts:battle.kills,demonWins:Number(stage.tier>=6),fullSquadWins:1}},now);
 return true;
}
function setChapters(w,key,mask){
 const previous=w.armySeries?.[key]||0;
 // Retain paid flags if an owner lowers progress. Replaying those chapters
 // still pays the normal battle reward, without another first-clear bonus.
 if(previous&~mask){
  w.armyPaidChapters??={};
  w.armyPaidChapters[key]=(w.armyPaidChapters[key]||0)|previous;
 }
 w.armySeries??={};
 if(mask)w.armySeries[key]=mask;else delete w.armySeries[key];
}
export async function changeProgress(db,id,w,body,now,getPool){
 const {action,amount,machine,series}=body;
 if(w.pending)reject('Wait for the player to finish opening their pack.',409);
 if(action.startsWith('army')&&w.armyRun)reject('Wait for the player to finish their Army battle.',409);
 if(action.startsWith('campaign')&&w.battle?.status==='active')reject('Wait for the player to finish their battle.',409);
 initDemonKeys(w);
 const target=progressTarget(body),before={coins:w.coins,gems:w.gems,keys:w.demonKeys,xp:(w.playerXp||0)+(w.tutorial?.pendingXp||0)};
 await seedAchievements(db,id,w,now);
 let previous,value,awarded=0;
 if(action==='mine'){
  settleMine(w,now);
  const mine=mineState(w,now);
  previous={...mine.machines};
  for(const m of mineMachines)if(machine==='all'||machine===m.id)mine.machines[m.id]=amount;
  value={...mine.machines};
 }else if(action==='armyChapter'){
  previous=w.armySeries?.[series]||0;
  value=(1<<amount)-1;
  setChapters(w,series,value);
 }else if(action==='army'){
  previous=trilogyCount(w);
  let delta=amount-previous;
  for(const s of delta>0?armySeries:[...armySeries].reverse()){
   if(!delta)break;
   const done=(w.armySeries?.[s.key]&7)===7;
   if(delta>0&&!done){setChapters(w,s.key,7);delta--;}
   else if(delta<0&&done){setChapters(w,s.key,0);delta++;}
  }
  value=trilogyCount(w);
 }else{
  const stages=action==='campaignThrough'?campaignStages.slice(0,amount):[campaignStages[amount-1]];
  previous=cleared(w);
  for(const stage of stages)if(await grantStage(w,stage,getPool,now))awarded++;
  value=cleared(w);
 }
 updateAchievements(w,{},now);
 releaseAchievementKeys(w);
 return {amount,target,previous,value,awarded,
  rewards:{coins:roundCoins(w.coins-before.coins),gems:roundCoins(w.gems-before.gems),keys:w.demonKeys-before.keys,
   xp:(w.playerXp||0)+(w.tutorial?.pendingXp||0)-before.xp}};
}
