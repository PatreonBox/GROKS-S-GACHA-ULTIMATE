// The bundled solo Main List, #1–75. Keep the identity tied to the level ID if rankings move.
// Basic and signature names, cast caption, palette, and three GD sprite sequences.
const attacks=[
 [149992717,'Practice Retry','922-Hour Mirror','Stream 396. One more attempt.','#ff9084','wave',
  ['frame','cube',4],['mirror','dart',6],['reset','retry',5]], // GRIEF
 [148598469,'Nineteen Percent','The 13th Chomp','Straight fly? The monster says no.','#dee6ff','lunar',
  ['aim','eye',3],['pin','ship',5],['trap','teeth',6]], // Artemis 13
 [127323087,'Out of Service','Escalator to Nowhere','This floor does not exist.','#fbd49e','portal',
  ['row','block',5],['stairs','cube',7],['fold','door',5]], // Society
 [119544028,'Brain Fog','End-Carried Galaxy','The last click is the whole level.','#b698ff','abyss',
  ['gather','star',5],['pin','dart',4],['well','violetWard',9]], // Thinking Space II
 [119550490,'Frame-One Geode','Amethyst Cave-In','First click. Last paycheck.','#e7a4ff','crystal',
  ['gather','purpleShard',5],['stairs','crystal',6],['shatter','purpleShard',8]], // Amethyst
 [126242564,'Ninety-Nine Again','The 99% Firewall','Seven minutes later. Again.','#ff9f54','magma',
  ['row','fire',5],['rush','fire',7],['walls','magma',8]], // Flamewall
 [86407629,'Foam Cutter','Beach Day Cancellation','What a beautiful day to get swept.','#63ddff','wave',
  ['row','pinkOrb',5],['wave','tide',6],['wash','blueOrb',7]], // Tidal Wave
 [142896409,'Green Tracer','Zero-Gap Railshot','No room for a hitbox.','#a4ff73','bullet',
  ['aim','greenOrb',4],['pin','rail',7],['pierce','speed',5]], // Green Bullet
 [133175713,'Do Not Tap','Ball Pit Eviction','Every orb is mandatory.','#c3a7ff','orb',
  ['orbit','yellowOrb',6],['orbit','planet',7],['well','blueOrb',8]], // ORBIT
 [144988390,'Frozen Wave','Arctic Lights Out','Thawing the wave takes three years.','#a1faff','prism',
  ['twins','iceShard',4],['wave','blueOrb',6],['rings','iceShard',8]], // Antarctic Lights
 [109780665,'Robot Hop','Click Between Nulls','The robot checks your settings.','#eadfff','abyss',
  ['row','robot',3],['stairs','robot',5],['reset','switchOff',6]], // Nullscapes
 [117692518,'Press the Thing','Blast Processing.exe','It came pre-buffed. Sorry.','#ffbd74','gear',
  ['frame','block',4],['wave','dart',5],['box','pixel',6]], // Quanteuse processing
 [110816181,'Factory Reset','Five Toggles or Bust','You remembered the fifth, right?','#e5a7ff','echo',
  ['row','switchOn',5],['blink','switchOff',5],['seal','lock',5]], // BOOBAWAMBA
 [135661111,'Sonar Ping','The Bloop Breach','The ocean just pinged back.','#4daeff','wave',
  ['aim','blueOrb',3],['rise','tide',6],['wash','ring',8]], // The Bloop
 [116174063,'One More Cube Jump','Seven-Minute Last Jump','Who put another spike there?','#ffe8b0','thorns',
  ['row','spike',5],['stairs','cube',8],['trap','spike',7]], // Every End
 [62912799,'Trial Click','Pink Wave Exam','No partial credit for 99%.','#ff85c4','wave',
  ['twins','pinkOrb',4],['wave','dart',7],['pierce','pinkOrb',6]], // Ashley Wave Trials
 [138781722,'Nerve Check','That Was My Kill','Nice combo. I will take it from here.','#ff8281','scythe',
  ['aim','skull',3],['pin','scythe',5],['shatter','blood',7]], // KILLSTEALER
 [127997391,'Open Spell Tome','Calamity Book Club','The overdue fee is a black hole.','#c2a0ff','abyss',
  ['frame','book',4],['orbit','abyss',5],['well','purpleShard',7]], // Subsuming Vortex
 [4125776,'Six Percent Ship','Eight Jumps of Hell','The other seven were warnings.','#f5bf9f','thorns',
  ['row','spike',4],['stairs','cube',8],['trap','teeth',8]], // Silent clubstep
 [134942736,'No-Color xStep','Penumbral Eclipse','The color slider has been confiscated.','#f4f1ff','lunar',
  ['twins','greyOrb',4],['pin','ship',4],['fold','lunar',6]], // Penumbral
 [138704906,'Definitely Easy','Paracosm Catfish','The easy demon was a different file.','#9ed6ff','portal',
  ['aim','miniGate',4],['split','dart',5],['rings','miniGate',7]], // Ultra Paracosm
 [114283297,'Pink Comet','Galaxy CPS Tax','Space cannot hear your mouse.','#f7a3f8','comet',
  ['orbit','pinkOrb',6],['orbit','pinkComet',6],['shatter','pinkSpiral',8]], // andromeda
 [112313819,'Dedication Stamp','Six-Year Seal','It only took six years to send.','#ffc68f','eye',
  ['frame','book',4],['split','swing',5],['seal','circleSeal',6]], // Anathema
 [120012581,'Hold the Circle','You So Defeated','The dual wave takes it personally.','#ff9eae','saw',
  ['twins','redOrb',4],['split','dart',7],['rings','saw',7]], // Defeated Circles
 [89496627,'Hitbox Check','Fixed Hitbox Tax','Yes, that corner counts.','#ff9d69','magma',
  ['frame','block',4],['rush','fire',6],['box','corner',8]], // Avernus
 [145709435,'Eye Count','Command Prompt Crash','Count the eyes. Ignore the spikes.','#d4ff83','thorns',
  ['row','eye',5],['blink','spike',5],['trap','spike',9]], // FOREST OF SPIKES
 [73667628,'Tartarus Repeat','Obsidian Gate Bite','Somehow that gap got smaller.','#ff777d','abyss',
  ['twins','redOrb',4],['pin','ship',6],['trap','teeth',7]], // Acheron
 [144560194,'Blue Orb Bounce','One-Orb Commute','It is the same orb. That is the problem.','#7ccaff','pulse',
  ['aim','blueOrb',1],['bounce','cube',6],['box','block',8]], // METROPOLIS
 [110815379,'Zodiac Residue','Afterimage Alibi','Zodiac sends its regards.','#9bddff','echo',
  ['orbit','star',4],['mirror','shimmer',6],['fold','star',6]], // Spectre
 [107805281,'Opening Stanza','Swing of the Menace','And now for the rude verse.','#ffab69','thorns',
  ['row','note',3],['split','swing',5],['seal','redOrb',6]], // Menace
 [49896559,'Slow Sink','Abyss Takes Its Time','Please wait while the darkness loads.','#b7a0ef','abyss',
  ['aim','abyss',3],['rise','greyOrb',6],['well','chain',7]], // Abyss of Darkness
 [91351939,'Another Hallway','Looping Exit Tunnel','Please enjoy the same hallway again.','#ffa39a','portal',
  ['frame','redGate',4],['pin','redGate',6],['fold','door',7]], // Tunnel of Despair
 [86018142,'Purple Beat Cut','Creo Critical Sync','Miss the beat. Meet the saw.','#9db6ff','scythe',
  ['row','note',4],['bounce','scythe',5],['shatter','purpleShard',7]], // Kyouki
 [141052363,'Charm Shot','Last Light Offering','For the team. Send my coins.','#ffa4e2','halo',
  ['orbit','heart',4],['split','pinkOrb',6],['bless','heart',7]], // Sacrifice
 [110534288,'Dual Foundation','No-Spike Insurance','A 78% fluke is a business plan.','#7edfff','gear',
  ['twins','cube',4],['split','block',6],['box','corner',6]], // Based After Based
 [130891319,'Fake Safe Tile','Two-Player Brain Lag','Player two is in your walls.','#d4b8ff','eye',
  ['frame','eye',4],['mirror','ship',6],['reset','pixel',7]], // cognitohazard
 [93917076,'Ground Wire','Tower Short Circuit','Have you tried grounding it?','#ffe584','storm',
  ['aim','yellowOrb',4],['pin','zap',6],['pierce','yellowOrb',7]], // The Lightning Rod
 [48991380,'Chain Clack','Second Drop Lockdown','Killbot called. Return the aux.','#ff8ab1','scythe',
  ['row','chain',4],['rush','chain',6],['seal','chain',8]], // Maniacal Chains
 [27690100,'Red Wave','Crimson Corridor','Personal space has been patched out.','#ff7b78','blood',
  ['twins','redGate',4],['wave','dart',5],['walls','blood',7]], // Slaughterhouse
 [113599729,'Bubble Feint','Terminal Hitbox Audit','Bubbly music. Very unbubbly hitboxes.','#afd9ff','prism',
  ['frame','blueOrb',4],['blink','ship',5],['box','blueOrb',7]], // Subterminal Point
 [87665224,'Cosmic Straight Fly','KOCMOC Slingshot','It is pronounced cosmos. Now dodge.','#df93ff','comet',
  ['orbit','purpleShard',5],['orbit','comet',6],['rings','star',8]], // KOCMOC
 [130327668,'Cozy Dual','Everyone Back Inside','Take your shoes off before the heal.','#ffd79c','halo',
  ['twins','door',4],['bounce','cube',5],['bless','block',6]], // BEING HOME
 [93091893,'Phobos Echo','Deimos Double Orbit','The final dual had to come back.','#f8a585','lunar',
  ['orbit','planet',4],['split','planet',6],['rings','redOrb',7]], // Deimos (ItsHybrid)
 [134541844,'Soft Landing','Zero-Spike Sunbeam','We ran out of spikes. Here is the sun.','#fff184','prism',
  ['gather','yellowOrb',4],['bounce','cube',6],['bless','star',8]], // zorin
 [135148907,'Dance Step','Prismline Straight Fly','Keep the beat. Keep it straight.','#a7f3ff','prism',
  ['row','note',5],['pin','prism',6],['shatter','gem',9]], // Prismline
 [114281093,'Microbeat','CHIL Out Breakdown','The chill part is still loading.','#de9cff','pulse',
  ['row','note',5],['blink','speed',7],['rings','purpleShard',8]], // CHIL
 [76962930,'Mini Wave Grind','Sakupen Feedback Loop','No refunds for wave spam.','#ffc078','saw',
  ['twins','saw',4],['wave','miniGate',6],['rings','saw',8]], // Sakupen Circles
 [113045735,'Pinch of Salt','Industrial Seasoning','You brought a shield to a salt fight.','#edf5fd','gear',
  ['row','gear',4],['stairs','robot',6],['shatter','iceShard',6]], // The Salt Factory
 [136396693,'String Pull','Master of Dodge Inputs','The puppet has its own health bar.','#ff8976','eye',
  ['row','chain',5],['split','cube',6],['seal','note',7]], // Master of Puppets
 [113959291,'Orb Spam','Deadlocked Deadbolt','This door needs seventeen clicks.','#91f5c2','portal',
  ['row','greenOrb',5],['blink','key',6],['seal','lock',8]], // Silentlocked
 [95851008,'Waterline Glare','The Water Blinked','It blinked second. Still unfair.','#78e7ea','eye',
  ['aim','eye',4],['rise','blueOrb',5],['wash','eye',7]], // Eyes in the Water
 [113322063,'Fake Block','Blue-Screen Convulsion','That decoration had a hitbox.','#a9afff','storm',
  ['frame','blueOrb',4],['blink','ufo',6],['reset','redOrb',8]], // CONVULSION
 [120289520,'Snow Tempo','Whiteout Drop','Snow day denied by the drop.','#bdedff','prism',
  ['gather','iceShard',5],['rush','iceShard',6],['wash','iceShard',8]], // Snowbound
 [75206202,'Red Orb Fuse','Forty-Nine Percent Finale','The fireworks budget went to 49%.','#ffacaa','meteor',
  ['orbit','greyOrb',4],['wave','redOrb',5],['shatter','star',9]], // Firework
 [49072489,'Gate Ticket','Rated Eventually','The exit was approved three years later.','#ffd293','portal',
  ['row','door',4],['rush','miniGate',6],['fold','door',6]], // Through The Gates
 [113443235,'First Cataclysm','Three Bosses in a Trench Coat','Cataclysm. Bloodbath. Aftermath. Obviously.','#ff966f','magma',
  ['row','door',3],['rush','magma',6],['walls','blood',9]], // Apocalyptic Trilogy
 [144012996,'Mirror Sprout','Life Finds a Dual','One life each. Split the bill.','#baff8a','halo',
  ['twins','greenOrb',4],['mirror','swing',5],['bless','greenOrb',7]], // Pinnacle of Life
 [143718114,'Forgot the Path','Nerves.exe Stopped','I knew that route ten seconds ago.','#e4d7ff','eye',
  ['frame','greyOrb',4],['blink','cube',5],['reset','eye',7]], // NervHell
 [109439644,'Snow Shader','Frostbite Reversal','Winter. With extra shader.','#a2efff','crystal',
  ['orbit','iceShard',4],['mirror','iceShard',6],['wash','greyOrb',6]], // KOSETSU
 [143757358,'Ember Tap','Blaze the Beat Grid','The cube is on fire and on beat.','#ffc975','magma',
  ['row','fire',4],['bounce','fire',6],['walls','goldChip',7]], // BLAZEIT
 [131599104,'Static Tap','Purgatory Power Surge','Four years for one electrical bill.','#ffdf80','storm',
  ['gather','yellowOrb',5],['pin','warmStreak',6],['rings','zap',7]], // Voltage (ThePurgatory)
 [115077305,'Desert Lift','Blizzard Exit Music','Dress for all seasons in 57 seconds.','#d5e6ff','comet',
  ['row','ufo',3],['split','ship',5],['wash','iceShard',6]], // NOMAD
 [126571887,'Here Again','Loop Through Rage','Wait. We were just here.','#ebeeff','saw',
  ['orbit','greyOrb',5],['orbit','saw',5],['reset','retry',7]], // Loops of Fury
 [99703915,'Indigo Fault','Fractured Circles','Your shield is in several pieces.','#a9afff','crystal',
  ['twins','purpleShard',4],['wave','prism',6],['shatter','purpleShard',7]], // Fracture
 [85133223,'Bubble Cube','Off-Grid Bubble Bath','The third cube brought bubbles.','#c7ffb8','pulse',
  ['gather','pinkOrb',5],['bounce','cube',7],['box','pinkOrb',7]], // poocubed
 [136981369,'Zero the Meter','Calibration Required','Have you tried moving one pixel?','#a8eafa','prism',
  ['frame','corner',4],['pin','dart',6],['reset','corner',8]], // Calibrate
 [89414220,'Dry Run','Do Not Get Wet','Water damage voids the warranty.','#a6cffe','abyss',
  ['twins','greyOrb',4],['mirror','blueOrb',6],['wash','greyOrb',7]], // MINUSdry
 [96314787,'Clubstep Plus Tax','Deadlier Dual Bite','Now with twice the decoration.','#c4ff89','scythe',
  ['twins','teeth',4],['split','cube',7],['trap','teeth',6]], // Deadlier Clubstep
 [81139702,'False Beat','It Was Never There','Did that blue saw just move?','#88b9ff','echo',
  ['aim','eye',3],['mirror','saw',6],['rings','blueOrb',7]], // The Hallucination
 [94359172,'Pilot Light','Fifty-Second Pressure Cooker','Preheat before entering the corridor.','#ffab71','meteor',
  ['frame','fire',4],['rush','meteor',6],['box','fire',7]], // COMBUSTION
 [90477539,'Moving Evidence','Objection Overruled','Your Honor, the spikes moved first.','#ffe2a1','chalk',
  ['row','book',4],['bounce','block',5],['seal','block',7]], // Saul Goodman
 [125317359,'Pop Timing','No Sclears Encore','The encore still has no sclears.','#fda4ee','pulse',
  ['orbit','note',4],['bounce','pinkOrb',6],['shatter','note',7]], // BRITNEY NO SCLEARS
 [83244159,'Indigo Thorn','Late-Rated Constellation','Four years late. Still on time to hit.','#a3bbff','lunar',
  ['orbit','star',5],['pin','lunar',6],['trap','star',7]], // Stellar Night
 [114990369,'Dual Trouble','Zunty Realm Express','You have two problems now.','#fdabf0','abyss',
  ['twins','pinkOrb',4],['split','swing',7],['well','pinkOrb',7]], // Gaggatrondra
 [120255728,'Factory Step','Seven-Beat Factory Lock','The seventh beat clocks you out.','#ffbd8a','portal',
  ['row','gear',5],['blink','speed',7],['seal','gear',7]], // Sevvend Clubstep
];

