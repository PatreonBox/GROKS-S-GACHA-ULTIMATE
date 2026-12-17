const labels={online:'Online',dnd:'Do Not Disturb',offline:'Offline'};
export const presenceIcon=id=>/^[0-9a-f-]{36}$/i.test(id||'')?'<gdk-status data-id="'+id+'"></gdk-status>':'';

// Use the notification check-in to update just the avatars in view. One tab
// leaving can't disconnect another one, and closed tabs expire on the server.
export function setupPresence(refresh,leave){
 const tab=crypto.randomUUID(),visible=new Set(),cache=new Map();
 const picker=document.getElementById('presencePicker'),hint=document.getElementById('presenceHint');
 const buttons=picker.querySelectorAll('[data-mode]');
 let active=false,mode=null,timer,busy=false,joined=false;
 function draw(node,value,minutes){
  const elapsed=minutes<60?minutes+'m':minutes<1440?Math.floor(minutes/60)+'h':Math.floor(minutes/1440)+'d';
  const label=minutes?'Last active '+elapsed+' ago':labels[value];
  const caption=node.closest('.ranked-profile-heading')?.querySelector('[data-last-active]');
  if(caption)caption.textContent=label||'';
  if(!value){
   node.removeAttribute('data-status');
   node.removeAttribute('title');
   node.removeAttribute('aria-label');
   node.removeAttribute('role');
   return;
  }
  node.hidden=false;
  node.dataset.status=value;
  node.title=label;
  node.setAttribute('role','img');
  node.setAttribute('aria-label',label);
 }
 function update(){
  if(!active)return;
  for(const b of buttons){
   b.disabled=busy;
   b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  }
  for(const node of document.querySelectorAll('gdk-status[data-self]'))draw(node,mode);
  hint.textContent=busy?'Saving status…':mode==='dnd'?'Friend alerts go straight to your bell.':
   mode==='offline'?'You appear offline, even while playing.':mode?'Your status updates as you play.':'Checking status…';
 }
 function schedule(){
  if(!timer&&active)timer=setTimeout(()=>{timer=null;refresh()},280);
 }
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected){visible.delete(target);continue}
   visible.add(target);
   const data=cache.get(target.dataset.id);
   draw(target,data?.value,data?.minutes);
   if(!data||Date.now()-data.at>15000)schedule();
  }
 });
 customElements.define('gdk-status',class extends HTMLElement{
  connectedCallback(){
   if(this.hasAttribute('data-self'))draw(this,active&&mode);
   else observer.observe(this);
  }
  disconnectedCallback(){visible.delete(this);observer.unobserve(this)}
 });
 for(const avatar of document.querySelectorAll('#openPlayerProfile .player-avatar,#playerProfile .player-profile-heading .player-avatar'))
  avatar.insertAdjacentHTML('beforeend','<gdk-status data-self></gdk-status>');
 function depart(){
  if(joined){joined=false;leave({tab,active:false})}
 }
 function apply(data,watch){
  if(!active||!data)return;
  mode=data.mode;
  const at=Date.now();
  for(const [id,entry] of cache)if(at-entry.at>60000)cache.delete(id);
  for(const id of watch)cache.set(id,{at,value:data.statuses[id]||'offline',minutes:data.away?.[id]});
  for(const node of visible)draw(node,cache.get(node.dataset.id)?.value,cache.get(node.dataset.id)?.minutes);
  update();
 }
 picker.addEventListener('click',async event=>{
  const choice=event.target.closest('[data-mode]')?.dataset.mode;
  if(!active||!choice||busy||choice===mode)return;
  busy=true;update();
  try{await refresh(choice)}finally{
   busy=false;update();
   if(mode!==choice)hint.textContent='Couldn’t save your status. Try again.';
  }
 });
 window.addEventListener('pagehide',depart);
 window.addEventListener('pageshow',schedule);
 window.addEventListener('online',schedule);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)depart()});
 return {
  setActive(value){
   if(active===value)return;
   active=value;picker.hidden=!active;
   if(!active){
    depart();cache.clear();mode=null;clearTimeout(timer);timer=null;
    for(const node of document.querySelectorAll('gdk-status'))draw(node,null);
   }
   update();
  },
  packet(value){
   if(!active)return;
   joined=true;
   const watch=[...new Set(Array.from(visible,node=>node.dataset.id))].slice(0,100);
   return {tab,active:true,watch,...(value?{mode:value}:{})};
  },
  apply,quiet:()=>mode==='dnd'
 };
}
