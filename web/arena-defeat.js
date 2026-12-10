import {bloopId} from './bloop-breach.js';
import {rankedBasicArt} from './ranked-basic-art.js';

const waterLevels=new Set([86407629,95851008,113220284,110991117]);
const gravityLevels=new Set([119544028,127997391,49896559]);
const fireVisuals=new Set(['firewall','infernoBreath']);
const waterVisuals=new Set(['tidal','waterfall','leviathan']);

export function defeatFromHit(hit,overkill,maxHp){
 const scene=hit.arenaScene;
 if(hit.signature&&scene===bloopId)return 'swallowed';
 if(gravityLevels.has(scene)&&(hit.signature||rankedBasicArt.get(scene)?.projectile==='blackDisk'))return 'void';
 if(waterLevels.has(scene)||waterVisuals.has(hit.visual)||hit.cinematic==='tidal')return 'soaked';
 if(hit.art==='magma'||fireVisuals.has(hit.visual)||rankedBasicArt.get(scene)?.projectile==='emberComet'){
  return overkill>=maxHp*.45?'ashes':'burned';
 }
 return 'flip';
}

const modes=new Set(['swallowed','void','soaked','ashes','burned']);
export const defeatMode=unit=>modes.has(unit.defeat)?unit.defeat:'flip';
export const fallenMarkup=unit=>unit.hp?'':' data-fallen data-defeat="'+defeatMode(unit)+'"';
