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
task('time','Clockwork','Spend active minutes in the game',1,[3,6,12,20,35,60],w=>playtimeGoalMs-(w.achievementProgress?.playtimeMs||0)>=6*3600000);
task('xp','Climb the ladder','Earn player XP',1,[10,25,50,90,150,250]);
task('moves','On the offensive','Take battle turns',1,[4,8,15,25,45,70]);
task('strike','First contact','Use basic attacks',1,uses);
task('pulse','Signature style','Use signature moves',1,[1,2,4,7,10,15]);
task('guard','Hold the line','Guard in battle',1,uses);
task('break','Interrupt the charge','Disrupt charged enemies',1,wins);
task('ko','Clear the field','Defeat battle opponents',1,[1,3,6,10,16,28]);
task('campaign','Trailblazer','Win campaign battles',1,wins);
task('clean','No one left behind','Win with all four cards standing',2,wins);
task('packs','Seal breaker','Open coin packs',2,[1,3,6,10,18,30]);
task('prints','Fill the binder','Pull cards',2,[4,12,24,40,72,120]);
task('demon','Red skies','Pull Demon cards',8,[1,2,4,8,12,20]);
task('foil','Catch the light','Pull foil cards',5,[1,1,1,2,3,4]);
task('taps','Pickaxe rhythm','Tap the coin mine',3,[25,60,130,240,420,750]);
task('coins','Deep pockets','Mine coins',3,[60,180,420,900,1800,3600]);
task('drill','Practice run','Score in Saw Run or Portal of Confusion',3,rounds);
task('perfect','Perfect timing','Hit perfect sections in Saw Run or Portal of Confusion',3,[1,1,1,2,3,4]);
task('faces','Stack attack','Score points in Level Difficulty',3,[25,75,150,300,600,1200]);
task('stacks','Keeping balance','Complete scored Level Difficulty runs',3,rounds);
task('feed','Power lunch','Feed spare cards to trainees',3,uses);
task('merge','Better together','Complete card merges',5,rounds);
task('puzzles','Brain power','Solve Minesweeper or Nonogram boards',5,wins);
task('minesweeper','Safe ground','Clear Minesweeper boards',5,wins);
task('nonogram','Pixel painter','Finish Nonograms',5,wins);
task('arcade','One more round','Solve a puzzle or reach 25% in Geometry Dash',5,rounds);
task('remix','Beat drop','Reach 25% in Geometry Dash or last 30s in Endless',4,rounds);
task('clear','In sync','Finish Geometry Dash levels',4,wins);
task('arena','Challenger','Win Arena battles (outside Campaign)',8,wins);
task('army','March to victory','Win Army battles',8,wins);
task('armyKills','Front lines','Defeat Army units',8,[2,5,10,18,32,50]);
task('series','Trilogy tour','Win Army series battles',8,wins,w=>Object.keys(w.armySeries||{}).length>0);
task('mana','Forge fires','Collect Mana Orbs from forges',8,[10,30,60,120,240,500],building('forge'));
task('stars','Desk job','Collect computer stars',8,rounds,building('computer'));
task('gems','Crystal cavern','Collect gems from gem mines',8,rounds,building('gem-mine'));
task('keys','Key keeper','Earn Demon Keys in puzzles or remixes',5,[1,2,3,4,6,9]);
// New challenges use verified outcomes, including a best run, a sequence of
// consecutive battle turns, and distinct finds rather than lifetime totals.
const originalKeys=new Set(Object.keys(bank));
task('counter','One-two punch','Guard, then use a basic attack on the very next turn',1,[1,1,2,3,4,6]);
task('closer','Grand finale','Win on a turn you use a signature move',2,[1,1,1,2,3,4]);
task('rainbow','Spectrum squad','Win with at least 3 different card difficulties on your team',3,wins);
task('creators','Meet the makers','Pull cards from different creators',2,[3,7,12,20,32,50]);
task('colors','Color wheel','Pull different card difficulties',2,[2,2,3,3,4,4]);
task('constellation','Written in the stars','Collect stars from non-Platformer card pulls',2,[6,15,30,65,120,200]);
task('peak','One tall order','Reach this score in one Level Difficulty run',3,[15,35,60,100,160,250]);
task('rotation','Passing the torch','Score in Saw Run or Portal with different cards',3,[2,2,3,4,5,6]);
task('precision','Thread the needle','Score at least 3 clears with 90% accuracy or better in a drill',3,[1,1,1,2,3,4]);
task('duo','Two worlds','Score in both Saw Run and Portal of Confusion',3);
task('tour','World tour','Reach 25% on different Geometry Dash levels',4,[1,2,2,2,3,3]);
task('halfway','Over the hill','Reach halfway in a Geometry Dash level',4,wins);
task('unmarked','No flags attached','Clear Minesweeper without placing a flag',5,[1,1,1,2,2,3]);
task('gallery','Pocket gallery','Solve Nonograms from different art collections',5,[1,2,2,3,3,4]);
task('chapters','Blaze a trail','Win different Army stages',8,[1,2,2,3,4,6]);
const featured=new Set(Object.keys(bank).filter(key=>!originalKeys.has(key)));

