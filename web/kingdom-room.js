import {homeGallery,displayMarkup} from './home-gallery.js';
import {buildGate,buildNotice,buildShortfalls} from './build-feedback.js';
import {compactStat} from './display-numbers.js';
import {houseRoomCells,houseResidentCapacity,houseResidents,validHouseRoomCell} from './kingdom-house-layout.js';
import {computerCost,computerCosts,computerHz,computerBuildMs,computerHouses,computerLimit,computerPlan,computerResident,computerRoomSummary,residentBonus,residentRage,repairCost,visitorResident} from './kingdom-computer.js';
import {housePlan,houseStars,skipRateLabel,towerSkipCost} from './kingdom-rules.js';
import {playerCube} from './cube-catalog.js';
import {gameCommand,isGameOwner} from './game-client.js';
import {ico} from './icons.js';
import {gdText} from './gd-text.js';

const number=value=>Math.abs(value)>=1000?compactStat(value):value.toLocaleString('en-US',{maximumFractionDigits:2});
const button=(action,label)=>'<button type="button" class="outline" data-furnish="'+action+'">'+label+'</button>';
const iconButton=(action,icon,label)=>'<button type="button" data-furnish="'+action+'" title="'+label+'" aria-label="'+label+'">'+ico(icon)+'</button>';
export const monitor='<svg class="desk-icon" viewBox="0 0 44 38" aria-hidden="true" stroke="#14111f" stroke-width="2.4" stroke-linejoin="round">'+
 '<path fill="#fff5d5" d="M17 22h10v9h8v5H9v-5h8z"/><rect x="2" y="2" width="40" height="27" rx="4" fill="#e5f8ff"/>'+
 '<rect x="6" y="6" width="32" height="19" rx="2" fill="#00a2eb"/><path fill="#52eeff" stroke="none" d="M8 8h24L8 18z"/>'+
 '<path fill="#a6ff23" d="M15 9h14v14H15z"/><path d="M19 12v3m6-3v3m-7 4h8"/></svg>';
