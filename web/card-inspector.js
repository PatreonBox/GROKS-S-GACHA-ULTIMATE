import {playableCard} from './card-frame.js';
import {cardBackMark} from './card-print.js';
import {cardRarity} from './card-rarity.js';
import {finishLabels,finishClass} from './card-finishes.js';
import {copyCondition,conditionNames,copyProgress,copyPages,copyLabel,leadCopy,hasCopy,finishOf,editionOf,flexStrength,remainingPercent,printValue,wearAfterBend} from './card-copies.js';
import {mintUnits} from './card-handling.js';
import {statsFor} from './battle-engine.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {levelImageSources,nextLevelImage} from './level-art.js';

const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const points=units=>new Intl.NumberFormat('en-US',{maximumFractionDigits:3}).format(units/1000)+' pts';
const names=['Top left','Top right','Bottom right','Bottom left'];
const xCut=32,yCut=23.3;
const corners=[[0,0],[100,0],[100,100],[0,100]];
const rim=[[[0,yCut],[xCut,0]],[[100-xCut,0],[100,yCut]],[[100,100-yCut],[100-xCut,100]],[[xCut,100],[0,100-yCut]]];
const triangle=[[0,0],[xCut,0],[0,yCut]];
// Retain irregular fibres between the torn edge and fold line.
const torn=[[xCut,0],[0,yCut],[0,19],[4,16.7],[6.7,17.2],[8.2,14.6],[12.4,13.7],[11.8,12.1],[16.2,10.5],[16.6,8.3],[20,7.9],[21.3,5.3],[24.4,5.4],[26.6,2.2],[28,0]];
const fiber=[[28,0],...torn.slice(2,-1).reverse(),[0,19.5],[4.1,17.3],[6.9,17.8],[8.6,15.2],[13,14.1],[12.5,12.5],[16.9,10.9],[17.3,8.8],[20.6,8.4],[21.9,5.9],[25.2,5.9],[27.2,2.6],[29,0]];
const turnPoints=(poly,c)=>poly.map(([x,y])=>[[1,2].includes(c)?100-x:x,c>=2?100-y:y]);
const mask=(poly,reverse=false)=>'polygon('+poly.map(([x,y])=>(reverse?100-x:x)+'% '+y+'%').join(',')+')';

function sheet(card,w,key,cover,bending){
 const row=card.row,finish=finishOf(key),edition=editionOf(key),mark=card.prints?.[key]||{},rarity=cardRarity(row,row[10]);
 const stats=statsFor(row,copyProgress(card,w,key));
 const face=playableCard({...card,finish,edition},cover,{stats,eager:true,classes:'inspected-print'});
 const back='<span class="gd-card-back inspected-back '+finishClass(finish)+'" data-finish="'+finish+'" data-card-rarity="'+rarity.id+'">'+
  cardBackMark({id:card.id,difficulty:row[6]},rarity)+'</span>';
 const segmented=bending||Boolean(mark.condition);
 const layers=(segmented?[-1,0,1,2,3]:[-1]).map(c=>{
  const missing=c>=0&&mark.condition===3&&mark.tearCorner===c;
  const polygon=c<0?corners:turnPoints(missing?torn:triangle,c);
  const right=c===1||c===2,bottom=c>=2;
  const axis=c===0||c===2?'1,-1,0':'1,1,0';
  const origin=(right?100-xCut/2:xCut/2)+'% '+(bottom?100-yCut/2:yCut/2)+'%';
  const masks=segmented?'--cut:'+mask(polygon)+';--reverse:'+mask(polygon,true)+';':'';
  const fibre=missing?'<i class="paper-fibre" style="clip-path:'+mask(turnPoints(fiber,c))+'"></i>':'';
  return '<div class="paper-piece" data-piece="'+c+'" style="'+masks+'--axis:'+axis+';--hinge:'+origin+'">'+
   '<div class="paper-side paper-front">'+face+'</div><div class="paper-side paper-back">'+back+'</div>'+fibre+
   (c<0?'':'<i class="paper-shade"></i>')+'</div>';
 }).join('');
 return '<div class="paper-sheet '+finishClass(finish)+'" data-card-rarity="'+rarity.id+'"><i class="paper-edge v"></i><i class="paper-edge v"></i><i class="paper-edge h"></i><i class="paper-edge h"></i>'+layers+'</div>';
}

