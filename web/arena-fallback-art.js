// Paths, projectiles, wakes, and impacts reuse the arena's existing sprite sheets.
const motifs={
 wave:[['wave','foamArrow','waveFoam','wash','shoreCrest'],['ripple','plungeCurrent','waterRibbon','wash','deepFoam']],
 bullet:[['pin','redDart','warmStreak','pierce','greenChip'],['rail','limeArrow','bluePhase','pierce','limeRail']],
 scythe:[['lunge','scythe','spaceStreak','shatter','whiteCrack'],['pendulum','violetArrow','mirrorShine','pierce','rail']],
 crystal:[['split','iceShard','frostDust','shatter','crystalBloom'],['mirror','gemShard','iceFlake','shatter','iceFlare']],
 saw:[['bounce','saw','gearFrame','rings','greenChip'],['orbit','gear','goldChip','pierce','spikeRail']],
 eye:[['blink','reticle','redRing','seal','circleSeal'],['mirror','star','bluePhase','rings','orbRing']],
 shield:[['rise','shield','bluePhase','bless','haloStar'],['orbit','heart','limeRail','bless','shield']],
 pulse:[['ricochet','switchOn','bluePhase','reset','greenGate'],['ripple','blueOrb','auroraBand','rings','reticle']],
 portal:[['rewind','miniGate','violetDust','fold','arch'],['blink','door','bluePhase','fold','cortexGate']],
 storm:[['ricochet','frostArrow','zap','reset','iceFlare'],['rush','warmStreak','whiteBeam','pierce','bluePhase']],
 magma:[['comet','emberComet','emberDust','walls','volcano'],['rise','fire','cinder','shatter','ember2']],
 lunar:[['orbit','pinkComet','spaceStreak','rings','haloStar'],['sink','lunar','starlight','well','magicSpiral']],
 thorns:[['stairs','limeArrow','greenChip','pierce','limeRail'],['split','chain','goldChip','trap','ironJaw']],
 gear:[['bounce','gear','gearFrame','box','goldChip'],['stairs','nodeChip','warmStreak','reset','switchOn']],
 comet:[['comet','redDart','emberDust','pierce','starlight'],['pendulum','emberComet','spaceStreak','shatter','solarDisk']],
 abyss:[['sink','magicSpiral','violetDust','well','violetRing'],['rewind','purpleShard','violetDust','fold','miniGate']],
 echo:[['ripple','note','bluePhase','rings','orbRing'],['mirror','lightShip','frostDust','reset','switchOff']],
 halo:[['orbit','haloStar','starlight','bless','star'],['rise','solarDisk','goldChip','bless','whiteOrb']],
 prism:[['split','rainbowShard','mirrorShine','shatter','gemShard'],['stairs','violetArrow','bluePhase','reset','iceFlare']],
 meteor:[['rise','meteor','emberDust','walls','volcano'],['comet','fire','warmStreak','shatter','ember3']],
 orb:[['bounce','greenOrb','orbRing','rings','flowerOrb'],['orbit','blueOrb','starlight','seal','redRing']],
 blood:[['lunge','redDart','crimsonGlow','pierce','redGate'],['pendulum','fire','emberDust','walls','redOrb']],
 chalk:[['stairs','book','bluePhase','box','corner'],['blink','block','whiteBeam','reset','chalk']]
};
const niwa=[
 ['stairs','limeArrow','bluePhase','pierce','limeRail'],
 ['mirror','violetArrow','frostDust','shatter','gemShard'],
 ['wave','frostArrow','auroraBand','wash','crystalBloom']
];
const angles=['rise','mirror','pendulum','ricochet','orbit','stairs'];
const charges=['row','orbit','twins','frame'];

export function fallbackArenaArt(card,art,slot){
 if(!(card>0)||!motifs[art])return null;
 const seed=Math.imul(card^(card>>>15),0x45d9f3b)>>>0;
 const step=slot==='ultimate'?2:slot==='pulse'?1:0;
 const featured=card===87425029;
 const [path,projectile,trail,pattern,impact]=featured?niwa[step]:motifs[art][(seed+step)%2];
 const flight=featured||((seed>>>9)+step)%3===0?path:angles[((seed>>>14)+step*2)%angles.length];
 return {path:flight,projectile,trail,pattern,impact,
  windup:[charges[((seed>>>19)+step)%charges.length],trail,step===2?6:4],
  flight:[flight,projectile,step===2?7:4],impactScene:[pattern,impact,step===2?8:6]};
}
