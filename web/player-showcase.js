import {thumbnailPath} from './level-art.js';
import {paperModel} from './paper-model.js';
import {bindTurntable} from './pack-model.js';
import {packAmbience} from './pack-hand.js';
import {cardBackMark,cardStockEdges} from './card-print.js';
import {finishLabels} from './card-finishes.js';
import {impossibleCover} from './impossible-cards.js';
import {moveArt} from './combat-arts.js';
import {cubeCatalog,cubeWithColors,starterCube,visitorCube} from './cube-catalog.js';
import {ico} from './icons.js';
import {buildingSpecs,campfireKind,forgePlan,gemMine,houseStars,kingdomDaylight} from './kingdom-rules.js';
import {spikeKind,spikePlan,spikeStars} from './kingdom-defences.js';
import {cardRarity,displayCardRank,rarityBadge,rarityGroupLabel} from './card-rarity.js';
import {cardStatIcon,collectibleFront,readyCardArtwork} from './card-frame.js';
import {firstCardSerial,serialBadge} from './card-serials.js';
import {compactStat,exactAmount,formatDrawOdds} from './display-numbers.js';
import {gdText} from './gd-text.js';

const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const skins=new Map(cubeCatalog.map(cube=>[cube.id,cube]));
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const controls=[['pan','pan','Pan camera'],['out','zoomOut','Zoom out'],['in','zoomIn','Zoom in'],['reset','aim','Reset camera']];
const showcasePrints=new WeakMap();
const printSize=typeof ResizeObserver==='function'?new ResizeObserver(entries=>{
 for(const {target,contentRect} of entries){
  if(!target.isConnected){printSize.unobserve(target);continue;}
  const model=showcasePrints.get(target);
  if(model){model.resize(contentRect.width);model.render();}
 }
}):null;

export function showCardGallery(root,cards,localCover=()=>''){
 root.replaceChildren();
 const nav=document.createElement('div'),mount=document.createElement('div');
 nav.className='profile-showcase-nav';
 nav.setAttribute('role','group');nav.setAttribute('aria-label','Showcased cards');
 function select(index){
  for(const [slot,button] of [...nav.children].entries())button.setAttribute('aria-pressed',String(slot===index));
  showBestCard(mount,cards[index],localCover);
 }
 if(cards.length>1){
  for(const [index,card] of cards.entries()){
   const button=document.createElement('button');
   button.type='button';button.className='outline';button.textContent=card.title;
   button.onclick=()=>select(index);nav.append(button);
  }
  root.append(nav);
 }
 root.append(mount);select(0);
}
export function showBestCard(root,card,localCover){
 const previous=root.querySelector('.profile-paper-fragments');
 if(previous)printSize?.unobserve(previous);
 if(!card){root.textContent='No cards to showcase yet.';return}
 const image=impossibleCover(card.id)||card.art||localCover(card.id)||thumbnailPath(card.id,'small');
 const mode=Object.hasOwn(finishLabels,card.finish)?card.finish:'standard';
 const finish=finishLabels[mode],mark=mode==='standard'?'':ico(mode)+' ';
 const rarity=cardRarity(card),rank=displayCardRank(card);
 const physical=Boolean(card.paper?.condition);
 const raw=card.basePercent>0?formatDrawOdds(card.basePercent):'';
 const group=escape(rarityGroupLabel(rarity.index,card.difficulty));
 const oddsScope='Standard · '+group+' · Any finish, before luck or guarantees';
 const odds=raw?'<small class="game-card-odds profile-printed-odds" title="'+oddsScope+'"><span>'+gdText('Base odds','gold')+'<b>'+raw+'</b></span></small>':'';
 const finishes=mode==='standard'?'':'<span class="finish-labels"><span class="'+mode+'-label">'+mark+finish+'</span></span>';
 const print='<div class="profile-card-face game-card collectible-card'+(physical?' inspected-print':'')+'">'+
  collectibleFront({...card,rank,rarity,artClass:'profile-card-cover unit-cover',localCover:image,eager:true,
   odds,finishes,edition:card.edition??firstCardSerial(card.serials),byline:card.creator?'by '+card.creator:''})+'</div>';
 const back='<div class="profile-card-back gd-card-back'+(physical?' inspected-back':'')+'">'+cardBackMark({...card,finish:mode},rarity)+'</div>';
 const move=(data,label)=>'<article class="profile-move">'+moveArt(data.art,data.artwork)+'<div><small>'+label+
  (data.level>card.level?' · Unlocks at Lv '+data.level:'')+'</small><h4>'+escape(data.name)+'</h4>'+
  '<p>'+escape(data.detail)+'</p>'+(data.charge?'<small>'+data.charge+' charge · '+data.cooldown+' turns to recharge</small>':'')+'</div></article>';
 const stats=[['HP',card.maxHp,'hp'],['ATK',card.attack,'attack'],['Power',card.power]];
 root.innerHTML='<section class="profile-best-card" aria-label="Showcased card" data-finish="'+mode+'" data-card-rarity="'+rarity.id+'">'+
  '<div class="profile-card-viewport">'+packAmbience+'<div class="profile-card-figure package-float '+(physical?'profile-paper-fragments':'card-stock')+'" aria-hidden="true">'+
  (physical?'':cardStockEdges+print+back)+'</div>'+
  '<div class="turn-handle" tabindex="0" role="group"></div><div class="turn-tools"><span>Drag to rotate</span>'+
  '<button type="button" data-reset-view>Reset view</button></div></div>'+
  '<div class="profile-card-details">'+rarityBadge(rarity)+'<h3>'+gdText(card.title)+'</h3>'+serialBadge(card.serials)+'<p>'+escape(card.creator?card.creator+' · ':'')+
  escape(card.stage||card.difficulty)+' · '+escape(finish)+'</p><p>Level '+card.level+' · '+escape(card.role)+'</p>'+
  (raw?'<p class="profile-base-odds" title="'+oddsScope+'">Standard · '+group+' · Base <b>'+raw+'</b></p>':'')+
  '<dl class="profile-card-stats">'+stats.map(([label,value,icon])=>'<div><dt>'+(icon?cardStatIcon(icon)+' ':'')+label+'</dt>'+
   '<dd title="'+exactAmount(value)+'">'+compactStat(value)+'</dd></div>').join('')+'</dl>'+
  '<div class="profile-card-moves">'+move(card.basic,'Basic attack')+move(card.signature,'Signature move')+
  (card.ultimate?move(card.ultimate,'Ultimate move'):'')+'</div></div></section>';
 if(physical){
  const figure=root.querySelector('.profile-paper-fragments'),model=paperModel(figure);
  model.setArtwork(card.id,print,back);model.setPaper(card.paper);
  model.resize(figure.offsetWidth);model.render();
  showcasePrints.set(figure,model);printSize?.observe(figure);
 }else{
  const cover=root.querySelector('.profile-card-cover');
  if(cover?.complete)readyCardArtwork(cover);
 }
 bindTurntable(root.querySelector('.profile-card-viewport'),'card');
}

