// Keep a full pool of distinct, real cards even when the thumbnail is remote.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {difficulties} from '../web/drop-access.js';
const json=filename=>JSON.parse(readFileSync(new URL('../web/data/'+filename+'.json',import.meta.url)));
const files=['stars/auto','stars/easy','stars/normal','stars/hard','stars/harder','stars/insane','lists/easy','lists/medium','lists/hard','lists/insane'];
const pools=files.map(json);
pools.push(json('demons').map(d=>[d.id,d.name,d.publisher,0,0,0,'Extreme Demon',10,
 d.stats?.[4]||d.tags?.find(t=>/^(XL|Long|Medium|Short|Tiny|Platformer)$/.test(t))||'']));
const board=[],ids=new Set();
for(const [tier,rows] of pools.entries()){
 const names=new Set(),pool=[];
 for(const [id,title,author,,,,difficulty,,length] of rows){
  const name=title.trim(),key=name.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(!Number.isSafeInteger(id)||!author?.trim()||key.length<3||name.length>28||difficulty!==difficulties[tier]||names.has(key)||ids.has(id))continue;
  names.add(key);ids.add(id);
  const local=existsSync(new URL('../web/assets/shots/'+id+'.webp',import.meta.url));
  pool.push({id,name,creator:author.trim(),difficulty,length:length||'Unknown',...(local?{local:true}:{})});
 }
 if(pool.length<180)throw Error('Insufficient cards for '+difficulties[tier]);
 board.push(...pool.sort((a,b)=>Number(!!b.local)-Number(!!a.local)).slice(0,180));
}
writeFileSync(new URL('../server/guess-levels.json',import.meta.url),'[\n'+board.map(c=>JSON.stringify(c)).join(',\n')+'\n]\n');
console.log(board.length+' picks for '+pools.length+' difficulties');
