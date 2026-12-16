import {cubeCatalog,cubeWithColors,cubeRarities,starterCube} from './cube-catalog.js';
import {applyCubeFace} from './cube-appearance.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';

// One on-demand render per frame. There is no idle loop or WebGL context per profile.
export function showProfileCube(slot,saved){
 const stock=cubeCatalog.find(c=>c.id===saved?.id)||starterCube;
 const cube=cubeWithColors(stock,saved?.palette);
 slot.style.setProperty('--tier-color',cubeRarities[cube.rarity]);
 slot.innerHTML=`<div class="cube-turntable"><img alt=""><canvas tabindex="0" width="280" height="280"
  aria-label="${cube.name}. Drag or use arrow keys to turn. Home resets the angle."></canvas></div>
  <div class="cube-caption"><b>${gdText(cube.name)}</b><span>${cube.rarity}</span>
  <small>Drag to turn</small></div>
  <button type="button" class="iconbtn" aria-label="Reset cube angle" title="Reset view">${ico('retry')}</button>`;
 const canvas=slot.querySelector('canvas'),image=slot.querySelector('img');
 applyCubeFace(image,cube);
 let yaw=.45,pitch=.26,drag,renderer,frame=0,drawing=false,dirty=false;
 function request(){
  dirty=true;
  if(!renderer||drawing||frame||!canvas.isConnected)return;
  frame=requestAnimationFrame(async()=>{
   frame=0;
   if(!canvas.isConnected)return;
   dirty=false;drawing=true;
   try{
    await renderer.view(canvas,cube,yaw,pitch);
    image.hidden=true;
   }catch{fallback();}
   finally{drawing=false;if(dirty)request();}
  });
 }
 function fallback(){
  renderer=null;image.hidden=false;canvas.hidden=true;slot.querySelector('button').hidden=true;
  slot.querySelector('small').textContent='Equipped';
 }
 function turn(dx,dy){
  yaw+=dx;pitch=Math.max(-1.33,Math.min(1.33,pitch+dy));request();
 }
 function reset(){yaw=.45;pitch=.26;request();}
 slot.querySelector('button').onclick=reset;
 canvas.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 };
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const scale=4/Math.max(90,canvas.clientWidth);
  turn((drag.x-e.clientX)*scale,(e.clientY-drag.y)*scale);
  drag.x=e.clientX;drag.y=e.clientY;
 };
 canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{
  if(e.pointerId===drag?.id)drag=null;
 };
 canvas.ondblclick=reset;
 canvas.onkeydown=e=>{
  const delta={ArrowLeft:[.23,0],ArrowRight:[-.23,0],ArrowUp:[0,-.18],ArrowDown:[0,.18]}[e.key];
  if(delta)turn(...delta);else if(e.key==='Home')reset();else return;
  e.preventDefault();
 };
 import('/cube-preview.js').then(({createCubePortraitRenderer})=>{
  if(canvas.isConnected){renderer=createCubePortraitRenderer();request();}
 }).catch(fallback);
}