const tab=(action,icon,label)=>button(action,(icon==='computer'?monitor:ico(icon))+'<span>'+label+'</span>');
const stat=(key,icon,label)=>'<div title="'+label+'"><dt class="gd-text-label">'+label+'</dt><dd>'+icon+'<b data-room-stat="'+key+'"></b></dd></div>';
function roomValue(icon,value,label){
 const art=icon==='gem'?'<img src="/assets/packs/gem.png" alt="">':ico(icon);
 return '<span class="room-value" title="'+label+'">'+art+value+'<span class="gd-text-label"> '+label+'</span></span>';
}
function roomCost(cost,ms){
 return '<span class="room-cost">'+roomValue('coin',number(cost.coins),'Coins')+roomValue('manaOrbs',number(cost.mana),'Mana Orbs')+
  (ms?roomValue('clock',ms/1000+'s','Build time'):'')+'</span>';
}
const rageLabel=value=>value<25?'Calm':value<50?'Focused':value<75?'Frustrated':value<95?'Fuming':'Furious';
export const interiorControls='<section class="kingdom-room-panel" aria-label="House interior" hidden>'+
 '<div class="room-heading"><div><h2 data-room-title></h2><small data-room-level></small></div>'+iconButton('exit','exit','Leave house')+'</div>'+
 '<nav class="room-inspectors" aria-label="Inspect">'+tab('house','house','House')+tab('resident','residents','Resident')+tab('computer','computer','Computer')+'</nav>'+
 '<section data-pane="house"><dl class="room-house-stats" aria-label="House stats">'+stat('capacity',ico('residents'),'Residents')+
 stat('hp','<img src="/card-art/heart.webp" alt="">','House HP')+stat('rating',ico('star'),'Kingdom rating')+stat('floor',ico('grid'),'Floor slots')+'</dl>'+
 '<p data-room-occupancy hidden></p>'+
 '<label><span class="room-slot-heading">Resident 1<small data-room-location="resident"></small></span><select data-room-resident="resident"></select></label>'+
 '<label data-room-roommate><span class="room-slot-heading">Resident 2<small data-room-location="roommate"></small></span><select data-room-resident="roommate"></select></label>'+
 '<button type="button" class="outline room-furniture" data-furnish="desk">'+monitor+'<span><b data-room-desk></b><small data-room-contents></small></span></button>'+displayMarkup+'</section>'+
 '<section data-pane="resident" hidden><label>Inspect resident<select data-room-inspect-resident></select></label><h3 data-resident-name></h3><p data-resident-stats></p><label><span data-mood-label></span>'+
 '<progress data-mood max="100" aria-label="Resident rage"></progress></label><div class="room-actions">'+button('resident-play','Play GD')+
 '<button type="button" class="outline" data-furnish="max-rage" hidden>'+gdText('Max Rage')+'</button></div></section>'+
 '<section data-pane="computer" hidden><div data-pc-empty><p></p><div class="room-actions">'+button('buy','<span>Place computer</span>'+roomCost(computerCost,computerBuildMs[0]))+'</div></div>'+
 '<div data-pc-installed><h3 data-pc-name></h3><p data-pc-condition></p><label>Player<select data-room-pc-player></select></label><p class="room-production">'+roomValue('star','<span data-room-rate></span>','Stars per minute')+'<span data-room-worker></span></p>'+
 '<progress data-room-meter max="1" aria-label="Production progress"></progress><small class="room-production"><span data-room-time></span>'+roomValue('star','<span data-room-storage></span>','Stars stored')+'</small>'+
 '<div class="room-actions">'+button('play','Play GD')+button('collect','<span>Collect</span>'+roomValue('star','<span data-room-collect></span>','Stars'))+
 button('skip','Finish now '+roomValue('gem','<span data-room-skip></span>','Gems'))+button('replay','Watch the smash')+
 button('repair','Repair computer')+button('position','Move desk')+button('upgrade','Upgrade')+button('relocate','Move to another house')+'</div></div></section>'+
 '<section data-pane="placement" hidden><h3 data-room-placement-title></h3><small data-room-placement-cost>'+roomCost(computerCost,computerBuildMs[0])+'</small>'+
 '<div class="room-cells" role="group" aria-label="Desk position"></div>'+
 '<p data-room-placement-notice></p>'+
 '<div class="room-placement-actions" role="group" aria-label="Placement controls">'+
 '<button class="outline" type="button" data-furnish="cancel" aria-label="Cancel placement" title="Cancel placement">'+ico('x')+'</button>'+
 '<button class="outline" type="button" data-furnish="rotate" aria-label="Rotate 90 degrees" title="Rotate 90°"><span class="room-turn" aria-hidden="true">↻</span>90°</button>'+
 '<button class="outline" type="button" data-furnish="place">'+ico('check')+'<span data-room-place-label>Build</span></button></div></section>'+
 '<p class="room-feedback" role="status" data-room-message></p></section>'+
 '<div class="room-placement-hud" hidden><strong data-placement-marker></strong></div>'+
 '<div class="room-camera" role="group" aria-label="Room camera">'+iconButton('pan','pan','Pan camera')+iconButton('in','zoomIn','Zoom in')+
 iconButton('out','zoomOut','Zoom out')+iconButton('reset','aim','Reset view')+'</div>';
export const interiorChooser='<dialog class="kingdom-room-chooser" aria-label="Choose a house"><header><h2>'+gdText('Choose a house')+'</h2>'+
 iconButton('close-chooser','x','Close')+'</header><div data-room-houses></div></dialog>';

