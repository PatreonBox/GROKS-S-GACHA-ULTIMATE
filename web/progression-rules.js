import {earnGems} from './card-economy.js';
import {cardGrowth} from './card-growth.js';
import {gemTenths,gemBalance} from './card-economy.js';
import {machineOwned,mineMachines,mineRate,mineSkills,settleMine,skillOwned} from './mine-economy.js';
import {mineIcon} from './mine-skills.js';
import {forgePlan,housePlan,kingdomDefences,kingdomForges,kingdomHouses,kingdomStorage,landPlan,towerPlan} from './kingdom-rules.js';
import {spikeKind,spikePlan} from './kingdom-defences.js';
import {campaignStages,medalCount,stageCleared} from './campaign.js';
import {cubeCatalog,ownsCube,starterCube} from './cube-catalog.js';
import {awardPlayerXp} from './player-progression.js';
import {keyLimit,releaseAchievementKeys} from './demon-keys.js';
import {remixes} from './remixes.js';
import {tidalVideoId} from './tidal-video-rules.js';
import {difficulties} from './drop-access.js';
import {seriesData} from './army-series-data.js';
import {discoveryTotals,collectibleTotal,discoveryExtras} from './data/discovery-index.js';
import {noLiferAchievement,playtimeGoalMs} from './playtime-rules.js';

export {achievementBoostLabels,achievementBoosts} from './achievement-boosts.js';
export const achievementVersion=13;
const medalMaterials=['Wood','Brass','Bronze','Silver','Gold','Platinum','Diamond'];
export const achievementMaterial=(stage,total)=>medalMaterials[Math.max(0,5-total)+stage-1];
export const achievementChallenge=stage=>stage.challenge??stage.difficulty;
export const achievementXp={Easy:20,Normal:45,Hard:70,Harder:85,Insane:100,Demon:150};
const difficultyNames=Object.keys(achievementXp);
const boostPercents=[.1,.15,.2,.25,.35,.5];
const achievementKeys={Easy:1,Normal:2,Hard:3,Harder:4,Insane:5,Demon:7};
import {compactStat as n} from './display-numbers.js';
const plural=(count,singular,plural=singular+'s')=>count===1?singular:plural;

function achievement({id,group,name,stat,symbol,color,href,icon},boost,targets,describe,legacyStage=targets.length){
 const stages=targets.map(([goal,challenge],i)=>{
  // Demon challenge ratings share the existing Demon reward tier.
  const difficulty=challenge.endsWith(' Demon')?'Demon':challenge;
  return {
   id:i+1===legacyStage?id:id+':'+(i+1),stage:i+1,goal,difficulty,challenge,xp:achievementXp[difficulty],keys:achievementKeys[difficulty],
   boost:{key:boost,percent:boostPercents[difficultyNames.indexOf(difficulty)]},description:describe(goal,i),...(targets[i][2]?{material:targets[i][2]}:{}),...(targets[i][3]?{info:targets[i][3]}:{})
  };
 });
 const last=stages.at(-1);
 return {id,group,name,stat,symbol,color,href,icon,stages,goal:last.goal,difficulty:last.difficulty,description:last.description};
}

