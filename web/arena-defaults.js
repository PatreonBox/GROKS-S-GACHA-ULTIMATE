// Default rules for cards without a custom kit. Use only fields present in both a catalog
// row and a saved fighter. No client-only RNG, catalog order or training stats.
import {levelMode} from './arena-modes.js';

export const routines=new Map();
const hit=(aim,n,when)=>when?['hit',aim,n,when]:['hit',aim,n];
const mark=(aim='target',n=.23)=>['mark',aim,n];
const weak=(aim='target')=>['weak',aim,1];
const shield=(aim='self',n=.38)=>['shield',aim,n];
const fury=(aim='self',n=.22)=>['fury',aim,n];
const drain=(aim='self',n=.29)=>['drain',aim,n];
const evade=(aim='self',n=.31)=>['evade',aim,n];
const mend=(aim='hurtAlly',n=.09)=>['mend',aim,n];
const clear=(aim='self')=>['purge',aim,1];
const strip=(aim='target',n=.55)=>['strip',aim,n];
const steal=(n=.45)=>['steal','target',n];
const lock=['lock','target',1,'charging'],refund=['charge','self',1,'knockout'];
function add(key,test,element,art,school,names,graphics,colors,sig,ult,power=1.29){
 const [path,contact,head,skill,finish,particle]=graphics.split(' ');
 const [ink,rim]=colors.split(' ');
 const [basic,name,final]=names.split('|');
 routines.set(key,{key,test,element,art,school,basic,name,final,path,contact,head,skill,finish,
  particle:Number(particle),ink:'#'+ink,rim:'#'+rim,sig,ult,power});
}

// Icon modes and inputs
add('pad',/\brun(?:ner|ning)?\b|back on track|trampolin|jump pad|bounce|rush hour/,'Speed','bullet','surge',
 'Pad Kick|Triple Boost|Overclock Sprint','pads speed limeArrow tdBoost speed 10','9cff25 15f6fe',
 [hit('next',.32),fury('self',.18)],[hit('neighbors',.36),fury('sideAllies',.17)]);
add('dash',/dash|acceler|speed|booster|hyper|turbo|race|\bgo\b/,'Speed','bullet','lance',
 'Dash Tap|Green Orb Drive|Terminal Velocity','rush cut wave limeRail limeArrow 8','3dff64 eaff19',
 [hit('target',.23,'marked'),evade()],[mark('allOthers',.18),hit('strongestOther',.47)],1.33);
add('cube',/\bcube|geometry|stereo madness|\bstart\b|\bbasic|tutorial|beginner/,'Cube','pulse','ward',
 'Block Hop|Corner Guard|Cube Cascade','hops pixels cube limeArrow greenChip 74','12efef a1ff00',
 [shield('hurtAlly'),mark()],[shield('sideAllies',.27),hit('next',.37),clear()]);
add('robot',/robot|jump|hop\b|spring|mecha|stomp/,'Robot','gear','shatter',
 'Piston Jab|Charged Stomp|Seismic Step','leap quake greenOrb robot volcano 95','ffa324 47fbff',
 [strip(),hit('neighbors',.21)],[strip('allEnemies',.45),hit('neighbors',.33)]);
add('ship',/ship|fl[iy](?:ght|ing)?\b|airborne|aviat|rocket|pilot|jet\b/,'Ship','comet','surge',
 'Jet Tap|Thruster Pass|Low Orbit','bank engine ship jetNozzle lightShip 106','ff9952 5bdeff',
 [hit('highestHpOther',.31),mark('next',.17)],[hit('allOthers',.22),fury(),refund]);
add('ufo',/ufo|saucer|alien|invader|abduct|extraterrestrial/,'UFO','portal','vortex',
 'Skip Shot|UFO Lift|Saucer Swarm','skip beam ufo blueOrb greenGate 70','5afecd fe56fd',
 [steal(),weak('strongestOther')],[steal(.68),hit('shieldedOthers',.36),lock]);
add('swing',/swing|copter|pendulum|sway|yo yo/,'Swing','orb','siphon',
 'Swing Tap|Blue Orb Flip|Polarity Relay','swing flip swing blueOrb lunar 24','33daff ffcd32',
 [drain('otherHurtAlly',.36),evade()],[mend('sideAllies'),evade('self',.47),hit('next',.23)]);
