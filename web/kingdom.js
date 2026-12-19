import {confirmSaveChanges} from './unsaved-changes.js';
import {compactStat,exactAmount} from './display-numbers.js';
import {gdText} from './gd-text.js';
import {updateGraphicsNotice} from './graphics-view.js';
import {cubeAppearanceKey,cubeRarities,equippedCube,visitorCube} from './cube-catalog.js';
import {applyCubeFace} from './cube-appearance.js';
import {campaignStages} from './campaign.js';
import {computerCost,computerHz,computerHouses,computerLimit,computerPlan,computerResident,computerRoomSummary,residentRage,residentBonus,visitorResident} from './kingdom-computer.js';
import {houseResidentCapacity,houseResidents} from './kingdom-house-layout.js';
import {createResidentPreview,residentPreviewMarkup,residentSilhouette,residentStatus} from './kingdom-resident-preview.js';
import {availableVisitorSlots,kingdomRatingCap,visitorAvailable,visitorSlots} from './kingdom-visitor-catalog.js';
import {createRoomControls,interiorChooser,interiorControls} from './kingdom-room.js';
import {ico} from './icons.js';
import {kingdomAmbience} from './kingdom-ambience.js';
import {gameCommand,gameRead,showAward} from './game-client.js';
import {buildingSpecs,buildingPlacementError,buildingLimitError,campfireKind,campfirePlan,campfireLimit,forgeLimit,towerRequirements,forgeMinimum,forgePlan,forgeStored,forgeUpgrade,forgeWelcomeMana,gemMine,gemMineBuildError,gemMinePlan,houseExpansionError,housePlan,houseStars,houseUpgrades,kingdomDaylight,kingdomStats,lastLandLevel,manaIcon,towerExperience,skipRateLabel,towerSkipCost,visitorWelcomeMs} from './kingdom-rules.js';
import {treePlan} from './kingdom-forest.js';
import {kingdomSuggestions,kingdomSuggestionStatus,recommendedKingdomUpgrade} from './kingdom-suggestions.js';
import {spikeIcon,spikeKind,spikePlan,spikeStars} from './kingdom-defences.js';
import {playerProgress} from './player-progression.js';
import {buildGate,buildNotice,buildShortfalls,explainBuildBlock} from './build-feedback.js';
import {towerPlayerLevel} from './level-access.js';
import {rewardOrigin} from './reward-flight.js';
import {loadingMarkup} from './loading.js';

const readout=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const amount=n=>Math.abs(n)>=1000?compactStat(n):readout.format(n);
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const towerName='Starter tower',houseName=buildingSpecs.house.name,forgeName=buildingSpecs.forge.name,mineKind='gem-mine',mineName=buildingSpecs[mineKind].name;
const coin='<img src="/assets/packs/coin.png" alt="">';
const star='<img src="/assets/gd-star.png" alt="">';
const mana='<img src="'+manaIcon+'" alt="">';
const gem='<img src="/assets/packs/gem.png" alt="">';
const productionClaims={
 forge:{currency:'mana',plan:forgePlan,minimum:forgeMinimum,command:'kingdom.collect',button:'collectMana'},
 'gem-mine':{currency:'gems',plan:gemMinePlan,minimum:1,command:'kingdom.gem-mine.collect',button:'collectGems'},
 computer:{currency:'stars',plan:computerPlan,minimum:1,command:'kingdom.computer.collect',button:'collectStars'}
};
const spike='<img src="'+spikeIcon+'" alt="">';
const buildInfo=(type,label)=>'<button type="button" class="build-info" data-build-info="'+type+'" aria-label="'+label+' info" title="'+label+' info">'+ico('largeInfo')+'</button>';
const upgradeControl='<div class="kingdom-upgrade"><header><strong data-upgrade-name></strong>'+buildInfo('upgrade','Upgrade')+'</header>'+
 '<p class="kingdom-notice" data-upgrade-warning role="status" data-error></p>'+
 '<div><button type="button" class="outline" data-upgrade-object></button><small data-upgrade-cost></small></div>'+
 '<small data-upgrade-status></small><progress aria-label="Upgrade progress" hidden></progress>'+
 '<button type="button" class="outline" data-skip-construction hidden></button></div>';
const cameraButton=(action,icon,label)=>'<button type="button" data-camera="'+action+'" title="'+label+'" aria-label="'+label+'">'+ico(icon)+'</button>';
const visitorTiers=[...new Set(visitorSlots.map(slot=>slot.rarity))].map(rarity=>{
 const slots=visitorSlots.filter(slot=>slot.rarity===rarity);
 const available=slots.filter(visitorAvailable);
 return {rarity,available,minimum:Math.min(...slots.map(slot=>slot.stars)),comingSoon:available.length<slots.length};
});
const computerSpec={name:'Computer',price:computerCost.coins};
const visitorsFrom=wallet=>(wallet.discoveredVisitors||[]).filter(guest=>visitorAvailable(visitorSlots[guest.slot]))
 .map(guest=>({...guest,...visitorSlots[guest.slot],skin:visitorCube(guest)}));

function visitorCard(slot,guest){
 const face=guest?'<img data-visitor-face="'+slot.slot+'" src="'+guest.skin.icon+'" alt="">':
  '<img src="'+residentSilhouette+'" alt="">'+ico('lock');
 const subtitle=guest?'+'+guest.skillBonus+'% Stars':'Undiscovered';
 const status=residentStatus(slot,guest);
 return '<article class="visitor-card'+(!guest?' visitor-mystery':'')+'">'+
  '<button type="button" data-visitor-preview="'+slot.slot+'" aria-haspopup="dialog">'+
  '<span class="visitor-skin" aria-hidden="true">'+face+'</span>'+
  '<span class="visitor-name"><strong>'+gdText(guest?.name||'???')+'</strong><small>'+subtitle+'</small></span>'+
  '<span class="visitor-status"'+(guest?.visiting?' data-staying':'')+'>'+status+'</span>'+
  '<span class="visitor-view" aria-hidden="true">'+gdText('3D')+'</span>'+
  '<span class="gd-text-label"> Open 3D preview</span></button></article>';
}