const firstCards=[
 ['auto','Auto','Hands Off!','#f7dd78','Easy','Normal','Hard'],
 ['easy','Easy','First Steps','#7ecff5','Easy','Normal','Hard'],
 ['normal','Normal','Finding the Rhythm','#86e3ac','Easy','Normal','Hard'],
 ['hard','Hard','Certified Jumper','#f2bd71','Normal','Hard','Harder'],
 ['harder','Harder','One More Attempt','#f69879','Normal','Hard','Harder'],
 ['insane','Insane','Slightly Unhinged','#f18cb8','Normal','Hard','Harder'],
 ['demon-easy','Easy Demon','Hello, Demon','#c199ff','Hard','Harder','Insane'],
 ['demon-medium','Medium Demon','Halfway to Trouble','#ed92bd','Hard','Harder','Insane'],
 ['demon-hard','Hard Demon','No Easy Way Out','#ff897f','Harder','Insane','Demon'],
 ['demon-insane','Insane Demon','Against All Odds','#f494bf','Harder','Insane','Demon'],
 ['demon-extreme','Extreme Demon','Beyond the Red Line','#ffbd79','Insane','Demon','Demon']
];
const earlyDiscoveryChallenges=['Easy','Normal','Hard','Harder','Insane','Insane','Hard Demon'];
const advancedDiscoveryChallenges=['Normal','Hard','Harder','Insane','Easy Demon','Easy Demon','Insane Demon'];
// Ratings account for the number of distinct cards, drop access, and completing the entire index.
const discoveryChallenges={
 Auto:earlyDiscoveryChallenges,Easy:earlyDiscoveryChallenges,Normal:earlyDiscoveryChallenges,
 Hard:advancedDiscoveryChallenges,Harder:advancedDiscoveryChallenges,Insane:advancedDiscoveryChallenges,
 'Easy Demon':['Hard','Harder','Insane','Easy Demon','Medium Demon','Insane Demon','Extreme Demon'],
 'Medium Demon':['Hard','Harder','Insane','Medium Demon','Hard Demon','Insane Demon','Extreme Demon'],
 'Hard Demon':['Harder','Insane','Easy Demon','Medium Demon','Hard Demon','Insane Demon','Extreme Demon'],
 'Insane Demon':['Harder','Insane','Medium Demon','Hard Demon','Insane Demon','Extreme Demon','Extreme Demon'],
 'Extreme Demon':['Insane','Easy Demon','Medium Demon','Hard Demon','Insane Demon','Extreme Demon','Extreme Demon']
};
const achievementsForCards=firstCards.map(([face,difficulty,name,color,first,second,third],i)=>{
 const id='card-'+face,total=discoveryTotals[difficulty],eighty=Math.ceil(total*.8);
 const goals=[5,20,75,200,Math.max(375,Math.ceil(total*.5)),eighty,total];
 const ranks=[first,second,third,'Insane','Demon','Demon','Demon'];
 const badge=achievement({id,group:'Cards',name,color,stat:'card'+i,icon:'/assets/faces/'+face+'.webp',href:'#gacha/index'},
  i<6?'mine':'battle',goals.map((goal,index)=>[goal,ranks[index]]),(goal,index)=>
   'Discover '+goal.toLocaleString('en-US')+' different '+difficulty+' cards'+
   (index===5?' (80% of this difficulty’s Card Index).':index===6?' (100% of this difficulty’s Card Index).':'.'));
 badge.stages=badge.stages.map((stage,index)=>({...stage,id:id+':discovery:'+(index+1),challenge:discoveryChallenges[difficulty][index],
  ...(index<3?{previousReward:index===0?id:id+':'+(index+1)}:{})}));
 return {...badge,discoveryDifficulty:difficulty};
});

const tracks={
 Cards:{symbol:'pack',color:'#b3a1ff',href:'#gacha/index',boost:'mine'},
 Battle:{symbol:'battle',color:'#ffab9e',href:'#battle',boost:'battle'},
 Training:{symbol:'spark',color:'#81dfda',href:'#battle/training',boost:'battle'},
 Kingdom:{symbol:'tower',color:'#a1e5aa',href:'#kingdom',boost:'mana'},
 'Coin mine':{symbol:'mine',color:'#ffcc73',href:'#economy/mine',boost:'mine'}
};
function track(group,id,name,stat,targets,describe,options={}){
 const defaults=tracks[group];
 return achievement({...defaults,id,group,name,stat,...options},options.boost||defaults.boost,targets,describe,options.legacyStage);
}
function extendTrack(group,id,name,stat,targets,extra,describe,options={}){
 // Keep existing reward IDs and medals attached to the milestones players earned.
 const original=targets.map(([goal,challenge,material,info],i)=>[goal,challenge,material||achievementMaterial(i+1,targets.length),info]);
 return track(group,id,name,stat,[...original,...extra],describe,{...options,legacyStage:options.legacyStage??targets.length});
}
const mineRateGoal=goal=>'Reach '+n(goal)+' base coins per second from coin mine machines and skills.';
const battles=goal=>goal===1?'Win your first arena battle.':'Win '+n(goal)+' arena battles.';
const trilogyKeys=[...new Set(seriesData.map(([key])=>key))];
const trilogyMilestones=[
 ['army-one',1,'Normal','Brass'],['army-three',3,'Harder','Bronze'],['army-three:3',5,'Insane','Silver'],
 ['army-mastery:2',10,'Insane','Gold'],['army-trilogy:20',20,'Hard Demon','Platinum',10],
 ['army-trilogy:30',30,'Insane Demon','Diamond',20],['army-all',trilogyKeys.length,'Extreme Demon','Radiant',40]
];
const trilogyBadge=track('Battle','army-trilogy','Field Marshal','army',
 trilogyMilestones.map(([,goal,challenge,material])=>[goal,challenge,material]),
 goal=>goal===trilogyKeys.length?'Complete all '+n(goal)+' Army trilogies.':
  goal===1?'Complete your first Army trilogy.':'Complete '+n(goal)+' different Army trilogies.',
 {href:'#battle/army',symbol:'badgeFlags'});
