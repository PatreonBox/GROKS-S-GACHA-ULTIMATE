import {difficulties} from '../web/drop-access.js';

export const rivalId='practice-rival';
const answer=condition=>condition?'Yes':'No';
const fold=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'");
const clean=value=>fold(value).replace(/[^\p{L}\p{N}]/gu,'');
const words=value=>fold(value).replace(/[‐‑‒–—−]/g,'-').replace(/\s+/g,' ').trim().replace(/[?!.]+$/,'').trim();
const tierNames=[
 ['auto','automatic'],['easy','ez'],['normal','norm'],['hard'],['harder'],['insane','ins'],
 ['easy demon','ez demon','e demon','ezd','ed'],['medium demon','med demon','m demon','md'],['hard demon','h demon','hd'],
 ['insane demon','ins demon','i demon','id'],['extreme demon','extreme','ext demon','ext','ex','ex demon','x demon','exd','xd']
];
const aliases=new Map(tierNames.flatMap((names,i)=>names.map(name=>[clean(name),i])));
const firstDemon=difficulties.indexOf('Easy Demon');
// Long matches take precedence over their components (Hard Demon vs Hard).
const tierPattern=tierNames.flat().sort((a,b)=>b.length-a.length).map(s=>s.replace(' ','[ -]*')).join('|');
const tierToken=new RegExp('\\b('+tierPattern+'|demon)s?\\b','g');
const tierRange=/^\s*(?:-|~|to|through|thru|up to|until|\.\.)\s*(?:an?\s+)?$/;
const alternatives=/^\s*(?:,?\s*(?:or|and)|[,/|])\s*(?:an?\s+)?$/;

