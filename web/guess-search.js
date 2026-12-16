// Keep all-level indexing and bulk crosses off the animation thread. Only one page returns to the DOM.
import {difficulties} from './drop-access.js';
const tiers=difficulties;
const fold=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
const pageSize=12,entries=[];
let state={},filters=[],loading=true,failed=false;
const crosses=new Set();
function append([id,name,creator,length,local,rating],tier,order){
 const entry=[id,name,creator,length,local,tier,rating,order];
 entries.push(entry);
}
const card=([id,name,creator,length,local,tier,rating,order])=>({id,name,creator,length,local,difficulty:tiers[tier],rating,order});
function match({filter,initial,length,difficulty}){
 const q=fold((filter||'').trim());
 const tier=tiers.indexOf(difficulty);
 return ([id,name,creator,len,,t])=>(tier<0||tier===t)&&(!length||len===length)&&
   (!initial||name[0]?.toUpperCase()===initial)&&(!q||fold(name+' '+creator+' '+id).includes(q));
}
function apply(op){
 if(op.single){if(op.mark)crosses.add(op.single);else crosses.delete(op.single);return}
 if(op.reset){crosses.clear();return}
 const test=match(op);
 for(const item of entries)if(test(item)){
  if(op.marked==='remaining'&&crosses.has(item[0])||op.marked==='crossed'&&!crosses.has(item[0]))continue;
  if(op.mark)crosses.add(item[0]);else crosses.delete(item[0]);
 }
}
function respond(){
 const test=match(state),matches=[];
 for(const item of entries){
  if(state.marked==='remaining'&&crosses.has(item[0])||state.marked==='crossed'&&!crosses.has(item[0]))continue;
  if(test(item))matches.push(item);
 }
 const pages=Math.ceil(matches.length/pageSize)||1,page=Math.min(pages-1,Math.max(0,state.page||0));
 const cards=matches.slice(page*pageSize,page*pageSize+pageSize).map(item=>({...card(item),crossed:crosses.has(item[0])}));
 postMessage({cards,page,pages,count:matches.length,marked:crosses.size,total:entries.length,failed,loading,undo:!!filters.length});
}
async function readDeck(key){
 const response=await fetch('/data/picks-'+key+'.json?v=2');
 if(!response.ok)throw Error();
 return response.json();
}
async function collect({tier,legacy,archive,actions}){
 try{
  if(legacy)for(const c of legacy)append([c.id,c.name,c.creator,c.length,c.local],tiers.indexOf(c.difficulty));
  else{
   const list=tier===-1?tiers.map((_,i)=>i):[tier];
   for(let i=0;i<list.length;i+=3){
    const group=list.slice(i,i+3);
    const decks=await Promise.all(group.map(async n=>{
     const deck=await readDeck(n);
     if(archive&&tiers[n].endsWith(' Demon'))deck.push(...await readDeck('archive-'+n));
     return deck;
    }));
    decks.forEach((rows,k)=>{rows.forEach((entry,j)=>append(entry,group[k],archive?null:j+1))});
    if(i+3<list.length)respond();
   }
  }
  filters=actions||[];
  for(const op of filters)apply(op);
 }catch{failed=true}
 loading=false;respond();
}
onmessage=({data})=>{
 state=data.state;
 if(data.start)return void collect(data.start);
 if(!loading&&!failed&&data.change){
  if(data.change==='undo'){
   filters.pop();crosses.clear();
   for(const op of filters)apply(op);
  }else{
   const op=data.change;
   filters.push(op);apply(op);
  }
  postMessage({save:filters});
 }
 respond();
};
