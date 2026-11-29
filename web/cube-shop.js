import {loadingMarkup} from './loading.js';
import {cubeAppearanceKey,cubeCatalog,cubeRarities,cubeWithColors,equippedCube,neutralCubeColors,ownsCube,playerCube,readCubeColors} from './cube-catalog.js';
import {cubePortraitSource,paintedCubePortrait} from './cube-appearance.js';
import {gameCommand} from './game-client.js';
import {stat} from './card-economy.js';
import {formatCoins} from './coin-economy.js';

const coin='<img src="/assets/packs/coin.png" alt="">';
const tiers=Object.keys(cubeRarities);
const catalog=cubeCatalog.toSorted((a,b)=>tiers.indexOf(a.rarity)-tiers.indexOf(b.rarity)||a.price-b.price);
const channels=['primary','secondary'];

export function createCubeShop({root,applyWallet,sound,announce}){
 let wallet,shown=false,ownedOnly=false,busy=false,signature,editor;
 let renderer,rendererTask,frame=0,drawing=false,noWebGL=false,visit=0;
 const portraits=new Map(),pending=new Set(),appearances=new Map();
 const viewport=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries)if(isIntersecting){
   viewport.unobserve(target);
   if(root.contains(target))pending.add(target.dataset.appearance);
  }
  wake();
 },{rootMargin:'100px'}):null;

 async function modelPortrait(cube){
  if(!renderer&&!noWebGL){
   rendererTask??=import('/kingdom-world.js').then(({createCubePortraitRenderer})=>{
    if(shown)renderer=createCubePortraitRenderer();
   }).catch(()=>{noWebGL=true}).finally(()=>{rendererTask=undefined});
   await rendererTask;
  }
  if(renderer){
   try{
    const url=await renderer.draw(cube);
    if(url)return url;
   }catch{/* Keep the palette preview available through the 2D renderer. */}
  }
  return paintedCubePortrait(cube);
 }
 function wake(){
  if(shown&&!frame&&!drawing&&pending.size)frame=requestAnimationFrame(drawPortrait);
 }
 async function drawPortrait(){
  frame=0;
  if(!shown||!pending.size)return;
  const key=pending.values().next().value,cube=appearances.get(key),epoch=visit;
  pending.delete(key);
  drawing=true;
  try{
   if(cube){
    const url=portraits.get(key)||await modelPortrait(cube);
    if(url&&shown&&epoch===visit){
     if(portraits.size>=96&&!portraits.has(key))portraits.delete(portraits.keys().next().value);
     portraits.set(key,url);
     for(const img of root.querySelectorAll('[data-appearance="'+key+'"]')){
      img.src=url;img.dataset.sculpt='';
     }
    }
   }
  }catch{/* Keep the catalog illustration when a preview cannot be rendered. */}
  finally{drawing=false;wake()}
 }
 function preview(cube,lazy=false){
  const key=cubeAppearanceKey(cube),src=portraits.get(key);
  appearances.set(key,cube);
  return '<img src="'+(src||cubePortraitSource(cube))+'" alt="" data-cube-preview="'+cube.id+'" data-appearance="'+key+'"'+(src?' data-sculpt':'')+
   (lazy?' loading="lazy"':'')+' decoding="async">';
 }
 const customizeButton=cube=>'<button type="button" class="outline cube-customize" data-customize="'+cube.id+'" aria-label="Customize '+cube.name+'">Customize</button>';
 function paint(){
  if(!shown)return;
  if(!wallet){root.innerHTML='<h1>Cube shop</h1>'+loadingMarkup('Loading your cubes…');return}
  const equipped=equippedCube(wallet),owned=catalog.filter(cube=>ownsCube(wallet,cube.id));
  const list=ownedOnly?owned:catalog;
  const nextSignature=[cubeAppearanceKey(equipped),owned.map(cube=>cubeAppearanceKey(playerCube(wallet,cube.id))).join(','),wallet.coins,ownedOnly,busy].join('/');
  if(signature===nextSignature)return;
  signature=nextSignature;
  viewport?.disconnect();
  pending.clear();appearances.clear();
  root.setAttribute('aria-busy',String(busy));
  const focused=root.contains(document.activeElement)?document.activeElement.dataset:null;
  root.innerHTML='<section class="cube-shop-hero" style="--cube:'+equipped.color+'">'+
   '<div><h2>Cube shop</h2><p>Pick your cube for your Kingdom, training, and Mini Games.</p><div class="cube-shop-count">'+
   '<span>'+owned.length+' / '+catalog.length+' owned</span><span>'+coin+formatCoins(wallet.coins)+' coins</span></div></div>'+
   '<div class="cube-equipped">'+preview(equipped)+'<div><small>Equipped</small><strong>'+equipped.name+'</strong>'+customizeButton(equipped)+'</div></div></section>'+
   '<div class="cube-catalog-head"><h2>Cube catalog</h2><div class="cube-filters" role="group" aria-label="Filter cubes"><button type="button" data-cube-filter="all" aria-pressed="'+!ownedOnly+'">All cubes</button><button type="button" data-cube-filter="owned" aria-pressed="'+ownedOnly+'">Owned</button></div></div>'+
   '<div class="cube-cards">'+list.map(definition=>{
    const {id}=definition,active=equipped.id===id,has=ownsCube(wallet,id),affordable=wallet.coins>=definition.price;
    const cube=has?playerCube(wallet,id):cubeWithColors(definition);
    const icon=cube.kit&&!cube.name.startsWith('Cube #')?'<small class="cube-kit-number">Cube #'+cube.kit+'</small>':'';
    const action=active?'Equipped '+cube.name:has?'Equip '+cube.name:'Buy and equip '+cube.name+' for '+cube.price.toLocaleString('en-US')+' coins';
    return '<article class="cube-card"'+(active?' data-equipped':'')+' style="--cube:'+cube.color+';--rarity:'+cubeRarities[cube.rarity]+'"><div class="cube-art">'+preview(cube,true)+'</div><div class="cube-card-copy"><span>'+cube.rarity+'</span><h3 tabindex="-1">'+cube.name+'</h3>'+icon+
     '<div class="cube-card-actions"><button type="button" data-cube="'+id+'" aria-label="'+action+'" '+(busy||active||!has&&!affordable?'disabled':'')+'>'+
     (active?'✓ Equipped':has?'Equip':coin+'<span>'+stat(cube.price)+'</span><em>'+(affordable?'Buy &amp; equip':'Need coins')+'</em>')+'</button>'+(has?customizeButton(cube):'')+'</div></div></article>';
   }).join('')+'</div>';
  for(const img of root.querySelectorAll('[data-cube-preview]:not([data-sculpt])')){
   if(viewport)viewport.observe(img);
   else pending.add(img.dataset.appearance);
  }
  wake();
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
   '<figure class="cube-color-preview"><img alt="'+cube.name+' color preview" decoding="async"></figure>'+
   '<div class="cube-color-fields">'+channels.map(channel=>{
    const label=channel==='primary'?'Primary':'Secondary';
    return '<div class="cube-color-field"><label for="cube-'+channel+'">'+label+' color</label><div><input type="color" id="cube-'+channel+'" data-channel="'+channel+'">'+
     '<input type="text" name="'+channel+'" aria-label="'+label+' hex color" minlength="7" maxlength="7" pattern="#[0-9a-fA-F]{6}" spellcheck="false" autocomplete="off" required></div></div>';
   }).join('')+'</div><p role="status" data-color-status hidden></p><div class="cube-color-actions"><button type="button" class="outline" data-reset-colors>Reset colors</button><button type="submit" data-save-colors>Save colors</button></div></form>';
  const form=dialog.querySelector('form'),preview=dialog.querySelector('figure'),image=preview.querySelector('img');
  const status=dialog.querySelector('[data-color-status]'),save=dialog.querySelector('[data-save-colors]');
  const fields=channels.map(channel=>({channel,text:form.elements.namedItem(channel),picker:form.querySelector('[data-channel="'+channel+'"]')}));
  let timer,revision=0,saving=false;
  const draftColors=()=>readCubeColors(Object.fromEntries(fields.map(({channel,text})=>[channel,text.value])));
  function refresh(colors){
   const appearance=cubeWithColors(cube,colors),key=cubeAppearanceKey(appearance),stamp=++revision;
   preview.style.setProperty('--primary',colors.primary);preview.style.setProperty('--secondary',colors.secondary);
   clearTimeout(timer);
   const cached=portraits.get(key);
   if(cached){image.src=cached;return}
   timer=setTimeout(async()=>{
    try{
     const portrait=await modelPortrait(appearance);
     if(stamp===revision&&dialog.open)image.src=portrait;
    }catch{/* Keep the previous preview visible. */}
   },55);
  }
  function update(){
   const colors=draftColors();
   save.disabled=saving||!colors||channels.every(channel=>colors[channel]===cube.palette[channel]);
   if(colors)refresh(colors);
  }
  function fill(colors){
   for(const {channel,text,picker} of fields)text.value=picker.value=colors[channel];
   update();
  }
  function message(text){status.hidden=!text;status.textContent=text}
  dialog.addEventListener('input',({target})=>{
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
   clearTimeout(timer);dialog.remove();editor=undefined;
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
    const colors=draftColors();
    save.disabled=!colors||channels.every(channel=>colors[channel]===cube.palette[channel]);
   }
  };
  image.src=cubePortraitSource(cube);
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
  shown=on;visit++;
  if(on){paint();return}
  editor?.close();
  viewport?.disconnect();pending.clear();appearances.clear();signature=undefined;
  cancelAnimationFrame(frame);frame=0;
  renderer?.dispose();renderer=undefined;
 },setWallet(next){wallet=next;paint()}};
}
