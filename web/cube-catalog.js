import {changeCoins,coinDivisor,coinPrice} from './coin-economy.js';

export const cubeRarities={
 Common:'#b6c9dc',Uncommon:'#6ff4ae',Rare:'#71c2ff',Epic:'#c19aff',Legendary:'#ffcd6a',Mythic:'#ff7bc9'
};

export const neutralCubeColors=Object.freeze({primary:'#ffffff',secondary:'#b0b0b0'});
const kitReplacements={'01':'1','13':'13','31':'31','90':'90'};
const kitAdditions=[
 ['3','Common',90],['4','Common',100],['5','Common',120],['12','Common',140],['16','Uncommon',280],
 ['30','Uncommon',360],['46','Uncommon',480],['62','Uncommon',600],['84','Uncommon',800],
 ['35','Rare',1550],['111','Rare',2300],['121','Rare',2700],['123','Rare',3700],['127','Rare',4000],
 ['133','Epic',17000],['139','Epic',22000],['181','Epic',33000],['232','Epic',51000],
 ['371','Legendary',185000],['409','Legendary',260000],['458','Legendary',340000],['459','Legendary',470000],
 ['483','Mythic',2100000]
];
const kitFace=kit=>'/cube-faces/kit-'+kit+'.webp';

export const cubeCatalog=[
 ['01','Core Frame','Common',0,'#65f6e1'],
 ['02','Square One','Common',40,'#ffe683'],
 ['06','Crossbolt','Common',65,'#b1ff86'],
 ['13','Bone Block','Common',85,'#cfebff'],
 ['27','Shard Grid','Uncommon',160,'#64ffc4'],
 ['39','Iron Grin','Uncommon',240,'#ffbb80'],
 ['beacon-key','Beacon Key','Uncommon',320,'#8fffc4',true],
 ['90','Jelly Chomp','Uncommon',420,'#f993ef'],
 ['22','Star Circuit','Rare',1200,'#bdb5ff'],
 ['31','Singularity','Rare',1800,'#69ddff'],
 ['56','Glitch Mask','Rare',3200,'#ddff6e'],
 ['riveted-grin','Riveted Grin','Rare',4600,'#ff9d7c',true],
 ['75','Broken Gear','Rare',5500,'#ffd397'],
 ['199','Sky Knot','Epic',13500,'#70b5ff'],
 ['217','Circuit Sentinel','Epic',28000,'#ff9774'],
 ['prism-switch','Prism Switch','Epic',38000,'#b4a3ff',true],
 ['134','Shatterstorm','Epic',45000,'#d3a2ff'],
 ['321','Side Eye','Epic',65000,'#81ffe3'],
 ['305','Tempest Core','Legendary',220000,'#ffde76',true],
 ['cinder-lock','Cinder Lock','Legendary',380000,'#ff8258',true],
 ['402','Solar Orrery','Legendary',550000,'#ffbc5b',true],
 ['170','Void Maw','Mythic',1800000,'#ff779c'],
 ['aurora-gate','Aurora Gate','Mythic',2900000,'#78ffe6',true],
 ['462','Lunar Scarab','Mythic',4200000,'#b9a3ff'],
 ['classic','Classic','Mythic',10000000,'#58edf6'],
 ...kitAdditions.map(([id,rarity,price])=>[id,'Cube #'+id,rarity,price,neutralCubeColors.primary,false,id])
].map(([id,name,rarity,price,color,customFace,kit=kitReplacements[id]])=>({id,name,rarity,price:Math.ceil(coinPrice(price)*14/10),color,
 purchaseXp:price>0?6+Math.floor(4*Math.log10(price*coinDivisor)):0,
 ...(kit?{kit}:{}),icon:kit?kitFace(kit):id==='classic'?'/assets/player-cube.png':(customFace?'/cube-faces/':'/assets/cubes/')+id+'.webp'}));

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
 return {primary:colors.primary.toLowerCase(),secondary:colors.secondary.toLowerCase()};
}
export function cubeWithColors(cube,colors=neutralCubeColors,kit=cube.kit){
 const palette=readCubeColors(colors)||neutralCubeColors;
 return {...cube,color:palette.primary,palette,...(kit?{kit,icon:kitFace(kit)}:{})};
}
export function cubeAppearanceKey(cube){
 return cube?[cube.id,cube.kit,cube.palette?.primary||cube.color,cube.palette?.secondary].join(':'):'';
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
 return guest.palette||variant?cubeWithColors(cube,guest.palette,variant):cube;
}
export function saveCubeColors(wallet,id,colors){
 const cube=cubesById.get(id),palette=readCubeColors(colors);
 if(!cube||!ownsCube(wallet,id))throw Error('Unlock this cube before customizing it.');
 if(!palette)throw Error('Choose a valid primary and secondary color.');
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
