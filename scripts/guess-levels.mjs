import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {DatabaseSync} from 'node:sqlite';
import {difficulties} from '../web/drop-access.js';

export function buildGuessIndex(){
 const tiers=[...difficulties,'Impossible','Unrated'];
 const decks=tiers.map(()=>[]),ids=new Set();
 const local=new Set(readdirSync('web/assets/shots').map(x=>parseInt(x)));
 function add([id,name,creator,,,,difficulty,,length]){
  const tier=tiers.indexOf(difficulty);
  if(!Number.isSafeInteger(id)||ids.has(id)||tier<0)return;
  ids.add(id);
  decks[tier].push([id,name?.trim()||'Level '+id,creator?.trim()||'Anonymous',length||'Unlisted',+local.has(id)]);
 }
 const read=k=>JSON.parse(readFileSync('web/data/'+k+'.json','utf8'));
 for(const d of read('demons'))add([d.id,d.name,d.publisher,0,0,0,'Extreme Demon',10,d.stats?.[4]||d.tags?.find(t=>/^(XL|Long|Medium|Short|Tiny|Platformer)$/.test(t))]);
 for(const file of ['lists/insane','lists/hard','lists/medium','lists/easy','stars/auto','stars/easy','stars/normal','stars/hard','stars/harder','stars/insane','impossible'])
  for(const row of read(file))add(row);
 for(const file of readdirSync('web/data').filter(n=>/^catalog-\d+\.gz$/.test(n)).sort())
  for(const row of JSON.parse(gunzipSync(readFileSync('web/data/'+file))))add(row);
 mkdirSync('dist/server',{recursive:true});
 const target='dist/server/guess.sqlite';
 rmSync(target,{force:true});
 const db=new DatabaseSync(target);
 db.exec('PRAGMA journal_mode=OFF; BEGIN; CREATE TABLE cards(id INTEGER PRIMARY KEY,tier INTEGER,name TEXT,creator TEXT,length TEXT,local INTEGER,title TEXT,slot INTEGER)');
 const save=db.prepare('INSERT INTO cards VALUES(?,?,?,?,?,?,?,?)');
 const sort=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
 let slot=0;
 decks.forEach((deck,i)=>{
  deck.sort((a,b)=>b[4]-a[4]||sort.compare(a[1],b[1])||a[0]-b[0]);
  for(const [id,name,creator,length,local] of deck)
   save.run(id,i,name,creator,length,local,name.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),slot++);
  writeFileSync('web/data/picks-'+i+'.json',JSON.stringify(deck));
 });
 db.exec('CREATE INDEX by_slot ON cards(slot); CREATE INDEX by_title ON cards(title,tier); CREATE INDEX by_tier ON cards(tier,slot); COMMIT');
 db.close();
 console.log(ids.size+' unique levels in Harder or Easier');
}