add('wave',/wave|jawbreaker|sonic blaster|zig\s?zag|dart\b/,'Wave','wave','lance',
 'Wave Cut|Mini Wave|Straight Corridor','zig cut foamArrow tdDart frostArrow 128','00e6ff 64ffab',
 [mark(),hit('markedOthers',.33)],[hit('markedOthers',.48),hit('target',.26,'marked'),mark('next')]);
// Portals and timing
add('dual',/dual|twin|hexagon force|partner|double|2p\b|split/,'Dual','portal','chain',
 'Split Tap|Twin Track|Asymmetric Dual','braid twins tdDart redDart wave 21','00e2ff ff5e32',
 [hit('next',.38),fury('otherHurtAlly',.18)],[hit('neighbors',.34),fury('otherHurtAlly',.3)]);
add('ball',/\bball|roller|rolling|sphere|orbital|marble/,'Gravity','orb','ward',
 'Gravity Roll|Ceiling Drop|Polarity Crash','flip flip blueOrb yellowOrb redOrb 16','fff12e 0edcff',
 [steal(.53),shield('otherHurtAlly',.25)],[strip('allEnemies',.39),shield('sideAllies',.29)]);
add('spider',/spider|arachn|web\b|tarantula|teleport/,'Spider','abyss','rupture',
 'Snap Tap|Spider Climb|Thread Snare','snap stitch violetArrow portal purpleShard 121','fd3aff 6a8bff',
 [lock,mark('strongestOther')],[lock,hit('weakOthers',.38),weak('next')],1.32);
add('gate',/chamber|gateway|portal|door|corridor|passage|dimension/,'Portal','portal','vortex',
 'Gate Skip|Chamber Shift|Portal Collapse','gate shutters pinkOrb pinkComet tdGate 96','20eaff ff45cf',
 [hit('next',.26),lock],[weak(),hit('neighbors',.32),strip('target',.37)]);
add('key',/memor|limbo|password|locked|key\b|puzzle|mystery|maze/,'Memory','disrupt','shatter',
 'Key Flick|Lockpick|Seven Locks','steps key key-teal key-gold lock 120','ffd647 12ffc8',
 [steal(.58),mark('next')],[strip('allEnemies',.64),lock,refund]);
add('mirror',/mirror|revers|reflection|invert|upside down|parallel/,'Mirror','prism','ward',
 'Glass Edge|Mirror Step|Reflected World','cross twins frostArrow violetArrow gem 32','72ddff ff6fae',
 [evade('hurtAlly',.42),clear('hurtAlly')],[evade('sideAllies',.35),steal(.57),clear()]);
add('circle',/circles?|nine |poltergeist|fairydust|roundabout/,'Pulse','pulse','chain',
 'Ring Tap|Nine Pulses|Circle Break','sawtooth circles pinkOrb pinkSpiral violetRing 16','ff3e72 ffdd20',
 [hit('neighbors',.25),weak('next')],[hit('allOthers',.28),mark('neighbors',.16)]);
add('timing',/timing|precision|frame|perfect|sync\b|buffer|nerve|choke/,'Timing','eye','lance',
 'Tick Shot|Frame Perfect|Last Input','hitch scope redDart eye reticle 90','ff506d ffee8d',
 [hit('target',.18,'full'),mark('lowestOther')],[hit('target',.29,'half'),fury('self',.28),refund],1.34);
// Machines and hazards
add('saw',/saw|grind|blade mill|wheel|razor|rotor/,'Saw','saw','shatter',
 'Rotor Cut|Saw Track|Grinder Wall','wheel grind tdSaw gear tdBoost 35','29efff ff7c30',
 [strip('neighbors',.47),hit('target',.19,'shielded')],[hit('shieldedOthers',.47),strip('target',.78),mark()]);
add('gear',/machin|clockwork|gear|factory|engine|reactor|system|mechan|industrial|automat/,'Metal','gear','ward',
 'Cog Spin|Ratchet Guard|Assembly Line','steps grind gear nodeChip tdSaw 41','ffa044 3affcc',
 [shield(),hit('strongestOther',.27)],[shield('hurtAlly',.71),strip('neighbors',.46),hit('next',.29)]);
add('tower',/defen|castle|citadel|tower|bastion|fortress|wall\b|stronghold|kingdom/,'Stone','shield','ward',
 'Rampart|Tower Line|Last Fortress','fort build greenChip shield key-gold 112','60f6a5 ffd15c',
 [shield('sideAllies',.25),clear()],[shield('allAllies',.22),clear('hurtAlly')],1.26);
