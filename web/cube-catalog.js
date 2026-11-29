import {changeCoins,coinDivisor,coinPrice} from './coin-economy.js';

export const cubeRarities={
 Common:'#b6c9dc',Uncommon:'#6ff4ae',Rare:'#71c2ff',Epic:'#c19aff',Legendary:'#ffcd6a',Mythic:'#ff7bc9'
};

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
 ['classic','Classic','Mythic',10000000,'#58edf6']
].map(([id,name,rarity,price,color,customFace])=>({id,name,rarity,price:Math.ceil(coinPrice(price)*14/10),color,
 purchaseXp:price>0?6+Math.floor(4*Math.log10(price*coinDivisor)):0,
 icon:id==='classic'?'/assets/player-cube.png':(customFace?'/cube-faces/':'/assets/cubes/')+id+'.webp'}));

const cubesById=new Map(cubeCatalog.map(cube=>[cube.id,cube]));
export const starterCube=cubeCatalog[0];
export const cubeCatalogVersion=1;
export function ownsCube(wallet,id){
 const legacyStarter=id==='classic'&&wallet&&!wallet.cubeCatalogVersion;
 return id===starterCube.id||!!legacyStarter||!!wallet?.ownedCubes?.includes(id);
}
export function equippedCube(wallet){
 const saved=cubesById.get(wallet?.equippedCube);
 return saved&&ownsCube(wallet,saved.id)?saved:starterCube;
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
 return cube;
}
