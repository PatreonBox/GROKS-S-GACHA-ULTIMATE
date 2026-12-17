import {arenaAttackScenes} from './arena-move-catalog.js';
import {lowDetail} from './render-quality.js';

// 8 x 8 crops of the supplied GJ particle sheet. Keep the source frame
// numbers here so an effect can be tuned against the original artwork.
const tiles=[
 0,1,2,3,4,5,6,7,8,9,13,14,19,26,27,30,
 34,36,37,38,39,41,42,70,71,72,74,75,78,80,86,88,
 91,92,95,102,103,106,107,115,118,119,120,124,130,135,143,151,
 152,154,156,166,170,174,175,176,177,185,187,189,191,200,214,215
];
const cells=new Map(tiles.map((id,i)=>[id,[i%8*80,Math.floor(i/8)*80]]));
const turn=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n));
// Level ID → trajectory, central stamp, debris. Pair each of the first
// 105 attacks and the Impossible set with the action of its own move.
const finishes=new Map([
 [149992717,['break',191,5]],   // GRIEF: cracked retry frames
 [148598469,['jaws',118,214]],
 [127323087,['drop',92,143]],
 [119544028,['pull',39,74]],
 [119550490,['break',177,13]],
 [126242564,['embers',30,26]], // Flamewall
 [86407629,['spray',120,75]],  // Tidal Wave
 [142896409,['rail',91,135]],  // Green Bullet
 [133175713,['bounce',95,2]],
 [144988390,['snow',14,166]],
 [109780665,['pull',92,0]],
 [117692518,['break',200,143]],
 [110816181,['grid',130,5]],
 [135661111,['spray',38,124]],
 [116174063,['drop',119,214]],
 [62912799,['zigzag',74,8]],
 [138781722,['cut',72,70]],
 [127997391,['pull',191,152]],
 [4125776,['jaws',36,3]],
 [134942736,['orbit',174,102]],
 [138704906,['spray',39,75]],
 [114283297,['orbit',156,4]],
 [112313819,['lock',37,154]],
 [120012581,['orbit',187,34]],
 [89496627,['embers',92,5]],
 [145709435,['grid',175,0]],
 [73667628,['jaws',39,214]],
 [144560194,['bounce',176,7]],
 [110815379,['echo',107,152]],
 [107805281,['cut',103,214]],
 [49896559,['pull',107,34]],
 [91351939,['echo',39,7]],
 [86018142,['cut',70,19]],
 [141052363,['embers',166,41]],
 [110534288,['bounce',143,0]],
 [130891319,['split',37,2]],
 [93917076,['zigzag',175,151]],
 [48991380,['cut',74,154]],
 [27690100,['rail',115,75]],
 [113599729,['grid',92,13]],
 [87665224,['orbit',189,166]],
 [130327668,['pull',174,4]],
 [93091893,['split',102,7]],
 [134541844,['rail',42,27]],
 [135148907,['rail',86,13]],
 [114281093,['break',176,14]],
 [76962930,['echo',187,103]],
 [113045735,['drop',200,1]],
 [136396693,['zigzag',37,135]],
 [113959291,['lock',92,154]],
 [95851008,['spray',37,124]],
 [113322063,['grid',151,71]],
 [120289520,['snow',88,14]],
 [75206202,['drop',170,26]],
 [49072489,['orbit',41,9]],
 [113443235,['embers',215,34]],
 [144012996,['split',86,4]],
 [143718114,['grid',37,130]],
 [109439644,['snow',177,14]],
 [143757358,['embers',130,19]],
 [131599104,['zigzag',71,151]],
 [115077305,['snow',80,19]],
 [126571887,['orbit',187,26]],
 [99703915,['break',74,7]],
 [85133223,['spray',176,2]],
 [136981369,['lock',91,6]],
 [89414220,['pull',38,75]],
 [96314787,['jaws',72,70]],
 [81139702,['echo',156,152]],
 [94359172,['embers',38,119]],
 [90477539,['drop',88,5]],
 [125317359,['echo',185,19]],
 [83244159,['orbit',191,9]],
 [114990369,['rail',39,152]],
 [120255728,['lock',200,154]],
 [89187968,['cut',78,13]],
 [139508889,['pull',156,37]],
 [143523624,['rail',115,152]],
 [113220284,['spray',185,124]],
 [90390075,['embers',174,26]],
 [104232191,['rail',200,215]],
 [86084399,['orbit',95,154]], // LIMBO
 [62556400,['split',74,154]],
 [113256247,['drop',177,143]],
 [94969889,['embers',106,13]],
 [82544060,['split',72,135]],
 [131497860,['break',175,166]],
 [128093374,['zigzag',80,3]],
 [81011195,['bounce',115,1]],
 [119689515,['orbit',107,156]],
 [115860808,['echo',86,19]],
 [114999625,['lock',95,6]],
 [93339534,['cut',103,143]],
 [95719795,['pull',120,34]],
 [95998005,['grid',175,151]],
 [110500920,['cut',80,75]],
 [95049815,['zigzag',86,151]],
 [105593215,['rail',74,34]],
 [82249742,['pull',176,152]],
 [122941596,['spray',30,26]],
 [108708033,['pull',174,7]],
 [96083028,['orbit',91,27]],
 [133489881,['rail',185,19]],
 [93340783,['lock',176,143]],
 [103925676,['lock',91,37]],
 [2100000001,['grid',92,8]],
 [2100000002,['zigzag',130,151]],
 [2100000003,['jaws',200,143]],
 [2100000004,['jaws',187,214]],
 [2100000005,['bounce',107,7]],
 [2100000006,['pull',177,6]],
 [2100000007,['rail',80,75]],
 [2100000008,['split',115,151]],
 [2100000009,['orbit',174,9]],
 [2100000010,['break',86,143]]
]);
const paths={wave:'spray',magma:'embers',bullet:'rail',abyss:'pull',crystal:'break',prism:'snow',portal:'lock',
 lunar:'orbit',gear:'drop',thorns:'jaws',saw:'orbit',scythe:'cut',comet:'rail',echo:'echo',eye:'lock',
 orb:'bounce',pulse:'echo',storm:'zigzag',blood:'cut',chalk:'grid',meteor:'drop',halo:'orbit',shield:'lock'};