export function openCardInspector({record,wallet,cover,command,onDetails,onClose,sound}){
 const dialog=document.createElement('dialog');
 dialog.className='player-dialog card-inspector';
 dialog.setAttribute('aria-label','Inspect owned card');
 dialog.innerHTML='<header class="player-dialog-head"><h2>'+gdText('Card viewer')+'</h2><button type="button" class="iconbtn" data-close aria-label="Close card viewer">'+ico('x')+'</button></header>'+
  '<div class="inspect-layout"><div class="inspect-view"><div class="paper-stage" tabindex="0" aria-label="Rotate card with arrow keys or drag. Zoom with the wheel.">'+
  '<div class="paper-orbit" aria-hidden="true"></div></div><div class="inspect-tools" role="group" aria-label="Viewer controls">'+
  '<button type="button" class="outline" data-flip>'+gdText('Flip')+'</button><button type="button" class="outline" data-zoom="-1" aria-label="Zoom out">−</button>'+
  '<button type="button" class="outline" data-zoom="1" aria-label="Zoom in">+</button><button type="button" class="outline" data-reset>'+gdText('Reset view')+'</button></div></div>'+
  '<section class="inspect-info"><h3 data-name></h3><p class="inspect-facts" data-facts></p><div class="inspect-copy-row" hidden><label>Choose copy <select data-copy></select></label>'+
  '<button type="button" class="outline" data-page="-1" aria-label="Previous copies">‹</button><button type="button" class="outline" data-page="1" aria-label="Next copies">›</button></div>'+
  '<p data-value></p><div class="inspect-actions"><button type="button" class="primary" data-use></button><button type="button" class="outline" data-level>'+gdText('Level details')+'</button>'+
  '<button type="button" class="outline" data-mode aria-pressed="false">'+gdText('Bend')+'</button><button type="button" class="outline" data-sell hidden></button></div>'+
  '<div class="inspect-bending" hidden><label>Corner <select data-corner>'+names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label>'+
  '<label>Direction <select data-direction><option value="1">Toward you</option><option value="-1">Away</option></select></label>'+
  '<label class="inspect-pressure">Pressure <input data-strength type="range" min="10" max="100" step="1" value="45"><output data-force>45%</output></label>'+
  '<button type="button" class="outline" data-flex>'+gdText('Flex corner')+'</button><small data-wear></small></div>'+
  '<p class="inspect-tip" data-tip></p><p class="inspect-status" role="status" aria-live="polite"></p></section></div>';
 document.body.append(dialog);
 const $=sel=>dialog.querySelector(sel),stage=$('.paper-stage'),orbit=$('.paper-orbit'),selector=$('[data-copy]'),bendControls=$('.inspect-bending');
 let card=record,w=wallet(),key=leadCopy(card),page=0,bend=false,consent=false,pending=false,question=null;
 let stiffness=1,yaw=-12,pitch=5,zoom=1,gesture=null,preview=null,settle;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const status=msg=>{$('.inspect-status').textContent=msg;};
 const state=()=>card.prints?.[key]||{};
 function pose(){
  orbit.style.transform='rotateX('+pitch+'deg) rotateY('+yaw+'deg) scale('+zoom+')';
  const mark=state(),folded=new Set();
  for(const piece of orbit.querySelectorAll('[data-piece]')){
   const c=Number(piece.dataset.piece);if(c<0)continue;
   const stored=(mark.corners?.[c]||0)*(mark.condition>=2?76:43);
   const pressure=preview?.corner===c?preview.direction*preview.force*.85/Math.sqrt(stiffness):0;
   const visible=Boolean(stored||pressure||(mark.condition===3&&mark.tearCorner===c));
   piece.hidden=!visible;if(!visible)continue;
   folded.add(c);
   const side=c===0||c===1?-1:1,angle=clamp(stored+pressure,-118,118)*side;
   piece.style.setProperty('--fold',angle+'deg');
   piece.style.setProperty('--crease',Math.min(.78,Math.abs(angle)/116));
   piece.style.setProperty('--light',angle<0?'#160b13':'#ffedbf');
  }
  const middle=orbit.querySelector('[data-piece="-1"]');
  if(middle){
   const points=corners.flatMap((point,c)=>folded.has(c)?rim[c]:[point]);
   middle.style.setProperty('--cut',folded.size?mask(points):'none');
   middle.style.setProperty('--reverse',folded.size?mask(points,true):'none');
  }
 }
 function mountSheet(){
  orbit.innerHTML=sheet(card,w,key,cover,bend);
  for(const img of orbit.querySelectorAll('[data-playable-cover]'))if(img.complete&&img.naturalWidth)img.classList.add('ready');
  pose();
 }
 function choices(){
  const multi=card.copies>1;$('.inspect-copy-row').hidden=!multi;if(!multi)return;
  const pageSize=24,keys=copyPages(card,page,pageSize);
  if(!keys.includes(key))keys.unshift(key);
  selector.replaceChildren(...keys.map(k=>{
   const opt=document.createElement('option');opt.value=k;opt.selected=k===key;
   const level=statsFor(card.row,copyProgress(card,w,k)).level;
   opt.textContent=copyLabel(k)+' · '+finishLabels[finishOf(k)]+' · Lv '+level+' · '+conditionNames[copyCondition(card,k)];
   return opt;
  }));
  for(const b of dialog.querySelectorAll('[data-page]')){
   b.hidden=card.copies<=pageSize;b.disabled=Number(b.dataset.page)<0?page===0:(page+1)*pageSize>=card.copies;
  }
 }
 function draw(){
  stiffness=flexStrength(card,w,key);
  const mark=state(),condition=mark.condition||0,active=key===leadCopy(card),level=statsFor(card.row,copyProgress(card,w,key)).level;
  $('[data-name]').textContent=card.row[1];$('[data-facts]').textContent=finishLabels[finishOf(key)]+' · '+copyLabel(key)+' · Lv '+level+' · '+conditionNames[condition];
  const value=printValue(mintUnits(card,finishOf(key)),condition);
  $('[data-value]').textContent='Trade value '+points(value)+(condition?' ('+remainingPercent[condition]+'% of mint)':'')+' · Sale balance '+points(w.cardSaleUnits||0);
  $('[data-use]').innerHTML=active?ico('check')+' '+gdText('Active copy'):gdText('Use this copy');
  $('[data-use]').disabled=active||pending;$('[data-use]').hidden=card.copies<=1;
  $('[data-mode]').hidden=condition===3;$('[data-mode]').disabled=pending;$('[data-mode]').setAttribute('aria-pressed',String(bend));
  $('[data-mode]').innerHTML=gdText(bend?'Done bending':'Bend');bendControls.hidden=!bend;
  $('[data-sell]').hidden=condition!==3;$('[data-sell]').innerHTML=gdText('Sell')+' · '+points(value);
  $('[data-wear]').textContent='Paper stress '+Math.round((mark.wear||0)/375*100)+'%'+(mark.flexes?' · '+mark.flexes+' hard bends':'');
  $('[data-tip]').textContent=bend?'Drag a corner to flex it. Release gently to let it spring back. Repeated hard bends can leave a crease or rip this copy.':'Drag to turn the card. Scroll or pinch to zoom.';
  stage.setAttribute('aria-label',bend?'Drag a corner to flex it or use the pressure controls.':'Drag or use arrow keys to turn the card. Scroll or pinch to zoom.');
  stage.classList.toggle('bend-mode',bend);choices();mountSheet();
 }
 function confirmAction(title,body,accept){
  return new Promise(resolve=>{
   const q=document.createElement('dialog');question=q;q.className='unsaved-changes paper-confirm';q.setAttribute('aria-label',title);
   q.innerHTML='<h3>'+gdText(title)+'</h3><p></p><div><button type="button" class="outline" data-no>'+gdText('Cancel')+'</button> <button class="primary" type="button" data-yes>'+gdText(accept)+'</button></div>';
   q.querySelector('p').textContent=body;
   document.body.append(q);q.addEventListener('close',()=>{question=null;resolve(q.returnValue==='yes');q.remove();},{once:true});
   q.querySelector('[data-no]').onclick=()=>q.close();q.querySelector('[data-yes]').onclick=()=>q.close('yes');q.showModal();q.querySelector('[data-no]').focus();
  });
 }
 async function save(action,extra={}){
  if(pending)return false;
  pending=true;dialog.setAttribute('aria-busy','true');dialog.querySelector('.inspect-layout').inert=true;
  try{
   const response=await command(action,{id:card.id,copy:key,revision:w.cardsRevision||0,...extra});
   w=response.wallet;card=response.result.card;
   if(!hasCopy(card,key)){key=leadCopy(card);page=0;bend=false;consent=false;preview=null;}
   if(!card.copies){dialog.close();return response;}
   if(copyCondition(card,key)===3)bend=false;
   return response;
  }catch(e){status(e.message||'Could not save this change.');return false;}
  finally{pending=false;dialog.removeAttribute('aria-busy');dialog.querySelector('.inspect-layout').inert=false;if(dialog.open)draw();}
 }
 async function flex(corner,direction,force){
  if(!bend||pending||question)return;
  preview=null;pose();
  if(force<70){status('The paper sprang back.');return;}
  const rip=wearAfterBend(card,w,key,force)>=375;
  if(rip||!consent){
   const accept=await confirmAction(rip?'Rip this copy?':'Bend this copy?',rip?'This bend will tear off the corner. The ripped copy keeps 20% of its mint value.':'This hard bend adds lasting paper stress. Repeating it can permanently crease or tear this copy and lower its value.',rip?'Rip copy':'Bend anyway');
   if(!accept||!dialog.open)return;
   consent=true;
  }
  const before=copyCondition(card,key);
  if(await save('card.bend',{corner,direction,force,acknowledged:true,confirmTear:rip})){
   const after=copyCondition(card,key);
   sound?.play(after===3?'tear':'select');
   status(after===3?'The corner tore off.':after>before?'The paper now holds a permanent crease.':'Hard bend saved on this copy.');
  }
 }
 function pick(k){
  if(pending||question||!hasCopy(card,k))return;
  clearTimeout(settle);key=k;bend=false;consent=false;preview=null;gesture=null;reset();status('');draw();
 }
 function reset(){yaw=-12;pitch=5;zoom=1;pose();}
 function setZoom(z){zoom=clamp(z,.58,1.65);pose();}
 stage.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.0014));},{passive:false});
 const fingers=new Map();
 const distance=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
 stage.onpointerdown=e=>{
  if(e.button!==0||pending||question)return;
  clearTimeout(settle);stage.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(fingers.size===2){preview=null;gesture={kind:'zoom',span:Math.max(1,distance()),zoom};pose();return;}
  if(fingers.size>2)return;
  const box=orbit.getBoundingClientRect(),right=e.clientX>(box.left+box.right)/2,bottom=e.clientY>(box.top+box.bottom)/2;
  const physicalRight=Math.cos(yaw*Math.PI/180)<0?!right:right;
  const corner=bottom?(physicalRight?2:3):(physicalRight?1:0);
  gesture={id:e.pointerId,kind:bend?'bend':'turn',x:e.clientX,y:e.clientY,yaw,pitch,corner,direction:Number($('[data-direction]').value),span:Math.max(45,Math.min(145,box.width*.48)),force:0};
  if(bend)$('[data-corner]').value=String(corner);
  stage.classList.add('handling');
 };
 stage.onpointermove=e=>{
  if(!fingers.has(e.pointerId)||!gesture)return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(gesture.kind==='zoom'){if(fingers.size===2)setZoom(gesture.zoom*distance()/gesture.span);return;}
  if(gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(gesture.kind==='turn'){yaw=gesture.yaw+dx*.75;pitch=clamp(gesture.pitch-dy*.57,-83,83);}
  else{gesture.force=clamp(Math.round(Math.hypot(dx,dy)/gesture.span*100),0,100);preview=gesture;$('[data-force]').value=gesture.force+'%';}
  pose();
 };
 function release(e,cancel){
  const g=gesture;fingers.delete(e.pointerId);gesture=null;preview=null;stage.classList.remove('handling');
  if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
  pose();$('[data-force]').value=$('[data-strength]').value+'%';
  if(!cancel&&g?.id===e.pointerId&&g.kind==='bend')void flex(g.corner,g.direction,g.force);
 }
 stage.onpointerup=e=>release(e,false);stage.onpointercancel=e=>release(e,true);
 stage.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','-'].includes(e.key))return;
  e.preventDefault();if(e.key==='Home'){reset();return;}
  if(e.key==='+'||e.key==='-'){setZoom(zoom+(e.key==='+'?.1:-.1));return;}
  if(bend)return;
  yaw+=(e.key==='ArrowRight'?15:e.key==='ArrowLeft'?-15:0);pitch=clamp(pitch+(e.key==='ArrowUp'?12:e.key==='ArrowDown'?-12:0),-83,83);pose();
 };
 orbit.addEventListener('load',e=>{if(e.target.matches?.('[data-playable-cover]'))e.target.classList.add('ready');},true);
 orbit.addEventListener('error',e=>{const img=e.target;if(img.matches?.('[data-playable-cover]')&&!nextLevelImage(img,levelImageSources(card.id,'high',cover(card.id))))img.hidden=true;},true);
 selector.onchange=()=>pick(selector.value);
 $('[data-strength]').oninput=e=>{$('[data-force]').value=e.target.value+'%';};
 dialog.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||pending||question)return;
  if(b.hasAttribute('data-close')){dialog.close();return;}
  if(b.hasAttribute('data-flip')){yaw+=180;pitch=5;pose();return;}
  if(b.hasAttribute('data-reset')){reset();return;}
  if(b.hasAttribute('data-zoom')){setZoom(zoom+Number(b.dataset.zoom)*.14);return;}
  if(b.hasAttribute('data-page')){page+=Number(b.dataset.page);pick(copyPages(card,page,24)[0]);return;}
  if(b.hasAttribute('data-mode')){bend=!bend;consent=false;preview=null;if(bend){yaw=0;pitch=0;zoom=1;}draw();status('');return;}
  if(b.hasAttribute('data-flex')){
   const force=Number($('[data-strength]').value),corner=Number($('[data-corner]').value),direction=Number($('[data-direction]').value);
   clearTimeout(settle);preview={force,corner,direction};pose();settle=setTimeout(()=>void flex(corner,direction,force),reduce?0:230);return;
  }
  if(b.hasAttribute('data-use')){if(await save('card.selectCopy'))status('This copy is active for training.');return;}
  if(b.hasAttribute('data-level')){
   if(key!==leadCopy(card)&&!await save('card.selectCopy'))return;
   dialog.close();onDetails(card,key);return;
  }
  if(b.hasAttribute('data-sell')&&copyCondition(card,key)===3){
   const price=points(printValue(mintUnits(card,finishOf(key)),3));
   if(!await confirmAction('Sell ripped copy?','Remove '+copyLabel(key)+' from your collection for '+price+'?', 'Sell copy'))return;
   if(await save('card.sellRipped',{confirmed:true}))status('Sold for '+price+'.');
  }
 });
 dialog.addEventListener('cancel',e=>{if(pending)e.preventDefault();});
 dialog.addEventListener('close',()=>{clearTimeout(settle);question?.close();dialog.remove();onClose?.();},{once:true});
 draw();dialog.showModal();stage.focus({preventScroll:true});return dialog;
}