export async function visitKingdom(root,plot,alias){
 // The scene is a separately built browser entry.
 const sceneModule='/kingdom-world.js';
 const {createKingdomWorld}=await import(sceneModule);
 if(!root.isConnected||root.hidden)return;
 const scene=document.createElement('section');
 scene.className='profile-visit';
 scene.innerHTML='<div class="profile-visit-summary"><h3>'+escape(alias)+'’s Kingdom</h3>'+
  '<span><img src="/assets/gd-star.png" alt=""> <b data-visit-stars></b></span>'+
  '<span>'+compactStat(plot.buildings.length+1)+' buildings</span><span>'+compactStat(plot.visitors.length+1)+(plot.visitors.length?' residents':' resident')+'</span></div>'+
  '<div class="kingdom-frame"><canvas tabindex="0" aria-label="Visit '+escape(alias)+'’s Kingdom"></canvas>'+
  '<div class="kingdom-plot-stats"><span class="kingdom-daylight"><i aria-hidden="true"></i><b></b> <time></time></span></div>'+
  '<p class="profile-visit-selection" aria-live="polite"></p>'+
  '<div class="kingdom-hover" aria-hidden="true" hidden></div>'+
  '<div class="kingdom-controls"><span>Drag to orbit · Scroll or pinch to zoom</span><div role="group" aria-label="Camera controls">'+
  controls.map(([key,icon,label])=>'<button type="button" data-visit-camera="'+key+'" aria-label="'+label+'" title="'+label+'">'+ico(icon)+'</button>').join('')+
  '</div></div></div>';
 root.replaceChildren(scene);
 const canvas=scene.querySelector('canvas'),tooltip=scene.querySelector('.kingdom-hover'),daylight=scene.querySelector('.kingdom-daylight');
 const rating=scene.querySelector('[data-visit-stars]'),selection=scene.querySelector('.profile-visit-selection');
 const cube=cubeWithColors(skins.get(plot.cube)||starterCube,plot.cubeColors);
 const visitors=plot.visitors.map(guest=>({...guest,skin:visitorCube(guest)}));
 const items=new Map(plot.buildings.map(building=>[building.kind+':'+building.id,{...building}]));
 const offset=plot.clock-Date.now(),clock=()=>Date.now()+offset;
 let towerLevel=plot.towerLevel,construction=plot.construction,stars=plot.stars,selected='tower',pan=false;
 function name(id){
  const building=items.get(id);
  if(building)return buildingSpecs[building.kind].name;
  if(id?.startsWith('tree-'))return 'Tree';
  if(id==='tower')return 'Starter tower';
  if(id==='cube')return cube.name+' · Resident';
  return visitors.find(guest=>'visitor:'+guest.id===id)?.name;
 }
 function inspect(id){
  selected=id;
  const building=items.get(id),tower=id==='tower';
  const upgrading=tower?construction:building?.upgradeEndsAt;
  const mine=building?.kind==='gem-mine';
  const extras=building?.kind==='forge'?' · '+forgePlan(building,clock()).rate+' Mana/s':
   mine?' · 1 gem every '+gemMine.interval/60_000+' min':building?.kind===spikeKind?' · '+compactStat(spikePlan(building).damage)+' damage per shot · +'+number.format(spikeStars(building.level))+' Kingdom rating':'';
  const status=upgrading?' · Upgrading to Level '+(tower?(construction.level??2):(building.upgradeLevel??2)):'';
  selection.textContent=name(id)+(tower||building&&!mine?' · Level '+(tower?towerLevel:building.level):'')+extras+status;
  world.select(id);
 }
 const world=createKingdomWorld({canvas,cube,clock,onSelect:inspect,onHover(id,point){
  tooltip.hidden=!id;
  if(!id)return;
  tooltip.textContent=name(id);
  tooltip.style.left=Math.min(canvas.clientWidth-60,Math.max(60,point.x))+'px';
  tooltip.style.top=Math.max(33,point.y)+'px';
 }});
 function paint(){
  world.setPlot([...items.values()],visitors,towerLevel,plot.landLevel,construction,plot.removedTrees,plot.trail,plot.treeClearings);
  rating.textContent=number.format(stars)+' / 5';
  inspect(selected);
 }
 function tick(){
  const now=clock(),{night,time}=kingdomDaylight(now);
  daylight.dataset.night=String(night);
  daylight.querySelector('b').textContent=night?'Night':'Day';
  const label=daylight.querySelector('time');
  label.textContent=time;label.dateTime=time;
  let changed=false;
  for(const job of plot.treeClearings||[]){
   if(now<job.endsAt||plot.removedTrees.includes(job.id))continue;
   plot.removedTrees.push(job.id);
   if(selected===job.id)selected='tower';
   changed=true;
  }
  if(construction&&now>=construction.endsAt){towerLevel=construction.level??2;construction=null;changed=true}
  for(const building of items.values()){
   if(!(building.upgradeEndsAt<=now))continue;
   const previous=building.level;
   building.level=building.upgradeLevel??2;
   delete building.upgrade;delete building.upgradeEndsAt;
   delete building.upgradeLevel;
   const ratingFor=building.kind==='house'?houseStars:building.kind===spikeKind?spikeStars:null;
   if(ratingFor)stars=Math.min(5,Math.round((stars+ratingFor(building.level)-ratingFor(previous))*100)/100);
   changed=true;
  }
  if(changed)paint();
 }
 try{paint();tick()}catch(error){world.dispose();throw error}
 const timer=setInterval(tick,1000);
 const cameraTools=scene.querySelector('.kingdom-controls');
 const panButton=cameraTools.querySelector('[data-visit-camera="pan"]');
 function setPan(on){
  pan=on;world.panMode(pan);
  panButton.setAttribute('aria-pressed',String(pan));
  cameraTools.querySelector('span').textContent=(pan?'Drag to pan':'Drag to orbit')+' · Scroll or pinch to zoom';
 }
 cameraTools.onclick=event=>{
  const button=event.target.closest('[data-visit-camera]');
  if(!button)return;
  const action=button.dataset.visitCamera;
  if(action==='reset'){setPan(false);world.reset()}
  else if(action==='pan')setPan(!pan);
  else world.zoom(action==='in'?.79:1.26);
 };
 setPan(false);
 return ()=>{clearInterval(timer);world.dispose()};
}
