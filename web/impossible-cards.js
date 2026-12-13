export const impossibleCategory='Impossible';
export const impossibleCount=10;
export const impossibleTier=11;
export const godlyImpossibleOneIn=100_000;
export const bannerImpossibleOneIn=id=>id==='pro'?50_000:100_000;
export function vaultTickets(total,banner,luck=0){
 const base=bannerImpossibleOneIn(banner),cap=banner==='pro'?40000:90000;
 const boost=luck<0?1/(1-luck/100):1+luck/100;
 return Math.min(Math.floor(total/cap),Math.max(1,Math.round(total/base*boost)));
}
export const impossiblePercent=100/godlyImpossibleOneIn;
export const impossibleGems=150;
const firstId=2100000001;

export function impossibleCover(id){
 const slot=Number(id)-firstId;
 return Number.isInteger(slot)&&slot>=0&&slot<impossibleCount
  ?'/assets/impossible/'+(slot+1)+'.avif':null;
}
