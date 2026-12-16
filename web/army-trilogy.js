import {earnGems} from './card-economy.js';
import {gameCommand} from './game-client.js';
import {armyFrame,armySpeed,armyTacticsVersion,draftRivals,makeArmyBattle,mixedSquad,stepArmy} from './army-battle.js';
import {armyEncounterVersion,cardStrengthVersion,encounterAbility,equipEncounterAbility} from './army-encounters.js';
import {seededRandom} from './game-replay.js';
import {payout} from './battle-engine.js';
import {difficulties} from './pack-engine.js';
import {bandFor,gemTenths,gemBalance} from './card-economy.js';
import {armyStrength} from './army-series-strength.js';
import {seriesData} from './army-series-data.js';
import {earnCoins,coinReward} from './coin-economy.js';
import {rewardDemonKeys} from './demon-keys.js';

export const armySignatureVersion=2;
export const armyRewardVersion=2;
export {armyEncounterVersion};
const armyCoins=(coins,version)=>version>=1?coinReward(coins):coins;
export const armyChapters=[
 {name:'Vanguard',count:4,hp:.76,power:.64,coins:.72,bonus:1,gems:1},
 {name:'Siege Line',count:7,hp:.92,power:.86,coins:.92,bonus:2,gems:2},
 {name:'Last Stand',count:10,hp:1.06,power:1.03,coins:1.15,bonus:3,gems:4}
];

export function chapterCleared(wallet,tier,chapter){
 return Boolean((wallet?.armyTrilogy?.[tier]||0)&(1<<chapter));
}
export function chapterUnlocked(wallet,tier,chapter){
 return Boolean(armyChapters[chapter])&&(chapter===0||chapterCleared(wallet,tier,chapter-1));
}
export const chapterGems=(tier,chapter)=>armyChapters[chapter].gems*(1+Math.floor((tier-1)/2));
export const trilogyStageKeys=(tier,chapter)=>1+Math.floor(tier/3)+chapter;

const tactics={
 rush:{name:'Rush line',description:'Rivals close the gap faster.',apply:u=>{u.speed*=1.24}},
 ward:{name:'Shield line',description:'Rivals deploy with a shield.',apply:u=>{u.shield=Math.round(u.maxHp*.20)}},
 volley:{name:'Long range',description:'Ranged rivals fire from farther back.',apply:u=>{if(u.style==='Ranged')u.reach*=1.23}},
 burst:{name:'Quick casts',description:'Rivals ready their first signatures sooner.',apply:u=>{u.ready*=.60}},
 heavy:{name:'Heavy guard',description:'Rivals trade speed for a starting shield.',apply:(u,cardStrength)=>{
  if(cardStrength)u.shield=Math.round(u.maxHp*.14);else u.maxHp=Math.round(u.maxHp*1.14);
  u.speed*=.85;
 }},
 captain:{name:'Captain’s guard',description:'The captain starts with a large shield and an early signature.',apply:u=>{if(u.captain){u.shield=Math.round(u.maxHp*.31);u.ready*=.55}}}
};
const tacticCycle=Object.values(tactics);
const themed={apocalyptic:['rush','burst','captain'],technology:['volley','ward','burst'],rgb:['burst','heavy','volley'],
 'rgb-ii':['heavy','ward','volley'],riot:['ward','rush','captain'],atomic:['volley','burst','captain'],
 frostbite:['ward','volley','heavy'],ocular:['volley','rush','captain'],crazy:['rush','heavy','burst'],
 altergame:['ward','rush','volley'],dorabaebasic:['rush','volley','ward'],xyz:['volley','ward','rush']};
