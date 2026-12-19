import {spendKeys} from './demon-keys.js';
// IDs are permanent. Prices and milestone eligibility are checked at purchase time.
export const profileCategories={banner:'Banners',frame:'Frames',font:'Fonts'};
// Keep the order stable for existing purchases, including retired remix artwork.
const banners=[
 ['Bloodbath','level-10565740'],['ReTraY','level-6508283'],['B','level-34085027'],
 ['ISpy','level-89886591'],['Nine Circles','level-4284013'],['Quanteuse Processing','level-117692518'],
 ['Acu','level-61079355'],['poocu','level-75867791'],['Tidal Wave','../assets/shots/86407629'],
 ['LIMBO','../assets/shots/86084399'],['Amethyst','../assets/shots/119550490'],['Orb Roulette','orb']
];
const frames=['Glacier','Blaze','Star Rail','Amethyst','Laser Grid','Honeycomb','Storm','Toxic','Aurora','Crossfire','Royal Guard','Solar Crown'];
const fonts=['Bungee','Orbitron','Audiowide','Russo One','Luckiest Guy','Black Ops One','Rubik Mono One','Oxanium','Sigmar','Press Start 2P','GD Font'];
const prices=[
 ['mana',1000,'Common'],['gems',50,'Common'],['demonKeys',12,'Rare'],
 ['mana',2500,'Rare'],['gems',125,'Epic'],['demonKeys',30,'Epic'],
 ['mana',5000,'Legendary'],['gems',250,'Legendary'],['demonKeys',60,'Legendary'],
 ['badge',1,'Rare'],['badge',2,'Epic'],['badge',3,'Legendary']
];
const badges=['','Clear a GD level','Complete an Army trilogy','Earn 25 Saw Run clears'];
export const cosmetics=Object.entries({banner:banners,frame:frames,font:fonts}).flatMap(([type,list])=>
 list.map((entry,index)=>{
  const [currency,price,rarity]=type==='font'&&index===10?['mana',1500,'Rare']:prices[index],name=type==='banner'?entry[0]:entry;
  return {type,index,id:type+'-'+index,name,art:type==='banner'?entry[1]:null,currency,price,
   badge:currency==='badge'?badges[price]:'',rarity};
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
  else spendKeys(w,price);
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
