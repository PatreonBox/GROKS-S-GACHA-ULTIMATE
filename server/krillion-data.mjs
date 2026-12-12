// Lists are built on the server from the same GD catalog as the cards.
const norm=text=>text.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]/gu,'');
const banks=new WeakMap();
export function questionBank(read){
 if(!banks.has(read))banks.set(read,build(read).catch(e=>{banks.delete(read);throw e}));
 return banks.get(read);
}
async function build(read){
 const [extreme,easy,medium,hard,insane,...stars]=await Promise.all([
  '/data/demons.json',...['easy','medium','hard','insane'].map(k=>'/data/lists/'+k+'.json'),
  ...['easy','normal','hard','harder','insane'].map(k=>'/data/stars/'+k+'.json')
 ].map(path=>read(path)));
 const sort=rows=>rows.slice().sort((a,b)=>(b[4]||0)-(a[4]||0));
 const titles=rows=>sort(rows).map(r=>r[1]);
 const ranked=extreme.slice().sort((a,b)=>(b.stats?.[1]||0)-(a.stats?.[1]||0));
 const extremes=ranked.map(r=>r.name),tag=t=>ranked.filter(r=>r.tags?.includes(t)).map(r=>r.name);
 const all=sort([...stars.flat(),...easy,...medium,...hard,...insane,...ranked.map(r=>[r.id,r.name,r.publisher,0,r.stats?.[1]])]);
 const questions=new Map();
 function add(id,level,topic,text,answers,aliases={}){
  const names=new Map();
  for(const raw of answers){
   if(!raw||raw.length>64)continue;
   const key=norm(raw);
   if(key&&!names.has(key))names.set(key,raw.trim());
  }
  const keys=[...names.keys()];
  const weights=keys.map((_,i)=>1/Math.pow(i+1,1.12)),sum=weights.reduce((a,b)=>a+b,0);
  const index=new Map(keys.map((k,i)=>[k,i]));
  for(const [raw,canonical] of Object.entries(aliases))if(names.has(norm(canonical)))index.set(norm(raw),index.get(norm(canonical)));
  if(keys.length<3)throw Error('GDKrillion catalog missing '+topic);
  questions.set(id,{id,level,topic,text,keys,names,index,prior:weights.map(n=>n/sum)});
 }
 const main=['Stereo Madness','Back on Track','Polargeist','Clubstep','Deadlocked','Theory of Everything 2','Dash','Fingerdash','Jumper','Cycles','Electroman Adventures','Time Machine','Blast Processing','Theory of Everything','Clutterfunk','Hexagon Force','Dry Out',"Can't Let Go",'Base After Base','xStep','Geometrical Dominator','Electrodynamix'];
 const aliases={toe:'Theory of Everything',toe2:'Theory of Everything 2',geodominator:'Geometrical Dominator'};
 add('main','Easy','Main levels','Name a classic main level in Geometry Dash.',main,aliases);
 add('forms','Easy','Game modes','Name a player form you can enter in GD.',['Cube','Ship','Wave','Ball','UFO','Robot','Spider','Swing'],{swingcopter:'Swing',dart:'Wave'});
 add('faces','Easy','Difficulty faces','Name a GD difficulty face. Demon tiers count.',['Extreme Demon','Easy','Hard','Normal','Insane','Harder','Easy Demon','Hard Demon','Medium Demon','Insane Demon','Auto','Unrated','Demon'],{na:'Unrated'});
 add('orbs','Easy','Jump rings','Name a color of a GD jump orb or dash orb.',['Yellow','Blue','Pink','Green','Red','Black','Purple'],{magenta:'Pink',violet:'Purple'});
 add('tower','Easy','One word','Name a main level with a one-word title.',main.filter(t=>!t.includes(' ')));
 add('icons','Easy','Icon kit','Name a form, trail or effect category you can customize in the GD icon kit.',['Cube','Ship','Wave','Ball','UFO','Robot','Spider','Swing','Jetpack','Trail','Death Effect','Ship Fire'],{swingcopter:'Swing',shiptrail:'Ship Fire',deatheffects:'Death Effect',trails:'Trail'});
 const catalogDemons=sort([...easy,...medium,...hard,...insane,...ranked.map(r=>[r.id,r.name,r.publisher,0,r.stats?.[1]])]);
 add('anydemon','Easy','Demon hunt','Name a Demon in the GD Kingdom level catalog.',['Clubstep','Deadlocked','Theory of Everything 2',...catalogDemons.map(r=>r[1])],aliases);
 add('extremes','Normal','Red zone','Name an Extreme Demon from the catalog.',extremes);
 add('creator','Normal','Creator spotlight','Name a creator credited as a level publisher in the catalog.',['RobTop',...all.map(r=>r[2])],{robtopgames:'RobTop'});
 add('easy','Normal','First clears','Name an Easy Demon in the catalog.',titles(easy));
 add('star','Normal','Star road','Name a rated Easy, Normal or Hard level in the card catalog.',titles(stars.slice(0,3).flat()));
 add('circle','Normal','Around the circle','Name a catalog level with “circle” somewhere in its title.',all.map(r=>r[1]).filter(t=>/circle/i.test(t)));
 add('initial','Normal','Letter race','Name a catalog level whose title begins with S.',all.map(r=>r[1]).filter(t=>/^s/i.test(t)));
 add('shards','Normal','Power shards','Name a shard type from the GD Paths.',['Fire','Ice','Poison','Shadow','Lava','Earth','Blood','Metal','Light','Soul']);
 add('medium','Hard','Next steps','Name a Medium Demon from the catalog.',titles(medium));
 add('hard','Hard','Hard Demons','Name a Hard Demon from the catalog.',titles(hard));
 add('insane','Hard','Almost extreme','Name an Insane Demon from the catalog.',titles(insane));
 add('wave','Hard','Wave control','Name an Extreme Demon tagged Wave in GD Kingdom’s list.',tag('Wave'));
 add('ship','Hard','Flight school','Name an Extreme Demon tagged Ship in GD Kingdom’s list.',tag('Ship'));
 add('memory','Hard','Memory lane','Name an Extreme Demon tagged Memory in GD Kingdom’s list.',tag('Memory'));
 return questions;
}

