import {pickRoutine,routines} from './arena-defaults.js';
import {taggedElement} from './arena-elements.js';
import {signatureProfile} from './signature-rules.js';

const families=[
 [/river|tsunami|aquatic|aqua|ocean|tidal|deluge|water|flood|sea\b|abyssal/i,'wave','surge','stream','Riptide','Undertow',
  [['hit','next',.28],['weak','target',.24,'full']],[['hit','neighbors',.32],['weak','target',.31]]],
 [/lava|solar flare|blaz|ember|desert|forge|magma|hell|volcan|flame|inferno|fire|burn|cinder/i,'magma','rupture','fan','Cinder','Eruption',
  [['mark','target',.25],['hit','shieldedOthers',.24]],[['strip','target',.62],['hit','allOthers',.23]]],
 [/moon|dusk|dream|eclipse|night|shade|sleep|noct/i,'lunar','siphon','orbit','Twilight','Moonfall',
  [['drain','hurtAlly',.27],['weak','target',.22,'shielded']],[['drain','self',.40],['mend','otherHurtAlly',.10]]],
 [/prism|amethyst|crystal|diamond|ice|arctic|frost|glaci|snow|quartz/i,'crystal','shatter','slam','Facet','Fracture',
  [['strip','target',.49],['mark','next',.24,'shielded']],[['hit','shieldedOthers',.40],['shield','self',.33]]],
 [/factory|mechan|clock|gear|reactor|machine|turbo|robot|digital|core|base after|system/i,'gear','shatter','slam','Ratchet','Overdrive',
  [['strip','target',.55],['hit','target',.18,'shielded']],[['hit','neighbors',.34],['purge','self',1],['mark','target',.25]]],
 [/disco|song|melody|music|stereo|sound|echo|sonic|beat|rhythm|dance|funk|musical|reverb|chorus|silence/i,'echo','chain','pulse','Overtone','Resonance',
  [['hit','next',.31],['fury','self',.20,'full']],[['hit','neighbors',.37],['charge','self',1,'knockout']]],
 [/grief|horror|limbo|void|abyss|shadow|dark|null|phantom|hollow|fear|dread|ghost/i,'abyss','vortex','spiral','Silhouette','Blackout',
  [['weak','target',.29],['hit','weakOthers',.22]],[['lock','target',2,'charging'],['hit','markedOthers',.39],['weak','next',.25]]],
 [/neon|plasma|light speed|thunder|storm|electric|volt|lightning|wind|gale|tempest|sky/i,'storm','chain','fan','Squall','Thunderhead',
  [['hit','next',.31],['weak','strongestOther',.23]],[['hit','allOthers',.26],['fury','self',.24,'charging']]],
 [/poison|acid|swamp|garden|thorn|plant|forest|ivy|bloom|leaf|vine|jungle/i,'thorns','rupture','sweep','Bramble','Overgrowth',
  [['mark','target',.27],['hit','markedOthers',.24]],[['mark','allOthers',.22],['hit','target',.35,'marked']]],
 [/radiance|angel|lumi|sacer|temple|palace|castle|royal|king\b|sanct|gold|vault|heaven/i,'halo','ward','orbit','Aegis','Sanctuary',
  [['shield','hurtAlly',.31],['purge','self',1,'charging']],[['shield','sideAllies',.34],['drain','hurtAlly',.28]]],
 [/space|star|cosm|nebula|planet|astral|galax|solar|comet|orbit/i,'comet','lance','stream','Perihelion','Impact',
  [['mark','target',.23],['hit','highestHpOther',.25]],[['hit','highestHpOther',.39],['hit','target',.28,'full']]],
 [/teleport|time warp|puzzle|mirror|mirage|door|gate|rift|paradox|fract|illusion|dimension|maze/i,'portal','vortex','sweep','Passage','Crossing',
  [['weak','next',.26],['heal','hurtAlly',.28,'selfHalf']],[['steal','target',.62,'shielded'],['hit','lowestOther',.38]]],
 [/alert|hunter|assassin|kill|blade|blood|crimson|saw|riot|slaughter/i,'scythe','lance','sweep','Edge','Cleave',
  [['hit','lowestOther',.25],['mark','target',.26,'half']],[['hit','target',.32,'half'],['hit','lowestOther',.31],['charge','self',1,'knockout']]]
];

