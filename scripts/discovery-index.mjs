import {prepareArmyStrength} from './army-strength.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createCardPool,difficulties,cardCategories} from '../web/pack-engine.js';

export async function prepareDiscoveryIndex(root){
 const read=path=>JSON.parse(readFileSync(new URL('web'+path,root),'utf8'));
 const demons=read('/data/demons.json'),seed=read('/data/start.json');
 seed.demonTiers.extreme.count=new Set(demons.filter(d=>d.status==='MainList').map(d=>d.id)).size;
 const artwork=readdirSync(new URL('web/assets/shots/',root));
 seed.heroImages=artwork
  .flatMap(file=>{const match=/^hero-(\d+)\.avif$/.exec(file);return match?[Number(match[1])]:[];});
 writeFileSync(new URL('web/data/start.json',root),JSON.stringify(seed));
 const pool=createCardPool(path=>path==='/data/demons.json'?demons:read(path));
 const lists=await Promise.all(cardCategories.map(pool));
 prepareArmyStrength(root,lists);
 const ids=lists.map(rows=>new Set(rows.map(([id])=>id)));
 const totals=Object.fromEntries(difficulties.map((difficulty,tier)=>[difficulty,ids[tier].size]));
 const entries=ids.flatMap((levels,tier)=>Array.from(levels,id=>[id,tier])).sort(([a],[b])=>a-b);
 // A rerated level can still appear in several live index tabs. Keep the
 // primary tier for rank checks and track the other tabs for badge credit.
 const primary=new Map(entries),extras={};
 for(const [id,tier] of entries)if(tier!==primary.get(id))(extras[id]??=[]).push(tier);
 const index=JSON.stringify(entries);
 const fingerprint=createHash('sha256').update(index).digest('hex').slice(0,16);
 writeFileSync(new URL('web/data/discovery-index.js',root),'export const discoveryTotals='+JSON.stringify(totals)+';\nexport const collectibleTotal='+primary.size+
  ';\nexport const discoveryExtras='+JSON.stringify(extras)+
  ';\n');
 mkdirSync(new URL('dist/',root),{recursive:true});
 writeFileSync(new URL('dist/discovery-index.mjs',root),
  'export const discoveryIndexVersion='+JSON.stringify(fingerprint)+';\nexport const discoveryDifficulties=new Map('+index+');\n');
}
