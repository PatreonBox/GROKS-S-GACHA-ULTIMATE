import {fetchDemonList} from '../server/api.mjs';
import {buildGuessIndex} from './guess-levels.mjs';
import {restoreAssets} from './restore-assets.mjs';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {brotliCompressSync,gzipSync,gunzipSync,constants} from 'node:zlib';
import {build} from 'esbuild';
import {sceneBundles} from './scene-bundles.mjs';
import {prepareDiscoveryIndex} from './discovery-index.mjs';
import {prepareCubeSilhouettes} from './cube-silhouettes.mjs';
import {publicCreditsPage} from '../web/game-credits.js';
const source=new URL('../',import.meta.url),root=fileURLToPath(source);process.chdir(root);
restoreAssets(source);
prepareCubeSilhouettes(source);
if(process.argv.includes('--refresh-aredl')){
 const snapshot=new URL('web/data/demons.json',source);
 const previous=new Map(JSON.parse(fs.readFileSync(snapshot,'utf8')).map(row=>[row.uuid,row]));
 try{
  const current=await fetchDemonList();
  // The ranking feed can omit gameplay tags or return tag objects instead of names.
  const merged=current.map(row=>{
   const saved=previous.get(row.uuid);
   const tags=(Array.isArray(row.tags)?row.tags:[]).map(t=>typeof t==='string'?t:t?.name)
    .filter(t=>typeof t==='string'&&t.trim()).map(t=>t.trim());
   return {...saved,...row,tags:tags.length?tags:saved?.tags??[]};
  });
  fs.writeFileSync(snapshot,JSON.stringify(merged));
 }catch(error){console.warn('Using the bundled AREDL rankings:',error.message)}
}
await prepareDiscoveryIndex(source);
await buildGuessIndex();
const types={'.jpg':'image/jpeg','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.ogg':'audio/ogg','.mp4':'video/mp4','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.woff2':'font/woff2','.webp':'image/webp','.avif':'image/avif','.png':'image/png','.svg':'image/svg+xml'};
const assets={};
function encodeNumbers(values,increasing=false){
 let last=0;
 const bytes=[];
 for(const value of values){
  let n;
  if(increasing){n=value-last;last=value}
  else n=value===null?0:value>=0?value*2+1:-value*2;
  while(n>=128){bytes.push(128+n%128);n=Math.floor(n/128)}
  bytes.push(n);
 }
 return Buffer.from(bytes).toString('base64');
}
function encodeCatalog(rows){
 const width=rows[0].length;
 if(!rows.every(row=>row.length===width))throw Error('Inconsistent catalogue row width');
 rows.sort((a,b)=>a[0]-b[0]);
 const columns=Array.from({length:width},(_,col)=>rows.map(row=>row[col]));
 for(const index of [0,3,4,5]){
  const values=columns[index];
  if(values?.every(n=>Number.isSafeInteger(n)||n===null))columns[index]=encodeNumbers(values,index===0);
 }
 return {encoding:'numbers-v1',length:rows.length,columns};
}
function collect(dir){
 for(const item of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,item.name);if(item.isDirectory()){collect(file);continue}
  let route='/'+path.relative('web',file).split(path.sep).join('/');
  // Full songs stay on disk. The server opens just the requested range.
  if((route.startsWith('/arcade-audio/music/')&&route.endsWith('.mp3'))||['/title/background.mp4','/title/opening-victory.mp3','/title/dominating-boss.mp3','/title/launch-trailer.mp4','/title/launch-mobile.mp4'].includes(route)){
   fs.mkdirSync('dist/music',{recursive:true});
   fs.copyFileSync(file,path.join('dist/music',item.name));
   assets[route]=[types[path.extname(route)],'file',item.name];
   continue;
  }
  let data=fs.readFileSync(file);
  if(route.endsWith('.gz')){route=route.slice(0,-3)+'.json';data=gunzipSync(data)}
  if(route.startsWith('/data/catalog-')){
   data=Buffer.from(JSON.stringify(encodeCatalog(JSON.parse(data))));
  }
  const ext=path.extname(route),textual=['.js','.css','.html','.json','.svg'].includes(ext);
  const gameData=/^\/data\/(?:picks-|stars\/|lists\/|demons\.json$|impossible\.json$)/.test(route);
  if(gameData)data=gzipSync(data,{level:9});
  else if(textual)data=brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:route.startsWith('/data/catalog-')?11:ext==='.json'?9:6}});
  assets[route]=[types[ext],gameData?'gzip':textual?'br':null,data.toString('base64')];
 }
}
collect('web');
// Make each browser module resolve to a single URL tied to its contents. This
// includes nested imports (e.g. trade-rules.js), even if the entry JS is cached.
const versioned=route=>route+'?v='+createHash('sha256').update(assets[route][2]).digest('hex').slice(0,16);
const imports=Object.fromEntries(Object.keys(assets).filter(route=>route.endsWith('.js')).map(route=>[route,versioned(route)]));
const page=fs.readFileSync('web/index.html','utf8')
 .replace('</head>','<script type="importmap">'+JSON.stringify({imports}).replaceAll('<','\\u003c')+'</script></head>')
 .replace(/href="(\/[^"]+\.css)"/g,(match,route)=>assets[route]?'href="'+versioned(route)+'"':match)
 .replace('src="/app.js"','src="'+imports['/app.js']+'"');
