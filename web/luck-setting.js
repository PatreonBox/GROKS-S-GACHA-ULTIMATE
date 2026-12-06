export const luckStep=.25;
export const luckCap=100;
export const validLuckPercent=value=>Number.isFinite(value)&&value>=0&&value<=luckCap&&Number.isInteger(value/luckStep);
export const effectiveLuckLevel=wallet=>validLuckPercent(wallet?.luckOverride)?wallet.luckOverride/luckStep:wallet?.luck||0;
