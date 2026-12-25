import {mainListMoves} from './main-list-moves.js';
import {topDemonAttacks} from './top-demon-attacks.js';
import {extendedArenaMoves} from './extended-arena-moves.js';
import {impossibleArenaMoves,showcaseArenaMoves} from './special-arena-moves.js';
import {rankedArenaKits} from './ranked-arena-kits.js';

const extendedRows=new Map(mainListMoves.slice(75).map(row=>[row[1],row]));
const artLayouts={
 sweep:['twins','lunge','shatter'],spiral:['gather','orbit','well'],stream:['row','rush','pierce'],
 slam:['aim','rise','box'],pulse:['orbit','blink','rings'],fan:['frame','split','walls'],orbit:['orbit','mirror','seal']
};
const replyPowers=new Set(['hit','mark','weak','strip','heal','mend','drain','shield','steal','purge','fury']);

export const arenaAttackScenes=new Map(topDemonAttacks);
export const authoredArenaBasics=new Map();
export const authoredArenaSignatures=new Map();
export const authoredArenaUltimates=new Map();
export const authoredBasicSchools=new Map();

function sequence(data,[path,projectile,pattern,burst],pose,grand=false){
 const [opening,fallback,impact]=artLayouts[pose];
 return {...data,grand,
  windup:[opening,burst,grand?7:4],
  flight:[path||fallback,projectile,grand?8:5],
  impact:[pattern||impact,burst,grand?10:6]};
}

function addExtended([id,basic,name,quip,color,attack,secondary]){
 const [rank,,signature,art,pose,power,effects,options]=extendedRows.get(id);
 const data={rank,list:'Extended List',basic,signature,quip,color,art};
 const [path,prop,pattern,burst]=secondary;
 const [,,trail]=attack;
 const scene=sequence(data,[null,prop,null,burst],pose,true);
 scene.windup[1]=trail;
 scene.secondary=sequence(data,[path,prop,pattern,burst],pose);
 arenaAttackScenes.set(id,scene);
 authoredArenaBasics.set(id,attack);
 const rider=effects.find(([type])=>replyPowers.has(type))??['mark','target',.24];
 const school=options?.school||'lance';
 authoredArenaSignatures.set(id,[rank,id,name,art,pose,Math.min(1.42,power*.82),[rider],{school,cooldown:4}]);
}

function specialRow([rank,id,art],[name,pose,power,,effects,school,opts]){
 return [rank,id,name,art,pose,power,effects,{school,...opts}];
}

function addSpecial([id,basic,art,school,color,quip,attack,signature,ultimate],rank,list){
 const data={rank,list,basic,signature:(ultimate??signature)[0],quip,color,art};
 const scene=sequence(data,(ultimate??signature)[3],(ultimate??signature)[1],Boolean(ultimate));
 if(ultimate)scene.secondary=sequence(data,signature[3],signature[1]);
 arenaAttackScenes.set(id,scene);
 authoredArenaBasics.set(id,attack);
 authoredBasicSchools.set(id,school);
 const base=[rank,id,art];
 authoredArenaSignatures.set(id,specialRow(base,signature));
 authoredArenaUltimates.set(id,specialRow(base,ultimate??signature));
}

// Each motif pairs the level's projectile with its own trail and contact sprite.
const rankedMotifs={
 abyss:   ['vortex', '#ac93df','violetArrow','fog','well','magicSpiral','spiral'],
 bullet:  ['lance',  '#c6edff','redDart','whiteBeam','pierce','spikeRail','stream'],
 comet:   ['surge',  '#ffbd75','emberComet','spaceStreak','pierce','starlight','stream'],
 crystal: ['shatter','#aaddff','iceShard','frostDust','shatter','crystalBloom','slam'],
 echo:    ['chain',  '#9edcb4','note','bluePhase','rings','circleSeal','pulse'],
 eye:     ['rupture','#ff8f9c','schafEye','redRing','trap','teeth','orbit'],
 gear:    ['shatter','#c8d7dc','gear','gearFrame','box','jawBlock','slam'],
 halo:    ['ward',   '#ffe39b','haloStar','starlight','bless','whiteOrb','orbit'],
 lunar:   ['siphon', '#c3aeff','pinkComet','bluePhase','fold','monoGate','orbit'],
 magma:   ['rupture','#ff8955','emberComet','cinder','walls','volcano','fan'],
 meteor:  ['shatter','#ffb15b','meteor','emberDust','shatter','ember3','slam'],
 orb:     ['chain',  '#a7ffc8','greenOrb','orbRing','rings','flowerOrb','pulse'],
 portal:  ['vortex', '#c5a1ff','miniGate','violetDust','fold','monoGate','spiral'],
 prism:   ['ward',   '#8feedd','rainbowShard','mirrorShine','shatter','gemShard','fan'],
 pulse:   ['surge',  '#80ecd9','whiteOrb','auroraBand','rings','switchOn','pulse'],
 saw:     ['shatter','#e2b69a','saw','gearFrame','trap','spikeRail','sweep'],
 scythe:  ['lance',  '#e3ded1','scythe','warmStreak','pierce','whiteCrack','sweep'],
 storm:   ['chain',  '#8dafff','frostArrow','whiteBeam','reset','zap','fan'],
 thorns:  ['rupture','#9ee376','spike','greenChip','trap','ironJaw','sweep'],
 wave:    ['surge',  '#79dcff','foamArrow','waterRibbon','wash','shoreCrest','stream']
};
const rankedRiders={
 lance:   [[['mark','target',.26]],[['hit','next',.38],['hit','target',.24,'marked']]],
 shatter: [[['strip','target',.52]],[['hit','neighbors',.32],['strip','allEnemies',.35]]],
 chain:   [[['hit','next',.29]],[['hit','allOthers',.28],['mark','next',.23]]],
 ward:    [[['shield','hurtAlly',.32]],[['shield','sideAllies',.34],['purge','self',1]]],
 siphon:  [[['drain','self',.25]],[['weak','target',.32],['mend','hurtAlly',.12]]],
 vortex:  [[['weak','target',.27]],[['hit','weakOthers',.41],['weak','neighbors',.23]]],
 rupture: [[['mark','target',.27]],[['strip','target',.59],['hit','target',.3,'shielded']]],
 surge:   [[['fury','self',.24]],[['hit','neighbors',.32],['fury','self',.25]]]
};
function addRanked([rank,id,art,path,basic,signature,ultimate]){
 const [school,color,projectile,trail,pattern,burst,pose]=rankedMotifs[art];
 const [setup,finisher]=rankedRiders[school];
 const sequence=artLayouts[pose],alternate=sequence[1]===path?'mirror':sequence[1];
 addSpecial([id,basic,art,school,color,ultimate,
  [path,projectile,trail,pattern,burst],
  [signature,pose,1.29,[path,projectile,pattern,trail],setup,school],
  [ultimate,pose,1.71,[alternate,burst,pattern,projectile],finisher,school]],rank,'AREDL');
}

for(const moves of extendedArenaMoves)addExtended(moves);
for(const row of rankedArenaKits)addRanked(row);
impossibleArenaMoves.forEach((moves,i)=>addSpecial(moves,i+1,'Impossible List'));
addSpecial(showcaseArenaMoves[0],topDemonAttacks.get(86407629).rank,'Main List');
addSpecial(showcaseArenaMoves[1],null,null);

export function arenaAttackScene(id,slot){
 const scene=arenaAttackScenes.get(id);
 return slot==='pulse'&&scene?.secondary?scene.secondary:scene;
}
