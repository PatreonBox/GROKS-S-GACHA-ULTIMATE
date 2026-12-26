import {dailyPrizes} from './daily-prizes.js';
import {safeLevels} from './clan-safe.js';
import {availableVisitorSlots} from './kingdom-visitor-catalog.js';
import {houseUpgrades} from './kingdom-rules.js';
import {features,unlockedBetween} from './level-access.js';
import {drillGuide} from './minigame-guide.js';
import {mineMachines,mineSkills,mineLevelCap,quoteMachine} from './mine-economy.js';
import {catalogue} from './wiki-data.js';
import {artwork as ART} from './wiki-art.js';
import {wikiTheme} from './wiki-theme.js';
import {spark} from './kingdom-motion.js';
export function mountWiki({shadow,session,request,initial,go,close,sound,refresh,signal}){
 const fontKey='kingdomWikiFonts';
 if(!document.getElementById(fontKey)){
  const fonts=document.createElement('style');fonts.id=fontKey;fonts.textContent=wikiTheme.fonts;document.head.append(fonts);
 }
 const root=document.createElement('div'),skin=document.createElement('style');
 skin.textContent=wikiTheme.styles;root.className='paper';root.innerHTML=wikiTheme.layout;
 shadow.replaceChildren(skin,root);
 const vault=session.owned.length>0;
 const D={...catalogue,skills:mineSkills,machines:mineMachines.map(m=>({...m,first:quoteMachine({coins:0},m.id).cost})),drill:catalogue.drill.map(d=>({...d,...drillGuide(d.type,d)})),list:[...session.owned,...catalogue.list],
  cardCategories:catalogue.cardCategories.slice(0,vault?12:11),cardRarities:catalogue.cardRarities.slice(0,vault?13:12),
  unlocks:unlockedBetween(0,Infinity).filter(u=>u!==features.soon&&(vault||u.difficulty!=='Impossible'))};
 const send=body=>request({...body,request:crypto.randomUUID()});
 let current=initial||'home',visit=0;
const $=s=>root.querySelector(s), $$=s=>Array.from(root.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/\s+/g,' ').trim();
const has=(text,q)=>q.split(' ').every(w=>text.includes(w));
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const short=n=>n<10000?fmt(n):new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}).format(n);
const img=(key,alt='')=>[...mineMachines,...mineSkills].some(m=>m.art===key)?'<img src="'+esc(key)+'" alt="'+esc(alt)+'" draggable="false">':`<img data-art="${esc(ART[key]?key:'info')}" alt="${esc(alt)}" draggable="false">`;
function paint(host=root){for(const i of host.querySelectorAll('img[data-art]:not([src])'))i.src=ART[i.dataset.art]||ART.info}
const link=(id,text)=>`<a class="link" href="#${esc(id)}">${esc(text)}</a>`;
const links=rows=>'<div class="links">'+rows.map(([id,t])=>link(id,t)).join('')+'</div>';
const play=(route,label='Open in game')=>route&&!session.preview?`<button class="cta" data-route="${esc(route)}">${esc(label)} <span>→</span></button>`:'';
const icon=(im,t)=>'<span class="icontext">'+img(im)+esc(t)+'</span>';
const tag=(title,art='')=>'<span class="tag">'+(art?img(art):'')+esc(title)+'</span>';
const facts=arr=>'<div class="facts">'+arr.map(([k,v])=>'<span>'+esc(k)+' <b>'+esc(v)+'</b></span>').join('')+'</div>';
const heading=t=>'<h2>'+esc(t)+'</h2>',para=s=>'<p>'+s+'</p>';
const note=(t,s,warn=false)=>'<div class="note'+(warn?' warn':'')+'">'+img(warn?'lock':'info')+'<div><b>'+esc(t)+'</b> '+s+'</div></div>';
const steps=items=>'<ol class="steps">'+items.map(([t,s])=>'<li><h3>'+esc(t)+'</h3><p>'+esc(s)+'</p></li>').join('')+'</ol>';
const table=(labels,rows)=>'<div class="tablebox" tabindex="0"><table><thead><tr>'+labels.map(s=>'<th scope="col">'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const fold=(title,desc,body,art='',id='')=>`<details class="fold" ${id?'id="'+esc(id)+'"':''}><summary>${art?img(art):''}<span><b>${esc(title)}</b>${desc?'<small>'+esc(desc)+'</small>':''}</span></summary><div class="inside">${body}</div></details>`;
const field=(label,markup)=>'<label><span>'+esc(label)+'</span>'+markup+'</label>';
const filter=(label,hint='Type to filter…',id='filter')=>field(label,`<input type="search" id="${id}" placeholder="${esc(hint)}" autocomplete="off">`);
const select=(label,id,options,all='')=>field(label,'<select id="'+id+'">'+(all?'<option value="">'+esc(all)+'</option>':'')+options.map(([key,t])=>'<option value="'+esc(key)+'">'+esc(t)+'</option>').join('')+'</select>');
const tools=(...s)=>'<div class="tools">'+s.join('')+'</div>';
const numField=(label,id,n,min,max)=>field(label,`<input type="number" inputmode="numeric" id="${id}" step="1" value="${n}" min="${min}" max="${max}">`);
const decimal=n=>Number.isSafeInteger(n)&&n>0;
const searchTable=(label,hint)=>tools(filter(label,hint))+'<div id="count" class="resultcount" aria-live="polite"></div><div id="results"></div>';
const cards=new Map(D.list.map(r=>[String(r[0]),r])),cubes=new Map(D.cubes.map(r=>[r.number,r]));
const tier=i=>D.cardCategories[i],rarity=i=>D.cardRarities[i].label;
const refCard=id=>link('card/'+id,cards.get(String(id))?.[1]||'#'+id);
const goals=new Map(D.badges.flatMap(b=>b.stages.map(s=>[s.id,{b,s}])));
const skillMap=new Map(D.skills.map(s=>[s.id,s]));
const skillName=id=>skillMap.get(id)?.name||id;
const machineName=id=>D.machines.find(m=>m.id===id)?.name||id;
const rankName=r=>r[3]===10&&r[5]?' · #'+fmt(r[5]):'';
const prize=d=>[d.keys&&fmt(d.keys)+' Demon Keys',d.gems&&fmt(d.gems)+' gems',d.draws&&d.draws+(d.banner==='standard'?' Standard chests':' Pro draws'),d.specialKeys&&d.specialKeys+' Special Keys',d.luck&&d.luck+'× gacha luck for '+d.minutes+' min',d.coinPercent&&d.coinPercent+'% of coin balance'].filter(Boolean).join(' + ');
const sections=['Start here','Cards & packs','Economy','Kingdom','Battles','Games','Players & levels','Help'];
const pages=new Map();
function page(id,section,title,art,route,summary,more='',related='',words='',guide=true){
 const g=D.guides[id];
 const body=()=> (guide&&g?heading('How it works')+steps(g.steps):'')+(typeof more==='function'?more():more);
 pages.set(id,{id,group:sections[section],title,art:art||g?.art||'info',route,summary,body,related:related?related.split(' '):[],words});
}
const tasks=[
 ['demon-banners','Complete ten Standard draws in the tutorial.'],
 ['my-cards','Lock a copy you want to keep.'],
 ['battle-campaign','Build a squad and clear RETRY.'],
 ['card-index','Claim your first Card Index gems.'],
 ['coin-mine','Reach Level 3 and buy an Auto Cursor.'],
 ['kingdom','Reach Level 8 and build a Mana Forge.']
];
page('start',0,'First steps','start','menu','From a fresh account to your first squad, machines and Kingdom.',()=>heading('Your first ten minutes')+steps([
 ['Sign in with Discord','Use the same account on every device. Start the guide or tap Skip tutorial. Either way you get ten starter keys.'],
 ['Draw ten times','Open Standard on the Demon Banners screen. Each draw costs one key and deals five cards. Turn the cards over, then open My Cards.'],
 ['Keep a strong copy','Inspect the copies of a level before you spend them. Lock the one you want to train. A star also puts it in Favorites.'],
 ['Clear RETRY','Add up to four different levels, select an enemy and focus your attacks. Win to reach Level 1. Visit your Card Index to unlock the Level 3 Coin Mine lesson.'],
 ['Collect the rewards','Tap the coin three times. Open Enter code for Discord codes. Then visit Gacha and buy a Common pack with coins.']
])+heading('Starter checklist')+checklist()+heading('Choose your next goal')+links([['quests','Choose a quest'],['progression','See every unlock'],['cube/459','Unlock Cube 459'],['invest','Open GDInvest'],['meme-levels','Play with friends']])+note('Private progress','Checked goals and saved articles stay in your GD Kingdom account. Nothing in the wiki spends currency or changes your game save.'),'progression currencies daily-rewards','tutorial starter beginner how to play first pulls start account');
page('quests',0,'Quests','quests','quests','Claim up to 8 dailies and 2 weeklies. Open the board to see your progress and reset times.',
 heading('Daily quests')+steps([
 ['Pick a quest','The board shows up to five at once. Follow the shortcut by an objective to open its game.'],
 ['Play the objective','Saw Run clears add up across attempts. For a 1,200-point Level Difficulty goal, each qualifying run counts once. Daily climb takes five prompts and three valid jumps in one finished GDKrillion game.'],
 ['Use your refresh','Choose one unfinished daily to replace at the same difficulty. Only that quest loses progress. You can hold one refresh. It returns six hours after use, even across the daily reset.'],
 ['Claim your reward','Claim a completed quest to make room for another. Daily claims reset at 00:00 UTC.']
 ])+heading('Weekly quests')+para('Choose two of three Insane or Demon quests. Each includes two goals and an active-day target. Weeklies reset on Monday at 00:00 UTC. You can’t refresh them.')+
 heading('Demon Keys')+table(['Difficulty','Daily','Weekly'],[['Easy','3','–'],['Normal','4','–'],['Hard','5','–'],['Harder','8','–'],['Insane','10','50'],['Demon','15','80']])+
 note('Level bonus','XP and diamonds rise 1% per level after Level 1, up to 40%. Weeklies pay 10× the daily XP and diamonds for the same difficulty. Key amounts stay fixed.'),'daily-rewards achievements clans','daily weekly reroll refresh timers rewards keys');
page('clans',6,'Clans','crown','clans','Find a clan under Economy. Join or create one at Level '+features.clans.level+'.',heading('Find your clan')+steps([
 ['Check the requirements','Compare your level, Arena Elo, card power and tower level with the clan requirements. An invitation is required for private and invite-only clans.'],
 ['Join or create','Joining is free. Creating a clan costs 100 million coins, 1,500 diamonds and 3 Demon Keys. You can belong to one clan at a time.'],
 ['Meet your clan','Use My clan to see members, Chat to make plans and Benefits to check your next tier.']
 ])+heading('Clan benefits')+para('The Elo goals are 500, 4,000 and 12,000. Combined levels and base card power also count. All three totals must meet the requirement. XP and coin bonuses apply automatically. At tier 1 and above, collect your gift in Benefits once per day before 00:00 UTC.')+
 heading('Clan Safe')+para('Open Clan Safe in your clan. Enter a whole coin amount or use Fill goal to cover the gap up to your balance. Confirm to deposit permanently. All current members share the rewards. Higher attack and luck tiers replace earlier bonuses.')+
 table(['Total deposits','Member benefit'],safeLevels.map(({goal,name})=>[fmt(Number(goal)),name]))+
 heading('Clan quests')+para('Go viral requires eight current members, 300 billion coins earned and 10,000 cards pulled while in the clan. Each member gets 60 gems and 30 keys. Then Arcade relay needs 2,000 Saw Run clears and twenty Level Difficulty scores of 1,200 or more for 80 gems and 40 keys each. Everyone on the roster at completion gets paid once, even offline.')+
 heading('Customize clan')+para('Owners can change the clan icon for 500 gems. Owners and co-owners can pick colors for free, buy a frame for 500 gems and 20 keys, or upload a still banner for 1,500 gems. Aim for 960 × 192 pixels. Reusing your saved image or frame is free.')+
 heading('Invites and privacy')+para('Trusted members and higher ranks can invite by username, player ID or profile. Check the bell for invites and clan changes. In Friends → Settings, choose who can see your clan, invite you or chat. Use the smiley or type :skul and choose 💀.')+
 note('Leaving a clan','Transfer ownership first if other members remain. Leaving, getting kicked or being banned starts a 48-hour wait before joining or creating another clan. A ban also permanently blocks rejoining that clan.'),'quests profile player-ranks','membership clan chat friend invites roles daily rewards');
page('progression',0,'Level unlocks',null,'progression','Check every feature milestone and work out the XP needed for a target level.',()=>heading('XP calculator')+tools(numField('Current total player XP','xp',0,0,Number.MAX_SAFE_INTEGER),numField('Target level','lv',8,1,100))+'<div id="calc" aria-live="polite"></div>'+para('Use total player XP, including completed levels. Card XP goes toward one copy. This calculator lists targets through Level 100.')+heading('Player milestones')+table(['Level','Total XP','New unlocks'],[1,...new Set(D.unlocks.map(x=>x.level))].map(l=>[l,fmt(D.xp[l]),l===1?'Complete the tutorial battle':D.unlocks.filter(x=>x.level===l).map(x=>esc(x.name)).join(' · ')]))+note('Drop access','Unlocking a rarity lets it enter eligible draws. The actual chance still depends on the pack, banner and your level. See the opening screen for your own odds.'),'achievements pack-shop training-cards-2','rank unlock requirement player xp exp leveling up chart');
page('currencies',0,'Currencies','gem','progression','Where to earn each resource and what to buy with it.',heading('Resource guide')+table(['Resource','Earn it','Spend or use it'],[
 [icon('coin','Coins'),'Mine machines, battle wins and daily rewards.','Buy packs, machines, buildings and GDInvest units.'],
 [icon('gem','Gems'),'Quests, Card Index, merges, Army clears, the Gem Mine and daily rewards.','Buy Demon Keys, gem upgrades and certain mine skills.'],
 [icon('key','Demon Keys'),'Quests, first campaign clears, achievements, Army, daily rewards and Games.','Open Standard, Special and Pro chests.'],
 [icon('mana','Mana Orbs'),'Build a Mana Forge and collect the blue bubble.','Buy cubes or improve the Kingdom.'],
 [icon('star','Stars'),'Put a Computer in a house and assign a resident to play GD.','Lifetime Stars help qualify visitors.'],
 [icon('trophy','Elo'),'Play ranked PVP matches after placements.','A rating for matchmaking and ranks.']
])+heading('What to spend first')+para('A few machines keep producing while you play. Once they cover the cost of your next Common pack, compare a skill upgrade with a new machine. If you are saving for a cube, leave enough mana to upgrade the Tower first.'),'demon-key-shop coin-mine kingdom','diamond money coins mana orbs stars keys elo currency balance');
page('daily-rewards',0,'Daily rewards','daily','menu/daily-rewards','Plan all 14 claims, including the day-five coin bonus.',heading('Two weeks of rewards')+table(['Claim','Reward'],dailyPrizes.map((r,i)=>[i+1,prize(r)]))+note('Before claim 5','The coin reward uses your balance at claim time, up to the wallet limit. Claiming before a big purchase can increase the bonus.')+para('Claims advance once per UTC day. Missing a day keeps your place. Day 7 unlocks the second row. Day 12 opens 50 Standard chests for free. Special chests use one yellow Special Key each before charging two Demon Keys for each remaining chest.'),'demon-banners gacha-history meme-levels','dailies day 7 day 14 special keys login daily reward');
page('achievements',0,'Achievements','trophy','progression/achievements','Find all 76 badges, 312 goals, permanent boosts and cube rewards.',()=>heading('Badge directory')+searchTable('Search achievements','Badge, goal, group or cube number'),'progression cube-shop player-ranks','badges milestones permanent boost xp keys');
page('cards',1,'Card database','bag','gacha/index','Find every collectible level by name, ID or creator. Compare untrained Standard copies.',()=>tools(filter('Search '+fmt(D.list.length)+' cards','Try GRIEF, Ka1sa or a level ID'),select('Difficulty','tier',D.cardCategories.map((t,i)=>[i,t]),'All difficulties'),select('Rarity','rarity',D.cardRarities.map((r,i)=>[i,r.label]),'All rarities'),select('Sort by','sort',[['rank','Rarest first'],['easy','Easiest first'],['hp','Highest HP'],['atk','Highest attack'],['az','Name A–Z']]))+'<div class="resultcount" id="count" aria-live="polite"></div><div id="results" class="cardgrid"></div><div class="pagebar" id="pager"></div>','my-cards card-index secret-vault','catalog catalogue all cards HP ATK database stats rank',false);
page('demon-banners',1,'Demon Banners','chest-standard','gacha/banners','Choose the right chest for your keys and check its two guarantees.',heading('Draw costs and guarantees')+table(['Banner','Cost','50 draws','200 draws'],D.banners.map(b=>[icon('chest-'+b.id,b.name)+'<small>'+(b.level?'Level '+b.level:'Starter')+'</small>',b.cost+(b.cost===1?' key':' keys'),...b.guarantees.map(([,rarity,lv])=>rarity+'<small>Level '+lv+'</small>')]))+para('From Level 7, enter a custom count or press Max for as many draws as you can afford, up to 200. Use Draw again on your results to repeat. Each draw deals five cards before extra-card bonuses. A guarantee uses its own banner counter and requires access to that rarity. Check the counter before switching chests.')+steps([['Standard','Use one key per draw while you build a squad. A fresh account starts with 30 keys before tutorial rewards.'],['Special','At Level 5, choose a target to give it 20× its usual featured weight. A featured level can still take many draws.'],['Pro','At Level 7, spend five keys per draw for up to 10× weighting on Legendary through Apex. The guarantees here have higher level requirements.']])+note('Draws save immediately','Use Gacha History to review an opening if you missed the flips.'),'demon-key-shop pack-shop gacha-history','gacha summons odds chance pity focus legendary mythic',false);
page('demon-key-shop',1,'Demon Key Shop','key','gacha/keys','Exchange gems for keys or earn them by playing.',heading('Gem budget')+table(['Keys','Gems','Enough for'],[[1,15,'One Standard draw'],[10,150,'Five Special draws'],[25,375,'Five Pro draws'],[50,750,'Ten Pro draws']])+para('Try an uncleared campaign stage or an achievement before spending your gems. Open Games to check each game’s remaining key allowance.'),'battle-campaign meme-levels currencies','chest shop keys diamonds daily stock');
page('pack-shop',1,'Coin packs','pack-godly','gacha/packs','Compare all eight pack prices, levels and opening XP.',heading('Pack prices')+table(['Pack','Level','Coins','Base XP'],D.packs.map(p=>[icon('pack-'+p.id,p.name),p.level,fmt(p.price),p.xp]))+para('A coin pack gives four cards before bonus rolls. Check the odds panel for the actual difficulty mix. The shared pack XP allowance counts up to 50 eligible openings in a rolling hour. Stock refills separately.'),'demon-banners coin-mine gem-upgrades','buy cost gacha normal rare pack shop restock');
page('my-cards',1,'My Cards','bag','gacha/collection','Find the right duplicate and protect your favorite pulls.',heading('Protect a specific copy')+steps([
 ['Select the copy first','Open a level and switch to the exact print you want to keep. Check the finish and condition. Different copies can have different training.'],
 ['Lock without a star','Use the padlock. The selected copy is protected from selling, feeding, merging, breaking and trading. A lock appears at the top right of the card.'],
 ['Add a favorite','Tap the star to favorite and lock the copy. Removing the star keeps the lock. To use that copy as material, unlock it separately.'],
 ['Find it again','Choose Favorites or Locked in the collection. Select a corner icon to inspect the protected duplicate.']
])+heading('Finishes and condition')+table(['Finish','Base roll','Combat multiplier'],[['Standard','97.9%','1×'],['Holo','2%','1.4×'],['Antimatter','0.1%','2.2×']])+para('Finish and rarity are separate. Mint, Bent, Severely bent and Ripped copies retain 100%, 85%, 70% and 20% of mint trade value respectively. Inspect a copy before confirming a change.')+note('Protect valuable duplicates','Lock the exact copy before a bulk action. If you want to keep both a Mint Standard and a Holo, protect each one.',true),'cards merge-station training-cards-2','lock unlock favourite favorite favorites duplicate copies star protection break sell condition bent mint ripped holographic antimatter');
page('pack-results',1,'Opening a pack','pack-common','gacha/history','Read the reveal, compare finishes and find your new cards.',heading('What to check')+para('Difficulty describes the level. Rarity describes its card tier. Finish tells you whether this physical copy is Standard, Holo or Antimatter. Two cards with the same name may have different stats.')+links([['my-cards','Protect a pull'],['cards','Look up base stats']]),'my-cards gacha-history','opening pack cover flip pull reveal');
page('gacha-history',1,'Gacha History','folder','gacha/history','Recover missed reveals and review earlier openings.',heading('After a reload')+para('Open the history before buying again. If a purchase appears there, select it to review the result. For fusions, switch to Merge History. Confirm the level and finish in My Cards.'),'pack-results my-cards merge-station','pull logs failed missing card open');
page('card-index',1,'Card Index',null,'gacha/index','Track discoveries, collect gem rewards and see the rarity ladder.',heading('Rarity ladder')+table(['Rarity','Eligible cards'],D.cardRarities.map((r,i)=>[esc(r.label),['Auto, Easy, Normal','Hard, Harder','Insane, Easy Demon','Medium Demon, Hard Demon','Insane Demon and unranked or #1,500+ Extreme Demons','Extreme #800–1,499','Extreme #400–799','Extreme #151–399','Extreme #76–150','Extreme #30–75','Extreme #4–29','Extreme #1–3','Secret Vault'][i]]))+para('The database shows a first-discovery reward for each level. Duplicate copies do not create a second claim.'),'cards secret-vault progression','rarity ladder claim all discovery dex ranks extreme demon gems diamonds');
page('secret-vault',1,'My Secret Vault',null,'gacha/vault','Only the Impossible cards you currently own appear here.',()=>heading('Your cards')+para('Choose a card to see its stats or talk with other owners. If you trade, sell or fuse your last copy, its page leaves your wiki until you get another copy.')+links(session.owned.map(r=>['card/'+r[0],r[1]])),'cards my-cards','impossible ILL vault',false);
page('merge-station',1,'Merge Station',null,'gacha/merge','Fuse spare copies from Level 5 and review every result before confirming.',heading('Merge or feed?')+table(['Goal','Action'],[['A different level','Check the possible outcomes for a pair, then merge.'],['A stronger copy','Select a trainee, choose Level up card and inspect the XP preview.'],['Keep a collector print','Select that print and lock it before using Multi-merge or Feed all.']])+note('Keep one for your squad','A pair can use both duplicates. Check the number you will have left before confirming.',true),'my-cards training-cards-2 gacha-history','fusion combine duplicates merge batch materials feed');
page('coin-mine',2,'Coin Mine',null,'economy/mine','Start at Level 3. Turn taps into steady income and grow nine machine types.',heading('Buying your first machines')+para('Tap the coin, buy an Auto Cursor, then work down this chain. Prices shown are for the first unit. Later units cost more.')+table(['Machine','First cost','Requires'],D.machines.map((m,i)=>[icon(m.art,m.name),fmt(m.first),i?m.after+' × '+D.machines[i-1].name:'Mine unlocked']))+para('Machine levels cap at '+mineLevelCap+'. Own 40 Doggie’s Streams to unlock Zoink’s Furry. Every 20 levels is a milestone. Use the purchase preview to compare the next milestone with a new machine. Skills can also require time with machines running online.')+links([['skills','All '+mineSkills.length+' mine skills'],['invest','Trading guide']]),'skills invest codes currencies','auto cursor scratch AFK online machines income passive collect away');
const requirement=s=>[...s.parents.map(skillName),s.requires[1]+' × '+machineName(s.requires[0]),s.workMs?fmt(s.workMs/60000)+' min online':''].filter(Boolean).join(' · ');
page('skills',2,'Mine skill tree','tools','economy/mine','Look up costs, parent skills and online machine time for every upgrade.',()=>heading('Path to GDInvest')+para('Buy each parent skill in order. The machine requirements and costs below apply in addition to these parents.')+'<div class="links">'+skillPath('gdInvest').map(id=>link('skills/'+id,skillName(id))).join('')+'</div>'+heading('All mine skills')+searchTable('Find a skill','Search by name, effect or machine'),'coin-mine invest gem-upgrades','research upgrades scratch cycle parents gd invest');
function skillPath(id){return [...new Set([...skillMap.get(id).parents.flatMap(skillPath),id])]}
page('invest',2,'GDInvest','chart','economy/mine','Learn to read a moving market and test a trade without spending game coins.',()=>heading('Open the exchange')+steps([
 ['Meet the prerequisites','In the Coin Mine, reach 20 Scratch machines and 30 minutes of online machine time. Follow the skill tree through Scratch Cycle. Spend 150,000,000 coins on GDInvest, then open it from the mine.'],
 ['Read the whole move','Pick a company or crypto asset. Choose 5 minutes, 15 minutes, 1 hour or 2 hours. The dashed line is the opening price of that window. The percentage compares it with the latest quote.'],
 ['Choose units','Enter a whole number or use a percentage of the maximum affordable quantity. Review the fee-inclusive total. Quotes update every 10 seconds for everyone. If yours expires, check the new price before submitting.'],
 ['Track your position','Portfolio shows value, cost and profit or loss. Open returns exclude the future selling fee. Activity shows your last 24 fills. Use All held to select your full position.']
])+heading('Trade calculator')+para('Try a 50% rise, then switch the sale price to 900 to see a 50% fall. Both orders include a 0.25% fee rounded up to a whole coin.')+tools(numField('Buy price','buy',1800,1,1000000),numField('Sale price','sell',2700,1,1000000),numField('Units','units',10,1,10000000))+'<div id="calc" role="status"></div>'+note('Example only','These prices are editable examples. This page has no access to your account or the live order book.')+heading('Which listing moves fastest?')+table(['Ticker','Listing','Typical swings'],[...D.market.listings].sort((a,b)=>a.volatility-b.volatility).map((x,i)=>[icon(x.icon,x.symbol),esc(x.name)+'<small>'+x.type+'</small>',['Lowest','Low','Medium','Medium','High','Highest'][i]]))+heading('Market events')+para('Demand, momentum and bursts of activity move prices. A highlighted owner event adds upward pressure during a Rally, downward pressure during a Selloff or wider swings during Volatility. The timer shows how long the effect lasts. The price can still move in either direction.')+note('Limits','Each listing allows up to 10 million units per player. Wait at least one second between orders. Only in-game coins are used.'),'skills coin-mine currencies','stock market investments trading stocks crypto shares equities price portfolio POB GDK MANA RBY GRAY SLV rally selloff event fee calculator');
page('gem-upgrades',2,'Upgrades',null,'economy/upgrades','Improve pull odds with gems and boost all cards with Stars.',heading('Gem upgrades')+table(['Upgrade','Max level','First cost'],Object.values(D.upgrades).map(u=>[u.name,u.max,u.price+' gems']))+para('For a specific target, compare your next luck purchase with a Special draw. Extra Gacha Card helps when you want more chances across many pulls. Inspect the new percentage in the preview.')+heading('Star upgrades')+para('Collect Stars from Kingdom computers. Each upgrade starts at 1 Star and adds 0.1% to every card. The price rises gradually. Buying levels keeps your lifetime Star total.')+table(['Upgrade','Maximum','Total Stars'],[['Card Health','40%','15,000'],['Card Attack','30%','15,000']]),'card-index demon-banners demon-key-shop','diamonds bonus gem luck star upgrades attack health');

page('kingdom',3,'Build a Kingdom','island','kingdom','Start at Level 8. Place your first house, collect mana and grow the village.',()=>heading('Building costs')+table(['Building','Coins','Mana','Purpose'],[
 ['GD House',fmt(D.kingdom.housePrice),'—','Housing and computers'],
 ['Mana Forge',fmt(D.kingdom.forgePrice),'—','Mana Orbs for building and cubes'],
 ['Computer','30,000',60,'Earn Stars with a resident'],
 ['Campfire',fmt(D.kingdom.campfirePrice),'—','A gathering spot for residents'],
 ['Spike Shooter',fmt(D.kingdom.spikePrice),'—','Kingdom defense'],
 ['Gem Mine',fmt(D.kingdom.gemMine.coins),800,'Tower 2 · Collect every 5 minutes, storage up to 20']
])+heading('Tower checklist')+para('Fill your current house lots before upgrading. Check the Tower panel for construction progress, costs and player-level requirements.')+table(['Target','Coins and mana','Also required'],[
 ['Tower 2',fmt(D.kingdom.towers[0])+' + 550','Two houses. Upgrade at least one to Level 2.'],
 ['Tower 3',fmt(D.kingdom.towers[1])+' + 2,900','Player Level 15, three houses, a Mana Forge, Gem Mine, Spike Shooter, Campfire and finished Computer.'],
 ['Tower 4',fmt(D.kingdom.towers[2])+' + 5,900','Three houses, two at Level 2 or higher, a Level 2 Mana Forge and a Level 2 Spike Shooter.'],
 ['Tower 5','3,360,000 + 11,800','Four houses with two at Level 4, two Level 2 Mana Forges and a Level 2 Computer. Takes 14 minutes. Unlocks a fifth house and Spike Shooter, a second Campfire and a third Computer.']
])+note('Out of room?','Check the building footprint, trees and Tower plot. Rotate the preview or move a stored building to a clear spot before confirming.'),'residents cube-shop coin-mine','mana forge bubble building campfire computer house tower placement upgrade defense village trees spike shooter gem mine storage');
page('residents',3,'Residents & Stars','crown','kingdom','Meet the housing, rating and lifetime Star requirements for visiting creators.',()=>heading('Welcome a visitor')+steps([
 ['Leave an empty slot','A Level 1 or 2 house holds one resident. Houses at Level 3 or higher hold two. Check your Residents Index before building another house.'],
 ['Raise the rating','Build and upgrade houses and other structures. Check your current Kingdom rating and the next visitor requirement in the index.'],
 ['Earn Stars','Under Production, install a Computer on a free floor tile. Assign a resident and choose Play GD. Collect the session and start another. Tower 3 unlocks a second Computer. Tower 5 unlocks a third and the 120 Hz upgrade.']
])+heading('Available visitor slots')+table(['Slot','Rarity','Rating','Lifetime Stars','Play bonus'],availableVisitorSlots.map(x=>[x.slot+1,x.rarity,x.stars.toFixed(2),x.earnedStars,'+'+x.skillBonus+'%']))+para('Creator names are revealed as you discover them. Stars earned over time and your current Kingdom rating are separate requirements.')+heading('Upgrade a house')+table(['Target','Coins','Mana','Build time'],houseUpgrades.map((x,i)=>['Level '+(i+2),fmt(x.coins||0),x.mana,x.buildMs/1000+'s'])),'kingdom cube-shop progression','house visitor rating creator stars computer residents index play gd');
page('cube-shop',3,'Cube catalog','garage','economy/cubes','Browse 55 cube designs and look up the exact achievement or Mana Orb cost.',()=>tools(filter('Find a cube','Try 459, Legendary or a badge'),select('Source','source',[['starter','Starter'],['achievement','Achievement'],['mana','Mana Orbs']],'All sources'),select('Rarity','crarity',[...new Set(D.cubes.map(c=>c.rarity))].map(v=>[v,v]),'All rarities'))+'<div class="resultcount" id="count" aria-live="polite"></div><div id="results" class="cubegrid"></div><div class="pagebar" id="pager"></div>'+heading('Equip and customize')+steps(D.guides['cube-shop'].steps),'kingdom achievements profile','cube 459 icon customization colour color glow 3d viewport',false);
page('battle-campaign',4,'Campaign','duel','battle/campaign','Scout all 37 stages, inspect their lineups and plan your three medals.',()=>heading('Win the first stage')+steps([...D.guides['battle-campaign'].steps.slice(0,2),['Collect three medals','Win for the clear. Beat the listed turn target for tempo. End with at least three survivors for the squad medal, or your entire squad if you brought fewer. You can improve these objectives on later wins.']])+note('First-clear rewards','The coin column below shows the clear prize before knockout bounties. Mastery is listed for earning the third medal on your first clear. Later mastery can pay less.')+heading('Stage guide')+searchTable('Stage, captain or enemy','Try 37, GRIEF or RETRY'),'battle-arenas training-cards-2 army-mode','story chapters stage 1 37 retry grief extreme demon ascent opponents mastery tempo clear keys',false);
page('battle-arenas',4,'Arena',null,'battle/arena','Build a team, watch incoming moves and win coins against computer opponents.',heading('Before each attack')+steps([
 ['Read enemy intent','Check which ally the enemy is targeting and whether the next move is charged. Look at the predicted damage before spending your charge.'],
 ['Remove an attacker','If you can knock out a dangerous enemy before it acts, focus your damage there. Otherwise defend the threatened ally when you can.'],
 ['Watch the cost','Check the charge and cooldown on a signature. Save a powerful attack for a healthy target instead of spending it on a nearly defeated card.']
])+links([['cards','Compare starter stats'],['training-cards-2','Improve your team']]),'arena-multiplayer battle-campaign training-cards-2','AI attack turn shield guard tactics signature combat power');
page('arena-multiplayer',4,'PVP Arena',null,'battle/pvp','Choose the squad order, complete placements and match with other players.',heading('Practice a rotation')+para('Equip four different cards before queuing. Start with a durable card. Check which card acts next before spending charge. If that ally has a strong signature, guard now to prepare it. Return to Edit squad between battles to adjust the order.')+note('Plan for the timer','Start matchmaking when you can finish the match. Watch the turn clock and select a target before choosing a move.'),'battle-arenas training-cards-2 player-ranks','ranked Elo practice placement multiplayer opponent online');
page('army-mode',4,'Army mode','/assets/faces/demon-extreme.webp','battle/army','Plan a low-cost opening and scout all 57 three-stage series.',()=>heading('Trilogy rewards')+para('Open a series to see the first-clear keys and gems for each stage. The finale line is an extra bonus. The series key total already includes that bonus.')+searchTable('Find an army series','Series name or stage name'),'battle-campaign cards coin-mine','trilogies trilogy stages gd flow bank SPA tower boss armies');
page('training-cards-2',4,'Card training','tools','battle/training','Choose a trainee, feed spares or play one of three drills to build mastery.',()=>heading('Drill controls')+D.drill.map(d=>fold(d.name,d.keys.join(' · ')+'  /  '+d.touch,steps(d.tips)+(d.portals?table(['Portal','Effect'],d.portals):'')+note('Rewards',esc(d.outcome)),d.icon,'drill-'+d.type)).join('')+heading('Level caps and feeding')+para('Training games and feeding spare cards both grant XP up to the card’s level limit, up to Level 50. Each next level costs 25 times the current card level in XP. The last column shows base XP from consuming one eligible Standard copy of that difficulty. Always check the game’s preview.')+table(['Difficulty','Level cap','Feed XP'],D.cardCategories.map((name,i)=>[icon('face-'+i,name),D.caps[i],Math.round(Math.round(D.feed[i]*1.25)*1.2)]))+note('Keep the original','Feeding consumes the material copies. Use the padlock on the copies you want to keep.',true),'training-shop my-cards cards battle-campaign','drills training saw run portal of confusion level difficulty feeding upgrades spikes endurance hp atk');
page('meme-levels',5,'Games',null,'battle/arcade','Choose a mode, check its reward limit and learn the controls.',()=>heading('Pick a game')+tiles([
 ['courses','GD courses','Level 4 · Normal and Endless','start'],
 ['puzzles','Puzzle','Level 5 · Three games','puzzle'],
 ['krillion','GDKrillion','Level 8 · Rare answers','fun'],
 ['guess','Harder or Easier','Level 8 · Find the card','demon'],
 ['roulette','Orb Roulette','Level 8 · Five lives','orb'],
 ['rooms','Multiplayer','Rooms, races and wagers','chat']
])+heading('Demon Key limits')+table(['Game','Limit','Resets'],[['Each puzzle','10 keys','UTC day'],['Each Fun game','5 keys','UTC day'],['Each Normal GD course','5 keys','UTC day'],['Endless courses combined','10 keys','6-hour window']])+note('Choose your music','Open the gear in a game or pause menu to choose a soundtrack in Music Library. Your choice is saved per game on this device.'),'daily-rewards rooms achievements','arcade mini games minigames normal endless songs puzzle fun lobby',false);
page('courses',5,'GD courses','start','battle/arcade/geometry-dash','Learn the inputs for every Normal and Endless course.',()=>heading('Four courses')+para('Use Space, W or the up arrow on a keyboard. On touchscreens, use the playfield. Practice short inputs before attempting long holds.')+D.courses.map(c=>fold(c.name,c.creator+' · '+c.mode+' · '+c.keys+' keys for a Normal clear before the daily cap',para(esc(c.hint))+steps(c.normal.tips)+para('<b>Endless</b> '+esc(c.endless.tips[1][1]))+para(esc(c.endless.outcome)),'start','course-'+c.id)).join('')+heading('Choose the right mode')+para('In Normal, aim for 100%. In Endless, collect keys along the route and survive to earn XP. All four Endless routes share the same six-hour key window.'),'meme-levels puzzles krillion','remixes wave ship tidal wave bloodbath B limbo key rhythm music portal');
page('puzzles',5,'Puzzle games','puzzle','battle/arcade/puzzle','Solve a picture, clear a minefield or race friends to guess a word.',heading('Nonogram')+steps([
 ['Read the clues in order','A number is a run of cells in that color. Separate runs of the same color with at least one blank. Different colors may touch. Zero means the line is empty.'],
 ['Use overlap','On a five-cell row, a run of four can start in only two places. Both placements fill the middle three cells. Paint those first, then check the columns.'],
 ['Finish the picture','Mark confirmed blanks and complete the remaining runs. A preview or assisted finish does not pay keys.']
])+heading('Minesweeper')+para('The first tap is safe. Each revealed face tells you how many neighboring tiles contain mines. Count the diagonals too. If a tile needs two mines and only two neighbors are hidden, flag both. Once the flags fill the clue, open its other neighbors.')+table(['Board','Mines','Puzzle keys'],[['9 × 9','10',1],['16 × 16','40',2],['30 × 16','99',3]])+heading('Geometry Wordle')+para('Use seven guesses to find a five-letter GD level or creator. Five-letter English guesses work too. Keep letters in their confirmed positions and try misplaced letters in new slots. Switch between Daily and Endless or host a Word Race. A Daily win gives 2 keys and an Endless win gives 1, sharing the ten-key UTC cap.')+links([['rooms','Race friends'],['meme-levels','Check daily caps']]),'meme-levels rooms courses','wordle geometry word race nonogram minesweeper hints flags colors picture clues');
page('krillion',5,'GDKrillion','fun','battle/arcade','Give a valid but unusual answer to launch your cube higher than your friends.',heading('Make each jump count')+steps([
 ['Read the prompt','Play solo or invite up to three friends. You have 25 seconds per question. A miss or skip leaves you on the same platform.'],
 ['Think of a rarer answer','Valid answers add height. Players in the same round use the same odds. Exact spelling is required for the highest 100 ft result. Some small lists cap lower. If a close match appears, select it and submit again.'],
 ['Follow your cube','The camera stays with you. Offscreen arrows show the gap in feet. If you are at 10 ft and a rival reaches 200 ft, they are 190 ft above you. Spectators follow the leader.'],
 ['Check the total','Highest accumulated height wins. For rewards, finish solo or win with at least one valid answer. Your average includes missed prompts.']
])+heading('Key payout')+table(['Average height','Keys before the daily cap'],[['Below 50 ft with a valid answer',1],['50 to under 80 ft',2],['80 ft or more',3]])+note('Five keys per UTC day','If a session stops awarding keys, check today’s remaining balance before playing again.'),'rooms guess meme-levels','gd krillion krillion launch jump rare quiz rarity multiplayer feet wagers geodashillion');
page('guess',5,'Harder or Easier','demon','battle/arcade','Find a secret level together in ten minutes using a limited number of questions.',heading('One team, one final guess')+steps([
 ['Choose the board','Pick one difficulty or mix tiers. Each Demon category uses a curated pool of up to 500 popular levels, ordered from easier to harder. The full wiki database contains more levels than a match.'],
 ['Split the possibilities','The Haver chooses the level. Guessers take turns asking questions. Start with something that rules out many cards, such as “Is the name in the first half of the alphabet?”'],
 ['Track the clues','The Haver answers Yes, No or Maybe. Filter by first letter or length, then right-click a card to cross it out or restore it. On mobile, use the crossing tool.'],
 ['Agree on the answer','Only the active Guesser can submit the team’s one final guess. A wrong guess or timeout ends the match. A win earns each player up to two keys, capped at five per UTC day.']
])+note('Practice solo','Try a round against the AI as the Guesser. On Extreme Demon boards, a lower list number means a harder placement.'),'rooms cards demon-lists','guessing haver question secret card rank difficulty guessing game');
page('roulette',5,'Orb Roulette','orb','battle/arcade','Every cube starts with 5 HP. Track the red and yellow counts, then choose a target.',heading('Read the mix')+steps([
 ['Check the counts','A red charge costs the target 1 HP. A yellow charge is safe. A yellow pulse on yourself keeps your turn. If only yellows remain, use that extra turn.'],
 ['Pick a target','Tap a rival to highlight it or choose yourself. Watch the clock. The game acts for you if time runs out. Use any items you want before the pulse.'],
 ['Watch the next load','You start empty. Draw two items on the second load and four per load from stage 3. Unused items carry over, including duplicates, up to eight slots. After five loads every charge is red.']
])+heading('Item effects')+table(['Item','Effect'],[
 ['Blue Scan','Privately reveal the next charge without removing it.'],
 ['Amplify','Once per turn, double your next red pulse to 2 HP. A yellow pulse spends the boost.'],
 ['Heliopolis','Reveal and discard one charge. Keep your turn.'],
 ['Cuffs','In solo play, skip an AI rival’s next turn. Once per turn.'],
 ['Recovery','In stage 2, heal 1 HP when you have 2–4 HP. Unavailable from stage 3.']
])+note('Example turn','If a scan shows red, amplify before pulsing a rival. If it shows yellow, pulse yourself to keep the turn and save Amplify for the next charge.'),'rooms krillion meme-levels','orb roulette hp live blank red yellow charge heal tools powerups scan recover');
page('rooms',5,'Play with friends','chat','battle/arcade','Create a room, invite friends, race or spectate.',heading('Get into a match')+steps([
 ['Choose the same game','Open Games. Use the Fun tab for GDKrillion, Harder or Easier and Orb Roulette. Geometry Wordle races are under Puzzle.'],
 ['Host or join','One player hosts and shares the room code. Others choose Join and enter that code. Use matchmaking to find an available group. Listed rooms can appear in the directory.'],
 ['Set the rules','Check the seat count and round settings. Decide whether to allow spectators before you start. Wait for everyone to be ready.'],
 ['Watch a match','Use Spectate on a room that permits it. Spectators cannot submit turns or see private player choices.']
])+heading('Word Race')+para('Up to five players race to solve a hidden word. The first correct solve wins the round. If the timer runs out, the best row counts. Each green is worth two points and each yellow one. Equal positive scores share the round. Win the match outright with at least one correct solve for one key from the daily Wordle allowance.')+heading('GDKrillion wagers')+note('Winner takes the offered cards','Each player risks a copy worth at least 40% of the highest offer. Everyone must agree. Leaving forfeits your card. A disconnect gives you 75 seconds to reconnect. Up to three starts count per UTC day, including void matches.',true)+para('For a first session, choose a regular room and keep valuable copies locked.'),'krillion roulette guess','join private public code friends lobby multiplayer match online quick spectate race wager stakes');
page('trading',6,'Trading','/assets/ui/trade-arrows.webp','trading','Both players need Level 15 to exchange cards. Check the print, condition and bundle values.',heading('Read a trade offer')+steps([
 ['Check the exact prints','Compare the finish, serial and condition of each offered copy. Training follows the physical copy. A lock keeps it out of offers.'],
 ['Compare the totals','Each side can include up to 20 cards. The smaller bundle must be worth at least one quarter of the larger. A 4,000-point offer needs at least 1,000 points in return.'],
 ['Accept or counter','A counter replaces the previous proposal. Read the new version before accepting. Check History after a completed transfer.']
])+heading('How to read market values')+para('Trade value starts with untrained power. A Holo counts at 3× and an Antimatter at 9× before condition adjustments. Recent trade prices use a 30-day window and require at least five trading pairs for a finish. These values are separate from GDInvest quotes.'),'my-cards profile invest','trade value counter reject accept market overpay 75% copies sell friends');
page('profile',6,'Profiles & friends','messages','menu/players','View a friend’s cube, showcase and Kingdom, or control what others can see.',heading('Find a player')+steps([
 ['Open a profile','Use the player list or search for a friend. Open their profile, then drag the 3D cube to inspect the equipped colors from another angle.'],
 ['Explore the tabs','Check Player Info for available stats. Visit Kingdom and Card Showcase let you explore what they have chosen to share.'],
 ['Send a friend request','Choose Add Friend. Messages depend on both players’ privacy settings. A Friends Only label means you may need to become friends first.'],
 ['Review your own sharing','Open your profile settings. Choose who can contact you and which stats to share. GDInvest portfolio sharing starts off. The Activity ledger stays private.']
])+note('Missing stats','A hidden profile section can reflect the player’s sharing settings. It does not mean the player has zero coins or cards.'),'customize player-ranks cube-shop trading','DM messages inbox friend request chat privacy show showcase viewport 3d cube kingdom');
page('player-ranks',6,'Player rankings','crown','menu/players','Compare collection power, player levels and Arena ratings.',heading('Which number matters?')+para('Collection Power adds HP plus three times ATK for every copy you own. Finish, condition, levels, training, Star upgrades and active clan benefits all count. Clan tiers use base power before clan benefits. Player level follows earned XP. Elo belongs to PVP results. A player can lead one board without leading the others.'),'profile progression arena-multiplayer','leaderboard global rank rep power');
page('level-leaderboard',6,'Level browser','map','menu','Find the original levels behind your cards.',heading('Choose the right board')+links([['star-levels','Star levels'],['demon-lists','Demon lists'],['saved-levels','Saved levels'],['cards','Combat stats']])+para('Use the level ID to distinguish two levels with the same name. The browser is best for videos and community information. For HP, attack or rarity, use the card database.'),'star-levels demon-lists saved-levels','leaderboard downloads video search id popular');
page('star-levels',6,'Star levels','star','stars/auto','Compare Auto through Insane in the level browser.',heading('Star ranges')+table(['Difficulty','Stars'],[['Auto',1],['Easy',2],['Normal',3],['Hard','4–5'],['Harder','6–7'],['Insane','8–9']])+para('Community tiers let you compare difficulty within the same star range. Downloads and likes measure popularity.'),'level-leaderboard demon-lists cards','rated levels non demon star difficulty');
page('demon-lists',6,'Demon lists','demon','demons/extreme','Understand difficulty tiers and Extreme Demon placements.',heading('Easiest to hardest')+para('Easy Demon → Medium Demon → Hard Demon → Insane Demon → Extreme Demon. On the Extreme list, #1 is the hardest placement. A card’s rarity also depends on its list position.')+links([['card-index','Rarity bands'],['guess','Harder or Easier'],['cards','Find a Demon']]),'level-leaderboard star-levels cards','AREDL difficulty demon sorting ranks list easy extreme');
page('saved-levels',6,'Saved levels','folder','saved','Return to levels you bookmarked in GD Kingdom.',note('Saved levels and favorites','The star in this wiki saves an article to your GD Kingdom account. The bookmark in the game saves a level. A favorite in My Cards protects a physical copy.'),'level-leaderboard my-cards cards','bookmark save');
page('faq',7,'Help & FAQ','help','menu','Quick answers about saves, missing rewards and locked features.',heading('Common questions')+[
 ['Why is a feature locked?','Open Progression to check your player level. Skills, machines, buildings and banners can have extra requirements. For GDInvest, check the parents, online machine time and Scratch count.'],
 ['Why did I stop getting keys?','Games have separate limits. Check the remaining balance inside that game. A first-clear campaign prize only pays once. Daily calendar claims advance once per UTC day.'],
 ['Why can’t I sell or merge a card?','Inspect the exact print for a star or padlock. Removing a star keeps the lock on. Check any active squad, offer or wager using the copy before unlocking it.'],
 ['Why did a trade price change?','GDInvest quotes update every ten seconds. An expired quote fails instead of filling at a new price. Read the new total before retrying and check Activity for the last completed fill.'],
 ['Where are quests and clans?','Open Quests on the main menu. Find Clans under Economy. Browse anytime. Join or start your own clan at Level '+features.clans.level+'.'],
 ['Where did my cards go?','Sign in with the same Discord account. Check Gacha History, then clear any Favorites, Locked or difficulty filter in My Cards. Check Merge History and trade History before buying again.'],
 ['What if a screen stops responding?','Finish or reconnect to any live match first. Save and exit a supported drill. Reload the game once and check your balance and history. For a repeatable bug, include the device, screen, time and last action in the bug report. Keep account tokens private.'],
 ['How does the wiki use my account?','Your game sign-in saves bookmarks and checked goals across devices. Guides, questions and replies use your player identity. The server checks your current collection before showing a private card. A wiki edit never changes your cards, balance or level.']
].map(([t,b])=>fold(t,'',para(esc(b)))).join(''),'quests clans settings profile','support faq bug stuck error lost data locked discord audio sound');

page('training-shop',4,'Drill shops','tools','battle/training','Spend banked Level Difficulty points and Saw Run clears to improve future runs.',()=>heading('Level Difficulty shop')+para('Finish a run and bank the score before changing tools. Save & Exit keeps the current board in progress. Purchase prices below are separate for each tier.')+table(['Tool','Points per tier','Effect'],['hammer','undo','bigger'].map((key,i)=>[D.drillTools[key].title,D.drillTools[key].costs.map(fmt).join(' / '),['Start with one or two charges to smash a face up to Hard Demon.','Start with two or three rewinds. Each rewind restores your previous two drops.','Once per run, raise the next ten drops by one difficulty.'][i]]))+heading('Saw Run shop')+para('Finish the active run before changing your upgrades. You can switch unlocked options off between runs.')+table(['Tool','Clears','Effect'],[['Shielded run',D.drillTools.shield.costs[0],'Survive one fall or collision.'],['Boost start',D.drillTools.boost.costs[0],'Start at 250% speed.']])+note('First upgrade','A shield can keep a learning run alive. Try the faster start once you can read the first few turns.'),'training-cards-2 achievements customize','hammer shield boost start points rewind undo bigger balls clears store');
page('customize',6,'Profile styles','garage','battle/arcade','Pick showcase cards and badges, then compare every banner, frame and font.',()=>heading('Set up a showcase')+steps([
 ['Choose your cards','Open your profile and select Edit Showcase. Pick up to four cards and save the selection. Leaving the card selection empty displays your strongest four.'],
 ['Add badges','Use the Badges tab to pin up to five earned badges, then Save showcase. Check your sharing preferences if friends cannot see your selections.'],
 ['Preview a style','In Games, select Customize. Choose a banner, frame or font and preview the player card. Check whether the item uses Mana Orbs, gems, Demon Keys or a milestone before equipping it.']
])+['banner','frame','font'].map((type,i)=>heading(['Banners','Frames','Fonts'][i])+table(['Name','Rarity','Cost or unlock'],D.cosmetics.filter(t=>t.type===type).map(t=>[esc(t.name),t.rarity,t.badge||fmt(t.price)+' '+({mana:'Mana Orbs',gems:'gems',demonKeys:'Demon Keys'})[t.currency]]))).join(''),'profile cube-shop achievements','shop styles customize banners fonts frames showcase cosmetics pin badge '+D.cosmetics.map(t=>t.name).join(' '));
page('codes',2,'Codes & Discord','key','economy/mine','Redeem an announced coin code or claim the optional Discord membership reward.',heading('Enter a coin code')+steps([
 ['Find an active code','Check announcements in the official community linked in the Coin Mine. Codes can change. The wiki does not keep a list of active codes.'],
 ['Redeem in the mine','Open Economy, choose Coin Mine and select Enter code. Paste the exact code and confirm. Review the reward message before trying again.']
])+heading('Membership reward')+para('Join the official GD Kingdom server with the Discord account linked to your game. Open Notifications in GD Kingdom and select Verify Discord membership if the option is available. Discord asks for permission to check your membership. A successful first claim awards 15 Demon Keys.')+note('Find past rewards','Check Notifications for reward notices. Joining the community and signing into the game are separate steps.'),'coin-mine demon-key-shop profile','redeem code discord notifications server verify verification gift rewards keys');
page('settings',7,'Game settings','settings','menu','Set up audio, card effects and privacy. Find the right place to report a bug.',heading('Audio and visuals')+steps([
 ['Set music and effects separately','Use Settings to adjust Music and Sound Effects. Kingdom ambience has its own switch. Check the tab mute setting if both channels are silent.'],
 ['Choose a soundtrack','Open Background music to import audio files from this device. Use the playlist to select a track. In Games, the gear opens per-game music choices.'],
 ['Change the card display','Demons in Between toggles extra Demon difficulty names and faces. Rare reveal effects sets the minimum reveal you want to see. Full cutscenes start at Starfall.']
])+heading('Visibility')+para('Use Profile sharing to manage your public profile, Kingdom visits, Games, Army, economy and GDInvest stats. Friends settings control incoming messages. Your profile status menu offers Online, Do Not Disturb and Offline.')+heading('Report a problem')+para('In Settings, open Report a bug. Pick a category, write a short summary, and describe the steps, what happened and what you expected. The current game section is included automatically. Keep the receipt reference so you can identify the report later.'),'profile faq customize','volume music sfx settings privacy presence mute mp3 import cutscene rare reveal demonic in between starfall bug report');

if(!vault)pages.delete('secret-vault');
page('help',7,'Ask the community','help','','Get help from other players, share a strategy or write a guide.',()=>communityBoard(),'start faq settings','help chat question answer discuss guide edit community',false);

sections.push('Player guides');
for(const a of session.articles)page(a.topic,8,a.title,'folder','',a.intro,'','help','community player guide',false);
const main=$('#main'),search=$('#search'),matches=$('#matches');
const memory={};
const saved=new Set(session.saved),done=new Set(tasks.map((t,i)=>i).filter(i=>session.tasks&(1<<i)));
let toastTimer,active='home',focusIndex=-1;
function message(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2200)}
function item(id,title,desc,art,type=''){
 return `<a href="#${esc(id)}" class="item">${img(art)}<span><b>${esc(title)}</b><small>${esc(desc)}</small></span>${type?'<span class="right">'+esc(type)+'</span>':''}</a>`;
}
function tiles(groups){
 return '<div class="tiles">'+groups.map(([id,title,sub,im])=>`<a class="tile" href="#${id}">${img(im||pages.get(id).art)}<span><b>${esc(title)}</b><small>${esc(sub)}</small></span></a>`).join('')+'</div>';
}
function checklist(){
 return `<div id="tasks"><div class="subhead"><span>${done.size===tasks.length?'All done!':'Your progress'}</span><span>${done.size} / ${tasks.length} complete</span></div><progress aria-label="Starter checklist" max="${tasks.length}" value="${done.size}"></progress>${tasks.map(([id,t],i)=>`<div class="task ${done.has(i)?'done':''}"><button aria-pressed="${done.has(i)}" aria-label="${esc(t)}" data-task="${i}">${img(done.has(i)?'check':'box')}</button><a href="#${id}">${esc(t)}</a></div>`).join('')}</div>`;
}
const popular=[
 ['invest','How do I unlock GDInvest?','Skill path and fee calculator','chart'],
 ['cube/459','Where can I get Cube 459?','Legendary · Complete 30 different Army trilogies','/cube-faces/kit-459.webp'],
 ['my-cards','Can I lock just one copy?','Favorites and duplicate protection','lock'],
 ['demon-key-shop','How do I get more keys?','Daily stock and rewards','key'],
 ['progression','What unlocks at my level?','XP calculator and milestones','trophy']
];
function home(){
 const flakes=Array.from({length:42},(_,i)=>`<i style="left:${(i*31+12)%100}%;top:${(i*i*41+i*31)%100}%;animation-delay:-${i*.31}s;scale:${.5+i%4*.23}"></i>`).join('');
 return `<section class="hero"><div class="snow" aria-hidden="true">${flakes}</div><div class="hero-copy"><div class="eyebrow">${img('crown')} Player guide</div>
 <h1>GD Kingdom <em>Wiki</em></h1><p>Find a card, build your first squad or plan your next Kingdom upgrade.</p>
 <div class="actions"><a class="cta" href="#start">${img('start')}Start here</a><a class="cta blue" href="#cards">${img('search')}Find a card</a><a class="cta ask" href="#help">${img('help')}Ask for help</a></div></div>${img('castle').replace('<img','<img class="hero-art"')}</section>
 <div class="heading"><h2>Explore the wiki</h2><a class="link" href="#all">All guides →</a></div>${tiles([
 ['cards','Cards & packs',fmt(D.list.length)+' cards','bag'],['battle-campaign','Battles',D.stages.length+' stages · '+D.series.length+' trilogies','duel'],['meme-levels','Games','Courses, puzzles & Fun','fun'],
 ['kingdom','Kingdom','Houses, mana & visitors','island'],['cube-shop','Cubes',D.cubes.length+' cubes & unlocks','garage'],['invest','GDInvest','Stocks & trade calculator','chart']
 ])}
 <div class="split"><div class="panel"><div class="subhead"><h2>First session</h2>${img('check')}</div>${checklist()}</div>
 <div class="panel"><div class="subhead"><h2>Quick answers</h2>${img('help')}</div><div class="list">${popular.map(args=>item(...args)).join('')}</div></div></div>
 <div class="heading"><h2>More to discover</h2></div>${tiles([['coin-mine','Coin Mine','7 machines · 47 skills'],['achievements','Achievements','76 badges · 312 goals'],['trading','Trading','Offers & print values']])}`;
}
const allPages=Array.from(pages.values());
function directory(){
 return '<div class="heading" style="margin-top:0"><h1 class="gd">All guides</h1><span class="muted">'+pages.size+' guides</span></div>'+sections.filter(s=>allPages.some(p=>p.group===s)).map(section=>'<div class="heading">'+heading(section)+'</div><div class="indexgrid">'+allPages.filter(p=>p.group===section).map(p=>`<a class="indexitem" href="#${p.id}">${img(p.art)}<span><b>${esc(p.title)}</b><small>${esc(p.summary)}</small></span></a>`).join('')+'</div>').join('');
}
function nav(){
 $('#sidebar').innerHTML='<nav aria-label="All guides"><a href="#home">'+img('mark')+'Wiki home</a><a href="#all">'+img('folder')+'All guides</a><a href="#help">'+img('help')+'Community</a><a href="#write">'+img('start')+'Write a guide</a>'+sections.filter(s=>allPages.some(p=>p.group===s)).map(section=>'<span class="group">'+esc(section)+'</span>'+allPages.filter(p=>p.group===section).map(p=>`<a href="#${p.id}">${img(p.art)}${esc(p.title)}</a>`).join('')).join('')+'</nav>';
}
function cardPage(id){
 const r=cards.get(id);if(!r)return;
 const stages=D.stages.filter(s=>s.team.includes(r[0]));
 return {id:'card/'+id,parent:'cards',title:r[1],art:'face-'+r[3],group:'Card database',route:r[3]===11?'gacha/vault':'gacha/index',summary:'By '+(r[2]||'Unknown')+' · '+tier(r[3])+rankName(r)+' · '+rarity(r[4])+' · ID '+id,related:['my-cards','card-index','training-cards-2'],
 body:()=>heading('Base stats')+'<div class="stats">'+[['HP',r[6],'hp'],['Attack',r[7],'atk'],['Role',r[8],'']].map(([t,n,k])=>'<div><small>'+t+'</small><b class="bigvalue '+k+'">'+(typeof n==='number'?fmt(n):esc(n))+'</b></div>').join('')+'</div>'+para('These are the level 1 stats of an untrained, mint Standard copy. Your upgrades, finish and condition can change the values in game.')+heading('Collection details')+table(['Property','Value'],[['Rarity',rarity(r[4])],['Drop access',r[10]?'Player Level '+r[10]:'Available from the start'],['First index claim',r[9]?fmt(r[9])+' gems':'No gems'],['Card level cap',D.caps[r[3]]],['Base feed XP',D.feed[r[3]]]])+para('Drop access marks the earliest eligible player level. Check the odds for the specific pack or banner. Tutorial draws have a separate pool.')+(stages.length?heading('Campaign appearances')+links(stages.map(s=>['battle-campaign/'+s.n,s.n+' · '+s.name])):'')+heading('Explore more')+links([['cards/by/'+encodeURIComponent(r[2]||'').replaceAll("'",'%27'),'More by this creator'],['cards/tier/'+r[3],'More '+tier(r[3])+' cards']])};
}
const cubeSource=c=>c.unlock==='starter'?'Starter cube':c.unlock==='mana'?fmt(c.price)+' Mana Orbs':goals.get(c.achievementId).b.name;
function cubePage(id){
 const c=cubes.get(id);if(!c)return;
 const a=goals.get(c.achievementId);
 return {id:'cube/'+id,parent:'cube-shop',title:c.name,art:c.icon,group:'Cube catalog',route:'economy/cubes',summary:c.rarity+' · '+cubeSource(c)+(id==='459'?' · Complete 30 different Army trilogies':''),related:['cube-shop','kingdom','achievements'],
 body:()=>heading('How to get it')+(a?steps([['Open Achievements','Go to Progression and open '+a.b.name+'. Find stage '+a.s.stage+'.'],['Complete the goal',a.s.description],['Equip the reward','Return to the Cube Shop, find '+c.name+' and choose Equip.']])+links([['achievements/'+a.b.id,'Go to '+a.b.name]]):c.price?steps([['Reach Level 8','Unlock the Kingdom and Cube Shop.'],['Collect '+fmt(c.price)+' Mana Orbs','Build a Mana Forge under Production. Collect each blue bubble and keep enough mana for this purchase.'],['Purchase the cube','In Economy, open Cube Shop, choose '+c.name+' and confirm the '+fmt(c.price)+'-orb purchase. Equip it to change your active cube.']])+facts([['Purchase XP',c.purchaseXp],['Currency','Mana Orbs']]):para('This is the starter cube. It is already available when you create your account.'))+heading('Make it yours')+para('Use Customize to pick the primary and secondary colors and toggle glow. Open your player profile and drag the 3D preview to inspect the result.')};
}
function resolve(path){
 if(pages.has(path))return pages.get(path);const [id,key]=path.split('/');
 if(id==='card')return cardPage(key);if(id==='cube')return cubePage(key);
 return pages.get(id);
}
const saveButton=id=>`<button class="save" id="save" data-save="${esc(id)}" aria-pressed="${saved.has(id)}" aria-label="Save this page">${img(saved.has(id)?'star':'emptyStar')}<span>${saved.has(id)?'Saved':'Save'}</span></button>`;
function savedPages(){
 const rows=[...saved].reverse().map(resolve).filter(Boolean);
 return '<div class="heading" style="margin-top:0"><h1 class="gd">Saved pages</h1><span class="muted">'+rows.length+' saved</span></div>'+(rows.length?'<div class="list">'+rows.map(x=>item(x.id,x.title,x.summary,x.art)).join('')+'</div>':'<div class="panel">'+heading('Keep your favorites close')+para('Select the star on a guide, card or cube to save it here. Your list travels with your GD Kingdom account.')+links([['all','All guides'],['cards','Find cards'],['cube-shop','Browse cubes']])+'</div>');
}
const widePages=new Set(['cards','cube-shop','battle-campaign','achievements','army-mode','skills','meme-levels']);
function article(p){
 const wide=widePages.has(p.id);
 const breadcrumb=`<nav class="trail" aria-label="Breadcrumb"><a href="#home">Home</a> <span>›</span> ${link(p.parent||'all',p.group)} <span>›</span> <span>${esc(p.title)}</span></nav>`;
 const cover=`<div class="cover">${img(p.art)}<div class="intro"><div class="eyebrow">${esc(p.group)}</div><h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p>${findPlace(p)}</div><div class="actionbox">${saveButton(p.id)}${wide?play(p.route):''}</div></div>`;
 const related=p.related.map(id=>pages.get(id)).filter(Boolean);
 const side=`<div class="rail">${play(p.route)}<div class="panel" id="toc"></div><div class="panel"><div class="minihead">Related guides</div>${related.map(v=>link(v.id,v.title)).join('')}</div></div>`;
 const content='<article class="article">'+p.body()+'</article>';
 return breadcrumb+cover+(p.id==='secret-vault'?'':'<section id="contribute" aria-label="Wiki contributions"><div class="loadingWiki">Opening community tools…</div></section>')+(wide?content+'<div class="heading">'+heading('Related guides')+'</div>'+tiles(related.map(x=>[x.id,x.title,'',x.art])):'<div class="reader">'+content+side+'</div>');
}
function toc(p){
 if(!$('#toc'))return;
 const heads=$$('.article>h2');
 if(heads.length<2){$('#toc').hidden=true;return}
 $('#toc').innerHTML='<div class="minihead">On this page</div>'+heads.map((h,i)=>{h.id='part-'+i;return '<button data-go="'+i+'">'+esc(h.textContent)+'</button>'}).join('');
}
const rewardNames={mine:'Mine income',battle:'Arena squad HP',mana:'Mana collected'};
function badgeRow(b){
 return fold(b.name,b.group+' · '+b.stages.length+(b.stages.length===1?' stage':' stages'),b.stages.map(s=>{
 const cube=D.cubes.find(c=>c.achievementId===s.id);
 return '<section class="goal"><h3>Stage '+s.stage+' · '+esc(s.challenge)+'</h3>'+para(esc(s.description))+'<div class="facts">'+tag(s.xp+' XP')+tag(s.keys+' keys','key')+tag('+'+fmt(s.boost.percent)+'% '+rewardNames[s.boost.key])+(cube?link('cube/'+cube.number,'Unlock '+cube.name):'')+'</div></section>';
 }).join(''),ART[b.icon]?b.icon:'trophy','badge-'+b.id);
}
function stageRow(s){
 return fold(s.n+'. '+s.name+' · '+s.part,'Captain '+s.captain+' · '+s.turns+' turns · '+fmt(s.coins)+' coins · '+s.keys+' keys',
 para('<b>Lineup</b> &nbsp;'+s.team.map(refCard).join(' · '))+para(esc(s.rules.join('. '))+(s.rules.length?'.':''))+facts([['First clear',fmt(s.coins)+' coins'],['First-win mastery',fmt(s.master)+' coins'],['Keys',s.keys],['Tempo',s.turns+' turns']]),'face-'+cards.get(String(s.team.at(-1)))[3],'stage-'+s.n);
}
function seriesRow(x,i){
 const keys=x.finale.demonKeys+x.stages.reduce((a,s)=>a+s.keys,0);
 return fold((i+1)+'. '+x.name,x.stages.map(t=>t.name).join(' · ')+' · '+keys+' keys total',table(['Chapter','Keys','Gems'],[...x.stages.map(t=>[esc(t.name),t.keys,t.gems]),['Finale bonus',x.finale.demonKeys,x.finale.gems]])+para('The finale also awards '+fmt(x.finale.coins)+' bonus coins.'),'duel','series-'+i);
}
function skillRow(s){
 const m=D.machines.find(x=>x.id===s.requires[0]);
 return fold(s.name,fmt(s.price)+' coins'+(s.gemCost?' + '+s.gemCost+' gems':'')+' · '+s.description,para('<b>Requires</b> &nbsp;'+esc(requirement(s)))+(s.parents.length?links(s.parents.map(k=>['skills/'+k,'See '+skillName(k)])):'')+(s.id==='gdInvest'?links([['invest','GDInvest guide']]):''),ART[s.art]?s.art:m.art,'skill-'+s.id);
}
const detailLists={
 'battle-campaign':[D.stages,s=>[s.name,s.n,'stage '+s.n,s.captain,s.chapter,s.part,...s.team.map(k=>cards.get(String(k))[1])],stageRow,'stages','stage-'],
 'army-mode':[D.series,(s,i)=>[s.name,i+1,...s.stages.map(t=>t.name)],seriesRow,'trilogies','series-'],
 'achievements':[D.badges,b=>[b.name,b.group,...b.stages.map(s=>s.description+' '+s.challenge+' '+(D.cubes.find(c=>c.achievementId===s.id)?.name||''))],badgeRow,'badges','badge-'],
 'skills':[D.skills,s=>[s.name,s.description,requirement(s)],skillRow,'skills','skill-']
};
const cardLookup=D.list.map(r=>clean([r[1],r[0],r[2],tier(r[3]),rarity(r[4]),r[8]].join(' ')));
const cubeLookup=D.cubes.map(c=>clean([c.name,c.rarity,cubeSource(c),goals.get(c.achievementId)?.s.description].join(' ')));
const pageLookup=allPages.map(p=>clean([p.title,p.words,p.summary,p.group,...(D.guides[p.id]?.steps.flat()||[])].join(' ')));
function makeCard(r){
 return `<a class="dex" href="#card/${r[0]}" style="--hue:${D.cardRarities[r[4]].color}"><div class="topline">${img('face-'+r[3])}<span>${rarity(r[4])}</span></div><div><h3>${esc(r[1])}</h3><small>${esc(r[2])} · ID ${r[0]}</small><small>${tier(r[3])+rankName(r)}</small></div><div class="bottomline"><span class="tag hp">${short(r[6])} HP</span><span class="tag atk">${short(r[7])} ATK</span></div></a>`;
}
function makeCube(c){
 return `<a class="dex tilecube" style="--hue:${esc(c.color)}" href="#cube/${c.number}">${img(c.icon)}<h3>${esc(c.name)}</h3>${tag(c.rarity)}<small>${esc(cubeSource(c))}</small></a>`;
}
function controls(id,part,value){
 const f=$('#filter'),out=$('#results'),count=$('#count'),pager=$('#pager');
 if(!f)return;
 let state=memory[id]||{},number=state.page||0;
 if(part){state={};number=0}
 for(const inp of $$('.tools input,.tools select'))if(state[inp.id]!==undefined)inp.value=state[inp.id];
 if(id==='cards'&&part==='tier')$('#tier').value=value;
 if(id==='cards'&&part==='by'){try{f.value=decodeURIComponent(value)}catch{}}
 function refresh(){
 const q=clean(f.value);
 const remember=memory[id]={page:number};for(const inp of $$('.tools input,.tools select'))remember[inp.id]=inp.value;
 let filtered,name,draw;
 if(id==='cards'){
  const difficulty=$('#tier').value,rare=$('#rarity').value,order=$('#sort').value;
  filtered=D.list.filter((r,i)=>(!q||has(cardLookup[i],q))&&(difficulty===''||r[3]===+difficulty)&&(rare===''||r[4]===+rare));
  const sort={easy:(a,b)=>a[3]-b[3]||b[5]-a[5],az:(a,b)=>a[1].localeCompare(b[1]),hp:(a,b)=>b[6]-a[6],atk:(a,b)=>b[7]-a[7]}[order];if(sort)filtered.sort(sort);
  name='cards';draw=makeCard;
 }else if(id==='cube-shop'){
  const source=$('#source').value,rar=$('#crarity').value;
  filtered=D.cubes.filter((c,i)=>(!q||has(cubeLookup[i],q))&&(!source||c.unlock===source)&&(!rar||c.rarity===rar));name='cubes';draw=makeCube;
 }else{
  const [data,terms,row,n]=detailLists[id];name=n;
  filtered=data.map((r,i)=>({i,r})).filter(({i,r})=>!q||has(clean(terms(r,i).join(' ')),q));draw=({i,r})=>row(r,i);
 }
 const per=id==='cards'?24:id==='cube-shop'?20:filtered.length||1,pagesN=Math.max(1,Math.ceil(filtered.length/per));
 number=Math.min(Math.max(number,0),pagesN-1);remember.page=number;
 const start=number*per;
 count.innerHTML='<span>'+fmt(filtered.length)+' '+name+(pager&&filtered.length?' · Showing '+fmt(start+1)+'–'+fmt(Math.min(start+per,filtered.length)):'')+'</span><button type="button" class="link" data-reset>Reset filters</button>';
 out.innerHTML=filtered.length?filtered.slice(start,start+per).map(draw).join(''):'<p class="muted">No matches. Try a shorter name or reset your filters.</p>';
 if(pager)pager.innerHTML=pagesN>1?`<button data-step="-1" ${!number?'disabled':''}>← Previous</button><span>${number+1} / ${pagesN}</span><button data-step="1" ${number===pagesN-1?'disabled':''}>Next →</button>`:'';
 paint(out);
 }
 for(const input of $$('.tools input,.tools select'))input.addEventListener('input',()=>{number=0;refresh()});
 count.onclick=e=>{if(!e.target.closest('[data-reset]'))return;f.value='';for(const sel of $$('.tools select'))sel.selectedIndex=0;number=0;refresh();f.focus()};
 if(pager)pager.onclick=e=>{const b=e.target.closest('[data-step]');if(!b)return;number+=+b.dataset.step;refresh();count.scrollIntoView({block:'start'})};
 refresh();
 if(part&&detailLists[id])openDetail(detailLists[id][4]+part);
}
function openDetail(id){const el=shadow.getElementById(id);if(el){el.open=true;requestAnimationFrame(()=>el.scrollIntoView({block:'start'}))}}
function calculator(id){
 const el=$('#calc');if(!el)return;
 function update(){
  const inputs=$$('.tools input'),n=inputs.map(i=>i.valueAsNumber);
  if(inputs.some(i=>!i.checkValidity()||!Number.isSafeInteger(i.valueAsNumber))){el.textContent='Enter whole numbers within the limits shown for each field.';return}
  if(id==='invest'){
   const [a,b,c]=n,cost=a*c,proceeds=b*c,feeBuy=Math.ceil(cost/400),feeSell=Math.ceil(proceeds/400),net=proceeds-cost-feeBuy-feeSell;
   el.innerHTML='<small>Net after both fees</small><div><b class="'+(net>=0?'profit':'loss')+'">'+(net>0?'+':'')+fmt(net)+' coins</b> · '+fmt(100*net/(cost+feeBuy))+'%</div>'+facts([['Paid',fmt(cost+feeBuy)],['Received',fmt(proceeds-feeSell)],['Fees',fmt(feeBuy+feeSell)]]);
  }else{
   const [xp,goal]=n,needed=D.xp[goal];
   el.innerHTML='<small>To reach Level '+goal+'</small><div><b class="profit">'+(xp>=needed?'Target reached':fmt(needed-xp)+' XP left')+'</b></div>'+facts([['Total required',fmt(needed)+' XP']]);
  }
 }
 for(const i of $$('.tools input'))i.oninput=update;update();
}
function drawer(open){
 root.classList.toggle('drawer',open);$('#menu').setAttribute('aria-expanded',String(open));$('#scrim').hidden=!open;
 if(open)$('#sidebar [aria-current]')?.scrollIntoView({block:'nearest'});
}
function render(){
 visit++;const [path,thread]=current.split('~'),[id,part,value]=path.split('/');
 const p=resolve(path);active=p?.parent||p?.id||id;
 drawer(false);closeSearch();search.value='';
 main.innerHTML=accountBar()+(id==='write'?newGuide():id==='home'?home():id==='all'?directory():id==='saved'?savedPages():p?article(p):'<div class="panel">'+heading('Guide not found')+para('Choose another article below.')+links([['home','Wiki home'],['all','All guides']])+'</div>');
 $('#savedCount').textContent=saved.size;

 for(const el of $$('#sidebar a')){if(el.hash==='#'+active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}
 if(p){toc(p);controls(p.id,part,value);calculator(p.id);if(p.id==='training-cards-2'&&part)openDetail('drill-'+part);if(p.id==='courses'&&part)openDetail('course-'+part)}
 paint(main);root.scrollTo(0,0);
 const side=$('#sidebar [aria-current]');
 if(side&&innerWidth>1050){const holder=$('#sidebar');if(side.offsetTop<holder.scrollTop||side.offsetTop>holder.scrollTop+holder.clientHeight-45)holder.scrollTop=side.offsetTop-120}
 main.focus({preventScroll:true});
 if(p&&$('#contribute'))openTalk(p,thread);
 if(id==='write')wireGuide();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)main.animate([{opacity:.66,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'});

}
main.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.disabled)return;
 if(b.dataset.route){go(b.dataset.route);return}
 if(b.dataset.save){
  const id=b.dataset.save,added=!saved.has(id);
  b.disabled=true;
  try{await send({action:'save',topic:id,on:added})}catch(e){message(e.message);b.disabled=false;return}
  if(added){saved.add(id);sound('gdShards');if(b.isConnected)spark(b,root)}else saved.delete(id);
  message(added?'Saved to your GD Kingdom account':'Removed from saved pages');
  $('#savedCount').textContent=saved.size;if(!b.isConnected)return;b.outerHTML=saveButton(id);paint(main);$('#save').focus({preventScroll:true});
 }
 if(b.hasAttribute('data-task')){
  const i=Number(b.dataset.task);
  b.disabled=true;
  try{await send({action:'task',index:i,on:!done.has(i)})}catch(e){message(e.message);b.disabled=false;return}
  if(done.has(i))done.delete(i);else{done.add(i);sound('gdBonus');if(b.isConnected)spark(b,root)}
  if(!b.isConnected)return;
  $('#tasks').outerHTML=checklist();paint($('#tasks'));$('[data-task="'+i+'"]').focus({preventScroll:true});
 }
 if(b.hasAttribute('data-go'))$('#part-'+b.dataset.go).scrollIntoView({block:'start'});
});
function closeSearch(){matches.hidden=true;search.setAttribute('aria-expanded','false');search.removeAttribute('aria-activedescendant');focusIndex=-1}
const topics={
 'invest':['market','stock','stock market','stocks','gd invest','pob','crypto','portfolio','selloff','rally'],
 'my-cards':['lock','locking','star','favorite','favorites','favourite','favourites','unlock card','sell'],
 'battle-campaign':['battle','stage','campaign'], 'meme-levels':['arcade','minigame','minigames','games'],
 'demon-banners':['banner','pity','gacha','banners'], 'demon-key-shop':['keys','demon keys','key shop'],
 'roulette':['orb','roulette'], 'coin-mine':['mine','coin mine','machines'], 'cards':['all cards','card','cards','database'],
 'progression':['level','level up','xp','unlock','unlocks'], 'kingdom':['mana','forge','tower','mana forge'],
 'cube-shop':['cube','cubes','cube shop'], 'trading':['trade'], 'training-cards-2':['drills','training','feed'],
 'quests':['daily','weekly','refresh','quest','quests'],'clans':['clan','clans','guild'],'faq':['bug'], 'merge-station':['merge','fuse','fusion'],
 'profile':['friends','friend','profile'], 'puzzles':['minesweeper','nonogram','wordle'],
 'army-mode':['army','trilogy','trilogies'], 'currencies':['currency','diamonds','gems','coins'],
 'customize':['frame','frames','fonts'], 'settings':['settings','music','audio','sound']
};
function find(){
 const q=clean(search.value);
 let list=[];
 if(!q)list=popular.map(row=>item(...row));
 else{
  const hits=[];
  function hit(score,id,title,sub,art,type){hits.push({score,id,title,sub,art,type})}
  const rank=(s,base=0)=>s===q||s.replaceAll(" ","")===q.replaceAll(" ","")?120:s.startsWith(q)?96:s.includes(q)?85:base;
  allPages.forEach((p,i)=>{if(topics[p.id]?.includes(q)||has(pageLookup[i],q))hit(topics[p.id]?.includes(q)?126+Number(clean(p.title)===q):rank(clean(p.title),has(clean(p.words),q)?72:38),p.id,p.title,p.group,p.art,'Guide')});
  D.cubes.forEach((c,i)=>{if(has(cubeLookup[i],q))hit(c.number===q?132:rank(clean(c.name),62),'cube/'+c.number,c.name,c.rarity+' · '+cubeSource(c),c.icon,'Cube')});
  for(const [id,[data,terms,,type]] of Object.entries(detailLists)){
   data.forEach((r,i)=>{
    const index=clean(terms(r,i).join(' '));if(!has(index,q))return;
    const p=pages.get(id),key=id==='army-mode'?i:id==='battle-campaign'?r.n:r.id;
    const label=(id==='battle-campaign'?'Stage '+r.n+' · ':'')+r.name;
    hit(rank(clean(label),id==='battle-campaign'&&clean(r.captain)===q?90:47),id+'/'+key,label,p.title,p.art,'Guide');
   });
  }
  let shown=0;
  D.list.forEach((r,i)=>{
   if(!has(cardLookup[i],q))return;
   const name=clean(r[1]),exact=String(r[0])===q;
   if(++shown>45&&!exact&&name!==q&&!name.startsWith(q))return;
   hit(exact?136:Math.min(114,rank(name,clean(r[2])===q?85:60)),'card/'+r[0],r[1],r[2]+' · '+tier(r[3])+rankName(r),'face-'+r[3],'Card');
  });
  list=hits.sort((a,b)=>b.score-a.score).slice(0,10).map(h=>item(h.id,h.title,h.sub,h.art,h.type));
 }
 matches.innerHTML=list.join('')||'<div class="empty">No results. Try a card ID, cube number or feature.</div>';
 matches.hidden=false;search.setAttribute('aria-expanded','true');focusIndex=-1;search.removeAttribute('aria-activedescendant');
 $$('#matches a').forEach((a,i)=>{a.id='suggestion-'+i;a.setAttribute('role','option');a.setAttribute('aria-selected','false');a.tabIndex=-1});
 matches.scrollTop=0;paint(matches);
}
search.addEventListener('input',find);
search.addEventListener('focus',()=>{drawer(false);find()});
search.addEventListener('click',()=>{if(matches.hidden)find()});
search.addEventListener('keydown',e=>{
 const a=$$('#matches a');
 if(e.key==='Escape'){e.preventDefault();closeSearch();search.blur();return}
 if(e.key==='Tab'){closeSearch();return}
 if(a.length&&['ArrowDown','ArrowUp','Enter'].includes(e.key)&&!matches.hidden){
  e.preventDefault();
  if(e.key==='Enter'){a[Math.max(focusIndex,0)].click();return}
  focusIndex=focusIndex===-1?(e.key==='ArrowDown'?0:a.length-1):(focusIndex+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;
  a.forEach((v,i)=>v.setAttribute('aria-selected',String(i===focusIndex)));
  search.setAttribute('aria-activedescendant',a[focusIndex].id);a[focusIndex].scrollIntoView({block:'nearest'});
 }
});
root.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!e.target.closest('#finder')||a)closeSearch();
 if(a){drawer(false);if(a.hash==='#main'){e.preventDefault();main.focus();return}e.preventDefault();navigate(a.getAttribute('href').slice(1))}
});
root.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&root.classList.contains('drawer')){drawer(false);closeSearch();e.preventDefault()}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select')){e.preventDefault();search.focus();search.select()}
});
$('#menu').onclick=()=>{closeSearch();drawer(!root.classList.contains('drawer'))};
$('#scrim').onclick=()=>drawer(false);
$('#top').onclick=()=>root.scrollTo(0,0);

