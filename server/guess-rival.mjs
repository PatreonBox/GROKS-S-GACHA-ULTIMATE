import {difficulties} from '../web/drop-access.js';

export const rivalId='practice-rival';
const rank=c=>difficulties.indexOf(c.difficulty);
const clean=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');

// Answers depend only on the rival's own card. Unknown properties get Maybe.
export function replyToQuestion(card,raw){
 const text=raw.toLowerCase(),test=condition=>condition?'Yes':'No';
 const tier=[...difficulties].reverse().find(d=>new RegExp('\\b'+d.toLowerCase()+'\\b').test(text));
 const comparison=text.match(/\b(harder than|easier than|above|below|higher than|lower than) (?:an? )?(.+?)(?: level)?[?!., ]*$/);
 if(comparison){
  const n=difficulties.findIndex(d=>clean(comparison[2])===clean(d));
  if(n>=0)return test(/harder|above|higher/.test(comparison[1])?rank(card)>n:rank(card)<n);
  return 'Maybe';
 }
 const attr=/creator|author|publisher/.test(text)?card.creator:card.name;
 if(/vowel/.test(text))return test(/start|begin/.test(text)?/^[aeiou]/.test(clean(attr)):/end/.test(text)?/[aeiou]$/.test(clean(attr)):/[aeiou]/.test(clean(attr)));
 if(/\b(?:number|digit)\b/.test(text))return test(/start|begin/.test(text)?/^\d/.test(attr):/end/.test(text)?/\d$/.test(attr):/\d/.test(attr));
 const prefix=text.match(/(start|begin|end|contain|include)\w*\s+(?:with |the letter |an? (?=[a-z0-9]\b))*(?:["']?)([a-z0-9]+)/);
 if(prefix){
  const a=clean(attr),b=prefix[2];
  return test(prefix[1]==='end'?a.endsWith(b):/contain|include/.test(prefix[1])?a.includes(b):a.startsWith(b));
 }
 const count=text.match(/(?:(more than|longer than|less than|shorter than|at least|exactly) )?(\d+) (letters|characters)/);
 if(count){
  const n=Number(count[2]),m=count[3]==='letters'?clean(attr).length:attr.length;
  return test(!count[1]||count[1]==='exactly'?m===n:count[1]==='at least'?m>=n:/more|longer/.test(count[1])?m>n:m<n);
 }
 const words=text.match(/\b(one|two|three|four|five|\d+) words?\b/);
 if(words)return test(attr.trim().split(/\s+/).length===(Number(words[1])||['','one','two','three','four','five'].indexOf(words[1])));
 if(/multiple words|a space/.test(text))return test(/\s/.test(attr));
 const by=text.match(/(?:by|creator|publisher) (?:is )?([a-z0-9]+)/);
 if(by)return test(clean(card.creator)===by[1]);
 if(card.length==='Unknown'&&/length|tiny|short|medium(?! demon)|long|xl|platformer/.test(text))return 'Maybe';
 const length=text.match(/\b(tiny|short|medium|long|xl|platformer)\b(?! demon)/);
 if(length)return test(card.length.toLowerCase()===length[1]);
 if(tier)return test(card.difficulty===tier);
 if(/\bdemon\b/.test(text))return test(rank(card)>=6);
 return 'Maybe';
}
