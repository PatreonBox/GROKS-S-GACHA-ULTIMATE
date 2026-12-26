import {newWallet,prepareGameAction} from './game-rules.js';
import {cardCategories,normalizeWallet,pool,orderedPull} from './pack-engine.js';
import {makeBattle} from './battle-engine.js';
import {arenaCard} from './pvp-rules.js';
import {initDemonKeys} from './demon-keys.js';
import {playerProgress,playerXpAtLevel} from './player-progression.js';
import {xpAt} from './card-growth.js';
import {bannerOddsBreakdown,bannerShowcaseLevels} from './demon-banner.js';
import {gdText} from './gd-text.js';
import {openPvpPractice,practiceCatalogue} from './pvp-practice.js';

const tests={
 welcome:['New player tutorial','#menu'],
 campaign:['First Campaign battle','#battle/campaign'],
 tour:['Level 1 feature tour','#gacha/collection'],
 combat:['Move unlocks and shields','#battle/arena'],
 training:['Card training','#battle/training'],
 collection:['My Cards pagination','#gacha/collection'],
 pvp:['First PvP lesson','#battle/pvp'],
 'pvp-max':['Max-level PvP test','#battle/pvp']
};
const keys=[149992717,135661111,148598469,127323087,86407629,142896409,133175713,144988390];
const allowed=new Set([
 'disclaimer.confirm','tutorial.start','tutorial.skip','tutorial.next','mine.tap','mine.code','pack.buy','demon.pull','pack.advance','collection.seen','guide.seen','arena.squad','arena.begin','arena.move','arena.leave',
 'card.claim','card.feed','drill.begin','drill.checkpoint','drill.finish','profile.privacy','profile.cosmetic','profile.cards','profile.cube','profile.badges','settings.rare-reveal','card.touch','card.selectCopy'
]);

