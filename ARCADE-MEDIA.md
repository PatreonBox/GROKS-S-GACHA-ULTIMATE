# GD Kingdom arcade media

## Playable level music

| Minigame | Music | In the game |
| --- | --- | --- |
| Tidal Wave Cut Short | Tidal Wave soundtrack excerpt | Recording audio in Normal, audio excerpt in Endless |
| Amethyst Crystal Run | Ricochet Love · Waterflame | First 32 seconds of the supplied recording, with UFO cues on the melody |
| Bloodbath Drain Plug | At the Speed of Light · Dimrain47 | 24-second excerpt starting at 2:11 |
| LIMBO Lost Keys | Isolation · NightHawk22 | Finale excerpt |
| Nine Circles, Count Them | NK – Nine Circles · Rukkus | Bundled excerpt in Normal and Endless |
| Future Funk 99% | What’s a Future Funk? · LemKuuja | 3:57–4:23 of the supplied recording, with the first pink orb at 4:20 |
| According to B | Beep Beep · Schtiffles | Excerpt |
| iSpy a Blink | BIKE · Tanger | Bundled excerpt in Normal and Endless |
| The Snooze Button (The Nightmare) | Polargeist · Step | Excerpt |
| ReTraY in 8 Bits | Golden Haze (Prev) · Detious | Excerpt |
| Cataclysm, Mini Version | At the Speed of Light · Dimrain47 | 36-second excerpt starting at 0:00 |
| Quanteuse Processing | Blast Processing · Waterflame | Excerpt |