window.addEventListener('resize',()=>{if(innerWidth>1050)drawer(false)},{signal});
root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();close()}});
root.addEventListener('keyup',e=>e.stopPropagation());
root.addEventListener('click',e=>{if(e.target.closest('a,button,summary'))sound('uiTap')},true);
$('#exitWiki').onclick=close;


const gamePlaces={
 quests:'Menu → Quests',clans:'Economy → Clans',
 'menu':'Menu','menu/players':'Menu → Players','menu/daily-rewards':'Menu → Daily Rewards',
 'progression':'Progression','progression/achievements':'Progression → Achievements',
 'gacha/index':'Gacha → Card Index','gacha/banners':'Gacha → Demon Banners','gacha/keys':'Gacha → Demon Key Shop',
 'gacha/packs':'Gacha → Coin Packs','gacha/collection':'Gacha → My Cards','gacha/history':'Gacha → History',
 'gacha/vault':'Gacha → Secret Vault','gacha/merge':'Gacha → Merge Station','economy/mine':'Economy → Coin Mine',
 'economy/upgrades':'Economy → Upgrades','economy/cubes':'Economy → Cube Shop','kingdom':'Kingdom',
 'battle/campaign':'Battle Mode → Campaign','battle/arena':'Battle Mode → Arena','battle/pvp':'Battle Mode → PvP',
 'battle/army':'Battle Mode → Army','battle/training':'Battle Mode → Training','battle/arcade':'Games',
 'battle/arcade/geometry-dash':'Games → Geometry Dash','battle/arcade/puzzle':'Games → Puzzle',
 'trading':'Trading','stars/auto':'Menu → Star levels','demons/extreme':'Menu → Extreme Demon','saved':'Saved levels'
};
const gameSteps={invest:' → GDInvest',skills:' → Skills',residents:' → Residents',krillion:' → Fun → GDKrillion',
 guess:' → Fun → Harder or Easier',roulette:' → Fun → Orb Roulette',customize:' → Customize'};