export async function createGameSandbox(url,ownerWallet){
 const test=url.searchParams.get('gd-test');
 if(!Object.hasOwn(tests,test))throw Error('Choose a game test in Admin tools.');
 const storage='gdlb.test.v1.'+test,reset=url.searchParams.has('restart');
 let saved=null;
 try{if(!reset)saved=JSON.parse(sessionStorage.getItem(storage));}catch{}
 let wallet=normalizeWallet(saved?.wallet||newWallet()),cards=saved?.cards||[],history=saved?.history||[],revision=saved?.revision||0;
 let practiceSave=saved?.practiceSave;
 initDemonKeys(wallet);
 const account={signedIn:true,accountProvider:'discord',playerProfile:{displayName:'Admin Tester',username:'practice'}};
 const state=()=>({wallet:structuredClone(wallet),saveRevision:revision,...account});
 const persist=()=>{try{sessionStorage.setItem(storage,JSON.stringify({wallet,cards,history,revision,practiceSave}))}catch{}};
 const practice=test==='pvp-max'?await openPvpPractice(()=>pool('Extreme Demon'),
  async()=>practiceCatalogue(await Promise.all(cardCategories.map(pool))),practiceSave,
  next=>{practiceSave=next;persist()}):null;
 const collectible=(row,i)=>({row,id:row[0],copies:1,holoCopies:0,antimatterCopies:0,last:Date.now()-i});
 async function apply(action,args){
  if(!allowed.has(action))throw Error('This action is unavailable in the local test save.');
  const rules=await prepareGameAction(action,args,pool);
  const next=structuredClone(wallet),records=structuredClone(cards),changes=new Map();
  const result=rules.apply(next,records,changes,Date.now(),true);
  const prior=wallet.lastPull?.id,opening=next.lastPull?.id!==prior?next.lastPull:undefined;
  if(changes.size){
   const recordsById=new Map(records.map(card=>[card.id,card]));
   for(const [id,card] of changes)recordsById.set(id,card);
   cards=[...recordsById.values()];
   next.cardsRevision=revision+1;
  }
  if(opening)history.unshift({...opening,openedAt:Date.now()});
  wallet=next;revision++;persist();
  return {...state(),result,opening:opening&&structuredClone(opening)};
 }
 if(!saved){
  if(practice){wallet.playerXp=playerXpAtLevel(8);wallet.tutorial={phase:'done'};}
  if(test==='campaign'||test==='tour'){
   await apply('tutorial.start',{});
   await apply('demon.pull',{banner:'standard',quantity:10});
   if(test==='tour'){wallet.playerXp=playerXpAtLevel(1);wallet.tutorial={phase:'tour',step:0,pendingXp:20};}
  }
  if(['combat','collection','pvp','training'].includes(test)){
   const ranked=new Map((await pool('Extreme Demon')).map(row=>[row[0],row]));
   const elite=keys.map(id=>ranked.get(id));
   const samples=test==='collection'?[...elite,...(await pool('Hard')).slice(0,38)]:elite;
   cards=samples.map(collectible);
   if(test==='training'){
    for(const c of cards)c.copies=4;
    if(ownerWallet?.disclaimerVersion)wallet.disclaimerVersion=ownerWallet.disclaimerVersion;
   }
   wallet.playerXp=playerXpAtLevel(8);wallet.tutorial={phase:'done'};
   wallet.squad=keys.slice(0,4);wallet.coins=123456;wallet.cardsRevision=1;
   wallet.guideSeen=['battle-arenas','my-cards','battle-campaign'];
   if(test==='combat'){
    wallet.training=Object.fromEntries(keys.slice(0,4).map((id,i)=>[id,{xp:xpAt([19,20,37,38][i])}]));
    wallet.battle=makeBattle(elite.slice(0,4),elite.slice(4,8),10,()=>.5,wallet.training);
    const battle=wallet.battle;
    battle.seq=1;battle.charge=3;
    Object.assign(battle.allies[0],{hp:1_200_000_000,maxHp:1_200_000_000,shield:20_000_000});
    for(const foe of battle.enemies)foe.hp=foe.maxHp=500_000_000;
   }
  }
  persist();
  url.hash=tests[test][1];url.searchParams.delete('restart');window.history.replaceState(null,'',url);
 }
 const badge=document.createElement('aside');
 badge.className='sandbox-banner';
 badge.innerHTML='<strong>'+gdText('Admin test save')+'</strong><span>'+tests[test][0]+'</span>'+
  '<a class="outline" href="?gd-test='+test+'&restart=1">'+gdText('Restart test')+'</a>'+
  '<a class="outline" href="/">'+gdText('Exit')+'</a>';
 document.body.prepend(badge);
 return {
  session:state(),
  async request(path,options={}){
   if(options.signal?.aborted)throw options.signal.reason;
   const url=new URL(path,location.origin),view=url.searchParams.get('view')||'wallet',post=options.method==='POST';
   if(url.pathname==='/api/pvp'&&practice){
    if(post)return practice.perform(JSON.parse(options.body));
    return view==='queue'?{searching:0}:practice.state();
   }
   if(url.pathname==='/api/pvp'&&!post){
    if(view==='queue')return {searching:0};
    return {status:'idle',searching:0,stats:{elo:0,wins:0,losses:0,placements:0},
     deck:cards.slice(0,4).map(card=>arenaCard(card.row,wallet.training?.[card.id]))};
   }
   if(url.pathname!=='/api/game')throw Error('This action is unavailable in the local test save.');
   if(post){
    const {action,args}=JSON.parse(options.body);
    return apply(action,args);
   }
   if(view==='wallet')return state();
   if(view==='practice-catalog'&&practice)return {[view]:await practice.catalogue()};
   if(view==='cards')return {cards:structuredClone(cards)};
   if(view==='banner-odds')return {[view]:await bannerOddsBreakdown(pool,wallet,url.searchParams.get('banner')||'standard')};
   if(view==='banner-levels')return {[view]:await bannerShowcaseLevels(pool,()=>true,wallet)};
   if(view==='gacha-activity')return {activity:{latest:history[0]?.openedAt||0}};
   if(view==='gacha-announcements')return {[view]:{entries:[],sharing:false,admin:false,sandbox:true}};
   if(view==='gacha-history'){
    const opening=url.searchParams.get('opening'),source=url.searchParams.get('source');
    if(opening)return {[view]:{opening:structuredClone(history.find(run=>run.id===opening))}};
    const entries=history.filter(run=>!source||source===(run.banner?'banners':'packs')).map(run=>({
     id:run.id,packId:run.packId,banner:run.banner,quantity:run.quantity,cards:run.rows.length,keyCost:run.keyCost,specialKeyCost:run.specialKeyCost,
     openedAt:run.openedAt,best:orderedPull(run).at(-1)
    }));
    return {[view]:{entries,next:null}};
   }
   if(view==='profile')return {profile:{level:playerProgress(wallet.playerXp).level,unique:cards.length,
    copies:cards.length,collectible:cardCount(cards),coins:wallet.coins,gems:wallet.gems,arena:{elo:0},rankHidden:true}};
   if(view==='profile-showcase')return {[view]:{cards:[],badges:[]}};
   if(view==='notifications')return {unread:0,entries:[]};
   if(view==='achievement-stats')return {[view]:{}};
   return {[view]:null};
  }
 };
}
const cardCount=cards=>Math.max(100,cards.length);
