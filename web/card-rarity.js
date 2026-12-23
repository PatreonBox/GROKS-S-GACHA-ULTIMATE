import {difficulties} from './drop-access.js';

const definitions=[
 ['Common','#bdc9db'],['Uncommon','#8de1b2'],['Rare','#85ceff'],['Epic','#cbaaff'],
 ['Legendary','#ffd47a'],['Mythic','#ff96ad'],['Ancient','#f1b185'],['Exotic','#76e9cf'],
 ['Celestial','#bbbaff'],['Secret','#f2a0f3'],['Divine','#ffebae'],['Apex','#e6d2ff'],['Impossible','#aeffcf']
];

export const cardRarities=Object.freeze(definitions.map(([label,color],index)=>Object.freeze({
 id:label.toLowerCase(),label,color,index
})));
const difficultyIndex=new Map([
 ['Unrated',0],['Auto',0],['Easy',0],['Normal',0],['Hard',1],['Harder',1],
 ['Insane',2],['Easy Demon',2],['Medium Demon',3],['Hard Demon',3],['Insane Demon',4]
]);
// Ranked Extreme Demons move up a tier as their list position approaches number one.
const rankedBands=[
 {from:1,to:3,tier:11},{from:4,to:29,tier:10},{from:30,to:75,tier:9},{from:76,to:150,tier:8},
 {from:151,to:399,tier:7},{from:400,to:799,tier:6},{from:800,to:1499,tier:5}
];

export function rarityGroupLabel(index,category){
 if(category!=='Extreme Demon')return category;
 const band=rankedBands.find(band=>band.tier===index);
 return band?'Extreme Demon #'+band.from+'–'+band.to:'Extreme Demon · unranked or #1500+';
}

export function rarityCards(index,access){
 const band=rankedBands.find(band=>band.tier===index);
 if(band)return 'Extreme Demon #'+band.from+'–'+band.to;
 if(index===4)return access.tier>=10?'Insane Demon · Extreme Demon unranked or #1500+':'Insane Demon';
 if(index===12)return 'Vault levels';
 return difficulties.slice(0,access.tier+1).filter(name=>difficultyIndex.get(name)===index).join(' · ');
}
let currentRanks;

export function indexCardRanks(rows){
 currentRanks=new Map(rows.filter(row=>row[6]==='Extreme Demon').map(row=>[row[0],row[10]]));
}

export function displayCardRank(card){
 const row=Array.isArray(card)?card:card?.row;
 const current=row?.[6]??card?.difficulty;
 const id=row?.[0]??card?.id;
 if(current==='Extreme Demon'&&currentRanks&&id)return currentRanks.get(id)??0;
 return row?.[10]??card?.rank??0;
}

// The row in a saved print is a snapshot from the pull. Resolve the live
// position once for the entire collection view, including sorting and stats.
export function currentCollectionCard(record){
 const row=record.row;
 if(row?.[6]!=='Extreme Demon')return record;
 const rank=displayCardRank(row);
 if(rank===row[10])return record;
 const live=row.slice();
 live[10]=rank;
 return {...record,row:live};
}

export function cardRarity(card,rank){
 const row=Array.isArray(card)?card:card?.row;
 const difficulty=row?.[6]??card?.difficulty;
 if(difficulty==='Impossible')return cardRarities[12];
 if(difficulty!=='Extreme Demon')return cardRarities[difficultyIndex.get(difficulty)??0];
 const position=Number(rank??displayCardRank(card));
 const tier=Number.isInteger(position)&&rankedBands.find(band=>position>=band.from&&position<=band.to)?.tier;
 return cardRarities[tier||4];
}

export function rarityBadge({id,label},extraClass=''){
 return '<span class="card-rarity'+(extraClass?' '+extraClass:'')+'" data-card-rarity="'+id+'"><img class="rarity-shard" src="/assets/ui/rarities/'+id+'.png" width="20" height="20" alt="">'+label+'</span>';
}