export function createKingdom(root,sound,applyWallet,rewards){
 let room,wallet,world,ui,residentPreview,coins=0,cube,selection='tower',visit=0,pan=false,keys;
 let plot=kingdomStats(),visitors=[],discoveries=[],plotSignature='',snap=true,build=null,placing=false,upgrading=false;
 let buildingKind='house',productionKind='forge',expanding=false,editing=false,ambience,visitorDue,refreshingVisitors=false;
 let clockOffset=0,finishing=false,finishRetryAt=0;
 let welcomeUntil=0,trackedUpgrade,inspectOpen=false,shotReport,inspectorNotice;
 let trailDraft=null,trailBusy=false;
 const collecting=new Set(),welcomed=new Set();
 const clock=()=>Date.now()+clockOffset;
 const timeLeft=site=>Math.max(0,Math.ceil((site.endsAt-clock())/1000));
 const duration=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 const timerText=site=>duration(timeLeft(site));
 const guestFor=id=>visitors.find(guest=>id==='visitor:'+guest.id);
 const treeJob=id=>plot.treeClearings.find(job=>job.id===id);
 const treeFor=id=>plot.trees.find(tree=>id===tree.id);
 const buildingKey=building=>(building.kind||'house')+':'+building.id;
 const buildingFor=id=>plot.buildings.find(building=>buildingKey(building)===id);
 const houseLabel=house=>houseName+' '+(plot.houses.indexOf(house)+1);
 function nameOf(id){
  if(id==='tower')return towerName;
  if(id==='cube')return cube.name;
  const roomHouse=pcHome(id);if(roomHouse)return 'Computer · '+houseLabel(roomHouse);
  if(id?.startsWith('mana:')){
   const forge=plot.forges.find(item=>item.id===id.slice(5));
   return forge?'Collect '+amount(forgeStored(forge,clock()))+' mana':null;
  }
  if(id?.startsWith('gems:')){
   const mine=plot.gemMines.find(item=>item.id===id.slice(5));
   if(!mine)return null;
   const {stored}=gemMinePlan(mine,clock());
   return 'Collect '+stored+(stored===1?' gem':' gems');
  }
  const tree=treeFor(id);
  if(tree)return treePlan(tree).name;
  const building=buildingFor(id);
  return building?buildingSpecs[building.kind||'house'].name:guestFor(id)?.name;
 }
 const pcHome=id=>id?.startsWith('computer:')?plot.houses.find(h=>h.computer&&h.id===id.slice(9)):null;
 const residentFor=id=>id==='cube'?'cube':guestFor(id)?visitorResident(guestFor(id).slot):null;
 const housingForResident=id=>{
  const token=residentFor(id);
  return token?plot.houses.find(h=>houseResidents(h).includes(token)):null;
 };
 const priceFor=kind=>kind==='computer'?computerCost.coins:kind==='house'?plot.houseCost:buildingSpecs[kind].price;
 const balances=()=>({coins,mana:plot.mana,gems:wallet?.gems});
 const purchaseCost=kind=>({coins:priceFor(kind),mana:kind==='computer'?computerCost.mana:kind===mineKind?gemMine.mana:0});
 const purchaseProblem=kind=>kind==='computer'?
  (computerHouses(wallet).length>=computerLimit(plot.tower.level,wallet.kingdom)?(plot.tower.level<3?'Computer slots full. Tower Level 3 unlocks a second computer.':plot.tower.level<5?'Tower Level 5 opens a third computer.':'All computer slots are filled.'):
   !plot.houses.some(h=>!h.upgrade&&!h.computer)?'Build an available GD House first.':
   ''):kind===mineKind?gemMineBuildError(plot):
  kind===spikeKind&&plot.defenceLots>=plot.tower.defenceLimit?'All defence slots are claimed.':
  kind==='house'&&plot.houseLots>=plot.tower.limit?'The tower’s house lots are full.':buildingLimitError(kind,plot);
 const placementError=spot=>buildingPlacementError(plot.buildings.filter(item=>item.id!==build?.id),spot,plot.land.bounds,plot.trees);

 function upgradeOption(id){
  if(id==='tower'){
   const {level,limit,next,construction}=plot.tower,required=towerPlayerLevel(level+1);
   const missing=towerRequirements(plot).filter(r=>r.value<r.goal).map(r=>r.goal>1?r.value+'/'+r.goal+' '+r.unit:r.unit);
   const needsLevel=playerProgress(wallet?.playerXp).level<required;
   const unmet=[...(needsLevel?['Lvl '+required+'+']:[]),...(missing.length?['Requires '+missing.join(', ')]:[])].join(' · ');
   return {level,construction,unmet,required:needsLevel?required:0,missing:missing.join(', '),next:next&&{coins:next.price,mana:next.mana,buildMs:next.buildMs,benefit:(level===4?'5 houses · 2 campfires · 3 computers · ':' '+next.limit+' house lots · ')+'+'+next.xp+' XP'}};
  }
  const building=buildingFor(id);
  if(!building||building.kind===mineKind)return null;
  if(building.kind===campfireKind){
   const plan=campfirePlan(building,clock()),next=plan.next;
   return {...plan,unmet:next?.towerLevel>plot.tower.level?'Requires Tower Level '+next.towerLevel+'.':'',next:next&&{...next,benefit:['Stone firepit','Iron brazier','Beacon hearth'][plan.level-1]}};
  }
  if(building.kind===spikeKind){
   const plan=spikePlan(building,clock()),{next}=plan;
   return {...plan,unmet:next?.towerLevel>plot.tower.level?'Requires Tower Level '+next.towerLevel+'.':'',
    next:next&&{...next,benefit:next.damage+' damage per shot · +0.01 Kingdom rating'}};
  }
  const level=building.level===2?2:1;
  if(building.kind==='forge')return {level,construction:building.upgrade,unmet:plot.tower.level<forgeUpgrade.towerLevel?'Requires Tower Level 2.':'',next:level===1?{...forgeUpgrade,benefit:'3 Mana/10s · 1,200 capacity'}:null};
  const plan=housePlan(building,clock());
  const expansion=plan.next&&!plan.construction?houseExpansionError(plot,building,plan.level+1):'';
  const unmet=building.computer?.construction?'Finish construction on the computer first.':
   plan.next?.towerLevel>plot.tower.level?'Requires Tower Level '+plan.next.towerLevel+'.':expansion;
  return {...plan,unmet,expansion,next:plan.next&&{...plan.next,benefit:'+'+amount(plan.next.stars)+' Kingdom rating · Larger house'}};
 }
 function upgradeProblem(option){
  return Boolean(option.unmet||buildShortfalls(option.next,balances()).length);
 }
 function showInfo(button){
  const key=button.dataset.buildInfo;
  if(key==='land')return buildNotice('Each expansion adds 25% of the original plot size. Your buildings stay in place.',null,[],'Land expansion');
  if(key==='trail')return buildNotice('Draw a path for your residents. Join the ends to make a loop. Turn Follow on to use it, or reset to the original path.',null,[],'Walking trail');
  if(key==='building')return buildNotice(ui.buildEffect.dataset.detail,null,[],ui.optionName.textContent);
  const id=button.dataset.object,option=upgradeOption(id);
  if(!option)return;
  const {level,next,construction,unmet,expansion}=option;
  const lines=construction?['Upgrading to level '+(level+1)+' · '+timerText(construction)+' left']:
   next?['Level '+(level+1)+' · '+next.benefit,expansion?expansionNotice(expansion):unmet,
    ...buildShortfalls(next,balances()).map(item=>item.text)]:['Fully upgraded'];
  buildNotice(lines.filter(Boolean).join('\n'),null,[],nameOf(id));
 }
 function expansionNotice(problem){return 'Upgrade needs more room. '+problem+' Move the house to make space.';}
 function paintUpgrade(row,id,label='',option=upgradeOption(id)){
  row.hidden=!wallet||!option;
  if(row.hidden)return;
  const {level,next,construction,expansion}=option,button=row.querySelector('[data-upgrade-object]');
  const heading=row.querySelector('[data-upgrade-name]'),meter=row.querySelector('progress');
  heading.hidden=!label;
  const info=row.querySelector('[data-build-info]');
  info.dataset.object=id;
  info.setAttribute('aria-label',nameOf(id)+' upgrade info');
  if(heading.dataset.label!==label+level){
   heading.dataset.label=label+level;
   const art=id==='tower'?ico('kingdom'):id.startsWith(campfireKind+':')?ico('fire'):id.startsWith(spikeKind+':')?spike:id.startsWith('forge:')?mana:ico('house');
   heading.innerHTML=art+escape(label)+' <b>Lv. '+level+'</b>';
  }
  const warning=row.querySelector('[data-upgrade-warning]');
  const warningText=label&&expansion?'More space needed':'';
  if(warning.textContent!==warningText)warning.textContent=warningText;
  button.hidden=!next||Boolean(construction);
  const cost=row.querySelector('[data-upgrade-cost]');
  cost.hidden=button.hidden;
  meter.hidden=!construction;
  const skip=row.querySelector('[data-skip-construction]'),costGems=towerSkipCost(construction,clock());
  skip.dataset.object=id;
  skip.hidden=!costGems;
  if(costGems){
   skip.disabled=upgrading;
   buildGate(skip,{gems:costGems},balances());
   if(skip.dataset.cost!==String(costGems)){
    skip.dataset.cost=costGems;skip.innerHTML=gem+'Finish now · '+costGems+' gems';
   }
  }
  let status='Max level';
  if(construction){
   meter.max=(construction.endsAt-construction.startedAt)/1000;
   meter.value=Math.max(0,meter.max-timeLeft(construction));
   status='Lv. '+(construction.level??level+1)+' · '+timerText(construction)+' · '+skipRateLabel;
  }else if(next){
   button.dataset.upgradeObject=id;
   button.disabled=Boolean(upgrading||expanding||placing);
   buildGate(button,next,balances(),expansion?expansionNotice(expansion):option.unmet);
   button.textContent='Upgrade → '+(level+1);
   button.setAttribute('aria-label','Upgrade '+nameOf(id)+' to Level '+(level+1));
   const price=[next.coins,next.mana,next.buildMs,coins<next.coins,plot.mana<next.mana].join('/');
   if(cost.dataset.price!==price){
    cost.dataset.price=price;
    const chip=(icon,value,unit,short)=>value?'<span title="'+readout.format(value)+' '+unit+'"'+(short?' class="build-low"':'')+'>'+icon+amount(value)+'<span class="gd-text-label"> '+unit+'</span></span>':'';
    cost.innerHTML=chip(coin,next.coins,'coins',coins<next.coins)+chip(mana,next.mana,'Mana',plot.mana<next.mana)+
     (next.buildMs?'<span>'+ico('clock')+next.buildMs/1000+'s</span>':'');
   }
   status=option.unmet&&!expansion?(option.required?'Player Lv. '+option.required+'+':option.unmet.startsWith('Requires Tower')?option.unmet:'Requirements missing'):'';
  }
  const note=row.querySelector('[data-upgrade-status]');
  note.toggleAttribute('data-counting',Boolean(construction));
  note.hidden=!status;
  if(note.textContent!==status)note.textContent=status;
  note.classList.toggle('upgrade-unmet',Boolean(next&&!construction&&status));
 }
 function paintInspectedUpgrade(option=upgradeOption(selection)){
  paintUpgrade(ui.inspectUpgrade,selection,'',option);
  const notice=inspectorNotice?.id===selection?inspectorNotice:null;
  const expansion=option?.expansion;
  const message=notice?.error?notice.message:expansion?expansionNotice(expansion):notice?.message??'';
  if(ui.kingdomNotice.textContent!==message)ui.kingdomNotice.textContent=message;
  ui.kingdomNotice.toggleAttribute('data-error',Boolean(notice?.error||expansion));
 }
 function paintProduction(){
  const building=buildingFor(selection),forge=building?.kind==='forge',mine=building?.kind===mineKind;
  const home=pcHome(selection),pc=home&&computerPlan(home,clock());
  ui.collectMana.hidden=!forge;ui.collectGems.hidden=!mine;ui.collectStars.hidden=!pc;
  const bar=ui.mineProgress,note=ui.productionTime;
  const job=treeJob(selection);
  if(job){
   const left=timeLeft(job);
   bar.hidden=false;note.hidden=true;
   bar.max=Math.max(1,job.endsAt-job.startedAt);
   bar.value=Math.max(0,Math.min(bar.max,clock()-job.startedAt));
   bar.setAttribute('aria-label','Tree clearing progress');
   ui.state.textContent=left?left+'s left':'Finishing';
   ui.description.textContent=left>1?'Builder at work':'Clearing the last leaves…';
   return;
  }
  bar.hidden=note.hidden=!forge&&!mine&&!pc;
  if(bar.hidden)return;
  let progress=0,remaining=0,unit='',full=false;
  const now=clock();
  if(forge){
   const {stored,capacity,rate}=forgePlan(building,now);
   full=stored>=capacity;unit='Mana';
   progress=stored/capacity;
   const fraction=Math.max(0,now-(building.collectedAt??now))%10000;
   remaining=Math.max(0,Math.ceil((capacity-stored)/rate)*10000-fraction);
   ui.description.textContent=numberStored(stored,capacity)+' Mana stored · '+rate+' Mana/10s'+(stored<forgeMinimum?' · Collect at '+forgeMinimum:'');
   ui.collectMana.hidden=stored<forgeMinimum;ui.collectMana.disabled=collecting.has(building.id);
   ui.collectMana.textContent='Collect '+amount(stored)+' mana';ui.collectMana.dataset.building=building.id;
  }else if(mine){
   const plan=gemMinePlan(building,now);
   full=plan.stored===plan.capacity;unit='gem';
   progress=full?1:plan.progress/gemMine.interval;remaining=gemMine.interval-plan.progress;
   ui.description.textContent=numberStored(plan.stored,plan.capacity)+' gems stored · 1 gem every 50 min';
   ui.collectGems.hidden=!plan.stored;ui.collectGems.disabled=collecting.has(building.id);
   ui.collectGems.textContent='Collect '+plan.stored+(plan.stored===1?' gem':' gems');ui.collectGems.dataset.building=building.id;
  }else{
   unit='Star';progress=pc.full?1:pc.progress;remaining=pc.remainingMs;full=pc.full;
   const machine=home.computer,condition=machine.broken?'Damaged · ':machine.construction?'Building · ':'';
   ui.description.textContent=condition+amount(pc.rate)+(pc.rate===1?' Star/10 min':' Stars/10 min')+' · '+amount(pc.stored)+' ready'+
    (home.resident?' · Rage '+residentRage(wallet,home.resident,clock())+'%':'');
   ui.collectStars.disabled=!pc.stored||collecting.has(home.id);ui.collectStars.dataset.building=home.id;ui.collectStars.textContent='Collect '+amount(pc.stored)+(pc.stored===1?' Star':' Stars');
  }
  bar.max=1;bar.value=progress;bar.setAttribute('aria-label',forge?'Mana storage':'Next '+unit+' progress');
  note.toggleAttribute('data-counting',!full&&remaining!==null);
  note.textContent=full?(pc?'Star storage full · Collect to resume':'Storage full'):remaining===null?'Paused':(forge?'Storage full in ':'Next '+unit+' in ')+Math.ceil(remaining/1000)+'s';
 }
 function numberStored(stored,capacity){return amount(stored)+' / '+amount(capacity);}

 function paintPicker(){
  const {houses,forges,gemMines,defences,campfires}=plot;
  const entries=items=>items.map((item,index)=>[buildingKey(item),nameOf(buildingKey(item))+(items.length>1?' '+(index+1):'')]);
  const groups=[
   ['Kingdom',[['tower',towerName],['cube',cube.name]]],
   ['Housing',entries(houses)],['Production',[...entries(forges),...entries(gemMines),...houses.filter(h=>h.computer).map(h=>['computer:'+h.id,nameOf('computer:'+h.id)])]],['Defences',entries(defences)],['Outdoor',entries(campfires)],
   ['Visitors',visitors.map(guest=>['visitor:'+guest.id,guest.name])]
  ];
  const landscape=plot.trees.filter(tree=>tree.id===selection||treeJob(tree.id));
  if(landscape.length)groups.push(['Landscape',landscape.map(({id})=>[id,nameOf(id)+(treeJob(id)?' · Clearing':'')])]);
  const html=groups.filter(([,options])=>options.length).map(([group,options])=>
   '<optgroup label="'+group+'">'+options.map(([id,label])=>'<option value="'+escape(id)+'">'+escape(label)+'</option>').join('')+'</optgroup>'
  ).join('');
  if(ui.objects.dataset.items!==html){
   ui.objects.dataset.items=html;ui.objects.innerHTML=html;
  }
  ui.objects.value=selection;
  ui.inspect.hidden=Boolean(build);
  ui.detail.hidden=!inspectOpen;
  ui.detailToggle.setAttribute('aria-expanded',String(inspectOpen));
  ui.detailToggle.textContent=inspectOpen?'Hide':'Details';
 }
 function paintSelection(){
  if(!ui)return;
  const {houses}=plot;
  const guest=guestFor(selection),building=buildingFor(selection),house=building&&(building.kind||'house')==='house';
  const mine=building?.kind===mineKind,defence=building?.kind===spikeKind,fire=building?.kind===campfireKind;
  const tower=selection==='tower',tree=treeFor(selection);
  paintPicker();
  ui.name.textContent=nameOf(selection);
  const option=upgradeOption(selection);
  ui.state.textContent=option?'Level '+option.level:mine?'Production':fire?'Outdoor':guest?guest.rarity+' resident':tree?'Landscape':cube.rarity+' cube';
  ui.description.textContent=tower?houses.length+' / '+plot.tower.limit+' houses · '+plot.defenceLots+' / '+plot.tower.defenceLimit+' defences':
   house?'+'+amount(houseStars(option.level))+' Kingdom rating':
   defence?option.damage+' damage per shot · +'+amount(spikeStars(option.level))+' Kingdom rating':fire?'Lights the grass at night and gives awake cubes a spot to warm up.':
   building?'':guest?'Moved in after your Kingdom reached '+guest.stars+' rating.':tree?'Clear this tree to free up its space.':'Your equipped cube roams the grounds.';
  const computer=pcHome(selection),assigned=housingForResident(selection),context=house?building:computer||assigned;
  const pc=computer||assigned,player=pc&&computerResident(pc),target=residentFor(selection)||player;
  ui.editRoom.hidden=!context;ui.playResident.hidden=!pc?.computer||!target||Boolean(pc.computer.broken||pc.computer.construction||pc.computer.playing&&player!==target);
  if(context){
   ui.editRoom.dataset.house=context.id;
   ui.editRoom.textContent='Edit '+houseLabel(context);
   ui.playResident.dataset.house=context.id;
   ui.playResident.textContent=context.computer?.playing?'Stop playing GD':'Play GD';
  }
  if(computer)ui.state.textContent='Level '+computer.computer.level+' · '+computerHz(computer.computer.level)+' Hz';
  if(guest)ui.description.textContent=(guest.feat?guest.feat+' · ':'')+'+'+guest.skillBonus+'% Star production';
  if(guest||selection==='cube'){
   const resident=guest?visitorResident(guest.slot):'cube',rage=residentRage(wallet,resident,clock());
   ui.description.textContent+=(ui.description.textContent?' · ':'')+'Rage '+rage+'%'+(assigned?' · GD House '+(plot.houses.indexOf(assigned)+1):' · No home assigned');
  }
  ui.houseFurnishings.hidden=!house||!building.computer;
  if(house){
   ui.description.textContent='+'+amount(houseStars(option.level))+' Kingdom rating · '+houseResidents(building).length+' / '+houseResidentCapacity(option.level)+' residents';
   if(building.computer)ui.houseContents.textContent=computerRoomSummary(building.computer);
  }
  ui.spikeTest.hidden=!defence;
  ui.fire.disabled=!world||Boolean(building?.upgrade);
  ui.shotResult.textContent=defence&&shotReport?.id===building.id?shotReport.message:'';
  ui.changeCube.hidden=selection!=='cube';
  ui.manage.hidden=!building;
  ui.move.disabled=ui.store.disabled=Boolean(build||editing||building?.upgrade||building?.computer?.construction||!world);
  ui.clearTree.hidden=!tree||Boolean(treeJob(selection));
  if(!ui.clearTree.hidden){
   ui.clearTree.disabled=Boolean(build||editing);
   buildGate(ui.clearTree,{mana:tree.price},balances());
   const seconds=treePlan(tree).duration/1000;
   ui.clearTree.innerHTML='Remove tree '+mana+tree.price+' '+ico('clock')+seconds+'s';
   ui.clearTree.setAttribute('aria-label','Remove tree for '+tree.price+' Mana in '+seconds+' seconds');
  }
  paintProduction();
  paintInspectedUpgrade(option);
 }
 function paintConstruction(){
  const site=plot.tower.construction;
  ui.towerProgress.hidden=!site;
  if(!site)return;
  ui.towerProgress.querySelector('strong').textContent='Tower Level '+(site.level??2);
  ui.towerCountdown.textContent=timeLeft(site)?timerText(site):'Finishing…';
  ui.towerMeter.max=(site.endsAt-site.startedAt)/1000;
  ui.towerMeter.value=Math.max(0,ui.towerMeter.max-timeLeft(site));
 }
 function select(id){
  if(!nameOf(id))return;
  if(id!==selection){sound.play('inspect',{level:.44});inspectorNotice=null;selection=id}
  setSuggestionsOpen(false);
  inspectOpen=true;
  world?.select(id);
  paintSelection();
 }
 function testSpike(){
  const building=buildingFor(selection);
  if(!building||!world?.fireSpike(building.id))return;
  sound.play('attack',{level:.45});
  shotReport={id:building.id,message:'Firing…'};
  ui.shotResult.textContent=shotReport.message;
 }
 function recordSpikeHit(id,damage){
  shotReport={id,message:'Test hit · '+damage+' damage'};
  if(selection===spikeKind+':'+id){
   ui.shotResult.textContent=shotReport.message;
   sound.play('enemyHit',{level:.36});
  }
 }
 function hover(id,point){
  const name=nameOf(id);
  ui.hover.hidden=!name;
  if(!name)return;
  ui.hover.textContent=name;
  ui.hover.style.left=Math.min(ui.canvas.clientWidth-64,Math.max(64,point.x))+'px';
  ui.hover.style.top=Math.max(34,point.y)+'px';
 }
 function paintStats(){
  if(!ui)return;
  ui.coins.textContent=wallet?amount(coins):'…';
  if(wallet)ui.coins.title=exactAmount(coins)+' coins';
  ui.gems.textContent=wallet?amount(wallet.gems):'…';
  if(wallet)ui.gems.title=exactAmount(wallet.gems)+' gems';
  rewards.balance({stars:wallet?.kingdom?.stars||0});
  rewards.paint('mana');
  ui.clears.textContent=wallet?Object.keys(wallet.campaign||{}).length+' / '+campaignStages.length:'…';
 }
 function paintVisitorHint(){
  const remaining=visitorDue-clock();
  ui.guestHint.toggleAttribute('data-counting',Boolean(plot.houses.length&&visitorDue&&remaining>0&&remaining<=180_000));
  ui.guestHint.textContent=!plot.houses.length?'Build a home to attract a visitor.':visitorDue&&remaining<=180_000?
   (remaining<=0?'A visitor is arriving…':'Next visitor in '+duration(Math.ceil(remaining/1000))+'.'):
   'Residents need rating, lifetime Stars, and a housing slot. Your cube uses one slot. Lifetime Stars earned: '+amount(wallet?.kingdom?.earnedStars||0)+'.';
 }
 function welcomeVisitors(){
  const arrived=visitors.filter(guest=>guest.arrivedAt>0&&clock()-guest.arrivedAt<visitorWelcomeMs&&!welcomed.has(guest.id));
  if(!arrived.length||document.hidden)return;
  for(const guest of arrived)welcomed.add(guest.id);
  applyCubeFace(ui.welcomeIcon,arrived[0].skin);
  ui.welcomeName.textContent=arrived.length===1?arrived[0].name+' moved in':arrived.length+' visitors moved in';
  ui.welcome.hidden=false;
  welcomeUntil=clock()+7200;
  sound.playGameReady('gdUnlocked',{level:.62},()=>Boolean(ui)&&!document.hidden);
 }
 function paintPlot(){
  if(!ui)return;
  const {buildings,stars,value}=plot;
  ui.value.textContent=amount(value);
  ui.value.title=exactAmount(value)+' coins';
  ui.starValue.textContent=amount(stars)+' / '+kingdomRatingCap;
  ui.stars.setAttribute('aria-label','Kingdom rating '+stars+' out of '+kingdomRatingCap);
  ui.starFills.forEach((fill,i)=>fill.style.width=Math.max(0,Math.min(100,Math.round((stars-i)*100)))+'%');
  const buildingCount=buildings.length+1+plot.houses.filter(h=>h.computer).length;
  ui.buildings.textContent=buildingCount+(buildingCount===1?' building':' buildings');
  ui.buildings.parentElement.title=ui.buildings.textContent;
  ui.buildings.parentElement.setAttribute('aria-label',ui.buildings.parentElement.title);
  const residentCount=1+visitors.length;
  const occupancy=plot.housingCapacity?residentCount+'/'+plot.housingCapacity:String(residentCount);
  const residentsUnit=(plot.housingCapacity||residentCount)===1?' resident':' residents';
  ui.residents.textContent=occupancy+residentsUnit;
  const residentLabel=plot.housingCapacity?residentCount+' of '+plot.housingCapacity+residentsUnit:ui.residents.textContent;
  ui.visitors.title=residentLabel+' · Open residents index';
  ui.visitors.setAttribute('aria-label',ui.visitors.title);
  paintVisitorHint();
  ui.discoveries.textContent=discoveries.length+' / '+availableVisitorSlots.length+' discovered';
  ui.indexProgress.value=discoveries.length;
  const discovered=new Map(discoveries.map(guest=>[guest.slot,guest]));
  const focused=document.activeElement?.dataset?.visitorPreview;
  ui.guestRows.innerHTML=visitorTiers.map(({rarity,available,minimum,comingSoon})=>{
   const found=available.filter(slot=>discovered.has(slot.slot)).length;
   const count=available.length?'<small>'+found+' / '+available.length+'</small>':'';
   return '<section class="visitor-tier" style="--rarity:'+cubeRarities[rarity]+'"><h3>'+gdText(rarity)+
    '<small class="visitor-tier-rating">'+amount(minimum)+'+ ★</small>'+count+'</h3>'+
    available.map(slot=>visitorCard(slot,discovered.get(slot.slot))).join('')+
    (comingSoon?'<p class="visitor-coming-soon">'+ico('lock')+gdText('Coming Soon')+'</p>':'')+'</section>';
  }).join('');
  for(const img of ui.guestRows.querySelectorAll('[data-visitor-face]'))applyCubeFace(img,discovered.get(Number(img.dataset.visitorFace)).skin);
  if(focused!==undefined)focusResident(focused);
  residentPreview.refresh(discovered.get(residentPreview.slot));
  world?.setPlot(buildings,visitors,plot.tower.level,plot.land.level,plot.tower.construction,plot.removedTrees,plot.trail,plot.treeClearings);
  welcomeVisitors();
  paintSelection();
  paintConstruction();
 }
 function focusResident(slot){
  ui.guestRows.querySelector('[data-visitor-preview="'+slot+'"]')?.focus({preventScroll:true});
 }
 function setWallet(next){
  wallet=next;
  const previousTrees=plot.removedTrees,previousJobs=plot.treeClearings;
  const wasBuilding=Boolean(plot.tower.construction);
  const pendingHouses=new Set(plot.houses.filter(house=>house.upgrade).map(house=>house.id));
  const pendingForges=new Set(plot.forges.filter(forge=>forge.upgrade).map(forge=>forge.id));
  const pendingFurniture=new Set(plot.houses.filter(h=>h.computer?.construction).map(h=>h.id));
  const pendingFires=new Set(plot.campfires.filter(f=>f.upgrade).map(f=>f.id));
  const pendingDefences=new Set(plot.defences.filter(defence=>defence.upgrade).map(defence=>defence.id));
  const serverTime=next.kingdomClock??next.towerClock;
  if(Number.isFinite(serverTime))clockOffset=serverTime-Date.now();
  const equipped=equippedCube(wallet),changed=cubeAppearanceKey(cube)!==cubeAppearanceKey(equipped);
  cube=equipped;
  if(changed&&ui){
   world?.setCube(cube);
   paintSelection();
  }
  plot=kingdomStats(wallet,clock());
  discoveries=visitorsFrom(wallet);visitors=discoveries.filter(guest=>guest.visiting);visitorDue=wallet.visitorRefreshAt;
  const signature=[plot.tower.level,plot.tower.construction?.endsAt,plot.land.level,JSON.stringify(plot.trail),
   ...plot.buildings.map(building=>[building.id,building.x,building.z,building.rotation,building.level,building.upgrade?.endsAt,building.collectedAt,building.storedMana,building.storedGems,building.productionMs,building.resident,building.roommate,JSON.stringify(building.computer)].join('@')),
   ...plot.storage.map(item=>item.id),...discoveries.map(guest=>[guest.id,guest.visiting,guest.eligible,cubeAppearanceKey(guest.skin)].join('@'))].join('/');
  const forestChanged=JSON.stringify(previousTrees)!==JSON.stringify(plot.removedTrees)||
   JSON.stringify(previousJobs)!==JSON.stringify(plot.treeClearings);
  const clearedSelection=selection.startsWith('tree-')&&!treeFor(selection);
  if(clearedSelection){
   selection='tower';inspectOpen=false;inspectorNotice=null;
   world?.select(null);
  }
  const plotChanged=signature!==plotSignature;
  if(plotChanged){
   plotSignature=signature;
   if(Object.hasOwn(buildingSpecs,selection.split(':')[0])&&!buildingFor(selection))selection='tower';
   if(selection.startsWith('visitor:')&&!guestFor(selection))selection='tower';
   if(selection.startsWith('computer:')&&!pcHome(selection))selection='tower';
   paintPlot();if(!clearedSelection)world?.select(selection);
  }else if(forestChanged&&ui){
   world?.setForest({buildings:plot.buildings,landLevel:plot.land.level,construction:plot.tower.construction,
    removedTrees:plot.removedTrees,treeClearings:plot.treeClearings,trail:plot.trail});
   if(clearedSelection||treeFor(selection))paintSelection();else paintPicker();
  }
  if(build?.spot&&(plotChanged||forestChanged))build.error=placementError(build.spot);
  if(ui){
   const selectedTree=treeFor(selection);
   if(previousJobs.some(job=>plot.removedTrees.includes(job.id))){
    sound.playGameReady('gdUnlocked',{level:.42},()=>Boolean(ui)&&!document.hidden);
   }
   if(selectedTree&&!treeJob(selection))buildGate(ui.clearTree,{mana:selectedTree.price},balances());
   const ready=plot.houses.filter(house=>!house.upgrade&&pendingHouses.has(house.id));
   if(wasBuilding&&!plot.tower.construction){
    announce('Tower Level '+plot.tower.level+' complete · '+plot.tower.limit+' house lots · +'+towerExperience(plot.tower.level)+' XP',{id:'tower'});
    sound.playGameReady('gdUnlocked',{level:.61},()=>Boolean(ui)&&!document.hidden);
   }else if(plot.forges.some(forge=>forge.level===2&&pendingForges.has(forge.id))){
    const forge=plot.forges.find(item=>item.level===2&&pendingForges.has(item.id));
    announce('Mana Forge Level 2 complete · 3 Mana/10s',{id:buildingKey(forge)});
    sound.playGameReady('gdUnlocked',{level:.61},()=>Boolean(ui)&&!document.hidden);
   }else if(plot.defences.some(defence=>!defence.upgrade&&pendingDefences.has(defence.id))){
    const completed=plot.defences.filter(defence=>!defence.upgrade&&pendingDefences.has(defence.id));
    const plan=spikePlan(completed[0]);
    announce(completed.length===1?'Spike Shooter Level '+plan.level+' complete · '+plan.damage+' damage':completed.length+' defence upgrades complete',
     {id:completed.map(buildingKey).find(id=>id===selection)??buildingKey(completed[0])});
    sound.playGameReady('gdUnlocked',{level:.61},()=>Boolean(ui)&&!document.hidden);
   }else if(plot.houses.some(h=>pendingFurniture.has(h.id)&&h.computer&&!h.computer.construction)||plot.campfires.some(f=>pendingFires.has(f.id)&&!f.upgrade)){
    sound.playGameReady('gdUnlocked',{level:.61},()=>Boolean(ui)&&!document.hidden);
   }else if(ready.length){
    const level=ready[0].level;
    announce(ready.length===1?houseLabel(ready[0])+' upgraded to Level '+level+' · +'+amount(houseUpgrades[level-2].stars)+' Kingdom rating':ready.length+' house upgrades complete',
     {id:ready.map(buildingKey).find(id=>id===selection)??buildingKey(ready[0])});
    sound.playGameReady('gdUnlocked',{level:.61},()=>Boolean(ui)&&!document.hidden);
   }
  }
  paintStats();paintBuild();room?.refresh();
 }
 function setCoins(amount){
  coins=amount;
  paintStats();paintBuild();
 }
 function announce(message,{id=selection,error=false}={}){
  if(error)buildNotice(message,sound);
  if(id===selection){
   inspectorNotice={id,message,error};
   paintInspectedUpgrade();
  }
  const buildError=error&&ui.buildDialog.open;
  if(buildError)ui.buildError.textContent=message;
  ui.buildNotice.dataset.notice=buildError?'':message;
 }
 async function finishConstruction(){
  finishing=true;
  try{
   const {wallet:next}=await gameCommand('kingdom.construction.finish');
   applyWallet(next);
  }catch{finishRetryAt=Date.now()+5000}
  finally{finishing=false}
 }
 function paintDaylight(){
  const {night,time}=kingdomDaylight(clock());
  ui.daylight.dataset.night=String(night);
  ambience?.setNight(night);
  ui.daylightName.textContent=night?'Night':'Day';
  ui.daylightTime.textContent=time;
  ui.daylightTime.dateTime=time;
 }
 async function refreshVisitors(){
  refreshingVisitors=true;
  const epoch=visit,prior=wallet;
  try{
   const next=await gameRead('wallet');
   if(epoch===visit&&prior===wallet)applyWallet(next);
  }catch{visitorDue=clock()+6000;}
  finally{refreshingVisitors=false;}
 }
 function tick(){
  if(!ui)return;
  paintDaylight();
  paintProduction();room?.tick();
  if(ui.guestDialog.open)paintVisitorHint();
  paintConstruction();
  paintInspectedUpgrade();
  paintSuggestions();
  if(ui.buildDialog.open)paintBuildMenu();
  const now=clock(),tower=wallet?.kingdom?.towerConstruction;
  if(!ui.welcome.hidden&&welcomeUntil<=now)ui.welcome.hidden=true;
  for(const [key,pending] of retryEntry){
   if(pending.at>Date.now())continue;
   retryEntry.delete(key);
   if(world?.insideResidents(pending.houseId).includes(pending.resident))claimOnEntry(pending.houseId,pending.resident,pending.delay);
  }
  if(visitorDue&&visitorDue<=now&&!refreshingVisitors)refreshVisitors();
  if(finishing||Date.now()<finishRetryAt)return;
  const plotEventDue=plot.buildings.some(item=>{
   if(item.upgrade?.endsAt<=now||item.computer?.construction?.endsAt<=now)return true;
   const stopAt=item.computer?.playing?computerPlan(item,now).stopAt:null;
   return stopAt!==null&&stopAt<=now;
  });
  if(tower?.endsAt<=now||plotEventDue||wallet?.kingdom?.treeClearings?.some(job=>job.endsAt<=now))finishConstruction();
 }
 async function collectProduction(kind,id,point,notify){
  const claim=productionClaims[kind],computer=kind==='computer';
  const building=computer?pcHome('computer:'+id):buildingFor(kind+':'+id);
  if(!ui||!claim||!building||collecting.has(id)||build||trailDraft)return;
  if(claim.plan(building,clock()).stored<claim.minimum)return;
  if(!computer)select(buildingKey(building));
  collecting.add(id);paintProduction();room?.tick();
  const origin=point||world?.productionOrigin(id)||rewardOrigin(ui[claim.button]);
  const epoch=visit;
  try{
   const receipt=await gameCommand(claim.command,computer?{houseId:id}:{id},undefined,{deferReward:true});
   const {wallet:next,result}=receipt;
   const ticket=epoch===visit?rewards.reserve(claim.currency,result.earned):null;
   applyWallet(next);
   if(epoch!==visit)return;
   showAward(receipt);
   if(!room?.active)world?.popProduction(id);
   rewards.launch(ticket,origin);
   const unit=computer?(result.earned===1?'Star':'Stars'):kind==='forge'?'mana':result.earned===1?'gem':'gems';
   const message='+'+amount(result.earned)+' '+unit;
   if(notify)notify(message);else announce(message);
  }catch(error){
   if(epoch===visit){if(notify)notify(error.message);else announce(error.message,{error:true});}
  }finally{
   collecting.delete(id);
   if(epoch===visit){paintProduction();room?.tick();}
  }
 }
 const entering=new Set(),retryEntry=new Map();
 async function claimOnEntry(houseId,resident,delay=1500){
  const epoch=visit,house=plot.houses.find(h=>h.id===houseId),key=houseId+'|'+resident;
  if(!house||houseResidents(house).length>=houseResidentCapacity(housePlan(house,clock()).level)||entering.has(key)||plot.houses.some(h=>houseResidents(h).includes(resident)))return;
  entering.add(key);
  try{
   const {wallet:next}=await gameCommand('kingdom.house.enter',{houseId,resident});
   if(epoch===visit)applyWallet(next);
  }catch(error){if(epoch===visit){
   retryEntry.set(key,{houseId,resident,at:Date.now()+delay,delay:Math.min(delay*2,30_000)});
  }}
  finally{entering.delete(key);}
 }
 function reset(){
  world?.reset();
  pan=false;setPan();
 }
 function setPan(){
  ui.pan.setAttribute('aria-pressed',String(pan));
  ui.instructions.textContent=(pan?'Drag to pan':'Drag to orbit')+' · Scroll or pinch to zoom';
  ui.canvas.title=ui.instructions.textContent;
  world?.panMode(pan);
 }
 function updatePreview(){
  if(!build?.point)return;
  const step=snap&&!build.locked?4:100,point=build.locked?build.spot:build.point;
  const spot={x:Math.round(point.x*step)/step,z:Math.round(point.z*step)/step,rotation:build.rotation,kind:build.kind,level:build.level};
  build.spot=spot;
  build.error=placementError(spot);
 }
 const suggestions=()=>kingdomSuggestions(plot,coins,playerProgress(wallet?.playerXp).level,clock());
 const suggestionLabel=task=>task.site?'View construction':task.action.object?task.ready?'Upgrade':'View requirements':
  task.action.mode==='expand'?task.ready?'Expand':'View expansion':task.action.mode==='restore'?'Place back':task.ready?'Build':'View building';
 function setSuggestionsOpen(open){
  if(ui.suggestions.hidden===!open)return;
  if(open){
   inspectOpen=false;
   paintPicker();
   ui.stats.open=false;
  }
  ui.suggestions.hidden=!open;
  ui.suggestionToggle.setAttribute('aria-expanded',String(open));
  if(open)paintSuggestions();
 }
 function paintSuggestions(){
  ui.drawer.hidden=Boolean(build||trailDraft||!wallet);
  if(ui.drawer.hidden){
   setSuggestionsOpen(false);
   return;
  }
  if(ui.suggestions.hidden)return;
  const rows=suggestions(),now=clock();
  const tracked=rows.find(row=>row.id===trackedUpgrade)||recommendedKingdomUpgrade(rows);
  if(!tracked){
   ui.suggestions.textContent='All suggested upgrades are complete.';
   delete ui.suggestions.dataset.rows;
   return;
  }
  const priority=row=>row===tracked?0:row.site?1:row.ready?2:3;
  rows.sort((left,right)=>priority(left)-priority(right));
  const ids=rows.map(row=>row.id).join('/');
  if(ui.suggestions.dataset.rows!==ids){
   ui.suggestions.dataset.rows=ids;
   ui.suggestions.innerHTML=rows.map(row=>'<article><strong>'+escape(row.title)+'</strong><small></small>'+
    '<progress max="1" aria-label="'+escape(row.title)+' progress"></progress>'+
    '<div><button class="outline" type="button" data-track-upgrade="'+escape(row.id)+'" aria-label="Track '+escape(row.title)+'">Track</button>'+
    '<button type="button" data-suggested-action="'+escape(row.id)+'"></button></div></article>').join('');
  }
  rows.forEach((row,i)=>{
   const card=ui.suggestions.children[i],label=card.querySelector('small');
   const note=kingdomSuggestionStatus(row,now);
   if(label.textContent!==note)label.textContent=note;
   card.querySelector('progress').value=row.progress;
   const track=card.querySelector('[data-track-upgrade]'),selected=row.id===tracked.id;
   card.toggleAttribute('data-tracked',selected);
   track.setAttribute('aria-pressed',String(selected));
   track.textContent=selected?'Tracking':'Track';
   const action=card.querySelector('[data-suggested-action]');
   action.className=row.ready?'primary':'outline';
   action.toggleAttribute('data-upgrade-unmet',Boolean(row.action.object&&!row.site&&!row.ready));
   action.textContent=suggestionLabel(row);
   action.setAttribute('aria-label',action.textContent+' · '+row.title);
   action.disabled=upgrading||expanding||placing||editing;
  });
 }
 function runSuggestion(id){
  const task=suggestions().find(row=>row.id===id);
  if(!task||upgrading||expanding||placing||editing||build)return;
  setSuggestionsOpen(false);
  ui.suggestionToggle.focus({preventScroll:true});
  const {object,kind,mode,id:buildingId}=task.action;
  if(object){
   select(object);
   ui.detailToggle.focus({preventScroll:true});
   if(task.ready)improveBuilding(object);
  }else if(mode==='expand'){
   openBuildMenu();
   ui.landLevel.scrollIntoView({block:'nearest'});
   if(task.ready)expand();
  }else if(mode==='restore'){
   if(world&&!buildingLimitError(kind,plot,true))startBuild(mode,plot.storage.find(item=>item.id===buildingId));
   else openBuildMenu();
  }else{
   buildingKind=kind;
   if(kind==='forge'||kind===mineKind||kind==='computer')productionKind=kind;
   if(kind==='computer'&&task.ready){if(ui.buildDialog.open)ui.buildDialog.close();room.choose();}
   else if(task.ready&&world&&!purchaseProblem(kind))startBuild();
   else openBuildMenu();
  }
 }
 function paintBuildMenu(){
  const {houses,forges,gemMines,defences,tower,land,houseLots,defenceLots,storage}=plot;
  const defence=buildingKind===spikeKind,limit=defence?tower.defenceLimit:tower.limit,lots=defence?defenceLots:houseLots;
  const pc=buildingKind==='computer';
  const free=Math.max(0,limit-lots),full=free===0;
  const storedKey=[tower.level,forges.length,plot.campfires.length,...storage.map(item=>item.id)].join('/');
  if(ui.storage.dataset.items!==storedKey){
   ui.storage.dataset.items=storedKey;
   ui.storage.innerHTML=storage.length?storage.map(item=>{
    const spec=buildingSpecs[item.kind||'house'];
    return '<div><span>'+spec.name+([mineKind,campfireKind].includes(item.kind)?'':' · Level '+(item.level||1))+'</span><button type="button" class="outline" data-restore-building="'+escape(item.id)+'" '+(buildingLimitError(item.kind,plot,true)?'disabled title="'+escape(buildingLimitError(item.kind,plot,true))+'"':'')+'>Place back</button></div>';
   }).join(''):'<p>No stored buildings.</p>';
  }
  ui.storageCount.textContent=storage.length?' ('+storage.length+')':'';
  const house=buildingKind==='house',price=priceFor(buildingKind),problem=purchaseProblem(buildingKind);
  const required=towerPlayerLevel(tower.level+1),playerLevel=playerProgress(wallet?.playerXp).level;
  const short=Math.max(0,price-coins);
  ui.capacityLabel.textContent=defence?'Defence slots':'House lots';
  ui.limits.textContent=lots+' / '+limit+' claimed';
  ui.available.textContent=free+' available';
  ui.lotMeter.max=limit;
  ui.lotMeter.value=lots;
  ui.lotMeter.setAttribute('aria-label',defence?'Defence slots claimed':'House lots claimed');
  if(buildingKind==='forge'||buildingKind===campfireKind){
   const forge=buildingKind==='forge',cap=forge?forgeLimit(tower.level):campfireLimit(tower.level),used=forge?forges.length:plot.campfires.length;
   ui.capacityLabel.textContent=forge?'Mana Forge slots':'Campfire slots';ui.limits.textContent=used+' / '+cap+' placed';
   ui.available.textContent=!forge&&!cap?'Tower Lv. 2 required':Math.max(0,cap-used)+' available';
   if(!cap)ui.limits.textContent='';
   ui.lotMeter.max=Math.max(1,cap);ui.lotMeter.value=used;
   ui.lotMeter.setAttribute('aria-label',ui.capacityLabel.textContent);
  }
  if(pc){
   const used=computerHouses(wallet).length,cap=computerLimit(tower.level,wallet.kingdom);ui.capacityLabel.textContent='Computer slots';
   ui.limits.textContent=used+' / '+cap+' claimed';ui.available.textContent=Math.max(0,cap-used)+' available';ui.lotMeter.max=cap;ui.lotMeter.value=used;
   ui.lotMeter.setAttribute('aria-label','Computer slots claimed');
  }
  if(buildingKind===mineKind){
   ui.capacityLabel.textContent='Gem Mine';
   ui.limits.textContent=gemMines.length+' built';
   ui.available.textContent=problem?'Locked':'Available';
   ui.lotMeter.max=1;ui.lotMeter.value=gemMines.length;
   ui.lotMeter.setAttribute('aria-label','Gem Mine built');
  }
  ui.productionCount.textContent=(forges.length+gemMines.length+houses.filter(h=>h.computer).length)+' built';
  ui.defenceCount.textContent=defences.length+' built';
  ui.price.textContent=price?amount(price)+' coins':'Free to build';
  ui.priceLine.firstElementChild.hidden=!price;
  ui.priceLine.hidden=house&&full&&!tower.next;
  ui.priceMana.hidden=buildingKind!==mineKind&&!pc;
  ui.priceMana.querySelector('b').textContent=amount(pc?computerCost.mana:gemMine.mana)+' Mana';
  const cost=purchaseCost(buildingKind);
  ui.priceLine.classList.toggle('build-low',short>0);
  ui.priceMana.classList.toggle('build-low',cost.mana>plot.mana);
  const blocked=buildGate(ui.choose,cost,balances(),problem);
  ui.choose.disabled=(!world&&!pc&&!blocked)||!wallet||upgrading||expanding;
  ui.followTrail.setAttribute('aria-pressed',String(plot.trail.follow));
  ui.followTrail.textContent='Follow '+(plot.trail.follow?'on':'off');
  ui.followTrail.disabled=trailBusy;
  ui.drawTrail.disabled=!world||trailBusy;
  ui.resetTrail.disabled=!plot.trail.custom||trailBusy;
  const rows=[['tower',towerName],...(house?houses:defence?defences:buildingKind===campfireKind?plot.campfires:buildingKind==='forge'?forges:[]).map((item,i)=>[buildingKey(item),nameOf(buildingKey(item))+' '+(i+1)])];
  const key=rows.map(([id])=>id).join('/');
  if(ui.buildUpgrades.dataset.rows!==key){
   ui.buildUpgrades.dataset.rows=key;
   ui.buildUpgrades.innerHTML=upgradeControl.repeat(rows.length);
  }
  rows.forEach(([id,label],i)=>paintUpgrade(ui.buildUpgrades.children[i],id,label));
  ui.landLevel.textContent='Lv. '+land.level+'/'+lastLandLevel+' · '+Math.round(land.size*100)+'%';
  ui.landUpgrade.hidden=land.nextPrice===null;
  ui.landUpgrade.disabled=expanding||upgrading||!wallet;
  buildGate(ui.landUpgrade,{coins:land.nextPrice},balances());
  ui.landPrice.textContent=land.nextPrice===null?'':amount(land.nextPrice);
  let hint='';
  if(house&&full)hint=houses.length<tower.limit?'Place your stored houses to unlock the next tower upgrade.':!tower.next?'All house lots are full.':playerLevel<required?'Reach player Level '+required+' to expand your tower.':
   tower.next.limit===tower.limit?'Complete the Tower Level 2 buildings to advance.':'Upgrade your tower to open '+(tower.next.limit-tower.limit)+' more house lot'+(tower.next.limit-tower.limit===1?'.':'s.');
  else if(problem&&buildingKind!==campfireKind)hint=problem;
  else if(!world&&!blocked)hint='The 3D plot is unavailable.';
  const notice=upgrading?'Starting upgrade…':expanding?'Expanding your plot…':ui.buildNotice.dataset.notice||hint;
  if(ui.buildNotice.textContent!==notice)ui.buildNotice.textContent=notice;
 }
 function previewBuilding(){
  const spec=buildingKind==='computer'?computerSpec:buildingSpecs[buildingKind];
  ui.optionName.textContent=spec.name;
  ui.preview.setAttribute('aria-label',spec.name+' 3D preview');
  const house=buildingKind==='house',defence=buildingKind===spikeKind,fire=buildingKind===campfireKind;
  const details=buildingKind==='computer'?[star,'1/10 min','A resident playing GD earns 1 Star every 10 minutes on a Level 1 computer. Choose a house to install it.']:
   house?[star,'+0.3 rating','A home for your residents. Adds 0.3 to your Kingdom rating. Upgrade it to make room for more residents.']:
   buildingKind==='forge'?[mana,'1/10s · +'+forgeWelcomeMana+' now','Collect Mana from the forge. Earn '+forgeWelcomeMana+' Mana when you place it and 1 Mana every 10 seconds afterward.']:
   defence?[spike,spikePlan({level:1}).damage+' damage','Each hit deals '+spikePlan({level:1}).damage+' damage. Adds 0.02 to your Kingdom rating.']:
   fire?[ico('fire'),'Night light','Lights your plot at night. Upgrade your campfire to change its appearance.']:
   [gem,'1 every '+gemMine.interval/60000+' min','Produces 1 gem every '+gemMine.interval/60000+' minutes. Collect before storage fills at '+gemMine.capacity+' gems.'];
  ui.buildEffect.innerHTML=details[0]+details[1];
  ui.buildEffect.dataset.detail=details[2];
  ui.choose.textContent=buildingKind==='computer'?'Choose house':'Build';
  ui.buildDialog.querySelector('[data-build-info="building"]').setAttribute('aria-label',spec.name+' info');
  ui.productionPicker.hidden=house||defence||fire;
  for(const button of ui.kindButtons)button.setAttribute('aria-pressed',String(button.dataset.buildKind===(!ui.productionPicker.hidden?'forge':buildingKind)));
  for(const button of ui.productionButtons)button.setAttribute('aria-pressed',String(button.dataset.productionKind===buildingKind));
  ui.previewStatus.hidden=false;
  try{
   if(world){
    world.setBuildingPreview(ui.preview,buildingKind);
    ui.previewStatus.hidden=true;
   }
  }catch{
   ui.previewStatus.hidden=false;
  }
 }
 function openBuildMenu(){
  if(!wallet||build||trailDraft)return;
  setSuggestionsOpen(false);
  delete ui.buildNotice.dataset.notice;
  ui.buildError.textContent='';
  sound.prepareGame?.('buildError');
  if(!ui.buildDialog.open)ui.buildDialog.showModal();
  paintBuildMenu();previewBuilding();paintSuggestions();
 }
 function paintBuild(){
  if(!ui)return;
  const buying=build?.mode==='new',unavailable=buying?purchaseProblem(build.kind):'';
  const active=Boolean(build||trailDraft);
  ui.toolbar.classList.toggle('is-building',active);
  ui.inspect.hidden=active;
  ui.openBuild.hidden=active;
  ui.openBuild.disabled=!wallet||(!world&&!ui.controls.hidden);
  ui.editTools.hidden=!build;
  ui.trailTools.hidden=!trailDraft;
  ui.saveTrail.disabled=trailBusy||!trailDraft||trailDraft.length<2;
  ui.cancelTrail.disabled=trailBusy;
  ui.place.hidden=!build?.locked;
  const short=build?Math.max(0,build.cost-coins):0,priceChanged=Boolean(buying&&build.cost!==priceFor(build.kind));
  ui.place.disabled=placing||Boolean(build?.error);
  buildGate(ui.place,buying?purchaseCost(build.kind):{},balances(),unavailable||(priceChanged?'The price changed. Reopen Build Mode to review it.':''));
  ui.cancel.disabled=placing;
  ui.rotate.disabled=placing;
  if(build)ui.rotate.setAttribute('aria-label','Rotate 45 degrees. Current angle '+build.rotation*90+' degrees');
  ui.snap.disabled=placing;
  ui.snap.setAttribute('aria-pressed',String(snap));
  ui.snap.textContent=snap?'Snap on':'Snap off';
  ui.canvas.dataset.locked=String(Boolean(build?.locked));
  if(build){
   ui.placementPrice.textContent=buying&&build.cost?amount(build.cost)+' coins':'Free placement';
   ui.placementMana.hidden=!buying||build.kind!==mineKind;
   const problem=unavailable||(priceChanged?'The price changed. Reopen Build Mode to review it.':build.error);
   const instruction=placing?'Placing building…':problem||(build.locked?
    (short?'Need '+amount(short)+' more coins.':'Position locked. Confirm to place.'):
    'Click or tap an open spot to lock the position.');
   if(ui.status.textContent!==instruction)ui.status.textContent=instruction;
   ui.status.classList.toggle('invalid',Boolean(problem||build.locked&&short));
  }
  if(ui.buildDialog.open)paintBuildMenu();
  paintInspectedUpgrade();
  paintSuggestions();
  world?.setBuild(build?{...build,snap}:null);
 }
 function startTrail(){
  if(!world||trailBusy||build)return;
  ui.buildDialog.close();
  trailDraft=[];
  ui.trailStatus.textContent='Drag across the ground to draw a trail. Bring the ends together to make a loop.';
  world.setTrailMode(true);paintBuild();
  ui.canvas.focus({preventScroll:true});
 }
 function stopTrail(){
  trailDraft=null;
  world?.setTrailMode(false);paintBuild();
  ui.openBuild.focus({preventScroll:true});
 }
 function onTrailDraw(points){
  if(!trailDraft||trailBusy)return;
  trailDraft=points;
  ui.trailStatus.textContent=points.length?'Trail preview. Save it or drag again to redraw.':'Draw across more open ground.';
  paintBuild();
 }
 async function closeTrail(){
  if(trailBusy)return;
  if(!trailDraft?.length){stopTrail();return;}
  const draft=trailDraft;
  if(await confirmSaveChanges('walking trail')&&trailDraft===draft&&draft.length>1)await saveTrail({points:draft});
 }
 async function saveTrail(args){
  if(trailBusy)return;
  const epoch=visit;
  trailBusy=true;paintBuild();
  if(trailDraft)ui.trailStatus.textContent='Saving trail…';
  try{
   const {wallet:next}=await gameCommand('kingdom.trail',args);
   applyWallet(next);
   if(epoch!==visit)return;
   if(trailDraft)stopTrail();
   sound.play('inspect',{level:.55});
  }catch(error){
   if(epoch!==visit)return;
   if(trailDraft)ui.trailStatus.textContent=error.message;
   else ui.buildNotice.dataset.notice=error.message;
  }finally{if(epoch===visit){trailBusy=false;paintBuild();}}
 }
 function pointOnPlot(point,lock){
  if(!build||build.locked||placing)return;
  build.point=point;
  if(point)updatePreview();
  else{build.spot=null;build.error=''}
  if(lock&&build.spot&&!build.error){
   build.locked=true;
   sound.play('inspect',{level:.48});
  }
  paintBuild();
 }
 function startBuild(mode='new',item){
  const kind=item?(item.kind||'house'):buildingKind,cost=mode==='new'?priceFor(kind):0;
  if(!wallet||!world||placing||upgrading||expanding||editing||item?.upgrade||
    item?.computer?.construction||mode==='restore'&&buildingLimitError(kind,plot,true)||mode==='new'&&(purchaseProblem(kind)||buildShortfalls(purchaseCost(kind),balances()).length)||coins<cost)return;
  if(ui.buildDialog.open)ui.buildDialog.close();
  shotReport=null;
  build={mode,id:item?.id,kind,cost,level:item?.level||1,rotation:item?.rotation||0,point:null,spot:null,locked:false,error:''};
  ui.placementName.textContent=(mode==='move'?'Move ':mode==='restore'?'Place ':'')+buildingSpecs[kind].name;
  pan=false;setPan();paintBuild();
  ui.canvas.scrollIntoView({block:'nearest'});ui.canvas.focus({preventScroll:true});
 }
 function cancelBuild(){
  if(!build||placing)return;
  build=null;paintBuild();ui.openBuild.focus({preventScroll:true});
 }
 function rotate(){
  if(!build||placing)return;
  build.rotation=(build.rotation+.5)%4;
  updatePreview();
  if(build.error)build.locked=false;
  paintBuild();
 }
 async function place(){
  if(!build?.locked||build.error||placing)return;
  const {kind,mode,id,cost}=build,buying=mode==='new';
  if(explainBuildBlock(ui.place,sound))return;
  if(buying&&(cost!==priceFor(kind)||buildShortfalls(purchaseCost(kind),balances()).length||purchaseProblem(kind)))return;
  const epoch=visit,spot={...build.spot,expectedPrice:cost,id,mode};
  placing=true;paintBuild();
  try{
   const {wallet:next,result}=await gameCommand(buying?'kingdom.'+kind:'kingdom.building.place',spot);
   applyWallet(next);
   if(epoch!==visit)return;
   build=null;placing=false;
   select(buildingKey(result.building??result[kind]));
   if(buying&&kind==='forge')announce('+'+forgeWelcomeMana+' mana from your new forge');
   else if(buying&&kind===mineKind)announce('Gem Mine placed. Your first gem will be ready in '+duration(gemMine.interval/1000)+'.');
   else if(!buying)announce(mode==='move'?'Building moved.':'Stored building placed.');
   sound.play('buy',{level:.74});
  }catch(error){
   if(epoch!==visit)return;
   build.locked=false;build.error=error.message;buildNotice(error.message,sound);
  }finally{if(epoch===visit){placing=false;paintBuild()}}
 }
 async function editPlot(action,id){
  if(!id||editing||build)return;
  const epoch=visit,object=selection;
  editing=true;paintSelection();
  try{
   const {wallet:next}=await gameCommand(action,{id});
   applyWallet(next);
   if(epoch!==visit)return;
   if(action==='kingdom.building.store'){
    select('tower');
    announce('Building stored. You can place it again in Build Mode.');
   }
   sound.play('buy',{level:.62});
  }catch(error){if(epoch===visit)announce(error.message,{id:object,error:true});}
  finally{if(epoch===visit){editing=false;paintSelection();}}
 }
 async function finishBuildingNow(id){
  if(upgrading||!wallet)return;
  const site=upgradeOption(id)?.construction,maxGems=towerSkipCost(site,clock());
  if(!maxGems||wallet.gems<maxGems)return;
  const item=buildingFor(id),args={maxGems,startedAt:site.startedAt};
  if(item)Object.assign(args,{kind:item.kind||'house',id:item.id});
  upgrading=true;paintBuild();
  const epoch=visit;
  try{
   const {wallet:next,result}=await gameCommand(id==='tower'?'kingdom.tower.skip':'kingdom.building.skip',args);
   applyWallet(next);
   const gems=result.tower?.gems??result.gems??0;
   if(epoch===visit)announce(nameOf(id)+' complete'+(gems?' · '+gems+(gems===1?' gem used':' gems used'):''),{id});
  }catch(error){if(epoch===visit)announce(error.message,{id,error:true});}
  finally{if(epoch===visit){upgrading=false;paintBuild();}}
 }
 async function expand(){
  const {level,nextPrice}=plot.land;
  if(expanding||upgrading||nextPrice===null||coins<nextPrice)return;
  expanding=true;delete ui.buildNotice.dataset.notice;paintBuild();
  const epoch=visit;
  try{
   const {wallet:next,result}=await gameCommand('kingdom.expand',{level});
   applyWallet(next);
   if(epoch!==visit)return;
   announce('Land Level '+result.level+' · 25% more area');
   sound.play('buy',{level:.74});
  }catch(error){if(epoch===visit)announce(error.message,{error:true})}
  finally{if(epoch===visit){expanding=false;paintBuild()}}
 }
 async function improveBuilding(id){
  const option=upgradeOption(id);
  if(!wallet||upgrading||expanding||placing||!option?.next||option.construction||upgradeProblem(option))return;
  const kind=id==='tower'?'tower':buildingFor(id).kind||'house';
  const action=kind==='tower'?'kingdom.tower':'kingdom.'+kind+'.upgrade';
  const previousSelection=selection;
  delete ui.buildNotice.dataset.notice;
  inspectorNotice=null;ui.buildError.textContent='';
  upgrading=true;paintBuild();
  const epoch=visit;
  try{
   const {wallet:next,result}=await gameCommand(action,{id:buildingFor(id)?.id,level:option.level});
   applyWallet(next);
   if(epoch!==visit)return;
   if(selection===previousSelection)select(id);
   sound.play('buy',{level:.74});
   const {level,construction}=result[kind];
   const label=kind==='house'?houseLabel(buildingFor(id)):nameOf(id);
   announce(label+' Level '+level+(construction?' construction started':' complete · '+option.next.benefit),{id});
  }catch(error){
   if(epoch===visit)announce(error.message,{id,error:true});
  }finally{
   if(epoch===visit){upgrading=false;paintBuild()}
  }
 }
 function setUp(){
  cube=equippedCube(wallet);
  root.innerHTML='<div class="kingdom-frame" aria-label="Your 3D Kingdom"><canvas tabindex="0" aria-label="Kingdom plot" aria-describedby="kingdomControls"></canvas>'+
   '<div class="kingdom-full-labels" role="group" aria-label="Collect Kingdom resources"></div>'+
   '<div class="kingdom-loading">'+loadingMarkup('Loading your Kingdom…')+'</div>'+
   '<p class="kingdom-graphics" role="status" hidden></p>'+
   '<div class="kingdom-heading"><h1>'+gdText('Your Kingdom')+'</h1><div class="kingdom-summary">'+
   '<span class="kingdom-value">'+coin+'<span>Kingdom value <b data-plot-value>0</b></span></span>'+
   '<span class="kingdom-quality"><span class="kingdom-stars" role="img" aria-label="Kingdom rating 0 out of '+kingdomRatingCap+'">'+
   Array.from({length:kingdomRatingCap},()=>'<span>'+star+'<i>'+star+'</i></span>').join('')+
   '</span><b data-plot-rating>0 / '+kingdomRatingCap+'</b></span>'+
   '<span class="kingdom-star-currency" id="kingdomStarBadge" title="Stars earned by playing GD">'+star+'<span>Stars <b id="kingdomStarCount">0</b></span></span>'+
   '<span class="kingdom-mana" id="kingdomManaBadge">'+mana+'<span>Mana <b data-plot-mana id="kingdomManaCount">0</b></span></span></div></div>'+
   '<div class="kingdom-plot-stats"><span role="img" aria-label="1 building" title="1 building">'+ico('buildings')+'<b data-plot-buildings>1 building</b></span>'+
   '<button type="button" data-visitor-index aria-label="1 resident · Open residents index" aria-haspopup="dialog" title="1 resident · Open residents index">'+ico('residents')+'<b data-residents>1 resident</b></button>'+
   '<span class="kingdom-daylight"><i aria-hidden="true"></i><b data-daylight-name></b> <time></time></span></div>'+
   '<div class="kingdom-arrival" role="status" hidden><img alt=""><strong></strong></div>'+
   '<div class="tower-construction-meter" data-tower-progress hidden><div><strong>Tower Level 2</strong><b data-tower-countdown>1:00</b></div>'+
   '<progress aria-label="Tower construction progress" max="60" value="0"></progress></div>'+
   '<div class="kingdom-hover" aria-hidden="true" hidden></div>'+
   '<div class="kingdom-controls"><span id="kingdomControls">Drag to orbit · WASD to move · Scroll or pinch to zoom</span><div role="group" aria-label="Camera controls">'+
   cameraButton('pan','pan','Pan camera')+cameraButton('out','zoomOut','Zoom out')+cameraButton('in','zoomIn','Zoom in')+
   cameraButton('reset','aim','Reset camera')+'</div></div>'+
   '<section class="kingdom-inspector" aria-label="Inspect your plot"><div class="kingdom-objects">'+
   '<select aria-label="Select a Kingdom object" data-plot-objects></select>'+
   '<button class="outline" type="button" data-inspector-toggle aria-expanded="false" aria-controls="kingdomObjectDetail">Details</button></div>'+
   '<p class="kingdom-notice" data-kingdom-notice role="status"></p>'+
   '<div class="kingdom-detail" id="kingdomObjectDetail" aria-labelledby="kingdomObjectName" hidden>'+
   '<div class="kingdom-detail-heading"><h2 id="kingdomObjectName"></h2><span data-plot-state></span></div><p data-object-description></p>'+
   '<p class="kingdom-furnishings" data-house-furnishings hidden>'+ico('computer')+'<span data-house-contents></span></p>'+
   '<a href="#economy/cubes" data-change-cube hidden>Change cube '+ico('right')+'</a>'+
   '<div class="room-actions"><button type="button" class="outline" data-edit-room hidden>Edit house</button>'+
   '<button type="button" class="outline" data-resident-play hidden>Play GD</button></div>'+
   '<progress class="gem-production" aria-label="Next gem progress" max="'+gemMine.interval+'" value="0" hidden></progress>'+
   '<small data-production-time hidden></small><button type="button" class="outline" data-collect-stars hidden>Collect Stars</button>'+
   '<button class="outline mana-claim" type="button" data-collect-mana hidden></button>'+
   '<button class="outline gem-claim" type="button" data-collect-gems hidden></button>'+
   '<div class="spike-test" data-spike-test hidden><button class="outline" type="button" data-fire-spike>'+spike+'Test fire</button>'+
   '<small data-spike-result role="status"></small></div>'+upgradeControl+
   '<div class="kingdom-manage" data-manage-building hidden><button class="outline" type="button" data-move-building aria-label="Move building">Move</button>'+
   '<button class="outline" type="button" data-store-building aria-label="Store building">Store</button></div>'+
   '<button class="outline" type="button" data-clear-tree hidden></button></div></section>'+
   '<aside class="kingdom-suggestion-drawer" aria-label="Suggested upgrades" hidden>'+
   '<button class="kingdom-suggestion-toggle" type="button" aria-label="Suggested upgrades" aria-expanded="false" aria-controls="kingdomSuggestions">'+
   '<span class="drawer-short">'+gdText('Upgrades')+'</span><span class="drawer-long">'+gdText('Suggested upgrades')+'</span><i aria-hidden="true"></i></button>'+
   '<div id="kingdomSuggestions" data-suggestions hidden></div></aside><div class="kingdom-builder">'+
   '<button type="button" class="primary" data-build="start" aria-haspopup="dialog" disabled>'+ico('buildTools')+'Build Mode</button>'+
   '<div data-build-tools hidden><div class="kingdom-placement-copy"><strong data-placement-name></strong>'+
   '<span>'+coin+'<b data-placement-price></b></span><span data-placement-mana hidden>'+mana+'<b>'+amount(gemMine.mana)+' Mana</b></span>'+
   '<p data-build-status role="status"></p></div>'+
   '<div class="kingdom-build-controls"><button type="button" class="outline" data-build="snap" aria-pressed="true">Snap on</button>'+
   '<button type="button" class="outline" data-build="rotate">Rotate 45° <kbd>R</kbd></button>'+
   '<button type="button" class="outline" data-build="cancel">Cancel <kbd>Q</kbd></button>'+
   '<button type="button" class="primary" data-build="place" hidden>Place <kbd>E</kbd></button></div></div>'+
   '<div class="kingdom-trail-tools" data-trail-tools hidden><div><strong>Walking trail</strong><p data-trail-status role="status"></p></div>'+
   '<div class="kingdom-build-controls"><button class="outline" type="button" data-trail-cancel>Cancel</button>'+
   '<button class="primary" type="button" data-trail-save>Save trail</button></div></div></div>'+
   interiorControls+'<details class="kingdom-player-stats"><summary>Stats</summary><dl class="kingdom-stats" aria-label="Player stats"><div><dt>'+coin+'Coins</dt><dd data-plot-coins></dd></div>'+
   '<div><dt><img src="/assets/packs/gem.png" alt="">Gems</dt><dd data-plot-gems></dd></div>'+
   '<div><dt>'+ico('battle')+'Campaign clears</dt><dd data-plot-clears></dd></div></dl></details></div>'+
   interiorChooser+'<dialog class="kingdom-guest-index" aria-labelledby="guestTitle"><div class="guest-index-heading"><h2 id="guestTitle">'+gdText('Residents Index')+'</h2>'+
   '<button type="button" class="iconbtn" data-close-visitors aria-label="Close residents index" autofocus>'+ico('x')+'</button></div>'+
   '<div class="visitor-collection"><b data-visitor-count></b><progress aria-label="Visitors discovered" max="'+availableVisitorSlots.length+'" value="0"></progress></div>'+
   '<p data-guest-hint></p><div class="visitor-list" data-visitor-rows></div></dialog>'+residentPreviewMarkup+
   '<dialog class="kingdom-build-menu" aria-labelledby="buildModeTitle"><div class="build-menu-header">'+
   '<h2 id="buildModeTitle">'+ico('buildTools')+gdText('Build Mode','gold')+'</h2><button type="button" class="iconbtn" data-build="close" aria-label="Close Build Mode">'+ico('x')+'</button></div>'+
   '<p class="kingdom-notice" data-build-error role="status" data-error></p>'+
   '<div class="build-capacity"><div><b data-capacity-label>House lots</b><span data-house-lots></span></div><strong data-lots-available></strong>'+
   '<progress aria-label="House lots used" data-lot-meter max="2" value="0"></progress></div>'+
   '<div class="build-catalog" role="group" aria-label="Building categories"><button type="button" class="outline" data-build-kind="house" aria-pressed="true">'+ico('house')+'Housing</button>'+
   '<button type="button" class="outline" data-build-kind="forge" aria-pressed="false">'+mana+'Production<small data-production-count></small></button>'+
   '<button type="button" class="outline" data-build-kind="'+spikeKind+'" aria-pressed="false">'+spike+'Defences<small data-defence-count></small></button>'+
   '<button type="button" class="outline" data-build-kind="'+campfireKind+'" aria-pressed="false">'+ico('fire')+'Campfire</button></div>'+
   '<div class="build-catalog build-production" role="group" aria-label="Production buildings" hidden>'+
   '<button class="outline" type="button" data-production-kind="forge" aria-pressed="true">'+mana+'Mana Forge</button>'+
   '<button class="outline" type="button" data-production-kind="gem-mine" aria-pressed="false">'+gem+mineName+'</button>'+
   '<button class="outline" type="button" data-production-kind="computer" aria-pressed="false">'+star+'Computer</button></div>'+
   '<article class="build-option"><div class="build-viewport"><canvas tabindex="0" aria-label="GD House 3D preview" aria-describedby="housePreviewControls"></canvas>'+
   '<p data-preview-status role="status" hidden>3D preview unavailable.</p>'+
   '<span id="housePreviewControls">Drag or use ← →</span></div>'+
   '<div class="build-option-info"><header><h3 data-build-name>'+houseName+'</h3>'+buildInfo('building','Building')+'</header><span class="build-rating" data-build-effect>'+star+'+0.3 Kingdom rating</span>'+
   '<small class="build-price" data-house-price-line>'+coin+'<b data-house-price></b></small>'+
   '<small class="build-price" data-build-mana hidden>'+mana+'<b>'+amount(gemMine.mana)+' Mana</b></small>'+
   '<button class="primary" type="button" data-build="choose">Build GD House</button></div></article>'+
   '<section class="land-expansion" aria-label="Walking trail"><div><strong>Walking trail</strong>'+buildInfo('trail','Walking trail')+'</div>'+
   '<div class="kingdom-build-controls"><button class="primary" type="button" data-trail-draw>Draw</button>'+
   '<button class="outline" type="button" data-trail-follow aria-pressed="true">Follow trail on</button>'+
   '<button class="outline" type="button" data-trail-reset>Reset</button></div></section>'+
   '<details class="build-storage"><summary>'+ico('savedFolder')+' Stored buildings<span data-storage-count></span></summary><div data-build-storage></div></details>'+
   '<section class="build-upgrades" aria-labelledby="buildUpgradesTitle"><h3 id="buildUpgradesTitle">'+ico('hammer')+' Upgrades</h3><div data-build-upgrades></div></section>'+
   '<div class="land-expansion"><div><strong>Land expansion</strong>'+buildInfo('land','Land expansion')+'<small data-land-level></small></div>'+
   '<button type="button" class="outline" data-expand-land>Expand +25% <span>'+coin+'<b data-land-price></b></span></button></div>'+
   '<div class="build-menu-footer"><p data-build-notice role="status"></p></div></dialog>';
  const get=selector=>root.querySelector(selector);
  ui={
   canvas:get('.kingdom-frame canvas'),loading:get('.kingdom-loading'),graphics:get('.kingdom-graphics'),hover:get('.kingdom-hover'),
   productionLabels:get('.kingdom-full-labels'),controls:get('.kingdom-controls'),instructions:get('#kingdomControls'),
   towerProgress:get('[data-tower-progress]'),towerCountdown:get('[data-tower-countdown]'),towerMeter:get('[data-tower-progress] progress'),
   daylight:get('.kingdom-daylight'),daylightName:get('[data-daylight-name]'),daylightTime:get('.kingdom-daylight time'),
   guestHint:get('[data-guest-hint]'),residents:get('[data-residents]'),
   welcome:get('.kingdom-arrival'),welcomeIcon:get('.kingdom-arrival img'),welcomeName:get('.kingdom-arrival strong'),
   manage:get('[data-manage-building]'),move:get('[data-move-building]'),store:get('[data-store-building]'),clearTree:get('[data-clear-tree]'),
   storage:get('[data-build-storage]'),storageCount:get('[data-storage-count]'),suggestions:get('[data-suggestions]'),
   drawer:get('.kingdom-suggestion-drawer'),suggestionToggle:get('.kingdom-suggestion-toggle'),stats:get('.kingdom-player-stats'),
   pan:get('[data-camera="pan"]'),inspect:get('.kingdom-inspector'),objects:get('[data-plot-objects]'),
   detail:get('.kingdom-detail'),detailToggle:get('[data-inspector-toggle]'),
   name:get('.kingdom-detail h2'),state:get('[data-plot-state]'),description:get('[data-object-description]'),changeCube:get('[data-change-cube]'),
   houseFurnishings:get('[data-house-furnishings]'),houseContents:get('[data-house-contents]'),
   spikeTest:get('[data-spike-test]'),fire:get('[data-fire-spike]'),shotResult:get('[data-spike-result]'),
   coins:get('[data-plot-coins]'),gems:get('[data-plot-gems]'),clears:get('[data-plot-clears]'),
   editRoom:get('[data-edit-room]'),playResident:get('[data-resident-play]'),
   collectStars:get('[data-collect-stars]'),productionTime:get('[data-production-time]'),
   collectMana:get('[data-collect-mana]'),collectGems:get('[data-collect-gems]'),mineProgress:get('.gem-production'),kingdomNotice:get('[data-kingdom-notice]'),
   value:get('[data-plot-value]'),buildings:get('[data-plot-buildings]'),starValue:get('[data-plot-rating]'),
   stars:get('.kingdom-stars'),starFills:[...root.querySelectorAll('.kingdom-stars i')],
   toolbar:get('.kingdom-builder'),status:get('[data-build-status]'),editTools:get('[data-build-tools]'),
   trailTools:get('[data-trail-tools]'),trailStatus:get('[data-trail-status]'),cancelTrail:get('[data-trail-cancel]'),saveTrail:get('[data-trail-save]'),
   drawTrail:get('[data-trail-draw]'),followTrail:get('[data-trail-follow]'),resetTrail:get('[data-trail-reset]'),
   buildDialog:get('.kingdom-build-menu'),preview:get('.build-viewport canvas'),previewStatus:get('[data-preview-status]'),
   buildNotice:get('[data-build-notice]'),buildError:get('[data-build-error]'),choose:get('[data-build="choose"]'),
   optionName:get('[data-build-name]'),buildEffect:get('[data-build-effect]'),kindButtons:root.querySelectorAll('[data-build-kind]'),
   productionCount:get('[data-production-count]'),defenceCount:get('[data-defence-count]'),
   productionPicker:get('.build-production'),productionButtons:root.querySelectorAll('[data-production-kind]'),
   landLevel:get('[data-land-level]'),landUpgrade:get('[data-expand-land]'),landPrice:get('[data-land-price]'),
   price:get('[data-house-price]'),priceLine:get('[data-house-price-line]'),priceMana:get('[data-build-mana]'),
   placementMana:get('[data-placement-mana]'),placementPrice:get('[data-placement-price]'),placementName:get('[data-placement-name]'),
   limits:get('[data-house-lots]'),capacityLabel:get('[data-capacity-label]'),available:get('[data-lots-available]'),lotMeter:get('[data-lot-meter]'),
   inspectUpgrade:get('.kingdom-detail .kingdom-upgrade'),buildUpgrades:get('[data-build-upgrades]'),
   openBuild:get('[data-build="start"]'),cancel:get('[data-build="cancel"]'),rotate:get('[data-build="rotate"]'),
   snap:get('[data-build="snap"]'),place:get('[data-build="place"]'),
   visitors:get('[data-visitor-index]'),guestDialog:get('.kingdom-guest-index'),guestRows:get('[data-visitor-rows]'),
   discoveries:get('[data-visitor-count]'),indexProgress:get('.visitor-collection progress')
  };
  const residentDialog=get('.kingdom-resident-preview');
  residentPreview=createResidentPreview(residentDialog);
  residentDialog.addEventListener('close',()=>{
   if(ui?.guestDialog.open&&residentPreview?.dialog===residentDialog&&!residentDialog.open)focusResident(residentPreview.slot);
  });
  const indexDialog=ui.guestDialog;
  indexDialog.addEventListener('close',()=>{
   if(ui?.guestDialog===indexDialog&&!indexDialog.open)world?.setResidentIndexOpen(false);
  });
  room=createRoomControls(root,{getState:()=>({wallet,plot,world,cube,visitors,discoveries}),applyWallet,select,clock,sound,collectStars:(id,button,notify)=>collectProduction('computer',id,rewardOrigin(button),notify),isCollecting:id=>collecting.has(id)});
  ui.stats.addEventListener('toggle',()=>{if(ui?.stats.open)setSuggestionsOpen(false)});
  ui.objects.addEventListener('change',()=>select(ui.objects.value));
  ambience=kingdomAmbience(sound,ui.canvas);
  const buildMenu=ui.buildDialog;
  buildMenu.addEventListener('close',()=>{
   if(ui?.buildDialog===buildMenu&&!buildMenu.open)world?.setBuildingPreview(null);
  });
  root.onclick=event=>{
   if(event.target===ui.guestDialog||event.target===residentDialog||event.target===ui.buildDialog){
    const box=event.target.getBoundingClientRect();
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)event.target.close();
    return;
   }
   const button=event.target.closest('button');
   if(!button)return;
   if(explainBuildBlock(button,sound))return;
   if(button.dataset.buildInfo){showInfo(button);return;}
   if(room.handleClick(button))return;
   if(button.dataset.productionFull){
    const {kind,productionFull:id}=button.dataset;
    collectProduction(kind,id,rewardOrigin(button));
    return;
   }
   if(button===ui.editRoom){room.open(button.dataset.house,false,null,pcHome(selection)?'computer':housingForResident(selection)?'resident':'house');return;}
   if(button===ui.playResident){const house=plot.houses.find(h=>h.id===button.dataset.house);if(house){room.open(house.id,false,null,'computer');room.togglePlay(house,residentFor(selection)||computerResident(house));}return;}
   if(button===ui.collectStars){collectProduction('computer',button.dataset.building,rewardOrigin(button));return;}
   if(button===ui.suggestionToggle){setSuggestionsOpen(ui.suggestions.hidden);return}
   if(button===ui.detailToggle){setSuggestionsOpen(false);inspectOpen=!inspectOpen;paintPicker();return}
   if(button===ui.fire){testSpike();return}
   if(button===ui.visitors){paintVisitorHint();ui.guestDialog.showModal();world?.setResidentIndexOpen(true);return}
   if(button.matches('[data-close-visitors]')){ui.guestDialog.close();return}
   if(button.hasAttribute('data-visitor-preview')){
    const slot=visitorSlots[Number(button.dataset.visitorPreview)];
    if(visitorAvailable(slot))residentPreview.open(slot,discoveries.find(guest=>guest.slot===slot.slot));
    return;
   }
   if(button.hasAttribute('data-close-resident')){residentDialog.close();return}
   if(button.dataset.findResident){
    residentDialog.close();ui.guestDialog.close();select('visitor:'+button.dataset.findResident);return;
   }
   if(button.dataset.trackUpgrade){
    trackedUpgrade=button.dataset.trackUpgrade;paintSuggestions();
    ui.suggestions.scrollTop=0;
    ui.suggestions.querySelector('[aria-pressed="true"]').focus({preventScroll:true});return;
   }
   if(button.dataset.suggestedAction){runSuggestion(button.dataset.suggestedAction);return}
   if(button===ui.openBuild){openBuildMenu();return}
   if(button===ui.drawTrail){startTrail();return}
   if(button===ui.cancelTrail){stopTrail();return}
   if(button===ui.saveTrail){if(trailDraft?.length>1)saveTrail({points:trailDraft});return}
   if(button===ui.followTrail){saveTrail({follow:!plot.trail.follow});return}
   if(button===ui.resetTrail){saveTrail({points:null});return}
   if(button.dataset.build==='close'){ui.buildDialog.close();return}
   if(button.dataset.buildKind||button.dataset.productionKind){
    if(button.dataset.productionKind)productionKind=button.dataset.productionKind;
    const kind=button.dataset.buildKind;
    buildingKind=kind&&kind!=='forge'?kind:productionKind;
    delete ui.buildNotice.dataset.notice;ui.buildError.textContent='';paintBuildMenu();previewBuilding();return;
   }
   if(button===ui.choose){if(buildingKind==='computer'){ui.buildDialog.close();room.choose();}else startBuild();return}
   if(button.dataset.restoreBuilding){startBuild('restore',plot.storage.find(item=>item.id===button.dataset.restoreBuilding));return}
   if(button===ui.move){startBuild('move',buildingFor(selection));return}
   if(button===ui.store){editPlot('kingdom.building.store',buildingFor(selection)?.id);return}
   if(button===ui.clearTree){editPlot('kingdom.tree.clear',treeFor(selection)?.id);return}
   if(button.hasAttribute('data-skip-construction')){finishBuildingNow(button.dataset.object);return}
   if(button.dataset.upgradeObject){improveBuilding(button.dataset.upgradeObject);return}
   if(button===ui.landUpgrade){expand();return}
   if(button===ui.collectMana||button===ui.collectGems){
    collectProduction(button===ui.collectMana?'forge':mineKind,button.dataset.building);return;
   }
   if(!world)return;
   const action=button.dataset.camera;
   if(action==='pan'){pan=!pan;setPan();return}
   if(action==='reset'){reset();return}
   if(action==='in'||action==='out'){world.zoom(action==='in'?.79:1.26);return}
   if(button===ui.cancel)cancelBuild();
   if(button===ui.rotate)rotate();
   if(button===ui.place)place();
   if(button===ui.snap){snap=!snap;updatePreview();paintBuild()}
  };
  keys=new AbortController();
  document.addEventListener('keydown',event=>{
   if(room.active&&event.key==='Escape'&&!document.querySelector('dialog[open]')){event.preventDefault();room.back();return;}
   if(event.key==='Escape'&&!ui.suggestions.hidden&&!document.querySelector('dialog[open]')){
    event.preventDefault();setSuggestionsOpen(false);ui.suggestionToggle.focus({preventScroll:true});return;
   }
   if(trailDraft&&!trailBusy&&['Escape','q'].includes(event.key)&&!document.querySelector('dialog:modal')){event.preventDefault();closeTrail();return}
   if(event.key==='Escape'&&!build&&inspectOpen&&!document.querySelector('dialog[open]')){
    inspectOpen=false;paintPicker();ui.detailToggle.focus({preventScroll:true});return;
   }
   if(!build||event.repeat||event.ctrlKey||event.altKey||event.metaKey||
    document.querySelector('dialog[open]')||event.target.closest?.('input,textarea,select,[contenteditable]'))return;
   const key=event.key.toLowerCase();
   if(!['q','e','r'].includes(key))return;
   event.preventDefault();
   if(key==='q')cancelBuild();
   if(key==='e')place();
   if(key==='r')rotate();
  },{signal:keys.signal});
  pan=false;setPan();paintPlot();paintStats();paintBuild();paintDaylight();
 }
 async function show(on){
  if(!on){
   if(root.hidden)return;
   document.querySelector('dialog.build-feedback[open]')?.close();
   root.hidden=true;visit++;
   room?.dispose();room=null;retryEntry.clear();keys?.abort();ambience?.dispose();ambience=null;editing=false;world?.dispose();world=null;ui=null;residentPreview=null;build=null;
   placing=false;upgrading=false;expanding=false;inspectOpen=false;shotReport=null;inspectorNotice=null;trailDraft=null;trailBusy=false;root.replaceChildren();
   return;
  }
  if(!root.hidden)return;
  root.hidden=false;
  setUp();
  const route=++visit;
  try{
   const {createKingdomWorld}=await import('/kingdom-world.js');
   if(visit!==route)return;
   world=createKingdomWorld({canvas:ui.canvas,productionLabels:ui.productionLabels,cube,clock,onSelect:select,onHover:hover,onPlot:pointOnPlot,onTrailDraw,
    onGraphicsChange:state=>{if(visit===route)updateGraphicsNotice(ui.graphics,state);},
    onCollect:collectProduction,onSpikeHit:recordSpikeHit,onInteriorPick:hit=>room?.pick(hit),onInteriorPlacement:point=>room?.positionPlacement(point),
    onHouseEntry:claimOnEntry,onOccupancy:()=>room?.refresh()});
   world.setResidentIndexOpen(ui.guestDialog.open);world.select(selection);paintPlot();paintBuild();room?.refresh();
   ui.loading.hidden=true;
  }catch(error){
   if(visit!==route)return;
   console.error('Kingdom view initialization failed',error);world?.dispose();world=null;
   ui.graphics.hidden=true;
   ui.loading.textContent='The 3D view could not start. You can still check your Kingdom and visitors below.';
   ui.controls.hidden=true;
   ui.canvas.tabIndex=-1;
   paintBuild();
  }
 }
 return {show,setWallet,setCoins,tick};
}
