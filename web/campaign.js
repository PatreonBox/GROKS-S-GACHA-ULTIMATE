import {compactStat} from './display-numbers.js';
import {changeCoins} from './coin-economy.js';

const slowerXpVersion=7;
export const campaignRewardVersion=8;
export const campaignEnemyStrength=.60;
const rewardScales={1:[1,1],2:[2,5],3:[13,25],4:[13,30],5:[13,36],6:[13,36],7:[13,36],8:[13,36]};
function scaledReward(coins,version=campaignRewardVersion){
 const [numerator,denominator]=rewardScales[version===true?1:version]||rewardScales[campaignRewardVersion];
 return coins*numerator/denominator;
}
const legacyFirstMultiplier=30,legacyRepeatMultiplier=2;
export const campaignFirstMultiplier=scaledReward(legacyFirstMultiplier);
export const campaignRepeatMultiplier=scaledReward(legacyRepeatMultiplier);
export const campaignBounty=(bounty,first,version)=>Math.floor(scaledReward(bounty*(first?legacyFirstMultiplier:legacyRepeatMultiplier),version));

const chapters=[
 {name:'RETRY',team:[4454123,26618473,11945914,6508283],captain:'ReTraY',first:60,master:30,turns:10,charge:2},
 {name:'Fire in the Hole',team:[11940,215705,28255647,26949498],captain:'Spooky Light',first:150,master:60,turns:10,shield:.18},
 {name:'Area confirmed',team:[28179535,20635816,28200611,27732941],captain:'OuterSpace',first:540,master:180,turns:11,teamShield:.12},
 {name:'Rock on the Ground',team:[28225110,27483789,7485599,27448202],captain:'Magmatic Sanctuary',first:2_200,master:750,turns:11},
 {name:'Insane Classics',team:[11274262,3010126,1799065,12057578],captain:'Unity',first:7_200,master:2_000,turns:12,openCast:true},
 {name:'REVIVE MOON',team:[13519,55520,17235008,8660411],captain:'Death Moon',first:16_000,master:5_500,turns:12,shield:.2,allyShield:.14},
 {name:'C',team:[34085027,58270823,3264805,60887211],captain:'Ultra violence',first:45_000,master:15_000,turns:13,openCast:true},
 {name:'eight circles',team:[6939821,40945673,44062068,4284013],captain:'Nine Circles',first:110_000,master:35_000,turns:13,teamShield:.18},
 {name:'Magma Bound',team:[7054561,4957691,5155022,4706930],captain:'Supersonic',first:340_000,master:120_000,turns:14,shield:.28,charge:3},
 {name:'Tie in a chess',team:[10565740,42584142,149992717,86407629],captain:'Tidal Wave',firstClear:30_000_000_000,master:1_200_000,turns:14,shield:.25,openCast:true}
];
// Each chapter keeps its original encounter and introduces two different squads.
// The last slot is always the captain and supplies the stage artwork.
const chapterEncounters=[
 [
  {name:'Dream Signal',team:[23356701,21923305,2867632,11280109],captain:'Dark Paradise'},
  {name:'RAGE IN',team:[3945967,10970301,13935609,110044659],captain:'Rage Quit'}
 ],
 [
  {name:'Through Time',team:[1244147,1512012,31280642,27319926],captain:'through time'},
  {name:'Internal arena',team:[8477262,26095850,26248615,18533341],captain:'Infernal Arena'}
 ],
 [
  {name:'Alive town',team:[150245,29424929,25886024,27973097],captain:'GhostTown'},
  {name:'Head Control',team:[1629780,28794068,5131543,40638411],captain:'Mind Control'}
 ],
 [
  {name:'Spray Load',team:[37269362,29416734,28127292,29394058],captain:'Payload'},
  {name:'Cyan surge',team:[28677296,4243988,43908596,4259126],captain:'Scarlet Surge'}
 ],
 [
  {name:'Lunar Abyss',team:[41736289,11698380,1566116,28806662],captain:'Lunar Abyss'},
  {name:'The Below',team:[44121158,11398172,128453511,116116117],captain:'The Beyond'}
 ],
 [
  {name:'Laser Room',team:[3543219,5098465,5904109,1777565],captain:'Laser Room'},
  {name:'encode',team:[7116121,90475473,89886591,2997354],captain:'DeCode'}
 ],
 [
  {name:'Human showdown',team:[839175,18834999,13785846,27786218],captain:'Mechanical Showdown'},
  {name:'Heaven',team:[764038,21761387,14975695,25706351],captain:'HeLL'}
 ],
 [
  {name:'Temple Run',team:[14880818,1864168,2891681,11402965],captain:'Forest Temple'},
  {name:'After the Circles',team:[17013102,4192768,6300721,5310094],captain:'Fairydust'}
 ],
 [
  {name:'That was not the wind.',team:[9145341,4545425,2241592,56568010],captain:'Magma Bound'},
  {name:'Duelo servidor',team:[73725400,59626284,8491232,23298409],captain:'Duelo Maestro'}
 ],
 [
  {name:'Amethyst',team:[4125776,142896409,126242564,119550490],captain:'Amethyst'},
  // GrenadeOfTacos's section belongs to GRIEF, whose card supplies the boss and cover.
  {name:'Tacos',team:[148598469,119544028,127323087,149992717],captain:'GRIEF'}
 ]
];
const variants=['Easy','Medium','Hard'];
const originalStages=chapters.flatMap((chapter,index)=>{
 const tier=index+1;
 return [chapter,...chapterEncounters[index]].map((encounter,slot)=>{
  return {...chapter,...encounter,tier,variant:variants[slot],chapterName:chapter.name,
   // Original IDs 1–10 keep their chapter progress, clears and medals.
   id:tier+slot*chapters.length,number:index*variants.length+slot+1,
   turns:chapter.turns-slot};
 });
});
// These lineups use the most-played classics in successive bands of the game's
// ranked catalog. IDs 10, 20 and 30 retain the saves from the old Extreme finale.
const extremeEncounters=[
 {id:37,name:'Niwha',captain:'Rauchkammer',team:[61079355,87425029,3979721,146399247],range:[1667,1501],maxCoins:3_000_000,knockoutBounty:24_000,charge:2},
 {id:31,name:'Pan the sonic',captain:'PanaSonic',team:[30219145,20077821,7174110,33364327],range:[1500,900],maxCoins:6_000_000,knockoutBounty:36_000},
 {id:32,name:'Bleedlust',captain:'Bloodlust',team:[19759411,28220417,26681070,42584142],range:[800,200],maxCoins:45_000_000,knockoutBounty:100_000},
 {id:33,name:'Hot sweat',captain:'Cold Sweat',team:[54953085,58161496,69333212,63996127],range:[199,186],maxCoins:150_000_000,knockoutBounty:250_000},
 {id:34,name:'Glungus',captain:'GLUNGUS ADVENTURES',team:[74391640,130183035,110913375,138615726],range:[185,175],maxCoins:900_000_000,knockoutBounty:480_000},
 {id:35,name:'Harder machine',captain:'Hard Machine',team:[75813671,52374843,108141323,72744364],range:[174,165],maxCoins:4_000_000_000,knockoutBounty:760_000},
 {id:36,name:'True Effect',captain:'Trueffet',team:[88611404,65588448,58673581,71434979],range:[164,151],maxCoins:24_000_000_000,knockoutBounty:1_100_000},
 {id:10,name:'8 Keys',captain:'LIMBO',team:[60978746,59075347,69685815,86084399],range:[150,81],maxCoins:150_000_000_000,knockoutBounty:1_500_000},
 {id:20,name:'2.1 Is harder',captain:'Acheron',team:[76962930,87665224,27690100,73667628],range:[80,21],maxCoins:30_000_000_000,knockoutBounty:2_200_000},
 {id:30,name:'My emotions',captain:'GRIEF',team:[4125776,86407629,119550490,149992717],range:[20,1],maxCoins:200_000_000_000,knockoutBounty:3_200_000}
];
const regularStages=originalStages.filter(stage=>stage.tier<10);
const extremeStages=extremeEncounters.map((stage,index)=>{
 // Niwha is a new opener. Keep the established stages on their original reward and battle schedule.
 const scheduleIndex=Math.max(0,index-1);
 const masterCoins=stage.maxCoins/10;
 const firstBounties=campaignBounty(stage.knockoutBounty*stage.team.length,true);
 return {...stage,chapterName:'Extreme Demon Ascent',tier:10,part:index+1,
  number:regularStages.length+index+1,turns:18-Math.floor(scheduleIndex/2),
  charge:stage.charge??(scheduleIndex<3?3:2),shield:scheduleIndex>=3?(6+(scheduleIndex-3)*2)/100:0,openCast:scheduleIndex>=6,
  clearCoins:stage.maxCoins-masterCoins-firstBounties,masterCoins,keys:[1,1,3,5,8,12,18,25,40,100][index]};
});
export const campaignStages=[...regularStages,...extremeStages];
const chapterKeyRewards=[2,2,2,3,4,5,5,5,6,10];
export const campaignKeyReward=stage=>stage?.keys??(stage?.number===30?30:(chapterKeyRewards[stage?.tier-1]??0));
export const campaignStageLabel=stage=>stage.part?'Part '+stage.part+' of '+extremeStages.length:({Easy:'Part I',Medium:'Part II',Hard:'Part III'})[stage.variant];
const stagesById=new Map(campaignStages.map(stage=>[stage.id,stage]));
const originalsById=new Map(originalStages.map(stage=>[stage.id,stage]));

