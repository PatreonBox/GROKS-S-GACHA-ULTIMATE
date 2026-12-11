import {signatureProfile} from './signature-rules.js';

// Stable equip IDs. The shared move catalogue keeps its original numeric choices.
export const personalSignatureChoices=[300,301];
export const personalSignatureGroup='Personal signatures';
export const hasPersonalSignatures=card=>(card.difficulty??card[6])==='Extreme Demon';

const themes={
 wave:'Breaker',bullet:'Tracer',scythe:'Reaper',crystal:'Facet',saw:'Rotor',
 eye:'Watcher',shield:'Rampart',pulse:'Pulse',portal:'Gateway',storm:'Thunder',
 magma:'Ember',lunar:'Eclipse',thorns:'Spine',gear:'Ratchet',comet:'Comet',
 abyss:'Void',echo:'Echo',halo:'Halo',prism:'Prism',meteor:'Meteor',orb:'Orbit',blood:'Crimson'
};
const themedTitles=[
 [/wave|tidal|ocean|water|deluge|hydro|surf/i,'wave'],
 [/blood|scarlet|crimson|slaughter/i,'blood'],
 [/fire|flame|hell|inferno|cinder|lava/i,'magma'],
 [/moon|lunar|eclipse|night|nocturn/i,'lunar'],
 [/crystal|prism|diamond|quartz|gem/i,'crystal'],
 [/storm|thunder|lightning|electric|volt/i,'storm'],
 [/silent|echo|sound|sonic|rhythm|music/i,'echo'],
 [/portal|gate|rift|dimension|phase/i,'portal'],
 [/abyss|void|dark|null|shadow/i,'abyss'],
 [/star|astral|galax|cosm|orbit|solar/i,'comet']
];
const themeArts=Object.keys(themes);

// The first move presses an opening. The second changes who benefits from the next exchange.
const strikes=[
 ['Crossfire','fan',1.37,[['hit','neighbors',.31],['hit','target',.23,'full']],{school:'chain'}],
 ['Breach','slam',1.43,[['strip','target',1],['hit','target',.30,'shielded']],{school:'shatter',pierce:.24}],
 ['Afterimage','spiral',1.35,[['hit','markedOthers',.44],['mark','strongestOther',.29]],{school:'rupture'}],
 ['Disjunction','pulse',1.38,[['lock','target',2,'charging'],['weak','next',.27]],{school:'vortex'}],
 ['Reversal','sweep',1.48,[['hit','target',.36,'selfHalf'],['drain','self',.24,'selfHalf']],{school:'siphon'}],
 ['Pursuit','stream',1.42,[['hit','lowestOther',.32],['charge','self',1,'knockout']],{school:'surge'}],
 ['Flare','pulse',1.38,[['stagger','next',2],['hit','target',.39,'marked']],{school:'lance'}],
 ['Pressure Wave','stream',1.30,[['hit','allOthers',.25],['weak','target',.32,'full']],{school:'surge'}]
];
const formations=[
 ['Bulwark','pulse',1.22,[['shield','sideAllies',.28],['shield','self',.30,'charging']],{school:'ward'}],
 ['Recovery','orbit',1.21,[['drain','otherHurtAlly',.42],['purge','hurtAlly',1]],{school:'siphon'}],
 ['Feint','sweep',1.25,[['evade','self',.55],['mark','lowestOther',.29,'shielded']],{school:'vortex'}],
 ['Rally','fan',1.23,[['fury','sideAllies',.28],['shield','hurtAlly',.30,'selfHalf']],{school:'ward'}],
 ['Second Chance','spiral',1.22,[['mend','hurtAlly',.12,'selfHalf'],['haste','otherHurtAlly',1]],{school:'siphon'}],
 ['Interception','slam',1.25,[['weak','strongestOther',.28],['steal','target',.49,'charging']],{school:'shatter'}],
 ['Overclock','stream',1.20,[['haste','sideAllies',1],['charge','self',1,'full']],{school:'chain'}],
 ['Anchor','pulse',1.28,[['shield','hurtAlly',.36],['evade','otherHurtAlly',.38,'marked']],{school:'ward'}]
];
const followups=[
 ['hit','next',.22,'shielded'],['weak','lowestOther',.23,'full'],['mark','highestHpOther',.23,'knockout'],
 ['shield','self',.24,'selfHalf'],['hit','target',.26,'marked'],['fury','self',.26,'charging'],
 ['heal','otherHurtAlly',.29,'half'],['shield','otherHurtAlly',.22,'marked']
];
const reserves=[
 ['purge','self',1,'charging'],['mark','next',.24,'full'],['shield','self',.30,'shielded'],
 ['evade','self',.42,'half'],['heal','hurtAlly',.28,'knockout'],['fury','otherHurtAlly',.23,'selfHalf'],
 ['weak','lowestOther',.29,'marked'],['hit','highestHpOther',.22,'charging']
];

