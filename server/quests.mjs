import {mineWalletRate,mineTapPower,mineEarnings} from '../web/mine-economy.js';
import {playerProgress,awardPlayerXp} from '../web/player-progression.js';
import {rewardDemonKeys} from '../web/demon-keys.js';
import {gemBalance,gemTenths} from '../web/card-economy.js';
import {playtimeGoalMs} from '../web/playtime-rules.js';
import {reject} from './game-http.mjs';

export const dayMs=86400000;
const difficulties=['Easy','Normal','Hard','Harder','Insane','Demon'];
const rounds=[1,2,3,5,8,12],wins=[1,1,2,3,5,7],uses=[2,4,8,14,22,32];
const bank={};
function task(id,name,label,level,targets=rounds,available=()=>true){
 bank[id]={id,name,label,level,targets,available};
}
const building=kind=>w=>kind==='computer'?w.kingdom?.houses?.some(b=>b.computer):
 Boolean(w.kingdom?.[kind==='forge'?'forges':'gemMines']?.length);
task('time','Clockwork','Active minutes',1,[3,6,12,20,35,60],w=>playtimeGoalMs-(w.achievementProgress?.playtimeMs||0)>=6*3600000);
task('xp','Climb the ladder','Earn player XP',1,[10,25,50,90,150,250]);
task('moves','On the offensive','Take battle turns',1,[4,8,15,25,45,70]);
task('strike','First contact','Use basic attacks',1,uses);
task('pulse','Signature style','Use signature moves',1,[1,2,4,7,10,15]);
task('guard','Hold the line','Guard in battle',1,uses);
task('break','Interrupt the charge','Disrupt charged enemies',1,wins);
task('ko','Knockout streak','Defeat battle opponents',1,[1,3,6,10,16,28]);
task('campaign','Trailblazer','Win campaign battles',1,wins);
task('clean','No one left behind','Win with all four cards standing',2,wins);
task('packs','Seal breaker','Open coin packs',2,[1,3,6,10,18,30]);
task('prints','Fill the binder','Pull cards',2,[4,12,24,40,72,120]);
task('demon','Red skies','Pull Demon cards',8,[1,2,4,8,12,20]);
task('foil','Catch the light','Pull foil cards',5,[1,1,1,2,3,4]);
task('taps','Pickaxe rhythm','Tap the coin mine',3,[25,60,130,240,420,750]);
task('coins','Deep pockets','Mine coins',3,[60,180,420,900,1800,3600]);
task('drill','Practice run','Finish scored drills',3,rounds);
task('perfect','Perfect timing','Finish perfect drills',3,[1,1,1,2,3,4]);
task('faces','Stack attack','Score points in Difficulty Merge',3,[25,75,150,300,600,1200]);
task('stacks','Keeping balance','Complete scored Difficulty Merge runs',3,rounds);
task('feed','Power lunch','Feed spare cards to trainees',3,uses);
task('merge','Better together','Complete card merges',5,rounds);
task('puzzles','Brain power','Solve puzzles',5,wins);
task('minesweeper','Safe ground','Clear Minesweeper boards',5,wins);
task('nonogram','Pixel painter','Finish Nonograms',5,wins);
task('arcade','One more round','Finish scored arcade or puzzle games',5,rounds);
task('remix','Beat drop','Finish remix attempts with at least 25% progress',4,rounds);
task('clear','In sync','Clear remix levels',4,wins);
task('arena','Challenger','Win arena battles outside campaign',8,wins);
task('army','March to victory','Win Army battles',8,wins);
task('armyKills','Front lines','Defeat Army units',8,[2,5,10,18,32,50]);
task('series','Trilogy tour','Win Army series battles',8,wins,w=>Object.keys(w.armySeries||{}).length>0);
task('mana','Forge fires','Collect Mana Orbs from forges',8,[10,30,60,120,240,500],building('forge'));
task('stars','Desk job','Collect computer stars',8,rounds,building('computer'));
task('gems','Crystal cavern','Collect gems from gem mines',8,rounds,building('gem-mine'));
task('keys','Key keeper','Earn Demon Keys in puzzles or remixes',5,[1,2,3,4,6,9]);
// Each pairing is a separate two-objective challenge, independent of its difficulty.
const sets=[
 ['taps coins time xp','packs prints demon foil feed merge drill perfect faces stacks'],
 ['strike pulse guard break ko campaign clean arena','army armyKills series mana stars gems arcade'],
 ['arcade minesweeper nonogram remix clear puzzles keys','packs prints taps coins feed merge xp time'],
 ['drill faces perfect stacks','army arena campaign series ko']
];
export const questBank=Object.keys(bank).map(id=>[id]);
for(const [left,right] of sets)for(const a of left.split(' '))for(const b of right.split(' '))questBank.push([a,b]);
const elapsed=w=>w.achievementProgress?.playtimeMs||0;
function roll(w,id,start,weekly,now){
 const level=Math.max(1,playerProgress(w.playerXp).level);
 const choices=questBank.filter(ids=>ids.every(key=>bank[key].level<=level&&bank[key].available(w)));
 let seed=2166136261;
 for(const c of id+'|'+start+'|'+weekly)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};
 const used=new Set(),rate=mineWalletRate(w),tap=mineTapPower(w.mine);
 const ranks=weekly?[2,4,5]:[0,1,2,3,4,5];
 const list=ranks.map((rank,i)=>{
  const combo=weekly||rank>=2&&random()%2===0;
  const size=combo?2:1;
  let pool=choices.filter(ids=>ids.length===size&&!ids.some(x=>used.has(x)));
  if(!pool.length)pool=choices.filter(ids=>ids.length===1&&!used.has(ids[0]));
  if(!pool.length)pool=choices;
  const ids=pool[random()%pool.length];
  const goals=ids.map(key=>{
   used.add(key);
   const t=bank[key],factor=(weekly?4:1)*(ids.length===2?.6:1);
   let target=t.targets[rank]*factor;
   if(key==='coins')target*=Math.max(rate,tap*.55);
   if(key==='xp')target*=1+Math.min(1.5,level/35);
   return {key,target:Math.max(1,Math.ceil(target)),value:0};
  });
  return {rank,goals};
 });
 return {start,list,clock:elapsed(w),rolledAt:now};
}
export function syncQuests(w,id,now){
 const day=Math.floor(now/dayMs);
 const state=w.questBook??={};
 for(const period of ['daily','weekly']){
  const weekly=period==='weekly',start=weekly?day-(day+3)%7:day;
  if(state[period]?.start!==start)state[period]=roll(w,id,start,weekly,now);
  const group=state[period],time=elapsed(w);
  if(group.clock!==time){
   advance(group,{time:Math.min(Math.max(0,time-group.clock),now-start*dayMs)/60000});
   group.clock=time;
  }
 }
 return state;
}
function advance(group,events){
 for(const item of group.list)if(!item.claimed)for(const goal of item.goals){
  const amount=events[goal.key];
  if(Number.isFinite(amount)&&amount>0)goal.value=Math.min(goal.target,goal.value+amount);
 }
}
export function questStart(w,id,now){
 syncQuests(w,id,now);
 return {xp:w.playerXp||0,mine:mineEarnings(w,now),now,at:w.mine?.collectedAt,kills:w.battle?.kills||0,
  fight:w.battle?.status==='active',army:w.armyRun?.id,series:w.armyRun?.seriesKey,puzzle:w.puzzleRun?.game,opening:w.lastPull?.id};
}
export function questFinish(w,before,action,args,result={}){
 const r=result||{},e={xp:(w.playerXp||0)-before.xp};
 if(action==='mine.tap'){e.taps=r.accepted;e.coins=r.gain;}
 const pull=w.lastPull;
 if(pull&&pull.id!==before.opening&&!pull.adminTest){
  if(action==='pack.buy')e.packs=pull.opened;
  e.prints=pull.rows?.length;
  e.foil=(pull.holos?.length||0)+(pull.antimatters?.length||0);
  e.demon=pull.rows?.filter(row=>/demon/i.test(row[6])).length;
 }
 if(action==='arena.move'&&before.fight&&args.move!=='retreat'){
  const b=w.battle;
  e.moves=1;e.ko=b.kills-before.kills;
  if(['strike','pulse','guard','break'].includes(args.move))e[args.move]=1;
  if(b.status==='won'){
   e[b.campaign!=null?'campaign':'arena']=1;
   if(b.allies.every(unit=>unit.hp>0))e.clean=1;
  }
 }
 if(action==='army.finish'&&before.army&&before.army===args.id){
  e.armyKills=r.totalDefeated??r.defeated;
  if(r.status==='won'){e.army=1;if(before.series)e.series=1;}
 }
 if(action==='puzzle.finish'&&before.puzzle){e.puzzles=e.arcade=e[before.puzzle]=1;e.keys=r.demonKeys;}
 if(action==='remix.finish'&&(r.percent>=25||r.survivedSeconds>=30)){e.remix=e.arcade=1;e.clear=Number(!!r.cleared);e.keys=r.demonKeys;}
 if(action==='difficulty.finish'&&r.score>0){e.faces=r.score;e.stacks=1;}
 if(action==='drill.finish'&&r.score>0){e.drill=1;e.perfect=Number(!!r.perfect);}
 if(action==='card.merge')e.merge=w.lastMerge?.count;
 if(action==='card.feed')e.feed=r.consumed;
 if(action==='kingdom.collect')e.mana=r.earned;
 if(action==='kingdom.computer.collect')e.stars=r.earned;
 if(action==='kingdom.gem-mine.collect')e.gems=r.earned;
 for(const group of Object.values(w.questBook)){
  // An overnight collection may overlap only part of a new quest period.
  if(w.mine?.collectedAt!==before.at&&before.mine.elapsed>0){
   const fraction=Math.min(1,Math.max(0,before.now-(group.rolledAt??group.start*dayMs))/before.mine.elapsed);
   advance(group,{coins:before.mine.coins*fraction});
  }
  advance(group,e);
 }
}
function reward(rank,weekly){
 const factor=weekly?3:1;
 return {xp:[4,8,12,18,26,40][rank]*factor,gems:[1,2,3,5,8,12][rank]*factor,keys:[0,0,0,1,1,2][rank]*factor};
}
const complete=q=>q.goals.every(g=>g.value>=g.target);
export function questView(state){
 return Object.fromEntries(Object.entries(state).map(([period,group])=>{
  const weekly=period==='weekly';
  return [period,{reset:(group.start+(weekly?7:1))*dayMs,list:group.list.map((q,index)=>({
   id:period+'-'+group.start+'-'+index,rank:q.rank,difficulty:difficulties[q.rank],name:q.goals.map(g=>bank[g.key].name).join(' + '),
   claimed:!!q.claimed,ready:complete(q),reward:reward(q.rank,weekly),
   goals:q.goals.map(g=>({label:bank[g.key].label,target:g.target,value:Math.floor(g.value)}))
  }))}];
 }));
}
export function claimQuest(w,id){
 for(const [period,group] of Object.entries(w.questBook)){
  const i=group.list.findIndex((_,index)=>period+'-'+group.start+'-'+index===id);
  if(i<0)continue;
  const q=group.list[i];
  if(q.claimed||!complete(q))reject('This reward is not available.',409);
  const prize=reward(q.rank,period==='weekly');
  w.gems=gemBalance(gemTenths(w.gems)+10*prize.gems);
  rewardDemonKeys(w,prize.keys);
  awardPlayerXp(w,prize.xp);
  q.claimed=true;
  return;
 }
 reject('This quest has refreshed.',409);
}
