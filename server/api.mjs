const difficulties=['Unrated','Auto','Easy','Normal','Hard','Harder','Insane','Demon','Easy Demon','Medium Demon','Hard Demon','Insane Demon','Extreme Demon'];
const lengths=['Tiny','Short','Medium','Long','XL','Platformer'];
const size=20;
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=120'};
function json(object,status=200){return new Response(JSON.stringify(object),{status,headers:status===200?headers:{'Content-Type':headers['Content-Type'],'Cache-Control':'no-store'}})}
async function source(url,timeout=14500,optional=false){
 const response=await fetch(url,{headers:{'Accept':'application/json','User-Agent':'GD-Lvl-battles/1.0 (Geometry Dash level browser)'},signal:AbortSignal.timeout(timeout),cf:{cacheTtl:150,cacheEverything:true}});
 if(optional&&response.status===404)return null;
 if(!response.ok)throw Error('upstream');return response.json();
}
function youtubeId(value){
 if(typeof value!=='string')return null;
 if(/^[\w-]{11}$/.test(value))return value;
 let url;
 try{url=new URL(value)}catch{return null}
 const host=url.hostname.replace(/^(?:www\.|m\.)/,'');
 const parts=url.pathname.split('/').filter(Boolean);
 let id;
 if(host==='youtu.be')id=parts[0];
 if(host==='youtube.com'||host==='youtube-nocookie.com'){
  id=parts[0]==='watch'?url.searchParams.get('v'):['embed','live','shorts','v'].includes(parts[0])?parts[1]:null;
 }
 return /^[\w-]{11}$/.test(id||'')?id:null;
}
async function findDemonVideos(id,extreme){
 const ladder=source('https://gdladder.com/api/levels/'+id,11000,true)
  .then(level=>level?.ID===id?[youtubeId(level.Showcase)]:[]);
 const verification=extreme?source('https://api.aredl.net/v2/api/aredl/levels/'+id,11000,true)
  .then(level=>level?.level_id===id?level.verifications.filter(v=>!v.hide_video).map(v=>youtubeId(v.video_url)):[]):[];
 const results=await Promise.allSettled([verification,ladder]);
 const videos=results.flatMap(result=>result.status==='fulfilled'?result.value:[]).filter(Boolean);
 if(videos.length)return [...new Set(videos)];
 const submissions=await source('https://gdladder.com/api/levels/'+id+'/submissions?limit=25',11000,true);
 const runs=submissions?.data||[];
 const completions=[...new Set(runs.filter(run=>run.Progress===100).map(run=>youtubeId(run.Proof)).filter(Boolean))].slice(0,2);
 const failure=results.find(result=>result.status==='rejected');
 if(!completions.length&&failure)throw failure.reason;
 return completions;
}
const videoLookups=new Map();
function demonVideos(id,extreme){
 const key=id+'/'+extreme,entry=videoLookups.get(key);
 if(entry&&entry.until>Date.now())return entry.request;
 if(videoLookups.size>=1024)videoLookups.delete(videoLookups.keys().next().value);
 const request=findDemonVideos(id,extreme).catch(error=>{
  if(videoLookups.get(key)?.request===request)videoLookups.delete(key);
  throw error;
 });
 videoLookups.set(key,{request,until:Date.now()+3600000});
 return request;
}
let rankedDemons,rankRequest,nextRankCheck=0;
export async function fetchDemonList(){
 if(Date.now()<nextRankCheck&&rankedDemons)return rankedDemons;
 rankRequest??=(async()=>{
  const data=await source('https://api.aredl.net/v2/api/aredl/levels',11000);
  if(!Array.isArray(data)||!data.some(x=>x.status==='MainList'&&x.position===1))throw Error('Invalid AREDL list');
  const records=data.filter(x=>x.status==='MainList'||x.status==='Legacy').map(x=>{
   if(!Number.isSafeInteger(x.level_id)||!Number.isInteger(x.position)||!x.id||!x.name)throw Error('Invalid AREDL entry');
   return {id:x.level_id,uuid:x.id,name:x.name,position:x.position,points:x.points,status:x.status,
    twoPlayer:!!x.two_player,tags:x.tags||[],publisherUuid:x.publisher_id};
  });
  rankedDemons=records;nextRankCheck=Date.now()+180000;
  return records;
 })().catch(error=>{
  if(!rankedDemons)throw error;
  nextRankCheck=Date.now()+30000;
  return rankedDemons;
 }).finally(()=>{rankRequest=null});
 return rankRequest;
}
const row=x=>[x.online_id,x.cache_level_name,x.cache_username||'',x.cache_user_id??0,x.cache_downloads??null,x.cache_likes??null,difficulties[x.cache_filter_difficulty]??'Unrated',x.cache_stars??0,lengths[x.cache_length]??'',null,0];
export async function api(request){
 const {pathname,searchParams:p}=new URL(request.url);
 if(request.method!=='GET')return json({error:'GET required'},405);
 try{
  const video=pathname.match(/^\/api\/demon-videos\/([1-9]\d{0,11})\/(extreme|demon)$/);
  if(video)return json(await demonVideos(Number(video[1]),video[2]==='extreme'));
  const thumb=pathname.match(/^\/api\/thumbnail\/(\d{1,12})\/(small|high)(?:\.webp)?$/);
  if(thumb){
   const image=await fetch('https://levelthumbs.prevter.me/thumbnail/'+thumb[1]+'/'+thumb[2],{headers:{Accept:'image/webp,image/*','User-Agent':'GD-Lvl-battles/1.0'},signal:AbortSignal.timeout(11000),cf:{cacheTtl:86400,cacheEverything:true}});
   const type=image.headers.get('Content-Type');
   if(!image.ok||!/^image\//.test(type||'')){
    await image.body?.cancel();
    return json({error:'No thumbnail'},404);
   }
   const bytes=await image.arrayBuffer();
   return new Response(bytes,{headers:{'Content-Type':type,'Cache-Control':'public, max-age=86400, s-maxage=604800','Content-Length':String(bytes.byteLength),'X-Content-Type-Options':'nosniff'}});
  }
  if(pathname==='/api/demons')return json(await fetchDemonList());
  if(pathname!=='/api/levels')return json({error:'Unknown route'},404);
  const sort=p.get('sort')||'downloads',q=(p.get('q')||'').trim().slice(0,80),diff=p.get('difficulty')||'All';
  const field={downloads:'cache_downloads',likes:'cache_likes',newest:'online_id',tier:'cache_filter_difficulty'}[sort];
  if(!field||(!difficulties.includes(diff)&&diff!=='All'&&diff!=='All demons'))return json({error:'Invalid filter'},400);
  let filters=['is_deleted = false'];let query=q;
  if(/^\d+$/.test(q)){filters.push('online_id = '+Number(q));query=''}
  if(diff==='All demons')filters.push('cache_filter_difficulty >= 7');else if(diff!=='All')filters.push('cache_filter_difficulty = '+difficulties.indexOf(diff));
  const cursor=p.get('after');
  if(cursor){if(!/^-?\d{1,12},\d{1,12}$/.test(cursor))return json({error:'Invalid page'},400);
   const [value,id]=cursor.split(',').map(Number);
   filters.push(field==='online_id'?'online_id < '+id:'('+field+' < '+value+' OR ('+field+' = '+value+' AND online_id < '+id+'))');
  }
  const url=new URL('https://history.geometrydash.eu/api/v1/search/level/advanced/');
  url.search=new URLSearchParams({query,limit:String(size+1),sort:field+':desc'+(field==='online_id'?'':',online_id:desc'),filter:filters.join(' AND ')}).toString();
  const data=await source(url);
  if(!Array.isArray(data.hits))throw Error('data');
  const records=data.hits.slice(0,size).filter(x=>x.is_public!==false).map(row);
  const tail=data.hits[size-1];
  return json({rows:records,total:data.estimatedTotalHits??null,next:data.hits.length>size&&tail?tail[field]+','+tail.online_id:null});
 }catch{return json({error:'Archive temporarily unavailable'},503)}
}
