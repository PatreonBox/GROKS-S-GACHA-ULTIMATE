const chestFiles={standard:'iron-chest',special:'guardian-chest',pro:'pro-chest'};
const protectedRarities=new Set(['secret','divine','apex','impossible']);
export const protectedChestRarity=rarity=>protectedRarities.has(rarity);
export function bannerChestAsset(tier,pose){
 const file=chestFiles[tier]||chestFiles.standard;
 if(!pose)return '/assets/models/'+file+'.json';
 const version=file==='pro-chest'?'':'?v=2';
 return '/assets/models/'+file+'-'+pose+'.webp'+version;
}

// The center chest carries the key. Rear chests sit between the front chests on large openings.
export function chestFormation(count){
 if(count<=1)return [{x:0,z:0,size:1}];
 if(count===2)return [-1.28,1.28].map(x=>({x,z:0,size:.84}));
 if(count<10)return [{x:0,z:0,size:.84},...[-2.25,2.25].map(x=>({x,z:-.75,size:.72}))];
 return [{x:0,z:.25,size:.84},...[-2.4,2.4].map(x=>({x,z:0,size:.69})),
  ...[-1.23,1.23].map(x=>({x,z:-1.72,size:.68}))];
}

const pacing={mythic:.92,ancient:.96,exotic:1.02,celestial:1.10,secret:1.13,divine:1.14,apex:1.19};
const bannerMetal={standard:'#69d9fb',special:'#f4c46d',pro:'#a8e971'};
const rarityMetal={
 uncommon:'#65dd9e',rare:'#76b7ff',epic:'#b69aff',legendary:'#f6cc64',mythic:'#ff7a7a',ancient:'#c88eeb',
 exotic:'#ff75ad',celestial:'#b0c3ff',secret:'#eb517c',divine:'#ffeb98',apex:'#f7a8ff',impossible:'#a580ff'
};

export const phaseProgress=(time,start,end)=>Math.min(1,Math.max(0,(time-start)/(end-start)));
const ease=t=>t*t*(3-2*t);
const overshoot=(t,amount)=>1+(amount+1)*(t-1)**3+amount*(t-1)**2;

export function chestKeyColor(tier,rarity){
 return rarityMetal[rarity]||bannerMetal[tier]||bannerMetal.standard;
}

export function chestTimeline(rarity){
 const scale=pacing[rarity]||1;
 const descent=protectedChestRarity(rarity)?1.17:0;
 const landing=descent+1.06*scale;
 // The landing clip has a second impact for the settling bounce.
 const rebound=landing+.34;
 const keyStart=rebound+.095;
 const align=keyStart+.64*scale;
 const latch=align+.15*scale;
 const turnStart=latch+.11*scale;
 const turnEnd=turnStart+.52*scale;
 const openStart=turnEnd+.13*scale;
 const open=openStart+.58*scale;
 return {descent,landing,rebound,keyStart,align,latch,turnStart,turnEnd,openStart,open};
}

export function chestTrapdoorMotion(time,{descent,landing}){
 if(!descent)return {opening:0,depth:0,follow:0};
 const opening=ease(phaseProgress(time,.10,.48));
 const depth=phaseProgress(time,.48,landing)**1.65;
 return {opening,depth,follow:ease(phaseProgress(depth,.16,.97))};
}

export function chestDropMotion(time,{descent,landing,rebound,openStart,open}){
 const fall=phaseProgress(time,descent+.08,landing);
 const settle=phaseProgress(time,landing,rebound);
 const bump=4*settle*(1-settle);
 const impactAge=time-landing,secondImpactAge=time-rebound;
 const impact=impactAge<0?0:Math.exp(-impactAge*18);
 const secondImpact=secondImpactAge<0?0:Math.exp(-secondImpactAge*26);
 const lid=overshoot(phaseProgress(time,openStart,open),1.18);
 return {fall,bump,impact,secondImpact,lid};
}

export function chestKeyMotion(time,{keyStart,align,latch,turnStart,turnEnd,openStart}){
 const flight=ease(phaseProgress(time,keyStart,align));
 const arc=Math.sin(Math.PI*flight);
 const seat=ease(phaseProgress(time,align,latch));
 const catchAt=turnStart+(turnEnd-turnStart)*.24;
 const resistance=ease(phaseProgress(time,turnStart,catchAt));
 const drive=phaseProgress(time,catchAt,turnEnd);
 const turn=overshoot(drive,1.55)-.095*resistance*(1-ease(drive));
 const color=ease(phaseProgress(time,catchAt,turnEnd));
 const withdraw=ease(phaseProgress(time,openStart,openStart+.42));
 const opacity=ease(phaseProgress(time,keyStart,keyStart+.12))*(1-ease(phaseProgress(withdraw,.57,1)));
 return {flight,arc,seat,turn,color,withdraw,opacity};
}