trilogyBadge.stages=trilogyBadge.stages.map((stage,i)=>{
 const [id,,,,gems]=trilogyMilestones[i];
 return {...stage,id,...(gems?{gems}:{})};
});
const training=goal=>'Gain '+n(goal)+' training levels across your cards.';
const forgeGoals=goal=>goal===1?'Build a Mana Forge.':'Upgrade a Mana Forge to Level 2.';
const land=goal=>'Purchase '+n(goal)+' Kingdom '+plural(goal,'land expansion')+'.';
const drills=['spike','saw','endurance'];
const extremeTier=difficulties.indexOf('Extreme Demon');
const extremeCampaignStages=campaignStages.filter(stage=>stage.tier===extremeTier);
const ownedCubeCount=wallet=>cubeCatalog.filter(cube=>ownsCube(wallet,cube.id)).length;
const cubeWardrobe=track('Cards','cube-wardrobe','A Different Look','cubes',[[5,'Normal'],[15,'Hard'],[35,'Insane']],
 goal=>'Own '+n(goal)+' different cubes.',{href:'#economy/cubes',icon:starterCube.icon});
export const bannerAchievementStat={standard:'standardChests',special:'specialChests',pro:'proChests'};

export const achievements=[
 ...achievementsForCards,
 extendTrack('Coin mine','mine-100','Pocket Change','mine',[[3,'Easy'],[10,'Easy'],[25,'Normal']],
  [[50,'Hard','Platinum'],[75,'Hard','Diamond']],mineRateGoal,{icon:'/assets/packs/coin.png'}),
 extendTrack('Coin mine','mine-10k','Clockwork Fortune','mine',[[100,'Normal'],[500,'Normal'],[2_500,'Hard']],
  [[5_000,'Harder','Platinum'],[7_500,'Insane','Diamond']],mineRateGoal,{icon:mineIcon('clock')}),
 extendTrack('Coin mine','mine-1m','Six-Figure Mint','mine',[[10_000,'Hard'],[100_000,'Harder'],[500_000,'Insane']],
  [[750_000,'Easy Demon','Platinum']],mineRateGoal,{icon:mineIcon('silver')}),
 track('Battle','battle-first','First Victory','battle',[[1,'Easy'],[10,'Normal'],[25,'Normal']],battles,{legacyStage:1}),
 extendTrack('Battle','battle-20','Arena Regular','battle',[[50,'Hard'],[150,'Insane'],[500,'Hard Demon']],
  [[800,'Insane Demon','Platinum'],[1_500,'Extreme Demon','Diamond']],battles,{icon:'/assets/ui/crown.webp'}),
 trilogyBadge,
 track('Training','training-25','Practice Pays','drillLevels',[[50,'Easy'],[250,'Normal'],[1_000,'Hard']],goal=>'Gain '+n(goal)+' Spike, Saw or Endurance drill levels across your cards.',{symbol:'badgeDumbbell'}),
 extendTrack('Training','training-100','Century of Practice','training',[[50,'Hard'],[200,'Harder'],[500,'Insane'],[1_500,'Hard Demon'],[5_000,'Extreme Demon']],
  [[8_500,'Extreme Demon','Platinum'],[12_500,'Extreme Demon','Diamond']],training,{symbol:'badgeTrophy',legacyStage:3}),
 track('Kingdom','house-first','A Place to Call Home','houses',[[1,'Easy'],[3,'Normal'],[4,'Harder']],
  goal=>'Build '+n(goal)+' '+plural(goal,'house')+' in your Kingdom.',{legacyStage:1,symbol:'badgeHouse'}),
 track('Kingdom','tower-3','Above the Treeline','tower',[[2,'Hard'],[3,'Insane'],[4,'Hard Demon']],goal=>'Finish upgrading your tower to Level '+goal+'.',{legacyStage:2}),
 track('Kingdom','land-first','Room to Grow','land',[[2,'Normal'],[4,'Harder'],[5,'Easy Demon']],land,{legacyStage:1,symbol:'badgePlot'}),
 track('Battle','limbo','Green Means Go','limbo',[[70,'Normal'],[95,'Harder'],[100,'Medium Demon']],
  goal=>goal===100?'Pick the green key after the LIMBO shuffle.':'Reach '+goal+'% in the LIMBO remix.',{href:'#battle/arcade',icon:'/assets/remix/key.webp'}),
 track('Cards','trade-first','A Fair Exchange','trades',[[1,'Normal'],[15,'Hard'],[75,'Harder']],
  goal=>'Complete '+n(goal)+' player '+plural(goal,'trade')+'.',{legacyStage:1,href:'#trading',symbol:'exchange'}),

 track('Cards','binder-milestones','Room in the Binder','indexed',[
  [25,'Normal','Brass'],[125,'Hard','Bronze'],[500,'Easy Demon','Silver'],[2_000,'Medium Demon','Gold'],
  [Math.ceil(collectibleTotal*.45),'Hard Demon','Platinum'],[Math.ceil(collectibleTotal*.8),'Insane Demon','Diamond'],
  [collectibleTotal,'Extreme Demon','Radiant','The person who achieved this will get a special prize']],
  goal=>goal===collectibleTotal?'Discover every card in the Card Index, including every Impossible card.':'Discover '+n(goal)+' different cards.',{symbol:'badgeBinder',legacyStage:3}),
 track('Cards','demon-binder','Demon Index','demons',[[15,'Hard'],[100,'Harder'],[600,'Easy Demon']],
  goal=>'Discover '+n(goal)+' different Demon cards.',{boost:'battle',icon:'/assets/faces/demon.webp'}),
 track('Cards','holo-binder','Through the Foil','holos',[[1,'Normal'],[20,'Harder'],[50,'Insane'],[250,'Hard Demon'],[500,'Extreme Demon']],
  goal=>'Find the Holo finish on '+n(goal)+' different '+plural(goal,'card')+'.',{symbol:'badgePrism',legacyStage:3,color:'#82e9e0'}),
 track('Cards','antimatter-binder','Matter of Taste','antimatter',[[1,'Hard'],[15,'Insane'],[75,'Insane Demon']],
  goal=>'Find the Antimatter finish on '+n(goal)+' different '+plural(goal,'card')+'.',{boost:'battle',symbol:'badgeOrbit',color:'#d6a4fa'}),
 track('Cards','index-claimed','A Gem of a Find','index',[[25,'Normal'],[250,'Harder'],[1_500,'Medium Demon']],
  goal=>'Claim gem rewards from '+n(goal)+' different cards in the Card index.',{icon:'/assets/packs/gem.png'}),
 track('Cards','opened-packs','Seal Breaker','packs',[[10,'Normal'],[50,'Hard'],[250,'Insane'],[750,'Insane'],
  [2_000,'Medium Demon'],[5_000,'Hard Demon'],[15_000,'Insane Demon']],goal=>'Open '+n(goal)+' packs.',{href:'#gacha',legacyStage:3}),
 track('Cards','merged-pairs','Better Together','merges',[[10,'Normal'],[100,'Harder'],[750,'Easy Demon']],
  goal=>'Merge '+n(goal)+' pairs of duplicate cards.',{href:'#gacha/merge',symbol:'badgeFusion'}),
 cubeWardrobe,

 extendTrack('Battle','campaign-clears','Road to the Crown','campaign',[[3,'Normal'],[15,'Harder'],[30,'Hard Demon']],
  [[33,'Insane Demon','Platinum'],[36,'Extreme Demon','Diamond']],goal=>'Clear '+n(goal)+' of the '+campaignStages.length+' campaign stages.',{symbol:'crown'}),
 extendTrack('Battle','campaign-master','Three Stars Strong','masteries',[[3,'Normal'],[15,'Insane'],[30,'Extreme Demon']],
  [[33,'Extreme Demon','Platinum'],[36,'Extreme Demon','Radiant']],goal=>'Earn all three medals on '+n(goal)+' campaign '+plural(goal,'stage')+'.',{icon:'/assets/gd-star.png'}),
 // Long-form goals use validated wins, including wins past the daily key cap.
 ...[
  ['orb','Last Light',80,'Win','Orb Roulette matches','/arcade-art/custom/gravJumpRing_01.png'],
  ['guess','Master Sleuth',75,'Solve','secret levels in Harder or Easier','/arcade-art/custom/GJ_sMagicIcon.png'],
  ['krillion','Sky High',100,'Win','GDKrillion matches with a positive score','/arcade-art/collectibles/GJ_starsIcon_001.png'],
  ['words','Photo Finish',60,'Win','multiplayer Word Races outright. Solve at least one word in each win','/arcade-art/room/GJ_timeIcon.png'],
  ['wordle','Letter Perfect',180,'Solve','Geometry Wordle puzzles','/arcade-art/custom/secretCoin_01.png'],
  ['minesweeper','Safe Passage',200,'Clear','Minesweeper boards','/arcade-art/custom/lavaShardSmall.png'],
  ['nonogram','Pixel Architect',150,'Solve','Nonogram boards','/arcade-art/custom/shard0201ShardSmall.png']
 ].map(([id,title,total,verb,objective,icon])=>track('Battle','mini-'+id,title,'mini-'+id,
  [[3,'Normal'],[Math.round(total*.15),'Harder'],[Math.round(total*.4),'Insane'],[Math.round(total*.7),'Hard Demon','Platinum'],[total,'Extreme Demon','Diamond']],
  goal=>verb+' '+n(goal)+' '+objective+'.',{href:'#battle/arcade',icon})),
 track('Battle','arcade-clears','Remix Royalty','remixes',[[2,'Normal'],[3,'Harder'],[4,'Insane Demon']],
  goal=>'Reach 100% in '+n(goal)+' different featured arcade '+plural(goal,'level')+'.',{href:'#battle/arcade',symbol:'aim'}),
 track('Battle','demon-arena','Demon Rounds','demonWins',[[5,'Hard'],[50,'Insane'],[250,'Hard Demon']],
  goal=>'Win '+n(goal)+' arena '+plural(goal,'battle')+' at Easy Demon difficulty or higher.',{symbol:'badgeDemonGuard'}),
 track('Battle','arena-knockouts','Last One Standing','knockouts',[[50,'Normal'],[500,'Harder'],[2_500,'Insane']],
  goal=>'Knock out '+n(goal)+' enemies in arena battles.',{symbol:'badgeStrike'}),

 track('Training','trained-roster','Coaching Bench','trainedCards',[[5,'Normal'],[25,'Harder'],[100,'Insane']],
  goal=>'Train '+n(goal)+' different cards.',{symbol:'badgeFormation'}),
 track('Training','spike-focus','Point Taken','spike',[[10,'Normal'],[35,'Harder'],[75,'Hard Demon']],
  goal=>'Reach Spike training Level '+goal+' on one card.',{icon:'/assets/training/spike.webp'}),
 track('Training','saw-focus','Saw It Coming','saw',[[10,'Normal'],[35,'Harder'],[75,'Hard Demon']],
  goal=>'Reach Saw training Level '+goal+' on one card.',{icon:'/assets/training/saw-1-9.webp'}),
 track('Training','endurance-focus','Still Standing','endurance',[[10,'Normal'],[35,'Harder'],[75,'Hard Demon']],
  goal=>'Reach Endurance training Level '+goal+' on one card.',{symbol:'badgePulse'}),

 extendTrack('Coin mine','machine-count','Production Line','machines',[[25,'Easy'],[100,'Normal'],[400,'Harder']],
  [[650,'Insane','Platinum'],[950,'Medium Demon','Diamond']],goal=>'Own '+n(goal)+' coin mine machines.',{icon:mineIcon('gear')}),
 extendTrack('Coin mine','mine-skills','A Mind for Mining','skills',[[5,'Normal'],[18,'Hard'],[28,'Insane']],
  [[31,'Hard Demon','Platinum'],[33,'Extreme Demon','Diamond'],[40,'Extreme Demon','Diamond'],[mineSkills.length,'Extreme Demon','Radiant']],
  goal=>'Unlock '+n(goal)+' coin mine skills.',{icon:mineIcon('tools')}),
 extendTrack('Coin mine','mine-megaforge','Mint Condition','mine',[[1_000_000,'Insane'],[50_000_000,'Hard Demon'],[250_000_000,'Insane Demon']],
  [[375_000_000,'Insane Demon','Platinum'],[500_000_000,'Extreme Demon','Radiant']],mineRateGoal,{icon:mineIcon('crystal')}),
 extendTrack('Coin mine','mine-tap-count','Hands on the Job','taps',[[500,'Easy'],[5_000,'Hard'],[25_000,'Harder']],
  [[60_000,'Hard Demon','Platinum'],[110_000,'Insane Demon','Diamond']],goal=>'Register '+n(goal)+' coin mine taps.',{icon:mineIcon('hand')}),

 track('Kingdom','forge-upgrade','Blue Flame','forgeLevel',[[1,'Normal'],[2,'Harder']],forgeGoals,{symbol:'flame',color:'#85c5ff'}),
 track('Kingdom','mana-collection','Reservoir Keeper','mana',[[1_000,'Normal'],[15_000,'Harder'],[100_000,'Insane']],
  goal=>'Collect '+n(goal)+' Mana from forges.',{icon:'/assets/kingdom/mana-orbs.webp'}),
 track('Kingdom','tree-removal','Clear the Way','trees',[[5,'Normal'],[12,'Hard'],[20,'Harder']],
  goal=>'Clear '+n(goal)+' '+plural(goal,'tree')+' from your Kingdom.',{symbol:'badgeTree'}),
 track('Kingdom','gem-prospecting','Buried Bright','gemMines',[[1,'Harder'],[2,'Insane'],[3,'Easy Demon']],
  goal=>goal===1?'Build a Gem Mine.':goal===2?'Build a Gem Mine and collect your first gem.':'Collect 100 gems from your Gem Mine.',{symbol:'badgePickCrystal'}),
 track('Kingdom','gems-produced','Crystal Shift','minedGems',[[100,'Harder'],[500,'Insane'],[2_500,'Hard Demon']],
  goal=>'Collect '+n(goal)+' gems from your Gem Mine.',{symbol:'badgeCrystalShift',color:'#a0dafd'}),
 track('Kingdom','spike-upgrades','Keep off the Lawn','defenceLevel',[[2,'Normal'],[4,'Hard'],[5,'Insane']],
  goal=>'Upgrade a Spike Shooter to Level '+goal+'.',{symbol:'badgeTurret'}),
 track('Kingdom','house-upgrades','From Cottage to Manor','upgradedHomes',[[2,'Normal'],[6,'Hard'],[12,'Insane']],
  goal=>'Finish '+n(goal)+' '+plural(goal,'house upgrade')+'.',{symbol:'badgeManor'}),
 track('Kingdom','kingdom-visits','The Welcome Party','visitors',[[2,'Normal'],[8,'Harder'],[16,'Insane']],
  goal=>'Attract '+n(goal)+' different '+plural(goal,'visitor')+' to your Kingdom.',{symbol:'badgeHandshake'}),

 track('Cards','banner-passport','Banner Passport','bannerVariety',[[2,'Hard'],[3,'Insane']],
  goal=>'Finish opening chests from '+n(goal)+' different Demon Banners.',{href:'#gacha/banners',symbol:'badgePassport',color:'#9bbdff'}),
 track('Cards','pity-insurance','Pity Insurance','bannerGuarantees',[[2,'Harder'],[12,'Insane'],[50,'Hard Demon']],
  goal=>'Reveal '+n(goal)+' Demon Banner '+plural(goal,'draw')+' with a pity guarantee.',{href:'#gacha/banners',symbol:'badgeGuarantee',color:'#e0a8ff'}),
 track('Cards','foil-fusion','Refraction Lab','foilMerges',[[5,'Hard'],[35,'Insane'],[150,'Hard Demon']],
  goal=>'Produce '+n(goal)+' Holo or Antimatter '+plural(goal,'card')+' by merging duplicates.',{href:'#gacha/merge',symbol:'badgeRefraction',color:'#80ece7'}),
 track('Cards','gem-upgrade-pair','Reroute the Odds','upgradePair',[[10,'Hard'],[40,'Harder'],[90,'Hard Demon']],
  goal=>'Raise both Gacha Luck and Extra Gacha Card to Level '+n(goal)+'.',{href:'#economy/upgrades',symbol:'badgeDice',color:'#caf1ae'}),
 track('Cards','foil-trades','Collector’s Post','foilTrades',[[3,'Hard'],[20,'Insane'],[75,'Medium Demon']],
  goal=>'Complete '+n(goal)+' '+plural(goal,'trade')+' with a Holo or Antimatter card on both sides.',{href:'#trading',symbol:'badgeParcel',color:'#ffc9a1'}),
 track('Battle','full-squad-wins','Everyone Comes Home','fullSquadWins',[[5,'Normal'],[35,'Harder'],[150,'Medium Demon']],
  goal=>'Win '+n(goal)+' Arena battles with all four squad members still standing.',{symbol:'badgePartyShield',color:'#ffc283'}),
 track('Battle','arcade-modes','Portal Hopper','arcadeModes',[[1,'Hard'],[2,'Easy Demon']],
  goal=>goal===2?'Clear both a Ship and a Wave course in Games.':'Clear a Ship or Wave course in Games.',{href:'#battle/arcade',symbol:'badgePortals',color:'#aff1c9'}),
 track('Battle','extreme-campaign-clear','Past the Red Line','extremeCampaign',[[extremeCampaignStages.length,'Extreme Demon','Diamond']],
  ()=>'Clear all nine stages of the Extreme Demon campaign chapter.',{symbol:'crown',href:'#battle'}),
 track('Battle','extreme-campaign-medals','The Final Crown','extremeMasteries',[[extremeCampaignStages.length,'Extreme Demon','Radiant']],
  ()=>'Earn all three medals on every stage of the Extreme Demon campaign chapter.',{icon:'/assets/gd-star.png',href:'#battle'}),
 track('Battle','extreme-arcade-tidal','Tidal Conqueror','tidalWave',[[100,'Extreme Demon','Diamond']],
  ()=>'Reach 100% in the Tidal Wave game.',{symbol:'badgePortals',href:'#battle/arcade'}),
 track('Cards','extreme-elite-index','A Place Among Legends','extremeTop100',[[10,'Extreme Demon','Diamond']],
  goal=>'Discover '+n(goal)+' different Extreme Demon cards ranked in the AREDL top 100.',{icon:'/assets/faces/demon-extreme.webp'}),
 track('Cards','extreme-apex-index','The Sharp End','extremeTop25',[[3,'Extreme Demon','Radiant']],
  goal=>'Discover '+n(goal)+' different Extreme Demon cards ranked in the AREDL top 25.',{icon:'/assets/faces/demon-extreme.webp'}),
 track('Cards',noLiferAchievement,'No Lifer','playtimeMs',[[playtimeGoalMs,'Extreme Demon','Radiant']],
  ()=>'Accumulate 12 days (288 hours) of active playtime.',{symbol:'badgeClock',href:'#economy/cubes'}),
 track('Training','three-drill-levels','Triple Threat','tripleDrill',[[10,'Hard'],[30,'Insane'],[60,'Insane Demon']],
  goal=>'Reach Level '+n(goal)+' in Spike, Saw and Endurance training on the same card.',{symbol:'badgeThreeDrills',color:'#f1affa'}),
 extendTrack('Coin mine','machine-variety','Clockwork Orchestra','machineVariety',[[3,'Normal'],[4,'Harder'],[5,'Insane']],
  [[6,'Easy Demon','Platinum'],[mineMachines.length,'Hard Demon','Diamond']],goal=>'Own '+n(goal)+' different Coin Mine machine types.',{icon:mineIcon('orbs'),color:'#ffe09e'}),
 track('Kingdom','building-variety','Market Square','buildingVariety',[[2,'Normal'],[3,'Harder'],[4,'Insane']],
  goal=>'Place '+n(goal)+' different building types in your Kingdom at once.',{symbol:'badgeSquare',color:'#c9f2a7'})
];
const stagesById=new Map(achievements.flatMap(item=>item.stages.map(stage=>[stage.id,{...item,...stage,stageCount:item.stages.length}])));
export const achievementById=id=>stagesById.get(id);