add('spike',/spik|thorn|barb|needle|impal|triple/,'Spikes','thorns','rupture',
 'Spike Tap|Triple Spike|Needle Field','steps teeth thorns volcano tdDart 76','aaff12 fff03d',
 [mark('neighbors',.2),hit('next',.22)],[mark('allEnemies',.19),hit('neighbors',.25)]);
add('rail',/laser|beam|rail|line\b|blast processing|accelerator|plasma/,'Laser','bullet','lance',
 'Line Shot|Split Beam|Rail Cannon','rail beam limeRail arrowPink speed 78','ff57ce 33edff',
 [strip('target',.43),hit('highestHpOther',.31)],[hit('highestHpOther',.49),mark(),strip('next',.39)]);
add('bolt',/electr|thunder|lightning|volt|spark|battery|power trip|shock/,'Lightning','storm','chain',
 'Arc Spark|Voltage Jump|Overcharged','zap fork storm yellowOrb redOrb 102','ffdf22 00cafc',
 [hit('strongestOther',.29),weak('next')],[hit('allOthers',.25),weak('strongestOther'),refund]);
add('boss',/boss|monster|clubstep|beast|creature|fang|bite|predator|jaw\b/,'Beast','eye','surge',
 'Fang|Clubstep Bite|Monster Rush','lunge teeth redDart skull eye 37','ff382f fdff37',
 [drain('self',.27),mark('highestHpOther')],[hit('highestHpOther',.43),drain('self',.39)]);
add('blade',/blade|knife|sword|slash|katana|dagger|ninja|samurai|cut\b/,'Blade','scythe','lance',
 'Edge Cut|Cross Slash|Blade Dance','cross cut scythe redDart blood 81','ff5466 8df6ff',
 [evade(),hit('target',.21,'half')],[hit('lowestOther',.45),hit('target',.25,'marked'),evade()],1.33);
// Weather and terrain
add('ice',/\bice\b|icy|frost|snow|freez|glaci|arctic|winter|frozen|cold/,'Ice','crystal','vortex',
 'Icicle|Frost Lock|Glacier Split','rain frost iceShard frostArrow iceFlake 60','82faff 238bff',
 [lock,strip('target',.42)],[['lock','target',2,'charging'],hit('neighbors',.29),strip('shieldedOthers',.31)]);
add('sea',/water|ocean|aqua|sea\b|tidal|surf|drift|marine|tide|flood|river|shore/,'Water','wave','siphon',
 'Crest|Riptide|High Water','surf spray foamArrow shoreCrest waterRibbon 25','24b6ff 30ffdc',
 [hit('neighbors',.22),mend()],[hit('allOthers',.21),drain('otherHurtAlly',.46),clear('self')]);
add('rain',/rain(?!bow)|mist|tear|monsoon|shower|drizz|dew|drop\b/,'Rain','wave','siphon',
 'Raindrop|Cloudburst|Rain Garden','rain spray tide iceShard waveCrest 26','5acaff b2f9ff',
 [mend('otherHurtAlly',.11),clear('otherHurtAlly')],[mend('allAllies',.065),clear('hurtAlly')],1.26);
add('wind',/sky|storm|gale|air\b|wind|tempest|cloud|breeze|hurricane|tornado/,'Wind','storm','chain',
 'Gust|Crosswind|Storm Front','swing gust magicSpiral foamArrow tdBoost 44','7dfcf5 bdfd4e',
 [evade('otherHurtAlly',.34),hit('next',.32)],[hit('neighbors',.38),evade('hurtAlly',.38)]);
add('vine',/forest|plant|vine|wood|tree|nature|garden|jungle|leaf|root|green/,'Nature','thorns','ward',
 'Briar|Root Bind|Overgrowth','coil bloom greenOrb greenGate thorns 94','80fc29 0affbf',
 [weak(),mend('self',.08)],[mend('sideAllies'),weak('strongestOther'),lock]);
add('bloom',/flower|bloom|blossom|rose|petal|sakura|cherry|hana|springtime/,'Bloom','halo','siphon',
 'Petal|Orchid Waltz|Full Bloom','swirl bloom flowerOrb pinkOrb heart 92','ff72ba ffe97a',
 [mend(),fury('otherHurtAlly',.21)],[mend('allAllies',.055),fury('hurtAlly',.28),clear('hurtAlly')]);
