import {difficulties} from '../web/drop-access.js';

export const rivalId='practice-rival';
const pick=list=>list[crypto.getRandomValues(new Uint32Array(1))[0]%list.length];
const rank=c=>difficulties.indexOf(c.difficulty);
const clean=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
const wordLength=c=>c.name.trim().length;

// Answers depend only on the rival's own card. Unknown properties get Maybe.
export function replyToQuestion(card,raw){
 const text=raw.toLowerCase(),test=condition=>condition?'Yes':'No';
 const tier=[...difficulties].reverse().find(d=>new RegExp('\\b'+d.toLowerCase()+'\\b').test(text));
 const comparison=text.match(/(harder|easier|above|below|higher|lower) than (.+)/);
 if(comparison){
  const n=difficulties.findIndex(d=>clean(comparison[2])===clean(d));
  if(n>0)return test(/harder|above|higher/.test(comparison[1])?rank(card)>n:rank(card)<n);
 }
 const attr=/creator|author|publisher/.test(text)?card.creator:card.name;
 const prefix=text.match(/(start|begin|end|contain|include)\w*\s+(?:with |the letter )*(?:["']?)([a-z0-9]+)/);
 if(prefix){
  const a=clean(attr),b=prefix[2];
  return test(prefix[1]==='end'?a.endsWith(b):/contain|include/.test(prefix[1])?a.includes(b):a.startsWith(b));
 }
 const count=text.match(/(?:(more than|longer than|less than|shorter than|at least|exactly) )?(\d+) (letters|characters)/);
 if(count){
  const n=Number(count[2]),m=count[3]==='letters'?clean(attr).length:attr.length;
  return test(!count[1]||count[1]==='exactly'?m===n:count[1]==='at least'?m>=n:/more|longer/.test(count[1])?m>n:m<n);
 }
 if(/two words|multiple words|a space/.test(text))return test(/\s/.test(attr));
 if(/number|digit/.test(text))return test(/\d/.test(attr));
 const by=text.match(/(?:by|creator|publisher) (?:is )?([a-z0-9]+)/);
 if(by)return test(clean(card.creator)===by[1]);
 const length=text.match(/\b(tiny|short|medium|long|xl|platformer)\b(?! demon)/);
 if(length)return test(card.length.toLowerCase()===length[1]);
 if(tier)return test(card.difficulty===tier);
 if(/\bdemon\b/.test(text))return test(rank(card)>=6);
 return 'Maybe';
}

// Inference sees only public candidates and the player's replies.
export function rivalMove(cards,memory,difficulty){
 const pool=cards.filter(c=>!memory.excluded.includes(c.id));
 if(!pool.length){memory.excluded=[];pool.push(...cards)}
 const options=[];
 const add=(question,fn)=>{
  const yes=pool.filter(fn).map(c=>c.id);
  if(yes.length&&yes.length<pool.length&&!memory.asked.includes(question))
   options.push({question,yes,size:Math.abs(pool.length-yes.length*2)});
 };
 for(let i=1;i<10;i++)add('Is your card harder than '+difficulties[i]+'?',c=>rank(c)>i);
 for(let i=3;i<=18;i++)add('Does the name have more than '+i+' characters, including spaces?',c=>wordLength(c)>i);
 for(const l of ['XL','Long','Medium','Short'])add('Is its length '+l+'?',c=>c.length===l);
 for(const letter of 'AEIOUSTRNLBCMD')add('Does its name contain the letter '+letter+'?',c=>c.name.toUpperCase().includes(letter));
 options.sort((a,b)=>a.size-b.size);
 const budget={easy:1,normal:2,hard:4}[difficulty];
 if(options.length&&pool.length>2&&memory.asked.length<budget){
  const best=difficulty==='easy'?pick(options):difficulty==='normal'?pick(options.slice(0,6)):options[0];
  memory.asked.push(best.question);memory.partition=best.yes;
  return {question:best.question};
 }
 const id=pick(pool).id;
 memory.excluded.push(id);
 return {id};
}
export function learn(cards,memory,answer){
 if(memory.partition&&answer!=='Maybe'&&answer!=='Time up'){
  for(const c of cards)if(!memory.excluded.includes(c.id)&&memory.partition.includes(c.id)!==(answer==='Yes'))memory.excluded.push(c.id);
 }
 delete memory.partition;
}