const motifs={
 spray:[[38,120,185,115],[75,124,2,7]],embers:[[30,118,170,119],[26,27,3,13]],
 rail:[[91,80,78,74,88],[135,27,8,151,70,166]],pull:[[39,107,156,176,189],[152,7,5,6,74,34,13]],
 break:[[177,175,191,36],[13,166,8,3]],snow:[[14,177,86,42,166],[14,4,9,27,13,41]],
 lock:[[91,92,37,95,176,130,74],[154,6,5,143,7,13,8,135]],orbit:[[107,187,174,102,189,200,95],[9,4,41,102,1,2,27,6]],
 drop:[[119,200,88,36,177,118,170],[143,1,0,3,5,214,26]],jaws:[[36,118,187,92],[214,3,8,34]],
 cut:[[70,72,78,103,80],[70,3,75,13,27,102]],echo:[[95,185,174,176,107,170],[7,19,6,166,152,9]],
 bounce:[[115,176,185],[2,1,7,143]],zigzag:[[71,175,151,130,86],[151,8,71,27,3]],
 grid:[[130,92,143],[0,5,1,6]],split:[[72,74,80],[135,8,9]]
};
function variant(path,index){
 const [cores,fragments]=motifs[path];
 return [path,cores[index%cores.length],fragments[Math.floor(index/cores.length)%fragments.length]];
}
// Distribute the rest within their attack family without repeating a
// combination. No battle RNG or draw order is involved.
const used=new Set([...finishes.values()].map(String));
for(const [id,scene] of arenaAttackScenes){
 if(finishes.has(id))continue;
 const path=paths[scene.art]||'break', [cores,bits]=motifs[path];
 let i=0,choice;
 do{choice=variant(path,id+i++)}while(used.has(String(choice))&&i<cores.length*bits.length);
 finishes.set(id,choice);used.add(String(choice));
}
export function attackFinish(id,art){
 return finishes.get(id)||variant(paths[art]||'break',Math.abs(id||0));
}
let atlas;
const cache=new Map();
export function prepareAttackParticles(){
 if(atlas)return;
 atlas=new Image();
 atlas.decoding='async';atlas.onerror=()=>{atlas=null};
 atlas.src='/army-art/impact-stamps.webp';
 atlas.decode?.().catch(()=>{});
}
function stamp(frame,color){
 const key=frame+color;
 if(cache.has(key))return cache.get(key);
 const tile=document.createElement('canvas'),[sx,sy]=cells.get(frame);
 tile.width=tile.height=80;
 const ctx=tile.getContext('2d');
 ctx.drawImage(atlas,sx,sy,80,80,0,0,80,80);
 ctx.globalCompositeOperation='source-in';
 ctx.fillStyle=color;ctx.fillRect(0,0,80,80);
 if(cache.size>=128)cache.delete(cache.keys().next().value);
 cache.set(key,tile);
 return tile;
}
function sprite(ctx,tile,x,y,size,angle,alpha){
 if(alpha<=0||size<1)return;
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate(angle);
 ctx.drawImage(tile,-size/2,-size/2,size,size);ctx.restore();
}
export function paintAttackFinish(ctx,item,t){
 if(!atlas?.naturalWidth||t<0||t>=1)return;
 const {x,y,angle,size,heavy,ink,finish:[path,core,shard]}=item;
 const dir=Math.cos(angle)<0?-1:1;
 const reach=size*(heavy?1.05:1.32),ease=1-(1-t)**3;
 const n=lowDetail()?4:heavy?12:8;
 const debris=stamp(shard,ink),light=stamp(shard,'#ffffff');
 ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
 const spin=path==='pull'?-1.5:path==='orbit'?1.8:path==='cut'?dir*.65:0;
 sprite(ctx,stamp(core,ink),0,0,reach*(.5+ease*1.28),spin*ease,.85*(1-t)**1.7);
 if(t<.25)sprite(ctx,stamp(27,'#ffffff'),0,0,reach*(.82+t),angle,.78*(1-4*t));
 for(let i=0;i<n;i++){
  const sign=i%2?1:-1,u=(i+.5)/n,v=((i*7+core)%11)/10;
  const phase=clamp(t*(1+v*.24)),r=1-(1-phase)**2;
  const a=u*turn+angle+.21,dist=(.68+v*.53)*r;
  let dx=Math.cos(a)*dist,dy=Math.sin(a)*dist,rot=a+phase*sign*3;
  switch(path){
   case 'spray':dx*=1.3;dy=-(.6+v)*r+1.25*phase**2;rot=dx;break;
   case 'embers':dx=dx*.6+.12*Math.sin(a+phase*7);dy=-(.5+v)*r;rot=dx*.6;break;
   case 'rail':dx=dir*(1.6*r-.28)*(.7+v*.5);dy*=.39;rot=angle+Math.PI/2;break;
   case 'pull':dx=(1-r)*Math.cos(a+phase*4);dy=(1-r)*Math.sin(a+phase*4);break;
   case 'break':dy+=.82*phase**2;break;
   case 'snow':dx+=.14*Math.sin(a+phase*7);dy+=phase*.5;rot=a-phase;break;
   case 'lock':dx=Math.sign(dx)*(1-.53*r);dy=(u*2-1)*(1-.53*r);rot=sign*r;break;
   case 'orbit':dx=Math.cos(a+r*3)*dist;dy=Math.sin(a+r*3)*dist*.76;break;
   case 'drop':dx*=.9;dy=-1.15+phase**2*2.2+v*.6;break;
   case 'jaws':dx=u*1.9-.95;dy=sign*(.92-r*.83);rot=sign>0?0:Math.PI;break;
   case 'cut':dx=sign*dist*1.2;dy=dx*-.57+Math.sin(a)*.24;rot=-.6;break;
   case 'echo':dx*=i%2?1.35:.82;dy*=.66;rot=0;break;
   case 'bounce':dy=-Math.abs(Math.sin(phase*(4+v*3)))*(.44+v*.52)+phase*.4;break;
   case 'zigzag':dx=dir*(r*1.6-.55);dy=sign*(.2+v*.38)*Math.sin(phase*11+a);rot=angle;break;
   case 'grid':dx=Math.round(dx*5)/5;dy=Math.round(dy*5)/5;rot=0;break;
   case 'split':dx*=1.35;dy=sign*Math.abs(dx)*.62;rot=a;break;
  }
  sprite(ctx,i%3?debris:light,dx*reach,dy*reach,reach*(.16+v*.17)*(1-.65*phase),rot,(1-phase**2)**2);
 }
 ctx.restore();
}