// Campaign IDs 10, 20 and 30 still resolve their original lineups for old battles.
export const stageFor=(id,version=campaignRewardVersion)=>(version<6?originalsById:stagesById).get(Number(id));
export const stageForBattle=b=>stageFor(b.campaign,b.campaignRewardVersion??1);
export function campaignFirstCoins(stage,version=campaignRewardVersion){
 const schedule=stageFor(stage.id,version)??stage;
 return schedule.clearCoins??Math.floor(scaledReward(schedule.firstClear??schedule.first*legacyFirstMultiplier,version));
}
export function campaignMasterCoins(stage,first,version=campaignRewardVersion){
 const schedule=stageFor(stage.id,version)??stage;
 if(schedule.masterCoins!==undefined)return first?schedule.masterCoins:schedule.masterCoins/10;
 return campaignBounty(schedule.master,first,version);
}
const remainingCoins=(stage,b)=>Math.max(0,(stage.maxCoins??Infinity)-b.earned);
export function campaignKnockoutCoins(b,enemy){
 const stage=stageForBattle(b);
 const amount=campaignBounty(stage.knockoutBounty??enemy.bounty,false,b.campaignRewardVersion??1);
 return Math.min(amount,remainingCoins(stage,b));
}
export const scaleCampaignXp=(xp,version)=>version>=slowerXpVersion?Math.floor(xp*5/7):xp;
export const campaignSurvivorGoal=size=>Math.min(3,size||3);
export function campaignSurvivorLabel(size){
 const goal=campaignSurvivorGoal(size);
 return goal===1?'Finish with your card standing':goal===2?'Keep both allies standing':'Keep at least 3 allies standing';
}
export const medalCount=record=>record?1+Number(Boolean(record.tempo))+Number(Boolean(record.squad)):0;
export const stageCleared=(w,id)=>Boolean(w.campaign?.[id]);
export function stageUnlocked(w,id){
 const stage=stageFor(id);
 return Boolean(stage&&(stage.number===1||stageCleared(w,id)||stageCleared(w,campaignStages[stage.number-2].id)));
}