const accents=[
 ['Latch',['mark','next',.20,'shielded']],['Feint',['evade','self',.33,'charging']],
 ['Step',['hit','next',.22,'full']],['Counter',['drain','self',.24,'selfHalf']],
 ['Relay',['fury','otherHurtAlly',.22,'knockout']],['Break',['strip','target',.32,'marked']],
 ['Drive',['shield','self',.28,'half']],['Turn',['weak','strongestOther',.23,'full']]
];
const custom=new Map([
 [47620786,['Ringmaster’s Trap','portal','sweep',1.27,[['weak','strongestOther',.30],['hit','neighbors',.22]],'vortex']],
 [73725400,['Big Top Finale','prism','fan',1.30,[['mark','allOthers',.21],['hit','lowestOther',.28]],'rupture']]
]);

function familyFor(id,level,seed){
 return families.find(([pattern])=>pattern.test(level))??families.find(f=>f[1]===taggedElement.get(id))??families[(seed>>>5)%families.length];
}
const elements={wave:'Water',magma:'Fire',lunar:'Moon',crystal:'Crystal',gear:'Metal',echo:'Sound',abyss:'Shadow',storm:'Lightning',thorns:'Nature',halo:'Light',comet:'Cosmic',portal:'Space',scythe:'Blood'};
export function levelElement(kit,level){
 if(kit.routine)return routines.get(kit.routine).element;
 return elements[familyFor(kit.card,level,kit.seed)[1]];
}

export function demonTechnique(kit,level,ultimate=false,unit=null){
 const {card:id,seed}=kit;
 // Preserve the bespoke CraZy encounters and Niwa's hand-built sequences.
 if(!ultimate&&unit&&id===87425029){
  // Niwa's first dart stays on the selected card. The second and third
  // sequences keep their existing rules and the three authored flow trails.
  const kit1=demonTechnique(kit,level);
  return {...kit1,basic:'ward',basicName:level+' · Garden Step',basicArt:'thorns'};
 }
 const set=ultimate?routines.get(kit.routine):unit&&!custom.has(id)&&pickRoutine(kit,level,unit);
 if(set){
  const prefix=level+' · ',name=prefix+(ultimate?set.final:set.name);
  const effects=ultimate?set.ult:set.sig;
  const native=signatureProfile([null,id,name,set.art,set.path,ultimate?1.58:set.power,effects,
   {school:set.school,cost:ultimate?3:2,cooldown:ultimate?5:4,levelTechnique:true}]);
  return {native,routine:set.key,basicName:prefix+set.basic,basicArt:set.art,basic:set.school};
 }
 const family=familyFor(id,level,seed);
 const [,art,school,pose,opening,ending,offers,finishers]=family;
 const [part,extra]=accents[(seed>>>(ultimate?21:13))%accents.length];
 const options={school,cost:ultimate?3:2,cooldown:ultimate?5:4,levelTechnique:true};
 const named=!ultimate&&custom.get(id);
 const basicName=opening+' '+part;
 const name=level+' '+(ultimate?ending:basicName);
 const power=(ultimate?1.56:1.27)+(seed%9)*.01;
 const effects=ultimate?finishers:[offers[0],seed%2?offers[1]:extra];
 const row=named?named.slice(0,5):[name,art,pose,power,effects];
 const native=signatureProfile([null,id,...row,{...options,school:named?.[5]??school}]);
 return {native,basicName:level+' '+opening+' Strike',basicArt:native.art,basic:native.school};
}
