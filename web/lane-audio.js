import {contactTicks,laneMove} from './lane-feedback.js';
import {arenaSoundFor} from './arena-sounds.js';
import {arcadeTrack} from './arcade-track.js';

// Bind music and pending samples to a single fight. Recovery replays are silent.
export function laneAudio(sound){
 const voices=[];
 let active=null,track=null,fireAt=0,hitAt=0,koAt=0;
 function prepare(){
  if(!sound.enabled)return;
  sound.preloadCombatSupport();
  for(const bank of ['armyHurt','armyOof','combatVictory','gdUpgrade','gdQuit','gdDeath','portalBloop1','portalBloop2','gdUnlocked','gdPlay','combatSupport'])sound.prepareGame(bank);
 }
 function dispose(){
  active=null;track?.destroy();track=null;
  for(const stop of voices.splice(0))stop();
 }
 function begin(lane){
  dispose();active=lane;fireAt=hitAt=koAt=0;prepare();
  track=arcadeTrack('music/uphill',sound,'army');track.play();
 }
 function clip(name,level,pan=0,lane=active){
  if(sound.enabled)sound.playGameReady(name,{level,pan,recordedOnly:true},()=>active===lane&&!document.hidden);
 }
 function command(lane,slot){
  if(slot===10)clip('gdUpgrade',.58,0,lane);
  else clip(lane.deck[slot].style==='Ranged'?'portalBloop1':'portalBloop2',.46,-.43,lane);
 }
 // Play the same recorded release and contact cues as a PvP turn. When a
 // whole row fires together, let the strongest strike lead the mix.
 function cue(lane,name,pan,level,fallback){
  const options={level,pan};
  const backup=()=>{
   if(active!==lane||!sound.enabled||document.hidden||!fallback)return;
   if(!sound.playCombatSupport(fallback,options))clip('armyHurt',.29,pan,lane);
  };
  const stop=sound.playArenaCue(name,{...options,onUnavailable:backup});
  if(!stop){backup();return}
  voices.push(stop);
  if(voices.length>16)voices.shift()();
 }
 function tick(lane,tick=lane.tick){
  if(active!==lane||!sound.enabled||document.hidden)return;
  if(lane.lastBoss===tick)clip('gdUnlocked',.5,.35);
  const priority=f=>(f.signature?8:0)+(f.ko?4:0)+(f.boss?2:0)+(!f.side?1:0);
  let fired,hit,support;
  for(const f of lane.effects){
   const age=tick-f.at;
   if(f.label){
    if(!age&&(f.kind==='shield'||f.kind==='heal'))support=f;
    continue;
   }
   if(!age&&(!fired||priority(f)>priority(fired)))fired=f;
   if(age===contactTicks(f)&&(!hit||priority(f)>priority(hit)))hit=f;
  }
  if(fired&&(tick>=fireAt||fired.signature)){
   const score=arenaSoundFor(laneMove(fired)),pan=fired.side?.35:-.35;
   const windup=fired.ranged?'windupProjectile':'windupMelee';
   if(fired.signature&&score?.charge&&score.charge!==score.release)cue(lane,score.charge,pan,.21);
   cue(lane,score?.release,pan,fired.signature?.41:.28,windup);
   fireAt=tick+2;
  }
  if(hit&&(tick>=hitAt||hit.ko||hit.signature)){
   const score=arenaSoundFor(laneMove(hit)),pan=hit.side?-.22:.22;
   const blocked=hit.shield&&!hit.damage;
   cue(lane,blocked?'shieldDeflect':score?.hit,pan,hit.signature?.54:.38,
    blocked?'block':hit.signature?'heavyPunch':hit.ranged?'spellImpact':'punch');
   if(!blocked&&hit.signature&&score?.accent&&score.accent!==score.hit)cue(lane,score.accent,pan,.23);
   if(hit.ko&&tick>=koAt){clip('armyOof',.43,pan);koAt=tick+10}
   hitAt=tick+2;
  }else if(support&&tick>=hitAt){
   cue(lane,support.kind==='shield'?'shieldEquip':'warmCharge',support.side?.2:-.2,.27,support.kind);
   hitAt=tick+2;
  }
 }
 function result(status){
  dispose();
  clip(status==='won'?'combatVictory':status==='retreated'?'gdQuit':'gdDeath',.76);
 }
 return {prepare,begin,tick,command,result,dispose,count:n=>sound.enabled&&sound.playCombatSupport('countdown'+n,{level:.54})};
}