export function stageRules(stage){
 const rules=[];
 if(stage.range)rules.push('List ranks #'+compactStat(stage.range[0])+' to #'+compactStat(stage.range[1]));
 if(stage.charge)rules.push('Start with '+stage.charge+' charge');
 if(stage.teamShield)rules.push('Rivals start with '+Math.round(stage.teamShield*100)+'% shields');
 if(stage.shield)rules.push('Captain starts with a '+Math.round(stage.shield*100)+'% shield');
 if(stage.allyShield)rules.push('Your squad starts with '+Math.round(stage.allyShield*100)+'% shields');
 if(stage.openCast)rules.push('Captain charges an attack on turn one');
 return rules;
}
export function configureCampaignBattle(b,stageId=b.tier){
 const stage=stageFor(stageId);
 b.campaign=stage.id;b.campaignRewardVersion=campaignRewardVersion;b.charge=stage.charge||b.charge;
 const bossIndex=b.enemies.length-1;
 if(stage.openCast)b.enemyTurn=bossIndex;
 for(const [i,u] of b.enemies.entries()){
  const captain=i===bossIndex;
  u.maxHp=Math.round(u.maxHp*campaignEnemyStrength);
  u.hp=u.maxHp;
  u.attack=Math.round(u.attack*campaignEnemyStrength);
  const shield=(stage.teamShield||0)+(captain?(stage.shield||0):0);
  if(shield)u.shield=Math.round(u.maxHp*shield);
  if(stage.knockoutBounty)u.bounty=stage.knockoutBounty;
  if(captain)u.captain=true;
 }
 if(stage.allyShield)for(const u of b.allies)u.shield=Math.round(u.maxHp*stage.allyShield);
}
export function settleCampaignClear(w,b,survivors){
 const stage=stageForBattle(b);
 w.campaign??={};
 const prior=w.campaign[b.campaign];
 const version=b.campaignRewardVersion??1;
 const record={
  firstVersion:prior?(prior.firstVersion??1):version,
  turns:Math.min(b.seq,prior?.turns??Infinity),survivors:Math.max(survivors,prior?.survivors||0),
  tempo:Boolean(prior?.tempo||b.seq<=stage.turns),squad:Boolean(prior?.squad||survivors>=campaignSurvivorGoal(b.allies?.length))
 };
 const earnedMedals=medalCount(record)-medalCount(prior);
 const first=!prior,mastered=medalCount(record)===3&&medalCount(prior)<3;
 // Award the first-clear multiplier and any rounding remainder when the player wins.
 const bounties=b.enemies.reduce((total,unit)=>total+(unit.hp?0:stage.knockoutBounty??unit.bounty),0);
 const room=remainingCoins(stage,b);
 const clearPrize=first?Math.min(campaignFirstCoins(stage,version),room):0;
 const masteryPrize=mastered?Math.min(campaignMasterCoins(stage,first,version),room-clearPrize):0;
 const bountyBonus=Math.min(Math.max(0,campaignBounty(bounties,first,version)-b.earned),room-clearPrize-masteryPrize);
 record.clearPrize=first?clearPrize:prior.clearPrize??campaignFirstCoins(stage,record.firstVersion);
 if(prior?.demonKeys!==undefined)record.demonKeys=prior.demonKeys;
 if(mastered)record.masteryPrize=masteryPrize;
 else if(prior?.masteryPrize!==undefined)record.masteryPrize=prior.masteryPrize;
 w.campaign[b.campaign]=record;
 const coins=changeCoins(w,clearPrize+masteryPrize+bountyBonus);
 b.earned+=coins;
 b.campaignReceipt={first,mastered,earnedMedals,coins,clearPrize,masteryPrize,bountyBonus,survivors,tempo:b.seq<=stage.turns,medals:medalCount(record)};
}
