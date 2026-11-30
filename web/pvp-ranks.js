export const placementCount=3,eloCap=15000;
const colors=['gray','silver','bronze','coral','pink','violet','teal','green','diamond','gold'];
const names=['Gray','Silver','Bronze','Coral','Pink','Violet','Teal','Emerald','Diamond','Gold'];
const starts=[0,100,200,400,650,950,1350,1800,2300,2800,3400,4100,4800,5550,6300,7050,7800,8600,9300,10000];
export const arenaRanks=starts.map((start,i)=>({start,color:colors[Math.floor(i/2)],numbered:i%2===1,
 name:i===starts.length-1?'Champion':names[Math.floor(i/2)]+(i%2?' I':'')}));
export function arenaRank(elo){
 return arenaRanks.findLast(rank=>elo>=rank.start)||arenaRanks[0];
}
const trophies=['Champion','Gold','Silver','Bronze','Green','Diamond','Violet','Red'];
const boardColors=['gold','gold','silver','bronze','green','diamond','violet','coral'];
const small=[1,5,10,15,25,50,80],standard=[1,10,50,100,200,500,1000];
export function leaderboardTrophy(place,population){
 if(!Number.isInteger(place)||place<1||place>population)return null;
 const mix=Math.min(1,Math.max(0,(population-100)/900));
 const ends=small.map((cap,i)=>population<100?Math.max(i+1,Math.round(cap*population/100)):
  Math.round(cap+(standard[i]-cap)*mix));
 ends[0]=1;
 let index=ends.findIndex(end=>place<=end);
 if(index<0)index=trophies.length-1;
 return {name:trophies[index],color:boardColors[index],numbered:index===0};
}
export function trophyIcon(rank){
 if(!rank)return '';
 return '<img class="pvp-trophy trophy-'+rank.color+'" src="/pvp-art/trophy'+(rank.numbered?'-one':'')+'.webp" alt="'+rank.name+' trophy" title="'+rank.name+'">';
}
export function ratingChange(before,opposing,won,performance,placement){
 const expected=1/(1+10**((opposing-before)/500)),k=placement?160:120;
 const result=Math.round(k*(Number(won)-expected));
 const adjustment=Math.round((Math.max(0,Math.min(1,performance))-.5)*k*.24);
 const signed=won?Math.max(4,result+adjustment):Math.min(-4,result+adjustment);
 const after=Math.max(0,Math.min(eloCap,before+signed));
 return {before,after,delta:after-before,result,performance:adjustment,limit:after-before-result-adjustment};
}
