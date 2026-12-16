import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync} from 'node:fs';
import {createCardPool} from '../web/pack-engine.js';
import {DatabaseSync} from 'node:sqlite';
import {difficulties} from '../web/drop-access.js';

const names=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
const popular=(a,b)=>(b[4]||0)-(a[4]||0)||(b[5]||0)-(a[5]||0)||a[0]-b[0];
const rating=row=>row[6]==='Extreme Demon'?row[10]:row[11];

// Limit only the guessing game. Pick by downloads first, then order the
// selected cards by difficulty. A smaller Extreme list number means harder.
export function rankedDeck(rows,tier){
 if(!tier.endsWith(' Demon'))return rows;
 const direction=tier==='Extreme Demon'?-1:1;
 return rows.filter(r=>Number.isFinite(rating(r))&&rating(r)>0)
  .sort(popular).slice(0,500).sort((a,b)=>direction*(rating(a)-rating(b))||popular(a,b));
}
export async function buildGuessIndex(){
 const cards=createCardPool(async url=>JSON.parse(readFileSync('web'+url,'utf8')));
 const ids=new Set(),local=new Set(readdirSync('web/assets/shots').map(x=>parseInt(x)));
 mkdirSync('dist/server',{recursive:true});
 const target='dist/server/guess.sqlite';
 rmSync(target,{force:true});
 const db=new DatabaseSync(target);
 db.exec('PRAGMA journal_mode=OFF; BEGIN; CREATE TABLE cards(id INTEGER PRIMARY KEY,tier INTEGER,name TEXT,creator TEXT,length TEXT,local INTEGER,title TEXT,slot INTEGER,position INTEGER)');
 const save=db.prepare('INSERT INTO cards VALUES(?,?,?,?,?,?,?,?,?)');
 let slot=0;
 for(const [i,tier] of difficulties.entries()){
  const rows=(await cards(tier)).filter(([id])=>{
   if(!Number.isSafeInteger(id)||ids.has(id))return false;
   ids.add(id);return true;
  });
  const demon=tier.endsWith(' Demon');
  const ordered=rankedDeck(rows,tier);
  if(!demon)ordered.sort((a,b)=>Number(local.has(b[0]))-Number(local.has(a[0]))||names.compare(a[1],b[1])||a[0]-b[0]);
  const selected=new Set(ordered.map(row=>row[0]));
  function record(row,active){
   const [id,rawName,author,,,,,,duration]=row;
   const name=rawName?.trim()||'Level '+id,creator=author?.trim()||'Anonymous',length=duration||'Unlisted';
   const title=name.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
   const shot=+local.has(id),position=tier==='Extreme Demon'?row[10]:null;
   save.run(id,i,name,creator,length,shot,title,active?slot++:null,position);
   const item=[id,name,creator,length,shot];
   if(active&&demon)item.push(rating(row));
   return item;
  }
  const deck=ordered.map(row=>record(row,true));
  writeFileSync('web/data/picks-'+i+'.json',JSON.stringify(deck));
  // Keep the old choices available only for a round already in progress at upgrade.
  if(demon){
   const rest=rows.filter(row=>!selected.has(row[0])).map(row=>record(row,false));
   writeFileSync('web/data/picks-archive-'+i+'.json',JSON.stringify(rest));
  }
 }
 db.exec('CREATE UNIQUE INDEX by_slot ON cards(slot); CREATE INDEX by_title ON cards(title,tier); CREATE INDEX by_tier ON cards(tier,slot); COMMIT');
 db.close();
 console.log(slot+' unique levels in Harder or Easier');
}