// Only exempt complete difficulty expressions from the board's named-guess filter.
export function isDifficultyClue(value){
 const text=words(value),parts=[...text.matchAll(tierToken)];
 return parts.length>0&&parts[0].index===0&&parts.at(-1).index+parts.at(-1)[0].length===text.length&&
  parts.slice(1).every((part,i)=>{
   const gap=text.slice(parts[i].index+parts[i][0].length,part.index);
   return tierRange.test(gap)||alternatives.test(gap);
  });
}
function difficultyAnswer(card,text){
 const matches=[...text.matchAll(tierToken)];
 if(!matches.length)return;
 const actual=difficulties.indexOf(card.difficulty);
 if(actual<0)return 'Maybe';
 const [first,second]=matches;
 const tier=part=>aliases.get(clean(part[1]));
 const matchesTier=part=>tier(part)===undefined?actual>=firstDemon:actual===tier(part);
 const prefix=text.slice(0,first.index),suffix=text.slice(first.index+first[0].length);
 const negated=/\b(?:not|non|isn't|isnt)\b/.test(prefix);
 const test=ok=>answer(negated?!ok:ok);
 if(second){
  const gap=text.slice(first.index+first[0].length,second.index);
  if(tierRange.test(gap)||(/\bbetween\b/.test(prefix)&&/^\s*and\s+(?:an?\s+)?$/.test(gap))){
   const a=tier(first),b=tier(second);
   if(a===undefined||b===undefined)return 'Maybe';
   return test(actual>=Math.min(a,b)&&actual<=Math.max(a,b));
  }
  if(alternatives.test(gap)&&!(/^(?:or|and)$/.test(gap.trim())&&second[1]==='harder'))
   return test(matches.some(matchesTier));
 }
 // In "harder than an extreme", Harder is an operator, not a bound.
 const comparison=text.match(/\b(harder than|easier than|higher than|lower than|above|below|over|under|at least|at most|up to)\s+(?:(?:an?|the)\s+)?/);
 if(comparison){
  const target=matches.find(part=>part.index===comparison.index+comparison[0].length);
  const bound=target&&tier(target);
  if(bound===undefined)return 'Maybe';
  if(comparison[1]==='at least')return test(actual>=bound);
  if(/at most|up to/.test(comparison[1]))return test(actual<=bound);
  return test(/harder|higher|above|over/.test(comparison[1])?actual>bound:actual<bound);
 }
 if(tier(first)!==undefined){
  if(/^\s*(?:\+|(?:or|and) (?:above|higher|harder|up)\b)/.test(suffix))return test(actual>=tier(first));
  if(/^\s*(?:or|and) (?:below|lower|easier|down)\b/.test(suffix))return test(actual<=tier(first));
 }
 return test(matchesTier(first));
}

const numbers=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
function nameAnswer(value,text){
 if(!value||/^(?:anonymous|unknown|unlisted)$/i.test(value))return 'Maybe';
 const name=clean(value);
 const count=text.match(/\b(?:(more than|longer than|less than|fewer than|shorter than|at least|at most|exactly) )?(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)[ -]+(letters?|characters?|words?|digits?|numbers?)\b/);
 if(count){
  const limit=Number.isNaN(Number(count[2]))?numbers.indexOf(count[2]):Number(count[2]);
  const size=count[3].startsWith('word')?value.trim().split(/\s+/u).length:
   count[3].startsWith('character')?[...value].length:[...name].filter(c=>count[3].startsWith('letter')?/\p{L}/u.test(c):/\d/.test(c)).length;
  return answer(/more|longer/.test(count[1])?size>limit:/less|fewer|shorter/.test(count[1])?size<limit:
   count[1]==='at least'?size>=limit:count[1]==='at most'?size<=limit:size===limit);
 }
 if(/\b(?:multiple words|(?:a|any) spaces?|spaces)\b/.test(text))return answer(/\s/.test(value));
 const start=/\b(?:starts?|starting|begins?|beginning)\b|\bfirst (?:letter|character)\b/.test(text);
 const end=/\b(?:ends?|ending)\b|\blast (?:letter|character)\b/.test(text);
 const part=start?name[0]:end?name.at(-1):name;
 if(/\bvowels?\b/.test(text))return answer(/[aeiou]/.test(part));
 if(/\b(?:numbers?|digits?)\b(?!\s+\d)/.test(text))return answer(/\d/.test(part));
 const fragment=text.match(/\b(?:starts?|starting|begins?|beginning|ends?|ending|contains?|includes?|has|have|(?:first|last) (?:letter|character))\s+(.+)$/);
 if(fragment){
  const query=fragment[1]
   .replace(/^of (?:the |its )?(?:creator|publisher|author|level|name)(?:'s? name| name)? /,'')
   .replace(/^(?:with|in|is) /,'').replace(/^(?:(?:the|a) )?(?:letter|word|number) /,'')
   .replace(/^an? (?=[a-z0-9]\b)/,'')
   .replace(/ (?:in (?:it|(?:(?:the|their|its) )?name)|as (?:its|the) (?:first|last) letter)$/,'');
  const options=query.split(/\s+or\s+/).map(clean).filter(Boolean);
  if(options.length)return answer(options.some(clue=>start?name.startsWith(clue):end?name.endsWith(clue):name.includes(clue)));
 }
 return 'Maybe';
}
function creatorGuess(text){
 // Keep the entire name. Creators can have spaces, digits, punctuation or tier names.
 const by=text.match(/\bby\s+(.+)$/);
 if(by)return by[1];
 const did=text.match(/^(?:did|does|has)\s+(.+?)\s+(?:make|create|publish|build|made|created|published|built)\b/);
 if(did)return did[1];
 if(/\b(?:first|last) (?:letter|character) of\b/.test(text))return;
 const before=text.match(/^(?:is |was )?(.+?)\s+(?:is )?(?:the |its |this level's )?(?:creator|publisher|author|maker)$/);
 if(before&&!/^(?:is|was|the|its|who|who is|what is|does the)$/i.test(before[1]))return before[1];
 return text.match(/\b(?:creator|publisher|author|maker)(?:'s|s)?(?: (?:user)?name)?(?:\s*[:=]\s*|\s+(?:(?:is|named|called)\s+)?)(.+)$/)?.[1];
}

// Answers depend only on the rival's own card. Unknown properties get Maybe.
export function replyToQuestion(card,raw){
 const text=words(raw);
 if(!card||!text)return 'Maybe';
 const by=creatorGuess(text);
 const creator=/\b(?:creator|author|publisher|maker)s?\b/.test(text);
 if(by&&!/^(?:(?:start|begin|end|contain|include)s?|starting|beginning|ending|have|has|first|last|longer|shorter|more|less|at least|at most|exactly)\b|^\d+ (?:letters|words|characters|digits)\b/.test(by)){
  if(!card.creator||/^(?:unknown|anonymous|unlisted)$/i.test(card.creator))return 'Maybe';
  return answer(by.split(/\s+or\s+/).some(name=>clean(name)===clean(card.creator)));
 }
 if(creator)return nameAnswer(card.creator,text);
 if(/\bid\b/.test(text)&&/\b(?:digits?|numbers?|contains?|includes?)\b/.test(text))return nameAnswer(card.id?String(card.id):null,text);
 const id=text.match(/\b(?:level\s*)?id\s*(?:is\s+)?(?:(over|under|greater than|more than|less than|above|below|higher than|lower than|starts? with|begins? with|ends? with|[<>])\s*)?#?([\d,]+)\b/);
 if(id){
  if(!card.id)return 'Maybe';
  const [,op,rawDigits]=id,digits=rawDigits.replaceAll(',','');
  if(op?.endsWith('with'))return answer(op.startsWith('end')?String(card.id).endsWith(digits):String(card.id).startsWith(digits));
  if(!op)return answer(card.id===Number(digits));
  return answer(/over|greater|more|above|higher|>/.test(op)?card.id>Number(digits):card.id<Number(digits));
 }
 if(/\bid\b/.test(text)&&/start|begin|end/.test(text))return nameAnswer(card.id?String(card.id):null,text);
 const top=text.match(/\btop\s*#?\s*([0-9,]+)\s*(\+|or worse|or lower|or below)?/);
 if(top&&/\d/.test(top[1])){
  if(!card.position)return 'Maybe';
  const limit=Number(top[1].replaceAll(',',''));
  return answer(top[2]?card.position>=limit:card.position<=limit);
 }
 const order=text.match(/\b(above|below|higher than|lower than|ranked|rank)\s*#?\s*(\d+)/);
 if(order){
  if(!card.position)return 'Maybe';
  const n=Number(order[2]);
  return answer(/above|higher/.test(order[1])?card.position<n:/below|lower/.test(order[1])?card.position>n:card.position===n);
 }
 if(/\b(?:vowels?|numbers?|digits?|letters?|characters?|words?|spaces?|starts?|starting|begins?|beginning|ends?|ending|contains?|includes?|have|has)\b/.test(text))
  return nameAnswer(card.name,text);
 const grade=difficultyAnswer(card,text);
 if(grade)return grade;
 const length=text.match(/\b(tiny|short|medium|long|xl|extra long|platformer|plat)\b/);
 if(length){
  if(!card.length||/^(?:unknown|unlisted)$/i.test(card.length))return 'Maybe';
  const target=length[1]==='plat'?'platformer':length[1]==='extra long'?'xl':length[1];
  return answer(card.length.toLowerCase()===target);
 }
 return 'Maybe';
}
