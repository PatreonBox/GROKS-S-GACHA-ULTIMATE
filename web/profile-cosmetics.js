// IDs are permanent. Prices and milestone eligibility are checked at purchase time.
export const profileCategories={banner:'Banners',frame:'Frames',font:'Fonts'};
const banners=[
 ['Crimson gates','level-10565740'],['Deep current','level-6508283'],['Factory lights','level-34085027'],
 ['Prism storm','level-89886591'],['Twin signals','level-4284013'],['Sea glass','level-117692518'],
 ['Midnight run','level-61079355'],['Hive mind','level-75867791'],['Circuit break','circuit-backdrop'],
 ['Starlight','observatory-backdrop'],['Amethyst','facets-backdrop'],['Green core','orb']
];
const frames=['Ice shards','Blaze','Star rail','Amethyst','Laser grid','Honeycomb','Storm','Toxic','Aurora','Crossfire','Royal guard','Solar crown'];
const fonts=['Bungee','Orbitron','Audiowide','Russo One','Luckiest Guy','Black Ops One','Rubik Mono One','Oxanium','Sigmar','Press Start 2P'];
const prices=[['mana',75],['gems',8],['demonKeys',3],['mana',200],['gems',15],['demonKeys',6],['mana',400],['gems',30],['demonKeys',10],['badge',1],['badge',2],['badge',3]];
const badges=['','Clear a GD level','Complete an Army trilogy','Earn 25 Saw Run clears'];
export const cosmetics=Object.entries({banner:banners,frame:frames,font:fonts}).flatMap(([type,list])=>
 list.map((entry,index)=>{
  const [currency,price]=prices[index],name=type==='banner'?entry[0]:entry;
  return {type,index,id:type+'-'+index,name,art:type==='banner'?entry[1]:null,currency,price,
   badge:currency==='badge'?badges[price]:'',rarity:['Common','Rare','Epic','Achievement'][Math.floor(index/3)]};
 }));
export const armySeriesCleared=w=>Object.values(w.armySeries||{}).filter(n=>(n&7)===7).length;
export const courseClears=w=>Object.values(w.remixBest||{}).filter(n=>n===100).length;
export function ownsLook(w,item){
 if(w.cardStyle?.owned?.includes(item.id))return true;
 return Boolean(item.badge&&[false,courseClears(w)>0,armySeriesCleared(w)>0,(w.trainingShop?.totalClears||0)>=25][item.price]);
}
export const balance=(w,currency)=>(currency==='mana'?w.kingdom?.mana:w[currency])||0;
export function equippedLook(w){
 const choices={};
 for(const c of cosmetics)if(w.cardStyle?.[c.type]===c.id&&ownsLook(w,c))choices[c.type]=c.id;
 return choices;
}
export function orderLook(w,{type,id,buy},check){
 check(Object.hasOwn(profileCategories,type),'Choose a cosmetic category.');
 const item=cosmetics.find(c=>c.type===type&&c.id===id);
 check(id===null||item,'Choose a valid cosmetic.');
 const state=w.cardStyle??={owned:[]};
 if(item&&!ownsLook(w,item)){
  check(!item.badge,item.badge);
  check(buy===true,'Unlock this cosmetic first.');
  const {currency,price}=item,prior=balance(w,currency);
  check(prior>=price,'You need more '+(currency==='demonKeys'?'Demon Keys':currency)+'.');
  if(currency==='mana')w.kingdom.mana-=price;
  else if(currency==='gems')w.gems=(Math.round(prior*10)-price*10)/10;
  else w.demonKeys-=price;
  state.owned.push(id);
 }
 state[type]=id;
}
export function lookClasses(look){
 return 'player-look '+cosmetics.filter(c=>look?.[c.type]===c.id).map(c=>'look-'+c.id).join(' ');
}
export function publicGameStats(w){
 const series=Object.values(w.armySeries||{});
 return {
  arcade:{clears:courseClears(w),seconds:Math.max(0,...Object.values(w.remixEndlessBest||{})),merge:w.difficultyBest||0,
   saw:w.trainingShop?.totalClears||0,wordWins:w.arcadeWins?.words||0,orbWins:w.arcadeWins?.orb||0},
  army:{trilogies:armySeriesCleared(w),stages:series.reduce((n,flags)=>n+[1,2,4].filter(bit=>flags&bit).length,0)}
 };
}
