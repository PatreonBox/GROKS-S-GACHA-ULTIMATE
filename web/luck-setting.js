import {boost} from './plaza/rates.js';
export const luckStep=.25;
export const luckCap=100;
export const validLuckPercent=value=>Number.isFinite(value);
export function effectiveLuckLevel(wallet){
 const override=wallet?.luckOverride;
 if(!validLuckPercent(override))return (wallet?.luck||0)+(wallet?.clanBonus?.luck||0)/luckStep;
 const level=override/luckStep;
 return Number.isFinite(level)?level:Math.sign(override)*Number.MAX_VALUE;
}
const basePercent=wallet=>validLuckPercent(wallet?.luckOverride)?wallet.luckOverride:
 Math.max(0,Math.min(luckCap,(wallet?.luck||0)*luckStep))+(wallet?.clanBonus?.luck||0);
export const bannerLuckWeight=percent=>percent<0?1/(1-percent/100):1+percent/100;

// Store the effective bonus at purchase so a pending opening keeps its odds after expiry.
export function luckForRoll(wallet){
 const mult=boost(wallet,'luck');
 const base=basePercent(wallet);
 return mult===1||base<0?wallet?.luckOverride:(100+base)*mult-100;
}
export const effectiveLuckPercent=wallet=>luckForRoll(wallet)??basePercent(wallet);
