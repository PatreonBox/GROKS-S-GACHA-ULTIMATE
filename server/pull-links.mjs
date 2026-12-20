import {isUuid,one,reject} from './game-http.mjs';
import {unbannedSql} from './ban-status.mjs';
import {orderedPull} from '../web/pack-engine.js';
import {statsFor} from '../web/battle-engine.js';
import {cardRarity} from '../web/card-rarity.js';
import {formatDrawOdds} from '../web/display-numbers.js';
import {finishLabels} from '../web/card-finishes.js';
import {impossibleCover} from '../web/impossible-cards.js';
import {pullTier,shareablePull} from '../web/pull-rules.js';
import {pullPoster} from './pull-poster-queue.mjs';

// Whitelist the public print, never the inventory, other draws or account details.
function publicPrint(run,item){
 const {row,finish,serial,fresh}=item;
 const [id,title,creator]=row,difficulty=row[6],stars=row[7],mode=row[8],rank=row[10];
 const {maxHp,attack}=statsFor(row,undefined,undefined,finish);
 const rarity=cardRarity(row,rank||0),tier=pullTier(item);
 const odds=formatDrawOdds(item.rollPercent??item.percent);
 const scope=run.starter?'Starter':item.groupLabel||item.rarityLabel||difficulty;
 return {id,title,creator,difficulty,stars,platformer:mode==='Platformer',rank:rank||0,finish,edition:serial||0,
  maxHp,attack,fresh,odds,scope,rarity:rarity.label,color:rarity.color,
  effect:tier&&!tier.buildup?tier.effect:null,base:item.basePercent>0?formatDrawOdds(item.basePercent):null};
}

export function publishPull(db,owner,input){
 const {opening,draw,remove}=input??{};
 if(!isUuid(opening)||!Number.isSafeInteger(draw)||draw<0)reject('Select a card from your pull history.');
 return db.immediate(sql=>{
  const profile=sql.prepare('SELECT player_id FROM game_profiles WHERE owner=? AND '+unbannedSql()).get(owner);
  if(!profile)reject('This save is unavailable.',403);
  const args=[profile.player_id,opening,draw];
  const key=' WHERE player_id=? AND opening_id=? AND draw_index=?';
  if(remove!==undefined){
   if(!isUuid(remove))reject('Invalid share link.');
   sql.prepare('DELETE FROM game_pull_links'+key+' AND code=?').run(...args,remove);
   return {removed:true};
  }
  const existing=sql.prepare('SELECT code FROM game_pull_links'+key).get(...args);
  if(existing)return {code:existing.code};
  const receipt=sql.prepare("SELECT opening FROM game_gacha_history WHERE player_id=? AND opening_id=? AND source='banners'").get(profile.player_id,opening);
  if(!receipt)reject('This pull is unavailable.',404);
  const run=JSON.parse(receipt.opening);
  const item=orderedPull(run).find(entry=>entry.drawIndex===draw);
  if(!shareablePull(run,item))reject('This Standard pull does not qualify for sharing.',403);
  const code=crypto.randomUUID();
  sql.prepare('INSERT INTO game_pull_links(code,player_id,opening_id,draw_index,snapshot) VALUES(?,?,?,?,?)')
   .run(code,...args,JSON.stringify(publicPrint(run,item)));
  return {code};
 });
}

const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function sharePage(url,card){
 const title=card.title+' · '+card.rarity+(card.finish==='standard'?'':' '+finishLabels[card.finish])+' | GD Kingdom';
 const caption=(card.fresh?'New discovery':'Rare pull')+' · Standard banner · '+card.scope+(card.finish==='standard'?'':' + '+finishLabels[card.finish])+' · '+card.odds+' · View the card in 3D';
 const poster=url+'/preview.jpg';
 const css=['style','packs','rare-reveal','gd-text','card-foils','card-rarity','card-frame','pull-view'];
 return `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escape(title)}</title><meta name="theme-color" content="${card.color}">
<meta property="og:site_name" content="Geometry Dash Kingdom"><meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(caption)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${poster}">
<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(title)}"><meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${poster}"><link rel="icon" href="/interface-art/branding/winter-icon.png">
${css.map(name=>'<link rel="stylesheet" href="/'+name+'.css">').join('')}
</head><body class="pull-view" style="--ink:${card.color}">
<main id="pull-showcase" data-print="${escape(JSON.stringify(card))}">
<header><a href="/"><img src="/assets/gd-kingdom-wordmark.png" alt="GD Kingdom"></a><span>Standard banner</span></header>
<section class="showcase-body">
 <div class="showcase-stage">
  <div class="turn-space"><div class="package-float"></div>
  <div role="group" tabindex="0" class="turn-handle" aria-label="Rotate card"></div></div>
  <div class="turn-tools"><button type="button" data-reset-view>Reset</button><span>Drag to rotate</span><button type="button" data-turn>Flip</button></div>
 </div>
 <div class="showcase-copy">
  <div class="pull-kicker"><img src="/assets/ui/rarities/${card.rarity.toLowerCase()}.png" alt="">${card.fresh?'New discovery':'Rare pull'}</div>
  <h1>${escape(card.title)}</h1>
  <div id="details"></div>
  <div class="pull-odds"><strong>${escape(card.odds)}</strong><span id="scope"></span></div>
  <div class="pull-buttons">
   ${card.effect?'<button type="button" class="watch">Replay reveal</button>':''}
   <a href="/" class="play">Play GD Kingdom</a>
  </div>
 </div>
</section>
<noscript><img src="${poster}" alt="${escape(title)}" style="max-width:100%"></noscript>
</main><script type="module" src="/pull-view.js"></script></body></html>`;
}

export async function pullResponse(request,db,readAsset){
 const {origin,pathname}=new URL(request.url);
 const [,base,code,part,...rest]=pathname.split('/');
 const image=part==='preview.jpg',head=request.method==='HEAD';
 const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
 if(!head&&request.method!=='GET')return new Response(null,{status:405,headers});
 const row=db&&base==='pull'&&isUuid(code)&&!rest.length&&(!part||image)&&await one(db,
  'SELECT l.snapshot FROM game_pull_links l JOIN game_profiles p USING(player_id) WHERE l.code=? AND '+unbannedSql('p'),code);
 if(!row)return new Response(head?null:'This GD Kingdom pull link is unavailable.',{status:404,headers});
 const card=JSON.parse(row.snapshot);
 const local=impossibleCover(card.id)||'/assets/shots/'+card.id+'.webp';
 card.cover=readAsset.has(local)?local:'';
 if(image){
  headers['Content-Type']='image/jpeg';
  try{return new Response(head?null:await pullPoster(code,card,readAsset),{headers})}
  catch(error){
   console.warn('Pull poster unavailable',error.message);
   return new Response(head?null:await readAsset('/title/kingdom-share.jpg'),{headers});
  }
 }
 headers['Content-Type']='text/html; charset=utf-8';
 return new Response(head?null:sharePage(origin+'/pull/'+code,card),{headers});
}
