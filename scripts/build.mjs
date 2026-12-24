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
const types={'.bin':'application/octet-stream','.jpg':'image/jpeg','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.ogg':'audio/ogg','.mp4':'video/mp4','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.woff2':'font/woff2','.webp':'image/webp','.avif':'image/avif','.png':'image/png','.svg':'image/svg+xml'};
// Only the route index goes into the JS bundle. A single read-only file lets
// Node serve ranges without parsing, retaining or decoding the asset library.
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/music',{recursive:true});
const assets={},archive=fs.openSync('dist/server/assets.pack','w');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,24);
let offset=0;
function pack(route,type,encoding,bytes){
 const start=offset;
 for(let written=0;written<bytes.length;){
  const n=fs.writeSync(archive,bytes,written,bytes.length-written);
  if(!n)throw Error('Could not write '+route);
  written+=n;
 }
 offset+=bytes.length;
 assets[route]=[type,encoding,start,bytes.length,digest(bytes)];
}
function musicFile(route,type,name){
 const file='dist/music/'+name;
 assets[route]=[type,'file',name,fs.statSync(file).size,digest(fs.readFileSync(file))];
}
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
  if(((route.startsWith('/arcade-audio/music/')||route.startsWith('/plaza/rhythm/'))&&route.endsWith('.mp3'))||['/title/background.mp4','/title/opening-victory.mp3','/title/dominating-boss.mp3','/title/launch-trailer.mp4','/title/launch-mobile.mp4'].includes(route)){
   fs.copyFileSync(file,path.join('dist/music',item.name));
   musicFile(route,types[path.extname(route)],item.name);
   continue;
  }
  if(route==='/index.html')continue; // Packed once after generating the import map.
  let data=fs.readFileSync(file);
  if(route.endsWith('.gz')){route=route.slice(0,-3)+'.json';data=gunzipSync(data)}
  if(route.startsWith('/data/catalog-')){
   data=Buffer.from(JSON.stringify(encodeCatalog(JSON.parse(data))));
  }
  const ext=path.extname(route),textual=['.js','.css','.html','.json','.svg'].includes(ext);
  const gameData=/^\/data\/(?:picks-|stars\/|lists\/|demons\.json$|impossible\.json$)/.test(route);
  if(gameData)data=gzipSync(data,{level:9});
  else if(textual)data=brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:route.startsWith('/data/catalog-')?11:ext==='.json'?9:6}});
  pack(route,types[ext],gameData?'gzip':textual?'br':null,data);
 }
}
collect('web');
// The spectator page has its own static bundle. Only the artwork and styles
// are shared. The playing board, workers and accounts keep their own gates.
const shared=await build({entryPoints:['client/shared-review.js'],bundle:true,write:false,
 format:'esm',platform:'browser',target:'es2022',minify:true});
const spectatorPaths=text=>text.replaceAll('/ghess/art/','/review-assets/art/')
 .replaceAll('/ghess/grades/','/review-assets/grades/').replaceAll('/ghess/review-sprites.webp','/review-assets/review-sprites.webp');
for(const [route,asset] of Object.entries(assets)){
 if((route.startsWith('/ghess/grades/')&&/\.(png|webp)$/.test(route))||/^\/ghess\/art\/[wb][prqnb]\.webp$/.test(route)||
  route==='/ghess/review-sprites.webp')assets[spectatorPaths(route)]=asset;
}
pack('/review-assets/board.css','text/css','br',brotliCompressSync(Buffer.from(spectatorPaths(fs.readFileSync('web/ghess/board.css','utf8')))));
pack('/review.js','text/javascript','br',brotliCompressSync(Buffer.from(spectatorPaths(shared.outputFiles[0].text))));
assets['/review']=assets['/review.html'];

// Analysis runs locally after the match. Never send the game to an engine API.
for(const entry of ['controls','coach']){
 const chunk=await build({entryPoints:['client/ghess-'+entry+'.js'],bundle:true,write:false,
  platform:'browser',format:'esm',target:'es2022',external:['/cube-catalog.js'],minify:true});
 pack('/ghess/'+entry+'.js','text/javascript','br',brotliCompressSync(chunk.outputFiles[0].contents));
}
const analysisPath='/ghess/analysis/';
const analysis=await build({entryPoints:['client/game-analysis.js'],bundle:true,write:false,
 platform:'browser',format:'esm',target:'es2022',minify:true});
