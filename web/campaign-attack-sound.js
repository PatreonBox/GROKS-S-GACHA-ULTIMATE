// Offset and duration in the authored campaign attack audio sprite.
export const campaignAttackClips={
 whoosh:[0,.76],metalCling:[.85,.158],spikeMetal:[1.098,.97],metalStrike:[2.158,1.36],
 sawImpact:[3.608,.379],strongSaw:[4.076,1.42],punch:[5.586,.65],combatHit:[6.326,1.008],
 overkill:[7.425,2.81],arrow:[10.325,.575],bullet:[10.99,1.22],laser:[12.3,1.42],
 electric:[13.81,1.29],lightning:[15.19,1.82],weakSplash:[17.1,.92],heavyWave:[18.11,1.529],
 ground:[19.729,1.27],boulder:[21.089,1.48],deep:[22.659,2.01],echo:[24.759,1.58],
 spell:[26.429,1.48],minorSpell:[27.999,1.22],fireBlast:[29.309,1.71],piano:[31.109,1.8],
 snap:[32.999,1.19],riser:[34.279,1.77],horror:[36.139,1.61]
};

const cinematicSounds={tidal:'heavyWave',railshot:'laser',execute:'metalStrike'};
const signatureSounds={
 leviathan:'heavyWave',infernoBreath:'fireBlast',obsidianChomp:'horror',bloodWard:'spikeMetal',
 courtroomChalk:'snap',firewall:'fireBlast',domain:'riser',artemis:'arrow',city:'ground',
 acu:'strongSaw',amethyst:'spell',orbit:'piano',null:'deep',paracosm:'echo',syringe:'electric',
 mirror:'echo',bladeArc:'metalStrike',coilwell:'electric',spectralKeel:'deep',waterfall:'heavyWave',
 secondSun:'fireBlast',scrapTurbine:'strongSaw',keyCascade:'metalCling',gateRelay:'riser',
 shockGrid:'lightning',spikeQuake:'ground',crossfire:'bullet',prismBloom:'minorSpell',
 rampart:'metalStrike',starfall:'boulder',packetDrop:'combatHit'
};
const artSounds={
 bullet:'bullet',comet:'arrow',scythe:'metalStrike',blood:'metalStrike',lunar:'metalStrike',
 crystal:'spell',eye:'minorSpell',shield:'combatHit',pulse:'electric',portal:'riser',magma:'boulder',
 thorns:'spikeMetal',abyss:'deep',echo:'echo',halo:'minorSpell',prism:'laser',meteor:'ground',
 orb:'echo',chalk:'snap'
};
const schoolSounds={lance:'spikeMetal',siphon:'minorSpell',ward:'combatHit',rupture:'spikeMetal',vortex:'deep'};
const meleeArms=new Set(['scythe','saw','gear','blood','lunar','thorns','shield']);
const meleeSignatures=new Set(['obsidianChomp','bladeArc','bloodWard','acu','scrapTurbine']);
const followSounds={heavyWave:'weakSplash',strongSaw:'sawImpact',lightning:'electric',fireBlast:'combatHit',deep:'echo'};

function melee(event){
 if(event.kind==='follow'||event.cinematic)return false;
 if(event.visual)return meleeSignatures.has(event.visual);
 return meleeArms.has(event.art)||(event.school==='ward'&&!event.signature);
}

export function campaignImpactCue(event,maxHp){
 if(!event.amount)return event.absorbed>0?'metalCling':null;
 if(maxHp>0&&(event.rawDamage??event.amount)>=100*maxHp&&melee(event))return 'overkill';
 const heavy=event.signature||event.style===2;
 const {art,school}=event;
 let cue=cinematicSounds[event.cinematic]||signatureSounds[event.visual]||artSounds[art]||schoolSounds[school];
 if(!cue){
  if(art==='saw'||art==='gear'||school==='shatter')cue=heavy?'strongSaw':'sawImpact';
  else if(art==='wave'||school==='surge')cue=heavy?'heavyWave':'weakSplash';
  else if(art==='storm'||school==='chain')cue=heavy?'lightning':'electric';
  else cue=heavy?'combatHit':'punch';
 }
 return event.kind==='follow'?(followSounds[cue]||cue):cue;
}
