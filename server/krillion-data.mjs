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
 const aliases={toe:'Theory of Everything',toe2:'Theory of Everything 2',geodominator:'Geometrical Dominator',electroman:'Electroman Adventures'};
 const robtopDemons=['Clubstep','Deadlocked','Theory of Everything 2'];
 const forms=['Cube','Ship','Wave','Ball','UFO','Robot','Spider','Swing'];
 const formAliases={swingcopter:'Swing',dart:'Wave',rocket:'Ship',swingcopters:'Swing'};
 const catalogDemons=sort([...easy,...medium,...hard,...insane,...ranked.map(r=>[r.id,r.name,r.publisher,0,r.stats?.[1]])]);
 const demons=[...robtopDemons,...catalogDemons.map(r=>r[1])];
 const levels=[...main,...all.map(r=>r[1])];
 const levelMatch=regex=>levels.filter(t=>regex.test(t));
 const mainArtists=['Waterflame','DJVI','ForeverBound','DJ-Nate','F-777','MDK','Step'];
 const artists={nate:'DJ-Nate',djforeverbound:'ForeverBound'};
 const currency=['Stars','Diamonds','Mana Orbs','Secret Coins','User Coins','Moons','Demon Keys','Shards','Diamond Shards','Fire Shard','Ice Shard','Poison Shard','Shadow Shard','Lava Shard','Earth Shard','Blood Shard','Metal Shard','Light Shard','Soul Shard'];
 const currencyAliases={star:'Stars',diamond:'Diamonds',orbs:'Mana Orbs',manaorb:'Mana Orbs',orb:'Mana Orbs',goldcoin:'Secret Coins',goldcoins:'Secret Coins',secretcoin:'Secret Coins',usercoin:'User Coins',silvercoins:'User Coins',silvercoin:'User Coins',moon:'Moons',demonkey:'Demon Keys',key:'Demon Keys',keys:'Demon Keys',shard:'Shards',shardsofpower:'Shards',...Object.fromEntries(currency.filter(t=>t.endsWith(' Shard')||t.endsWith(' Shards')).map(t=>[t.endsWith('s')?t.slice(0,-1):t+'s',t]))};
 const colors=['Red','Blue','Green','Black','White','Yellow','Purple','Pink','Orange','Cyan','Gold','Gray','Grey','Violet','Silver','Crimson','Azure','Scarlet','Turquoise','Indigo','Teal','Magenta','Brown','Lime','Lavender','Maroon','Aqua','Emerald','Amber','Rainbow'];
 const firstTen=['Stereo Madness','Back on Track','Polargeist','Dry Out','Base After Base',"Can't Let Go",'Jumper','Time Machine','Cycles','xStep'];
 const paths=['Fire','Ice','Poison','Shadow','Lava','Earth','Blood','Metal','Light','Soul'];
 const spinoffs=['The Seven Seas','Viking Arena','Airborne Robots','Press Start','Nock Em','Power Trip'];
 add('main','Easy','Main levels','Name one of RobTop’s classic levels.',main,aliases);
 add('forms','Easy','Gamemodes','Name a gamemode in classic Geometry Dash.',forms,formAliases);
 add('faces','Easy','Difficulty faces','Name a difficulty in Geometry Dash. Demon tiers count too.',['Extreme Demon','Easy','Hard','Normal','Insane','Harder','Easy Demon','Hard Demon','Medium Demon','Insane Demon','Auto','Unrated','Demon'],{na:'Unrated',notrated:'Unrated'});
 add('orbs','Easy','Jump rings','What color can a jump orb or dash orb be?',['Yellow','Blue','Pink','Green','Red','Black','Purple'],{magenta:'Pink',violet:'Purple'});
 add('tower','Easy','One word','Name a classic RobTop level with a one-word title.',main.filter(t=>!t.includes(' ')));
 add('icons','Easy','Icon kit','Name a category you can customize in the icon kit.',[...forms,'Jetpack','Trail','Death Effect','Ship Fire','Glow','Color 1','Color 2'],{...formAliases,shiptrail:'Ship Fire',deatheffects:'Death Effect',trails:'Trail',primarycolor:'Color 1',secondarycolor:'Color 2',glowcolor:'Glow'});
 add('anydemon','Easy','Demon hunt','Name any Demon level.',demons,aliases);
 add('early','Easy','First steps','Name one of the first ten main levels.',firstTen);
 add('late','Easy','After xStep','Name a classic main level that comes after xStep.',main.filter(t=>!firstTen.includes(t)),aliases);
 add('treasure','Easy','Treasure room','Name a currency, coin, key or shard you can collect in GD.',currency,currencyAliases);
 add('mainMusic','Easy','Soundtrack','Name an artist behind a classic main level song.',mainArtists,artists);
 add('twoWords','Easy','Double take','Name a classic main level with a two-word title.',main.filter(t=>t.split(' ').length===2),aliases);
 add('spin','Easy','Spin-offs','Name a level from GD Meltdown or GD SubZero.',spinoffs,{sevenseas:'The Seven Seas'});
 add('world','Easy','World tour','Name a level from Geometry Dash World.',['Payload','Beast Mode','Machina','Years','Frontlines','Space Pirates','Striker','Embers','Round 1','Monster Dance Off'],{roundone:'Round 1'});
 add('arcade','Easy','Home turf','Name a course in GD Kingdom’s Geometry Dash category.',['Tidal Wave','Bloodbath','LIMBO','B'],{tw:'Tidal Wave',bb:'Bloodbath'});
 add('soundCheck','Easy','Sound check','Name a classic main level with a song by Waterflame.',['Jumper','Time Machine','Clutterfunk','Electroman Adventures','Hexagon Force','Blast Processing','Geometrical Dominator'],aliases);
 add('extremes','Normal','Red zone','Name an Extreme Demon.',extremes);
 add('creator','Normal','Creator spotlight','Name a GD level creator or publisher.',['RobTop',...all.map(r=>r[2])],{robtopgames:'RobTop'});
 add('easy','Normal','First clears','Name an Easy Demon.',titles(easy));
 add('star','Normal','Star road','Name a community level rated Easy, Normal or Hard.',titles(stars.slice(0,3).flat()));
 add('circle','Normal','Full circle','Name a level with “circle” in the title.',levelMatch(/circle/i));
 add('initial','Normal','Letter race','Name a level that starts with S.',levelMatch(/^s/i),aliases);
 add('shards','Normal','Power shards','Name a Path you can unlock in GD.',paths,Object.fromEntries(paths.flatMap(t=>[['pathof'+t,t],[t+'shard',t],[t+'shards',t],[t+'path',t]])));
 add('number','Normal','Digits','Name a level with a number in its title. Use digits.',levelMatch(/[0-9]/),aliases);
 add('colors','Normal','Color splash','Name a level with a color in its title.',levels.filter(t=>colors.some(c=>t.toLowerCase().includes(c.toLowerCase()))));
 add('speed','Normal','Full speed','Name a level with “speed”, “fast” or “rush” in its title.',levelMatch(/speed|fast|rush/i));
 add('sky','Normal','In the sky','Name a level with “sky”, “star” or “moon” in its title.',levelMatch(/sky|star|moon/i));
 add('fireIce','Normal','Hot and cold','Name a level with “fire” or “ice” in its title.',levelMatch(/fire|ice/i));
 add('ocean','Normal','Surf’s up','Name a level with “wave”, “sea” or “water” in its title.',levelMatch(/wave|sea|water/i));
 add('oneWordDemon','Normal','Solo act','Name a Demon with a one-word title.',demons.filter(t=>!/\s/.test(t)));
 add('short','Normal','Short and sweet','Name a level with a title of four letters or fewer.',levels.filter(t=>/^[a-z]{1,4}$/i.test(t)));
 add('medium','Hard','Next steps','Name a Medium Demon.',titles(medium));
 add('hard','Hard','Hard Demons','Name a Hard Demon.',titles(hard));
 add('insane','Hard','Almost extreme','Name an Insane Demon.',titles(insane));
 add('wave','Hard','Wave control','Name an Extreme Demon known for its wave gameplay.',tag('Wave'));
 add('ship','Hard','Flight school','Name an Extreme Demon known for its ship gameplay.',tag('Ship'));
 add('memory','Hard','Memory lane','Name a memory-based Extreme Demon.',tag('Memory'));
 add('dual','Hard','Double trouble','Name an Extreme Demon with dual or two-player gameplay.',[...tag('Duals'),...tag('2P')]);
 add('marathon','Hard','Marathon','Name an Extreme Demon rated XL or longer.',[...tag('XL'),...tag('XXL'),...tag('XXL+')]);
 add('ancient','Hard','Old school','Name an Extreme Demon from update 1.9 or 2.0.',[...tag('1.9'),...tag('2.0')]);
 add('extremeCreator','Hard','Behind the Demon','Name the publisher of an Extreme Demon.',ranked.map(r=>r.publisher));
 add('starDemon','Hard','Crowd favorites','Name a community Demon with over 10 million downloads.',catalogDemons.filter(row=>row[4]>10000000).map(row=>row[1]));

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
