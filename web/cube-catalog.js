import {compactStat} from './display-numbers.js';
import {featureLevel} from './level-access.js';
import {playerProgress} from './player-progression.js';

export const cubeRarities={
 Common:'#b6c9dc',Uncommon:'#6ff4ae',Rare:'#71c2ff',Epic:'#c19aff',Legendary:'#ffcd6a',Mythic:'#ff7bc9'
};

export const neutralCubeColors=Object.freeze({primary:'#ffffff',secondary:'#b0b0b0',glow:'#a88bff',glowEnabled:false});
const cube133Colors=Object.freeze({primary:'#beb5ff',secondary:'#3c3c3c',glow:'#beb5ff',glowEnabled:true});
const cube308Colors=Object.freeze({...neutralCubeColors,secondary:'#e0e0e0'});
export const defaultCubeColors=cube=>cube.kit==='133'?cube133Colors:cube.kit==='308'?cube308Colors:neutralCubeColors;

// The wallet ID stays stable when a shop cube gets a different icon number.
const previousCubes=[
 ['01','1','Common',null,'#65f6e1'],
 ['02','107','Common',100,'#ffe683'],
 ['06','6','Common','card-auto:discovery:1','#b1ff86'],
 ['13','13','Common',160,'#cfebff'],
 ['27','83','Uncommon','card-hard:discovery:1','#64ffc4'],
 ['39','39','Uncommon',240,'#ffbb80'],
 ['beacon-key','89','Uncommon','limbo:1','#8fffc4'],
 ['90','90','Uncommon','holo-binder:1','#f993ef'],
 ['22','25','Rare',400,'#bdb5ff'],
 ['31','31','Rare',600,'#69ddff'],
 ['56','56','Rare','card-harder:discovery:2','#ddff6e'],
 ['riveted-grin','95','Rare','card-insane:discovery:2','#ff9d7c'],
 ['75','49','Rare','mana-collection:2','#ffd397'],
 ['199','199','Epic',1200,'#70b5ff'],
 ['217','151','Epic','antimatter-binder:2','#ff9774'],
 ['prism-switch','132','Epic','foil-fusion:2','#b4a3ff'],
 ['134','109','Epic','spike-focus','#d3a2ff'],
 ['321','159','Epic','endurance-focus','#81ffe3'],
 ['305','289','Legendary','card-demon-hard:discovery:3','#ffde76'],
 ['cinder-lock','467','Legendary','card-demon-insane:discovery:3','#ff8258'],
 ['402','296','Legendary','demon-arena','#ffbc5b'],
 ['170','240','Mythic','extreme-campaign-clear','#ff779c'],
 ['aurora-gate','394','Mythic','extreme-elite-index','#78ffe6'],
 ['462','115','Mythic','extreme-campaign-medals','#b9a3ff'],
 ['classic','268','Mythic','extreme-arcade-tidal','#58edf6']
];
const kitAdditions=[
 ['0','Common','battle-first'],['3','Common','mine-tap-count:1'],['4','Common','card-easy:discovery:1'],
 ['5','Common','card-normal:discovery:1'],['12','Common','house-first'],['11','Common','opened-packs:1'],
 ['16','Uncommon','mine-100'],['30','Uncommon','campaign-clears:2'],['46','Uncommon','training-25:2'],
 ['62','Uncommon','arcade-clears:1'],['84','Uncommon','building-variety:1'],
 ['35','Rare','machine-count:2'],['98','Rare','kingdom-visits:2'],['111','Rare','card-demon-easy:discovery:2'],
 ['121','Rare','land-first:2'],['123','Rare','tree-removal'],['127','Rare','saw-focus:2'],['100','Rare','full-squad-wins:2'],
 ['133','Epic','card-demon-medium:discovery:3'],['139','Epic','tower-3'],['181','Epic','trade-first:2'],
 ['232','Epic','trained-roster:2'],['291','Epic','mine-1m'],['371','Legendary','gem-upgrade-pair:2'],
 ['409','Legendary','three-drill-levels:2'],['458','Legendary','arena-knockouts'],['459','Legendary','army-trilogy:30'],
 ['483','Mythic','extreme-apex-index'],['308','Mythic','no-lifer']
];
const kitFace=kit=>'/cube-faces/kit-'+kit+'.webp';
export const usesSpritePortrait=cube=>cube.kit==='133'||cube.kit==='308';
export const cubeSilhouetteUrl=cube=>usesSpritePortrait(cube)?'/cube-faces/kit-'+cube.kit+'-silhouette.png':'/assets/cube-silhouettes/'+cube.kit+'.png';
const previousAchievements={'232':'army-one:2'};

export const cubeCatalog=[
 ...previousCubes,...kitAdditions.map(([kit,rarity,requirement])=>[kit,kit,rarity,requirement])
].map(([id,number,rarity,requirement,color=neutralCubeColors.primary])=>{
 const price=typeof requirement==='number'?requirement:0;
 const achievementId=typeof requirement==='string'?requirement:null;
 return {id,number,kit:number,name:'Cube #'+number,rarity,price,achievementId,
  unlock:price?'mana':achievementId?'achievement':'starter',color,icon:kitFace(number),
  purchaseXp:price?6+Math.floor(4*Math.log10(price*10)):0};
});

