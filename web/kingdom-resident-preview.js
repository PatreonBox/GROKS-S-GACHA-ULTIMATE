import {applyCubeFace} from './cube-appearance.js';
import {cubeAppearanceKey,cubeRarities,cubeSilhouetteUrl,cubeWithColors,starterCube} from './cube-catalog.js';
import {gdText,setGdText} from './gd-text.js';
import {ico} from './icons.js';

const mysteryCube=cubeWithColors(starterCube,{primary:'#506283',secondary:'#33435f'});
export const residentSilhouette=cubeSilhouetteUrl(mysteryCube);
export const residentRequirement=slot=>slot.stars+' rating'+(slot.earnedStars?' + '+slot.earnedStars+' lifetime Stars':'');
export const residentStatus=(slot,guest)=>guest?.visiting?'Staying':guest?.eligible?'Waiting for housing':residentRequirement(slot);

export const residentPreviewMarkup='<dialog class="kingdom-resident-preview" aria-labelledby="residentPreviewTitle">'+
 '<header class="guest-index-heading"><h2 id="residentPreviewTitle"></h2>'+
 '<button type="button" class="iconbtn" data-close-resident aria-label="Close resident preview" autofocus>'+ico('x')+'</button></header>'+
 '<figure class="resident-viewport"><img alt=""><canvas hidden tabindex="0" aria-describedby="residentPreviewControls"></canvas>'+
 '<span class="resident-preview-lock" aria-hidden="true">'+ico('lock')+'</span>'+
 '<figcaption id="residentPreviewControls" hidden>Drag or use arrow keys to rotate</figcaption></figure>'+
 '<div class="resident-preview-info"><b data-resident-rarity></b><p data-resident-status></p><p data-resident-skin hidden></p>'+
 '<a data-resident-channel target="_blank" rel="noopener" hidden>Creator channel '+ico('external')+'</a><p data-resident-feat hidden></p></div>'+
 '<button class="outline resident-locate" type="button" data-find-resident hidden>'+gdText('Find in Kingdom')+'</button></dialog>';

export function createResidentPreview(dialog){
 const get=selector=>dialog.querySelector(selector);
 const title=get('h2'),viewport=get('figure'),canvas=get('canvas'),image=get('figure img'),controls=get('figcaption');
 const rarity=get('[data-resident-rarity]'),status=get('[data-resident-status]'),skin=get('[data-resident-skin]');
 const channel=get('[data-resident-channel]'),feat=get('[data-resident-feat]'),locate=get('[data-find-resident]');
 let slot,model,loading,frame,drag,yaw,pitch;

 function renderSoon(){
  if(frame)return;
  frame=requestAnimationFrame(async()=>{
   const view=[model,yaw,pitch];
   try{
    if(!dialog.open||!dialog.isConnected)return;
    loading??=import('/cube-preview.js').then(({createCubePortraitRenderer})=>createCubePortraitRenderer());
    const renderer=await loading;
    if(!dialog.open||!dialog.isConnected)return;
    await renderer.view(canvas,...view);
    if(dialog.open&&dialog.isConnected&&view[0]===model){
     canvas.hidden=controls.hidden=false;
     image.hidden=true;
    }
   }catch{
    // Keep the resident portrait visible if the 3D renderer cannot start.
   }finally{
    frame=0;
    if(dialog.open&&dialog.isConnected&&(view[0]!==model||view[1]!==yaw||view[2]!==pitch))renderSoon();
   }
  });
 }

 function paint(guest,reset=false){
  const next=guest?.skin||mysteryCube;
  setGdText(title,guest?.name||'???');
  dialog.toggleAttribute('data-mystery',!guest);
  dialog.style.setProperty('--rarity',cubeRarities[slot.rarity]);
  rarity.textContent=slot.rarity+' · '+(guest?'Discovered':'Undiscovered');
  status.textContent=residentStatus(slot,guest);
  skin.hidden=!guest;
  skin.textContent=guest?guest.skin.name+' · +'+guest.skillBonus+'% Stars':'';
  channel.hidden=!guest?.channel;
  if(guest?.channel)channel.href='https://www.youtube.com/@'+encodeURIComponent(guest.channel);
  else channel.removeAttribute('href');
  const highlight=guest?.feat||(guest?.audience?guest.audience+' subscribers':'');
  feat.hidden=!highlight;
  feat.textContent=highlight||'';
  if(guest?.feat&&guest.video){
   const link=document.createElement('a');
   link.href=guest.video;link.target='_blank';link.rel='noopener';link.textContent=highlight;
   feat.replaceChildren(link);
  }
  locate.hidden=!guest?.visiting;
  locate.dataset.findResident=guest?.visiting?guest.id:'';
  canvas.setAttribute('aria-label',guest?guest.name+' 3D cube preview':'Undiscovered resident 3D silhouette');
  if(reset||cubeAppearanceKey(next)!==cubeAppearanceKey(model)){
   model=next;
   yaw=next.kit==='133'?0:.45;
   pitch=next.kit==='133'?0:.29;
   image.hidden=false;
   canvas.hidden=controls.hidden=true;
   if(guest)applyCubeFace(image,next);
   else{delete image.dataset.appearance;image.src=residentSilhouette;}
   renderSoon();
  }
 }

 function turn(dx,dy){
  yaw-=dx;
  pitch=Math.max(-1.08,Math.min(1.08,pitch+dy));
  renderSoon();
 }
 canvas.addEventListener('pointerdown',event=>{
  if(event.button!==0||drag)return;
  drag={x:event.clientX,y:event.clientY,id:event.pointerId};
  canvas.setPointerCapture(event.pointerId);
  viewport.classList.add('is-dragging');
 });
 canvas.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId)return;
  turn((event.clientX-drag.x)*.013,(event.clientY-drag.y)*.010);
  drag.x=event.clientX;drag.y=event.clientY;
 });
 canvas.addEventListener('lostpointercapture',()=>{drag=null;viewport.classList.remove('is-dragging');});
 canvas.addEventListener('keydown',event=>{
  const direction={ArrowLeft:[.22,0],ArrowRight:[-.22,0],ArrowUp:[0,.17],ArrowDown:[0,-.17]}[event.key];
  if(direction){event.preventDefault();turn(...direction);}
 });

 return {
  get dialog(){return dialog;},
  get slot(){return slot?.slot;},
  open(nextSlot,guest){slot=nextSlot;dialog.showModal();paint(guest,true);},
  refresh(guest){if(dialog.open)paint(guest);}
 };
}