pack(analysisPath+'moves.js','text/javascript','br',brotliCompressSync(analysis.outputFiles[0].contents));
const tactics=await build({entryPoints:['client/owner-tactics.js'],bundle:true,write:false,
 platform:'browser',format:'esm',target:'es2022',minify:true});
pack('/owner/tactics.js','text/javascript','br',brotliCompressSync(tactics.outputFiles[0].contents));
for(const variant of ['lite-single','single'])for(const ext of ['js','wasm']){
 const file='stockfish-18-'+variant+'.'+ext;
 pack(analysisPath+file,ext==='js'?'text/javascript':'application/wasm',null,fs.readFileSync('node_modules/stockfish/src/'+file));
}
pack(analysisPath+'licenses.txt','text/plain; charset=utf-8',null,Buffer.from([
 'Stockfish.js 18 Single and Lite Single · https://github.com/nmrugg/stockfish.js/tree/v18.0.0',
 fs.readFileSync('node_modules/stockfish/AUTHORS','utf8'),fs.readFileSync('node_modules/stockfish/Copying.txt','utf8'),
 'chess.js 1.4.0',fs.readFileSync('node_modules/chess.js/LICENSE','utf8')
].join('\n')));
// Keep the conventional fallback in sync with the site's PNG. An ICO can
// contain the original PNG bytes verbatim, with a single directory entry.
const icon=fs.readFileSync('web/interface-art/branding/winter-icon.png');
const side=icon.readUInt32BE(16);
if(side!==icon.readUInt32BE(20)||side!==96)throw Error('Expected a 96x96 castle favicon.');
const ico=Buffer.alloc(22);
ico.writeUInt16LE(1,2); // icon
ico.writeUInt16LE(1,4); // one image
ico[6]=ico[7]=side;
ico.writeUInt16LE(1,10);
ico.writeUInt16LE(32,12);
ico.writeUInt32LE(icon.length,14);
ico.writeUInt32LE(ico.length,18);
pack('/favicon.ico','image/x-icon',null,Buffer.concat([ico,icon]));
pack('/credits','text/html; charset=utf-8','br',brotliCompressSync(Buffer.from(publicCreditsPage())));
for(const [route,source] of await sceneBundles(true)){
 pack(route,'text/javascript','br',brotliCompressSync(source,{params:{[constants.BROTLI_PARAM_QUALITY]:6}}));
}
// Make each browser module resolve to a single URL tied to its contents. This
// includes nested imports (e.g. trade-rules.js), even if the entry JS is cached.
const versioned=route=>route+'?v='+assets[route][4];
const ownerRoute=route=>route.startsWith('/owner/')||['/admin-tools.js','/market-admin.js'].includes(route);
for(const owner of [false,true]){
 const imports=Object.fromEntries(Object.keys(assets).filter(route=>route.endsWith('.js')&&!route.startsWith(analysisPath)&&(owner||!ownerRoute(route))).map(route=>[route,versioned(route)]));
 let template=fs.readFileSync('web/index.html','utf8');
 if(!owner){
  const start=template.indexOf('<dialog class="player-dialog admin-dialog"'),end=template.indexOf('</template>',start);
  if(start<0||end<0)throw Error('Owner controls must be separated from the game page.');
  template=(template.slice(0,start)+template.slice(end+11)).replace(/<button [^>]*data-open-admin=.*?<\/button>/g,'');
 }
 const page=template
 .replace('</head>','<script type="importmap">'+JSON.stringify({imports}).replaceAll('<','\\u003c')+'</script></head>')
 .replace(/href="(\/[^"]+\.css)"/g,(match,route)=>assets[route]?'href="'+versioned(route)+'"':match)
 .replace('src="/app.js"','src="'+imports['/app.js']+'"');
 pack(owner?'/owner/index.html':'/index.html',types['.html'],'br',brotliCompressSync(Buffer.from(page),{params:{[constants.BROTLI_PARAM_QUALITY]:6}}));
}
// The host serves seekable files from disk. Verify every segment before shipping.
for(const [prefix,name,checksum] of [
 ['lite','launch-lite.mp4','b15c6b53331439d037a1614bb736c5c63ff86f6d55e64438fa835479360fba67'],
 ['full','launch-trailer.mp4','18943738725e301ca5ab55e8259cff55766696fda978a59d3fa0086a2d7058f0'],
 ['mobile','launch-mobile.mp4','22ac8a68781c04347a44bb12c31b1c4bc7c521e352ac0e00baede1fed4c617d5']
]){
 const pieces=fs.readdirSync('media/launch').filter(key=>key.startsWith(prefix+'-')).sort();
 const film=Buffer.concat(pieces.map(key=>fs.readFileSync('media/launch/'+key)));
 if(createHash('sha256').update(film).digest('hex')!==checksum)throw Error('Incomplete launch film: '+name);
 fs.writeFileSync('dist/music/'+name,film);
 musicFile('/title/'+name,'video/mp4',name);
}
// Existing countdown tabs still request the original URL. Keep these on the
// lighter stream too, with an explicit full-resolution route for replays.
assets['/title/launch-hd.mp4']=assets['/title/launch-trailer.mp4'];
assets['/title/launch-trailer.mp4']=assets['/title/launch-mobile.mp4'];
// Reassemble the large source recording without re-encoding any audio.
const fullSong='release-something-different.mp3';
fs.writeFileSync('dist/music/'+fullSong,Buffer.concat([0,1].map(i=>fs.readFileSync('audio-source/something-different.mp3.part'+i))));
musicFile('/arcade-audio/music/'+fullSong,types['.mp3'],fullSong);
fs.closeSync(archive);
await build({entryPoints:['server/pull-poster.mjs'],bundle:true,platform:'node',target:'node24',format:'esm',external:['@napi-rs/canvas'],outfile:'dist/server/pull-poster.mjs'});
const entry=`
import {openAsBlob} from 'node:fs';
import {api} from './server/api.mjs';
import {mediaResponse} from './server/media-range.mjs';
import {hammerAsset,rhythmModule,canUseRhythmAsset} from './server/hammer-preview.mjs';
import {pullResponse} from './server/pull-links.mjs';
import {gameRoutes} from './server/game.mjs';
import {chessAssetAllowed} from './server/ghess-access.mjs';
export {launchFilm} from './server/launch-film.mjs';
export {scheduleLaunch} from './server/launch-reset.mjs';
export {releaseMusic} from './web/title/lineup.js';
export {settleSeason} from './server/arena-season.mjs';
export {settleInactivePvp} from './server/pvp-arena.mjs';
const assets=__GD_ASSETS__;
const ownerRoute=${ownerRoute.toString()};
const packed=openAsBlob(new URL('./assets.pack',import.meta.url));
async function assetBlob(data){
 if(data[1]==='file')return openAsBlob(new URL('../music/'+encodeURIComponent(data[2]),import.meta.url));
 return (await packed).slice(data[2],data[2]+data[3]);
}
import {sweepRooms} from './server/krillion.mjs';
const catalogReader=async path=>{
 const data=assets[path];
 if(!data||data[1]!=='gzip')throw Error('Game catalog is unavailable.');
 const stream=(await assetBlob(data)).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).json();
};
export const settleKrillion=db=>sweepRooms(db,catalogReader);
const game=gameRoutes(catalogReader, id=>Object.hasOwn(assets,'/assets/shots/'+id+'.webp')||Object.hasOwn(assets,'/assets/shots/'+id+'.avif'));
export default {async fetch(request,env){
 const u=new URL(request.url);
 if(u.pathname.startsWith('/pull/')){
  const local=path=>assets[path]||assets[path.replace(/\\.webp$/,'.avif')];
  const read=async path=>new Uint8Array(await (await assetBlob(local(path))).arrayBuffer());
  read.has=path=>Boolean(local(path));
  return pullResponse(request,env?.DB,read);
 }
 if(['/api/game','/api/game/transfer','/api/game/report','/api/players','/api/krillion','/api/pvp','/api/social','/api/trades','/api/admin/players','/api/admin/playtest','/api/discord/profile'].includes(u.pathname))return game(request,env);
 if(u.pathname.startsWith('/api/'))return api(request);
 const path=u.pathname==='/'?'/index.html':u.pathname;
 let key=path==='/assets/audio/arcade-v2.mp3'?'/assets/audio/arcade-v3.mp3':path.startsWith('/assets/faces/')&&path.endsWith('.png')?path.slice(0,-4)+'.webp':path;
 if(key.endsWith('.webp')&&!Object.hasOwn(assets,key))key=key.slice(0,-5)+'.avif';
 const canManage=env?.discordEnabled&&/^[0-9]{17,20}$/.test(env.adminDiscordId||'')&&env.discordUser===env.adminDiscordId;
 if(key==='/index.html'&&canManage)key='/owner/index.html';
 const unavailable=()=>new Response('Page not found',{status:404,headers:{'Cache-Control':'private, no-store','Vary':'Cookie'}});
 if(rhythmModule(key)){
  if(!['GET','HEAD'].includes(request.method)||!await canUseRhythmAsset(env))return unavailable();
 }else if(key.startsWith('/owner/hammer/')){
  if(request.method!=='GET'&&request.method!=='HEAD')return unavailable();
  const bytes=await hammerAsset(env,key);
  if(!bytes)return unavailable();
  const sealed=['reel1','reel2','lounge','extended','sleeve'].some(name=>key.endsWith('/'+name+'.bin'));
  return mediaResponse(request,bytes,{'Content-Type':key.endsWith('/set2.bin')?'application/json':sealed?'application/octet-stream':'audio/mpeg',
   'Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'});
 }else if(ownerRoute(key)&&!canManage)return unavailable();
 const chess=key.startsWith('/ghess/');
 if(chess&&!chessAssetAllowed(env,key))return unavailable();
 const personalized=chess||ownerRoute(key)||key==='/index.html';
 if(canManage&&(key==='/owner/stockfish-18-lite-single.js'||key==='/owner/stockfish-18-lite-single.wasm'))key='/ghess/analysis/'+key.slice(7);
 const data=Object.prototype.hasOwnProperty.call(assets,key)?assets[key]:null;
 if(!data)return new Response('Page not found',{status:404});
 const media=/\\.(mp3|ogg|mp4)$/.test(key);
 const immutable=u.searchParams.get('v')===data[4];
 const policy=personalized?'private, no-store':immutable?'public, max-age=31536000, immutable':
  media?'public, max-age=604800':
  /\\.(avif|webp|jpg|png|ico|woff2|svg|glb)$/.test(key)?'public, max-age=86400':'no-cache';
 const tag='"'+data[4]+'"';
 const head={'Content-Type':data[0],'Cache-Control':policy,'ETag':tag,'X-Content-Type-Options':'nosniff'};
 if(personalized)head.Vary='Cookie';
 const match=request.headers.get('If-None-Match');
 if(match&&(request.method==='GET'||request.method==='HEAD')&&match.split(',').some(item=>{
  const token=item.trim();return token==='*'||token===tag||token==='W/'+tag;
 }))return new Response(null,{status:304,headers:head});
 if(media)return mediaResponse(request,await assetBlob(data),head);
 if(data[1])head['Content-Encoding']=data[1];
 head['Content-Length']=String(data[3]);
 return new Response(request.method==='HEAD'?null:await assetBlob(data),{headers:head,encodeBody:'manual'});
}};
`;
const result=await build({stdin:{contents:entry,resolveDir:root,sourcefile:'worker.mjs'},bundle:true,
 format:'esm',platform:'browser',external:['node:fs','node:sqlite','node:worker_threads','node:child_process','node:url','./owner/*','./admin-tools.js'],target:'es2023',minify:true,write:false});
const worker=result.outputFiles[0].text.replace('__GD_ASSETS__',()=>JSON.stringify(assets));
fs.writeFileSync('dist/server/index.js',worker);
await build({entryPoints:['server/ghess-ai.mjs'],bundle:true,platform:'node',format:'esm',target:'node24',outfile:'dist/server/ghess-ai.mjs'});
// The single-threaded code and network also power the three strongest ranked bots.
for(const ext of ['js','wasm'])fs.copyFileSync('node_modules/stockfish/src/stockfish-18-lite-single.'+ext,
 'dist/server/ghess-stockfish.'+(ext==='js'?'cjs':ext));
const releaseHash=createHash('sha256').update(fs.readFileSync('dist/server/ghess-ai.mjs')).update(worker).update(fs.readFileSync('dist/server/pull-poster.mjs')).update(fs.readFileSync('server/runtime.mjs'));
for(const name of fs.readdirSync('drizzle').filter(name=>name.endsWith('.sql')).sort())releaseHash.update(name).update(fs.readFileSync('drizzle/'+name));
fs.writeFileSync('dist/server/version',releaseHash.digest('hex').slice(0,20));
console.log('Bundled '+Object.keys(assets).length+' routes.');