add('toxin',/poison|toxi|acid|venom|virus|infection|slime|radioactive|contamin/,'Poison','thorns','vortex',
 'Acid Drop|Venom Pool|Toxic Spill','skip spray greenOrb limeArrow greenChip 58','a3ff14 ca54ff',
 [weak(),hit('weakOthers',.3)],[hit('weakOthers',.41),mark('neighbors',.2),steal(.33)]);
add('sand',/desert|sand|dust|dune|egypt|pyramid|mirage|oasis|sahara/,'Sand','meteor','rupture',
 'Dune Cut|Sand Trap|Buried Temple','surf build goldChip yellowOrb star 46','ffb349 53fbc7',
 [mark(),strip('shieldedOthers',.31)],[evade(),hit('markedOthers',.37),mark('strongestOther')]);
// Heat and minerals
add('lava',/lava|magma|volcan|eruption|molten|quake|crater|seismic/,'Lava','magma','shatter',
 'Lava Hop|Fault Burst|Caldera','leap quake ember2 volcano redOrb 115','ff5220 ffd000',
 [hit('neighbors',.25),strip('neighbors',.42)],[hit('neighbors',.39),strip('allEnemies',.35),refund]);
add('flame',/flam|blaz|fire|burn|infer|heat|hell|pyro|ignite|dragon/,'Fire','magma','rupture',
 'Firebolt|Heat Wave|Flashover','rush engine ember1 emberComet fire 4','ff3b16 ffb027',
 [mark(),hit('allOthers',.16)],[hit('allOthers',.25),hit('target',.22,'marked')]);
add('ash',/\bash(?:es)?\b|ember|cinder|smoke|ruin|fallout|apocalyp|devast/,'Ember','magma','siphon',
 'Cinder|Afterburn|Phoenix Rise','rain gust cinder ember3 emberComet 27','ff8125 ff4652',
 [hit('lowestOther',.28),drain('self',.32)],[hit('lowestOther',.41),mend('self',.13),refund]);
add('forge',/forge|steel|metal|iron|hammer|smith|rust|titanium|anvil/,'Forge','gear','shatter',
 'Iron Blow|Anvil Strike|Tempered Steel','lunge grind gear ember2 key-amber 35','ffb943 ff6035',
 [strip('target',.64),shield()],[steal(.66),shield('otherHurtAlly',.42),hit('target',.19,'shielded')]);
add('gem',/amethyst|diamond|crystal|emerald|quartz|ruby|sapphire|gem\b|jewel/,'Crystal','crystal','shatter',
 'Facet|Shard Volley|Crystal Garden','fan frost gemShard gem geode 47','e475ff 3deaff',
 [hit('shieldedOthers',.31),strip('target',.45)],[mark('shieldedOthers'),hit('shieldedOthers',.37),strip('target',.62)]);
add('cave',/cave|cavern|underground|\bmines?|tunnel|deep|rock|stone|mountain|peak|terrain/,'Earth','meteor','ward',
 'Rock Skip|Cave In|Mountain Break','fort quake geode thorns volcano 46','ffaa57 6af8eb',
 [shield('hurtAlly',.37),hit('highestHpOther',.22)],[shield(),hit('allOthers',.22),strip('target',.41)]);
add('gold',/coin|treasure|gold|vault|money|wealth|royal|crown|king\b/,'Treasure','halo','rupture',
 'Coin Toss|Vault Raid|Crown Jewels','hops key key-gold star key-amber 87','ffce15 ff8652',
 [steal(.5),refund],[steal(.72),fury('hurtAlly',.27),refund],1.33);
add('sun',/sun(?:rise|ny|light)?\b|solar|\bday\b|warm|radiance|summer|morning|dawn/,'Sun','halo','surge',
 'Sunbeam|Daybreak|Solar Flare','bank rays yellowOrb star solarDisk 57','ffe321 ff8626',
 [fury('hurtAlly',.23),hit('target',.18,'full')],[fury('sideAllies',.2),hit('highestHpOther',.44),clear()]);
// Sky and space
add('dusk',/sunset|twilight|horizon|dusk|evening|afterglow|sundown/,'Dusk','lunar','siphon',
 'Sun Dip|Golden Hour|Last Light','arc rays lunar pinkComet haloStar 86','ff9b34 ff5dc0',
 [drain('hurtAlly',.34),mark('next')],[drain('hurtAlly',.46),evade('otherHurtAlly',.36),mark('neighbors',.18)]);
