const keys=[0,1,2,3,4,5,6,7];
export const limboTrackSeconds=23.16;
export const limboMiniAt=5.28;
export const limboWatchAt=limboMiniAt;
export const legacyLimboApproachSeconds=6.4;
export const legacyLimboChoiceAt=11780;

// Swaps start on accents in the drop and spread out as the outro falls quiet.
const shuffleBeats=[6.4,7.3,8.49,9.39,10.59,11.64,12.7,13.89,14.8,15.81,16.98,17.66,18.81,19.43,20.65,22.05];
const shuffleDurations=[1.35,1.31,1.26,1.23,1.19,1.16,1.13,1.09,1.06,1.03,.99,.96,.93,.9,.865,.825];
const shuffleSpeed=1.56;
export const limboShuffle=shuffleBeats.map((at,index)=>({at,duration:shuffleDurations[index]/(2*shuffleSpeed)}));

export function limboPattern(seed){
 let state=seed>>>0;
 const random=cap=>{
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  return Math.floor(state/4294967296*cap);
 };
 const starting=keys.slice();
 for(let i=7;i>0;i--){
  const j=random(i+1);
  [starting[i],starting[j]]=[starting[j],starting[i]];
 }
 const final=starting.slice(),swaps=[];
 for(let i=0;i<limboShuffle.length;i++){
  const green=final.indexOf(0);
  const a=i%3===1?green:random(8);
  const b=(a+1+random(7))%8;
  const rest=keys.filter(slot=>slot!==a&&slot!==b);
  const c=rest.splice(random(rest.length),1)[0],d=rest[random(rest.length)];
  [final[a],final[b]]=[final[b],final[a]];
  [final[c],final[d]]=[final[d],final[c]];
  swaps.push([[a,b],[c,d]]);
 }
 return {starting,swaps,answer:final.indexOf(0)};
}