assets['/index.html'][2]=brotliCompressSync(Buffer.from(page),{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).toString('base64');
// The host serves seekable files from disk. Verify every segment before shipping.
for(const [prefix,name,checksum] of [
 ['lite','launch-lite.mp4','b15c6b53331439d037a1614bb736c5c63ff86f6d55e64438fa835479360fba67'],
 ['full','launch-trailer.mp4','18943738725e301ca5ab55e8259cff55766696fda978a59d3fa0086a2d7058f0'],
 ['mobile','launch-mobile.mp4','22ac8a68781c04347a44bb12c31b1c4bc7c521e352ac0e00baede1fed4c617d5']
]){
 const pieces=fs.readdirSync('media/launch').filter(key=>key.startsWith(prefix+'-')).sort();
 const film=Buffer.concat(pieces.map(key=>fs.readFileSync('media/launch/'+key)));
 if(createHash('sha256').update(film).digest('hex')!==checksum)throw Error('Incomplete launch film: '+name);
 fs.mkdirSync('dist/music',{recursive:true});
 fs.writeFileSync('dist/music/'+name,film);
 assets['/title/'+name]=['video/mp4','file',name];
}
// Existing countdown tabs still request the original URL. Keep these on the
// lighter stream too, with an explicit full-resolution route for replays.
assets['/title/launch-hd.mp4']=assets['/title/launch-trailer.mp4'];
assets['/title/launch-trailer.mp4']=assets['/title/launch-mobile.mp4'];
// Reassemble the large source recording without re-encoding any audio.
const fullSong='release-something-different.mp3';
fs.writeFileSync('dist/music/'+fullSong,Buffer.concat([0,1].map(i=>fs.readFileSync('audio-source/something-different.mp3.part'+i))));
assets['/arcade-audio/music/'+fullSong]=[types['.mp3'],'file',fullSong];
assets['/credits']=['text/html; charset=utf-8','br',brotliCompressSync(Buffer.from(publicCreditsPage())).toString('base64')];
for(const [route,source] of await sceneBundles(true)){
 assets[route]=['text/javascript','br',brotliCompressSync(source,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}).toString('base64')];
}
const entry=`
import {openAsBlob} from 'node:fs';
import {api} from './server/api.mjs';
import {mediaResponse} from './server/media-range.mjs';
import {gameRoutes} from './server/game.mjs';
export {launchFilm} from './server/launch-film.mjs';
export {scheduleLaunch} from './server/launch-reset.mjs';
export {releaseMusic} from './web/title/lineup.js';
export {settleSeason} from './server/arena-season.mjs';
export {settleInactivePvp} from './server/pvp-arena.mjs';
const assets=__GD_ASSETS__;
function decode(value){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(value);
 const str=atob(value),raw=new Uint8Array(str.length);
 for(let i=0;i<str.length;i++)raw[i]=str.charCodeAt(i);
 return raw;
}
import {sweepRooms} from './server/krillion.mjs';
const catalogReader=async path=>{
 const data=assets[path];
 if(!data||data[1]!=='gzip')throw Error('Game catalog is unavailable.');
 const stream=new Blob([decode(data[2])]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).json();
};
export const settleKrillion=db=>sweepRooms(db,catalogReader);
const game=gameRoutes(catalogReader, id=>Object.hasOwn(assets,'/assets/shots/'+id+'.webp')||Object.hasOwn(assets,'/assets/shots/'+id+'.avif'));
export default {async fetch(request,env){
 const u=new URL(request.url);
 if(['/api/game','/api/game/transfer','/api/game/report','/api/players','/api/krillion','/api/pvp','/api/social','/api/trades','/api/admin/players','/api/admin/playtest','/api/discord/profile'].includes(u.pathname))return game(request,env);
 if(u.pathname.startsWith('/api/'))return api(request);
 const path=u.pathname==='/'?'/index.html':u.pathname;
 let key=path==='/assets/audio/arcade-v2.mp3'?'/assets/audio/arcade-v3.mp3':path.startsWith('/assets/faces/')&&path.endsWith('.png')?path.slice(0,-4)+'.webp':path;
 if(key.endsWith('.webp')&&!Object.hasOwn(assets,key))key=key.slice(0,-5)+'.avif';
 const data=Object.prototype.hasOwnProperty.call(assets,key)?assets[key]:null;
 if(!data)return new Response('Page not found',{status:404});
 const head={'Content-Type':data[0],'Cache-Control':key.startsWith('/assets/')||key.startsWith('/fonts/')?'public, max-age=86400':'no-cache','X-Content-Type-Options':'nosniff'};
 if(data[1]==='file'){
  if(key.startsWith('/title/launch-'))head['Cache-Control']='public, max-age=86400';
  const song=await openAsBlob(new URL('../music/'+data[2],import.meta.url));
  return mediaResponse(request,song,head);
 }
 if(data[1])head['Content-Encoding']=data[1];
 const mediaAsset=/\\.(mp3|ogg|mp4)$/.test(key);
 const raw=request.method!=='HEAD'||mediaAsset?decode(data[2]):null;
 if(mediaAsset)return mediaResponse(request,raw,head);
 return new Response(raw,{headers:head,encodeBody:'manual'});
}};
`;
const result=await build({stdin:{contents:entry,resolveDir:root,sourcefile:'worker.mjs'},bundle:true,
 format:'esm',platform:'browser',external:['node:fs','node:sqlite'],target:'es2023',minify:true,write:false});
const worker=result.outputFiles[0].text.replace('__GD_ASSETS__',()=>JSON.stringify(assets));
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js',worker);
const releaseHash=createHash('sha256').update(worker).update(fs.readFileSync('server/runtime.mjs'));
for(const name of fs.readdirSync('drizzle').filter(name=>name.endsWith('.sql')).sort())releaseHash.update(name).update(fs.readFileSync('drizzle/'+name));
fs.writeFileSync('dist/server/version',releaseHash.digest('hex').slice(0,20));
console.log('Bundled '+Object.keys(assets).length+' routes.');
