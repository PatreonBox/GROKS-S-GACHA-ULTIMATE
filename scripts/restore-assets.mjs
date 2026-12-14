import {createHash} from 'node:crypto';
import {existsSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';

function expandStarLists(bundle,root) {
 const additions=JSON.parse(readFileSync(new URL('star-list-additions.json',bundle),'utf8'));
 const seedFile=new URL('web/data/start.json',root);
 const seed=JSON.parse(readFileSync(seedFile,'utf8'));
 // Rated additions from GDHistory and AREDL, captured 13 December 2026.
 const update=JSON.parse(gunzipSync(readFileSync(new URL('menu-update.json.gz',bundle))));
 for(const [tier,rows] of Object.entries(additions))update['stars/'+tier]=rows.concat(update['stars/'+tier]||[]);
 for(const [key,extraRows] of Object.entries(update)){
  const [source,tier]=key.split('/');
  const file=new URL('web/data/'+key+'.json',root);
  const rows=JSON.parse(readFileSync(file,'utf8'));
  const ids=new Set(rows.map(row=>row[0]));
  for(const row of extraRows){
   if(ids.has(row[0]))continue;
   rows.push(row);
   ids.add(row[0]);
  }
  if(source==='stars')seed.starCounts[tier]=rows.length;
  else{
   const info=seed.demonTiers[tier];
   info.platformer=rows.filter(row=>row[8]==='Platformer').length;
   info.count=rows.length;info.classic=rows.length-info.platformer;
  }
  writeFileSync(file,JSON.stringify(rows));
 }
 const ranked=JSON.parse(readFileSync(new URL('web/data/demons.json',root))).filter(d=>d.status==='MainList');
 seed.demonTiers.extreme.count=new Set(ranked.map(d=>d.id)).size;
 seed.starDate=seed.demonTierDate='13 Dec 2026';
 writeFileSync(seedFile,JSON.stringify(seed));
}

export function restoreAssets(root) {
 const bundle=new URL('media/',root);
 const title=new URL('title/',bundle);
 const film=Buffer.concat(readdirSync(title).filter(name=>/^part-[0-9]{2}$/.test(name)).sort().map(name=>readFileSync(new URL(name,title))));
 if(createHash('sha256').update(film).digest('hex')!==readFileSync(new URL('sha256.txt',title),'utf8').trim())throw Error('Incomplete title video.');
 writeFileSync(new URL('web/title/background.mp4',root),film);
 const checksum=new URL('sha256.txt',bundle);
 if(!existsSync(checksum))return;
 const parts=readdirSync(bundle).filter(name=>/^part-[0-9]{2}$/.test(name)).sort();
 const archive=Buffer.concat(parts.map(name=>readFileSync(new URL(name,bundle))));
 const actual=createHash('sha256').update(archive).digest('hex');
 if(actual!==readFileSync(checksum,'utf8').trim())throw Error('The game asset bundle is incomplete or corrupted.');
 const restored=spawnSync('tar',['-xzf','-','--no-same-owner'],{cwd:root,input:archive,stdio:['pipe','inherit','inherit']});
 if(restored.error)throw restored.error;
 if(restored.status!==0)throw Error('The game asset bundle could not be extracted.');
 // These retired assets are present in older media archives and local checkouts.
 for(const file of ['arcade/grief-finish.webp','arcade/grief-finish.mp4',
  'battle/move-objects.webp','battle/school-fx.webp','battle/gd-impact-particles.webp']){
  rmSync(new URL('web/assets/'+file,root),{force:true});
 }
 const demons=new URL('aredl-update.json.gz',bundle);
 if(existsSync(demons))writeFileSync(new URL('web/data/demons.json',root),gunzipSync(readFileSync(demons)));
 expandStarLists(bundle,root);
}
