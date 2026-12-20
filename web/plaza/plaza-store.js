import {visitorCube,cubeAppearanceKey} from '../cube-catalog.js';
export async function studio(data,signal){
 const r=await fetch('/api/game?view=plaza',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),signal,keepalive:data.op==='leave'});
 if(!r.ok){
  const info=await r.json().catch(()=>null);
  throw Object.assign(new Error('Plaza service unavailable'),{code:r.status,noClan:info?.noClan===true});
 }
 return r.json();
}

// The 3D scene keys models by seat. Keep the network seat separate, and only
// replace the model when its owner changes cube, colors or glow.
export function plazaRoster(){
 let models=new Map();
 return function roster(reply){
  const next=new Map();
  function member(person){
   const id=person.cube??person.kit;
   const key=cubeAppearanceKey({id,kit:person.kit,palette:person.palette});
   let model=models.get(person.seat);
   if(!model||model.key!==key){
    const cube=visitorCube({cube:id,kit:person.kit,palette:person.palette});
    model={key,cube,seat:person.seat+':'+key};
   }
   next.set(person.seat,model);
   return {...person,seat:model.seat,cube:model.cube};
  }
  const result={self:member(reply.self),others:reply.others.map(member)};
  models=next;
  return result;
 };
}
export async function send(data,signal,roster=plazaRoster()){
 const reply=await studio(data,signal);
 return reply.self?roster(reply):reply;
}