export function trainingLevels(wallet){
 return Object.values(wallet.training||{}).reduce((count,card)=>{
  const levels=drills.reduce((total,key)=>total+Math.max(0,Math.trunc(card[key]||0)),0);
  return count+cardGrowth(card).level-1+levels;
 },0);
}

function armyClears(wallet){
 const series=wallet.armySeries||{};
 return trilogyKeys.filter(key=>(series[key]&7)===7).length;
}

export function achievementProgress(wallet,now=Date.now()){
 const progress=wallet.achievementProgress||{},kingdom=wallet.kingdom,storage=kingdomStorage(wallet);
 const homes=[...kingdomHouses(wallet),...storage.filter(building=>building.kind==='house')];
 const forges=[...kingdomForges(wallet),...storage.filter(building=>building.kind==='forge')];
 const defences=[...kingdomDefences(wallet),...storage.filter(building=>building.kind===spikeKind)];
 const training=Object.values(wallet.training||{});
 const campaign=campaignStages.map(stage=>wallet.campaign?.[stage.id]);
 const extremes=extremeCampaignStages.map(stage=>wallet.campaign?.[stage.id]);
 const gemMines=Boolean(kingdom?.gemMines?.length||storage.some(building=>building.kind==='gem-mine'));
 const arcadeModes=new Set(remixes.filter(remix=>wallet.remixBest?.[remix.id]===100&&
  (remix.mark!=='KEY'||wallet.limboKeysCleared)).map(remix=>remix.mode));
 return {...progress,mine:Math.max(progress.mine||0,mineRate(wallet.mine)),
  battle:progress.battle||0,army:armyClears(wallet),training:progress.training||0,
  houses:homes.length,tower:towerPlan(wallet,now).level,land:landPlan(wallet).level,
  limbo:wallet.limboKeysCleared?100:Math.min(99,wallet.remixBest?.[86084399]||0),trades:progress.trades||0,
  cubes:ownedCubeCount(wallet),
  campaign:campaignStages.filter(stage=>stageCleared(wallet,stage.id)).length,
  masteries:campaign.filter(record=>medalCount(record)===3).length,
  extremeCampaign:extremes.filter(Boolean).length,extremeMasteries:extremes.filter(record=>medalCount(record)===3).length,
  tidalWave:wallet.remixBest?.[tidalVideoId]||0,
  ...Object.fromEntries(Object.entries(wallet.arcadeWins||{}).map(([id,wins])=>['mini-'+id,wins])),
  remixes:Object.values(wallet.remixBest||{}).filter(score=>score===100).length,
  drillLevels:training.reduce((sum,card)=>sum+drills.reduce((total,key)=>total+(card[key]||0),0),0),
  trainedCards:training.filter(card=>cardGrowth(card).level>1||drills.some(key=>card[key]>0)).length,
  spike:Math.max(0,...training.map(card=>card.spike||0)),saw:Math.max(0,...training.map(card=>card.saw||0)),
  endurance:Math.max(0,...training.map(card=>card.endurance||0)),
  machines:mineMachines.reduce((total,machine)=>total+machineOwned(wallet.mine,machine.id),0),
  skills:mineSkills.filter(skill=>skillOwned(wallet.mine,skill.id)).length,
  forgeLevel:Math.max(0,...forges.map(forge=>forgePlan(forge,now).level)),
  defenceLevel:Math.max(0,...defences.map(defence=>spikePlan(defence,now).level)),
  trees:kingdom?.removedTrees?.length||0,
  gemMines:progress.minedGems>=100?3:progress.minedGems>0?2:Number(gemMines),
  upgradedHomes:homes.reduce((total,house)=>total+housePlan(house,now).level-1,0),
  bannerVariety:Object.values(bannerAchievementStat).filter(key=>progress[key]>0).length,
  upgradePair:Math.min(wallet.luck||0,wallet.bonus||0),arcadeModes:arcadeModes.size,
  tripleDrill:Math.max(0,...training.map(card=>Math.min(...drills.map(drill=>card[drill]||0)))),
  machineVariety:mineMachines.filter(machine=>machineOwned(wallet.mine,machine.id)>0).length,
  buildingVariety:[kingdomHouses(wallet),kingdomForges(wallet),kingdomDefences(wallet),kingdom?.gemMines].filter(list=>list?.length).length,
  visitors:Math.max(progress.visitors||0,wallet.discoveredVisitors?.length||0)};
}

