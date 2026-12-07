import {prepareArmyStrength} from './army-strength.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createCardPool,difficulties,cardCategories} from '../web/pack-engine.js';

export async function prepareDiscoveryIndex(root){
 const read=path=>JSON.parse(readFileSync(new URL('web'+path,root),'utf8'));
 const demons=read('/data/demons.json'),seed=read('/data/start.json');
 seed.demonTiers.extreme.count=demons.filter(d=>d.status==='MainList').length;
 const artwork=readdirSync(new URL('web/assets/shots/',root));
 seed.heroImages=artwork
  .flatMap(file=>{const match=/^hero-(\d+)\.avif$/.exec(file);return match?[Number(match[1])]:[];});
 writeFileSync(new URL('web/data/start.json',root),JSON.stringify(seed));
 const pool=createCardPool(path=>path==='/data/demons.json'?demons:read(path));
 const lists=await Promise.all(cardCategories.map(pool));
 prepareArmyStrength(root,lists);
 const ids=lists.map(rows=>new Set(rows.map(([id])=>id)));
 const totals=Object.fromEntries(difficulties.map((difficulty,tier)=>[difficulty,ids[tier].size]));
 const illustrated=new Set(artwork.flatMap(file=>{
  const match=/^(\d+)\.(?:webp|avif)$/.exec(file);
  return match?[Number(match[1])]:[];
 }));
 const badgeCards=Object.fromEntries(difficulties.flatMap((difficulty,tier)=>{
  const row=lists[tier].find(([id])=>illustrated.has(id));
  return row?[[difficulty,row]]:[];
 }));
 const entries=ids.flatMap((levels,tier)=>Array.from(levels,id=>[id,tier])).sort(([a],[b])=>a-b);
 const index=JSON.stringify(entries);
 const fingerprint=createHash('sha256').update(index).digest('hex').slice(0,16);
 writeFileSync(new URL('web/data/discovery-index.js',root),'export const discoveryTotals='+JSON.stringify(totals)+';\nexport const collectibleTotal='+new Map(entries).size+
  ';\nexport const badgeCards='+JSON.stringify(badgeCards)+';\n');
 mkdirSync(new URL('dist/',root),{recursive:true});
 writeFileSync(new URL('dist/discovery-index.mjs',root),
  'export const discoveryIndexVersion='+JSON.stringify(fingerprint)+';\nexport const discoveryDifficulties=new Map('+index+');\n');
}
