// Keep all-level indexing and bulk crosses off the animation thread. Only one page returns to the DOM.
import {difficulties} from './drop-access.js';
const tiers=[...difficulties,'Impossible','Unrated'];
const fold=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
const pageSize=12,entries=[];
let state={},filters=[],loading=true,failed=false;
const crosses=new Set();
function append([id,name,creator,length,local],tier){
 const entry=[id,name,creator,length,local,tier];
 entries.push(entry);
}
const card=([id,name,creator,length,local,tier])=>({id,name,creator,length,local,difficulty:tiers[tier]});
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
async function collect({tier,legacy,actions}){
 try{
  if(legacy)for(const c of legacy)append([c.id,c.name,c.creator,c.length,c.local],tiers.indexOf(c.difficulty));
  else{
   const list=tier===-1?tiers.map((_,i)=>i):[tier];
   for(let i=0;i<list.length;i+=3){
    const group=list.slice(i,i+3);
    const decks=await Promise.all(group.map(async n=>{
     const response=await fetch('/data/picks-'+n+'.json');
     if(!response.ok)throw Error();
     return response.json();
    }));
    decks.forEach((rows,k)=>{for(const entry of rows)append(entry,group[k])});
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