const authored=new Map([
 [110534288,[
  ['Ratchet Breach','gear','slam',1.47,[['strip','target',.72],['hit','target',.32,'shielded']],{visual:'ratchetBreach',school:'shatter',pierce:.24}],
  ['Pinned Foundation','gear','fan',1.23,[['shield','sideAllies',.30],['weak','target',.27,'charging']],{school:'ward'}]]],
 [135661111,[
  ['Undertow Ambush','wave','stream',1.40,[['weak','target',.29],['hit','neighbors',.23,'shielded']],{visual:'waterfall',school:'vortex'}],
  ['Deepwater Ward','shield','pulse',1.22,[['shield','sideAllies',.30],['shield','self',.21]],{school:'ward'}]]],
 [149992717,[
  ['Mourning Chorus','abyss','spiral',1.43,[['hit','markedOthers',.41],['mark','allOthers',.20],['hit','target',.24,'half']],{visual:'domain',school:'rupture'}],
  ['Graveside Shelter','halo','pulse',1.21,[['shield','allAllies',.23],['drain','otherHurtAlly',.35,'selfHalf']],{visual:'rampart',school:'ward'}]]],
 [86407629,[
  ['Rip Current','wave','stream',1.49,[['hit','highestHpOther',.37],['weak','target',.25],['hit','neighbors',.21,'shielded']],{visual:'waterfall',school:'surge'}],
  ['Breakwater Shelter','wave','fan',1.25,[['shield','sideAllies',.29],['strip','target',.72,'charging'],['shield','self',.23]],{school:'ward'}]]],
 [142896409,[
  ['Verdant Crossfire','bullet','fan',1.37,[['hit','next',.48],['mark','strongestOther',.28,'shielded']],{visual:'crossfire',school:'lance',pierce:.32}],
  ['Tracer Cover','prism','stream',1.25,[['mark','allOthers',.17],['evade','otherHurtAlly',.52,'marked']],{visual:'prismBloom',school:'rupture'}]]],
 [10565740,[
  ['Riot Sawstorm','saw','fan',1.47,[['hit','neighbors',.34],['drain','self',.31,'half']],{visual:'acu',school:'shatter'}],
  ['Red Reservoir','blood','pulse',1.22,[['drain','hurtAlly',.46],['shield','sideAllies',.22,'selfHalf']],{school:'siphon'}]]],
 [86084399,[
  ['Decoy Key','orb','orbit',1.39,[['lock','next',2],['hit','markedOthers',.31],['charge','self',1,'charging']],{visual:'keyCascade',school:'vortex'}],
  ['Safe Key Route','portal','sweep',1.24,[['evade','otherHurtAlly',.65],['purge','self',1],['haste','sideAllies',1,'charging']],{visual:'gateRelay',school:'ward'}]]],
 [27690100,[
  ['Chain Gate','scythe','sweep',1.47,[['hit','lowestOther',.42,'half'],['mark','next',.32,'knockout']],{visual:'bladeArc',school:'lance'}],
  ['Redline Guard','blood','pulse',1.27,[['shield','self',.41],['weak','target',.25],['drain','otherHurtAlly',.32,'selfHalf']],{school:'siphon'}]]],
 [138781722,[
  ['Bounty Sweep','scythe','sweep',1.49,[['hit','target',.37,'half'],['charge','self',1,'knockout']],{visual:'bladeArc',school:'lance'}],
  ['Last Claim','blood','spiral',1.29,[['mark','lowestOther',.32],['drain','otherHurtAlly',.36],['shield','self',.34,'knockout']],{school:'siphon'}]]],
 [73667628,[
  ['Obsidian Toll','magma','slam',1.47,[['strip','target',.88],['hit','shieldedOthers',.34],['weak','next',.23]],{visual:'infernoBreath',school:'shatter'}],
  ['Ferryman’s Covenant','abyss','orbit',1.26,[['steal','target',.68,'shielded'],['shield','sideAllies',.24],['heal','hurtAlly',.30,'half']],{school:'ward'}]]],
 [3979721,[
  ['Cinder Fault','magma','slam',1.46,[['hit','allOthers',.26],['hit','target',.33,'shielded']],{visual:'spikeQuake',school:'rupture'}],
  ['Collapse Shelter','shield','pulse',1.23,[['shield','allAllies',.22],['purge','otherHurtAlly',1,'charging']],{visual:'rampart',school:'ward'}]]],
 [61079355,[
  ['Garden Crosscut','saw','fan',1.40,[['hit','neighbors',.29],['hit','target',.31,'marked']],{visual:'acu',school:'shatter'}],
  ['Sawbud Guard','prism','orbit',1.24,[['shield','sideAllies',.30],['evade','self',.50,'selfHalf'],['mark','next',.22]],{school:'ward'}]]]
]);

export function personalSignature(id,level,seed,slot,nativeArt){
 const custom=authored.get(id)?.[slot];
 if(custom)return signatureProfile([null,id,...custom]);
 const code=Math.imul(seed^(slot?0x61c88647:0x9e3779b9),0x85ebca6b)>>>0;
 const art=themedTitles.find(([matches])=>matches.test(level))?.[1]||
  (Object.hasOwn(themes,nativeArt)?nativeArt:themeArts[seed%themeArts.length]);
 const moves=slot?formations:strikes,extras=slot?reserves:followups;
 const [name,pose,power,effects,options]=moves[(code>>>9)%moves.length];
 const third=extras[(code>>>16)%extras.length];
 const tuned=Number((power+((code>>>26)%7)*.01).toFixed(2));
 return signatureProfile([null,id,level+' · '+themes[art]+' '+name,art,pose,tuned,[...effects,third],
  {cooldown:slot?4:5,...options}]);
}