const cubesById=new Map(cubeCatalog.map(cube=>[cube.id,cube]));
const cubesByAchievement=new Map(cubeCatalog.filter(cube=>cube.achievementId).map(cube=>[cube.achievementId,cube]));
export const cubeRewardForAchievement=id=>cubesByAchievement.get(id);
export const starterCube=cubeCatalog[0];
export const cubeCatalogVersion=1;
export function ownsCube(wallet,id){
 const legacyStarter=id==='classic'&&wallet&&!wallet.cubeCatalogVersion;
 const achievementId=cubesById.get(id)?.achievementId,earned=wallet?.achievements||{};
 return id===starterCube.id||Boolean(legacyStarter||wallet?.ownedCubes?.includes(id)||
  achievementId&&(Object.hasOwn(earned,achievementId)||Object.hasOwn(previousAchievements,id)&&Object.hasOwn(earned,previousAchievements[id])));
}
export function unlockAllCubes(wallet){
 const unlocked=cubeCatalog.filter(cube=>!ownsCube(wallet,cube.id)).length;
 wallet.ownedCubes=[...new Set([...(wallet.ownedCubes||[]),...cubesById.keys()])];
 return {unlocked,total:cubeCatalog.length};
}

const isHex=color=>typeof color==='string'&&/^#[\da-f]{6}$/i.test(color);
export function readCubeColors(colors){
 if(!isHex(colors?.primary)||!isHex(colors.secondary))return null;
 const {glow=neutralCubeColors.glow,glowEnabled=false}=colors;
 if(!isHex(glow)||typeof glowEnabled!=='boolean')return null;
 return {primary:colors.primary.toLowerCase(),secondary:colors.secondary.toLowerCase(),glow:glow.toLowerCase(),glowEnabled};
}
export function cubeWithColors(cube,colors,kit=cube.kit){
 const palette=readCubeColors(colors)||defaultCubeColors(cube);
 return {...cube,kit,icon:kitFace(kit),color:palette.primary,palette};
}
export function cubeAppearanceKey(cube){
 if(!cube)return '';
 const palette=cube.palette||neutralCubeColors;
 return [cube.id,cube.kit,palette.primary,palette.secondary,palette.glow,palette.glowEnabled].join(':');
}
export function playerCube(wallet,id){
 const saved=cubesById.get(id),cube=saved&&ownsCube(wallet,id)?saved:starterCube;
 const savedColors=wallet?.cubeColors?.[cube.id];
 // The previous portrait used this red/white preset with a soft violet halo.
 if(cube.kit==='133'&&savedColors&&!savedColors.artVersion&&savedColors.glowEnabled){
  const {primary,secondary,glow}=readCubeColors(savedColors)||{};
  if([primary,secondary].includes('#ff0000')&&[primary,secondary].includes('#ffffff')&&
   [neutralCubeColors.glow,cube133Colors.glow].includes(glow))return cubeWithColors(cube);
 }
 return cubeWithColors(cube,savedColors);
}
export function equippedCube(wallet){
 return playerCube(wallet,wallet?.equippedCube);
}
export function visitorCube(guest){
 const cube=cubesById.get(guest.cube)||starterCube;
 const variant=cube.kit==='459'&&['459-bgram','459-sunix'].includes(guest.kit)?guest.kit:cube.kit;
 return cubeWithColors(cube,guest.palette||{...neutralCubeColors,primary:cube.color},variant);
}
export function saveCubeColors(wallet,id,colors){
 const cube=cubesById.get(id);
 if(!cube||!ownsCube(wallet,id))throw Error('Unlock this cube before customizing it.');
 const previous=playerCube(wallet,id).palette;
 const {glow=previous.glow,glowEnabled=previous.glowEnabled,primary,secondary}=colors;
 const palette=readCubeColors({primary,secondary,glow,glowEnabled});
 if(!palette)throw Error('Choose valid cube colors and a glow setting.');
 (wallet.cubeColors??={})[id]=cube.kit==='133'?{...palette,artVersion:1}:palette;
 return cubeWithColors(cube,palette);
}

export function claimCube(wallet,id){
 const cube=cubesById.get(id);
 if(!cube)throw Error('Choose a cube in the catalog.');
 if(!ownsCube(wallet,id)){
  if(cube.unlock!=='mana')throw Error('Earn this cube’s achievement to unlock '+cube.name+'.');
  const kingdomLevel=featureLevel('kingdom');
  if(playerProgress(wallet.playerXp).level<kingdomLevel){
   throw Error('Reach Level '+kingdomLevel+' to unlock the Kingdom and earn Mana Orbs.');
  }
  const mana=wallet.kingdom?.mana||0;
  if(mana<cube.price)throw Error('You need '+compactStat(cube.price)+' Mana Orbs for '+cube.name+'. Collect them from a Mana Forge in your Kingdom.');
  wallet.kingdom={...wallet.kingdom,mana:mana-cube.price};
  wallet.ownedCubes=[...(wallet.ownedCubes||[]),id];
 }
 wallet.equippedCube=id;
 return playerCube(wallet,id);
}
