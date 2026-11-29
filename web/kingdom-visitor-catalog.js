// Slot numbers are permanent save IDs. The server reveals the creator at discovery.
// The top rating available with four Level 4 houses and four Level 5 shooters is 1.80.
const slots=[
 // Rarity, Kingdom rating, lifetime Stars, playing bonus.
 ['Common',     .30,   0,   0],
 ['Common',     .60,   0,   5],
 ['Uncommon',   .90,   0,  10],
 ['Uncommon',  1.04,   0,  15],
 ['Uncommon',  1.10,  12,  20],
 ['Rare',      1.20,  24,  25],
 ['Rare',      1.40,  48, 130],
 ['Epic',      1.60,  75, 150],
 ['Epic',      1.63, 110,  95],
 ['Legendary', 1.72, 160,  65],
 ['Epic',      1.70, 100,  90],
 ['Epic',      1.71, 140, 110],
 ['Legendary', 1.74, 180, 120],
 ['Legendary', 1.75, 230, 135],
 ['Legendary', 1.76, 270, 180],
 ['Legendary', 1.77, 340, 195],
 ['Mythic',    1.78, 440, 200],
 ['Mythic',    1.80, 560, 200],
 ['Legendary', 1.75, 245, 145],
 ['Mythic',    1.79, 500, 195]
];

export const visitorSlots=slots.map(([rarity,stars,earnedStars,skillBonus],slot)=>({slot,rarity,stars,earnedStars,skillBonus}));

export function visitorEligible(slot,rating,lifetimeStars=0){
 return rating>=slot.stars&&lifetimeStars>=slot.earnedStars;
}