add('moon',/moon|lunar|night|crescent|midnight|noct|eclipse|luna\b/,'Moon','lunar','lance',
 'Crescent|Moon Slice|Lunar Return','swing cut lunar blueOrb frostArrow 85','66dfff bf79fe',
 [evade('self',.36),mark('next')],[hit('markedOthers',.45),evade('self',.4),refund]);
add('star',/star|cosmo|glitter|sparkle|heaven|constellation|stellar/,'Star','comet','chain',
 'Starlight|Star Trail|Constellation','fan rays star haloStar gem 103','fff16b 81fcff',
 [hit('next',.31),mark('lowestOther',.18)],[hit('allOthers',.24),fury('otherHurtAlly'),refund]);
add('comet',/comet|meteor|impact|asteroid|crash|fall\b|collapse|cataclysm/,'Comet','comet','surge',
 'Tail Spark|Meteor Dive|Impact Zone','arc quake pinkComet emberComet ember3 27','ff5679 ffb322',
 [hit('target',.18,'full'),hit('neighbors',.23)],[hit('neighbors',.37),mark('highestHpOther'),refund]);
add('space',/galax|planet|space|universe|nebula|cosmic|astro|saturn|mars\b|world/,'Space','portal','vortex',
 'Satellite|Orbit Shift|Galaxy Spiral','coil circles magicSpiral blueOrb violetRing 44','ab82ff 5ceaff',
 [steal(.42),hit('next',.29)],[steal(.6),hit('neighbors',.29),lock]);
add('void',/black hole|void|null|gravity|abyss|hollow|empty|nothing|singularity/,'Void','abyss','vortex',
 'Gravity Bend|Void Draw|Event Horizon','swirl shutters violetArrow magicSpiral violetRing 30','a47aff 00ffe9',
 [strip('target',.47),weak('strongestOther')],[steal(.6),hit('weakOthers',.39),weak('next')]);
add('time',/time|clock|chrono|etern|forever|past\b|future|endless|infinite|rewind/,'Time','gear','ward',
 'Tick|Time Stop|Second Chance','hitch clock key-teal retry gear 16','14ffdc ffe255',
 [lock,evade('hurtAlly',.3)],[['charge','self',1],clear('hurtAlly'),evade('hurtAlly',.33)],1.27);
add('prism',/prism|rainbow|colou?r|spectr|chroma|hue|aurora|kaleido/,'Prism','prism','chain',
 'Refraction|Spectrum Split|Aurora','fan twins gem rainbowShard crystalBloom 32','ff40cd 1dffff',
 [hit('neighbors',.24),fury('hurtAlly',.18)],[hit('allOthers',.23),clear('sideAllies'),fury()]);
// Music and circuitry
add('beat',/beat|drum|bass|dubstep|pulse|bpm|boom|banger|kick\b/,'Beat','pulse','surge',
 'Kick|Bass Drop|Downbeat','hitch notes pulse pinkOrb redOrb 66','ff3f92 6eedff',
 [hit('neighbors',.21),mark('target',.19)],[hit('neighbors',.31),hit('target',.2,'full'),fury()]);
add('song',/song|melody|piano|music|sonata|harmony|symphony|lyric|rhythm/,'Music','echo','siphon',
 'Treble|Melody Line|Encore','surf notes note pinkOrb heart 64','fb83ff 63deff',
 [drain('hurtAlly',.3),clear('sideAllies')],[mend('sideAllies',.08),fury('sideAllies',.18)]);
add('funk',/funk|disco|groove|party|dance|club|jazz|pop\b|jam\b/,'Funk','echo','chain',
 'Shuffle|Disco Hop|Dance Floor','hops notes pinkOrb note yellowOrb 87','ff3ff7 cbff31',
 [fury('otherHurtAlly'),hit('lowestOther',.26)],[fury('sideAllies',.2),hit('neighbors',.3),refund]);
add('echo',/stereo|echo|audio|sound|silence|silent|reson|vib|sonar|reverb|sonic/,'Echo','echo','vortex',
 'Ping|Sonar Return|Resonance','rail circles orb blueOrb echo 65','3cffdf 828eff',
 [weak('next'),hit('target',.16,'charging')],[hit('weakOthers',.39),weak(),lock]);
add('neon',/neon|glow|light|shine|bright|lum[ie]|sparkle|flash/,'Light','halo','lance',
 'Neon Cut|Light Cycle|Afterimage','zig rays limeArrow frostArrow pinkSpiral 150','36fffa ff33dd',
 [mark(),evade('otherHurtAlly',.27)],[hit('markedOthers',.4),mark('target',.29),clear()]);