// Give cross-mode challenges a shared theme. Older rolls keep their exact goals.
const stories={
 'counter pulse':'Block, strike, shine','counter clean':'Perfect defense','closer guard':'The patient finisher',
 'rainbow colors':'Squad in technicolor','creators feed':'Talent scout','colors merge':'Mix and match',
 'constellation taps':'Strike gold','creators constellation':'Star-studded lineup','creators rotation':'Open auditions',
 'peak colors':'Face to face','duo peak':'Training triathlon','precision closer':'The finishing touch',
 'rotation rainbow':'The all-star team','precision unmarked':'No room for error','unmarked gallery':'Read between the lines',
 'tour gallery':'Postcards from afar','halfway precision':'Find your rhythm','chapters tour':'Across two worlds',
 'chapters clean':'Bring them home','rainbow army':'Flying colors','gallery stars':'Desktop artist',
 'puzzles packs':'Crack the safe','perfect arena':'From practice to podium','pulse army':'Lead the charge',
 'taps faces':'Rock and roll','minesweeper taps':'Mine over matter','nonogram prints':'Art collector',
 'drill campaign':'Proving ground','coins packs':'From mine to binder','strike army':'First wave',
 'clear merge':'Dash and fuse','guard armyKills':'Castle defense','keys packs':'Lock and key',
 'taps drill':'Keep the beat','puzzles merge':'The missing piece','faces ko':'Topple the tower'
};
const pairs=Object.keys(stories).map(key=>key.split(' '));
function questName(goals){
 const [first,second]=goals.map(g=>g.key).filter(key=>key!=='activeDays');
 if(!second)return bank[first].name;
 return stories[first+' '+second]||bank[first].name+' · '+bank[second].name;
}
// Each pairing is a separate two-objective challenge, independent of its difficulty.
const sets=[
 ['taps coins time xp','packs prints demon foil feed merge drill perfect faces stacks'],
 ['strike pulse guard break ko campaign clean arena','army armyKills series mana stars gems arcade'],
 ['arcade minesweeper nonogram remix clear puzzles keys','packs prints taps coins feed merge xp time'],
 ['drill faces perfect stacks','army arena campaign series ko']
];
export const questBank=Object.keys(bank).map(id=>[id]).concat(pairs);
for(const [left,right] of sets)for(const a of left.split(' '))for(const b of right.split(' '))if(!stories[a+' '+b])questBank.push([a,b]);
const elapsed=w=>w.achievementProgress?.playtimeMs||0;
export const dailyLimit=8,weeklyLimit=2,refreshMs=6*3600000;
const dailySlots=5;
const complete=q=>q.goals.every(g=>g.value>=g.target);
const limitFor=weekly=>weekly?weeklyLimit:dailyLimit;
const levelOf=w=>Math.max(1,playerProgress(w.playerXp).level);
const capReached=group=>group.claimed>=limitFor(group.weekly);
const questId=(group,q,index)=>(group.weekly?'weekly':'daily')+'-'+group.start+'-'+(q.serial??index);
function seedFor(id,start,weekly){
 let seed=2166136261;
 for(const c of id+'|'+start+'|'+weekly)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 return seed>>>0;
}
function pick(group,pool){
 let seed=group.seed||1;
 seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;group.seed=seed>>>0;
 return pool[group.seed%pool.length];
}
const ceilings={tour:3,gallery:4,colors:4,rotation:8,chapters:10,creators:100};
function targetFor(w,key,rank,multiplier){
 let target=bank[key].targets[rank]*multiplier;
 if(ceilings[key])target=Math.min(ceilings[key],Math.max(2,target));
 if(key==='duo')target=2;
 if(key==='peak')target=bank[key].targets[rank]*(multiplier>1?1.4:1);
 if(key==='coins')target*=Math.max(mineWalletRate(w),mineTapPower(w.mine)*.55);
 if(key==='xp')target*=1+Math.min(1.5,levelOf(w)/35);
 return Math.max(1,Math.ceil(target));
}
function eligible(w,keys){
 const level=levelOf(w);
 return keys.every(key=>bank[key].level<=level&&bank[key].available(w));
}
function newDaily(w,group,rank,now,previous){
 const active=group.list.filter(q=>!q.claimed);
 if(previous)active.push(previous);
 if(group.reserve)active.push(group.reserve);
 const used=new Set(active.flatMap(q=>q.goals.map(g=>g.key)));
 const choices=questBank.filter(keys=>!keys.some(key=>used.has(key))&&eligible(w,keys));
 const singles=choices.filter(keys=>keys.length===1);
 const combos=choices.filter(keys=>keys.length===2);
 let pool=singles;
 if(rank===1)pool=singles.filter(([key])=>featured.has(key));
 if(rank>=2&&combos.length&&(rank>=3||pick(group,[false,true]))){
  const themed=combos.filter(keys=>stories[keys.join(' ')]);
  pool=themed.length&&pick(group,[true,true,false])?themed:combos;
 }
 if(!pool.length)pool=singles.length?singles:choices;
 // A low-level player can run short of unused tasks. Never repeat the
 // outgoing objective, even when the rest of the board uses every other key.
 if(!pool.length)pool=questBank.filter(keys=>keys.length===1&&eligible(w,keys)&&!previous?.goals.some(g=>g.key===keys[0]));
 const ids=pick(group,pool);
 const goals=ids.map(key=>({key,target:targetFor(w,key,rank,ids.length===2?.6:1),value:0}));
 return {rank,goals,serial:group.next++,started:now};
}