export const armySeries=seriesData.map(([key,name,group,map,backdrop,rows],index)=>{
 const stages=rows.map(([id,title,creator,difficulty,stars,length,rank,grade,note,benchmark],i)=>{
  const tier=Math.max(1,difficulties.indexOf(difficulty));
  const legacyTactic=tactics[themed[key]?.[i]]||tacticCycle[(index*5+i)%tacticCycle.length];
  const ability=encounterAbility(id);
  return {row:[id,title,creator,0,null,null,difficulty,stars,length,0,rank,grade],name:title,tier,note,benchmark,
   count:armyChapters[i].count,tactic:ability||legacyTactic,legacyTactic,ability};
 });
 return {key,name,group,map,backdrop,stages,tier:Math.max(...stages.map(s=>s.tier))};
});
armySeries.sort((a,b)=>armyStrength[a.key]-armyStrength[b.key]||a.name.localeCompare(b.name));
const easiestPower=armyStrength[armySeries[0].key],hardestPower=armyStrength[armySeries.at(-1).key];
for(const [i,series] of armySeries.entries()){
 const power=armyStrength[series.key];
 const fraction=Math.max(0,Math.min(1,Math.log(power/easiestPower)/Math.log(hardestPower/easiestPower)));
 const tier=Math.min(10,Math.max(1,Math.round(Math.log2(power/830))));
 series.challenge={order:i+1,power,tier,fraction};
}
const seriesByKey=new Map(armySeries.map(series=>[series.key,series]));
export const findArmySeries=key=>seriesByKey.get(key);
export const seriesCleared=(wallet,key,chapter)=>Boolean((wallet?.armySeries?.[key]||0)&(1<<chapter));
export const seriesUnlocked=(wallet,key,chapter)=>Boolean(findArmySeries(key)?.stages[chapter])&&
 (chapter===0||seriesCleared(wallet,key,chapter-1));
// The entire three-chapter first-clear key budget includes the finale bonus.
export const seriesKeyBudget=series=>4+Math.round(11*series.challenge.fraction);
export function seriesStageKeys(series,chapter,version=armyRewardVersion){
 if(version<2)return trilogyStageKeys(series.stages[chapter].tier,chapter);
 const budget=seriesKeyBudget(series),steps=[[9],[7,14],[6,11]][chapter];
 return 1+steps.filter(minimum=>budget>=minimum).length;
}
export function seriesStageGems(series,chapter,version=armyRewardVersion){
 if(version<2)return chapterGems(series.stages[chapter].tier,chapter);
 return [1,2,3][chapter]+Math.round(series.challenge.fraction*[3,4,6][chapter]);
}
export function seriesFinaleReward(series,tacticsVersion=armyTacticsVersion,rewardVersion=armyRewardVersion){
 if(rewardVersion>=2){
  const {power,fraction}=series.challenge,keys=seriesKeyBudget(series);
  const stageKeys=series.stages.reduce((sum,_,i)=>sum+seriesStageKeys(series,i,rewardVersion),0);
  const coins=armyCoins(Math.round(46*(power/1700)**.95*(tacticsVersion<armyTacticsVersion?3/2.1:1)),rewardVersion);
  return {coins,gems:3+Math.round(29*fraction),demonKeys:keys-stageKeys};
 }
 const tier=series.tier,foe=series.stages[2].row;
 const factor=tacticsVersion>=armyTacticsVersion?2.1:3;
 const coins=armyCoins(Math.round(payout(tier,{rank:foe[10],rewardGrade:.70},()=>.5)*factor),rewardVersion);
 return {coins,gems:2+Math.floor(tier*1.4),demonKeys:2+Math.floor(tier/3)};
}

// Older saves record cleared chapters as bits. Credit the keys those chapters
// already paid when a player finishes an in-progress trilogy under the new rules.
export function seriesKeyPlan(wallet,series,version=armyRewardVersion){
 const earned=wallet?.armySeriesKeys?.[series.key]??series.stages.reduce((sum,stage,i)=>
  sum+((seriesCleared(wallet,series.key,i)||(wallet?.armyPaidChapters?.[series.key]&(1<<i)))?trilogyStageKeys(stage.tier,i):0),0);
 let remaining=version>=2?Math.max(0,seriesKeyBudget(series)-earned):Infinity;
 const stages=series.stages.map((_,i)=>{
  if(seriesCleared(wallet,series.key,i)||wallet?.armyPaidChapters?.[series.key]&(1<<i))return 0;
  const amount=Math.min(remaining,seriesStageKeys(series,i,version));
  remaining-=amount;return amount;
 });
 const finale=seriesCleared(wallet,series.key,2)||(wallet?.armyPaidChapters?.[series.key]&4)?0:Math.min(remaining,seriesFinaleReward(series,armyTacticsVersion,version).demonKeys);
 return {earned,stages,finale};
}

