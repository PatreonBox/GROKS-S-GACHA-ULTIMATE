// Keep the DOM, focus order and visual order together. Reordering must not trigger navigation.
export function movableTabs(nav,read,write,announce){
 const key='gdlb.main-tab-order',tabs=()=>Array.from(nav.querySelectorAll('button.tab'));
 const original=tabs(),saved=read(key,[]);
 // Reset the old phone layout once. Leave deliberate reorders intact.
 const legacy='leaderboard,economy,battle,arcade,kingdom,gacha,trading,progression';
 if(Array.isArray(saved)&&saved.join(',')===legacy&&!read(key+'.phone-v2',false)){
  write(key,original.map(item=>item.dataset.tab));
  write(key+'.phone-v2',true);
 }else if(Array.isArray(saved)){
  const byId=new Map(original.map(el=>[el.dataset.tab,el]));
  const order=[...new Set(saved)].filter(id=>byId.has(id));
  // New tabs keep their natural slots even when an older order was saved.
  let slot=0;
  for(const item of original)nav.append(order.includes(item.dataset.tab)?byId.get(order[slot++]):item);
 }
 const hint='Hold and drag to reorder, or press Alt + an arrow key.';
 for(const item of original)item.setAttribute('aria-description',hint);
 nav.title=hint;
 function move(item,target){
  if(!target||target===item)return;
  const list=tabs();
  if(list.indexOf(item)<list.indexOf(target))target.after(item);else target.before(item);
  write(key,tabs().map(b=>b.dataset.tab));
  item.focus({preventScroll:true});
  announce((item.getAttribute('aria-label')||item.dataset.tab)+' moved to position '+(tabs().indexOf(item)+1));
 }
 let drag,timeout,suppress=false;
 function finish(e){
  if(!drag||e?.pointerId!==undefined&&e.pointerId!==drag.id)return;
  clearTimeout(timeout);
  const {item,target,active}=drag;
  drag=null;
  nav.classList.remove('sorting-tabs');
  item.classList.remove('moving-tab');
  target?.classList.remove('target-tab');
  if(active&&e?.type==='pointerup'){
   suppress=true;setTimeout(()=>{suppress=false},400);
   move(item,target);
  }
 }
 nav.addEventListener('pointerdown',e=>{
  const item=e.target.closest('.tab');
  if(!item||!e.isPrimary||e.button!==0)return;
  finish();suppress=false;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,item};
  timeout=setTimeout(()=>{
   drag.active=true;
   nav.classList.add('sorting-tabs');item.classList.add('moving-tab');
   if(nav.isConnected&&e.pointerId>=0)try{nav.setPointerCapture(e.pointerId)}catch{}
  },e.pointerType==='touch'?550:340);
 });
 window.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.active){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10)finish();
   return;
  }
  const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tab');
  const target=hit&&hit!==drag.item&&nav.contains(hit)?hit:null;
  if(target===drag.target)return;
  drag.target?.classList.remove('target-tab');
  drag.target=target;target?.classList.add('target-tab');
 });
 for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,finish);
 nav.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true);
 nav.addEventListener('contextmenu',e=>{if(drag?.active)e.preventDefault()});
 nav.addEventListener('keydown',e=>{
  if(e.key==='Escape'){finish();return}
  if(!e.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  const item=e.target.closest('.tab');
  if(!item)return;
  e.preventDefault();
  const list=tabs(),i=list.indexOf(item);
  move(item,list[i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)]);
 });
}
