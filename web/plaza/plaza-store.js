import {gameSession} from '../game-client.js';
import {equippedCube} from '../cube-catalog.js';
let cube;
export async function studio(data,signal){
 const r=await fetch('/api/game?view=plaza',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),signal,keepalive:data.op==='leave'});
 if(!r.ok)throw Object.assign(new Error('Plaza service unavailable'),{code:r.status});
 return r.json();
}
export async function send(data,signal){
 if(data.op==='enter')cube=equippedCube((await gameSession()).wallet||{});
 const reply=await studio(data,signal);
 if(reply.self){
  reply.self.cube=cube;
  for(const p of reply.others)p.cube=p.player===reply.self.player?cube:equippedCube({equippedCube:p.kit});
 }
 return reply;
}
