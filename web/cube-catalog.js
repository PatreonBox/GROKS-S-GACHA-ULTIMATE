import {changeCoins,coinDivisor,coinPrice} from './coin-economy.js';

export const cubeRarities={
 Common:'#b6c9dc',Uncommon:'#6ff4ae',Rare:'#71c2ff',Epic:'#c19aff',Legendary:'#ffcd6a',Mythic:'#ff7bc9'
};

export const neutralCubeColors=Object.freeze({primary:'#ffffff',secondary:'#b0b0b0',glow:'#a88bff',glowEnabled:false});
// The wallet ID stays stable when a shop cube gets a different icon number.
const previousCubes=[
 ['01','1','Common',0,'#65f6e1'],
 ['02','107','Common',40,'#ffe683'],
 ['06','6','Common',65,'#b1ff86'],
 ['13','13','Common',85,'#cfebff'],
 ['27','83','Uncommon',160,'#64ffc4'],
 ['39','39','Uncommon',240,'#ffbb80'],
 ['beacon-key','89','Uncommon',320,'#8fffc4'],
 ['90','90','Uncommon',420,'#f993ef'],
 ['22','25','Rare',1200,'#bdb5ff'],
 ['31','31','Rare',1800,'#69ddff'],
 ['56','56','Rare',3200,'#ddff6e'],
 ['riveted-grin','95','Rare',4600,'#ff9d7c'],
 ['75','49','Rare',5500,'#ffd397'],
 ['199','199','Epic',13500,'#70b5ff'],
 ['217','151','Epic',28000,'#ff9774'],
 ['prism-switch','132','Epic',38000,'#b4a3ff'],
 ['134','109','Epic',45000,'#d3a2ff'],
 ['321','159','Epic',65000,'#81ffe3'],
 ['305','289','Legendary',220000,'#ffde76'],
 ['cinder-lock','467','Legendary',380000,'#ff8258'],
 ['402','296','Legendary',550000,'#ffbc5b'],
 ['170','240','Mythic',1800000,'#ff779c'],
 ['aurora-gate','394','Mythic',2900000,'#78ffe6'],
 ['462','115','Mythic',4200000,'#b9a3ff'],
 ['classic','268','Mythic',10000000,'#58edf6']
];
const kitAdditions=[
 ['0','Common',55],['3','Common',90],['4','Common',100],['5','Common',120],['12','Common',140],['11','Common',150],
 ['16','Uncommon',280],['30','Uncommon',360],['46','Uncommon',480],['62','Uncommon',600],['84','Uncommon',800],
 ['35','Rare',1550],['98','Rare',2100],['111','Rare',2300],['121','Rare',2700],['123','Rare',3700],['127','Rare',4000],['100','Rare',5000],
 ['133','Epic',17000],['139','Epic',22000],['181','Epic',33000],['232','Epic',51000],
 ['291','Epic',73000],['371','Legendary',185000],['409','Legendary',260000],['458','Legendary',340000],['459','Legendary',470000],
 ['483','Mythic',2100000]
];
const kitFace=kit=>'/cube-faces/kit-'+kit+'.webp';

export const cubeCatalog=[
 ...previousCubes,...kitAdditions.map(([kit,rarity,price])=>[kit,kit,rarity,price])
].map(([id,kit,rarity,price,color=neutralCubeColors.primary])=>({id,kit,name:'Cube #'+kit,rarity,price:Math.ceil(coinPrice(price)*14/10),color,
 purchaseXp:price>0?6+Math.floor(4*Math.log10(price*coinDivisor)):0,
 icon:kitFace(kit)}));

const cubesById=new Map(cubeCatalog.map(cube=>[cube.id,cube]));
export const starterCube=cubeCatalog[0];
export const cubeCatalogVersion=1;
export function ownsCube(wallet,id){
 const legacyStarter=id==='classic'&&wallet&&!wallet.cubeCatalogVersion;
 return id===starterCube.id||!!legacyStarter||!!wallet?.ownedCubes?.includes(id);
}

const isHex=color=>typeof color==='string'&&/^#[\da-f]{6}$/i.test(color);
export function readCubeColors(colors){
 if(!isHex(colors?.primary)||!isHex(colors.secondary))return null;
 const {glow=neutralCubeColors.glow,glowEnabled=false}=colors;
 if(!isHex(glow)||typeof glowEnabled!=='boolean')return null;
 return {primary:colors.primary.toLowerCase(),secondary:colors.secondary.toLowerCase(),glow:glow.toLowerCase(),glowEnabled};
}
export function cubeWithColors(cube,colors=neutralCubeColors,kit=cube.kit){
 const palette=readCubeColors(colors)||neutralCubeColors;
 return {...cube,kit,icon:kitFace(kit),color:palette.primary,palette};
}
export function cubeAppearanceKey(cube){
 if(!cube)return '';
 const palette=cube.palette||neutralCubeColors;
 return [cube.id,cube.kit,palette.primary,palette.secondary,palette.glow,palette.glowEnabled].join(':');
}
export function playerCube(wallet,id){
 const saved=cubesById.get(id),cube=saved&&ownsCube(wallet,id)?saved:starterCube;
 return cubeWithColors(cube,wallet?.cubeColors?.[cube.id]);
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
 const previous=readCubeColors(wallet.cubeColors?.[id])||neutralCubeColors;
 const {glow=previous.glow,glowEnabled=previous.glowEnabled,primary,secondary}=colors;
 const palette=readCubeColors({primary,secondary,glow,glowEnabled});
 if(!palette)throw Error('Choose valid cube colors and a glow setting.');
 (wallet.cubeColors??={})[id]=palette;
 return cubeWithColors(cube,palette);
}

export function claimCube(wallet,id){
 const cube=cubesById.get(id);
 if(!cube)throw Error('Choose a cube in the catalog.');
 if(!ownsCube(wallet,id)){
  if(wallet.coins<cube.price)throw Error('You need more coins for '+cube.name+'.');
 changeCoins(wallet,-cube.price);
  wallet.ownedCubes=[...(wallet.ownedCubes||[]),id];
 }
 wallet.equippedCube=id;
 return playerCube(wallet,id);
}
