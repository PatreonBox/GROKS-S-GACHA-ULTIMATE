import {ultraPerformance} from './render-quality.js';
import {guardEditorClose} from './unsaved-changes.js';
import {compactStat,exactAmount} from './display-numbers.js';
import {gdText} from './gd-text.js';
import {loadingMarkup} from './loading.js';
import {cubeAppearanceKey,cubeCatalog,cubeRarities,cubeWithColors,equippedCube,defaultCubeColors,ownsCube,playerCube,readCubeColors,hasCustomCubeSprite} from './cube-catalog.js';
import {cubeFaceUrl,cubeSpriteUrl,mysteryCubeIcon} from './cube-appearance.js';
import {gameCommand,gameRead} from './game-client.js';
import {formatCoins} from './coin-economy.js';
import {ico} from './icons.js';
import {forgePrice,kingdomForges,manaIcon} from './kingdom-rules.js';
import {lockBadge} from './level-lock.js';
import {featureLevel} from './level-access.js';
import {playerProgress} from './player-progression.js';
import {achievementById} from './progression-rules.js';

const mana='<img class="cube-mana-icon" src="'+manaIcon+'" alt="">';
const shopBag='<img src="/assets/ui/cube-shop-bag.webp" alt="">';
const manaLevel=featureLevel('kingdom');
const tiers=Object.keys(cubeRarities);
const catalog=cubeCatalog.toSorted((a,b)=>tiers.indexOf(a.rarity)-tiers.indexOf(b.rarity));
const definitions=new Map(catalog.map(cube=>[cube.id,cube]));
const filters={all:'All cubes',mana:'Mana Orbs',achievement:'Achievements',owned:'Owned'};
const channels={primary:'Primary',secondary:'Secondary',glow:'Glow'};
const colorNames=Object.keys(channels);
const colorField=name=>'<div class="cube-color-field"><label for="cube-'+name+'">'+gdText(channels[name]+' color')+'</label><div>'+
 '<input type="color" id="cube-'+name+'" data-channel="'+name+'"><input type="text" name="'+name+'" aria-label="'+channels[name]+
 ' hex color" minlength="7" maxlength="7" pattern="#[0-9a-fA-F]{6}" spellcheck="false" autocomplete="off" required></div></div>';

