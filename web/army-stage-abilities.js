import {lateArmyStageAbilities} from './army-stage-abilities-late.js';

// Motifs are drawn from the game’s level catalogue and covers, Geometry Dash Wiki
// gameplay notes, Demonlist verification pages, and creator/showcase footage.
// The named Army effects are adaptations for squad combat.
export const armyStageAbilities={
 ...lateArmyStageAbilities,

 // Apocalyptic Trilogy
 3979721:['Cataclysm Wave','volley','Red-and-black mini-wave passages.', 'wave'],
 10565740:['Bloodbath Strait','surge','Bloodbath’s narrow straight-fly corridors.', 'blood'],
 25610878:['Ashen Aftershock','fracture','The Apocalyptic finale returns to its predecessors’ hellfire palette.', 'magma'],

 // Technology Trilogy
 27122654:['Ascent Circuit','sprint','Artificial Ascent’s shifting sections and technological styling.', 'gear'],
 37456092:['Descent Override','disrupt','The pace drops and restarts amid Digital Descent’s scattered orbs.', 'orb'],
 66291197:['Crescent Reversal','vortex','Tight ship flight that changes gravity and speed.', 'portal'],

 // RGB and XYZ
 28220417:['Three-Legged Crow','volley','Yatagarasu’s crow motif and rapid flips in its tight wave section.', 'wave'],
 31462941:['Erebus Corridor','surge','The green gauntlet’s tiny gaps, including its late slope corridor.', 'thorns'],
 26681070:['Cobalt Wave','fracture','Sonic Wave’s blue Nine Circles wave passages.', 'wave'],
 17235008:['Crossed Axes','vortex','The crossed trajectories suggested by TriAxis’s X.', 'portal'],
 18269713:['Forked Line','volley','Geomania’s take on the shared XYZ visual style.', 'prism'],
 18397804:['Zigzag Screen','ward','The teal palette that sets Zyzyx’s Z apart in the XYZ trio.', 'shield'],

 // Serponge’s early AlterGame levels
 13455501:['Arcade Reset','mend','The first AlterGame’s playable mini-game format.', 'portal'],
 16152789:['Second Chance','ward','A guard inspired by restarting a mini-game in AlterGame II.', 'shield'],
 16917195:['Score Screen','mark','An arcade scoring motif for AlterGame III.', 'eye'],

 // Early Dorabae designs
 545500:['Basic Step','sprint','Simple early-era blocks from the first dorabaebasic.', 'pulse'],
 651936:['Stacked Blocks','ward','A block-built guard inspired by Dorabae’s early basic layouts.', 'shield'],
 1116046:['Third Beat','volley','A rhythmic three-beat adaptation of Dorabae’s third basic level.', 'orb'],

 // Slaughterhouse, Sakupen Circles, Abyss of Darkness
 27690100:['House of Knives','surge','Slaughterhouse’s razor-thin red wave passages.', 'blood'],
 76962930:['Sakupen Miniwave','sprint','The notorious rapid mini-wave taps of Sakupen Circles.', 'wave'],
 49896559:['Abyss Lock','disrupt','Abyss of Darkness’s punishing timing windows.', 'abyss'],

 // Acid Rush
 39359328:['Caustic Factory','fracture','Acid-factory effects set against an accelerating rhythm.', 'gear'],
 42629936:['Vial Burst','volley','The chemical imagery and early pressure of the second Acid Rush.', 'orb'],
 57700790:['Catalyst Dash','sprint','Acid Rush III’s visual effects and fast factory pacing.', 'portal'],

 // AlterGame finale
 32590109:['Sixteenth Sequence','disrupt','A rules-changing turn inspired by Serponge’s mini-game series.', 'gear'],
 39732335:['Arcade Counter','fracture','A breakthrough attack for the Hard Demon entry in AlterGame’s late run.', 'saw'],
 39873650:['Rush II','sprint','Serponge’s own Rush II title for AlterGame XVIII.', 'portal'],

 // Anya
 70153212:['Anya Prelude','ward','A steady defensive opening inspired by Anya’s gentler series debut.', 'shield'],
 73670615:['Euphoria Burst','volley','A burst timed to the mood of Anya II’s Euphoria II soundtrack.', 'pulse'],
 81257586:['Fourfold Rush','sprint','Anya III’s sustained quadruple-speed play.', 'portal'],

 // ATOMIC CANNON
 77681476:['Atomic Chamber','surge','A concentrated cannon shot inspired by LIEB’s opening ATOMIC CANNON.', 'bullet'],
 91180835:['Second Reactor','fracture','A shield-piercing follow-up to ATOMIC CANNON’s original charge.', 'gear'],
 104672501:['Third Salvo','volley','A multi-shot finish for Mk III, the third ATOMIC CANNON.', 'meteor'],

 // BuTiTi
 21614835:['BuTiTi Bounce','sprint','The playful introduction to JonathanGD’s three-part series.', 'orb'],
 37259527:['Longform Relay','mend','A recovery beat for the much longer second BuTiTi.', 'echo'],
 57433866:['BuTiTi Crescendo','surge','The Extreme Demon capstone’s long-form finale.', 'comet'],

 // CHROMA
 68372319:['Chroma Split','volley','A color-splitting attack inspired by Renn241’s CHROMA.', 'prism'],
 70187443:['Second Spectrum','disrupt','A color-shift interruption for the second CHROMA.', 'prism'],
 72570152:['Final Refraction','fracture','An intensified spectrum attack for CHROMA FINALE.', 'prism'],

 // Clubstep lineage
 450920:['Clubstep Feint','mark','Neptune’s harder take on the original Clubstep traps.', 'eye'],
 96314787:['Deadlier Jaw','fracture','A heavier bite styled after the Deadlier Clubstep remake.', 'scythe'],
 4125776:['Silent Lockout','disrupt','Tight spaces and precise jumps in Sailent’s silent remake.', 'abyss'],

 // CraZy circus
 40945673:['Mechanical Skull','surge','The first CraZy’s mechanical skull boss.', 'gear'],
 47620786:['Ringmaster’s Trick','vortex','CraZy II’s chaotic circus setting and boss play.', 'portal'],
 73725400:['Big Top Barrage','volley','CraZy III’s hectic finale under the circus lights.', 'prism'],

 // Death Moon lineage
 8660411:['Crimson Moon','vortex','Death Moon’s crimson hellscape and striking light effects.', 'lunar'],
 14975695:['Reanimation Pulse','mend','The resurrection motif of Terron’s Reanimation.', 'pulse'],
 72082021:['Metal Moon','surge','Pandemonium’s melodic-metal take on the Death Moon track.', 'lunar'],

 // Dedication and its Demon arc
 18255762:['Dedicated Guard','ward','A disciplined first line for the original Dedication.', 'shield'],
 20761188:['Allegiant Flight','surge','Allegiance’s straight flying, narrow waves and fast transitions.', 'wave'],
 58161496:['Obscured Wing','mark','Renevant’s lower visibility and confined timing sections.', 'abyss'],
 112313819:['Anathema Rift','fracture','A heavy finale inspired by the intensity of the fourth Dedication entry.', 'abyss'],

 // Choose Way
 135418:['Two Roads','vortex','The route-choice motif of Dorabae’s Choose Way series.', 'portal'],
 139661:['Branch Feint','mark','A split-route feint for the second Choose Way.', 'eye'],
 150486:['Converging Paths','volley','An Army attack that brings together the route choices of Dorabae’s series.', 'pulse'],

 // Dorabae’s difficult series
 584615:['Precision Jump','surge','A precision hit adapted from Dorabae’s early difficult layouts.', 'comet'],
 1567615:['Difficult Crossing','disrupt','The second Dorabaedifficult raises the timing pressure to Demon.', 'gear'],
 1998603:['Triple Switchback','sprint','A three-step attack rhythm for the third Dorabaedifficult.', 'portal'],

 // Small Nine Circles descendants
 7116121:['Problematic Flip','vortex','Frequent size, speed and gravity changes in Problematic.', 'wave'],
 11588490:['Paracosm Pulse','surge','Ultra Paracosm’s violet Nine Circles treatment.', 'wave'],
 14000484:['Scanline Interference','disrupt','The scanlines and glitches in Retro Circles.', 'wave'],

 // Forest Gauntlet finale
 92149907:['Forest Canopy','ward','A canopy guard for ZeroSR’s Forest Gauntlet entry.', 'thorns'],
 95484955:['Petal Renewal','mend','Ghotstav’s floral Petal Patch motif.', 'halo'],
 106517747:['Astral Bloom','volley','The forest chapter ends in Astralith’s bright celestial imagery.', 'comet'],

 // Frostbite Trilogy
 68908396:['Cave Rime','ward','A frost cover inspired by the Frozen Cave caverns.', 'crystal'],
 63996127:['Whiteout','disrupt','Cold Sweat’s disorienting visual effects and fake blocks.', 'crystal'],
 52919433:['Aurora Slice','fracture','Arctic Lights’ icy Nine Circles wave.', 'wave'],

 // Fury Series
 5097836:['Fury Cadence','surge','A hard opening hit inspired by ZenthicAlpha’s FuryStep.', 'pulse'],
 5841411:['Fury Syncopation','volley','A syncopated burst themed to ZenthicAlpha’s FuryFunk.', 'saw'],
 7564845:['Dynamix Overrun','sprint','A pace-setting finale named for FuryDynamix.', 'gear'],

 // Gear Trilogy
 32338202:['Gear Teeth','mark','A single gear catches and exposes a target.', 'gear'],
 33568628:['Counter-rotation','ward','Meshing gears form a guard for the second Gear level.', 'gear'],
 36346514:['Geartrain Shear','fracture','A heavy geartrain for GD Jose’s third Gear.', 'gear'],

 // Geometrical Bros
 11707005:['Geometric Pair','volley','A paired geometric rhythm inspired by Camacho7’s opener.', 'prism'],
 12289259:['Twin Angles','vortex','Angular movement inspired by the second Geometrical Bros.', 'prism'],
 12544480:['Final Polygon','ward','A closed geometry defense for the third Geometrical Bros.', 'shield'],

 // GMDMann’s Rainbow Trilogy
 64417712:['Two-Tone Flash','mark','The two-color idea behind Bichromatic.', 'prism'],
 73120109:['Chromatic Cascade','volley','A multicolor burst for MultiChromatic.', 'prism'],
 78602801:['Spectrum Break','fracture','The saturated finale of gmdmann’s Rainbow Trilogy.', 'prism'],

 // Greek Letter Trilogy
 39832454:['Gamma Ray','surge','A direct strike themed around the opening Greek letter.', 'comet'],
 51657783:['Sigma Array','volley','A many-part pattern inspired by MindCap’s megacollaboration.', 'prism'],
 59706883:['Omega Seal','disrupt','A finishing lock for the Greek Letter trilogy’s finale.', 'eye'],

 // HazardSector Series
 358049:['Sector Warning','mark','A danger-zone warning inspired by the early HazardSector maps.', 'eye'],
 487908:['Sector Crossfire','volley','A trap-filled sector inspired by ZenthicAlpha’s fifth entry.', 'gear'],
 533426:['Emergency Cutoff','disrupt','A final shutdown inspired by HazardSector Finale.', 'pulse'],

 // Hexagon HyperDrive
 1629780:['Hexagonal Drive','vortex','A geometric drive inspired by Mitchell’s HyperDrive.', 'portal'],
 2128086:['Hex Lattice','ward','Interlocking hexagons guard the second HyperDrive.', 'shield'],
 2406624:['HyperDrive Three','sprint','A quick three-beat burst for Mitchell’s series finale.', 'pulse'],

 // ICE Carbon
 151941:['Zust Trap','mark','ICE Carbon Zust’s difficult timings and trick jumps.', 'eye'],
 814678:['Diablo Flyby','fracture','The unforgiving ship corridors of ICE Carbon Diablo X.', 'crystal'],
 71378080:['Titan Freeze','disrupt','An icy shutdown themed to the unrated finale of Roadbose’s ICE Carbon series.', 'crystal'],

 // LightWave Spectrum
 8237474:['Infrared Heat','surge','A close, warm spectrum attack for Giron’s Infrared.', 'wave'],
 10288836:['Ultraviolet Glare','disrupt','A harsh light interruption for ViPriN’s Ultraviolet.', 'prism'],
 26512451:['Gammaray Scatter','volley','The highest-energy ray of the LightWave trio.', 'comet'],

 // Neptune’s remixes
 341613:['False Step','mark','The misleading blocks of Neptune’s xStep remake.', 'eye'],
 358750:['Clutter Blade','fracture','Sawblades, size changes and tight corridors in Clutterfunk v2.', 'saw'],
 369294:['Theory Rewrite','disrupt','A rule-bending attack inspired by Neptune’s Theory of Everything remix.', 'orb'],

 // Original Nine Circles and descendants
 4284013:['Ninefold Wave','volley','The original red strobing Nine Circles wave section.', 'wave'],
 6939821:['Jawbreaker Crunch','fracture','The early blue Nine Circles remake.', 'wave'],
 5310094:['Violet Dust','vortex','Fairydust’s purple wave passages and pulsing lights.', 'wave'],

 // Ocular Miracle, split into three encounters
 62419638:['Reverie Focus','mark','A visual focus motif inspired by the opening part of Ocular Miracle.', 'eye'],
 62419475:['Faith Guard','ward','A composed guard for the middle part of the Ocular Miracle split.', 'halo'],
 62419473:['Diligent Shift','disrupt','An interruption inspired by the final section’s demanding transitions.', 'eye']
};