Waterflame’s Blast Processing is trimmed to a 46-second excerpt with fades. [Original recording](https://www.newgrounds.com/audio/listen/507560) · [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)

Rukkus’s NK – Nine Circles uses a 16-bar excerpt starting at 0:38.92. The project owner confirmed permission to use the recording. [Original recording](https://www.newgrounds.com/audio/listen/533927)

Step’s Polargeist is trimmed to a 44-second excerpt for The Nightmare. The project owner confirmed permission to use the track. [Original recording](https://www.newgrounds.com/audio/listen/523561)

The project owner confirmed permission for the Future Funk music. GD Kingdom plays 3:57–4:23 of the supplied recording at its original tempo. The three pink orbs begin 23 seconds into the 26-second cube course. Finale practice seeks into the same excerpt. The silent Medal backdrop enters two seconds into the excerpt at its matched position and holds its last gameplay frame through the finish. [What’s a Future Funk?](https://soundcloud.com/lemkuuja/whats-a-future-funk)

iSpy a Blink uses a 31-second excerpt starting at 0:13.2 of BIKE. Its 3× ball route cues ledge transfers, double flips and blue-orb reversals on the excerpt's beats. [BIKE](https://tangermusic.bandcamp.com/track/bike)

The training spikes use Bloxitoo’s [Geometry Dash Spike](https://sketchfab.com/3d-models/geometry-dash-spike-cc3c302fe62248bf9084045f930c4e9e), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). GD Kingdom packs the mesh’s UVs into a texture atlas and renders it in profile for the 2D courses. The training gates use Khalfanel’s [Geometry Dash Blocks](https://sketchfab.com/3d-models/geometry-dash-blocks-0102c61cf0314663a8f3b76cae3eafa0), also under CC BY 4.0. The renderer merges coplanar triangle pairs into quads and shades the inset panels. The drill decks, hammer, and portal frames are procedural game geometry.

Breakwater practice and the three card-training drills have no assigned level song. The retired Acu and poocu courses still map to Epilogue and Reverie, respectively.

## Backgrounds and image provenance

All twelve active minigames use level captures or gameplay recordings for their background. The framing, scrolling, obstacles, and collision paths belong to the GD Kingdom minigames. Nine Circles, Bloodbath, B, and ReTraY use bundled higher-resolution captures. iSpy uses a muted cut of the owner’s Medal recording and a still from the same clip when reduced motion is on. Amethyst uses the owner’s silent Medal clip behind the crystal platforms. Its supplied UFO cutout shows the equipped cube through the tinted canopy. iSpy and Amethyst use the cyan arrow from the owner’s supplied sprite sheet. Quanteuse Processing uses a capture from Renn241’s level 117692518 in its tile, preview and flight. Breakwater’s practice tunnel is drawn in code. [Level capture source](https://levelthumbs.prevter.me/)

The Amethyst, Future Funk, and iSpy backdrops use the native 1,152-pixel width of the supplied Medal recordings at 30 frames per second. The videos play in separate layers under the game canvas with matching stills for reduced motion.

The arcade’s size, gravity, speed, dual and orb portals use crops from the supplied `GJ_GameSheet02-uhd` sheet. The wall textures use the supplied `game_bg_*` art. Nine Circles layers the arcade spike sprite over those textures and changes the tint with the music.

The supplied GD-Decompiled snapshot documents the player's contact fields and bounding boxes. The arcade uses swept contacts to land cubes and balls on overlapping block faces. Ship acceleration and speed caps are based on the 2.2 reference, with faster braking while travelling against the input. UFO blue orbs flip gravity and push toward the new ground, and pink orbs give a softer hop. Current courses step at 240 Hz. Tidal Wave’s recording uses its media clock and runs two cube physics steps per tick. Earlier runs use their original replay settings. [GD orb physics](https://boomlings.dev/reference/player_physics/orbs_and_pads)

| Artwork | What the project records establish |
| --- | --- |
| Snowy castle and turquoise GD Kingdom logo | The project owner supplied the winter artwork used on sign-in, in navigation, and on card backs. Earlier project work identified the original summer castle art as AI artwork. |
| Older pink-purple castle crest | Also identified as AI artwork in earlier project work. I found no current UI reference to the older crest. |
| Army skirmish skies | Eleven illustrated options. Their generation method is undocumented. Army Trilogy stages use the selected level’s picture where available. |
| Arena difficulty illustrations | The five Easy-through-Insane backdrops are illustrations. Their generation method is undocumented. |
| Combat sprites, Demon Banner illustrations, backpack and other supplied UI art | Source files alone do not establish how each was made. The current Special and Standard chest models were supplied through Meshy. |
| Card thumbnails and GD-style symbols | The level thumbnails come from level captures. Card lettering uses the supplied alphabet and the serial badge uses the supplied hash image. The percent sign uses Pusab by Bagel & Co. |

The eleven selectable Army skies are Ultraviolet Shoals, Molten Circuit, Classic Blue, Amethyst Cave, Stormfall, Sunlit Surf, Orbital Void, Golden Temple, Purple Factory, Crystal Skyline and Foundry Skyline.

Card difficulty portraits use the supplied UHD Demons in Between artwork by Krintop, with the tier mapping and frame definitions from [Demons in Between](https://github.com/hiimjasmine00/DemonsInBetween). The portrait and colored GDDL tile use the rounded [GD Demon Ladder](https://gdladder.com/) rating (Diversion and community contributors, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)). Featured, Epic, Legendary and Mythic treatments use GD rating metadata from [GDHistory](https://history.geometrydash.eu/), the ladder and the [rated-level archive](https://huggingface.co/datasets/yusp48/geometry-dash-levels).

## Arcade controls and dictionary

The clock, flag, friends, profile, attempts, large key, star, trophy and crown sprites under `web/arcade-art/room` are frames from the supplied GJ_GameSheet03 and GJ_GameSheet04 UHD atlases. The Word Race example uses GD Kingdom's existing lettering and scored tiles.

The English guess list is a filtered subset of SCOWL via Debian hunspell-en-us. The attribution and license are in `server/english-guesses-LICENSE.txt`. Run `node scripts/english-guesses.mjs /usr/share/hunspell/en_US` to regenerate guesses offline. The separate GD catalogue supplies answers.
