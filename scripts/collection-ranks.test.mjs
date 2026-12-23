import test from 'node:test';
import assert from 'node:assert/strict';
import {collectibleFront} from '../web/card-frame.js';
import {cardRarity,currentCollectionCard,displayCardRank,indexCardRanks} from '../web/card-rarity.js';

test('old prints follow the detail list by level ID without editing their saved ranks or editions',()=>{
 const print=(id,title,serial)=>Object.freeze({id,row:Object.freeze([id,title,'',0,0,0,'Extreme Demon',10,'',0,78]),serial});
 const ship=print(11,'Haunted Ship',5),mind=print(22,'Losing Your Mind',7);
 assert.equal(currentCollectionCard(ship),ship);
 indexCardRanks([mind.row,[...ship.row.slice(0,10),79]]);
 const live=currentCollectionCard(ship);
 assert.equal(live.row[10],79);
 assert.equal(live.row[10],displayCardRank(ship));
 assert.equal(live.serial,5);
 const render=c=>collectibleFront({id:c.id,title:c.row[1],difficulty:c.row[6],rank:c.row[10],
  stars:10,rarity:cardRarity(c),level:1,maxHp:1,attack:1,edition:c.serial,collection:true});
 assert.match(render(live),/aria-label="[^"]*#79"/);
 assert.match(render(live),/title="Serial #5"/);
 assert.match(render(currentCollectionCard(mind)),/aria-label="[^"]*#78"/);
 assert.match(render(currentCollectionCard(mind)),/title="Serial #7"/);
 assert.equal(ship.row[10],78);
 assert.equal(currentCollectionCard(mind),mind);
 assert.equal(currentCollectionCard(live),live);
 indexCardRanks([[...mind.row.slice(0,10),80]]);
 assert.equal(currentCollectionCard(live).row[10],0);
 assert.equal(currentCollectionCard(mind).row[10],80);
 const vault={row:[11,'Secret','',0,0,0,'Impossible',0,'',0,78]};
 assert.equal(currentCollectionCard(vault),vault);
});
