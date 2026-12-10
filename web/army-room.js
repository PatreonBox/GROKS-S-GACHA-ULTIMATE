import {gameRead} from './game-client.js';
import {gdText,setGdText} from './gd-text.js';
import {loadingMarkup} from './loading.js';
import {armyChapters,armySeries,findArmySeries,seriesCleared,seriesUnlocked,seriesFinaleReward,chapterCleared,chapterUnlocked,chapterGems,seriesStageGems,seriesKeyPlan,seriesKeyBudget,configureTrilogy,armyLoot,armyTrialIds,armyRivals,beginArmyRun,startArmyBattle,settleArmyBattle} from './army-trilogy.js';
import {armySeriesPickerMarkup,createArmySeriesPicker} from './army-series-picker.js';
import {stat} from './card-economy.js';
import {difficulties,readCollection,pool} from './pack-engine.js';
import {armyLimit,armySpeed,armyMaps,armyBackdrops,backdropSource,armyFrame,armyStats,mixedSquad,makeArmyBattle,stepArmy} from './army-battle.js';
import {armyCameraPitch,createArmyWorld} from './army-world.js';
import {combatWindup} from './combat-scene.js';
import {isCombatSpell} from './combat-reaction-sounds.js';
import {skillsFor} from './card-skills.js';
import {ico} from './icons.js';
import {cardStat,playableCard,cardQuantity} from './card-frame.js';
import {cardPrintSurface} from './card-print.js';
import {armyPrint} from './squad-print.js';
import {cardRarity} from './card-rarity.js';
import {battleNavigation} from './battle-navigation.js';
import {playerProgress} from './player-progression.js';

const fixed=armyFrame;
const deploymentCountdown=2.65;
const rosterPageSize=24;
const benchmarkLabel='Unranked · Top Extreme encounter strength';
const resultText={won:'Victory',lost:'Army defeated',draw:'Draw',retreated:'Army withdrew'};
const currencies={coins:'coin',gems:'gem'};
const money=(kind,n,{printed=true}={})=>{
 const label=kind==='demonKeys'?(n===1?'key':'keys'):n===1?currencies[kind]:kind;
 const image=kind==='demonKeys'?ico('demonKey'):'<img src="/assets/packs/'+currencies[kind]+'.png" alt="">';
 const amount=stat(n)+' '+label;
 return '<span class="army-money" data-currency="'+kind+'" title="'+n.toLocaleString('en-US')+' '+label+
  '">'+image+(printed?gdText(amount,kind==='coins'?'gold':'white'):amount)+'</span>';
};
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const timeText=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const panKeys={KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};
const panDirections={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};