add('pixel',/pixel|arcade|retro|8 bit|16 bit|game|block|square|high\s?score/,'Pixel','pulse','rupture',
 'Pixel Shot|Combo Stack|High Score','steps pixels greenChip cube key-lime 41','64ff4e ffc635',
 [hit('markedOthers',.28),fury()],[mark('allOthers',.21),hit('lowestOther',.42),refund]);
add('glitch',/glitch|bug\b|corrupt|error|malfunction|fault|distort|chaos|broken|lag\b/,'Glitch','disrupt','vortex',
 'Desync|Data Tear|Crash Loop','snap pixels redDart violetArrow retry 69','fc2767 00fcee',
 [lock,hit('strongestOther',.27)],[strip('neighbors',.46),hit('weakOthers',.39),lock]);
add('tech',/tech|code|digital|chip|matrix|cyber|binary|computer|circuit|network|theory of/,'Tech','disrupt','shatter',
 'Bit Tap|Data Bus|Circuit Break','rail scope key-lime greenChip greenGate 125','50ff85 11c5ff',
 [strip('shieldedOthers',.44),lock],[hit('shieldedOthers',.41),lock,clear('hurtAlly')]);
// Dreams, horror and character themes
add('shade',/dark|shadow|shade|black|oblivion|obscur|gloom|grim/,'Shadow','abyss','lance',
 'Shade Cut|Shadow Step|Blackout','gate stitch purpleShard violetArrow pinkSpiral 81','c863ff 767dff',
 [mark('next'),hit('lowestOther',.32)],[hit('lowestOther',.48),evade('self',.34),mark()]);
add('ghost',/haunt|ghost|spooky|phantom|spirit|soul|specter|spook|lost|apparition/,'Spirit','abyss','siphon',
 'Wisp|Ghost Walk|Phantom Fleet','swirl gust magicSpiral ghostShip violetArrow 89','59ffc4 c693ff',
 [drain('self',.36),evade('otherHurtAlly')],[drain('hurtAlly',.4),hit('weakOthers',.32),evade()]);
add('bone',/bone|skull|skeleton|death|dead|grave|tomb|kill|fatal|doom/,'Bone','scythe','shatter',
 'Bone Toss|Skull Crush|Graveyard','wheel teeth skull scythe key-red 123','ff9b36 80ff67',
 [hit('lowestOther',.35),strip('target',.4)],[hit('lowestOther',.48),strip('target',.6),refund]);
add('blood',/blood|crimson|scarlet|vamp|\bred\b|slaughter|carnage|gore/,'Blood','blood','siphon',
 'Scarlet Hook|Blood Price|Crimson Tide','cross spray blood redOrb ember3 5','ff164e ff984d',
 [drain('self',.4),hit('target',.15,'selfHalf')],[drain('self',.47),hit('neighbors',.26),mark('next')]);
add('fear',/nightmare|horror|dread|terror|demon|evil|panic|fear|insan|rage|madness/,'Fear','eye','vortex',
 'Glare|Panic Lock|Night Terror','lunge scope eye redOrb skull 89','ff513b d950ff',
 [weak(),lock],[weak('neighbors'),hit('strongestOther',.37),lock]);
add('dream',/dream|lucid|sleep|slumber|wonder|fantas|fairy|magic|peace|paradise/,'Dream','lunar','ward',
 'Drift|Dream Veil|Lucid Sky','bank bloom lunar haloStar flowerOrb 103','ac9aff ff8bd8',
 [evade('hurtAlly',.37),mend('self',.08)],[evade('sideAllies',.32),mend('hurtAlly',.1),clear('self')]);
add('heart',/heart|love|life|promise|hope|heal|friend|happy|care|smile|cute/,'Life','halo','siphon',
 'Heartbeat|Helping Hand|Second Wind','skip bloom heart flowerOrb star 104','ff5296 57ffbb',
 [mend('otherHurtAlly',.12),clear('self')],[mend('hurtAlly',.16),clear('hurtAlly'),shield('otherHurtAlly',.27)],1.25);
add('skyline',/city|street|town|urban|metrop|building|road|travel|journey|adventure|land\b/,'City','gear','ward',
 'Roof Hop|Skyline|City Lights','fort pixels greenChip lightShip key-teal 21','43caff ffc950',
 [hit('next',.26),shield('otherHurtAlly',.32)],[hit('neighbors',.29),shield('hurtAlly',.47),clear()]);

