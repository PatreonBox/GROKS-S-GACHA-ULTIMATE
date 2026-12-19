import {coinPackNames,coinPackIcon} from './coin-pack-tiers.js';
import {dropAccessName,dropUnlocks} from './drop-access.js';
import {rarityGroupLabel} from './card-rarity.js';

export const features={
 shop:{level:2,name:'Coin packs',href:'#gacha/packs',art:'/assets/packs/coin.png',detail:'Spend coins on Common, Uncommon and Rare packs.'},
 soon:{level:15,name:'Kingdom Plaza',href:'#economy/soon',icon:'clock',art:'/interface-art/branding/winter-castle.webp',detail:'Hang out with friends, play rhythm games and spend Rhythm Tokens.'},
 mine:{level:3,name:'Coin mine',href:'#economy/mine',icon:'mine',art:'/assets/ui/coin-mine.webp',detail:'Tap for coins and build machines for steady income.'},
 training:{level:3,name:'Upgrades',href:'#battle/training',icon:'buildTools',art:'/assets/ui/build-tools.webp',detail:'Run drills and strengthen your cards.'},
 arcade:{level:4,name:'Games',href:'#battle/arcade',icon:'minigames',art:'/assets/ui/mini-games.webp',detail:'Play Geometry Dash courses to earn Demon Keys.'},
 puzzle:{level:5,name:'Puzzle Games',href:'#battle/arcade',art:'/arcade-art/category-puzzle.webp',detail:'Play Ghess!, Minesweeper, Nonogram and Geometry Wordle.'},
 fun:{level:8,name:'Fun Games',href:'#battle/arcade',art:'/arcade-art/category-fun.png',detail:'Play GDKrillion, Orb Roulette and Harder or Easier.'},
 merge:{level:5,name:'Merge station',href:'#gacha/merge',icon:'grid',art:'/assets/ui/merge-cards.png',detail:'Fuse duplicate cards and claim gems.'},
 demonSpecial:{level:5,name:'Special Demon banner',href:'#gacha/demon',icon:'demon',art:'/assets/faces/demon-hard.webp',detail:'Choose a level to focus with Demon Keys.'},
 bulk:{level:7,name:'Custom draws & Open Max',href:'#gacha/demon',art:'/assets/ui/bulk-like.png',detail:'Draw up to 200 chests at once or use Open Max.'},
 kingdom:{level:8,name:'Kingdom',href:'#kingdom',icon:'kingdom',art:'/interface-art/branding/winter-castle.webp',detail:'Build a village and discover visiting creators.'},
 arena:{level:8,name:'Arena',href:'#battle/arena',icon:'arena',detail:'Fight opposing squads for coins and XP.'},
 pvp:{level:8,name:'PVP Arena',href:'#battle/pvp',icon:'pvp',detail:'Build a squad and battle players for Elo.'},
 army:{level:8,name:'Army mode',href:'#battle/army',icon:'battle',detail:'Deploy a squad in real-time battles.'},
 cubes:{level:8,name:'Cube shop',href:'#economy/cubes',icon:'box',art:'/assets/ui/cube-shop-bag.webp',detail:'Buy cubes with Mana Orbs earned in your Kingdom.'},
 upgrades:{level:10,name:'Upgrades',href:'#economy/upgrades',icon:'spark',art:'/assets/ui/gem-upgrades.png',detail:'Spend gems on draws and Stars on card health and attack.'},
 clans:{level:10,name:'Clans',href:'#economy/mine',art:'/community-art/shield.webp',detail:'Join or create a clan in Economy.'},
 trading:{level:15,name:'Trading',href:'#trading',icon:'trade',detail:'Find players and exchange cards at Level 15.'},
 towerExpansion:{level:15,name:'Tower Level 3',href:'#kingdom',icon:'tower',detail:'Complete the Tower Level 2 buildings and upgrade your three-lot Kingdom.'},
 demonPro:{level:7,name:'Pro Demon banner',href:'#gacha/demon',icon:'demon',art:'/assets/faces/demon-hard.webp',detail:'Spend five Demon Keys per draw for higher premium rarity odds.'}
};
export const packLevels={common:features.shop.level,uncommon:features.shop.level,rare:features.shop.level,'super-rare':5,epic:8,legendary:14,mythic:20,godly:30};
const milestones=[
 ...dropUnlocks.map(access=>({
  level:access.level,name:dropAccessName(access),href:'#gacha',difficulty:access.name,detail:access.fullList?'Eligible in Demon banners and Godly packs.':access.rarity===11?'Divine at #4–29 and Apex at #1–3 on the Extreme Demon list.':access.rankFloor?rarityGroupLabel(access.rarity,access.name)+'.':'Available in eligible pack and banner draws.'
 })),
 ...Object.values(features),
 ...Object.entries(coinPackNames).filter(([id])=>packLevels[id]>features.shop.level).map(([id,name])=>({
  level:packLevels[id],name:name+' pack',href:'#gacha/'+id,art:coinPackIcon(id),detail:'Available in the Pack shop.'
 }))
].sort((a,b)=>a.level-b.level);
export const featureLevel=id=>Object.hasOwn(features,id)?features[id].level:0;
export const hasKeptKingdom=wallet=>Boolean(wallet?.keptKingdom&&wallet.kingdom);
export const nextUnlocks=(level,count=4)=>milestones.filter(item=>item.level>level).slice(0,count);
export const unlockedBetween=(from,to)=>milestones.filter(item=>item.level>from&&item.level<=to);
export const towerPlayerLevel=target=>target>=3?features.towerExpansion.level:features.kingdom.level;
export const levelCue=(from,to)=>Math.floor(to/5)>Math.floor(from/5)?'levelMilestone':to-from>1?'levelMulti':'levelSingle';
