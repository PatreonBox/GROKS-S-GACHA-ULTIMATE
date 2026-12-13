// Offline generator. The server imports the resulting data and needs no system dictionary.
// Usage: node scripts/english-guesses.mjs /usr/share/hunspell/en_US
import {readFileSync,writeFileSync} from 'node:fs';
import {safeWord} from '../server/word-safety.mjs';
const source=process.argv[2]||'/usr/share/hunspell/en_US';
const read=ext=>readFileSync(source+ext,'utf8').split(/\r?\n/);
const rules=new Map();
for(const line of read('.aff')){
 const [type,flag,remove,add,condition]=line.trim().split(/\s+/);
 if(type!=='SFX'||!condition||!/^(?:0|[a-z]+)$/.test(add))continue;
 if(!rules.has(flag))rules.set(flag,[]);
 rules.get(flag).push({strip:remove==='0'?0:remove.length,add:add==='0'?'':add,end:new RegExp(condition+'$')});
}
// Regional spellings, a few common loanwords and useful puzzle guesses absent in en_US.
const words=new Set();
function save(entry){
 const word=entry.toUpperCase();
 if(safeWord(word))words.add(word);
}
for(const line of read('.dic')){
 const [root,flags='']=line.split('/');
 if(!/^[a-z]{1,5}$/.test(root)||flags.includes('!'))continue;
 save(root);
 for(const flag of flags)for(const {strip,add,end} of rules.get(flag)||[]){
  if(end.test(root))save(root.slice(0,root.length-strip)+add);
 }
}
for(const word of 'REBAR ADIEU AUDIO RAISE CRANE SOARE SLATE STARE LEAST GREYS SAVER TYRES METRE LITRE ARMOR FIBRE LABOR HONOR QUEUE COLOR CENTS FLATS CHEER ZEBRA'.split(' '))save(word);
writeFileSync(new URL('../server/english-guesses.json',import.meta.url),JSON.stringify([...words].sort().join(' '))+'\n');
console.log(words.size,'English guesses');