export function createRoomControls(root,{getState,applyWallet,select,clock,sound,collectStars,isCollecting}){
 const get=selector=>root.querySelector(selector),panel=get('.kingdom-room-panel'),dialog=get('.kingdom-room-chooser');
 const action=id=>root.querySelector('[data-furnish="'+id+'"]');
 const residentInputs=[...panel.querySelectorAll('[data-room-resident]')],inspector=get('[data-room-inspect-resident]'),playerInput=get('[data-room-pc-player]');
 const message=get('[data-room-message]'),frame=get('.kingdom-frame');
 const placement=get('.room-placement-hud'),placementTitle=get('[data-room-placement-title]'),placementCost=get('[data-room-placement-cost]');
 const placementNotice=get('[data-room-placement-notice]'),placeLabel=get('[data-room-place-label]');
 let houseId=null,pane='house',draft=null,moveSource,working=false,disposed=false,pan=false,replay=null,lastDamage,lastDrawnRage,inspected,preferredPlayer;
 let placementPosition,rageBurst;
 const takes=['full-rage','screen-smash','keys-smash'];
 if(isGameOwner()){
  action('repair').insertAdjacentHTML('beforebegin',button('full-rage','Full rage')+button('screen-smash','Screen smash')+button('keys-smash','Keyboard smash'));
 }
 function clearReplay(){replay?.cleanup?.();replay=null}
 async function film(key){
  const id=houseId;
  if(!isGameOwner()||!id||replay?.cleanup)return;
  try{
   const {rageShot}=await import('./owner/rage.js');
   const pc=activeHouse()?.computer;
   if(disposed||!isGameOwner()||id!==houseId||draft||!pc?.playing||pc.broken||pc.construction||replay?.cleanup)return;
   rageBurst=null;
   startReplay({resident:computerResident(activeHouse()),actor:pc.actor,level:pc.level,...rageShot(key,frame,sound)});
   preview();
  }catch{clearReplay();message.textContent='Unable to load the replay. Reopen the house and try again.'}
 }
 const gallery=homeGallery(panel,command,clock);
 const state=()=>getState();
 const activeHouse=()=>state().plot.houses.find(h=>h.id===houseId);
 const label=house=>'GD House '+(state().plot.houses.findIndex(h=>h.id===house.id)+1);
 function residents(history=false){
  const {cube,visitors,discoveries}=state();
  const guests=history?discoveries:visitors;
  return [{id:'cube',name:cube.name,skin:cube,rarity:cube.rarity},...guests.map(g=>({id:visitorResident(g.slot),name:g.name,skin:g.skin,rarity:g.rarity}))];
 }
 const findResident=(id,history)=>id?residents(history).find(r=>r.id===id):undefined;
 function present(house){
  const inside=state().world?.insideResidents(house.id)||[];
  if(house.computer?.playing)return [...new Set([computerResident(house),...inside])].filter(Boolean);
  return inside;
 }
 function playerFor(house){
  if(house.computer?.playing||house.computer?.waitingForClaim||!houseResidents(house).includes(preferredPlayer))return computerResident(house);
  return preferredPlayer;
 }
 function options(input,list,value,disabled=working){
  const signature=JSON.stringify(list.map(opt=>[opt.value,opt.text,opt.disabled]));
  if(input.dataset.list!==signature){input.replaceChildren(...list);input.dataset.list=signature;}
  input.value=value||'';input.disabled=disabled;
 }
 function replayActor(event){
  if(event?.actor?.startsWith('cube:'))return playerCube(state().wallet,event.actor.slice(5));
  return findResident(event?.resident,true)?.skin;
 }
 function startReplay(event){
  if(!event)return;
  clearReplay();
  replay={...event,skin:replayActor(event),startedAt:Date.now()};
 }
 function preview(){
  const house=activeHouse();if(!house)return;
  const pc=house.computer,plan=computerPlan(house,clock()),source=draft?.source&&state().plot.houses.find(h=>h.id===draft.source);
  const occupants=present(house).map(id=>findResident(id)).filter(Boolean);
  const actor=computerResident(house),player=findResident(actor);
  lastDrawnRage=residentRage(state().wallet,actor,clock());
  state().world?.setInterior({house:{...house,level:housePlan(house,clock()).level},cell:draft?.cell??pc?.cell??null,rotation:draft?.rotation??pc?.rotation??0,
   level:source?.computer?.level??pc?.construction?.level??pc?.level??1,occupants,player,
   playing:!draft&&Boolean(plan?.playing),placing:Boolean(draft),construction:!draft&&pc?.construction,
   broken:!draft&&pc?.broken,replay:!draft&&replay,rage:lastDrawnRage,rageBurst:!draft&&rageBurst,
   slamAt:!draft&&rageBurst&&rageBurst.resident===actor?rageBurst.startedAt:undefined});
 }
 function positionPlacement(point){
  if(!draft)return;
  const x=point&&Math.round((point.x+1)*50),y=point&&Math.round((1-point.y)*50);
  const position=point?x+':'+y:'offscreen';
  if(position===placementPosition)return;
  placementPosition=position;
  if(point){
   placement.style.setProperty('--placement-x',x+'%');
   placement.style.setProperty('--placement-y',y+'%');
  }else{
   placement.style.removeProperty('--placement-x');
   placement.style.removeProperty('--placement-y');
  }
 }
 function placementError(house){
  const {wallet,plot}=state();
  if(house.upgrade)return 'Finish the house upgrade before placing the computer.';
  if(!validHouseRoomCell(house.level,draft.cell))return 'Choose a valid floor tile.';
  if(draft.source){
   const source=plot.houses.find(item=>item.id===draft.source);
   if(!source?.computer||source.computer.construction)return 'This computer cannot be moved right now.';
   if(source!==house&&house.computer)return 'This house already has a computer.';
  }else{
   if(house.computer)return 'This house already has a computer.';
   if(computerHouses(wallet).length>=computerLimit(plot.tower.level,wallet.kingdom))return 'All computer slots are filled.';
   const missing=buildShortfalls(computerCost,{coins:wallet.coins,mana:plot.mana});
   if(missing.length)return missing.map(item=>item.text).join(' · ');
  }
  return '';
 }
 function tick(){
  const house=activeHouse();if(!house)return;
  const pc=house.computer,now=clock(),id=playerFor(house),resident=findResident(inspected);
  if(pc?.playing&&residentRage(state().wallet,computerResident(house),now)!==lastDrawnRage)preview();
  if(rageBurst&&Date.now()-rageBurst.startedAt>=2400){rageBurst=null;preview();}
  if(replay&&(Date.now()-replay.startedAt>=(replay.duration??3.8)*1000||replay.cleanup&&(!isGameOwner()||!pc?.playing))){
   clearReplay();preview();
  }
  if(pane==='resident'&&resident){
   const rage=residentRage(state().wallet,resident.id,now);
   get('[data-mood-label]').textContent='Rage '+rage+'% · '+rageLabel(rage);get('[data-mood]').value=rage;get('[data-mood]').classList.toggle('furious',rage>=95);
  }
  if(pane!=='computer'||!pc||draft)return;
  const plan=computerPlan(house,now,id),who=findResident(id),site=pc.construction;
  const rage=who?residentRage(state().wallet,who.id,now):0;
  get('[data-room-rate]').textContent=number(plan.rate)+'/10 min';
  get('[data-room-worker]').textContent=who?who.name+' · Rage '+rage+'%':'Unassigned';
  const storage=get('[data-room-storage]');
  storage.parentElement.hidden=Boolean(site);
  storage.textContent=number(plan.stored)+' / '+number(Math.max(plan.capacity,plan.stored));
  const meter=get('[data-room-meter]'),time=get('[data-room-time]');
  time.toggleAttribute('data-counting',Boolean(site||(!pc.broken&&!plan.full&&plan.playing)));
  if(site){
   const seconds=Math.max(0,Math.ceil((site.endsAt-now)/1000)),gems=towerSkipCost(site,now);
   meter.value=Math.max(0,(now-site.startedAt)/Math.max(1,site.endsAt-site.startedAt));
   time.textContent=seconds+'s remaining · '+skipRateLabel;
   get('[data-room-skip]').textContent=compactStat(gems);
   action('skip').disabled=working||!gems;
   buildGate(action('skip'),{gems},state().wallet);
  }else{
   meter.value=plan.full?1:plan.progress;
   const status=pc.broken?'Production stopped':plan.full?'Storage full. Collect Stars to resume.':
    plan.playing?'Next Star in '+Math.ceil(plan.remainingMs/1000)+'s':id?'Paused':'Assign a resident to play GD';
   time.textContent=status;
   action('play').disabled=working||!id||plan.full;
  }
  get('[data-room-collect]').textContent=number(plan.stored);
  action('collect').disabled=working||isCollecting(house.id)||!plan.stored;
 }
 function refresh(){
  if(!houseId)return;
  const house=activeHouse();if(!house){close();return;}
  const {wallet,plot}=state(),pc=house.computer,assigned=houseResidents(house),inside=present(house);
  const owned=computerHouses(wallet).length,capacity=computerLimit(plot.tower.level,wallet.kingdom),player=playerFor(house);
  gallery.draw(house,wallet.kingdom,working);
  const hp=housePlan(house,clock()),slots=houseResidentCapacity(hp.level),cells=houseRoomCells(hp.level);
  const people=[...new Set([...inside,...assigned])].map(id=>findResident(id)).filter(Boolean);
  if(!people.some(r=>r.id===inspected))inspected=people[0]?.id;
  const resident=findResident(inspected);
  if(pc?.broken&&pc.broken.at!==lastDamage&&clock()-pc.broken.at<8000)startReplay(pc.broken);
  lastDamage=pc?.broken?.at;
  if(pane==='resident'&&!resident)pane='house';
  const title=get('[data-room-title]'),houseName=label(house);
  if(title.dataset.name!==houseName){title.innerHTML=gdText(houseName);title.dataset.name=houseName;}
  get('[data-room-level]').textContent='Level '+hp.level;
  for(const area of panel.querySelectorAll('[data-pane]'))area.hidden=area.dataset.pane!==(draft?'placement':pane);
  panel.querySelector('nav').hidden=Boolean(draft);
  for(const id of ['house','resident','computer'])action(id).setAttribute('aria-pressed',String(id===pane));
  action('resident').disabled=!resident;
  get('[data-room-roommate]').hidden=slots<2;
  for(const input of residentInputs){
   const slot=input.dataset.roomResident,otherSlot=slot==='resident'?'roommate':'resident';
   const id=house[slot];
   get('[data-room-location="'+slot+'"]').textContent=!id?'':pc?.playing&&computerResident(house)===id?'Playing GD':inside.includes(id)?'At home':'Away';
   options(input,[new Option('Unassigned',''),...residents().map(r=>{
    const taken=plot.houses.find(other=>other.id!==houseId&&houseResidents(other).includes(r.id));
    const opt=new Option(r.name+' · +'+residentBonus(r.id)+'%'+(taken?' · '+label(taken):''),r.id);
    opt.disabled=Boolean(taken||house[otherSlot]===r.id);return opt;
   })],house[slot]);
  }
  const visiting=inside.filter(id=>!assigned.includes(id)).map(id=>findResident(id)?.name).filter(Boolean);
  const occupancy=get('[data-room-occupancy]');
  occupancy.textContent=visiting.length?'Visiting · '+visiting.join(', '):!assigned.length?'An eligible cube can move in.':'';
  occupancy.hidden=!occupancy.textContent;
  get('[data-room-stat="capacity"]').textContent=assigned.length+'/'+slots;
  get('[data-room-stat="hp"]').textContent=hp.hp;
  get('[data-room-stat="rating"]').textContent='+'+houseStars(hp.level);
  get('[data-room-stat="floor"]').textContent=cells.length;
  get('[data-room-desk]').textContent=pc?'Manage computer':owned<capacity?'Place computer':'Computer slots full';
  const contents=get('[data-room-contents]');
  if(!pc&&owned<capacity)contents.innerHTML=roomCost(computerCost);
  else contents.textContent=pc?computerRoomSummary(pc):owned+' / '+capacity+' in use';
  action('desk').disabled=working||Boolean(!pc&&house.upgrade);
  action('max-rage').hidden=!isGameOwner()||!resident||!inside.includes(resident.id);
  action('max-rage').disabled=working;
  const empty=get('[data-pc-empty]');
  empty.hidden=Boolean(pc);get('[data-pc-installed]').hidden=!pc;
  empty.firstElementChild.textContent=owned<capacity?'No computer installed in this house.':
   plot.tower.level<3?'Computer slot filled. Tower Level 3 unlocks another.':plot.tower.level<5?'Tower Level 5 unlocks a third computer.':'All computer slots are filled.';
  action('buy').hidden=owned>=capacity;
  const funds={coins:wallet.coins,mana:plot.mana};
  action('buy').disabled=working||Boolean(house.upgrade);
  buildGate(action('buy'),computerCost,funds);
  if(resident){
   options(inspector,people.map(r=>new Option(r.name,r.id)),resident.id);
   inspector.closest('label').hidden=people.length<2;
   const isPlaying=pc?.playing&&computerResident(house)===resident.id;
   get('[data-resident-name]').textContent=resident.name;
   get('[data-resident-stats]').textContent=resident.rarity+' · +'+residentBonus(resident.id)+'% Stars · '+(isPlaying?'Playing GD':inside.includes(resident.id)?'At home':'Out in the Kingdom');
   action('resident-play').hidden=!pc||!assigned.includes(resident.id)||Boolean(pc.playing&&!isPlaying);
   action('resident-play').textContent=isPlaying?'Stop playing':'Play GD';
   action('resident-play').disabled=working||Boolean(pc?.broken||pc?.construction||pc?.waitingForClaim)||Boolean(computerPlan(house,clock(),resident.id)?.full);
  }
  if(pc){
   const busy=Boolean(pc.construction),broken=pc.broken,price=repairCost(pc.level);
   options(playerInput,assigned.map(id=>findResident(id)).filter(Boolean).map(r=>new Option(r.name,r.id)),player,working||pc.playing||pc.waitingForClaim||busy);
   playerInput.closest('label').hidden=assigned.length<2;
   get('[data-pc-name]').textContent='Computer · Level '+pc.level+' ('+computerHz(pc.level)+' Hz)';
   get('[data-pc-condition]').textContent=busy?(pc.construction.level===1?'Installing the workstation':'Upgrading the workstation'):broken?
    (broken.damage==='screen'?'Screen smashed':'Keyboard smashed')+' · '+((broken.resident==='cube'?replayActor(broken)?.name:findResident(broken.resident,true)?.name)||'Resident'):'Working · 1 in 1,000 smash chance per minute played';
   action('play').hidden=busy||Boolean(broken);action('play').textContent=pc.playing?'Stop playing':'Play GD';
   action('play').disabled=working||!player;action('skip').hidden=!busy;
   for(const key of takes){
    const btn=action(key);
    if(btn)btn.hidden=!isGameOwner()||!pc.playing||!!broken||busy;
   }
   action('replay').hidden=action('repair').hidden=!broken;
   action('repair').innerHTML='<span>Repair</span>'+roomCost(price);action('repair').disabled=working;
   buildGate(action('repair'),price,funds);
   const next=computerCosts[pc.level],upgrade=action('upgrade');
   upgrade.hidden=busy||Boolean(broken)||!next;
   if(next){
    const locked=plot.tower.level<next.towerLevel;
    const reason=house.upgrade?'Finish the house upgrade first.':locked?'Requires Tower Level '+next.towerLevel:'';
    upgrade.disabled=working;
    upgrade.innerHTML='<span>Upgrade to Level '+(pc.level+1)+'</span>'+(reason?'<span>'+reason+'</span>':roomCost(next,computerBuildMs[pc.level]));
    buildGate(upgrade,next,funds,reason);
   }
   action('position').hidden=busy;action('relocate').hidden=busy||!plot.houses.some(h=>h.id!==house.id&&!h.computer&&!h.upgrade);
  }
  if(draft){
   const error=placementError(house);
   const grid=get('.room-cells');
   if(grid.childElementCount!==cells.length)grid.replaceChildren(...[...cells].sort((a,b)=>a.z-b.z||a.x-b.x).map(cell=>{
    const tile=document.createElement('button');
    tile.type='button';tile.className='outline';tile.dataset.roomCell=cell.id;tile.textContent=String(cell.id+1);
    tile.title=cell.label;tile.setAttribute('aria-label','Tile '+(cell.id+1)+', '+cell.label);
    return tile;
   }));
   placementTitle.textContent=draft.source?'Move computer':'Place computer';
   get('[data-placement-marker]').textContent=(cells[draft.cell]?.label||'Select tile')+' · '+(draft.rotation*90)+'°';
   placementCost.hidden=Boolean(draft.source);
   placementNotice.textContent=working?'Saving placement…':error||message.textContent||'Pick a tile in the room or on the grid.';
   placementNotice.toggleAttribute('data-tile-hint',!working&&!error&&!message.textContent);
   placementNotice.classList.toggle('placement-error',Boolean(error||message.textContent));
   placeLabel.textContent=draft.source?'Confirm':'Build';
   action('place').setAttribute('aria-label',draft.source?'Confirm computer position':'Build computer here');
   const low=buildGate(action('place'),draft.source?{}:computerCost,funds);
   action('place').disabled=working||Boolean(error&&!low);
   for(const cell of panel.querySelectorAll('[data-room-cell]'))cell.setAttribute('aria-pressed',String(+cell.dataset.roomCell===draft.cell));
  }
  message.hidden=Boolean(draft);placement.hidden=!draft;
  for(const id of ['exit','cancel','rotate','position','relocate'])action(id).disabled=working;
  preview();tick();
 }
 function open(id,placing=false,source,focus='house'){
  const house=state().plot.houses.find(h=>h.id===id);if(!house)return;
  if(houseId!==id){pan=false;clearReplay();rageBurst=null;inspected=undefined;preferredPlayer=undefined;lastDamage=house.computer?.broken?.at;}
  houseId=id;pane=focus;draft=placing?{source,cell:house.computer?.cell??1,rotation:house.computer?.rotation??0}:null;
  message.textContent='';panel.hidden=false;panel.scrollTop=0;frame.classList.add('inside-house');
  if(placing)positionPlacement(null);
  action('pan').setAttribute('aria-pressed',String(pan));refresh();state().world?.panMode(pan);
  (placing?action('cancel'):action('exit')).focus({preventScroll:true});
 }
 function close(){
  houseId=null;draft=null;clearReplay();rageBurst=null;panel.hidden=true;placement.hidden=true;frame.classList.remove('inside-house');
  gallery.reset();
  state().world?.setInterior(null);
 }
 function choose(source){
  moveSource=source;
  const {plot}=state(),rows=get('[data-room-houses]');
  const buttons=plot.houses.map(h=>{
   const el=document.createElement('button');el.type='button';el.className='outline';el.dataset.roomHouse=h.id;
   el.disabled=Boolean(h.computer||h.upgrade);
   const names=houseResidents(h).map(id=>findResident(id)?.name).filter(Boolean).join(', ');
   el.textContent=label(h)+' · '+(h.computer?'Computer installed':h.upgrade?'Under construction':'Space for a computer')+(names?' · '+names:'');
   return el;
  });
  rows.replaceChildren(...buttons);if(!buttons.length)rows.textContent='Build a GD House to place a computer.';
  if(!dialog.open)dialog.showModal();
 }
 async function command(name,args,success,after){
  if(working||disposed)return;
  working=true;message.textContent='';refresh();
  try{
   const {wallet,result}=await gameCommand(name,args);applyWallet(wallet);if(disposed)return;
   if(after)after();message.textContent=typeof success==='function'?success(result):success;
  }catch(error){if(!disposed){message.textContent=error.message;buildNotice(error.message,sound);}}
  finally{working=false;if(!disposed)refresh();}
 }
 function handleClick(el){
  if(el.hasAttribute('data-room-house')){dialog.close();open(el.dataset.roomHouse,true,moveSource);return true;}
  if(el.hasAttribute('data-room-cell')&&draft){chooseCell(Number(el.dataset.roomCell));return true;}
  const key=el.dataset.furnish;if(!key)return false;
  if(key==='close-chooser'){dialog.close();return true;}
  if(key==='exit'){const id=houseId;close();if(id)select('house:'+id);sound?.playGameReady('gdQuit',{},()=>!disposed);return true;}
  const house=activeHouse();if(!house)return true;
  if(['in','out','reset','pan'].includes(key)){
   const world=state().world;
   if(key==='in'||key==='out')world?.zoom(key==='in'?.79:1.26);
   if(key==='reset')world?.reset();
   if(key==='pan'){pan=!pan;world?.panMode(pan);action('pan').setAttribute('aria-pressed',String(pan));}
   return true;
  }
  if(working)return true;
  if(gallery.handle(key,el))return true;
  if(key==='desk'){
   if(!house.computer&&!action('buy').hidden)open(houseId,true);
   else{pane='computer';message.textContent='';refresh();}
   return true;
  }
  if(key==='max-rage'){
   if(!isGameOwner()||!present(house).includes(inspected))return true;
   const resident=inspected,id=houseId;
   command('admin.kingdom.rage',{houseId:id,resident},'Max Rage!',()=>{
    if(houseId!==id)return;
    clearReplay();
    const burst={resident,startedAt:Date.now()};rageBurst=burst;
    const seated=house.computer?.playing&&computerResident(house)===resident;
    if(seated)void film('full-rage');
    else setTimeout(()=>sound?.playGameReady('gdDeath',{level:.6},()=>!disposed&&rageBurst===burst&&!draft),400);
   });
   return true;
  }
  if(['house','resident','computer'].includes(key)){pane=key;message.textContent='';refresh();return true;}
  if(key==='buy'||key==='position'){open(houseId,true,house.computer?houseId:undefined);return true;}
  if(key==='relocate'){choose(houseId);return true;}
  if(key==='rotate'&&draft){draft.rotation=(draft.rotation+1)%4;message.textContent='';refresh();return true;}
  if(key==='cancel'){back();return true;}
  if(key==='place'&&draft&&!placementError(house)){
   const args={houseId,cell:draft.cell,rotation:draft.rotation,...(draft.source?{sourceHouseId:draft.source}:{})};
   command('kingdom.computer.place',args,draft.source?'Desk moved.':'The builders are installing your computer.',()=>{draft=null;pane='computer';});
  }
  if(key==='play'||key==='resident-play')togglePlay(house,key==='resident-play'?inspected:playerFor(house));
  if(key==='upgrade')command('kingdom.computer.upgrade',{houseId},'Computer upgrade started.');
  if(key==='repair')command('kingdom.computer.repair',{houseId,at:house.computer.broken.at},'Computer repaired.',clearReplay);
  if(takes.includes(key)){void film(key);return true;}
  if(key==='replay'){startReplay(house.computer.broken);preview();}
  if(key==='skip'){
   const site=house.computer.construction;
   if(site)command('kingdom.building.skip',{kind:'computer',id:houseId,startedAt:site.startedAt,maxGems:towerSkipCost(site,clock())},'Your computer is ready.');
  }
  if(key==='collect')collectStars(house.id,el,notice=>{if(houseId===house.id)message.textContent=notice;});
  return true;
 }
 function togglePlay(house,resident=playerFor(house)){
  const playing=!house.computer?.playing;
  command('kingdom.computer.play',{houseId:house.id,resident,playing},playing?'Playing GD.':'Session paused.');
 }
 function chooseCell(cell){
  if(working||!validHouseRoomCell(activeHouse()?.level,cell))return;
  draft.cell=cell;message.textContent='';refresh();
 }
 function back(){
  if(replay?.cleanup){clearReplay();preview();return}
  if(working)return;
  if(draft)open(houseId,false,null,'computer');
  else close();
 }
 function pick(hit){
  if(working||replay?.cleanup)return;
  if(draft){if(hit?.kind==='cell')chooseCell(hit.cell);return;}
  if(hit?.kind==='display'){
   pane='house';refresh();const details=get('.home-gallery');details.open=true;
   details.scrollIntoView({block:'nearest'});gallery.handle('hello',action('hello'));return;
  }
  if(hit?.kind==='resident'&&hit.id)inspected=hit.id;
  panel.scrollTop=0;pane=hit?.kind==='resident'?'resident':hit?.kind==='computer'?'computer':'house';message.textContent='';refresh();
 }
 for(const input of residentInputs)input.onchange=()=>command('kingdom.house.assign',{houseId,slot:input.dataset.roomResident,resident:input.value||null},'House assignment saved.');
 inspector.onchange=()=>{inspected=inspector.value;refresh();};
 playerInput.onchange=()=>{preferredPlayer=playerInput.value;refresh();};
 return {open,close,back,choose,refresh,tick,handleClick,pick,positionPlacement,togglePlay,get active(){return Boolean(houseId);},dispose(){disposed=true;clearReplay();if(dialog.open)dialog.close();}};
}
