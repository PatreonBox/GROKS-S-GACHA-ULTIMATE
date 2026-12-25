import {routines} from './arena-defaults.js';
import {combatSpriteStyle,moveSpriteStyle} from './arena-sprites.js';
import {arenaUltimates} from './arena-ultimates.js';
import {bloopId,bloopEmblem} from './bloop-breach.js';
import {rankedBasicArt} from './ranked-basic-art.js';
import {arenaAttackScene} from './arena-move-catalog.js';

// The palette also drives the Army Mode meshes and combat readouts.
const artwork = [
 ['wave', '#6adfff', 194, 'wave'],
 ['bullet', '#9eff66', 107, 'projectile'],
 ['scythe', '#d79aff', 280, 'sweep'],
 ['crystal', '#f8a5ff', 291, 'shards'],
 ['saw', '#ffb86d', 32, 'gear'],
 ['eye', '#ff718b', 347, 'eye'],
 ['shield', '#85ffb9', 151, 'barrier'],
 ['pulse', '#8ef9ff', 178, 'pulse'],
 ['portal', '#ffdb82', 39, 'portal'],
 ['storm', '#9bbdff', 220, 'storm'],
 ['magma', '#ff8f69', 11, 'shards'],
 ['lunar', '#c7cdff', 241, 'sweep'],
 ['thorns', '#c6f477', 82, 'thorns'],
 ['gear', '#f3ac75', 28, 'gear'],
 ['comet', '#85e2ff', 201, 'projectile'],
 ['abyss', '#b29aff', 256, 'portal'],
 ['echo', '#f7a4d6', 325, 'pulse'],
 ['halo', '#ffe496', 47, 'barrier'],
 ['prism', '#a3eaff', 184, 'shards'],
 ['meteor', '#bbff79', 95, 'thorns'],
 ['disrupt', '#ff967b', 13, 'pulse']
];

export const moveArts = Object.fromEntries(artwork.map(([id,color,hue,shape])=>[
 id,{color,hue,shape}
]));
export const orbSprites=Array.from({length:6},(_,i)=>'/assets/battle/orbits/orb-'+i+'.webp');
moveArts.orb={color:'#ffcf76',hue:43,shape:'portal'};
moveArts.blood={...moveArts.scythe,color:'#ff6d8d',hue:347};
moveArts.chalk={...moveArts.echo,color:'#fff0da',hue:43};
export const schoolArt = {
 shatter:'saw',lance:'prism',siphon:'eye',chain:'storm',
 ward:'shield',rupture:'thorns',surge:'wave',vortex:'abyss'
};

const tactics={disrupt:0,cover:1,guard:2};
const detailArt={finisher:'thorns',interrupt:'key',refund:'orb',barrier:'shield',flurry:'pulse',repair:'plus',expose:'prism',ricochet:'storm'};
const effectArt={
 mark:'reticle',weak:'violetWard',strip:'whiteCrack',lock:'lock',heal:'heart',mend:'plus',
 drain:'heart',shield:'shield',steal:'blueOrb',evade:'mirrorShine',fury:'star',haste:'speed',
 stagger:'zap',purge:'whiteOrb',charge:'yellowOrb'
};
const themedGlyphs={
 wave:['foamArrow','shoreCrest','waveCrest'],
 bullet:['redDart','limeRail','spikeRail'],
 scythe:['scythe','whiteCrack','ironJaw'],
 crystal:['iceShard','gemShard','crystalBloom'],
 saw:['saw','gearFrame','jawBlock'],
 eye:['eye','schafEye','redRing'],
 shield:['shield','bluePhase','switchOn'],
 pulse:['whiteOrb','orbRing','auroraBand'],
 portal:['miniGate','arch','monoGate'],
 storm:['frostArrow','zap','whiteBeam'],
 magma:['emberComet','cinder','volcano'],
 lunar:['lunar','pinkComet','haloStar'],
 thorns:['spike','teeth','ironJaw'],
 gear:['gear','gearFrame','elevator'],
 comet:['pinkComet','starlight','spaceStreak'],
 abyss:['violetArrow','magicSpiral','violetRing'],
 echo:['note','shimmer','pinkSpiral'],
 halo:['haloStar','whiteOrb','auroraBand'],
 prism:['purpleShard','rainbowShard','mirrorShine'],
 meteor:['meteor','ember3','volcano'],
 orb:['greenOrb','orbRing','flowerOrb'],
 blood:['redDart','redGate','crimsonGlow'],
 chalk:['book','chalk','whiteCrack']
};

export function skillArtwork(kit,kind){
 const effect=kind==='signature'?kit.native?.effects?.find(([type])=>type!=='hit')?.[0]:undefined;
 return {level:kit.card,kind,routine:kit.routine,ranked:kind==='basic'||Boolean(kit.signatureScene),slot:kit.arenaSlot,detail:kit.rider,effect};
}

export function moveArt(id,illustration){
 if(illustration){
  const {level,kind,ranked,slot,detail,effect}=illustration;
  const scene=ranked?arenaAttackScene(level,slot):undefined;
  const basic=rankedBasicArt.get(level),theme=themedGlyphs[id];
  const routine=routines.get(illustration.routine);
  const strike=kind==='basic';
  const hero=kind==='signature'&&slot!=='pulse'&&scene&&arenaUltimates.get(level);
  const opposing=basic?.projectile||theme?.[0];
  const emblem=routine?(strike?routine.head:slot==='ultimate'?routine.finish:routine.skill):strike?basic?.projectile||theme?.[0]||id:
   [hero?.glyph,scene?.flight[1],scene?.impact[1],theme?.[slot==='ultimate'?2:1],detailArt[detail],id].find(tile=>tile&&tile!==opposing)||id;
  const wake=routine?(strike?null:routine.head):strike?basic?.trail||scene?.windup[1]:hero?.impact||scene?.windup[1]||effectArt[effect]||detailArt[detail];
  const color=routine?.ink||scene?.color||moveArts[id]?.color||'#9cb7cd';
  const beast=kind==='signature'&&ranked&&slot!=='pulse'&&level===bloopId;
  return '<span class="move-art has-motif-art'+(kind==='signature'?' is-skill-signature':'')+'" aria-hidden="true" style="--skill-ink:'+color+'">'+
   (wake?'<i class="skill-wake" style="'+combatSpriteStyle(wake)+'"></i>':'')+
   (beast?'<img class="skill-emblem" src="'+bloopEmblem+'" alt="">':'<i class="skill-emblem" style="'+combatSpriteStyle(emblem)+'"></i>')+'</span>';
 }
 if(Object.hasOwn(tactics,id))return '<span class="move-art has-tactics-art" aria-hidden="true" style="--art-x:'+tactics[id]*50+'%"></span>';
 return '<span class="move-art" aria-hidden="true" style="'+moveSpriteStyle(id)+'"></span>';
}
