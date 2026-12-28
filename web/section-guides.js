import {cardFace} from './pack-model.js';
import {impossibleCategory} from './impossible-cards.js';
import {coinPackCards,packs} from './pack-engine.js';
import {packStockLimit} from './pack-stock.js';
import {features} from './level-access.js';
import {demonKeyDailyStock,demonKeyPrice} from './demon-keys.js';
import {demonPity} from './demon-banner.js';
import {endlessKeyLimit,endlessKeyResetHours} from './remix-endless.js';
import {startCash} from './lane-battle.js';

export const sectionGuides={
 'level-leaderboard':{title:'Level leaderboard',art:'/assets/faces/demon-extreme.webp',steps:[
  ['Find a level','Search by name, creator, or level ID. Filter by difficulty and sort by downloads, likes, or newest.'],
  ['Open or save it','Select a level for its details and video. Use the bookmark to find it again under Saved.']
 ]},
 'star-levels':{title:'Star levels',art:'/assets/gd-star.png',steps:[
  ['Browse a difficulty','Choose Auto through Insane to see rated levels in that star range.'],
  ['Compare levels','Filter by star rating and switch between downloads, likes, and community difficulty.']
 ]},
 'demon-lists':{title:'Demon lists',art:'/assets/faces/demon-hard.webp',steps:[
  ['Choose a demon tier','Browse Easy through Extreme Demons. Extreme Demons show their AREDL placements.'],
  ['Narrow it down','Search a level or creator. Use the format and sort controls to find the type of level you want.']
 ]},
 'demon-banners':{title:'Demon Banners',art:'/assets/faces/demon-hard.webp',steps:[
  ['Start with 30 Demon Keys','Open the Standard chest with one Demon Key, then flip its five cards. Earn keys from campaign clears and achievements. Draw rewards save as soon as you open a chest.'],
  ['Unlock stronger banners','At Level '+features.demonSpecial.level+', Special gives your chosen level 20× featured weight. Each chest uses one yellow Special Key first, or two Demon Keys if you have none. At Level '+features.demonPro.level+', Pro costs five keys and gives up to 10× odds for Legendary through Apex.'],
  ['Check the guarantees','Each banner has separate '+demonPity.legendary+'- and '+demonPity.mythic+'-draw guarantees. Standard starts at Legendary and Mythic, with both rarities rising one step per banner tier.'],
  ['Review past openings','Open Gacha History to revisit completed pulls, including guaranteed cards and foils.']
 ]},
 'demon-key-shop':{title:'Demon Key Shop',art:'/interface-art/key-shop-demon-key.webp',steps:[
  ['Trade gems for keys','Each Demon Key costs '+demonKeyPrice+' gems. Buy up to '+demonKeyDailyStock+' keys per day. The Key Shop shows when stock resets.']
 ]},
 'pack-shop':{title:'Coin Packs',art:'/assets/packs/coin.png',steps:[
  ['Open a Common pack','Coin Packs open at Level '+features.shop.level+'. A Common pack costs '+packs[0].price+' coins and deals '+coinPackCards+' cards. Difficulty odds vary by pack type.'],
  ['Watch the stock','All coin pack types share up to '+packStockLimit+' packs. Stock refills by one pack per minute online and every 10 minutes while you’re away.']
 ]},
 'pack-results':{title:'Pack results',art:'/assets/packs/common.png',steps:[
  ['Check your new cards','Each pull shows its difficulty and rarity. Holo and Antimatter finishes have their own odds.'],
  ['Keep building','Open My cards to inspect, sort, and train your new cards.']
 ]},
 'gacha-history':{title:'Gacha History',art:'/assets/packs/common.png',onDemand:true,steps:[
  ['Find an opening','Filter by Coin Packs, Demon Banners, or Daily Rewards. Your newest openings appear first.'],
  ['Check your cards','Select an opening to review the cards, their finishes, and any guarantees.']
 ]},
 'my-cards':{title:'My cards',art:'/assets/packs/common.png',steps:[
  ['Find your fighters','Search by name or filter by difficulty. Sort hardest first or rarest first to find your strongest or rarest cards.'],
  ['Level up a card','Open the card and choose Level up card to see which spares you can use and how much XP they give.']
 ]},
 'card-index':{title:'Card index',art:'/assets/ui/card-index-book.webp',steps:[
  ['Track discoveries','Choose a difficulty to see which levels you’ve collected.'],
  ['Claim gems','Collect the one-time gem reward for each discovered level with an available claim. Harder levels award more gems.']
 ]},
 'secret-vault':{title:'Secret vault',art:cardFace(impossibleCategory),steps:[
  ['Review discovered cards','Select a discovered card to see its level details and claim its index reward.'],
  ['Check your collection','Return here to see which secrets you’ve uncovered.']
 ]},
 'merge-station':{title:'Merge station',art:features.merge.art,steps:[
  ['Choose duplicate levels','Fuse two copies of a level into one harder card. The station shows the possible results and gems per pair before you confirm.'],
  ['Merge in batches','Use Multi-merge or Merge all to work through eligible duplicate pairs, strongest first.']
 ]},
 'coin-mine':{title:'Coin mine',art:'/assets/ui/coin-mine.webp',steps:[
  ['Earn coins','Tap the coin to earn directly. Buy machines to build passive income up to about 1.82 billion coins per second.'],
  ['Try GDInvest','After Scratch Cycle, unlock GDInvest for 150 million coins. Open the invest app to trade at the same prices as everyone else. Watch your fees and returns in Portfolio.'],
  ['Collect after a break','Your machines store up to five hours of coins while you’re away. AFK Rewards shows what you earned when you return.']
 ]},
 'gem-upgrades':{title:'Upgrades',art:features.upgrades.art,steps:[
  ['Spend your gems at Level 10','Gacha Luck improves natural pull odds. Extra Gacha Card gives each pack or draw a chance to deal one extra card.'],
  ['Spend Stars','Collect Stars from Kingdom computers. Each level adds 0.1% to every card, up to 40% health and 30% attack. Spending Stars keeps your lifetime total.'],
  ['Choose a purchase size','Check the cost before buying one level, ten levels, or the most you can afford.']
 ]},
 'cube-shop':{title:'Cube shop',art:features.cubes.art,steps:[
  ['Pick a cube','Browse the catalog for Mana Orb prices and achievement rewards. Open the listed achievement to see exactly how to earn its cube.'],
  ['Collect Mana Orbs at Level 8','Unlock the Kingdom, build a Mana Forge under Production in Build Mode, and select its blue bubble to collect Mana Orbs.'],
  ['Choose your colors','Select Customize on an owned cube to change its Primary and Secondary colors or add a colored glow.'],
  ['Equip it','Your equipped cube explores your Kingdom and appears in supported training drills and Games.']
 ]},
 'kingdom-plaza':{title:'Kingdom Plaza',art:'/interface-art/branding/winter-castle.webp',onDemand:true,steps:[
  ['Choose a stage','Enter Plaza to explore or choose a game here. Set the timing offset before your first tutorial.'],
  ['Earn rhythm tokens','Clear Supermarket at 80% or higher, or play either Endless game. Earn up to 1,800 tokens each day.'],
  ['Spend your notes','Visit the gold stall for personal stock. The clan shelf is shared. Boosts start right away and count down offline.']
 ]},
 'kingdom':{title:'Your Kingdom',art:'/interface-art/branding/winter-castle.webp',steps:[
  ['Look around','Drag to orbit the plot, use WASD or Pan to move around, and zoom with the scroll wheel, pinch, or the on-screen buttons.'],
   ['Place a building','Open Build Mode to preview a building and check its cost. Choose a clear spot, then press E or Place. Press R to rotate and Q to cancel.'],
   ['Draw a trail','In Build Mode, choose Draw trail and drag across the ground. Save it to replace the existing pavement. Follow trail controls how residents roam.'],
   ['Collect mana','Build a Mana Forge and wait for the blue bubble. Click the bubble to add its stored mana to your Kingdom.'],
  ['Furnish a house','Choose Computer under Production in Build Mode. Pick an available GD House and a floor tile for the desk. Assign a resident and press Play GD to earn Stars. Tower Level 3 unlocks a second computer and Tower Level 5 unlocks a third.'],
  ['Attract visitors','Each creator needs the Kingdom rating and lifetime Stars shown in the Residents Index, plus a free housing slot. Level 1 and 2 houses hold one resident. Houses at Level 3 or higher hold two.']
 ]},
 'battle-campaign':{title:'Battle campaign',art:'/assets/faces/demon-extreme.webp',steps:[
  ['Build your squad','Choose one to four different cards from your collection. Start at the earliest unlocked campaign stage.'],
  ['Plan your moves','Click an enemy card to target it or an ally card to choose who takes the turn. Check Tactics & log for damage estimates and enemy intent.'],
  ['Clear the objectives','Each of the ten chapters has an Easy, Medium and Hard encounter. Win to unlock the next fight and earn 10 Demon Keys on its first clear.']
 ]},
 'arena-multiplayer':{title:features.pvp.name,art:'/assets/ui/pvp-globe.webp',onDemand:true,steps:[
  ['Find a player','Use Edit squad to choose and order four different cards. Starter loans are available until you save your own team. Find a player matches by Elo and squad strength from your first placement.'],
  ['Complete your placements','Your first three matches count as placements. You can face a live rival or choose Practice placement against a computer opponent.'],
  ['Take your turn','Choose an enemy and strike for one charge, guard for two, or spend two on a signature. Your surviving cards take turns in squad order. You have three minutes to act on your turn.'],
  ['Earn Elo','Defeat the opposing squad to win. Your opponent’s rating and the health remaining on both sides affect the Elo shown after the match.']
 ]},
 'battle-arenas':{title:'Battle arenas',art:'/assets/ui/arena-swords.webp',steps:[
  ['Choose a difficulty','Equip one to four cards and choose an arena. Stronger opponents award more coins.'],
  ['Watch enemy intent','Your squad takes turns in order. Select a rival card to target it, then pick a move from Turn controls.']
 ]},
 'army-mode':{title:'Army mode',art:'/assets/faces/demon-extreme.webp',steps:[
  ['Deploy up to ten units','Equip cards, then pick a trilogy. Destroy each rival tower to clear the trilogy. The boss returns after you defeat it.'],
  ['Move the camera','Drag sideways or press A and D. Watch both towers. Units march and attack on their own.'],
  ['Fight in real time','Start with '+startCash()+' GD. Deploy a Flow 1 defender, then upgrade Flow at the bank to afford Demons. SPA is seconds per attack.']
 ]},
 'training-cards-2':{title:'Upgrades',art:'/assets/ui/build-tools.webp',steps:[
  ['Pick your trainee','Choose a card, then check its level, attack and HP. That card earns the upgrades from your drills.'],
  ['Feed spare cards','Choose Level up card to feed standard copies. Stronger cards give more XP. The spare cards option keeps one of each by default. Feed all starts with the weakest and stops at the cap. Review any top-15 cards before confirming.'],
  ['Choose a card and drill','Merge faces in Level Difficulty to train spikes, weave gates to train saws, or thread portals to train durability.'],
  ['Beat your best','Earn card XP and drill upgrades. Use How to Play inside each game for its controls.']
 ]},
 'meme-levels':{title:'Games',art:'/assets/ui/mini-games.webp',steps:[
  ['Music Library','Open the gear in a game or pause menu to choose a soundtrack. Each game remembers your choice on this device.'],
  ['Geometry Dash','Tidal Wave, Bloodbath, B, and LIMBO have Normal and Endless courses with their own controls.'],
  ['Puzzle','Use clues to reveal images in Nonogram, or read difficulty faces to find safe tiles in Minesweeper. Solve a daily or endless Geometry Wordle with seven guesses.'],
  ['Fun','In GDKrillion, rare answers launch your cube higher. Play solo or share a room code with up to three friends. Highest total wins. In Harder or Easier, the Haver picks a level. The Guesser asks questions and makes one final guess in ten minutes.'],
  ['GDKrillion wagers','Only confirm a card if you are willing to lose it. All players must agree, and the winner gets every card. The daily limit is three wager starts.'],
  ['Earn Demon Keys','Each puzzle pays up to 10 keys per UTC day. Fun games and Normal courses each pay up to 5. Endless courses share '+endlessKeyLimit+' keys every '+endlessKeyResetHours+' hours.'],
 ]},
 'daily-rewards':{title:'Daily rewards',art:'/assets/ui/daily-reward.webp',onDemand:true,steps:[
  ['Claim a reward','Use the claim button for today’s reward. The seven-day calendar tracks your claims, and the timer shows when the next reward unlocks.'],
  ['Finish an opening','If your reward includes a draw, finish flipping its cards to see what you collected.']
 ]},
 'progression':{title:'Progression',art:'/assets/ui/player-xp.webp',onDemand:true,steps:[
  ['Check your next unlock','The XP bar shows how far you are from your next player level. Upcoming unlocks lists the features ahead.'],
  ['Inspect your boosts','Achievement boosts shows the bonuses you have earned. Select All achievements to browse their requirements.']
 ]},
 'achievements':{title:'Achievement badges',art:'/assets/ui/crown.webp',onDemand:true,steps:[
  ['Choose a badge','Open a badge to see its stages, requirements and rewards.'],
  ['Track progress','The badge shows the stages you have earned and how much remains for the next one.']
 ]},
 'trading':{title:'Trading',art:'/assets/ui/trade-arrows.webp',onDemand:true,steps:[
  ['Make an offer','Use Find player to choose a trading partner and select the cards on each side. Review the offer before sending it.'],
  ['Review offers','Incoming and Outgoing show your open offers. Completed trades appear in History.']
 ]},
 'player-ranks':{title:'Player leaderboard',art:'/assets/faces/demon-extreme.webp',steps:[
  ['Build your collection','Each distinct owned card adds its HP and three times its Attack to your Power. Training raises both stats.'],
  ['Raise your player level','Opening packs, beating rivals, training, and building earn player XP. The blue bar shows progress to your next level.']
 ]},
 'saved-levels':{title:'Saved levels',art:'/interface-art/branding/winter-icon.png',steps:[
  ['Keep levels nearby','Use the bookmark on any level to add it here.'],
  ['Return to a favorite','Open a bookmarked level for its details, or click the bookmark again to remove it.']
 ]},
};

const gachaGuides={'banner-test':'demon-banners',banners:'demon-banners',keys:'demon-key-shop',shop:'pack-shop',collection:'my-cards',history:'gacha-history',index:'card-index',vault:'secret-vault',
 merge:'merge-station',mine:'coin-mine',upgrades:'gem-upgrades',results:'pack-results',cubes:'cube-shop'};
const battleGuides={arena:'battle-arenas',pvp:'arena-multiplayer',campaign:'battle-campaign',army:'army-mode',training:'training-cards-2',arcade:'meme-levels'};
const mainGuides={leaderboard:'level-leaderboard',stars:'star-levels',demons:'demon-lists',kingdom:'kingdom',saved:'saved-levels',trading:'trading',progression:'progression'};

export function sectionGuideId(section,tier){
 if(section==='economy'&&tier==='soon')return 'kingdom-plaza';
 if(section==='leaderboard'&&tier==='daily-rewards')return 'daily-rewards';
 if(section==='progression'&&tier==='achievements')return 'achievements';
 if(section==='leaderboard'&&tier==='players')return 'player-ranks';
 if(section==='gacha'||section==='economy')return gachaGuides[tier];
 if(section==='battle')return battleGuides[tier];
 return mainGuides[section];
}