export function achievementCount(definition,progress){
 if(!definition.stat.startsWith('card'))return progress[definition.stat]||0;
 const tier=Number(definition.stat.slice(4));
 return progress.byDifficulty?.[tier]||0;
}

function updateCollection(state,records,discoveryDifficulties){
 const byDifficulty=Array(firstCards.length).fill(0);
 let indexed=0,unique=0,demons=0,holos=0,antimatter=0,index=0,extremeTop100=0,extremeTop25=0;
 for(const card of records){
  if(!Array.isArray(card?.row))continue;
  const tier=discoveryDifficulties.get(card.id);
  unique++;
  if(tier!==undefined){
   indexed++;
   if(tier<byDifficulty.length)byDifficulty[tier]++;
   for(const other of discoveryExtras[card.id]||[])if(other!==tier&&other<byDifficulty.length)byDifficulty[other]++;
  }
  const rank=card.row[10];
  if(tier===extremeTier&&Number.isSafeInteger(rank)&&rank>0){
   if(rank<=100)extremeTop100++;
   if(rank<=25)extremeTop25++;
  }
  if(difficulties.indexOf(card.row[6])>=6)demons++;
  if(card.everHolo||card.holoCopies>0)holos++;
  if(card.everAntimatter||card.antimatterCopies>0)antimatter++;
  if(card.indexReward!==undefined)index++;
 }
 Object.assign(state,{byDifficulty,indexed,unique,demons,holos,antimatter,index,extremeTop100,extremeTop25});
}

