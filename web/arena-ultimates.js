// The cinematic timing is shared by the title, sprite scene, and actual hit readout.
const profiles=[
 [149992717,'retryMirror',2520,.68,5.4,'crimsonGlow','mirrorShine'],
 [148598469,'clubstepJaw',2450,.65,5.0,'whiteBeam','whiteCrack'],
 [127323087,'brokenElevator',2480,.67,4.1,'tower','arch'],
 [119544028,'eventHorizon',2580,.71,4.7,'violetRing','spaceStreak'],
 [119550490,'geodeCollapse',2330,.63,4.8,'geode','crystalBloom'],
 [126242564,'lastFireWall',2530,.67,5.5,'ember1','cinder'],
 [86407629,'shoreBreak',2500,.66,5.1,'tdBoost','tdFoam3'],
 [142896409,'railCharge',2210,.64,4.2,'limeRail','greenChip'],
 [133175713,'ballPit',2400,.66,3.9,'planetoid','orbRing'],
 [144988390,'auroraBreak',2380,.65,4.5,'bluePhase','iceFlare']
];
export const arenaUltimates=new Map(profiles.map(([id,scene,duration,at,kick,glyph,impact])=>
 [id,{scene,duration,at,kick,glyph,impact,launch:scene==='eventHorizon'?.53:.32}]));
export const arenaUltimateFor=event=>event.signature&&event.kind!=='follow'&&event.moveSlot!=='pulse'
 ?arenaUltimates.get(event.arenaScene):undefined;
