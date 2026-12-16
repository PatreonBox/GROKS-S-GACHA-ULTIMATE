// Slot numbers are permanent save IDs. The server reveals the creator at discovery.
export const kingdomRatingCap=3.5;

const slots=[
 // Rarity, Kingdom rating, lifetime Stars, playing bonus.
 ['Common',     .30,   0,   0],
 ['Common',     .60,   0,   5],
 ['Uncommon',   .90,   0,  10],
 ['Uncommon',  1.04,   0,  15],
 ['Uncommon',  1.10,  12,  20],
 ['Rare',      1.80,  24,  25],
 ['Rare',      2.00,  48, 130],
 ['Epic',      3.00,  75, 150],
 ['Epic',      3.25, 110,  95],
 ['Legendary', 3.50, 160,  65],
 ['Epic',      3.15, 100,  90],
 ['Epic',      3.40, 140, 110],
 ['Legendary', 3.60, 180, 120],
 ['Legendary', 3.70, 230, 135],
 ['Legendary', 3.80, 270, 180],
 ['Legendary', 3.90, 340, 195],
 ['Mythic',    4.00, 440, 200],
 ['Mythic',    5.00, 560, 200],
 ['Legendary', 3.75, 245, 145],
 ['Mythic',    4.50, 500, 195]
];

export const visitorSlots=slots.map(([rarity,stars,earnedStars,skillBonus],slot)=>({slot,rarity,stars,earnedStars,skillBonus}));
export const visitorAvailable=slot=>Boolean(slot&&slot.stars<=kingdomRatingCap);
export const availableVisitorSlots=visitorSlots.filter(visitorAvailable);

export function visitorEligible(slot,rating,lifetimeStars=0){
 return visitorAvailable(slot)&&rating>=slot.stars&&lifetimeStars>=slot.earnedStars;
}