export function createCubeShop({root,applyWallet,sound,announce}){
 let wallet,shown=false,filter='all',busy=false,signature,editor,manaHelp;
 let renderer,loading,frame=0,drawing=false;
 const portraits=new Map(),pending=new Set();
 function getRenderer(){
  loading??=import('/cube-preview.js').then(({createCubePortraitRenderer})=>renderer=createCubePortraitRenderer()).catch(()=>null);
  return loading;
 }
 const viewport=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries)if(isIntersecting){
   viewport.unobserve(target);if(root.contains(target))pending.add(target);
  }
  drawSoon();
 },{rootMargin:'190px'}):null;

 function drawSoon(){
  if(shown&&!frame&&!drawing&&pending.size)frame=requestAnimationFrame(drawNext);
 }
 async function drawNext(){
  frame=0;if(!shown||!pending.size)return;
  const image=pending.values().next().value;
  pending.delete(image);drawing=true;
  try{
   const previewRenderer=ultraPerformance()?null:renderer||await getRenderer();
   if(!shown||!root.contains(image))return;
   const cube=playerCube(wallet,image.dataset.cubePreview),key=cubeAppearanceKey(cube);
   if(!previewRenderer){image.src=await (hasCustomCubeSprite(cube)?cubeSpriteUrl(cube):cubeFaceUrl(cube));return;}
   if(!portraits.has(key)){
    if(portraits.size>=96)portraits.delete(portraits.keys().next().value);
    const url=await previewRenderer.portrait(cube).catch(()=>hasCustomCubeSprite(cube)?cubeSpriteUrl(cube):cubeFaceUrl(cube));
    if(!url||url==='data:,')return;
    portraits.set(key,url);
   }
   if(!shown||!root.contains(image))return;
   image.src=portraits.get(key);image.dataset.sculpted='';
  }catch{/* Leave the catalog art in place if the preview surface is unavailable. */}
  finally{drawing=false;drawSoon();}
 }

 function preview(cube,lazy=false){
  const {glow,glowEnabled}=cube.palette,src=portraits.get(cubeAppearanceKey(cube));
  return '<img src="'+(src||cube.icon)+'" alt="" data-kit="'+cube.kit+'"'+(src?' data-sculpted':' data-cube-preview="'+cube.id+'"')+(glowEnabled&&!hasCustomCubeSprite(cube)?' style="--icon-glow:'+glow+'"':'')+
   (lazy?' loading="lazy"':'')+' decoding="async">';
 }
 const customizeButton=cube=>'<button type="button" class="sheet-control cube-button cube-customize" data-customize="'+cube.id+'" aria-haspopup="dialog" aria-label="Customize '+cube.name+'">'+ico('paintbrush')+gdText('Customize')+'</button>';
 const manaBalance=()=>wallet.kingdom?.mana||0;
 const level=()=>playerProgress(wallet.playerXp).level;
 function unlockAction(cube,active,has){
  const {id,name,unlock,price,achievementId}=cube;
  if(has)return '<button type="button" class="sheet-control cube-button cube-equip" data-cube="'+id+'" aria-label="'+(active?'Equipped ':'Equip ')+name+'" '+
   (busy||active?'disabled':'')+'>'+(active?ico('check')+gdText('Equipped'):gdText('Equip'))+'</button>';
  if(unlock==='achievement'){
   const stage=achievementById(achievementId);
   return '<a class="sheet-control cube-button cube-requirement" href="#progression/achievements/'+achievementId+'" aria-label="View '+stage.name+
    ' achievement for '+name+'">'+ico('lock')+gdText('Achievement')+'<em>'+stage.name+'</em></a>';
  }
  if(level()<manaLevel)return '<button type="button" class="sheet-control cube-button" disabled>'+lockBadge(manaLevel)+'</button>';
  const short=manaBalance()<price,action=short?'Where to get Mana Orbs':'Buy &amp; equip';
  return '<button type="button" class="sheet-control cube-button '+(short?'cube-cost-help':'cube-equip')+'" '+(short?'data-mana-help="'+id+'" aria-haspopup="dialog"':'data-cube="'+id+'"')+
   ' aria-label="'+action+' · '+name+' · '+exactAmount(price)+' Mana Orbs" '+(busy?'disabled':'')+'>'+
   mana+gdText(compactStat(price)+' Mana Orbs')+'<em>'+(short?'Get Mana Orbs':action)+'</em></button>';
 }
 function paint(){
  if(!shown)return;
  if(!wallet){root.innerHTML='<h1>'+gdText('Cube shop')+'</h1>'+loadingMarkup('Loading your cubes…');return}
  const equipped=equippedCube(wallet),owned=catalog.filter(cube=>ownsCube(wallet,cube.id));
  const list=filter==='all'?catalog:filter==='owned'?owned:catalog.filter(cube=>cube.unlock===filter);
  const nextSignature=[cubeAppearanceKey(equipped),owned.map(cube=>cubeAppearanceKey(playerCube(wallet,cube.id))).join(','),manaBalance(),level(),filter,busy].join('/');
  if(signature===nextSignature)return;
  signature=nextSignature;
  viewport?.disconnect();pending.clear();
  root.setAttribute('aria-busy',String(busy));
  const focused=root.contains(document.activeElement)?document.activeElement.dataset:null;
  root.innerHTML='<section class="cube-shop-hero">'+
   '<div class="cube-shop-info"><h2>'+shopBag+gdText('Cube shop')+'</h2><div class="cube-shop-count">'+
   '<span>'+gdText(owned.length+' / '+catalog.length+' owned')+'</span>'+(level()>=manaLevel?'<span>'+mana+gdText(compactStat(manaBalance())+' Mana Orbs')+'</span>':'')+'</div>'+
   (level()>=manaLevel?'<button type="button" class="sheet-control cube-button cube-mana-help" data-mana-help="" aria-haspopup="dialog">'+ico('info')+gdText('Where to get Mana Orbs')+'</button>':'')+'</div>'+
   '<div class="cube-equipped" data-cube-rarity="'+equipped.rarity+'">'+preview(equipped)+'<div><small>'+gdText('Equipped','gold')+'</small><strong>'+gdText(equipped.name)+'</strong>'+customizeButton(equipped)+'</div></div></section>'+
   '<div class="cube-catalog-head"><h2>'+gdText('Cube catalog')+'</h2><div class="cube-filters" role="group" aria-label="Filter cubes">'+
   Object.entries(filters).map(([key,label])=>'<button type="button" class="sheet-control cube-button" data-cube-filter="'+key+'" aria-pressed="'+(filter===key)+'">'+gdText(label)+'</button>').join('')+'</div></div>'+
   '<div class="cube-cards">'+list.map(cube=>{
    const {id}=cube,active=equipped.id===id,has=ownsCube(wallet,id);
    const art=has?preview(playerCube(wallet,id),true):mysteryCubeIcon(cube);
    return '<article class="cube-card" data-cube-rarity="'+cube.rarity+'"'+(active?' data-equipped':'')+' style="--rarity:'+cubeRarities[cube.rarity]+'"><div class="cube-art">'+art+'</div><div class="cube-card-copy"><span class="cube-rarity">'+gdText(cube.rarity)+'</span><h3 tabindex="-1">'+gdText(cube.name)+'</h3>'+
     '<div class="cube-card-actions">'+unlockAction(cube,active,has)+(has?customizeButton(cube):'')+'</div></div></article>';
   }).join('')+'</div>';
  for(const img of root.querySelectorAll('[data-cube-preview]')){
   if(viewport&&img.loading==='lazy')viewport.observe(img);
   else pending.add(img);
  }
  drawSoon();
  if(focused?.cubeFilter)root.querySelector('[data-cube-filter="'+focused.cubeFilter+'"]')?.focus({preventScroll:true});
  else if(focused&&Object.hasOwn(focused,'manaHelp'))root.querySelector('[data-mana-help="'+focused.manaHelp+'"]')?.focus({preventScroll:true});
  else if(focused?.cube&&!busy)focusCube(focused.cube);
 }
 function focusCube(id){
  const button=root.querySelector('[data-cube="'+id+'"]');
  (button?.disabled?button.closest('article').querySelector('h3'):button)?.focus({preventScroll:true});
 }

 function openManaHelp(id,trigger){
  if(manaHelp||level()<manaLevel)return;
  const cube=definitions.get(id),hasForge=kingdomForges(wallet).length>0;
  const dialog=document.createElement('dialog');
  dialog.className='cube-mana-dialog';dialog.setAttribute('aria-labelledby','cubeManaTitle');
  const shortage=cube?.unlock==='mana'?Math.max(0,cube.price-manaBalance()):0;
  const steps='<ol>'+(hasForge?'':'<li>In <b>Build Mode</b>, choose <b>Production</b> and place a <b>Mana Forge</b> for '+formatCoins(forgePrice)+' coins.</li>')+
   '<li>Look for the blue Mana bubble above your forge. Select it when it appears to collect the stored Mana Orbs.</li></ol>';
  dialog.innerHTML='<div class="cube-mana-dialog-head">'+mana+'<h2 id="cubeManaTitle">'+gdText('Where to get Mana Orbs')+'</h2>'+
   '<button type="button" class="iconbtn" aria-label="Close Mana Orb help" autofocus>'+ico('x')+'</button></div>'+
   (shortage?'<p class="cube-mana-shortage">'+cube.name+' needs <b>'+compactStat(shortage)+' more Mana Orbs</b>.</p>':'')+steps+
   '<div class="cube-mana-actions"><a class="sheet-control cube-button cube-equip" href="#kingdom">'+gdText('Open Kingdom')+ico('right')+'</a>'+
   (!hasForge&&wallet.coins<forgePrice?'<a class="sheet-control cube-button" href="#economy/mine">'+gdText('Earn coins')+'</a>':'')+'</div>';
  const close=()=>dialog.close();
  dialog.querySelector('button').onclick=close;
  for(const link of dialog.querySelectorAll('a'))link.onclick=close;
  dialog.addEventListener('close',()=>{
   dialog.remove();manaHelp=undefined;
   if(!shown)return;
   const focus=trigger?.isConnected?trigger:root.querySelector('[data-mana-help="'+CSS.escape(id)+'"]');
   if(focus)focus.focus({preventScroll:true});
   else if(id)focusCube(id);
  },{once:true});
  manaHelp=dialog;document.body.append(dialog);dialog.showModal();
 }

 function openColors(id,trigger){
  if(editor||!ownsCube(wallet,id))return;
  const cube=playerCube(wallet,id),dialog=document.createElement('dialog');
  const customSprite=hasCustomCubeSprite(cube);
  dialog.className='cube-color-dialog';dialog.dataset.kit=cube.kit;dialog.dataset.cubeRarity=cube.rarity;dialog.setAttribute('aria-labelledby','cubeColorTitle');
  dialog.innerHTML='<form><div class="cube-color-heading"><h2 id="cubeColorTitle">'+gdText('Customize '+cube.name)+'</h2><button type="button" class="iconbtn" data-close-colors aria-label="Close">'+ico('x')+'</button></div>'+
   '<figure class="cube-color-preview"><div class="cube-color-view"><img alt="'+cube.name+' color preview" decoding="async">'+
   '<canvas hidden tabindex="0" role="img" aria-label="3D model of '+cube.name+'" aria-describedby="cubeOrbitHelp"></canvas></div>'+
   '<figcaption id="cubeOrbitHelp" hidden>Drag or use the arrow keys to turn the cube.</figcaption></figure>'+
   '<div class="cube-color-fields">'+colorField('primary')+colorField('secondary')+'</div>'+
   '<section class="cube-glow-settings"><label class="cube-glow-toggle">'+ico('settingsCog')+gdText('Glow')+'<input type="checkbox" name="glowEnabled" role="switch"></label>'+
   '<fieldset class="cube-glow-color" data-glow-color aria-label="Glow color" hidden disabled>'+colorField('glow')+'</fieldset></section>'+
   '<p role="status" data-color-status hidden></p><div class="cube-color-actions"><button type="button" class="sheet-control cube-button" data-reset-colors>'+gdText('Reset colors')+'</button><button type="submit" class="sheet-control cube-button cube-equip" data-save-colors>'+gdText('Save colors')+'</button></div></form>';
  const form=dialog.querySelector('form'),preview=dialog.querySelector('figure'),image=preview.querySelector('img'),canvas=preview.querySelector('canvas');
  const status=dialog.querySelector('[data-color-status]'),save=dialog.querySelector('[data-save-colors]');
  const fields=colorNames.map(channel=>({channel,text:form.elements.namedItem(channel),picker:form.querySelector('[data-channel="'+channel+'"]')}));
  const glowToggle=form.elements.glowEnabled,glowColor=form.querySelector('[data-glow-color]'),glowField=fields.find(field=>field.channel==='glow');
  let previewFrame=0,saving=false,posed=cube,yaw=.45,pitch=.29,drag;
  const draftColors=()=>readCubeColors({...Object.fromEntries(fields.map(({channel,text})=>[channel,text.value])),glowEnabled:glowToggle.checked});
  const changed=colors=>colors&&(colors.glowEnabled!==cube.palette.glowEnabled||colorNames.some(channel=>colors[channel]!==cube.palette[channel]));
  function previewSoon(){
   if(previewFrame)return;
   previewFrame=requestAnimationFrame(async()=>{
    let pose,looking;
    try{
     const previewRenderer=renderer||await getRenderer();
     if(!dialog.open)return;
     pose=posed;looking=[yaw,pitch];
     if(previewRenderer){
      await previewRenderer.view(canvas,pose,...looking);
      if(!dialog.open)return;
      canvas.hidden=false;image.hidden=true;preview.querySelector('figcaption').hidden=false;
     }else{
      const url=await (customSprite?cubeSpriteUrl(posed):cubeFaceUrl(posed));if(dialog.open)image.src=url;
     }
    }catch{/* Keep the previous preview visible. */}
    finally{
     previewFrame=0;
     if(dialog.open&&pose&&(pose!==posed||looking[0]!==yaw||looking[1]!==pitch))previewSoon();
    }
   });
  }
  function update(){
   const colors=draftColors();
   glowColor.hidden=!glowToggle.checked;glowColor.disabled=saving||!glowToggle.checked;
   preview.style.setProperty('--icon-glow',glowToggle.checked&&!customSprite?glowField.picker.value:'transparent');
   save.disabled=saving||!changed(colors);
   if(colors){
    posed=cubeWithColors(cube,colors);
    preview.style.setProperty('--primary',colors.primary);preview.style.setProperty('--secondary',colors.secondary);
    previewSoon();
   }
  }
  function turn(dx,dy){yaw-=dx;pitch=Math.max(-1.08,Math.min(1.08,pitch+dy));previewSoon();}
  canvas.onpointerdown=event=>{
   if(event.button!==0)return;
   canvas.setPointerCapture(event.pointerId);drag={x:event.clientX,y:event.clientY,id:event.pointerId};
  };
  canvas.onpointermove=event=>{
   if(drag?.id!==event.pointerId)return;
   turn((event.clientX-drag.x)*.013,(event.clientY-drag.y)*.010);
   drag.x=event.clientX;drag.y=event.clientY;
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onkeydown=event=>{
   const direction={ArrowLeft:[.22,0],ArrowRight:[-.22,0],ArrowUp:[0,.17],ArrowDown:[0,-.17]}[event.key];
   if(direction){event.preventDefault();turn(...direction);}
  };
  function fill(colors){
   for(const {channel,text,picker} of fields)text.value=picker.value=colors[channel];
   glowToggle.checked=colors.glowEnabled;
   update();
  }
  function message(text){status.hidden=!text;status.textContent=text}
  dialog.addEventListener('input',({target})=>{
   if(target===glowToggle){
    if(!glowToggle.checked)glowField.text.value=glowField.picker.value;
    message('');update();return;
   }
   const field=fields.find(({text,picker})=>target===text||target===picker);
   if(!field)return;
   if(target===field.picker)field.text.value=target.value;
   else if(target.validity.valid)field.picker.value=target.value;
   message('');update();
  });
  dialog.querySelector('[data-reset-colors]').onclick=()=>{fill(defaultCubeColors(cube));message('')};
  const close=dialog.querySelector('[data-close-colors]');
  close.onclick=guardEditorClose(dialog,()=>{
   const colors=draftColors();
   return {subject:'cube colors',dirty:!colors||changed(colors),busy:saving,save:()=>form.requestSubmit()};
  });
  dialog.addEventListener('close',()=>{
   cancelAnimationFrame(previewFrame);dialog.remove();editor=undefined;
   if(shown)(trigger.isConnected?trigger:root.querySelector('[data-customize="'+id+'"]'))?.focus({preventScroll:true});
  },{once:true});
  form.onsubmit=async event=>{
   event.preventDefault();
   const colors=draftColors();
   if(saving||!colors||save.disabled)return;
   saving=true;form.setAttribute('aria-busy','true');
   for(const control of form.elements)control.disabled=true;
   message('Saving colors…');
   try{
    const {wallet:next}=await gameCommand('cube.colors',{id,...colors});
    applyWallet(next);sound.play('select');announce(cube.name+' colors saved.');dialog.close();
   }catch(error){message(error.message)}
   finally{
    saving=false;form.setAttribute('aria-busy','false');
    for(const control of form.elements)control.disabled=false;
    if(dialog.open)update();
   }
  };
  image.src=cube.icon;
  editor=dialog;document.body.append(dialog);dialog.showModal();fill(cube.palette);
 }

 root.onclick=async event=>{
  const button=event.target.closest('button');
  if(!button||!shown||busy)return;
  if(button.dataset.cubeFilter){filter=button.dataset.cubeFilter;paint();return}
  if(Object.hasOwn(button.dataset,'manaHelp')){openManaHelp(button.dataset.manaHelp,button);return}
  if(button.dataset.customize){openColors(button.dataset.customize,button);return}
  const id=button.dataset.cube;if(!id||button.disabled)return;
  const restoreFocus=button===document.activeElement;
  busy=true;sound.unlock();paint();
  try{
   const {wallet:next,result:{cube,purchased}}=await gameCommand('cube.equip',{id});
   applyWallet(next);
   if(purchased)sound.playGameReady('gdUnlocked',{level:.75});else sound.play('select');
   announce(cube.name+(purchased?' unlocked and equipped':' equipped'));
  }catch(error){
   if(shown&&definitions.get(id)?.unlock==='mana'&&/Mana Orbs/.test(error.message)){
    const updated=await gameRead('wallet').catch(()=>null);
    if(updated)applyWallet(updated);
    if(shown)openManaHelp(id,button);
   }
   else announce(error.message);
  }
  finally{
   busy=false;paint();
   if(shown&&restoreFocus&&document.activeElement===document.body)focusCube(id);
  }
 };
 return {show(on){
  root.hidden=!on;
  if(shown===on)return;
  shown=on;
  if(on){paint();return}
  editor?.close();
  manaHelp?.close();
  viewport?.disconnect();pending.clear();cancelAnimationFrame(frame);frame=0;signature=undefined;
 },setWallet(next){wallet=next;paint()}};
}
