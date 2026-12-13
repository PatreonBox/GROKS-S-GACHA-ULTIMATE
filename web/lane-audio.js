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
  if(sound.enabled)for(const bank of ['arenaCore','arenaElements','arenaPhysical'])sound.prepareGame(bank);
 }
 function command(lane,slot){
  if(slot===10)sound.playGameReady('gdUpgrade',{level:.58},()=>active===lane);
  else clip(lane.deck[slot].style==='Melee'?'windupMelee':'windupProjectile','sweep',.55,-.25,1.1);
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
  for(const f of effects){
   const age=tick-f.at,pan=f.side?-.2:.2;
   if(age===0&&(f.signature||ready('cast',4))){
    f.score=arenaSoundFor({art:f.art,sourceCard:f.sourceCard,signature:!!f.signature});
    const fallback=()=>clip(f.ranged?'spellCast':'slash','sweep',.29,-pan,f.ranged?1.26:1.12);
    if(f.signature)clip('windupSignature','charged',.46,-pan,1.2);
    if(f.score?.release)sound.playArenaCue(f.score.release,{level:.37,pan:-pan,onUnavailable:fallback});
    else fallback();
   }
   if(age!==(f.ranged?2:1))continue;
   if(ready('impact',3)){
    const fallback=()=>{
     if(f.boss)clip('heavyPunch','armySlam',.69,pan);
     else if(f.ranged)clip('spellImpact','charged',.46,pan);
     else clip(tick%2?'punch':'punchImpact','armyStrike',.54,pan,.94+tick%5*.03);
    };
    if(f.tower)clip('block','armyBlock',.62,pan,.87);
    else if(f.score?.hit)sound.playArenaCue(f.score.hit,{level:f.boss?.64:.5,pan,onUnavailable:fallback});
    else fallback();
   }
   if(f.ko&&ready('ko',4))sound.play('knockout',{level:.53,pan});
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
