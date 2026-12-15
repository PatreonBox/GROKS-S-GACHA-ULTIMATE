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
 const [first,second]=goals.map(g=>g.key);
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
function roll(w,id,start,weekly,now){
 const level=Math.max(1,playerProgress(w.playerXp).level);
 const choices=questBank.filter(ids=>ids.every(key=>bank[key].level<=level&&bank[key].available(w)));
 let seed=2166136261;
 for(const c of id+'|'+start+'|'+weekly)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;};
 const used=new Set(),rate=mineWalletRate(w),tap=mineTapPower(w.mine);
 const ranks=weekly?[2,4,5]:[0,1,2,3,4,5];
 const list=ranks.map(rank=>{
  const combo=weekly||rank>=2&&random()%2===0;
  const size=combo?2:1;
  let pool=choices.filter(ids=>ids.length===size&&!ids.some(x=>used.has(x)));
  // Reserve a daily single and a themed pair for the new mechanics. Prefer
  // named combinations on the other days without excluding the original bank.
  if(!weekly&&rank===1)pool=choices.filter(ids=>ids.length===1&&featured.has(ids[0])&&!used.has(ids[0]));
  if(weekly||rank===3||combo&&random()%3!==0){
   const themed=choices.filter(ids=>stories[ids.join(' ')]&&!ids.some(x=>used.has(x)));
   const fresh=themed.filter(ids=>ids.some(x=>featured.has(x)));
   if(fresh.length&&(rank===3||weekly&&rank===2))pool=fresh;
   else if(themed.length)pool=themed;
  }
  if(!pool.length)pool=choices.filter(ids=>ids.length===1&&!used.has(ids[0]));
  if(!pool.length)pool=choices;
  const ids=pool[random()%pool.length];
  const goals=ids.map(key=>{
   used.add(key);
   const t=bank[key],factor=(weekly?4:1)*(ids.length===2?.6:1);
   let target=t.targets[rank]*factor;
   // Unique collections and single-run records cannot scale like repeat counts.
   const ceiling={tour:3,gallery:4,colors:4,rotation:8,chapters:10,creators:100};
   if(ceiling[key])target=Math.min(ceiling[key],Math.max(2,target));
   if(key==='duo')target=2;
   if(key==='peak')target=t.targets[rank]*(weekly?1.4:1);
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
  if(goal.value>=goal.target)continue;
  const amount=events[goal.key];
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
   id:period+'-'+group.start+'-'+index,rank:q.rank,difficulty:difficulties[q.rank],name:questName(q.goals),
   claimed:!!q.claimed,ready:complete(q),reward:reward(q.rank,weekly),
   goals:q.goals.map(g=>({key:g.key,label:bank[g.key].label,target:g.target,value:Math.floor(g.value),
    ...(g.key==='duo'&&g.value===1?{remaining:g.seen?.includes('saw')?'endurance':'saw'}:{})}))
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
