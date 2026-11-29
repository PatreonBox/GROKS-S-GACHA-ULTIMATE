import {loadingMarkup} from './loading.js';
import {cubeAppearanceKey,cubeCatalog,cubeRarities,cubeWithColors,equippedCube,neutralCubeColors,ownsCube,playerCube,readCubeColors} from './cube-catalog.js';
import {cubeFaceUrl} from './cube-appearance.js';
import {gameCommand} from './game-client.js';
import {stat} from './card-economy.js';
import {formatCoins} from './coin-economy.js';
import {ico} from './icons.js';

const coin='<img src="/assets/packs/coin.png" alt="">';
const tiers=Object.keys(cubeRarities);
const catalog=cubeCatalog.toSorted((a,b)=>tiers.indexOf(a.rarity)-tiers.indexOf(b.rarity)||a.price-b.price);
const definitions=new Map(catalog.map(cube=>[cube.id,cube]));
const channels={primary:'Primary',secondary:'Secondary',glow:'Glow'};
const colorNames=Object.keys(channels);
const colorField=name=>'<div class="cube-color-field"><label for="cube-'+name+'">'+channels[name]+' color</label><div>'+
 '<input type="color" id="cube-'+name+'" data-channel="'+name+'"><input type="text" name="'+name+'" aria-label="'+channels[name]+
 ' hex color" minlength="7" maxlength="7" pattern="#[0-9a-fA-F]{6}" spellcheck="false" autocomplete="off" required></div></div>';

