// The strength of a ward selects a gain between 10% and 15% of the recipient's max HP.
export const shieldFraction=strength=>.10+Math.max(0,Math.min(1,strength))*.05;
export const wardShield=(unit,strength)=>Math.round(unit.maxHp*shieldFraction(strength));
export const shieldRatio=(shield,maxHp)=>Math.max(0,Math.min(1,(shield||0)/Math.max(1,maxHp)));