// Weekly totals are cumulative. Avoid one-run records, finite collections
// and milestones a veteran account can no longer earn.
const expeditions=[
 ['Hold the capital','moves',115,185,'ko',40,65],
 ['Break the siege','strike',60,96,'campaign',15,24],
 ['Guardians of the gate','guard',22,35,'pulse',24,40],
 ['Cover to cover','packs',55,90,'prints',240,400],
 ['Training camp','drill',24,40,'perfect',38,65],
 ['Face factory','faces',3200,5600,'stacks',15,24],
 ['Gold rush','taps',1800,3000,'coins',14400,25200],
 ['Beyond the drop','remix',24,40,'halfway',10,18],
 ['The puzzle vault','nonogram',9,15,'minesweeper',8,13],
 ['Behind enemy lines','army',15,24,'armyKills',100,180],
 ['Road to glory','arena',14,22,'ko',60,100],
 ['Demon hunter','demon',15,25,'packs',50,85]
];
function activeDays(group,rank,now){
 const remaining=group.start+7-Math.floor(now/dayMs);
 return {key:'activeDays',target:Math.max(1,Math.min(remaining,rank===5?6:5)),value:0};
}
function newWeek(w,group,now){
 const pool=expeditions.filter(([,a,,,b])=>eligible(w,[a,b]));
 const used=new Set();
 for(const rank of [4,pick(group,[4,5]),5]){
  const distinct=pool.filter(([,a,,,b])=>!used.has(a)&&!used.has(b));
  const entry=pick(group,distinct.length?distinct:pool);
  pool.splice(pool.indexOf(entry),1);
  const goals=[1,4].map(i=>{
   const key=entry[i];used.add(key);
   const total=entry[i+(rank===5?2:1)];
   const target=key==='coins'?Math.ceil(total*Math.max(mineWalletRate(w),mineTapPower(w.mine)*.55)):total;
   return {key,target:Math.max(1,target),value:0};
  });
  goals.push(activeDays(group,rank,now));
  group.list.push({title:entry[0],serial:group.next++,rank,goals});
 }
}
function dailyRank(group){
 const used=new Set(group.list.map(q=>q.rank));
 const missing=[0,1,2,3,4,5].filter(rank=>!used.has(rank));
 return pick(group,missing.length?missing:[0,1,2,3,4,5]);
}
function makeBoard(w,id,start,weekly,now,old){
 const group={format:2,weekly,start,seed:seedFor(id,start,weekly),next:0,claimed:0,list:[],
  clock:elapsed(w),rolledAt:now,level:levelOf(w)};
 if(old){
  // Retain IDs, counters and earned rewards. A sixth unfinished daily
  // stays in reserve until the first slot opens, even if already complete.
  group.clock=old.clock??group.clock;
  group.rolledAt=old.rolledAt??group.rolledAt;
  group.next=old.list.length;
  group.claimed=Math.min(limitFor(weekly),old.list.filter(q=>q.claimed).length);
  const previous=old.list.map((q,serial)=>({...q,serial}));
  if(weekly){
   group.list=previous.map((q,i)=>{
    q.rank=Math.max(q.rank,i===2?5:4);
    if(!q.claimed&&!complete(q)&&!capReached(group)){
     for(const g of q.goals)g.target=Math.max(g.target,targetFor(w,g.key,q.rank,5));
     q.goals.push(activeDays(group,q.rank,now));
    }
    return q;
   });
  }else{
   const pending=previous.filter(q=>!q.claimed);
   if(pending.length>dailySlots){
    const priority=q=>q.goals.reduce((n,g)=>n+g.value/g.target,0)/q.goals.length;
    const last=pending.reduce((a,b)=>priority(a)<priority(b)?a:b);
    group.reserve=last;
    pending.splice(pending.indexOf(last),1);
   }
   group.list=pending;
   while(group.list.length<Math.min(dailySlots,dailyLimit-group.claimed)){
    group.list.push(newDaily(w,group,dailyRank(group),now));
   }
  }
 }else if(weekly)newWeek(w,group,now);
 else{
  for(const rank of [0,1,pick(group,[2,3]),4,5])group.list.push(newDaily(w,group,rank,now));
 }
 return group;
}
export function syncQuests(w,id,now){
 const day=Math.floor(now/dayMs);
 const state=w.questBook??={};
 for(const period of ['daily','weekly']){
  const weekly=period==='weekly',start=weekly?day-(day+3)%7:day;
  const prior=state[period];
  if(prior?.start!==start||prior.format!==2){
   state[period]=makeBoard(w,id,start,weekly,now,prior?.start===start?prior:null);
  }
  const group=state[period],time=elapsed(w);
  if(!weekly&&group.refreshAt==null){
   // Migrate per-slot timers once. The latest use also carries across midnight.
   const until=prior?.refreshAt??Math.max(0,...(prior?.list??[]).map(q=>q.refreshAt||0),prior?.reserve?.refreshAt||0);
   group.refreshAt=until>now?until:0;
   for(const q of group.list)delete q.refreshAt;
   if(group.reserve)delete group.reserve.refreshAt;
  }
  group.level=playerProgress(w.playerXp).level;
  if(group.clock!==time){
   advance(group,{time:Math.min(Math.max(0,time-group.clock),now-start*dayMs)/60000});
   group.clock=time;
  }
 }
 return state;
}
function advance(group,events,collection){
 if(capReached(group))return;
 for(const item of group.list)if(!item.claimed)for(const goal of item.goals){
  if(goal.value>=goal.target)continue;
  let amount=events[goal.key];
  if(collection&&goal.key==='coins'){
   const active=Math.max(0,collection.now-(item.started??group.rolledAt));
   amount*=Math.min(1,active/collection.mine.elapsed);
  }
  if(goal.key==='counter'&&events.turn){
   const {id,seq,move}=events.turn;
   if(move==='strike'&&goal.guard?.id===id&&goal.guard?.seq===seq-1)goal.value++;
   if(move==='guard')goal.guard={id,seq};
   else delete goal.guard;
   continue;
  }
  if(Array.isArray(amount)){
   const seen=new Set(goal.seen);
   for(const value of amount){
    if(value!==undefined&&value!==null&&value!=='')seen.add(value);
    if(seen.size>=goal.target)break;
   }
   goal.value=seen.size;
   if(goal.value===goal.target)delete goal.seen;
   else goal.seen=[...seen];
   continue;
  }
  if(goal.key==='peak'&&Number.isFinite(amount)){
   goal.value=Math.min(goal.target,Math.max(goal.value,amount));continue;
  }
  if(Number.isFinite(amount)&&amount>0)goal.value=Math.min(goal.target,goal.value+amount);
 }
}
export function questStart(w,id,now){
 syncQuests(w,id,now);
 return {xp:w.playerXp||0,mine:mineEarnings(w,now),now,at:w.mine?.collectedAt,kills:w.battle?.kills||0,
  fight:w.battle?.status==='active',army:w.armyRun?.id,series:w.armyRun?.seriesKey,
  stage:w.armyRun&&JSON.stringify([w.armyRun.seriesKey||w.armyRun.map,w.armyRun.tier,w.armyRun.chapter]),
  puzzle:w.puzzleRun?.game,category:w.puzzleRun?.category,level:w.remixRun?.id,opening:w.lastPull?.id};
}
export function questFinish(w,before,action,args,result={}){
 const r=result||{},e={xp:(w.playerXp||0)-before.xp};
 if(action==='mine.tap'){e.taps=r.accepted;e.coins=r.gain;}
 const pull=w.lastPull;
 if(pull&&pull.id!==before.opening&&!pull.adminTest){
  if(action==='pack.buy')e.packs=pull.opened;
  const rows=pull.rows||[];
  e.prints=rows.length;
  e.creators=rows.map(row=>String(row[2]??'').trim().toLowerCase());
  e.colors=rows.map(row=>row[6]);
  e.constellation=rows.reduce((total,row)=>total+(row[8]==='Platformer'?0:Number(row[7])||0),0);
  e.foil=(pull.holos?.length||0)+(pull.antimatters?.length||0);
  e.demon=pull.rows?.filter(row=>/demon/i.test(row[6])).length;
 }
 if(action==='arena.move'&&before.fight&&args.move!=='retreat'){
  const b=w.battle;
  e.turn={id:b.id,seq:b.seq,move:args.move};
  e.moves=1;e.ko=b.kills-before.kills;
  if(['strike','pulse','guard','break'].includes(args.move))e[args.move]=1;
  if(b.status==='won'){
   e[b.campaign!=null?'campaign':'arena']=1;
   if(b.allies.length===4&&b.allies.every(unit=>unit.hp>0))e.clean=1;
   if(args.move==='pulse')e.closer=1;
   if(new Set(b.allies.map(unit=>unit.difficulty).filter(Boolean)).size>=3)e.rainbow=1;
  }
 }
 if(action==='army.finish'&&before.army&&before.army===args.id){
  e.armyKills=r.totalDefeated??r.defeated;
  if(r.status==='won'){e.army=1;e.chapters=[before.stage];if(before.series)e.series=1;}
 }
 if(action==='puzzle.finish'&&before.puzzle){
  e.puzzles=e.arcade=e[before.puzzle]=1;e.keys=r.demonKeys;
  if(before.puzzle==='nonogram')e.gallery=[before.category];
  if(before.puzzle==='minesweeper'&&Array.isArray(args.answer)&&args.answer.length&&args.answer.every(move=>move%2===0))e.unmarked=1;
 }
 if(action==='remix.finish'&&(r.percent>=25||r.survivedSeconds>=30)){
  e.remix=e.arcade=1;e.clear=Number(!!r.cleared);e.keys=r.demonKeys;
  if(r.percent>=25)e.tour=[before.level];
  if(r.percent>=50)e.halfway=1;
 }
 if(action==='difficulty.finish'&&r.score>0){e.peak=e.faces=r.score;e.stacks=1;}
 if(action==='drill.finish'&&r.score>0){
  e.drill=1;e.perfect=r.perfect;e.rotation=[r.id];e.duo=[r.kind];
  if(r.score>=3&&r.accuracy>=90)e.precision=1;
 }
 if(action==='card.merge')e.merge=w.lastMerge?.count;
 if(action==='card.feed')e.feed=r.consumed;
 if(action==='kingdom.collect')e.mana=r.earned;
 if(action==='kingdom.computer.collect')e.stars=r.earned;
 if(action==='kingdom.gem-mine.collect')e.gems=r.earned;
 if(e.taps||e.prints||e.moves||e.armyKills||e.army||e.arcade||e.stacks||e.drill||e.merge||e.feed||e.mana||e.stars||e.gems)
  e.activeDays=[Math.floor(before.now/dayMs)];
 for(const group of Object.values(w.questBook)){
  // An overnight collection may overlap only part of a new quest period.
  if(w.mine?.collectedAt!==before.at&&before.mine.elapsed>0){
   advance(group,{coins:before.mine.coins},before);
  }
  advance(group,e);
 }
}
// Scale the doubled daily XP and base diamonds by 1% per level, up to 40%.
// A weekly pays ten whole daily rewards at the same level. Keys stay fixed.
const levelBonus=level=>Math.min(40,Math.max(0,level-1));
export function questReward(rank,weekly,level=1){
 const percent=100+levelBonus(level),factor=weekly?10:1;
 const xp=Math.round([8,16,24,36,52,80][rank]*percent/100);
 const tenths=Math.round([1,2,3,5,8,12][rank]*percent/10);
 const keys=weekly?(rank===5?80:50):[3,4,5,8,10,15][rank];
 return {xp:xp*factor,gems:gemBalance(tenths*factor),keys};
}
export function questView(state){
 return Object.fromEntries(Object.entries(state).map(([period,group])=>{
  const weekly=period==='weekly',capped=capReached(group);
  return [period,{reset:(group.start+(weekly?7:1))*dayMs,limit:limitFor(weekly),
   ...(!weekly?{refreshAt:group.refreshAt}:{}),
   claimed:group.claimed,level:group.level,bonus:levelBonus(group.level),list:group.list.map((q,index)=>({
    id:questId(group,q,index),rank:q.rank,difficulty:difficulties[q.rank],name:q.title||questName(q.goals),
    claimed:!!q.claimed,locked:!q.claimed&&capped,ready:complete(q)&&(!capped||!!q.claimed),
    reward:q.paid||questReward(q.rank,weekly,group.level),
    ...(!weekly&&!q.claimed&&!complete(q)&&!capped?{refreshAt:group.refreshAt}:{}),
    goals:q.goals.map(g=>({key:g.key,label:g.key==='activeDays'?'Play on different days':bank[g.key].label,
     target:g.target,value:Math.floor(g.value),
     ...(g.key==='duo'&&g.value===1?{remaining:g.seen?.includes('saw')?'endurance':'saw'}:{})}))
   }))}];
 }));
}
function findQuest(w,id,now){
 for(const group of Object.values(w.questBook)){
  const index=group.list.findIndex((q,i)=>questId(group,q,i)===id);
  if(index<0)continue;
  if(now>=(group.start+(group.weekly?7:1))*dayMs)break;
  if(capReached(group))reject(group.weekly?'Weekly limit reached.':'Daily limit reached.',409);
  const q=group.list[index];
  if(q.claimed)reject('This quest has already been claimed.',409);
  return {group,index,q};
 }
 reject('This quest has refreshed.',409);
}
export function refreshQuest(w,id,now=Date.now()){
 const {group,index,q}=findQuest(w,id,now);
 if(group.weekly)reject('Only daily quests can be refreshed.',409);
 if(complete(q))reject('Collect this reward instead.',409);
 if(group.refreshAt>now)reject('Daily refresh is still on cooldown.',409);
 group.list[index]=newDaily(w,group,q.rank,now,q);
 group.refreshAt=now+refreshMs;
}
export function claimQuest(w,id,now=Date.now()){
 const {group,index,q}=findQuest(w,id,now);
 if(!complete(q))reject('This reward is not available.',409);
 const prize=questReward(q.rank,group.weekly,levelOf(w));
 w.gems=gemBalance(gemTenths(w.gems)+gemTenths(prize.gems));
 rewardDemonKeys(w,prize.keys);
 awardPlayerXp(w,prize.xp);
 q.claimed=true;q.paid=prize;
 for(const board of Object.values(w.questBook))board.level=playerProgress(w.playerXp).level;
 group.claimed++;
 if(!group.weekly&&group.reserve){
  group.list[index]=group.reserve;delete group.reserve;
 }else if(!group.weekly&&group.claimed+group.list.filter(item=>!item.claimed).length<dailyLimit){
  group.list[index]=newDaily(w,group,dailyRank(group),now,q);
 }
 return prize;
}