export function configureTrilogy(battle,chapter,seriesKey,rewardVersion=armyRewardVersion){
 const stage=armyChapters[chapter],foes=battle.teams[1];
 const feature=findArmySeries(seriesKey)?.stages[chapter];
 if(foes.length!==stage.count||(seriesKey&&(!feature||foes.at(-1).id!==feature.row[0]||battle.tier!==feature.tier)))throw Error('The rival squad could not be prepared.');
 battle.chapter=chapter;
 battle.rewardVersion=rewardVersion;
 if(feature)battle.seriesKey=seriesKey;
 const cardStrength=battle.encounterVersion>=cardStrengthVersion;
 const ability=battle.encounterVersion>=1?feature?.ability:null;
 for(const unit of foes){
  const captain=(feature||chapter===2)&&unit.index===foes.length-1;
  unit.captain=captain;
  if(!cardStrength){
   unit.maxHp=Math.round(unit.maxHp*stage.hp*(captain?1.13:1));
   unit.attack=Math.round(unit.attack*stage.power*(captain?1.10:1));
  }
  if(!ability)feature?.legacyTactic.apply(unit,cardStrength);
  else if(captain)equipEncounterAbility(unit,ability,chapter);
  unit.hp=unit.maxHp;
  const factor=feature&&battle.tacticsVersion>=armyTacticsVersion?.64+chapter*.04:1;
  unit.bounty=Math.max(1,Math.round(payout(battle.tier,unit,()=>.5)*stage.coins*factor));
 }
 return battle;
}

export function armyLoot(battle){
 const foes=battle.teams[1],stage=armyChapters[battle.chapter];
 const defeated=foes.filter(unit=>!unit.hp);
 const total=foes.reduce((sum,unit)=>sum+unit.bounty,0);
 const clearBonus=Math.round(total/foes.length*stage.bonus);
 return {defeated:defeated.length,total:armyCoins(total+clearBonus,battle.rewardVersion),
  earned:armyCoins(defeated.reduce((sum,unit)=>sum+unit.bounty,0)+(battle.status==='won'?clearBonus:0),battle.rewardVersion)};
}

export function grantArmyLoot(wallet,battle){
 const {tier,chapter,status,seriesKey}=battle,stage=armyChapters[chapter];
 const series=findArmySeries(seriesKey),named=series?.stages[chapter];
 const unlocked=seriesKey?named&&named.tier===tier&&named.row[0]===battle.teams[1].at(-1)?.id&&seriesUnlocked(wallet,seriesKey,chapter):chapterUnlocked(wallet,tier,chapter);
 if(!stage||tier<1||tier>10||!unlocked||battle.teams[1].length!==stage.count||
    !['won','lost','draw','retreated'].includes(status)||
    (status==='won'&&!battle.towerDestroyed&&battle.teams[1].some(unit=>unit.hp)))throw Error('This Army result cannot be credited.');
 const {earned,defeated}=armyLoot(battle);
 const newlyCleared=status==='won'&&!(seriesKey?seriesCleared(wallet,seriesKey,chapter):chapterCleared(wallet,tier,chapter));
 const first=newlyCleared&&!(seriesKey&&(wallet.armyPaidChapters?.[seriesKey]&(1<<chapter)));
 const seriesComplete=Boolean(first&&series&&chapter===2);
 const prize=seriesComplete?seriesFinaleReward(series,battle.tacticsVersion,battle.rewardVersion):{coins:0,gems:0,demonKeys:0};
 const coins=earnCoins(wallet,earned+prize.coins),baseGems=first?(series?seriesStageGems(series,chapter,battle.rewardVersion):chapterGems(tier,chapter))+prize.gems:0;
 const keyPlan=first&&series?seriesKeyPlan(wallet,series,battle.rewardVersion):null;
 const demonKeys=keyPlan?rewardDemonKeys(wallet,keyPlan.stages[chapter]+(seriesComplete?keyPlan.finale:0)):0;
 const gems=earnGems(wallet,gemTenths(baseGems))/10;
 if(newlyCleared&&series){
  if(first){wallet.armySeriesKeys??={};wallet.armySeriesKeys[seriesKey]=keyPlan.earned+demonKeys;}
  wallet.armySeries??={};
  wallet.armySeries[seriesKey]=(wallet.armySeries[seriesKey]||0)|(1<<chapter);
 }else if(first){
  wallet.armyTrilogy??={};
  wallet.armyTrilogy[tier]=(wallet.armyTrilogy[tier]||0)|(1<<chapter);
 }
 // Reinforcements award battle cash only. Persistent rewards are limited to the opening roster.
 return {coins,gems,demonKeys,defeated,first,seriesComplete,...(battle.laneKills!=null?{totalDefeated:battle.laneKills}:{})};
}