// Match specific identifiers before the broader words in their titles.
const featured=new Map([
 [28255647,'gate'],[31280642,'pad'],[30468868,'dash'],[30229126,'cube'],
 [11940,'cube'],[215705,'rail'],[26949498,'ghost'],[1389451,'pixel'],[18533341,'flame'],
 [1244147,'pad'],[1512012,'ufo'],[27319926,'time'],[10992098,'space'],[9063899,'sea'],
 [8320596,'star'],[59767,'beat'],[26248615,'timing'],[9110646,'prism'],[8477262,'key'],
 [4454123,'echo'],[11280109,'shade'],[26618473,'heart'],[11630859,'space'],[2867632,'dream'],
 [21923305,'sea'],[11945914,'dusk'],[23356701,'sun'],[1729,'void'],[13935609,'bolt'],[110044659,'glitch']
]);
const titles=[
 [/star ?dust/,'star'],[/back on track/,'pad'],[/stereo madness/,'beat'],[/nine circles|jawbreaker|fairydust/,'circle'],
 [/geometry dash/,'cube'],[/electro(?:man|dynamix)/,'bolt'],[/clubstep/,'boss'],[/hexagon force/,'dual'],
 [/blast processing/,'rail'],[/deadlocked/,'key'],[/clutterfunk/,'funk'],[/time machine/,'time'],
 [/theory of everything/,'tech'],[/base after base/,'gear'],[/jumper/,'robot'],[/dry out/,'sand'],
 [/tidal wave/,'sea'],[/nightmare/,'fear'],[/sunset|sunrise to sunset/,'dusk'],[/darkness/,'shade'],
 [/lightning/,'bolt'],[/finger ?dash|dash orb/,'dash'],[/geometrical dominator/,'robot']
];
const pools={
 Auto:'gear time song heart star ufo sun rain echo bloom dream skyline sea',
 Easy:'cube pad robot heart sun star bloom prism wind pixel dash sea ship gold',
 Normal:'pad bolt ufo ball gear time ice ship echo beat sand tower funk dusk moon',
 Hard:'spike vine tower boss mirror bolt forge gear timing rain ice rail blade glitch cave',
 Harder:'saw blade wave dash ship mirror rail neon dual ball wind gate time swing comet',
 Insane:'shade ghost bolt swing spider tower moon fear bone void key space beat tech gem',
 'Easy Demon':'boss echo ghost wave prism gear ufo swing time funk blade pad tech ship',
 'Medium Demon':'circle flame key ball spike wind tech dual mirror vine gate timing dash glitch',
 'Hard Demon':'blade dual void sand wave toxin boss lava timing spider rail bone comet robot',
 'Insane Demon':'saw mirror space moon forge gate rain beat wave key vine shade blood ash',
 'Extreme Demon':'fear blood lava void blade dusk toxin bolt star flame gear ice time gem comet space',
 Impossible:'void glitch spike saw wave boss timing bolt key mirror',
 Platformer:'cube robot pad spider tower key gold gear spike saw cave skyline boss'
};
for(const [key,pool] of Object.entries(pools))pools[key]=pool.split(' ');
const all=[...routines.values()];
const cache=new Map();
export function pickRoutine(kit,level,unit){
 const {card:id,seed}=kit;
 const d=unit.difficulty??unit[6],platform=unit.platformer??(unit[8]==='Platformer');
 const saved=cache.get(id);
 if(saved&&saved.level===level&&saved.difficulty===d&&saved.platform===platform)return saved.routine;
 const title=String(level).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const direct=featured.get(id)??titles.find(([pattern])=>pattern.test(title))?.[1];
 const theme=direct??all.find(m=>m.test.test(title))?.key;
 const type=levelMode.get(id);
 // Type selects the airborne or ground track for untitled levels. The remaining
 // open slot is spread over the full roster to avoid a single tier playing alike.
 const pool=pools[platform?'Platformer':d];
 const selected=theme??type??(pool&&(platform||seed%4!==0)?pool[(seed>>>8)%pool.length]:undefined);
 const routine=routines.get(selected)??all[(seed>>>17)%all.length];
 if(cache.size>20000)cache.clear();
 cache.set(id,{level,difficulty:d,platform,routine});
 return routine;
}