export function createCubeShop({root,applyWallet,sound,announce}){
 let wallet,shown=false,ownedOnly=false,busy=false,signature,editor;
 let renderer,loading,frame=0,drawing=false;
 const portraits=new Map(),pending=new Set();
 const displayCube=cube=>ownsCube(wallet,cube.id)?playerCube(wallet,cube.id):cubeWithColors(cube);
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
   const previewRenderer=renderer||await getRenderer();
   if(!shown||!root.contains(image))return;
   const cube=displayCube(definitions.get(image.dataset.cubePreview)),key=cubeAppearanceKey(cube);
   if(!previewRenderer){image.src=await cubeFaceUrl(cube);return;}
   if(!portraits.has(key)){
    if(portraits.size>=96)portraits.delete(portraits.keys().next().value);
    portraits.set(key,await previewRenderer.portrait(cube));
   }
   if(!shown||!root.contains(image))return;
   image.src=portraits.get(key);image.dataset.sculpted='';
  }catch{/* Leave the catalog art in place if the preview surface is unavailable. */}
  finally{drawing=false;drawSoon();}
 }

 function preview(cube,lazy=false){
  const {glow,glowEnabled}=cube.palette,src=portraits.get(cubeAppearanceKey(cube));
  return '<img src="'+(src||cube.icon)+'" alt=""'+(src?' data-sculpted':' data-cube-preview="'+cube.id+'"')+(glowEnabled?' style="--icon-glow:'+glow+'"':'')+
   (lazy?' loading="lazy"':'')+' decoding="async">';
 }
 const customizeButton=cube=>'<button type="button" class="cube-customize" data-customize="'+cube.id+'" aria-haspopup="dialog" aria-label="Customize '+cube.name+'">'+ico('paintbrush')+'<span>Customize</span></button>';
 function paint(){
  if(!shown)return;
  if(!wallet){root.innerHTML='<h1>Cube shop</h1>'+loadingMarkup('Loading your cubes…');return}
  const equipped=equippedCube(wallet),owned=catalog.filter(cube=>ownsCube(wallet,cube.id));
  const list=ownedOnly?owned:catalog;
  const nextSignature=[cubeAppearanceKey(equipped),owned.map(cube=>cubeAppearanceKey(playerCube(wallet,cube.id))).join(','),wallet.coins,ownedOnly,busy].join('/');
  if(signature===nextSignature)return;
  signature=nextSignature;
  viewport?.disconnect();pending.clear();
  root.setAttribute('aria-busy',String(busy));
  const focused=root.contains(document.activeElement)?document.activeElement.dataset:null;
  root.innerHTML='<section class="cube-shop-hero" style="--cube:'+equipped.color+'">'+
   '<div><h2>Cube shop</h2><p>Pick your cube for your Kingdom, training, and Mini Games.</p><div class="cube-shop-count">'+
   '<span>'+owned.length+' / '+catalog.length+' owned</span><span>'+coin+formatCoins(wallet.coins)+' coins</span></div></div>'+
   '<div class="cube-equipped">'+preview(equipped)+'<div><small>Equipped</small><strong>'+equipped.name+'</strong>'+customizeButton(equipped)+'</div></div></section>'+
   '<div class="cube-catalog-head"><h2>Cube catalog</h2><div class="cube-filters" role="group" aria-label="Filter cubes"><button type="button" data-cube-filter="all" aria-pressed="'+!ownedOnly+'">All cubes</button><button type="button" data-cube-filter="owned" aria-pressed="'+ownedOnly+'">Owned</button></div></div>'+
   '<div class="cube-cards">'+list.map(definition=>{
    const {id}=definition,active=equipped.id===id,has=ownsCube(wallet,id),affordable=wallet.coins>=definition.price;
    const cube=displayCube(definition);
    const action=active?'Equipped '+cube.name:has?'Equip '+cube.name:'Buy and equip '+cube.name+' for '+cube.price.toLocaleString('en-US')+' coins';
    return '<article class="cube-card"'+(active?' data-equipped':'')+' style="--cube:'+cube.color+';--rarity:'+cubeRarities[cube.rarity]+'"><div class="cube-art">'+preview(cube,true)+'</div><div class="cube-card-copy"><span>'+cube.rarity+'</span><h3 tabindex="-1">'+cube.name+'</h3>'+
     '<div class="cube-card-actions"><button type="button" data-cube="'+id+'" aria-label="'+action+'" '+(busy||active||!has&&!affordable?'disabled':'')+'>'+
     (active?'✓ Equipped':has?'Equip':coin+'<span>'+stat(cube.price)+'</span><em>'+(affordable?'Buy &amp; equip':'Need coins')+'</em>')+'</button>'+(has?customizeButton(cube):'')+'</div></div></article>';
   }).join('')+'</div>';
  for(const img of root.querySelectorAll('[data-cube-preview]')){
   if(viewport&&img.loading==='lazy')viewport.observe(img);
   else pending.add(img);
  }
  drawSoon();
  if(focused?.cubeFilter)root.querySelector('[data-cube-filter="'+focused.cubeFilter+'"]')?.focus({preventScroll:true});
  else if(focused?.cube&&!busy)focusCube(focused.cube);
 }
 function focusCube(id){
  const button=root.querySelector('[data-cube="'+id+'"]');
  (button?.disabled?button.closest('article').querySelector('h3'):button)?.focus({preventScroll:true});
 }

 function openColors(id,trigger){
  if(editor||!ownsCube(wallet,id))return;
  const cube=playerCube(wallet,id),dialog=document.createElement('dialog');
  dialog.className='cube-color-dialog';dialog.setAttribute('aria-labelledby','cubeColorTitle');
  dialog.innerHTML='<form><div class="cube-color-heading"><h2 id="cubeColorTitle">Customize '+cube.name+'</h2><button type="button" class="outline" data-close-colors>Close</button></div>'+
   '<figure class="cube-color-preview"><div class="cube-color-view"><img alt="'+cube.name+' color preview" decoding="async">'+
   '<canvas hidden tabindex="0" role="img" aria-label="3D model of '+cube.name+'" aria-describedby="cubeOrbitHelp"></canvas></div>'+
   '<figcaption id="cubeOrbitHelp" hidden>Drag or use the arrow keys to turn the cube.</figcaption></figure>'+
   '<div class="cube-color-fields">'+colorField('primary')+colorField('secondary')+'</div>'+
   '<section class="cube-glow-settings"><label class="cube-glow-toggle">'+ico('spark')+'<span>Glow</span><input type="checkbox" name="glowEnabled" role="switch"></label>'+
   '<fieldset class="cube-glow-color" data-glow-color aria-label="Glow color" hidden disabled>'+colorField('glow')+'</fieldset></section>'+
   '<p role="status" data-color-status hidden></p><div class="cube-color-actions"><button type="button" class="outline" data-reset-colors>Reset colors</button><button type="submit" data-save-colors>Save colors</button></div></form>';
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
      const url=await cubeFaceUrl(posed);if(dialog.open)image.src=url;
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
   preview.style.setProperty('--icon-glow',glowToggle.checked?glowField.picker.value:'transparent');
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
  dialog.querySelector('[data-reset-colors]').onclick=()=>{fill(neutralCubeColors);message('')};
  const close=dialog.querySelector('[data-close-colors]');
  close.onclick=()=>dialog.close();
  dialog.addEventListener('cancel',event=>{if(saving)event.preventDefault()});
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
  if(button.dataset.cubeFilter){ownedOnly=button.dataset.cubeFilter==='owned';paint();return}
  if(button.dataset.customize){openColors(button.dataset.customize,button);return}
  const id=button.dataset.cube;if(!id||button.disabled)return;
  const restoreFocus=button===document.activeElement;
  busy=true;sound.unlock();paint();
  try{
   const {wallet:next,result:{cube,purchased}}=await gameCommand('cube.equip',{id});
   applyWallet(next);
   if(purchased)sound.playGameReady('gdUnlocked',{level:.75});else sound.play('select');
   announce(cube.name+(purchased?' unlocked and equipped':' equipped'));
  }catch(error){announce(error.message)}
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
  viewport?.disconnect();pending.clear();cancelAnimationFrame(frame);frame=0;signature=undefined;
 },setWallet(next){wallet=next;paint()}};
}
