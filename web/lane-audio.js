import {arenaSoundFor} from './arena-sounds.js';

// Keep combat stings on simulation time. Replay and recovery never call this mixer.
export function laneAudio(sound){
 const last=new Map();
 let active=null;
 function prepare(){
  if(!sound.enabled)return;
  sound.preload();
  for(const bank of ['combatSupport','combatReactions','combatVictory','gdUpgrade','gdQuit','gdDeath','coinCollect','keys','shards'])sound.prepareGame(bank);
 }
 function clip(name,fallback,level,pan=0,rate=1){
  const opts={level,pan,rate};
  if(!sound.playCombatSupport(name,opts))sound.play(fallback,opts);
 }
 function begin(lane){
  last.clear();active=lane;prepare();
  if(sound.enabled)for(const bank of ['arenaCore','arenaElements','arenaPhysical','arenaBloop','arenaShields'])sound.prepareGame(bank);
 }
 function command(lane,slot){
  if(slot===10)sound.playGameReady('gdUpgrade',{level:.58},()=>active===lane);
  else{
   const u=lane.deck[slot],ranged=u.style==='Ranged';
   clip(ranged?'windupProjectile':'windupMelee','sweep',.47,-.25,1+(u.id%9)*.025);
   sound.playGameReady(ranged?'portalBloop1':'portalBloop2',{level:.46,pan:-.43,rate:.9+(u.id%5)*.05},()=>active===lane);
  }
 }
 function tick(lane){
  if(!sound.enabled||document.hidden)return;
  const {tick,effects,enemies,next,towers}=lane;
  function ready(key,interval){
   if(tick-(last.get(key)??-100)<interval)return false;
   last.set(key,tick);return true;
  }
  if(next&&enemies[next-1].spawn===tick){
   if(next===enemies.length)clip('rage','charged',.75,.3);
   else clip('windupProjectile','sweep',.25,.4,.87);
  }
  // Preserve each print's own launch and impact, including simultaneous
  // allies. Limit duplicate samples per side and keep crowded mixes quiet.
  let launches=0,impacts=0;
  for(const f of effects){
   const age=tick-f.at,pan=f.side?-.2:.2;
   const rate=.94+(f.sourceCard%7)*.02;
   if(age===0)f.score=arenaSoundFor({arenaScene:f.sourceCard,sourceCard:f.sourceCard,art:f.art,signature:!!f.signature});
   if(age===0&&(f.signature||launches<3&&ready('cast'+f.side+f.score?.release,3))){
    launches++;
    const fallback=()=>clip(f.ranged?'spellCast':'slash','sweep',.29,-pan,f.ranged?1.26:1.12);
    if(f.signature)clip('windupSignature','charged',.46,-pan,1.2);
    if(f.score?.release)sound.playArenaCue(f.score.release,{level:.39/Math.sqrt(launches),rate,pan:-pan,onUnavailable:fallback});
    else fallback();
   }
   if(age!==(f.ranged?2:1))continue;
   if(f.signature||impacts<3&&ready('hit'+f.side+(f.tower?'tower':f.score?.hit),2)){
    impacts++;
    const fallback=()=>{
     if(f.boss)clip('heavyPunch','armySlam',.69,pan);
     else if(f.ranged)clip('spellImpact','charged',.46,pan);
     else clip(tick%2?'punch':'punchImpact','armyStrike',.54,pan,.94+tick%5*.03);
    };
    if(f.tower)clip('block','armyBlock',.62,pan,.87);
    else if(f.score?.hit)sound.playArenaCue(f.score.hit,{level:(f.boss?.66:.5)/Math.sqrt(impacts),rate,pan,onUnavailable:fallback});
    else fallback();
   }
   if(f.signature&&f.score?.accent)sound.playArenaCue(f.score.accent,{level:.28,pan});
   if(f.ko&&ready('ko',4)){
    sound.playGameReady('battleDeath',{level:.36,pan,rate},()=>active===lane);
    if(f.bounty&&ready('bounty',10))sound.playGameReady('gdCoinCollect',{level:.33,pan},()=>active===lane);
   }
  }
  if(towers[0].hp<towers[0].maxHp*.25&&!last.has('danger')){
   last.set('danger',tick);clip('interrupt','guard',.55,-.4);
  }
 }
 function result(status){
  const previous=active;active=null;
  if(status==='won')sound.playGameReady('combatVictory',{level:.82,recordedOnly:true},()=>!active&&previous!=null);
  else if(status==='retreated')sound.playGameReady('gdQuit',{level:.66},()=>!active);
  else sound.play(status==='lost'?'loss':'guard',{level:.83});
 }
 return {prepare,begin,tick,command,result,count:n=>clip('countdown'+n,'telegraph',.54)};
}
