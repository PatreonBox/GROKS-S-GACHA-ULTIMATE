import {routines} from './arena-defaults.js';
import {arenaAttackScene} from './arena-move-catalog.js';
import {arenaUltimateFor} from './arena-ultimates.js';
import {bloopId} from './bloop-breach.js';
import {rankedBasicArt} from './ranked-basic-art.js';
import {isRatchetBreach} from './ratchet-breach.js';

// Charge, lead-in, release, contact, accent, tail, and optional soundtrack excerpt.
const scores=new Map([
 [149992717,['retryTape','switchDry','phaseGlitch','hardStop','subDrop','coldMetal','grief']],
 [148598469,['coldMetal','chain','heavySwing','trapChomp','slam',null]],
 [127323087,['undertow','mechanism','switchDry','doorSlam','debris',null]],
 [119544028,['voidPull',null,'cutAir','subDrop','deepWater',null]],
 [119550490,['mineral',null,'cutAir','geodeShatter','debris',null,'amethyst']],
 [126242564,['emberRush',null,'fireWall','boom','stone',null]],
 [86407629,['undertow','warmCharge','railPass','shoreRoll','deepWater','waterSlap','tidal']],
 [142896409,['switchDry','spark','airFlyby','steelSnap','plasma',null]],
 [133175713,['softRelay',null,'cutAir','orbitBounce','glassShear',null]],
 [144988390,['iceCast',null,'cutAir','arcticBreak','glassShear',null]]
]);
const tracks=new Map([[117692518,'blast'],[138781722,'killstealer'],[110534288,'baseAfterBase'],[107805281,'menace']]);

const featured=new Map([
 [109780665,[
  {release:'switchDry',hit:'hardStop'},
  {charge:'nullGlitch',release:'cutAir',hit:'lock'}]],
 [5098465,[
  {release:'railPass',hit:'steelSnap',accent:'glassShear'},
  {charge:'jetThrust',build:'switchDry',release:'cutAir',hit:'coldMetal',accent:'beamCut',tail:'gateSlide'}]],
 [86407629,[
  {release:'cutAir',hit:'waterSlap',accent:'shoreRoll'},
  {charge:'undertow',build:'switchDry',release:'railPass',hit:'shoreRoll',accent:'waterSlap'}]],
 [86084399,[
  {release:'switchDry',hit:'glassShear'},
  {charge:'warmCharge',release:'railPass',hit:'coldMetal',accent:'glassShear',beats:{name:'switchDry',count:5}}]],
 [2100000001,[
  {release:'switchDry',hit:'glassShear'},
  {charge:'warmCharge',build:'switchDry',release:'cutAir',hit:'steelSnap',accent:'phaseGlitch'}]],
 [2100000002,[
  {release:'phaseGlitch',hit:'switchDry'},
  {charge:'phaseGlitch',build:'softRelay',release:'beamCut',hit:'electric',accent:'resonantHit'}]],
 [2100000003,[
  {release:'heavySwing',hit:'hardStop'},
  {charge:'gateSlide',build:'coldMetal',release:'heavySwing',hit:'hardStop',accent:'steelSnap'}]],
 [2100000004,[
  {release:'railPass',hit:'coldMetal'},
  {charge:'chain',build:'mechanism',release:'heavySwing',hit:'steelSnap',accent:'slam'}]],
 [2100000005,[
  {release:'softRelay',hit:'glassShear'},
  {charge:'warmCharge',build:'glassShear',release:'softRelay',hit:'resonantHit',accent:'crystal'}]],
 [2100000006,[
  {release:'undertow',hit:'coldMetal'},
  {charge:'subDrop',build:'gateSlide',release:'heavySwing',hit:'coldMetal',accent:'resonantHit'}]],
 [2100000007,[
  {release:'jetThrust',hit:'coldMetal'},
  {charge:'undertow',build:'coldMetal',release:'railPass',hit:'deepWater',accent:'steelSnap'}]],
 [2100000008,[
  {release:'railPass',hit:'electric'},
  {charge:'steelSnap',build:'warmCharge',release:'beamCut',hit:'electric',accent:'coldMetal'}]],
 [2100000009,[
  {release:'softRelay',hit:'glassShear'},
  {charge:'warmCharge',build:'switchDry',release:'softRelay',hit:'glass',accent:'glassShear'}]],
 [2100000010,[
  {release:'cutAir',hit:'crystal'},
  {charge:'subDrop',build:'glassShear',release:'cutAir',hit:'crystal',accent:'coldMetal'}]]
]);

