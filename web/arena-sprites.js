// Cropped from the supplied GD game, UI and glow sheets. The first three rows are move icons.
export const arenaAtlas='/interface-art/arena/gd-combat.webp';
export const spriteCell=128;
export const spriteColumns=8;
export const signatureAtlas='/interface-art/arena/gd-signatures.webp';
export const signatureCell=96;
export const ultimateAtlas='/interface-art/arena/gd-ultimates.webp';
export const motifAtlas='/interface-art/arena/gd-move-motifs.webp';
export const propAtlas='/interface-art/arena/gd-arena-props.webp';
export const propCell=160;
const rows=[
 'wave bullet scythe crystal saw eye shield pulse',
 'portal storm magma lunar thorns gear comet abyss',
 'echo halo prism meteor orb blood chalk disrupt',
 'speed zap ring chip plus key skull shimmer',
 'burst1 burst2 burst3 burst4 burst5 burst6 burst7 burst8',
 'burst9 arrow violetWard goldChip pixel warmStreak tide redOrb'
];
const tiles=new Map(rows.flatMap((row,y)=>row.split(' ').map((name,x)=>[name,[x,y]])));
const signatureNames=[
 'cube dart robot swing ship ufo retry teeth',
 'block door star purpleShard iceShard fire rail switchOff',
 'switchOn spike book pinkOrb yellowOrb greenOrb blueOrb greyOrb',
 'planet miniGate redGate circleSeal note lock chain corner',
 'heart gem'
];
const signatureTiles=new Map(signatureNames.flatMap((row,y)=>row.split(' ').map((name,x)=>[name,[x,y]])));
const ultimateNames=[
 'gearFrame cross redRing monoGate crimsonGlow whiteCrack fog mirrorShine',
 'tower elevator arch arrowPink - violetRing haloStar spaceStreak',
 'geode gemShard crystalBloom volcano ember1 ember2 ember3 cinder',
 'waveCrest splash1 splash2 splash3 splash4 splash5 splash6 waterRibbon',
 'reticle greenGate limeRail greenChip orbRing planetoid starlight bluePhase',
 'iceSpire auroraBand iceFlare iceFlake whiteBeam whiteOrb spikeRail jawBlock'
];
const ultimateTiles=new Map(ultimateNames.flatMap((row,y)=>row.split(' ').map((name,x)=>[name,[x,y]])));
const motifNames=[
 'foamArrow shoreCrest pinkComet pinkDust redDart frostArrow pinkSpiral waveFoam',
 'violetArrow emberComet frostDust limeArrow violetDust deepFoam emberDust magicSpiral'
];
const motifTiles=new Map(motifNames.flatMap((row,y)=>row.split(' ').map((name,x)=>[name,[x,y]])));
// Props isolate game objects from the Tidal Wave clip, ILL showcase art, and the GD sheets.
const propNames=[
 'tdDart tdSaw tdGate tdBoost tdFoam1 tdFoam2 tdFoam3 tdFoam4',
 'windowGhost cortexGate crushCrystal ironJaw schafEye - oxygenWall carmineGate',
 'birthdayCake taxSpike ghostShip plungeCurrent solarDisk flowerOrb jetNozzle nodeChip',
 'lightShip rainbowShard',
 'key-blue key-violet key-lime key-pink key-amber key-red key-teal key-gold'
];
const propTiles=new Map(propNames.flatMap((row,y)=>row.split(' ').map((name,x)=>[name,[x,y]])));

// Two scenery cells are unused. Keep their offsets reserved in the packed sheets.
propTiles.delete('-');ultimateTiles.delete('-');

export function arenaSprite(name){return tiles.get(name)||tiles.get('prism')}
export function signatureSprite(name){return signatureTiles.get(name)}
export function ultimateSprite(name){return ultimateTiles.get(name)}
export function motifSprite(name){return motifTiles.get(name)}
export function propSprite(name){return propTiles.get(name)}

export function combatSpriteStyle(name){
 const sheets=[
  [propAtlas,propTiles,propNames.length],[motifAtlas,motifTiles,motifNames.length],[ultimateAtlas,ultimateTiles,ultimateNames.length],
  [signatureAtlas,signatureTiles,signatureNames.length],[arenaAtlas,tiles,rows.length]
 ];
 const [path,cells,rowsCount]=sheets.find(([,map])=>map.has(name))||sheets.at(-1);
 const [x,y]=cells.get(name)||arenaSprite('prism');
 return `--sprite-image:url(${path});--sprite-x:${x*100/7}%;--sprite-y:${y*100/(rowsCount-1)}%;--sprite-size:800% ${rowsCount*100}%`;
}

export function moveSpriteStyle(name){
 const [x,y]=arenaSprite(name);
 return '--art-x:'+x*100/(spriteColumns-1)+'%;--art-y:'+y*100/(rows.length-1)+'%';
}
