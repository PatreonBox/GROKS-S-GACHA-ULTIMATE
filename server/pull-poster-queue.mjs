import {Worker} from 'node:worker_threads';

// No graphics runtime on the game thread. Bound concurrent thumbnails and
// coalesce duplicate unfurls. Authorization is checked before every cache hit.
const posters=new Map(),pending=new Map();
let worker,tail=Promise.resolve();

async function cover(card,read){
 if(card.cover)return read(card.cover);
 if(!Number.isSafeInteger(card.id)||card.id<=0)return null;
 try{
  const response=await fetch('https://levelthumbs.prevter.me/thumbnail/'+card.id+'/small',
   {signal:AbortSignal.timeout(2000),redirect:'error',headers:{Accept:'image/webp,image/*'}});
  if(!response.ok||!/^image\/(png|jpeg|webp|avif)\b/.test(response.headers.get('content-type')))return null;
  const parts=[];let size=0;
  for await(const chunk of response.body){
   if((size+=chunk.byteLength)>1_500_000)return null;
   parts.push(chunk);
  }
  return Buffer.concat(parts);
 }catch{return null}
}

function render(data){
 return new Promise((resolve,reject)=>{
  const target=worker??=new Worker(new URL('./pull-poster.mjs',import.meta.url));
  const timer=setTimeout(()=>fail(Error('Image timeout')),4500);
  function clean(){
   clearTimeout(timer);
   target.off('error',fail);target.off('message',finish);target.off('exit',exit);
   target.unref();
  }
  function exit(){fail(Error('Image renderer stopped'))}
  function fail(error){
   clean();worker=null;target.terminate();reject(error);
  }
  function finish(result){
   clean();
   if(result.error)reject(Error(result.error));else resolve(result);
  }
  target.once('message',finish).once('error',fail).once('exit',exit).ref();
  target.postMessage(data);
 });
}

export async function pullPoster(code,card,read){
 if(posters.has(code))return posters.get(code);
 if(pending.has(code))return pending.get(code);
 if(pending.size>=12)throw Error('Busy');
 const task=(async()=>{
  const file=card.difficulty.endsWith(' Demon')?'demon-'+card.difficulty.split(' ')[0]:card.difficulty;
  const [art,face,shard]=await Promise.all([cover(card,read),read('/assets/faces/'+file.toLowerCase()+'.webp'),
   read('/assets/ui/rarities/'+card.rarity.toLowerCase()+'.png')]);
  const job=tail.then(async()=>{
   const common=worker?null:await Promise.all(['/assets/ui/pusab-white.webp','/assets/ui/pusab-gold.webp',
    '/fonts/barlow-latin-700-normal.woff2','/assets/gd-kingdom-wordmark.png','/level-rating-art/faces.webp'].map(read));
   return render({card,art,face,shard,common});
  });
  tail=job.catch(()=>{});
  const result=await job;
  if(posters.size>=32)posters.delete(posters.keys().next().value);
  posters.set(code,result);
  return result;
 })();
 pending.set(code,task);
 try{return await task}finally{pending.delete(code)}
}