const travel={
 wave:'cutAir',stairs:'switchDry',bounce:'softRelay',pin:'railPass',split:'cutAir',mirror:'softRelay',
 orbit:'softRelay',rise:'undertow',rush:'jetThrust',blink:'switchDry',rewind:'phaseGlitch',comet:'cutAir',
 sink:'undertow',ricochet:'railPass',ripple:'softRelay',lunge:'heavySwing',rail:'railPass',pendulum:'heavySwing'
};
const launchMotif={
 dart:'cutAir',ship:'railPass',robot:'steelSnap',cube:'cutAir',tide:'shoreRoll',iceShard:'iceCast',
 greenOrb:'spark',blueOrb:'softRelay',pinkOrb:'cutAir',yellowOrb:'warmCharge',
 scythe:'heavySwing',rail:'beamCut',portal:'warmCharge',miniGate:'gateSlide',redGate:'coldMetal',
 block:'mechanism',swing:'cutAir',switchOff:'switchDry',prism:'glassShear',saw:'saw',chain:'chain',
 comet:'railPass',fire:'emberRush',meteor:'fireRush',ufo:'jetThrust',zap:'electric',warmStreak:'warmZap',
 planet:'warmCharge',lunar:'softRelay',abyss:'undertow',gear:'mechanism',retry:'rewind',magicSpiral:'subDrop',
 elevator:'gateSlide',geode:'mineral',foamArrow:'cutAir',frostArrow:'iceCast',limeArrow:'beamCut',
 redDart:'railPass',violetArrow:'beamCut',pinkComet:'cutAir',emberComet:'fireRush',note:'softRelay',door:'gateSlide',
 ghostShip:'undertow',plungeCurrent:'shoreRoll',solarDisk:'emberRush',flowerOrb:'softRelay',
 jetNozzle:'jetThrust',nodeChip:'switchDry',key:'coldMetal',rainbowShard:'glassShear'
};
const hits={
 reset:'phaseGlitch',trap:'steelSnap',well:'resonantHit',fold:'gateSlide',shatter:'glass',
 walls:'hardStop',wash:'waterSlap',pierce:'coldMetal',rings:'resonantHit',seal:'lock',box:'debris',bless:'glassShear'
};
const hitMotif={
 blueOrb:'waterSlap',pinkOrb:'glassShear',redOrb:'warmZap',greenOrb:'electric',yellowOrb:'resonantHit',greyOrb:'steelSnap',
 saw:'saw',iceShard:'iceBreak',purpleShard:'crystal',lock:'lock',chain:'chain',
 door:'gateSlide',cinder:'emberRush',magma:'stone',blood:'coldMetal',note:'resonantHit',teeth:'steelSnap',
 block:'debris',spike:'coldMetal',retry:'phaseGlitch',speed:'electric',eye:'resonantHit',switchOff:'switchDry',
 zap:'electric',gear:'steelSnap',gem:'glass',heart:'glassShear',goldChip:'mineral',star:'resonantHit',
 pinkSpiral:'glass',shoreCrest:'shoreRoll',deepFoam:'waterSlap',auroraBand:'iceBreak',cross:'phaseGlitch',
 violetRing:'resonantHit',greenChip:'electric',arch:'gateSlide',jawBlock:'steelSnap',whiteCrack:'glass',
 whiteOrb:'glassShear',plungeCurrent:'shoreRoll',solarDisk:'stone',nodeChip:'phaseGlitch',
 flowerOrb:'glassShear',monoGate:'coldMetal',crystalBloom:'crystal'
};
const arts={
 wave:['cutAir','waterSlap'],bullet:['railPass','coldMetal'],crystal:['glassShear','glass'],
 saw:['saw','steelSnap'],eye:['softRelay','resonantHit'],shield:['heavySwing','steelSnap'],pulse:['switchDry','electric'],
 portal:['warmCharge','gateSlide'],storm:['beamCut','electric'],magma:['emberRush','hardStop'],lunar:['cutAir','resonantHit'],
 thorns:['heavySwing','coldMetal'],gear:['mechanism','steelSnap'],comet:['railPass','coldMetal'],
 abyss:['undertow','resonantHit'],echo:['softRelay','phaseGlitch'],halo:['warmCharge','glassShear'],
 prism:['cutAir','crystal'],meteor:['heavySwing','hardStop'],orb:['softRelay','glassShear'],
 blood:['cutAir','coldMetal'],chalk:['switchDry','hardStop'],scythe:['heavySwing','steelSnap'],disrupt:['switchDry','lock']
};

