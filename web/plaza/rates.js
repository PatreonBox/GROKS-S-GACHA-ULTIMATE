import {byId} from './catalog.js';
export function boost(wallet,kind,at=Date.now()){
 let factor=1;
 for(const b of wallet?.rhythm||[]){
  if(b.from>at||at>=b.until)continue;
  const item=byId[b.id];
  if(item&&(item.effect===kind||(item.effect==='coins'&&(kind==='tap'||kind==='mine'))))factor=Math.max(factor,item.mult);
 }
 return factor;
}
// Integrate buffed time in the capped collection interval. A boost never backdates production.
export function weighted(wallet,from,elapsed){
 if(!elapsed||!wallet.rhythm?.length)return elapsed;
 const end=from+elapsed,times=[from,end];
 for(const b of wallet.rhythm)for(const t of [b.from,b.until])if(from<t&&t<end)times.push(t);
 times.sort((a,b)=>a-b);
 let ms=0;
 for(let i=1;i<times.length;i++)ms+=(times[i]-times[i-1])*boost(wallet,'mine',times[i-1]);
 return ms;
}