// Exactly one edit or adjacent transposition. No completions, short guesses,
// changes to digits, ambiguous corrections or feedback before the reveal.
function close(a,b){
 if(Math.abs(a.length-b.length)>1||a[0]!==b[0]||a.replace(/\D/g,'')!==b.replace(/\D/g,''))return false;
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
 return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
export function matchAnswer(q,input){
 const value=norm(input);
 if(q.index.has(value))return {key:q.keys[q.index.get(value)],corrected:false};
 if(value.length<5||value.length>64)return null;
 let key;
 for(const word of q.keys){
  if(word.length<5||!close(value,word))continue;
  if(key)return null;
  key=word;
 }
 return key?{key,corrected:true}:null;
}
export function median(values){
 const sorted=[...values].sort((a,b)=>a-b),n=sorted.length;
 return n?(sorted[(n-1)>>1]+sorted[n>>1])/2:null;
}
export function scoreAnswer(q,entry,histogram,samples){
 if(!entry)return {name:'Miss',distance:0};
 const {key,corrected}=entry,i=q.index.get(key),n=q.keys.length,prior=q.prior[i];
 const rank=.68*Math.log(i+1)/Math.log(n)+.32*i/(n-1);
 const max=n<12?76:n<30?92:100;
 // Smooth the observed frequency so a single response among 10,000 titles
 // cannot push the next player's jump all the way down to 1 ft.
 const relative=((histogram.get(key)||0)+prior*50+1)/((samples+50)*prior+1);
 const distance=Math.max(1,Math.min(corrected?Math.min(99,max):max,Math.round(9+(max-9)*rank-9*Math.log2(relative))));
 return {key,name:q.names.get(key),corrected,distance};
}
export const describe=q=>({id:q.id,level:q.level,topic:q.topic,text:q.text});
