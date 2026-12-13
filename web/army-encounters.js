import {moveArts} from './combat-arts.js';
import {armyStageAbilities} from './army-stage-abilities.js';

// Version 1 introduced captain signatures. Version 2 fights at card-sheet strength.
export const cardStrengthVersion=2;
// Version 3 uses the deployed print's stats. Version 4 applies Weak to incoming hits.
export const armyIncomingWeakVersion=4;
export const armyEncounterVersion=8; // Continuous lane battles. Older clients must refresh before starting a run.
export const encounterRange=195;
const patterns={
 surge:{
  school:'surge',art:'wave',power:1.64,cooldown:7.4,effects:[],style:'Melee',role:'Striker',reach:75,
  description:'A heavy strike concentrated on one fighter.',
  counter:'Deploy a high-HP melee fighter ahead of your ranged cards.'
 },
 volley:{
  school:'chain',art:'storm',power:1.17,cooldown:7.5,effects:[['hit','nearbyEnemies',.34]],style:'Ranged',role:'Striker',reach:211,
  description:'Hits the target and up to two nearby fighters.',
  counter:'Mix a melee front line with ranged cards that keep their distance.'
 },
 ward:{
  school:'ward',art:'shield',power:1.12,cooldown:7.8,effects:[['shield','nearbyAllies',.62]],style:'Melee',role:'Sentinel',reach:73,
  description:'Shields the captain and up to two nearby allies after a hit.',
  counter:'Bring shield-breaking signatures to keep damage flowing.'
 },
 disrupt:{
  school:'vortex',art:'portal',power:1.21,cooldown:7.4,effects:[['lock','target',2.15]],style:'Ranged',role:'Runner',reach:194,
  description:'Cancels the target’s charged cast and seals their signature briefly.',
  counter:'Bring multiple signature users so one seal can’t stop your squad.'
 },
 drain:{
  school:'siphon',art:'eye',power:1.26,cooldown:7.6,effects:[['drain','self',.48]],style:'Melee',role:'Striker',reach:78,
  description:'The captain heals for part of the HP damage dealt.',
  counter:'Shield your front line to block damage and deny the heal.'
 },
 vortex:{
  school:'vortex',art:'abyss',power:1.18,cooldown:7.7,effects:[['weak','target',.28],['stagger','target',.8]],style:'Ranged',role:'Runner',reach:195,
  description:'Pushes the target back and makes their next hit taken 30% stronger.',
  counter:'Use a mix of ranged attacks and melee to keep pressure up through the push.'
 },
 mark:{
  school:'rupture',art:'thorns',power:1.25,cooldown:7.5,effects:[['mark','target',.26]],style:'Ranged',role:'Striker',reach:216,
  description:'Marks a target for focused ranged fire and 26% extra damage on the next direct hit.',
  counter:'Put a durable melee fighter in the front line to absorb focused hits.'
 },
 fracture:{
  school:'shatter',art:'saw',power:1.24,cooldown:7.5,pierce:.33,effects:[['strip','target',.66]],style:'Melee',role:'Striker',reach:73,
  description:'Part of the strike bypasses shields and strips most of the shield that remains.',
  counter:'Favor high-HP fighters that can endure direct hits.'
 },
 sprint:{
  school:'lance',art:'comet',power:1.19,cooldown:4.7,effects:[],firstCast:.72,speed:1.15,style:'Melee',role:'Runner',reach:74,
  description:'The captain moves faster and casts lighter strikes more often.',
  counter:'Use weakening or sealing signatures to slow the captain’s offense.'
 },
 mend:{
  school:'ward',art:'halo',power:1.12,cooldown:8.2,effects:[['mend','otherHurtAlly',.12]],style:'Ranged',role:'Sentinel',reach:199,
  description:'Restores up to 12% of maximum HP to the most injured teammate.',
  counter:'A strong finishing hit can take an enemy out before they recover.'
 }
};

// These showcase captains add a signature twist within their combat pattern.
const variants={
 3979721:{radius:142,nearbyEnemies:3,firstCast:.77,
  description:'A fast wave splashes up to three tightly grouped opponents near the first target.'},
 10565740:{power:1.76,cooldown:8.25,effects:[['mark','target',.16,'half']],
  description:'A heavy close-range strike marks a fighter already below half health for 16% extra damage on the next hit.'},
 25610878:{pierce:.38,effects:[['strip','target',.66],['hit','nearbyEnemies',.23,'shielded']],
  description:'Breaks through shields. Striking a shielded fighter also sends an aftershock to nearby opponents.'},
 26681070:{style:'Ranged',reach:215,pierce:.42,cooldown:8.4,
  description:'A long-range wave pierces 42% of shield protection and strips most of the shield that remains.'},
 104672501:{power:1.28,reach:231,radius:173,effects:[['hit','nearbyEnemies',.42]],
  description:'A long-range cannon fires a stronger salvo into up to two nearby opponents.'},
 4125776:{reach:175,cooldown:8.05,effects:[['lock','target',2.6],['weak','target',.16,'charging']],
  description:'Silences a fighter for longer and applies Weak if it was charging.'},
 40945673:{power:1.48,role:'Sentinel',effects:[['stagger','target',.86]],
  description:'The mechanical skull knocks its target back and cancels a basic attack in progress.'},
 47620786:{cooldown:6.9,firstCast:.82,effects:[['weak','target',.22],['stagger','target',.8],['mark','target',.12]],
  description:'A fast feint pushes and weakens the target, then marks them for a follow-up hit.'},
 73725400:{reach:223,radius:235,cooldown:8.15,effects:[['hit','nearbyEnemies',.28]],
  description:'A wider circus barrage reaches two opponents farther from the first target.'},
 8660411:{style:'Melee',reach:79,power:1.26,effects:[['weak','target',.35],['stagger','target',.8]],
  description:'A close-range crescent pushes the target back and makes them take 30% more damage from the next hit.'},
 14975695:{power:1.04,effects:[['mend','otherHurtAlly',.15],['shield','self',.24]],
  description:'Restores up to 15% maximum HP to the most injured teammate and grants the captain a small shield.'},
 60978746:{style:'Ranged',reach:197,speed:1.19,firstCast:.66,cooldown:5.5,
  description:'The captain takes fast ranged shots and enters the fight with an earlier first signature.'}
};

export function encounterAbility(id){
 const [name,kind,motif,art]=armyStageAbilities[id]||[];
 const pattern=patterns[kind];
 if(!pattern)return null;
 return {...pattern,...variants[id],name,kind,motif,art:moveArts[art]?art:pattern.art};
}

export function equipEncounterAbility(captain,ability,chapter){
 captain.kit={...captain.kit,native:ability,signature:ability.school,signatureName:ability.name,
  signatureArt:ability.art,power:ability.power,cooldown:ability.cooldown-chapter*.35,trigger:null,rider:null,detail:ability.description};
 captain.style=ability.style;
 captain.role=ability.role;
 captain.reach=ability.reach;
 // The same captain reacts slightly faster at later points in a trilogy.
 captain.ready*=(ability.firstCast??.88)*(1-chapter*.08);
 captain.speed*=ability.speed??1;
}
