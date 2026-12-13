import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync} from 'node:fs';
import {createCardPool} from '../web/pack-engine.js';
import {DatabaseSync} from 'node:sqlite';
import {difficulties} from '../web/drop-access.js';

export async function buildGuessIndex(){
 const tiers=difficulties;
 const decks=tiers.map(()=>[]),ids=new Set(),positions=new Map();
 const local=new Set(readdirSync('web/assets/shots').map(x=>parseInt(x)));
 function add([id,name,creator,,,,difficulty,,length,,position]){
  const tier=tiers.indexOf(difficulty);
  if(!Number.isSafeInteger(id)||ids.has(id)||tier<0)return;
  ids.add(id);
  if(difficulty==='Extreme Demon'&&Number.isSafeInteger(position)&&position>0)positions.set(id,position);
  decks[tier].push([id,name?.trim()||'Level '+id,creator?.trim()||'Anonymous',length||'Unlisted',+local.has(id)]);
 }
 const cards=createCardPool(async url=>JSON.parse(readFileSync('web'+url,'utf8')));
 for(const difficulty of tiers)for(const row of await cards(difficulty))add(row);
 mkdirSync('dist/server',{recursive:true});
 const target='dist/server/guess.sqlite';
 rmSync(target,{force:true});
 const db=new DatabaseSync(target);
 db.exec('PRAGMA journal_mode=OFF; BEGIN; CREATE TABLE cards(id INTEGER PRIMARY KEY,tier INTEGER,name TEXT,creator TEXT,length TEXT,local INTEGER,title TEXT,slot INTEGER,position INTEGER)');
 const save=db.prepare('INSERT INTO cards VALUES(?,?,?,?,?,?,?,?,?)');
 const sort=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
 let slot=0;
 decks.forEach((deck,i)=>{
  deck.sort((a,b)=>b[4]-a[4]||sort.compare(a[1],b[1])||a[0]-b[0]);
  for(const [id,name,creator,length,local] of deck)
   save.run(id,i,name,creator,length,local,name.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),slot++,positions.get(id)??null);
  writeFileSync('web/data/picks-'+i+'.json',JSON.stringify(deck));
 });
 db.exec('CREATE INDEX by_slot ON cards(slot); CREATE INDEX by_title ON cards(title,tier); CREATE INDEX by_tier ON cards(tier,slot); COMMIT');
 db.close();
 console.log(ids.size+' unique levels in Harder or Easier');
}