export const armyTrialIds = [6508283,4454123,11280109,26618473,11630859,2867632,21923305,11945914,1729,13935609];

const rivalTitle=row=>row[1].normalize('NFKC').toLowerCase().replace(/\s*\((?:solo|2p|[12] player|two player)\)\s*$/i,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const titleWords=title=>title.toLowerCase().match(/[a-z]{4,}/g)||[];
const genericWords=new Set(['series','trilogy','lineage','finale','trio','community','chapter','level','with','that','from']);
const backdropMotifs={
 'molten-circuit':/blood|burn|doom|fire|flame|hell|lava|molten/,
 'purple-factory':/circuit|core|factory|gear|laser|machine|pulse|robot|sector/,
 'stormfall':/arctic|blizzard|cold|frost|frozen|ice|storm|wind/,
 'orbital-void':/abyss|cosmic|galaxy|gravity|moon|orbit|space|star|void/,
 'golden-temple':/ancient|gold|pyramid|ruin|temple|tomb/,
 'sunlit-surf':/aqua|coast|coral|ocean|reef|surf|tidal|wave/,
 'amethyst-cave':/cave|cavern|crystal|geode|mine/,
 'ultraviolet-shoals':/chroma|color|glow|light|neon|prism|spectrum/,
 'blue-grid':/block|dash|geometry|grid|pixel|square|step/
};

function uniqueRivals(rows,reserved=[]){
 const ids=new Set(reserved.map(row=>row[0])),titles=new Set(reserved.map(rivalTitle));
 return rows.filter(row=>{
  const title=rivalTitle(row);
  if(ids.has(row[0])||titles.has(title))return false;
  ids.add(row[0]);titles.add(title);return true;
 });
}

function trilogyRivals(rows,tier,chapter,series,count,random){
 const stages=series.stages.map(({row})=>row);
 const stage=stages[chapter],byId=new Map(rows.map(row=>[row[0],row]));
 const catalogCard=byId.get(stage[0]),captain=catalogCard||stage;
 // Upcoming bosses without a collectible borrow only the printed stats of their configured reference.
 const statReference=!catalogCard&&series.stages[chapter].benchmark==='top-extreme'?rows.find(row=>row[10]===1):null;
 if(!catalogCard&&series.stages[chapter].benchmark&&!statReference)throw Error('The boss strength reference could not load.');
 const ranked=tier===10;
 const rank=ranked?(statReference?.[10]||captain[10]||rows.reduce((last,row)=>Math.max(last,row[10]||0),501)):0;
 const band=bandFor(rank);
 const rankWindow=Math.max(3,Math.min(80,Math.round(rank*.16)));
 const prior=new Set(stages.slice(0,chapter).filter(row=>row[6]===captain[6]).map(row=>row[0]));
 const future=new Set(stages.slice(chapter+1).map(row=>row[0]));
 const authors=new Set(stages.map(row=>row[2].trim().toLowerCase()).filter(Boolean));
 const words=new Set([series.name,...stages.map(row=>row[1])].flatMap(titleWords).filter(word=>!genericWords.has(word)));
 const motif=backdropMotifs[series.backdrop];
 const candidates=[...prior].filter(id=>!byId.has(id)).map(id=>stages.find(row=>row[0]===id));
 candidates.push(...rows);
 // Begin with the captain's rating band. Earlier trilogy levels can return as
 // support when they are in range, with equally rated levels filling other slots.
 const rivals=candidates.filter(row=>row[6]===captain[6]&&!future.has(row[0])&&(!ranked||row[10]>0&&bandFor(row[10])>=band))
  .map(row=>{
   const grade=Number(captain[11]),other=Number(row[11]);
   const distance=ranked?Math.abs(row[10]-rank):tier<6&&captain[7]?Math.abs(row[7]-captain[7]):
    grade>0?(other>0?Math.abs(other-grade):2):0;
   const related=prior.has(row[0])?0:authors.has(row[2].trim().toLowerCase())?1:
    titleWords(row[1]).some(word=>words.has(word))?2:motif?.test(row[1].toLowerCase())?3:4;
   const window=ranked?Math.max(0,Math.floor(distance/rankWindow)-(related<4?1:0)):tier<6?distance:Math.floor(distance/1.5);
   const cardBand=ranked?bandFor(row[10]):0;
   const returning=Boolean(statReference&&related===0&&cardBand<=band+1);
   return {row,band:cardBand,returning,window,related,distance,style:Number(row[8]!==captain[8]),roll:random()};
  }).sort((a,b)=>Number(b.returning)-Number(a.returning)||a.band-b.band||Number(a.related!==0)-Number(b.related!==0)||a.window-b.window||a.related-b.related||a.distance-b.distance||a.style-b.style||a.roll-b.roll);
 const reserved=statReference?[captain,statReference]:[captain];
 const support=uniqueRivals(rivals.map(item=>item.row),reserved).slice(0,count-1).map(row=>({row}));
 return [...mixedSquad(support,support.length),statReference?{row:captain,statReference}:{row:captain}];
}

export function armyRivals(rows,tier,chapter,series,illustrated) {
 const count = armyChapters[chapter].count;
 const featured = series?.stages[chapter].row;
 const random = seededRandom(tier*3691+chapter*7727+(featured?.[0]||351));
 let rivals;
 if(series)rivals=trilogyRivals(rows,tier,chapter,series,count,random);
 else{
  const band=tier!==10?rows:rows.filter(row=>chapter===0?row[10]>150:chapter===1?row[10]>=26&&row[10]<=150:row[10]<51);
  const captain=chapter===2&&tier===10?band.find(row=>row[10]===1):null;
  const slots=count-Number(Boolean(captain));
  const bounded=uniqueRivals(band,captain?[captain]:[]);
  const eligible=bounded.length>=slots?bounded:uniqueRivals(rows,captain?[captain]:[]);
  const withArt=eligible.filter(row=>illustrated(row[0]));
  rivals=draftRivals(withArt.length>=slots?withArt:eligible,slots,tier,random);
  if(captain)rivals.push({row:captain});
 }
 if (rivals.length!==count) throw Error('The rival squad is incomplete.');
 return rivals;
}

export function beginArmyRun(run) {
 const previousMoves=(run.signatureVersion??1)<armySignatureVersion;
 const statsVersion=run.statsVersion??1;
 const tacticsVersion=run.tacticsVersion??1;
 const battle=configureTrilogy(makeArmyBattle(run.players,run.rivals,run.map,run.tier,seededRandom(run.seed),
  {previousMoves,statsVersion,tacticsVersion,encounterVersion:run.encounterVersion??0}),run.chapter,run.seriesKey,run.rewardVersion??0);
 battle.id=run.id;
 battle.frames=0;
 return battle;
}

export function replayArmy(run,frames,withdrawn,now) {
 if(!Number.isInteger(frames)||frames<0||frames>10801||typeof withdrawn!=='boolean'||
    frames*armyFrame/armySpeed*1000>now-run.started+500)throw Error('This Army result cannot be verified.');
 const battle=beginArmyRun(run);
 for(let frame=0;frame<frames&&battle.status==='fighting';frame++)stepArmy(battle,armyFrame);
 if(withdrawn&&battle.status==='fighting')battle.status='retreated';
 if(battle.status==='fighting')throw Error('Finish the Army battle before claiming rewards.');
 return battle;
}

export const startArmyBattle=args=>gameCommand('army.begin',{...args,encounterVersion:armyEncounterVersion},'army-started');
export async function settleArmyBattle(battle) {
 const {wallet,result} = await gameCommand('army.finish',{id:battle.id,frames:battle.frames,withdrawn:battle.status==='retreated'});
 return {wallet,receipt:result};
}
