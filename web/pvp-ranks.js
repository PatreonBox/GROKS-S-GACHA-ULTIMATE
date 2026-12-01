export const placementCount=3,eloCap=15000;
const rankFamilies=[
 ['Grey','gray',[0,100]],
 ['Violet','violet',[200,350]],
 ['Pink','pink',[500,700,900]],
 ['Teal','teal',[1150,1400,1650]],
 ['Coral','coral',[1950,2250,2550]],
 ['Emerald','emerald',[2900,3250,3650]],
 ['Bronze','bronze',[4050,4450,4850]],
 ['Silver','silver',[5300,5750,6200]],
 ['Gold','gold',[6700,7200,7700]],
 ['Diamond','diamond',[8250,8800,9400]]
];
export const arenaRanks=[
 ...rankFamilies.flatMap(([family,color,starts])=>starts.map((start,index)=>{
  const division=index+1;
  return {start,color,division,name:family+' '+division};
 })),
 {start:10000,color:'gold',champion:true,name:'Champion'}
];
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
 const src='/pvp-art/trophy'+(rank.numbered?'-one':'')+'.webp';
 if(!rank.division&&!rank.champion)
  return '<img class="pvp-trophy trophy-'+rank.color+'" src="'+src+'" alt="'+rank.name+' trophy" title="'+rank.name+'">';
 return '<span class="pvp-trophy pvp-rank-cup'+(rank.champion?' pvp-champion-cup':'')+'" title="'+rank.name+'">'+
  '<img class="trophy-'+rank.color+'" src="'+src+'" alt="'+rank.name+' trophy">'+
  (rank.division?'<span class="pvp-cup-division" data-division="'+rank.division+'" aria-hidden="true"></span>':'')+'</span>';
}
export function ratingChange(before,opposing,won,performance,placement){
 const expected=1/(1+10**((opposing-before)/500)),k=placement?160:120;
 const result=Math.round(k*(Number(won)-expected));
 const adjustment=Math.round((Math.max(0,Math.min(1,performance))-.5)*k*.24);
 const signed=won?Math.max(4,result+adjustment):Math.min(-4,result+adjustment);
 const after=Math.max(0,Math.min(eloCap,before+signed));
 return {before,after,delta:after-before,result,performance:adjustment,limit:after-before-result-adjustment};
}
