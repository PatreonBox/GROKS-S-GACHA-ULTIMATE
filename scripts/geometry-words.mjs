import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {difficulties} from '../web/drop-access.js';
const data=new URL('../web/data/',import.meta.url),entries=new Map(),extras=new Set(),cards=new Map();
const allowed=w=>/^[A-Z]{5}$/.test(w)&&!/(.)\1\1/.test(w)&&!/(FUCK|SHIT|KILLU|BITCH|CUNT|NIGG|NAZI|WHORE|DICKS|PUSSY|TITTY|RAP(E|I)|SLUT|PORN|HENT[A-Z]|SEX|PENIS|HITLR|FAGG|ASSHO|IDIOT|METHS|JIHAD|BOOBS)/.test(w);
function load(rows){
 for(const [id,title,creator,,downloads,,difficulty,,length] of rows){
  if(!difficulties.includes(difficulty))continue;
  const name=title.trim().toUpperCase();
  if(name.replace(/\W/g,'').length>=3&&title.length<=28&&existsSync(new URL('../assets/shots/'+id+'.webp',data)))
   cards.set(id,{id,name:title.trim(),creator:creator.trim(),difficulty,length});
  for(const word of name.split(/[^A-Z]+/))if(allowed(word))extras.add(word);
  for(const [category,word] of [['Level',name],['Creator',creator.trim().toUpperCase()]]){
   if(!allowed(word)||!/[AEIOUY]/.test(word)||!Number.isSafeInteger(id)||!downloads||downloads<1000)continue;
   const old=entries.get(word);
   if(!old||old.downloads<downloads)entries.set(word,{word,category,id,difficulty,downloads});
  }
 }
}
for(const file of readdirSync(data).filter(f=>/^catalog-\d+.gz$/.test(f)).sort())load(JSON.parse(gunzipSync(readFileSync(new URL(file,data)))));
for(const file of readdirSync(new URL('lists/',data)))load(JSON.parse(readFileSync(new URL('lists/'+file,data))));
const answers=[...entries.values()].sort((a,b)=>b.downloads-a.downloads||a.id-b.id).slice(0,3000)
 .map(({word,category,id,difficulty})=>[word,category,id,difficulty]);
if(answers.length<2001)throw Error('Check the catalogue snapshot.');
for(const [word] of answers)extras.delete(word);
const save=(name,data)=>writeFileSync(new URL('../server/'+name+'.json',import.meta.url),JSON.stringify(data)+'\n');
save('word-bank',{answers,extras:[...extras].sort().join(' ')});
load(JSON.parse(readFileSync(new URL('demons.json',data))).map(x=>[x.id,x.name,x.publisher,0,0,0,'Extreme Demon',0,x.tags?.find(t=>/^(XL|Long|Medium|Short)$/.test(t))||'']));
for(const file of readdirSync(new URL('stars/',data)))load(JSON.parse(readFileSync(new URL('stars/'+file,data))));
const board=[...cards.values()].filter(c=>c.difficulty!=='Auto');
save('guess-levels',board);
console.log(answers.length,extras.size,board.length,difficulties.map(d=>board.filter(c=>c.difficulty===d).length));
