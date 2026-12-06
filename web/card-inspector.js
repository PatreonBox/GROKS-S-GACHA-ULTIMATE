import {finishLabels} from './card-finishes.js';
import {copyCondition,conditionNames,copyProgress,copyPages,copyLabel,leadCopy,hasCopy,finishOf,flexStrength,tearThreshold,remainingPercent,printValue} from './card-copies.js';
import {mintUnits} from './card-handling.js';
import {statsFor} from './battle-engine.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {levelImageSources,nextLevelImage} from './level-art.js';
import {paperModel} from './paper-model.js';

const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const angleOf=(dx,dy)=>Math.round(Math.atan2(dy,dx)*180/Math.PI);
const points=units=>new Intl.NumberFormat('en-US',{maximumFractionDigits:3}).format(units/1000)+' pts';
export function openCardInspector({record,wallet,cover,command,onDetails,onClose,sound}){
 const dialog=document.createElement('dialog');
 dialog.className='player-dialog card-inspector';
 dialog.setAttribute('aria-label','Inspect owned card');
 dialog.innerHTML='<header class="player-dialog-head"><h2>'+gdText('Card viewer')+'</h2><button type="button" class="iconbtn" data-close aria-label="Close card viewer">'+ico('x')+'</button></header>'+
  '<div class="inspect-layout"><div class="inspect-view"><div class="paper-stage" tabindex="0" aria-label="Rotate card with arrow keys or drag. Zoom with the wheel.">'+
  '<div class="paper-orbit" aria-hidden="true"></div><svg class="paper-pull" aria-hidden="true"><path/></svg></div><div class="inspect-tools" role="group" aria-label="Viewer controls">'+
  '<button type="button" class="outline" data-flip>'+gdText('Flip')+'</button><button type="button" class="outline" data-zoom="-1" aria-label="Zoom out">−</button>'+
  '<button type="button" class="outline" data-zoom="1" aria-label="Zoom in">+</button><button type="button" class="outline" data-reset>'+gdText('Reset view')+'</button></div></div>'+
  '<section class="inspect-info"><h3 data-name></h3><p class="inspect-facts" data-facts></p><div class="inspect-copy-row" hidden><label>Choose copy <select data-copy></select></label>'+
  '<button type="button" class="outline" data-page="-1" aria-label="Previous copies">‹</button><button type="button" class="outline" data-page="1" aria-label="Next copies">›</button></div>'+
  '<p data-value></p><div class="inspect-actions"><button type="button" class="primary" data-use></button><button type="button" class="outline" data-level>'+gdText('Level details')+'</button>'+
  '<button type="button" class="outline" data-mode aria-pressed="false">'+gdText('Touch')+'</button>'+
  '<button type="button" class="outline" data-break aria-pressed="false">'+gdText('Break card')+'</button><button type="button" class="outline" data-sell hidden></button></div>'+
  '<p class="inspect-wear" data-wear></p>'+
  '<p class="inspect-tip" data-tip></p><p class="inspect-status" role="status" aria-live="polite"></p></section></div>';
 document.body.append(dialog);
 const $=sel=>dialog.querySelector(sel),stage=$('.paper-stage'),orbit=$('.paper-orbit'),selector=$('[data-copy]'),model=paperModel(orbit);
 let card=record,w=wallet(),key=leadCopy(card),page=0,mode='turn',pending=false,question=null;
 let stiffness=1,yaw=-12,pitch=5,zoom=1,gesture=null,preview=null,frame=0,keyStart=null;
 const status=msg=>{$('.inspect-status').textContent=msg;};
 const state=()=>card.prints?.[key]||{};
 function pose(){orbit.style.transform='rotateX('+pitch+'deg) rotateY('+yaw+'deg) scale('+zoom+')';}
 function drawPaper(){cancelAnimationFrame(frame);frame=0;model.render(preview);pose();}
 function requestDraw(){if(!frame)frame=requestAnimationFrame(drawPaper);}
 const resize=new ResizeObserver(requestDraw);resize.observe(orbit);
 const trace=$('.paper-pull path');
 function pullTrace(g,px,py){
  const box=stage.getBoundingClientRect(),x=g.sx-box.left,y=g.sy-box.top,dx=px-g.sx,dy=py-g.sy;
  const length=Math.hypot(dx,dy);
  const steps=Math.min(22,Math.ceil(length/6)),points=['M'+x+' '+y];
  for(let i=1;i<=steps;i++){
   const t=i/steps,kink=Math.sin(i*5.2)*Math.sin(Math.PI*t)*1.6;
   points.push('L'+(x+dx*t-dy/length*kink)+' '+(y+dy*t+dx/length*kink));
  }
  trace.setAttribute('d',points.join(' '));
 }
 function releaseFibres(g){
  if(!Number.isFinite(g.sx)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const box=stage.getBoundingClientRect(),angle=g.angle*Math.PI/180;
  for(let i=0;i<7;i++){
   const flake=document.createElement('i'),side=i%2?1:-1,dist=(6+i*2.5)*side,along=(i-3)*3;
   flake.className='loose-paper-fibre';flake.setAttribute('aria-hidden','true');
   flake.style.left=g.sx-box.left+along*Math.cos(angle)+'px';flake.style.top=g.sy-box.top+along*Math.sin(angle)+'px';
   flake.style.setProperty('--fly-x',(-dist*Math.sin(angle))+'px');flake.style.setProperty('--fly-y',(dist*Math.cos(angle)+7)+'px');
   flake.style.setProperty('--spin',(32+i*16)*side+'deg');stage.append(flake);
   flake.addEventListener('animationend',()=>flake.remove(),{once:true});setTimeout(()=>flake.remove(),800);
  }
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
  $('[data-value]').textContent=(condition===3?'Sale value ':'Trade value ')+points(value)+(condition?' ('+remainingPercent[condition]+'% of mint)':'')+' · Sale balance '+points(w.cardSaleUnits||0);
  $('[data-use]').innerHTML=active?ico('check')+' '+gdText('Active copy'):gdText('Use this copy');
  $('[data-use]').disabled=active||pending;$('[data-use]').hidden=card.copies<=1;
  $('[data-mode]').setAttribute('aria-pressed',String(mode==='touch'));$('[data-break]').setAttribute('aria-pressed',String(mode==='break'));
  $('[data-sell]').hidden=condition!==3;$('[data-sell]').innerHTML=gdText('Sell')+' · '+points(value);
  $('[data-wear]').textContent=condition===3?(mark.pieces?.length||2)+' pieces':mark.wear?'Paper stress '+Math.round(mark.wear/375*100)+'%':'';
  const hint=mode==='touch'?'Press anywhere and drag to flex the paper. Repeated hard pulls can leave a permanent crease.':
   mode==='break'?'Grip a piece and pull firmly to tear along your stroke. Ease back to let go. On a keyboard, hold Space and release.':'Drag to turn the card. Scroll or pinch to zoom.';
  $('[data-tip]').textContent=hint;stage.setAttribute('aria-label',hint+(mode==='touch'?' Press Space to flex the center.':''));
  stage.dataset.handlingMode=mode;choices();model.setPrint(card,w,key,cover);drawPaper();
 }
 function confirmAction(title,body,accept='Yes',decline='No'){
  return new Promise(resolve=>{
   const q=document.createElement('dialog');question=q;q.className='unsaved-changes paper-confirm';q.setAttribute('aria-label',title);
   q.innerHTML='<h3>'+gdText(title)+'</h3><p></p><div><button type="button" class="outline" data-no>'+gdText(decline)+'</button> <button class="primary" type="button" data-yes>'+gdText(accept)+'</button></div>';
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
   if(!hasCopy(card,key)){key=leadCopy(card);page=0;mode='turn';preview=null;}
   if(!card.copies){dialog.close();return response;}
   return response;
  }catch(e){status(e.message||'Could not save this change.');return false;}
  finally{pending=false;dialog.removeAttribute('aria-busy');dialog.querySelector('.inspect-layout').inert=false;if(dialog.open)draw();}
 }
 async function handleDrag(g){
  if(pending||question||mode==='turn')return;
  const breaking=mode==='break';
  if(g.force<(breaking?tearThreshold(stiffness):65)){
   status(breaking?'The paper held. Pull farther in one stroke.':'The paper sprang back.');return;
  }
  const angle=breaking?g.angle:((g.angle+270)%360)-180,oldBreaks=state().breaks||0;
  const response=await save(breaking?'card.break':'card.touch',{x:g.x,y:g.y,angle,force:g.force,depth:g.depth,
   ...(breaking?{confirmed:copyCondition(card,key)!==3,curve:g.curve||0}:{})});
  if(!response)return;
  const mark=state();
  if(breaking){
   if((mark.breaks||0)===oldBreaks){status('Grip farther inside this piece.');return;}
   releaseFibres(g);sound?.play('tear');status('The paper tore along your stroke.');
  }else status(mark.condition?'The crease stayed in this copy.':'The paper is starting to soften.');
 }
 function pick(k){
  if(pending||question||!hasCopy(card,k))return;
  key=k;mode='turn';preview=null;gesture=null;keyStart=null;reset();status('');draw();
 }
 function reset(){yaw=-12;pitch=5;zoom=1;pose();}
 function setZoom(z){zoom=clamp(z,.58,1.65);pose();}
 stage.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.0014));},{passive:false});
 const fingers=new Map();
 const distance=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
 stage.ondragstart=e=>e.preventDefault();
 stage.onpointerdown=e=>{
  if(e.button!==0||pending||question)return;
  e.preventDefault();stage.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(fingers.size===2){trace.removeAttribute('d');preview=null;gesture={kind:'zoom',span:Math.max(1,distance()),zoom};drawPaper();return;}
  if(fingers.size>2)return;
  const p=mode==='turn'?null:model.hit(e.clientX,e.clientY);
  if(mode!=='turn'&&!p)return;
  const span=Math.max(40,orbit.offsetWidth*zoom);
  gesture={id:e.pointerId,kind:mode,sx:e.clientX,sy:e.clientY,yaw,pitch,span,start:e.timeStamp,samples:[],force:0,angle:-48,depth:1,...p};
  stage.classList.add('handling');
  if(mode!=='turn'){
   preview={...p,angle:42,side:1,inset:6,depth:5};requestDraw();
  }
 };
 stage.onpointermove=e=>{
  if(!fingers.has(e.pointerId)||!gesture)return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(gesture.kind==='zoom'){if(fingers.size===2)setZoom(gesture.zoom*distance()/gesture.span);return;}
  if(gesture.id!==e.pointerId)return;
  if(gesture.kind==='turn'){
   yaw=gesture.yaw+(e.clientX-gesture.sx)*.75;pitch=clamp(gesture.pitch-(e.clientY-gesture.sy)*.57,-83,83);pose();return;
  }
  measurePull(gesture,e,true);requestDraw();
 };
 function measurePull(g,e,show){
  const dx=e.clientX-g.sx,dy=e.clientY-g.sy,reach=Math.hypot(dx,dy)/g.span,reverse=Math.cos(yaw*Math.PI/180)<0?-1:1;
  const speed=reach/Math.max(.08,(e.timeStamp-g.start)/1000);
  // A fast tug helps only after the paper is taut. Returning to the grip releases the tension.
  const pull=reach+clamp(reach-.24,0,.1)*Math.min(1,speed/2);
  g.force=clamp(Math.round(g.kind==='break'?pull*137:reach/.41*100),0,100);
  const local=g.project(e.clientX,e.clientY);
  if(g.force>3)g.angle=local?angleOf(local.x-g.x,local.y-g.y):angleOf(dx*reverse,dy);
  g.depth=(dy<0||Math.abs(dx)>Math.abs(dy)&&dx<0?-1:1)*reverse;
  if(g.kind==='break'&&local){
   if(show){
    const last=g.samples.at(-1);
    if(!last||Math.hypot(local.x-last.x,local.y-last.y)>4){
     if(g.samples.length===40)g.samples=g.samples.filter((_,i)=>i%2===0);
     g.samples.push(local);
    }
    if(g.force>26)pullTrace(g,e.clientX,e.clientY);else trace.removeAttribute('d');
    trace.style.opacity=clamp((g.force-26)/63,0,.83);
   }else{
    const vx=local.x-g.x,vy=local.y-g.y,length=Math.hypot(vx,vy);
    let curve=0;
    if(length>1)for(const pt of g.samples){
     const along=((pt.x-g.x)*vx+(pt.y-g.y)*vy)/(length*length);
     const offset=((pt.y-g.y)*vx-(pt.x-g.x)*vy)/length;
     if(along>.12&&along<.9&&Math.abs(offset)>Math.abs(curve))curve=offset;
    }
    g.curve=Math.round(clamp(curve,-18,18));
   }
  }
  if(show)preview={x:g.x,y:g.y,region:g.region,angle:((g.angle+270)%360)-180,side:1,inset:6+g.force*.17,
   depth:g.depth*(5+g.force*(g.kind==='break'?.38:.82))/Math.sqrt(stiffness)};
 }
 function release(e,cancel){
  const g=gesture;
  if(!cancel&&g?.id===e.pointerId&&g.project)measurePull(g,e,false);
  trace.removeAttribute('d');fingers.delete(e.pointerId);gesture=null;preview=null;stage.classList.remove('handling');
  if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
  drawPaper();
  if(!cancel&&g?.id===e.pointerId&&g.kind!=='turn')void handleDrag(g);
 }
 stage.onpointerup=e=>release(e,false);stage.onpointercancel=e=>release(e,true);
 stage.onkeydown=e=>{
  if(e.key===' '&&mode!=='turn'){
   e.preventDefault();
   if(!e.repeat&&!pending&&!question){
    if(mode==='touch')void handleDrag({...model.midpoint(),force:100,angle:-48,depth:1});
    else{keyStart=e.timeStamp;status('Hold to build tension, then release.');}
   }
   return;
  }
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','-'].includes(e.key))return;
  e.preventDefault();if(e.key==='Home'){reset();return;}
  if(e.key==='+'||e.key==='-'){setZoom(zoom+(e.key==='+'?.1:-.1));return;}
  yaw+=(e.key==='ArrowRight'?15:e.key==='ArrowLeft'?-15:0);pitch=clamp(pitch+(e.key==='ArrowUp'?12:e.key==='ArrowDown'?-12:0),-83,83);pose();
 };
 stage.onkeyup=e=>{
  if(e.key!==' '||keyStart===null)return;
  e.preventDefault();const force=clamp(Math.round((e.timeStamp-keyStart)/8),0,100);keyStart=null;
  if(mode==='break')void handleDrag({...model.midpoint(),force,angle:-48,depth:1});
 };
 stage.onblur=()=>{keyStart=null;};
 orbit.addEventListener('load',e=>{if(e.target.matches?.('[data-playable-cover]'))e.target.classList.add('ready');},true);
 orbit.addEventListener('error',e=>{const img=e.target;if(img.matches?.('[data-playable-cover]')&&!nextLevelImage(img,levelImageSources(card.id,'high',cover(card.id))))img.hidden=true;},true);
 selector.onchange=()=>pick(selector.value);
 dialog.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||pending||question)return;
  if(b.hasAttribute('data-close')){dialog.close();return;}
  if(b.hasAttribute('data-flip')){yaw+=180;pitch=5;pose();return;}
  if(b.hasAttribute('data-reset')){reset();return;}
  if(b.hasAttribute('data-zoom')){setZoom(zoom+Number(b.dataset.zoom)*.14);return;}
  if(b.hasAttribute('data-page')){page+=Number(b.dataset.page);pick(copyPages(card,page,24)[0]);return;}
  if(b.hasAttribute('data-mode')||b.hasAttribute('data-break')){
   const next=b.hasAttribute('data-mode')?'touch':'break';
   if(mode===next)mode='turn';
   else{
    if(next==='break'&&copyCondition(card,key)!==3){
     if(!await confirmAction('Break this card?','Are you sure you want to break this copy of '+card.row[1]+'?'))return;
     if(!await confirmAction('ARE YOU SURE?','What did this '+card.row[1]+' do to you?.. anyway u sure?'))return;
    }
    mode=next;yaw=Math.cos(yaw*Math.PI/180)<0?180:0;pitch=0;
   }
   preview=null;gesture=null;draw();status('');stage.focus({preventScroll:true});return;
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
 dialog.addEventListener('close',()=>{resize.disconnect();cancelAnimationFrame(frame);question?.close();dialog.remove();onClose?.();},{once:true});
 draw();dialog.showModal();stage.focus({preventScroll:true});return dialog;
}
