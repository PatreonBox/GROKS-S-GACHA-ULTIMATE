import {topDemonAttacks} from './top-demon-attacks.js';
import {arenaUltimates} from './arena-ultimates.js';
import {bloopId} from './bloop-breach.js';
import {rankedBasicArt} from './ranked-basic-art.js';

// Ordered charge, anticipation, release, hit, impact layer, and aftermath for each cinematic.
const scores=new Map([
 [149992717,['rewind','switch','waveCharge','stone','subDrop','glitch','stalemate']],
 [148598469,['scan','chain','air','metal','slam','roar']],
 [127323087,['eerie','mechanism','ledge','gate','debris','groan']],
 [119544028,['subDrop','rewind','portalPop','boom','drum','portal']],
 [119550490,['mineral','bell','air','glass','crystal','debris','amethyst']],
 [126242564,['fireCall','roar','fireRush','boom','stone','fireRush']],
 [86407629,['surf','bubbles','waveCharge','surf','splash','bubbles','tidal']],
 [142896409,['scan','spark','beam','electric','plasma','warmZap']],
 [133175713,['portal','bounce','jump','plasma','bell','notification']],
 [144988390,['iceCast','waveCharge','portalPop','iceBreak','glass','mineral']]
]);
const soundtrack=new Map([
 [117692518,'blast'],[138781722,'killstealer'],[110534288,'baseAfterBase'],[107805281,'menace']
]);
const punchlines=new Map([
 [117692518,'error'],[116174063,'victory'],[145709435,'error'],
 [89496627,'fireCall'],[134541844,'cluck'],[75206202,'cheer'],[94359172,'fireRush'],
 [90477539,'groan'],[114990369,'cluck'],[48991380,'demonLine']
]);
const travel={
 wave:'waveCharge',stairs:'jump',bounce:'bounce',pin:'plasma',split:'air',mirror:'glitch',
 orbit:'portalPop',rise:'waterTerror',rush:'fireRush',blink:'switch',rewind:'rewind',comet:'air',
 sink:'subDrop',ricochet:'bounce',ripple:'bubbles',lunge:'air',rail:'beam',pendulum:'chain'
};
const launchMotif={
 dart:'waveCharge',ship:'air',robot:'ledge',cube:'jump',tide:'splash',iceShard:'iceCast',
 greenOrb:'spark',blueOrb:'bubbles',pinkOrb:'bounce',yellowOrb:'notification',
 scythe:'metal',rail:'beam',portal:'portal',miniGate:'portalPop',redGate:'waveCharge',
 block:'mechanism',swing:'air',switchOff:'click',prism:'mineral',saw:'saw',chain:'chain',
 comet:'portal',fire:'fireRush',meteor:'fireRush',ufo:'scan',zap:'spark',warmStreak:'warmZap',
 planet:'portal',lunar:'air',abyss:'rewind',gear:'mechanism',retry:'rewind',blackDisk:'subDrop',
 elevator:'switch',geode:'mineral',foamArrow:'waveCharge',frostArrow:'iceCast',limeArrow:'beam',
 redDart:'waveCharge',violetArrow:'portalPop',pinkComet:'air',emberComet:'fireRush',note:'bell',door:'gate'
};
const hits={
 reset:'glitch',trap:'slam',well:'boom',fold:'gate',shatter:'glass',walls:'stone',
 wash:'surf',pierce:'electric',rings:'crystal',seal:'lock',box:'debris',bless:'notification'
};
const hitMotif={
 blueOrb:'splash',pinkOrb:'bubbles',redOrb:'warmZap',greenOrb:'portalPop',yellowOrb:'bell',greyOrb:'switch',
 saw:'saw',iceShard:'iceBreak',purpleShard:'crystal',lock:'lock',chain:'chain',
 door:'gate',cinder:'boom',magma:'stone',blood:'metal',note:'bell',teeth:'slam',
 block:'debris',spike:'metal',retry:'rewind',speed:'spark',eye:'eerie',switchOff:'click',
 zap:'electric',gear:'mechanism',gem:'glass',heart:'notification',goldChip:'mineral',star:'drum',
 pinkSpiral:'glass',shoreCrest:'surf',deepFoam:'splash',auroraBand:'iceBreak',cross:'glitch',
 violetRing:'subDrop',greenChip:'electric',arch:'gate',jawBlock:'slam'
};
const arts={
 wave:['waveCharge','splash'],bullet:['plasma','electric'],crystal:['mineral','glass'],
 saw:['saw','metal'],eye:['scan','glitch'],shield:['portalPop','metal'],pulse:['switch','plasma'],
 portal:['portal','gate'],storm:['spark','electric'],magma:['fireRush','stone'],lunar:['air','bell'],
 thorns:['ledge','metal'],gear:['mechanism','slam'],comet:['waveCharge','plasma'],
 abyss:['rewind','boom'],echo:['eerie','glitch'],halo:['bell','notification'],
 prism:['portalPop','crystal'],meteor:['fireRush','debris'],orb:['bounce','splash'],
 blood:['air','metal'],chalk:['click','ledge'],scythe:['air','metal'],disrupt:['scan','lock']
};

export function arenaSoundFor(event){
 const scene=topDemonAttacks.get(event.arenaScene),ultimate=event.signature&&event.kind!=='follow'&&arenaUltimates.get(event.arenaScene);
 if(event.arenaScene===bloopId){
  if(!event.signature)return {release:'bloopPing',hit:'bubbles'};
  if(event.kind==='follow')return {hit:'splash'};
  return {charge:'bloopCall',build:'bloopPing',release:'surf',hit:'bloopBite',accent:'bloopDepth',tail:'bubbles'};
 }
 if(ultimate){
  const [charge,build,release,hit,accent,tail,music]=scores.get(event.arenaScene);
  const beats=ultimate.scene==='ballPit'?{name:'bounce',count:4}:null;
  return {charge,build,release,hit,accent,tail,music,beats};
 }
 if(!scene){
  const [release,hit]=arts[event.art]||[];
  return release?{release,hit}:null;
 }
 if(!event.signature){
  const basic=rankedBasicArt.get(event.arenaScene);
  return {release:launchMotif[basic.projectile]||travel[basic.path]||arts[scene.art]?.[0],
   hit:hitMotif[basic.impact]||hits[basic.pattern]||arts[scene.art]?.[1]};
 }
 const [path,tile]=scene.flight,[shape,burst]=scene.impact;
 const release=launchMotif[tile]||travel[path];
 const hit=hitMotif[burst]||hits[shape];
 const build=scene.windup[1]==='switchOn'?'click':launchMotif[scene.windup[1]];
 const beats=build==='click'?{name:'click',count:scene.windup[2]}:null;
 return {charge:build,release,hit,accent:hits[shape]===hit?null:hits[shape],
  tail:punchlines.get(event.arenaScene),music:soundtrack.get(event.arenaScene),beats};
}
