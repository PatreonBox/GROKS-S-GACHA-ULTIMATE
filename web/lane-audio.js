import {arcadeTrack} from './arcade-track.js';

// Bind music and pending samples to a single fight. Recovery replays are silent.
export function laneAudio(sound){
 let active=null,track=null,hurtAt=0,koAt=0;
 function prepare(){
  if(!sound.enabled)return;
  for(const bank of ['armyHurt','armyOof','combatVictory','gdUpgrade','gdQuit','gdDeath','portalBloop1','portalBloop2','gdUnlocked','gdPlay','combatSupport'])sound.prepareGame(bank);
 }
 function dispose(){
  active=null;track?.destroy();track=null;
 }
 function begin(lane){
  dispose();active=lane;hurtAt=koAt=0;prepare();
  track=arcadeTrack('music/uphill',sound,'army');track.play();
 }
 function clip(name,level,pan=0,lane=active){
  if(sound.enabled)sound.playGameReady(name,{level,pan,recordedOnly:true},()=>active===lane);
 }
 function command(lane,slot){
  if(slot===10)clip('gdUpgrade',.58,0,lane);
  else clip(lane.deck[slot].style==='Ranged'?'portalBloop1':'portalBloop2',.46,-.43,lane);
 }
 function tick(lane){
  if(active!==lane||!sound.enabled||document.hidden)return;
  const {tick,effects}=lane;
  if(lane.lastBoss===tick)clip('gdUnlocked',.5,.35);
  const impact=effects.filter(f=>f.at===tick&&!f.label);
  if(!impact.length)return;
  const ko=impact.find(f=>f.ko);
  if(ko&&tick>=koAt){
   clip('armyOof',.62,ko.side?-.22:.22);
   koAt=tick+10;hurtAt=tick+4;
  }else if(tick>=hurtAt){
   clip('armyHurt',.39,impact[0].side?-.2:.2);hurtAt=tick+6;
  }
 }
 function result(status){
  dispose();
  clip(status==='won'?'combatVictory':status==='retreated'?'gdQuit':'gdDeath',.76);
 }
 return {prepare,begin,tick,command,result,dispose,count:n=>sound.enabled&&sound.playCombatSupport('countdown'+n,{level:.54})};
}