function findPlace(p){
 if(!p.route)return '';
 const text=p.id==='settings'?'Top bar → Settings':p.id==='cube/459'?'Battle Mode → Army  ·  Progression → Achievements → Field Marshal':
  (gamePlaces[p.route]||'')+(gameSteps[p.id]||'');
 return text?'<div class="locationLine">'+img('map')+esc(text)+'</div>':'';
}


const stack=[];
const stamp=t=>new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const playerPic=()=>img(cubes.get(String(session.me.cube))?.icon||'mark');
const isOwner=session.me.admin;
const act=(k,label,v='',extra='')=>`<button type="button" class="wikiBtn ${extra}" data-act="${k}" data-val="${esc(v)}">${label}</button>`;
const routeTo=t=>resolve(t)?.title||'Guide';
function accountBar(){
 return `<div class="accountbar"><div>${stack.length?act('back','‹ Back'):''}<span class="playerPic">${playerPic()}${esc(session.me.name)}</span>${session.preview?'<button class="previewLabel" data-act="switch">Switch player</button>':''}</div><div><a href="#help">${img('help')}Community</a><a href="#write">＋ Write a guide</a></div></div>`;
}
let navigating=0;
async function navigate(path,back=false){
 const attempt=++navigating;
 if(vault&&(path==='cards'||path==='card-index'||path==='saved'||path==='secret-vault'||path.startsWith('card/')||path.startsWith('cards/'))){
  try{
   const keys=await request({action:'check'});
   if(attempt!==navigating||signal.aborted)return;
   if(keys.owned.join(',')!==session.owned.map(r=>r[0]).join(',')){refresh('cards');return}
  }catch{if(!signal.aborted)close();return}
 }
 if(path==='help'&&current!=='help'){refresh('help');return}
 if(path!==current&&!back){stack.push(current);if(stack.length>64)stack.shift()}
 current=path;render();
}
function communityBoard(){
 const {questions,articles,recent,flags,hidden}=session;
 return heading('Open questions')+para('Ask on the page for the feature you’re using. For general questions, choose Ask here. Tell players what you tried and what happened. Leave out private information.')+
 '<div class="list">'+(questions.map(q=>item(q.topic+'~'+q.id,q.text,routeTo(q.topic)+' · '+q.author+' · '+stamp(q.created),'help')).join('')||para('All caught up. Ask a new question above.'))+'</div>'+
 heading('Player guides')+links([['write','Write a guide']])+
 '<div class="list">'+articles.map(a=>item(a.topic,a.title,a.intro,'folder')).join('')+'</div>'+
 heading('Recent edits')+'<div class="list">'+(recent.map(a=>item(a.topic,routeTo(a.topic),a.reason+' · '+a.author+' · '+stamp(a.updated),'check')).join('')||para('The first edit will appear here.'))+'</div>'+
 (isOwner?heading('Owner tools')+para('Review reported posts and pages. Remove inappropriate replies, correct a page or protect it against new changes.')+
 '<div class="list">'+(flags.map(f=>item(f.topic+'~'+f.post,routeTo(f.topic),f.reports+' report(s) · '+(f.post?'Post #'+f.post:'Page'),'lock')).join('')||para('No reports to review.'))+
 hidden.map(h=>'<div class="talkRow">'+esc(h.title)+act('show','Restore guide',h.topic)+'</div>').join('')+'</div>':'');
}
const plain=t=>'<div class="prose">'+esc(t)+'</div>';
function fields(d={},create=false){
 return `<form class="wikiForm" data-editor>
 ${create?'<label>Guide title<input name="title" required minlength="4" maxlength="72" placeholder="How to build a starter squad"></label>':''}
 <label>Summary<textarea rows="2" name="intro" required minlength="5" maxlength="320" placeholder="What will players learn?">${esc(d.intro)}</textarea></label>
 <label>${create?'Walkthrough':'Player walkthrough'}<textarea rows="7" name="body" required minlength="20" maxlength="5000" placeholder="Explain where to go, what to press and what happens next.">${esc(d.body)}</textarea></label>
 <label>Edit summary<input name="reason" required minlength="2" maxlength="140" placeholder="What did you change?" value="${create?'First version':''}"></label>
 <small>Use plain text. No outside links or personal information. Saved edits appear in the revision history under your game profile.</small>
 <div role="alert" class="formError"></div><div class="formActions"><button class="cta" type="submit">${create?'Create guide':'Save edit'}</button>${act('preview','Preview')}${create?'<a class="link" href="#help">Cancel</a>':act('view','Cancel')}</div>
 <div class="draftPreview" hidden></div></form>`;
}
function newGuide(){
 return '<div class="panel newGuide"><h1 class="gd">Write a guide</h1>'+para('Share a strategy other players can follow. Once saved, it will show up in search and under Player guides.')+fields({},true)+'</div>';
}
const values=form=>Object.fromEntries(new FormData(form));
function wireGuide(){
 const form=$('[data-editor]');
 form.onsubmit=async e=>{
  e.preventDefault();const b=e.submitter||form.querySelector('[type=submit]');if(b.disabled)return;b.disabled=true;
  try{
   const a=await send({action:'create',base:0,...values(form)});
   if(form.isConnected){sound('gdBonus');refresh(a.topic)}
  }catch(err){form.querySelector('.formError').textContent=err.message;b.disabled=false}
 };
}
main.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const k=b.dataset.act;
 if(k==='switch')close();
 if(k==='back')navigate(stack.pop()||'home',true);
 if(k==='preview'){
  const f=b.closest('form'),d=values(f),el=f.querySelector('.draftPreview');
  el.hidden=false;el.innerHTML=heading(esc(d.title||'Preview'))+plain(d.intro)+plain(d.body);
  el.scrollIntoView({block:'nearest'});
 }
 if(k==='show'){
  try{await send({action:'hide',topic:b.dataset.val,on:false});refresh('help')}catch(err){message(err.message)}
 }
});
function openTalk(p,thread){
 const panel=$('#contribute'),topic=p.id,personal=topic.startsWith('community/'),epoch=visit;
 const live=()=>visit===epoch&&panel.isConnected;
 let data=null,view=thread?'talk':'view',busy=false,reply=0,older=[],history=[],draft='',hilite=Number(thread)||0;
 const protectedTopic=topic.startsWith('card/')&&cards.get(topic.slice(5))?.[3]===11;
 const call=(action,body={})=>request({action,topic,...body});
 function reportControl(id,mine=false){
  if(isOwner)return session.flags.some(f=>f.topic===topic&&f.post===id)?act('dismiss','Clear report',id):'';
  return mine?'':act('report','Report',id);
 }
 function compose(parent=0){
  return `<form class="wikiForm postForm" data-parent="${parent}">
   <label>${parent?'Your reply':view==='ask'?'What do you need help with?':'Add a comment'}<textarea required rows="3" minlength="2" maxlength="900" name="text" placeholder="${parent?'Share your answer…':view==='ask'?'What did you try? Where are you stuck?':'Share a tip or start a discussion…'}">${esc(draft)}</textarea></label>
   <div class="formError" role="alert"></div><div class="formActions"><button type="submit" class="cta">${parent?'Post reply':view==='ask'?'Ask question':'Post comment'}</button>${parent?act('talk','Cancel'):''}<small>${protectedTopic?'Only players who own this card can see the thread.':'Visible to other players. Keep personal details private.'}</small></div></form>`;
 }
 function postRow(post,parent){
  const mine=!!post.mine,answer=parent?.accepted===post.id;
  const actions=post.removed?'':[
   parent||data.locked&&!isOwner?'':act('reply','Reply',post.id),
   mine?'<small>'+post.votes+' helpful</small>':act('vote',(post.voted?'✓ ':'')+'Helpful · '+post.votes,post.id),
   parent?.question&&(parent.mine||isOwner)&&!answer?act('accept','Mark solution',post.id,'affirm'):'',
   mine||isOwner?act('remove','Remove',post.id):'',reportControl(post.id,mine)
  ].join('');
  return `<div id="post-${post.id}" class="talkPost ${parent?'nested':''} ${answer?'solved':''} ${post.id===hilite?'spot':''}">
   <div class="talkRow"><strong>${esc(post.author)}</strong>${post.question?tag(post.accepted?'Solved':'Question','help'):answer?tag('Accepted answer','check'):''}<small>${stamp(post.created)}</small></div>
   ${plain(post.text)}<div class="postActions">${actions}</div>${reply===post.id?compose(post.id):''}</div>`;
 }
 function discussion(){
  const all=data.posts.concat(older),parents=all.filter(r=>!r.parent);
  return (data.locked&&!isOwner?'':compose())+'<div class="threads">'+(parents.map(t=>postRow(t)+all.filter(r=>r.parent===t.id).reverse().map(r=>postRow(r,t)).join('')).join('')||para('No posts yet. Start the conversation.'))+'</div>'+
   (parents.length&&parents.length%20===0?act('earlier','Older discussions',parents.at(-1).id):'');
 }
 function revision(r){
  const desc='Version '+r.version+' · '+r.author+' · '+stamp(r.created);
  return fold(r.reason,desc,plain(r.intro)+plain(r.body)+'<div class="postActions">'+
    (r.version!==data.version&&(!data.locked||isOwner)?act('restore','Restore this version',r.version):'')+
    (isOwner&&(r.version!==data.version||!personal)?act('redact','Remove revision',r.version):'')+'</div>','folder');
 }
 function draw(){
  if(!live())return;
  const e=data.edit,enabled=!data.locked||isOwner;
  $('.cover .intro p').textContent=e?.intro||p.summary;
  const buttons=[['view','Read'],['talk','Discuss'+(data.posts.length?' · '+data.posts.length:'')],...(enabled?[['ask','Ask here'],['edit','Edit']]:[]),['history','History']];
  let html=`<div class="talkBar">${buttons.map(([id,t])=>act(id,t,'',view===id?'chosen':'')).join('')}${act('reload','↻ Refresh')}${data.locked?tag('Protected','lock'):''}</div>`;
  if(protectedTopic)html+='<div class="privacy">'+img('lock')+' Only owners of this card can read and contribute here.</div>';
  if(view==='edit')html+=para('Edit the introduction and player walkthrough. The game supplies the official rules, stats and rewards below.')+fields(e||{intro:p.summary});
  if(view==='history')html+=heading('Revision history')+(history.map(revision).join('')||para('This page has no player edits yet.'))+(history.length&&history.length%15===0?act('earlierEdits','Earlier versions',history.at(-1).version):'');
  if(view==='talk'||view==='ask')html+=discussion();
  if(view==='view'&&e)html+='<div class="tips">'+(personal?'':heading('Player walkthrough'))+plain(e.body)+'<small>Edited by '+esc(e.author)+' · '+stamp(e.created)+' · Version '+e.version+'</small></div>';
  if(isOwner||e)html+='<div class="modControls">'+reportControl(0)+(isOwner?act('protect',data.locked?'Unprotect':'Protect page')+(personal?act('hide','Hide guide'):''):'')+'</div>';
  panel.innerHTML=html;paint(panel);
  if(view==='talk'&&hilite){
   const target=shadow.getElementById('post-'+hilite);
   if(target)root.scrollBy({top:target.getBoundingClientRect().top-root.getBoundingClientRect().top-Math.max(140,root.clientHeight*.32)});hilite=0;
  }
 }
 async function load(){
  try{
   const state=await call('read',hilite?{focus:hilite}:{});
   if(!live())return;
   data=state;older=[];draw();
  }catch(err){
   if(!live())return;
   if(err.status===404||err.status===401){if(protectedTopic)refresh('cards');else navigate('home');return}
   panel.innerHTML='<div class="formError">'+esc(err.message)+'</div>'+act('reload','Try again');
  }
 }
 const editMap={remove:'Remove this post?',restore:'Restore this revision as the latest version?',hide:'Hide this guide from players?',redact:'Permanently remove the text of this revision?'};
 async function change(action,body){
  if(editMap[action]&&!confirm(editMap[action]))return;
  const state=await send({action,topic,...body});if(!live())return;
  if(action==='hide'){refresh('help');return}
  if(action==='report'){message('Report sent to the game owner.');return}
  if(action==='dismiss')session.flags=session.flags.filter(f=>f.topic!==topic||f.post!==body.post);
  if(['edit','restore','redact'].includes(action)){
   view='view';if(personal&&state.edit)p.summary=state.edit.intro;
   message(action==='redact'?'Revision removed':'Guide updated');sound('gdBonus');
  }
  if(action==='post'){sound('gdShards');message(body.parent?'Reply added':body.question?'Question added':'Comment added');draft='';view='talk'}
  data=state;reply=0;older=[];draw();
 }
 panel.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const f=e.target,b=e.submitter||f.querySelector('[type=submit]'),v=values(f);
  b.disabled=true;busy=true;
  try{
   if(f.hasAttribute('data-editor'))await change('edit',{base:data.version,...v});
   else await change('post',{...v,parent:Number(f.dataset.parent)||null,question:view==='ask'});
  }catch(err){if(live())f.querySelector('.formError').textContent=err.message}
  finally{busy=false;b.disabled=false}
 };
 panel.onclick=async e=>{
  const b=e.target.closest('[data-act]');if(!b||busy)return;
  const k=b.dataset.act,n=Number(b.dataset.val);
  busy=true;
  try{
   if(k==='reload'){reply=0;draft='';view='view';await load();return}
   if(k==='preview')return;
   if(['talk','ask','view','edit','history','reply'].includes(k)){
    if(k==='history')history=(await call('history')).history;
    view=k==='reply'?'talk':k;reply=k==='reply'?n:0;draw();
    if(reply||k==='ask')panel.querySelector('[data-parent="'+reply+'"] textarea')?.focus();
   }else if(k==='earlier'||k==='earlierEdits'){
    const initial=k==='earlier'?older.length:history.length;
    if(k==='earlier')older.push(...(await call('read',{before:n})).posts);
    else history.push(...(await call('history',{before:n})).history);
    if(initial===(k==='earlier'?older.length:history.length))b.remove();else draw();
   }else if(k==='protect'||k==='hide')await change(k,{on:k==='hide'||!data.locked});
   else if(k==='restore'||k==='redact')await change(k,{base:data.version,version:n});
   else if(['vote','remove','accept','report','dismiss'].includes(k)){
    const obj=[...data.posts,...older].find(t=>t.id===n);
    await change(k,{post:n,...(k==='vote'?{on:!obj?.voted}:{})});
   }
  }catch(err){if(live())message(err.message)}
  finally{busy=false}
 };
 load();
}


nav();paint();render();
}