const contactSounds={
 speed:'electric',cut:'coldMetal',pixels:'phaseGlitch',quake:'hardStop',engine:'emberRush',beam:'warmZap',
 flip:'switchDry',twins:'resonantHit',stitch:'chain',shutters:'gateSlide',key:'lock',circles:'resonantHit',
 scope:'steelSnap',grind:'saw',build:'debris',teeth:'steelSnap',fork:'electric',frost:'iceBreak',
 spray:'waterSlap',gust:'cutAir',bloom:'glassShear',rays:'crystal',clock:'switchDry',notes:'resonantHit'
};

export function arenaSoundFor(event){
 const {arenaScene:id,signature,kind,moveSlot}=event;
 const routine=routines.get(event.routine);
 if(routine){
  const motif=event.ultimate?routine.finish:signature?routine.skill:routine.head;
  const [start,end]=arts[routine.art];
  const hit=hitMotif[motif]||contactSounds[routine.contact]||end;
  return {charge:signature?(launchMotif[routine.head]||start):null,release:launchMotif[motif]||start,hit};
 }
 const scene=arenaAttackScene(id,moveSlot),ultimate=arenaUltimateFor(event);
 if(isRatchetBreach(event))return {charge:'mechanism',build:'switchDry',release:'heavySwing',hit:'steelSnap',accent:'coldMetal'};
 if(id===bloopId||event.sourceCard===bloopId){
  if(!signature)return {release:'sonarPing',hit:'waterSlap'};
  if(kind==='follow')return {hit:'waterSlap'};
  return {charge:'bloopRoar',build:'sonarPing',release:'shoreRoll',hit:'bloopBite',accent:'bloopDepth',tail:'undertow'};
 }
 if(ultimate){
  const [charge,build,release,hit,accent,tail,music]=scores.get(id);
  const beats=ultimate.scene==='ballPit'?{name:'switchDry',count:3}:null;
  return {charge,build,release,hit,accent,tail,music,beats};
 }
 const preset=featured.get(id)?.[signature?1:0];
 if(preset)return preset;
 const [fallbackRelease,fallbackHit]=arts[scene?.art||event.art]||[];
 if(!scene)return fallbackRelease?{release:fallbackRelease,hit:fallbackHit}:null;
 if(!signature){
  const basic=rankedBasicArt.get(id);
  return {release:launchMotif[basic.projectile]||travel[basic.path]||fallbackRelease,
   hit:hitMotif[basic.impact]||hits[basic.pattern]||fallbackHit};
 }
 const [path,projectile]=scene.flight,[pattern,burst]=scene.impact;
 const release=launchMotif[projectile]||travel[path]||fallbackRelease;
 const hit=hitMotif[burst]||hits[pattern]||fallbackHit;
 return {charge:launchMotif[scene.windup[1]]||'warmCharge',release,hit,
  accent:hits[pattern]===hit?null:hits[pattern],music:tracks.get(id)};
}