export function createArmyRoom({root,sound,coverSource,enc,getWallet,applyWallet,rewards,onBattleChange}){
 let open=false,world=null,frame=0,readId=0,poolId=0;
 let inventory=[],deployment=[],sample=[],arena=armySeries[0].map,tier=1,chapter=0,query='',ready=false,loaded=false,poolError=false,collectionError=false;
 let trilogy=armySeries[0],lastTrilogy=trilogy,seriesPicker,skirmishTier=1,rosterPage=0;
 let equipment,retreatPrompt,equipmentOpener;
 let battle=null,phase='setup',countdown=0,accumulator=0,clock=0,renderAt=-1,previous=0,drag=null;
 let casts=[],bursts=[],recentMove='',nextMove=0,lastStats=-1,slotsStamp='',cueTime=new Map();
 let reportBattle=null,reportRows=[];
 let payoutState='',receipt=null,hovered=null,pinned=null,cursor=null,callouts=[];
 let lastCheckpoint=0,restoreId=0;
 const playing=()=>['countdown','live','paused'].includes(phase);
 const routeLocked=()=>!canChangeChallenge();
 const view={zoom:1,x:0,y:0};
 const camera={...view};
 const pointers=new Map(),heldKeys=new Set();
 let pinch=null;
 const currentChapter=()=>trilogy?.stages[chapter]||armyChapters[chapter];
 const progress=(wallet,i)=>trilogy?seriesCleared(wallet,trilogy.key,i):chapterCleared(wallet,tier,i);
 const unlocked=(wallet,i)=>trilogy?seriesUnlocked(wallet,trilogy.key,i):chapterUnlocked(wallet,tier,i);
 const canChangeChallenge=()=>phase==='setup'||phase==='done'&&payoutState==='paid';
 let backdrops={};
 try{
  const saved=JSON.parse(localStorage.getItem('gdlb.armyBackdrops'));
  if(saved&&typeof saved==='object')backdrops=saved;
 }catch{}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const el=name=>root.querySelector('[data-army-'+name+']');
 const ids=()=>deployment.map(c=>Number(c.row[0]));
 const active=id=>!(getWallet()?.injuries?.[id]>Date.now());
 const limit=card=>Math.max(0,(card.trial?1:card.copies)-ids().filter(id=>id===Number(card.row[0])).length);
 const portrait=row=>'<span class="army-card-art"><img src="'+enc(coverSource(row[0]))+'" alt="" loading="lazy">'+cardPrintSurface(cardRarity(row))+'</span>';
 const action=(key,text,primary=false)=>'<button type="button" class="'+(primary?'bt-primary':'outline')+'" data-army-act="'+key+'">'+text+'</button>';
 function markup(){
  const skies=Object.entries(armyBackdrops).map(([key,name])=>'<option value="'+key+'">'+name+'</option>').join('');
  return '<div class="bt-heading army-heading"><div><h1>'+gdText('Army mode')+'</h1><p>Deploy up to 10 cards in real-time battles.</p></div></div>'+
  '<div data-army-mode-links></div>'+
  '<section class="army-trilogy gd-list-board" aria-label="Army Trilogies"><div class="army-series-heading"><div><h2 data-army-mode-title>Army Trilogies</h2><span data-army-tier></span></div>'+
  '<div class="army-series-tabs" role="group" aria-label="Army challenge type"><button type="button" class="outline" data-army-act="series">'+gdText('Trilogies')+'</button><button type="button" class="outline" data-army-act="skirmish">'+gdText('Skirmish')+'</button></div></div>'+
  '<div class="army-series-summary" data-army-series-controls><div class="army-series-info" data-army-series-info></div>'+
  '<button type="button" class="outline army-series-open" data-army-act="browse-series" aria-haspopup="dialog"><img class="trilogy-emblem" src="/interface-art/frames/trilogies.webp" alt="">'+gdText('Select trilogy')+ico('right')+'</button></div>'+
  '<div class="army-chapters" data-army-chapters role="group" aria-label="Trilogy levels"></div></section>'+
  '<div class="army-layout"><section class="army-stage" aria-label="Army battlefield">'+
  '<div class="army-field" data-army-field tabindex="0" aria-label="3D battlefield. Drag or use WASD or the arrow keys to pan. Pinch or use plus and minus to zoom."><div class="army-field-head"><div><small data-army-chapter-name></small><h2 data-army-mapname></h2></div><span class="army-timer" data-army-time>0:00</span></div>'+
  '<img class="army-stage-art" data-army-stage-art alt="" hidden>'+
  '<div class="army-floaters" data-army-floaters aria-hidden="true"></div>'+
  '<div class="army-inspect" data-army-inspect hidden></div>'+
  '<div class="army-score" data-army-score></div><div class="army-countdown" data-army-count aria-live="polite" hidden></div>'+
  '<div class="army-outcome" data-army-result role="status" hidden></div></div>'+
  '<div class="army-strip"><div class="army-feed" data-army-feed></div><div class="army-camera" role="group" aria-label="Army camera">'+
  '<small class="army-camera-hint">Drag or use WASD to pan</small>'+
  '<button class="iconbtn" type="button" data-army-act="audio" aria-label="Battle audio" aria-pressed="'+sound.enabled+'">'+ico(sound.enabled?'volume':'muted')+'</button>'+
  '<button class="iconbtn" type="button" data-army-act="left" title="Pan left" aria-label="Pan left">'+ico('left')+'</button>'+
  '<button class="iconbtn" type="button" data-army-act="up" title="Pan up" aria-label="Pan up">'+ico('up')+'</button>'+
  '<button class="iconbtn" type="button" data-army-act="down" title="Pan down" aria-label="Pan down">'+ico('down')+'</button>'+
  '<button class="iconbtn" type="button" data-army-act="right" title="Pan right" aria-label="Pan right">'+ico('right')+'</button>'+
  '<span class="army-camera-zoom"><button class="iconbtn" type="button" data-army-act="reset" title="Center camera" aria-label="Center camera">'+ico('camera')+'</button>'+
  '<button class="iconbtn" type="button" data-army-act="zoom-out" title="Zoom out" aria-label="Zoom out">'+ico('zoomOut')+'</button>'+
  '<output data-army-zoom aria-label="Camera zoom">100%</output>'+
  '<button class="iconbtn" type="button" data-army-act="zoom-in" title="Zoom in" aria-label="Zoom in">'+ico('zoomIn')+'</button></span></div></div>'+
  '<div class="army-command"><div class="army-spoils" data-army-spoils></div><div class="army-actions" data-army-command></div></div>'+
  '<p class="army-feedback" data-army-feedback role="status" hidden></p></section>'+
  '<aside class="army-panel" aria-label="Army deployment">'+
  '<div class="army-config" data-army-config><div class="army-panel-head"><h2>'+gdText('Deployment')+'</h2><b data-army-total></b></div>'+
  '<button type="button" class="outline army-equip-open" aria-haspopup="dialog" aria-controls="armyEquipment" data-army-act="deployment" data-army-equip-open>'+
  '<img class="gd-ui-icon" src="/assets/ui/my-cards-backpack.webp" alt="">'+gdText('Equip army')+'</button>'+
  '<div class="army-slots" data-army-slots aria-label="Deployed cards"></div>'+
  '<div class="army-settings"><label class="army-tier-setting" for="armyDifficulty">Rival difficulty<select id="armyDifficulty">'+
  difficulties.slice(1).map((d,i)=>'<option value="'+(i+1)+'">'+d+'</option>').join('')+'</select></label>'+
  '<fieldset class="army-maps"><legend>Battle map</legend>'+Object.entries(armyMaps).map(([key,m])=>
   '<button type="button" data-army-map="'+key+'" style="--preview:url('+backdropSource(m.backdrop)+')" aria-pressed="false"><span>'+m.name+'</span></button>').join('')+'</fieldset><label class="army-backdrop-setting" for="armyBackdrop">Backdrop<select id="armyBackdrop">'+skies+'</select></label></div>'+
  '</div>'+
  '<div class="army-stats" data-army-stats hidden><div class="army-panel-head"><h2>Field report</h2></div><div data-army-standing></div></div></aside></div>'+
  '<dialog class="player-dialog army-equipment" id="armyEquipment" data-army-equipment aria-labelledby="armyEquipTitle">'+
  '<div class="player-dialog-head"><h2 id="armyEquipTitle">'+gdText('Equip army')+'</h2><button type="button" class="army-equip-close sheet-control" data-army-act="close-equipment" aria-label="Close equipment">'+ico('x')+'</button></div>'+
  '<div class="army-equip-squad"><div class="army-panel-head"><h3>'+gdText('Deployed')+'</h3><b data-army-equip-total></b>'+action('clear',ico('trash')+gdText('Clear'))+'</div>'+
  '<div class="army-equip-slots" data-army-equip-slots role="group" aria-label="Deployed cards"></div></div>'+
  '<div class="army-equip-search"><label for="armyEquipSearch" data-army-library>'+gdText('Your cards')+'</label><input id="armyEquipSearch" type="search" data-army-search aria-label="Search available cards" placeholder="Name, difficulty or ID" maxlength="80"></div>'+
  '<div class="army-equip-results" data-army-equip-results><div class="army-roster" data-army-roster></div></div>'+
  '<div class="army-equip-footer"><p role="status" data-army-roster-count></p><div class="army-equip-pages" data-army-pages aria-label="Card pages" role="group" hidden>'+
  '<button type="button" data-army-page="-1" aria-label="Previous page">'+ico('left')+'</button><span data-army-page-number></span>'+
  '<button type="button" data-army-page="1" aria-label="Next page">'+ico('right')+'</button></div>'+action('close-equipment',gdText('Done'),true)+'</div></dialog>'+
  '<dialog class="battle-retreat army-retreat-dialog" data-army-retreat-dialog id="armyRetreat" aria-labelledby="armyRetreatTitle">'+
  '<h2 id="armyRetreatTitle">'+gdText('Retreat from Army battle?')+'</h2><div class="army-retreat-actions">'+
  '<button type="button" class="outline" data-army-act="keep-fighting" autofocus>'+gdText('Keep fighting')+'</button>'+
  '<button type="button" class="outline" data-army-act="confirm-retreat">'+gdText('Confirm retreat')+'</button></div></dialog>'+
  armySeriesPickerMarkup;
 }
 function message(text){
  const feedback=el('feedback');feedback.hidden=!text;feedback.textContent=text;
 }
 function patchControl(){
  const command=el('command');
  const next=phase==='setup'?(world&&deployment.length&&ready&&!poolError&&!collectionError?'ready':'wait'):phase;
  const stamp=[next,poolError||collectionError,payoutState,trilogy?.key,chapter,battle?.status].join('|');
  if(command.dataset.stamp===stamp)return;
  command.dataset.stamp=stamp;
  const retreat='<button type="button" class="outline" data-army-act="retreat" aria-haspopup="dialog" aria-controls="armyRetreat">'+ico('exit')+gdText('Retreat')+'</button>';
  const controls={
   ready:action('start',ico('battle')+' '+gdText('Start battle'),true),
   wait:poolError||collectionError?action('retry',ico('retry')+' Retry loading'):'<button type="button" class="bt-primary" disabled>'+ico('battle')+' '+gdText('Start battle')+'</button>',
   starting:'<span role="status">Starting battle…</span>',
   restoring:'<span role="status">Restoring battle…</span>',
   'restore-error':action('restore',ico('retry')+' Retry restoring battle',true),
   countdown:retreat,
   live:action('pause',gdText('Pause'))+retreat,
   paused:action('resume',gdText('Resume battle'),true)+retreat,
   done:payoutState==='saving'?'<span class="army-saving">Saving rewards…</span>':
    payoutState==='error'?action('retry-loot',ico('retry')+' Retry rewards',true):
    (battle?.status==='won'&&chapter<armyChapters.length-1?action('next','Next level '+ico('right'),true):action('rematch',ico('retry')+' Rematch',true))+
    '<button type="button" class="outline" data-army-act="edit" aria-haspopup="dialog" aria-controls="armyEquipment">'+gdText('Edit squad')+'</button>'
  };
  command.innerHTML=controls[next];
 }
 function deployedPrint(card,index){
  const copyIndex=deployment.slice(0,index).filter(other=>other.row[0]===card.row[0]).length;
  return {...card,...armyPrint(card,getWallet(),copyIndex)};
 }
 function slots(){
  const prints=deployment.map(deployedPrint);
  const stamp=prints.map(c=>[c.row[0],c.finish,c.edition,c.condition,JSON.stringify(c.training)].join('/')).join(',');
  if(stamp===slotsStamp)return;slotsStamp=stamp;
  el('total').textContent=deployment.length+' / '+armyLimit;
  el('slots').innerHTML=Array.from({length:armyLimit},(_,i)=>{
   const c=prints[i],n=String(i+1).padStart(2,'0');
   return c?playableCard(c,coverSource,{tag:'button',stats:armyStats(c.row,c.training,undefined,undefined,c.finish,c.condition),classes:'army-slot-print',
    attrs:'data-army-remove="'+i+'" title="Remove '+enc(c.row[1])+'" aria-label="Remove '+enc(c.row[1])+'"',
    flags:'<span class="card-action-tag">'+n+' ×</span>'})
    :'<span class="army-empty-slot" aria-label="Empty slot '+(i+1)+'">'+n+'</span>';
  }).join('');
 }
 function roster(){
  if(!equipment.open)return;
  const list=el('roster');
  const filter=query.trim().toLowerCase().split(/\s+/).filter(Boolean),usable=inventory.filter(c=>active(c.row[0]));
  const trial=inventory.length>0&&inventory.every(c=>c.trial);
  const pages=el('pages'),count=el('roster-count');
  setGdText(el('library'),trial?'Trial cards':'Your cards');
  if(collectionError||!loaded){
   pages.hidden=true;setGdText(count,'');
   list.innerHTML=collectionError?'<p>'+gdText('Could not load your cards')+' '+action('retry',gdText('Retry'))+'</p>':loadingMarkup('Loading cards…');
   return;
  }
  const filtered=filter.length?usable.filter(c=>{
   const search=[c.row[1],c.row[2],c.row[6],c.row[0],armyStats(c.row).style].join(' ').toLowerCase();
   return filter.every(word=>search.includes(word));
  }):usable;
  const totalPages=Math.max(1,Math.ceil(filtered.length/rosterPageSize));
  rosterPage=clamp(rosterPage,0,totalPages-1);
  setGdText(count,stat(filtered.length)+(filtered.length===1?' card':' cards'));
  pages.hidden=totalPages<2;
  setGdText(el('page-number'),(rosterPage+1)+' / '+totalPages);
  pages.firstElementChild.disabled=rosterPage===0;
  pages.lastElementChild.disabled=rosterPage+1===totalPages;
  if(!filtered.length){list.innerHTML='<p>'+gdText(filter.length?'No matching cards':inventory.length?'Your cards are recovering':'No cards available')+'</p>';return}
  list.innerHTML=filtered.slice(rosterPage*rosterPageSize,(rosterPage+1)*rosterPageSize).map(c=>{
   const id=c.row[0],name=enc(c.row[1]),canAdd=deployment.length<armyLimit&&limit(c)>0;
   const print=armyPrint(c,getWallet()),kit=skillsFor(c.row);
   const detail=armyStats(c.row,print.training,kit,undefined,print.finish,print.condition),skill=enc(kit.signatureName);
   return playableCard({...c,...print},coverSource,{tag:'button',stats:detail,classes:'army-pick',
    attrs:'data-army-add="'+id+'" '+(canAdd?'':'disabled')+' aria-label="Deploy '+name+'" title="'+detail.role+' · '+skill+'"',
    flags:cardQuantity(limit(c))});
  }).join('');
 }
 function drawEquipped(){
  if(!equipment.open)return;
  setGdText(el('equip-total'),deployment.length+' / '+armyLimit);
  equipment.querySelector('[data-army-act="clear"]').disabled=!deployment.length;
  el('equip-slots').innerHTML=deployment.map((card,i)=>{
   const name=enc(card.row[1]);
   return '<button type="button" class="outline" data-army-remove="'+i+'" aria-label="Remove '+name+'" title="'+name+'">'+
    '<span>'+name+'</span>'+ico('removeCopy')+'</button>';
  }).join('')||'<p>'+gdText('Tap a card to deploy it')+'</p>';
 }
 function openEquipment(button){
  if(phase!=='setup'||equipment.open)return;
  equipmentOpener=button;
  equipment.showModal();drawEquipped();roster();
  el('search').focus({preventScroll:true});
 }
 function chooseSeries(next){
  if(!canChangeChallenge())return;
  if(next===trilogy){
   if(phase==='done'||!ready)chooseRivals();
   return;
  }
  trilogy=next;
  if(next)lastTrilogy=next;
  arena=next?.map||'harbor';
  tier=next?.stages[0].tier||skirmishTier;
  chapter=[2,1,0].find(i=>unlocked(getWallet(),i)&&!progress(getWallet(),i))??2;
  if(next)tier=currentChapter().tier;
  sound.play('select');chooseRivals();
 }
 function chapterControls(){
  const wallet=getWallet(),chips=el('chapters'),mark=trilogy?wallet?.armySeries?.[trilogy.key]||0:wallet?.armyTrilogy?.[tier]||0;
  const editable=canChangeChallenge(),lineup=trilogy?.key||'skirmish',stamp=[lineup,tier,chapter,editable,mark].join('|');
  if(chips.dataset.stamp===stamp)return;chips.dataset.stamp=stamp;
  const stages=trilogy?.stages||armyChapters,clears=stages.filter((_,i)=>progress(wallet,i)).length,info=el('series-info');
  el('mode-title').innerHTML=gdText(trilogy?'Army Trilogies':'Army Skirmish');
  setGdText(el('tier'),(trilogy?difficulties[trilogy.challenge.tier]+' · '+trilogy.challenge.order+' / '+armySeries.length:difficulties[tier])+' · '+clears+'/3 cleared');
  el('series-controls').hidden=!trilogy;
  for(const key of ['series','skirmish','browse-series'])root.querySelector('[data-army-act="'+key+'"]').disabled=!editable;
  root.querySelector('[data-army-act="series"]').setAttribute('aria-pressed',String(!!trilogy));
  root.querySelector('[data-army-act="skirmish"]').setAttribute('aria-pressed',String(!trilogy));
  const bonus=trilogy&&seriesFinaleReward(trilogy),keyPlan=trilogy&&seriesKeyPlan(wallet,trilogy);
  info.hidden=!trilogy;
  info.innerHTML=trilogy?'<div><b>'+gdText(trilogy.name)+'</b><small>'+gdText((trilogy.group==='series'?'GD level series':'GD community trio')+' · '+seriesKeyBudget(trilogy)+' keys across 3 clears')+'</small></div><div class="army-series-prize">'+
   (clears===3?'<b>'+ico('check')+gdText('Trilogy cleared')+'</b>':'<small>'+gdText('Finale bonus')+'</small>'+money('coins',bonus.coins)+money('gems',bonus.gems)+money('demonKeys',keyPlan.finale))+'</div>':'';
  if(chips.dataset.lineup!==lineup){
   chips.dataset.lineup=lineup;
   chips.innerHTML=stages.map((stage,i)=>'<button type="button" data-army-chapter="'+i+'"><span class="army-chapter-icon"></span>'+
    (trilogy?portrait(stage.row):'')+'<span><b>'+enc(stage.name)+'</b><small></small></span></button>').join('');
  }
  stages.forEach((stage,i)=>{
   const button=chips.children[i],clear=progress(wallet,i),locked=!unlocked(wallet,i);
   const note=trilogy?(stage.note||stage.row[6])+' · '+stage.count+' rivals':stage.count+' rivals';
   const firstKeys=trilogy&&!clear?keyPlan.stages[i]:0;
   button.disabled=locked||!editable;
   button.setAttribute('aria-pressed',String(i===chapter));
   button.title=locked?'Clear '+stages[i-1].name+' to unlock':stage.tactic?.description||stage.name;
   button.firstElementChild.innerHTML=clear?ico('check'):locked?ico('lock'):String(i+1);
   button.querySelector('small').textContent=note+(clear?' · cleared':firstKeys?' · +'+firstKeys+(firstKeys===1?' key':' keys'):'');
  });
  el('chapter-name').textContent=trilogy?trilogy.name+' · '+(chapter+1)+'/3':'Skirmish · '+currentChapter().name;
 }
 function lootPreview(){
  const box=el('spoils');
  const first=!progress(getWallet(),chapter),prize=first&&chapter===2&&trilogy?seriesFinaleReward(trilogy):{coins:0,gems:0,demonKeys:0};
  const keyPlan=trilogy&&seriesKeyPlan(getWallet(),trilogy);
  const keys=first&&trilogy?keyPlan.stages[chapter]+(chapter===2?keyPlan.finale:0):0;
  box.innerHTML=phase==='setup'&&battle?'<small>On clear</small>'+money('coins',armyLoot(battle).total+prize.coins)+
   (first?'<span class="army-first-clear" title="First clear bonus">'+money('gems',(trilogy?seriesStageGems(trilogy,chapter):chapterGems(tier,chapter))+prize.gems)+(keys?money('demonKeys',keys):'')+'</span>':''):'';
  box.hidden=!box.innerHTML;
 }
 function mapControls(){
  const map=armyMaps[arena],field=el('field');
  const key=trilogy?.backdrop||(Object.hasOwn(armyBackdrops,backdrops[arena])?backdrops[arena]:map.backdrop);
  field.style.setProperty('--sky','url('+backdropSource(key)+')');field.dataset.map=arena;field.dataset.backdrop=key;
  stageArt(trilogy?currentChapter().row:null);
  renderAt=-1;
  root.querySelector('#armyBackdrop').value=key;
  root.querySelector('.army-backdrop-setting').hidden=Boolean(trilogy);
  el('mapname').textContent=trilogy?currentChapter().name:map.name;el('mapname').title=trilogy?currentChapter().tactic.description:map.description;
  root.querySelector('.army-tier-setting').hidden=Boolean(trilogy);
  root.querySelector('#armyDifficulty').value=tier;
  root.querySelectorAll('[data-army-map]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.armyMap===arena)));
 }
 let backdropUrls=[];
 function stageArt(row){
  const image=el('stage-art'),field=el('field'),id=row?.[0];
  if(image.dataset.level===String(id||''))return;
  image.dataset.level=String(id||'');
  image.hidden=true;delete field.dataset.stageArt;
  backdropUrls=[];
  if(!id){image.removeAttribute('src');return;}
  const src=coverSource(id);
  backdropUrls=src.startsWith('/api/thumbnail/')?['/api/thumbnail/'+id+'/high',src,'https://levelthumbs.prevter.me/thumbnail/'+id+'/high']:[src];
  if(row[6]==='Extreme Demon')backdropUrls.push('https://raw.githubusercontent.com/All-Rated-Extreme-Demon-List/Thumbnails/main/levels/full/'+id+'.webp');
  image.src=backdropUrls.shift();
 }
 function buildBattle(){
  const players=deployment.map(deployedPrint);
  battle=sample.length?configureTrilogy(makeArmyBattle(players,sample,arena,tier,Math.random,{preview:true}),chapter,trilogy?.key):null;
  if(battle)world?.prepare(battle.teams);
  casts=[];bursts=[];clock=0;renderAt=-1;recentMove='';lastStats=-1;nextMove=0;cueTime.clear();
  clearCallouts();hovered=pinned=null;showInspector(null);
 }
 function refreshSetup(){
  if(phase!=='setup')return;
  buildBattle();slots();drawEquipped();roster();mapControls();chapterControls();lootPreview();patchControl();updateHud(true);
 }
 async function refreshCollection(){
  if(!open)return;
  const id=++readId;
  try{
   const records=await readCollection(),easy=records.length?null:await pool('Easy');
   if(id!==readId||!open)return;
   const old=inventory;
   const stats=new Map(records.map(card=>{
    const {training,finish,condition}=armyPrint(card,getWallet());
    return [card.id,armyStats(card.row,training,undefined,undefined,finish,condition)];
   }));
   inventory=records.length?records.sort((a,b)=>{
    const x=stats.get(a.id),y=stats.get(b.id);
    return y.tier-x.tier||y.attack-x.attack||a.row[1].localeCompare(b.row[1]);
   }):armyTrialIds.map(id=>easy.find(r=>r[0]===id)).filter(Boolean).map(row=>({row,trial:true,copies:1}));
   const seen=new Map(),byId=new Map(inventory.map(c=>[Number(c.row[0]),c]));
   deployment=deployment.flatMap(c=>{
    const id=Number(c.row[0]),next=byId.get(id),count=(seen.get(id)||0)+1;
    if(!next||count>next.copies||!active(id))return [];
    seen.set(id,count);return [next];
   });
   if(!old.length||old.every(c=>c.trial)&&!inventory.some(c=>c.trial)&&!deployment.length)deployment=mixedSquad(inventory.filter(c=>active(c.row[0])),4);
   loaded=true;collectionError=false;refreshSetup();
  }catch{
   if(id!==readId||!open)return;
   collectionError=true;loaded=false;refreshSetup();if(phase==='setup')message('Your roster could not load. Try again.');
  }
 }
 async function chooseRivals(){
  if(trilogy)tier=currentChapter().tier;
  const id=++poolId;
  ready=false;poolError=false;sample=[];
  if(phase==='done'){
   payoutState='';receipt=null;battle=null;
   setPhase('setup');sound.stop();
  }
  refreshSetup();
  try{
   const rows=await pool(difficulties[tier]);
   if(id!==poolId||!open)return;
   if(!rows.length)throw Error('No rival cards');
   sample=armyRivals(rows,tier,chapter,trilogy,id=>coverSource(id).startsWith('/assets/'));
   ready=true;refreshSetup();if(!collectionError&&world)message('');
  }catch{
   if(id!==poolId||!open)return;
   poolError=true;refreshSetup();message('Rival cards could not load. Try again.');
  }
 }
 function tally(units,side){
  const alive=units.filter(u=>u.hp>0).length,stat=units.reduce((n,u)=>n+u.hp,0)/Math.max(1,units.reduce((n,u)=>n+u.maxHp,0));
  return '<div class="army-team" data-side="'+side+'"><span>'+(side?'Rivals':'Your army')+'<b>'+alive+' / '+units.length+'</b></span><i style="--hp:'+stat+'"></i></div>';
 }
 function fieldReport(){
  if(!battle)return;
  const standing=el('standing');
  if(reportBattle!==battle){
   reportBattle=battle;
   standing.innerHTML=battle.teams.map((units,side)=>'<section data-side="'+side+'"><h3>'+(side?'Rivals':'Your army')+'</h3>'+units.map(u=>
    '<details class="army-report-row"><summary><b>'+enc(u.name)+(u.captain?' '+ico('crown'):'')+'</b><i class="army-report-caret" aria-hidden="true"></i>'+
    '<span class="army-stat-pair">'+cardStat('hp',u.hp)+cardStat('attack',u.attack)+'<span class="army-unit-state"></span></span>'+
    '<span class="army-report-hp" aria-hidden="true"></span></summary><div class="army-report-detail">'+
    '<span>'+enc(u.role+' · '+u.style+' · Lv. '+u.level)+'</span>'+(u.benchmark?'<span class="army-benchmark">'+benchmarkLabel+'</span>':'')+
    '<span data-army-exact></span></div></details>'
   ).join('')+'</section>').join('');
   const units=battle.teams.flat();
   reportRows=Array.from(standing.querySelectorAll('details'),(row,i)=>({
    unit:units[i],row,stat:row.querySelector('.game-card-stat'),hp:row.querySelector('.game-card-stat-value > span'),
    state:row.querySelector('.army-unit-state'),detail:row.querySelector('[data-army-exact]')
   }));
  }
  for(const entry of reportRows){
   const {unit,row}=entry;
   if(entry.lastHp===unit.hp&&entry.lastShield===unit.shield)continue;
   entry.lastHp=unit.hp;entry.lastShield=unit.shield;
   entry.hp.textContent=stat(unit.hp);
   const health=stat(unit.hp)+' / '+stat(unit.maxHp)+' HP';
   entry.stat.title=health;
   entry.detail.textContent=health+' · '+stat(unit.attack)+' ATK'+(unit.shield?' · '+stat(unit.shield)+' shield':'');
   entry.state.textContent=unit.hp?(unit.shield?'Shield '+stat(unit.shield):''):'KO';
   row.classList.toggle('is-ko',!unit.hp);
   row.style.setProperty('--hp',unit.hp/unit.maxHp);
  }
 }
 function updateHud(force=false){
  const time=battle?.time||0,beats=Math.floor(time*5);
  if(!force&&beats===lastStats)return;
  lastStats=beats;
  const left=battle?.teams[0]||[],right=battle?.teams[1]||[];
  el('time').textContent=timeText(time/armySpeed);
  el('score').innerHTML=tally(left,0)+tally(right,1);
  const encounter=currentChapter().tactic?.name||currentChapter().count+' rivals';
  const feed=recentMove||(phase==='setup'?(ready&&loaded?encounter+(right.at(-1)?.benchmark?' · '+benchmarkLabel:''):'Preparing the arena…'):'Armies advancing');
  const feedEl=el('feed');if(feedEl.textContent!==feed)feedEl.textContent=feed;
  if(phase!=='setup')fieldReport();
 }
 function setPhase(next){
  phase=next;root.dataset.phase=next;
  if(next!=='setup'){seriesPicker.close();if(equipment.open)equipment.close()}
  if(!playing()&&retreatPrompt.open)retreatPrompt.close();
  el('config').hidden=next!=='setup';el('stats').hidden=next==='setup';el('count').hidden=next!=='countdown'&&next!=='paused';
  el('field').dataset.phase=next;el('result').hidden=next!=='done';
  chapterControls();lootPreview();patchControl();updateHud(true);
  onBattleChange?.();
 }
 function countdownCue(number){
  if(!sound.playCombatSupport('countdown'+number,{level:.56}))sound.play('telegraph',{level:.49});
 }
 const checkpointKey=id=>'gdlb.armyCheckpoint.'+id;
 function checkpoint(){
  if(!battle?.id||!playing()&&!(phase==='done'&&payoutState!=='paid'))return;
  try{localStorage.setItem(checkpointKey(battle.id),JSON.stringify({
   frames:battle.frames,phase,countdown,withdrawn:battle.status==='retreated'
  }))}catch{}
 }
 function clearCheckpoint(id){
  try{localStorage.removeItem(checkpointKey(id))}catch{}
 }
 window.addEventListener('pagehide',checkpoint);
 function loadRun(run){
  poolId++;
  arena=run.map;tier=run.tier;chapter=run.chapter;trilogy=findArmySeries(run.seriesKey)||null;
  if(trilogy)lastTrilogy=trilogy;
  let saved;
  try{saved=JSON.parse(localStorage.getItem(checkpointKey(run.id)))}catch{}
  const restarted=beginArmyRun(run);
  const max=Math.min(10801,Math.max(0,Math.floor((Date.now()-run.started+500)/1000*armySpeed/fixed)));
  const frames=Number.isSafeInteger(saved?.frames)?clamp(saved.frames,0,max):0;
  for(let i=0;i<frames&&restarted.status==='fighting';i++)stepArmy(restarted,fixed);
  buildBattle();battle=restarted;world?.prepare(battle.teams);mapControls();
  payoutState='';receipt=null;accumulator=0;clock=battle.time;previous=0;
  countdown=Number.isFinite(saved?.countdown)?clamp(saved.countdown,.1,deploymentCountdown):deploymentCountdown;
  message(world?'':'The 3D renderer could not start. You can still retreat.');
  if(saved?.withdrawn&&battle.status==='fighting')battle.status='retreated';
  if(battle.status!=='fighting'){summary(battle.status);return}
  const next=!world||saved?.phase==='paused'?'paused':saved?.phase==='live'?'live':'countdown';
  setGdText(el('count'),next==='paused'?'Paused':Math.ceil(countdown));
  setPhase(next);checkpoint();
  if(next==='countdown')countdownCue(Math.ceil(countdown));
 }
 async function restoreRun(messageOnEmpty=''){
  if(phase==='restoring')return;
  const id=++restoreId;
  setPhase('restoring');
  try{
   const run=await gameRead('army-run');
   if(id!==restoreId||!open)return;
   if(run){loadRun(run);return}
   if(getWallet()?.activeArmyRunId)applyWallet(await gameRead('wallet'));
   setPhase('setup');chooseRivals();message(messageOnEmpty);
  }catch(error){
   if(id===restoreId&&open){setPhase('restore-error');message(error.message)}
  }
 }
 async function start(){
  if(phase!=='setup'||!world||!battle||!ready||!loaded||!deployment.length||!unlocked(getWallet(),chapter))return;
  const valid=deployment.filter(c=>active(c.row[0]));
  if(valid.length!==deployment.length){deployment=valid;refreshSetup();message('An injured card was removed from deployment.');return}
  sound.preloadCombatSupport();setPhase('starting');
  try{
   const {wallet,result:run}=await startArmyBattle({map:arena,chapter,tier,seriesKey:trilogy?.key,ids:ids()});
   loadRun(run);applyWallet(wallet);
   el('field').scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
  }catch(error){await restoreRun(error.message)}
 }
 function askRetreat(){
  if(playing()&&!retreatPrompt.open)retreatPrompt.showModal();
 }
 function drawReceipt(){
  const box=el('result').querySelector('.army-result-loot');
  if(!box)return;
  if(payoutState==='saving'){box.innerHTML=gdText('Saving rewards…');return}
  if(payoutState==='error'){box.innerHTML=gdText('Rewards could not save. Try again below.');return}
  const loot=['coins','gems','demonKeys'].filter(kind=>receipt?.[kind]).map(kind=>money(kind,receipt[kind],{printed:true})).join('');
  box.innerHTML=loot?(receipt.seriesComplete?'<b class="army-trilogy-clear">'+gdText('Trilogy cleared!')+'</b>':'')+loot:
   gdText('No rewards earned');
 }
 async function credit(match){
  payoutState='saving';drawReceipt();patchControl();
  try{
   const {wallet,receipt:earned}=await settleArmyBattle(match);
   const animate=open&&match===battle&&phase==='done';
   const field=animate?el('field'):null;
   const fieldTop=field?.getBoundingClientRect().top;
   const tickets=animate?Object.keys(currencies).flatMap(kind=>earned[kind]>0?[[kind,rewards.reserve(kind,earned[kind])]]:[]):[];
   applyWallet(wallet);
   if(match!==battle)return;
   payoutState='paid';receipt=earned;clearCheckpoint(match.id);drawReceipt();patchControl();
   chapterControls();onBattleChange?.();
   if(field)queueMicrotask(()=>{
    const stillShowing=open&&match===battle&&phase==='done';
    // The route unlock restores the header and challenge picker above the battlefield.
    if(stillShowing){
     const shift=field.getBoundingClientRect().top-fieldTop;
     if(Math.abs(shift)>.5)window.scrollBy({top:shift,behavior:'instant'});
    }
    for(const [kind,ticket] of tickets)rewards.launch(ticket,stillShowing?el('result').querySelector('[data-currency="'+kind+'"]'):null,{front:true});
   });
  }catch(error){
   if(match===battle){payoutState='error';drawReceipt();patchControl()}
  }
 }
 function summary(status){
  const defeated=armyLoot(battle).defeated;
  el('result').dataset.result=status;
  const score=defeated+' / '+currentChapter().count+' rivals defeated · '+timeText(battle.time/armySpeed);
  el('result').innerHTML='<strong>'+gdText(resultText[status],status==='won'?'gold':'white')+'</strong><small>'+gdText(score)+
   '</small><div class="army-result-loot"></div>';
  payoutState='saving';setPhase('done');checkpoint();
  if(status==='retreated')sound.playGameReady('gdQuit',{level:.69});
  else if(status==='won'){
   const completed=battle;
   sound.playGameReady('combatVictory',{level:.82,recordedOnly:true},()=>open&&battle===completed&&phase==='done');
  }else sound.play(status==='lost'?'loss':'guard',{level:.85});
  credit(battle);
 }
 function play(cue,unit,level,duration=.10,fallback=null,rate=1){
  if(!cue)return;
  const time=battle.time;
  if(time-(cueTime.get(cue)??-1)<duration)return;
  cueTime.set(cue,time);
  const options={level,rate,pan:unit?Math.max(-.6,Math.min(.6,unit.x/740)):0,seed:unit?.kit.seed};
  if(!sound.playCombatSupport(cue,options))sound.play(fallback||cue,options);
 }
 function collect(events){
  for(const event of events){
   const {kind,unit,target,cast}=event,at=battle.time;
   if(kind==='cast'){
    casts.push(cast);
    const delay=cast.length*cast.timing.at*1000/armySpeed,windup=combatWindup(cast.event,delay);
    if(cast.event.signature&&delay>=890&&isCombatSpell(cast.event.art))play('spellCast',cast.unit,.25,.23,'sweep',Math.max(1,1670/delay));
    else play(windup,cast.unit,cast.event.signature?.57:.40,.17,'sweep');
    if(cast.event.signature){
     if(at>=nextMove){
      recentMove=cast.unit.name+' · '+cast.event.name.replace(cast.unit.name+' · ','');
      nextMove=at+.75;
     }
    }
   }else if(kind==='hit'){
    const close=event.impact==='strike'||event.impact==='slam';
    if(event.amount||event.shield)addCallout(event);
    if(event.shield&&!event.amount)play('block',target,.57,.12,'armyBlock');
    else if(event.amount&&close){
     const heavy=event.impact==='slam';
     play(heavy?'heavyPunch':unit.index%2?'punch':'punchImpact',target,heavy?.72:.53,.15,heavy?'armySlam':'armyStrike');
    }else if(event.amount&&event.impact==='shot'){
     if(isCombatSpell(event.art))play('spellImpact',target,.43,.23,event.cue);
     else play(event.cue,target,.37,.15);
    }
    if((close||event.impact==='shot')&&(event.amount||event.shield)){
     bursts.push({unit:target,x:event.x,y:event.y,kind:close?'contact':'hit',art:event.art,force:event.force,
      impactShare:Math.min(1,(event.amount+event.shield)/target.maxHp),at,life:close?.42:.31});
     if(close&&at>=nextMove){
      recentMove=unit.name+(event.impact==='slam'?' · Heavy impact':' · Melee strike');
      nextMove=at+.72;
     }
    }
   }else if(kind==='shield'||kind==='heal'){
    bursts.push({unit,kind,at,life:.58});
    play(kind,unit,.69,.16,kind==='shield'?'guard':'heal');
   }else if(kind==='miss'){
    play('softDodge',target,.20,.19,'sweep');
   }else if(kind==='tactic'){
    addCallout({...event,target:unit});
    if(event.cue==='armyEvade'||event.name==='Damage nullified'||event.name==='Nullify ready')play('softDodge',unit,.18,.19,'sweep');
    else if(event.cue==='armySlam')play('heavyPunch',unit,.39,.19,'armySlam');
    else if(event.cue==='stealCut')play('block',unit,.35,.19,'guard');
    else play(event.cue,unit,.47,.19);
    if(unit.scaredUntil>at&&at>=nextMove){recentMove=unit.name+' · '+event.name;nextMove=at+1.2;}
   }else if(kind==='result')summary(event.status);
   else {
    const actor=target||unit;
    if(kind==='ko')addCallout(event);
    bursts.push({unit:actor,kind,at,life:kind==='ko'?.78:.46});
    if(kind==='ko')play('knockout',actor,.64,.33);
    if(kind==='execute'){
     play('slash',actor,.72,.18,'stealCut');
     casts.push({unit,target,started:at-.17,length:.62,timing:{at:.26},
      event:{art:'scythe',school:'rupture',signature:true,seed:unit.kit.seed,cinematic:'execute'}});
     recentMove=unit.name+' · '+event.name;nextMove=at+.9;
    }
   }
  }
 }
 function showInspector(unit){
  const box=el('inspect'),field=el('field'),point=unit&&world?.locate(unit);
  if(!point||point.x<0||point.x>field.clientWidth||point.y<-25||point.y>field.clientHeight){
   box.hidden=true;return;
  }
  const stamp=[unit.side,unit.index,unit.name,unit.hp,unit.attack,unit.shield].join('|');
  if(box.dataset.stamp!==stamp){
   box.dataset.stamp=stamp;
   box.dataset.side=unit.side;
   box.innerHTML='<strong>'+enc(unit.name)+'</strong><small>'+unit.role+' · '+unit.style+' · Lv. '+unit.level+
    (unit.rank?' · #'+stat(unit.rank):'')+(unit.captain?' · Captain':'')+
    '</small><span>'+cardStat('hp',unit.hp,{maxHp:unit.maxHp})+'<b>'+cardStat('attack',unit.attack)+'</b></span>'+
    '<small>'+enc(unit.kit.signatureName)+'</small>'+(unit.benchmark?'<small class="army-benchmark">'+benchmarkLabel+'</small>':'');
  }
  box.hidden=false;
  const width=Math.min(204,field.clientWidth-24),above=point.y>=175;
  box.style.left=clamp(point.x,width/2+8,field.clientWidth-width/2-8)+'px';
  box.style.top=(above?point.y-8:point.y+12)+'px';
  box.dataset.flip=above?'up':'down';
 }
 function pickAt(x,y,slop){
  const bounds=el('field').getBoundingClientRect();
  return world?.cardAt(x-bounds.left,y-bounds.top,slop)||null;
 }
 function peekAtCursor(){
  const unit=cursor?pickAt(cursor.x,cursor.y,2):null;
  hovered=unit;
  el('field').classList.toggle('has-card-hover',Boolean(unit));
 }
 function zoomTo(level){
  view.zoom=clamp(level,.82,2.6);
  el('zoom').textContent=Math.round(view.zoom*100)+'%';
  root.querySelector('[data-army-act="zoom-out"]').disabled=view.zoom<=.82;
  root.querySelector('[data-army-act="zoom-in"]').disabled=view.zoom>=2.6;
  renderAt=-1;
 }
 function panTo(x,y){
  view.x=clamp(x,-500,500);
  view.y=clamp(y,-armyMaps[arena].depth,armyMaps[arena].depth);
 }
 function panBy(x,y,distance){panTo(view.x+x*distance/view.zoom,view.y+y*distance/(view.zoom*Math.cos(armyCameraPitch)));}
 function paintCamera(dt){
  const blend=reduced.matches?1:1-Math.exp(-Math.max(dt,1/60)*14);
  const approach=(value,destination)=>Math.abs(value-destination)<.0001?destination:value+(destination-value)*blend;
  for(const axis of ['zoom','x','y'])camera[axis]=approach(camera[axis],view[axis]);
 }
 function addCallout(event){
  const node=document.createElement('span'),unit=event.target;
  const {kind,amount,shield}=event;
  node.className='army-hit-number';
  node.dataset.impact=kind==='hit'?(amount?'damage':'shield'):kind;
  if(kind==='hit'){
   if(amount)node.dataset.band=amount>=100000?'huge':amount>=10000?'major':amount>=5000?'strong':amount>=1000?'medium':'light';
   node.textContent=amount?'−'+stat(amount):'−'+stat(shield)+' shield';
   node.title=(amount?amount.toLocaleString()+' HP':'')+(amount&&shield?' · ':'')+(shield?shield.toLocaleString()+' shield':'');
  }
  if(event.kind==='ko')node.innerHTML=ico('skull');
  if(event.kind==='tactic')node.textContent=event.name;
  const start=battle.time;
  const overlapping=callouts.filter(item=>item.unit===unit&&start-item.start<.38).length;
  el('floaters').append(node);
  callouts.push({node,unit,x:event.x??unit.x,y:event.y??unit.y,start,stack:overlapping%3,life:kind==='hit'?1.06:.82});
  if(callouts.length>48)callouts.shift().node.remove();
 }
 function clearCallouts(){
  for(const item of callouts)item.node.remove();
  callouts=[];
 }
 function drawCallouts(){
  const layer=el('floaters'),width=layer.clientWidth,height=layer.clientHeight;
  callouts=callouts.filter(item=>{
   const q=(clock-item.start)/item.life;
   if(q>=1){item.node.remove();return false}
   const point=world.locate(item.unit)||world.project([item.x,item.y,133]);
   const visible=point&&point.x>=-10&&point.x<=width+10&&point.y>=-10&&point.y<=height;
   item.node.hidden=!visible;
   if(!visible)return true;
   const margin=Math.min(70,14+item.node.textContent.length*4);
   const x=clamp(point.x+(item.stack-1)*9,margin,width-margin);
   const rise=reduced.matches?0:Math.max(0,q)*36;
   const y=clamp(point.y+9-rise-item.stack*21,14,height-15);
   item.node.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
   item.node.style.opacity=reduced.matches?1:1-Math.max(0,q-.56)/.44;
   return true;
  });
 }
 function tick(now){
  if(!open)return;
  frame=requestAnimationFrame(tick);
  const dt=previous?Math.min(.24,(now-previous)/1000):0;previous=now;
  if(document.hidden||retreatPrompt.open)return;
  if(heldKeys.size){
   const directions=new Set([...heldKeys].map(key=>panKeys[key]));
   const x=Number(directions.has('right'))-Number(directions.has('left')),y=Number(directions.has('down'))-Number(directions.has('up'));
   panBy(x,y,275*Math.min(dt,.05)/Math.max(1,Math.hypot(x,y)));
  }
  if(phase!=='paused')clock+=dt;
  if(phase==='countdown'){
   countdown-=dt;
   const number=Math.ceil(countdown),count=el('count');
   if(countdown<=0){
    setPhase('live');sound.play('charged',{level:.82});
    recentMove='Fight!';
   }else if(count.dataset.gdValue!==String(number)){
    setGdText(count,number);countdownCue(number);
   }
  }
  if(phase==='live'){
   accumulator+=dt*armySpeed;
   while(accumulator>=fixed&&phase==='live'){
    collect(stepArmy(battle,fixed));accumulator-=fixed;
   }
   casts=casts.filter(c=>battle.time-c.started<c.length);bursts=bursts.filter(f=>battle.time-f.at<f.life).slice(-26);
   clock=battle.time;updateHud();
  }
  if(playing()&&now-lastCheckpoint>=1000){lastCheckpoint=now;checkpoint()}
  const refresh=world?.software?phase==='live'?1/24:1/15:phase==='live'?1/60:1/27;
  if(world&&now/1000-renderAt>=refresh){
   const field=el('field');
   paintCamera(renderAt<0?dt:Math.min(.24,now/1000-renderAt));
   renderAt=now/1000;
   world.render({key:arena,map:armyMaps[arena],backdrop:field.dataset.backdrop,teams:battle?.teams||[[],[]],time:clock,casts,bursts,view:camera,
    selected:pinned||hovered,reduced:reduced.matches,deploymentTime:phase==='countdown'?deploymentCountdown-countdown:null});
   if(!drag&&!pinch)peekAtCursor();
   if(pinned&&!pinned.hp)pinned=null;
   showInspector(pinned||hovered);drawCallouts();
  }
 }
 function edit(){
  if(!canChangeChallenge())return;
  payoutState='';receipt=null;setPhase('setup');sound.stop();refreshSetup();
 }
 function bind(){
  const field=el('field');
  equipment=el('equipment');retreatPrompt=el('retreat-dialog');
  equipment.addEventListener('close',()=>{
   const opener=equipmentOpener;
   equipmentOpener=null;
   if(open&&phase==='setup'){
    (opener?.isConnected?opener:el('equip-open'))?.focus({preventScroll:true});
   }
  });
  retreatPrompt.addEventListener('close',()=>{previous=0});
  const background=el('stage-art');
  background.addEventListener('load',()=>{if(background.dataset.level&&background.naturalWidth){background.hidden=false;field.dataset.stageArt='loaded'}});
  background.addEventListener('error',()=>{const next=backdropUrls.shift();if(next)background.src=next;});
  root.addEventListener('error',e=>{if(e.target.matches?.('.army-card-art>img:not([src="/assets/player-cube.png"])'))e.target.setAttribute('src','/assets/player-cube.png')},{capture:true});
  const span=()=>{
   const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);
  };
  field.addEventListener('wheel',e=>{
   if(document.activeElement!==field&&!e.ctrlKey)return;
   const next=clamp(view.zoom*Math.exp(-e.deltaY*.002),.82,2.6);
   if(next===view.zoom)return;
   e.preventDefault();
   zoomTo(next);
  },{passive:false});
  field.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   field.focus({preventScroll:true});
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   field.setPointerCapture(e.pointerId);
   if(pointers.size===2){pinch={distance:span(),zoom:view.zoom};drag=null;return}
   if(pointers.size>2)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,viewX:view.x,viewY:view.y,moved:false};
  });
  field.addEventListener('pointermove',e=>{
   if(e.pointerType==='mouse')cursor={x:e.clientX,y:e.clientY};
   if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pinch&&pointers.size>=2){
    zoomTo(pinch.zoom*span()/Math.max(12,pinch.distance));return;
   }
   if(e.pointerId!==drag?.id){peekAtCursor();return}
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<6)return;
   drag.moved=true;
   const speed=1240/Math.max(1,field.clientWidth*view.zoom);
   panTo(drag.viewX-dx*speed,drag.viewY-dy*speed/Math.cos(armyCameraPitch));
  });
  function lift(e){
   const wasPinch=pinch;
   pointers.delete(e.pointerId);
   if(pointers.size<2)pinch=null;
   if(drag?.id!==e.pointerId)return;
   if(e.type==='pointerup'&&!wasPinch&&!drag.moved){
    const unit=pickAt(e.clientX,e.clientY,e.pointerType==='touch'?9:1);
    pinned=unit===pinned?null:unit;renderAt=-1;showInspector(pinned||hovered);
   }
   drag=null;
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(event,lift);
  field.addEventListener('pointerleave',()=>{cursor=null;hovered=null;showInspector(pinned)});
  field.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   const control=panKeys[e.code]||{Home:'reset','+':'zoom-in','=':'zoom-in','-':'zoom-out'}[e.key];
   if(!control)return;
   e.preventDefault();
   if(panKeys[e.code])heldKeys.add(e.code);
   if(!e.repeat)cameraAction(control);
  });
  field.addEventListener('keyup',e=>heldKeys.delete(e.code));
  field.addEventListener('blur',()=>heldKeys.clear());
  root.addEventListener('click',e=>{
   const button=e.target.closest('button');if(!button||!open)return;
   sound.unlock();
   if(button.dataset.armyChapter!==undefined&&canChangeChallenge()){
    const next=Number(button.dataset.armyChapter);
    if(unlocked(getWallet(),next)){chapter=next;sound.play('select');chooseRivals()}
    return;
   }
   if(button.dataset.armyMap&&phase==='setup'){
    arena=button.dataset.armyMap;sound.play('select');refreshSetup();return;
   }
   if(button.dataset.armyPage&&equipment.open&&!button.disabled){
    rosterPage+=Number(button.dataset.armyPage);el('equip-results').scrollTop=0;roster();
    if(button.disabled)el('pages').querySelector('button:enabled')?.focus({preventScroll:true});
    return;
   }
   if(button.dataset.armyAdd&&phase==='setup'){
    const card=inventory.find(c=>Number(c.row[0])===Number(button.dataset.armyAdd));
    if(card&&active(card.row[0])&&deployment.length<armyLimit&&limit(card)>0){
     deployment.push(card);sound.play('stack',{level:.73});refreshSetup();
     const next=[...el('roster').querySelectorAll('button:enabled')].find(b=>b.dataset.armyAdd===button.dataset.armyAdd);
     (next||el('roster').querySelector('button:enabled')||el('search')).focus({preventScroll:true});
    }
    return;
   }
   if(button.dataset.armyRemove!==undefined&&phase==='setup'){
    const index=Number(button.dataset.armyRemove);deployment.splice(index,1);sound.play('select');refreshSetup();
    const list=equipment.open?el('equip-slots'):el('slots');
    const fallback=equipment.open?el('search'):el('equip-open');
    (list.querySelector('[data-army-remove="'+Math.min(index,deployment.length-1)+'"]')||fallback)?.focus({preventScroll:true});
    return;
   }
   switch(button.dataset.armyAct){
    case 'series':if(!trilogy)chooseSeries(lastTrilogy);break;
    case 'skirmish':if(trilogy)chooseSeries(null);break;
    case 'browse-series':
     if(trilogy&&canChangeChallenge())seriesPicker.show(trilogy,button);
     break;
    case 'left':case 'right':case 'up':case 'down':case 'reset':case 'zoom-in':case 'zoom-out':cameraAction(button.dataset.armyAct);break;
    case 'start':start();break;
    case 'deployment':openEquipment(button);break;
    case 'close-equipment':equipment.close();break;
    case 'rematch':edit();start();break;
    case 'next':
     if(canChangeChallenge()&&unlocked(getWallet(),chapter+1)){chapter++;chooseRivals()}
     break;
    case 'retry-loot':if(payoutState==='error')credit(battle);break;
    case 'retreat':askRetreat();break;
    case 'keep-fighting':retreatPrompt.close();break;
    case 'confirm-retreat':
     if(retreatPrompt.open&&playing()){
      retreatPrompt.close();battle.status='retreated';summary('retreated');
     }
     break;
    case 'restore':restoreRun();break;
    case 'audio':sound.toggle();button.setAttribute('aria-pressed',String(sound.enabled));button.innerHTML=ico(sound.enabled?'volume':'muted');break;
    case 'edit':edit();openEquipment(el('equip-open'));break;
    case 'clear':deployment=[];sound.play('select');refreshSetup();el('search').focus({preventScroll:true});break;
    case 'pause':sound.stop();setGdText(el('count'),'Paused');setPhase('paused');checkpoint();break;
    case 'resume':setPhase('live');checkpoint();break;
    case 'retry':message('');refreshCollection();chooseRivals();break;
   }
  });
  root.addEventListener('input',e=>{if(e.target===el('search')){query=e.target.value;rosterPage=0;el('equip-results').scrollTop=0;roster()}});
  root.addEventListener('change',e=>{if(e.target.id==='armyDifficulty'&&!trilogy){
   tier=skirmishTier=Number(e.target.value);
   chapter=chapterUnlocked(getWallet(),tier,2)?2:chapterUnlocked(getWallet(),tier,1)?1:0;
   sound.play('select');chooseRivals();
  }else if(e.target.id==='armyBackdrop'&&!trilogy&&Object.hasOwn(armyBackdrops,e.target.value)){
   backdrops[arena]=e.target.value;
   try{localStorage.setItem('gdlb.armyBackdrops',JSON.stringify(backdrops))}catch{}
   sound.play('select');mapControls();
  }});
  document.addEventListener('visibilitychange',()=>{previous=0;heldKeys.clear();if(document.hidden)checkpoint()});
 }
 function cameraAction(control){
  if(panDirections[control]){panBy(...panDirections[control],62);return;}
  switch(control){
   case 'reset':panTo(0,0);zoomTo(1);break;
   case 'zoom-in':zoomTo(view.zoom*1.23);break;
   case 'zoom-out':zoomTo(view.zoom/1.23);break;
  }
 }
 let built=false;
 function show(on){
  if(open===on)return;
  open=on;root.hidden=!on;
  if(!on){
   checkpoint();restoreId++;seriesPicker.close();if(equipment.open)equipment.close();if(retreatPrompt.open)retreatPrompt.close();
   cancelAnimationFrame(frame);clearCallouts();hovered=pinned=cursor=null;pointers.clear();heldKeys.clear();pinch=drag=null;world?.dispose();world=null;readId++;poolId++;sound.stop({finishEffects:true});return;
  }
  if(!built){
   root.innerHTML=markup();bind();
   seriesPicker=createArmySeriesPicker(el('series-picker'),{getWallet,onSelect:chooseSeries,coverSource,enc,money});
   built=true;
  }
  el('mode-links').innerHTML=battleNavigation('army',playerProgress(getWallet()?.playerXp).level);
  sound.preload();sound.preloadCombatSupport();sound.prepareGame('combatVictory');world=createArmyWorld(el('field'),coverSource);
  if(world){
   previous=0;renderAt=-1;frame=requestAnimationFrame(tick);
  }else message('The 3D renderer could not start in this browser.');
  setPhase(phase);zoomTo(view.zoom);
  if(phase==='setup'&&getWallet()?.activeArmyRunId)restoreRun();
  else if(phase==='setup'){slotsStamp='!';chooseRivals()}
  else if(battle)world?.prepare(battle.teams);
  refreshCollection();
 }
 return {show,refreshCollection,get routeLocked(){return routeLocked()},setWallet(wallet){
  if(!open)return;
  if(wallet.activeArmyRunId&&wallet.activeArmyRunId!==battle?.id&&canChangeChallenge())restoreRun();
  else if(!wallet.activeArmyRunId&&playing()){
   clearCheckpoint(battle.id);battle=null;
   setPhase('setup');chooseRivals();message('This battle ended in another tab.');
  }
  chapterControls();lootPreview();seriesPicker.setWallet();
 }};
}