export const topDemonAttacks=new Map(attacks.map(([id,basic,signature,quip,color,art,windup,flight,impact],index)=>
 [id,{rank:index+1,basic,signature,quip,color,art,windup,flight,impact}]));

// Arena riders for themes whose old signature used a different idea. Army uses its existing rules.
export const arenaDemonRiders=new Map([
 [148598469,[['hit','target',.32,'shielded'],['mark','target',.24,'full']]],
 [127323087,[['lock','target',2],['weak','next',.30],['shield','sideAllies',.26]]],
 [117692518,[['charge','self',1,'full'],['hit','next',.30],['lock','target',2,'charging']]],
 [110816181,[['lock','target',2,'marked'],['mark','allEnemies',.20],['charge','self',1,'knockout']]],
 [116174063,[['hit','target',.57,'half'],['haste','self',1,'knockout'],['mark','strongestOther',.25,'knockout']]],
 [127997391,[['hit','weakOthers',.35],['hit','markedOthers',.23],['weak','target',.25]]],
 [89496627,[['strip','target',.65],['hit','neighbors',.30],['weak','target',.24,'shielded']]],
 [145709435,[['hit','neighbors',.24],['mark','allEnemies',.18],['lock','target',1,'marked']]],
 [144560194,[['hit','target',.18],['hit','next',.28],['charge','self',1,'charging']]],
 [107805281,[['hit','next',.27],['weak','neighbors',.24],['lock','target',2,'charging']]],
 [110534288,[['shield','self',.34],['shield','otherHurtAlly',.34],['hit','target',.26,'full']]],
 [93917076,[['hit','highestHpOther',.52],['strip','target',.65,'shielded'],['shield','hurtAlly',.24,'charging']]],
 [135148907,[['hit','neighbors',.28],['strip','target',.50,'full'],['fury','self',.22,'knockout']]],
 [114281093,[['hit','target',.16],['hit','target',.16],['weak','allOthers',.20],['charge','self',1,'charging']]],
 [136396693,[['weak','strongestOther',.42],['mark','next',.35],['lock','target',1,'charging']]],
 [144012996,[['heal','allAllies',.22],['purge','hurtAlly',1],['evade','otherHurtAlly',.30,'selfHalf']]],
 [143718114,[['weak','target',.30],['lock','target',2,'marked'],['mark','next',.22]]],
 [85133223,[['hit','lowestOther',.35,'half'],['shield','self',.26],['shield','otherHurtAlly',.20]]],
 [114990369,[['hit','next',.38],['hit','weakOthers',.22],['drain','self',.25,'half']]],
 [120255728,[['hit','target',.24],['hit','neighbors',.17],['lock','target',2,'marked']]],
]);
