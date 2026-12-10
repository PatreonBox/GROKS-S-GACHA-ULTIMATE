import {mainListMoves} from './main-list-moves.js';
import {topDemonAttacks} from './top-demon-attacks.js';
import {extendedArenaMoves} from './extended-arena-moves.js';
import {impossibleArenaMoves,showcaseArenaMoves} from './special-arena-moves.js';

const extendedRows=new Map(mainListMoves.slice(75).map(row=>[row[1],row]));
const artLayouts={
 sweep:['twins','lunge','shatter'],spiral:['gather','orbit','well'],stream:['row','rush','pierce'],
 slam:['aim','rise','box'],pulse:['orbit','blink','rings'],fan:['frame','split','walls'],orbit:['orbit','mirror','seal']
};
const replyPowers=new Set(['hit','mark','weak','strip','heal','mend','drain','shield','steal','purge','fury']);

export const arenaAttackScenes=new Map(topDemonAttacks);
export const authoredArenaBasics=new Map();
export const authoredArenaSignatures=new Map();
export const authoredArenaUltimates=new Map();
export const authoredBasicSchools=new Map();

function sequence(data,[path,projectile,pattern,burst],pose,grand=false){
 const [opening,fallback,impact]=artLayouts[pose];
 return {...data,grand,
  windup:[opening,burst,grand?7:4],
  flight:[path||fallback,projectile,grand?8:5],
  impact:[pattern||impact,burst,grand?10:6]};
}

function addExtended([id,basic,name,quip,color,attack,secondary]){
 const [rank,,signature,art,pose,power,effects,options]=extendedRows.get(id);
 const data={rank,list:'Extended List',basic,signature,quip,color,art};
 const [path,prop,pattern,burst]=secondary;
 const [,,trail]=attack;
 const scene=sequence(data,[null,prop,null,burst],pose,true);
 scene.windup[1]=trail;
 scene.secondary=sequence(data,[path,prop,pattern,burst],pose);
 arenaAttackScenes.set(id,scene);
 authoredArenaBasics.set(id,attack);
 const rider=effects.find(([type])=>replyPowers.has(type))??['mark','target',.24];
 const school=options?.school||'lance';
 authoredArenaSignatures.set(id,[rank,id,name,art,pose,Math.min(1.42,power*.82),[rider],{school,cooldown:4}]);
}

function specialRow([rank,id,art],[name,pose,power,,effects,school,opts]){
 return [rank,id,name,art,pose,power,effects,{school,...opts}];
}

function addSpecial([id,basic,art,school,color,quip,attack,signature,ultimate],rank,list){
 const data={rank,list,basic,signature:(ultimate??signature)[0],quip,color,art};
 const scene=sequence(data,(ultimate??signature)[3],(ultimate??signature)[1],Boolean(ultimate));
 if(ultimate)scene.secondary=sequence(data,signature[3],signature[1]);
 arenaAttackScenes.set(id,scene);
 authoredArenaBasics.set(id,attack);
 authoredBasicSchools.set(id,school);
 const base=[rank,id,art];
 authoredArenaSignatures.set(id,specialRow(base,signature));
 authoredArenaUltimates.set(id,specialRow(base,ultimate??signature));
}

for(const moves of extendedArenaMoves)addExtended(moves);
impossibleArenaMoves.forEach((moves,i)=>addSpecial(moves,i+1,'Impossible List'));
addSpecial(showcaseArenaMoves[0],topDemonAttacks.get(86407629).rank,'Main List');
addSpecial(showcaseArenaMoves[1],null,null);

export function arenaAttackScene(id,slot){
 const scene=arenaAttackScenes.get(id);
 return slot==='pulse'&&scene?.secondary?scene.secondary:scene;
}
