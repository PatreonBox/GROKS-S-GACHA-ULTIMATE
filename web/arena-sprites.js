// Cropped from the supplied GD game, UI and glow sheets. The first three rows are move icons.
export const arenaAtlas='/interface-art/arena/gd-combat.webp';
export const spriteCell=128;
export const spriteColumns=8;
export const signatureAtlas='/interface-art/arena/gd-signatures.webp';
export const signatureCell=96;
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

export function arenaSprite(name){return tiles.get(name)||tiles.get('prism')}
export function signatureSprite(name){return signatureTiles.get(name)}

export function moveSpriteStyle(name){
 const [x,y]=arenaSprite(name);
 return '--art-x:'+x*100/(spriteColumns-1)+'%;--art-y:'+y*100/(rows.length-1)+'%';
}
