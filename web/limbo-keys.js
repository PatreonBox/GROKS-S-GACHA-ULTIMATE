const keys=[0,1,2,3,4,5,6,7];
export const limboTrackSeconds=23.16;
export const limboMiniAt=5.28;
export const limboShuffleSpeed=1.56;
export const legacyLimboApproachSeconds=6.4;
export const legacyLimboChoiceAt=11780;
export const limboShuffleMs=[1350,1310,1260,1230,1190,1160,1130,1090,1060,1030,990,960,930,900,865,825].map(ms=>ms/(2*limboShuffleSpeed));
export const limboShuffleAt=limboTrackSeconds-limboShuffleMs.reduce((sum,ms)=>sum+ms,0)/1000;
export const limboWatchAt=limboShuffleAt-1.02;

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
 for(let i=0;i<limboShuffleMs.length;i++){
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