export function updateAchievements(wallet,{records,changes,discoveryDifficulties,wins=0,traded=0,train=false,trained=0,events={},visitors,
  unlockAll=false,deferDemonKeys=Boolean(wallet.pending)}={},now=Date.now()){
 const state=wallet.achievementProgress??={};
 if(records){
  const owned=new Map(records.map(card=>[card.id,card]));
  for(const [id,card] of changes||[])owned.set(id,card);
  updateCollection(state,owned.values(),discoveryDifficulties);
 }
 if(wins)state.battle=(state.battle||0)+wins;
 if(traded)state.trades=(state.trades||0)+traded;
 if(train)state.training=Math.max(state.training||0,trainingLevels(wallet));
 if(trained)state.training=(state.training||0)+trained;
 for(const [key,count] of Object.entries(events))if(count>0)state[key]=Math.min(Number.MAX_SAFE_INTEGER,(state[key]||0)+count);
 if(visitors>0)state.visitors=Math.max(state.visitors||0,visitors);
 state.mine=Math.max(state.mine||0,mineRate(wallet.mine));
 const progress=achievementProgress(wallet,now),earned=wallet.achievements??={},rewards=wallet.achievementRewards??={};
 const awarded=[];
 function collectStages(item,count){
  let known=unlockAll?item.goal:count;
  for(const stage of item.stages)if(Object.hasOwn(earned,stage.id))known=Math.max(known,stage.goal);
  for(const stage of item.stages){
   if(known<stage.goal)continue;
   earned[stage.id]??=now;
   if(!Object.hasOwn(rewards,stage.id)&&!(stage.previousReward&&Object.hasOwn(rewards,stage.previousReward)))awarded.push(stage);
  }
 }
 for(const item of achievements)if(item!==cubeWardrobe)collectStages(item,achievementCount(item,progress));
 // A newly earned badge can grant a cube and complete the wardrobe in this action.
 collectStages(cubeWardrobe,ownedCubeCount(wallet));
 if(!awarded.length)return awarded;
 // Settle time earned at the old rate before a new permanent income boost takes effect.
 if(awarded.some(stage=>stage.boost.key==='mine'))settleMine(wallet,now);
 const bonus=wallet.achievementBonusBp??={};
 let xp=0,keys=0,gems=0;
 for(const stage of awarded){
  rewards[stage.id]=now;
  bonus[stage.boost.key]=(bonus[stage.boost.key]||0)+Math.round(stage.boost.percent*100);
  xp+=stage.xp;
  keys+=stage.keys;
  gems+=stage.gems||0;
 }
 if(gems)gems=earnGems(wallet,gems*10)/10;
 wallet.achievementRewardXp=(wallet.achievementRewardXp||0)+xp;
 awardPlayerXp(wallet,xp);
 const balance=wallet.demonKeysToClaim||0;
 wallet.demonKeysToClaim=balance+Math.min(keyLimit-balance,keys);
 if(!deferDemonKeys)releaseAchievementKeys(wallet);
 return awarded;
}
