// The trigger owns focus. Opening, choosing and dismissing the list all update the same expanded state.
export function createBoardFilter(trigger){
 const list=document.getElementById(trigger.getAttribute('aria-controls'));
 const current=trigger.querySelector('[data-filter-value]');
 let selected,active,query='',lastTyped=0;
 const enabled=()=>Array.from(list.children).filter(option=>option.getAttribute('aria-disabled')!=='true');
 function highlight(option){
  if(!option)return;
  active?.removeAttribute('data-active');
  active=option;active.setAttribute('data-active','');
  trigger.setAttribute('aria-activedescendant',active.id);
  if(active.offsetTop<list.scrollTop)list.scrollTop=active.offsetTop;
  else if(active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=active.offsetTop+active.offsetHeight-list.clientHeight;
 }
 function close(){
  list.hidden=true;trigger.setAttribute('aria-expanded','false');
  trigger.removeAttribute('aria-activedescendant');active?.removeAttribute('data-active');active=null;
  query='';lastTyped=0;
 }
 function position(){
  const box=trigger.getBoundingClientRect(),above=box.top-8,below=innerHeight-box.bottom-8;
  const up=below<Math.min(list.scrollHeight,240)&&above>below;
  list.toggleAttribute('data-above',up);
  list.style.maxHeight=Math.min(352,Math.max(44,up?above:below))+'px';
 }
 function open(){
  if(!list.hidden||trigger.disabled)return;
  list.hidden=false;trigger.setAttribute('aria-expanded','true');
  position();highlight(selected||enabled()[0]);
 }
 function select(option){
  if(!option)return;
  selected?.setAttribute('aria-selected','false');
  selected=option;selected.setAttribute('aria-selected','true');
  trigger.value=option.dataset.value;current.textContent=option.textContent;
 }
 function choose(option){
  const changed=selected!==option;
  select(option);close();
  if(changed)trigger.dispatchEvent(new Event('change',{bubbles:true}));
 }
 function setOptions(choices,label){
  close();selected=null;
  trigger.setAttribute('aria-label',label);list.setAttribute('aria-label',label);
  list.replaceChildren(...choices.map(([value,text],index)=>{
   const option=document.createElement('div');
   option.setAttribute('role','option');option.setAttribute('aria-selected','false');option.dataset.value=value;
   option.id=list.id+'-'+index;option.textContent=text;return option;
  }));
  trigger.disabled=!choices.length;select(list.firstElementChild);
 }
 function setDisabled(predicate,fallback){
  close();
  for(const option of list.children)option.setAttribute('aria-disabled',String(predicate(option.dataset.value)));
  const choices=enabled();
  trigger.disabled=!choices.length;
  if(selected?.getAttribute('aria-disabled')==='true')select(choices.find(option=>option.dataset.value===fallback)||choices[0]);
 }
 trigger.addEventListener('click',()=>{
  trigger.focus({preventScroll:true});
  if(list.hidden)open();else close();
 });
 list.addEventListener('mousedown',event=>event.preventDefault());
 list.addEventListener('click',event=>{
  const option=event.target.closest('[role="option"]');
  if(option&&option.getAttribute('aria-disabled')!=='true')choose(option);
 });
 trigger.addEventListener('keydown',event=>{
  const key=event.key;
  if(key==='Tab'){if(!list.hidden&&active)choose(active);return}
  if(key==='Escape'){
   if(!list.hidden){event.preventDefault();event.stopPropagation();close();}
   return;
  }
  if(key==='Enter'||key===' '){
   event.preventDefault();
   if(!event.repeat){if(list.hidden)open();else choose(active)}
   return;
  }
  if(['ArrowDown','ArrowUp','Home','End'].includes(key)){
   event.preventDefault();
   if(event.altKey&&key==='ArrowUp'){close();return}
   const wasClosed=list.hidden;open();
   const options=enabled(),index=options.indexOf(active);
   if(key==='Home')highlight(options[0]);
   else if(key==='End')highlight(options.at(-1));
   else if(!wasClosed&&!event.altKey)highlight(options[Math.max(0,Math.min(options.length-1,index+(key==='ArrowDown'?1:-1)))]);
   return;
  }
  if(key.length!==1||event.ctrlKey||event.altKey||event.metaKey)return;
  event.preventDefault();event.stopPropagation();open();
  const now=performance.now(),letter=key.toLocaleLowerCase();
  query=now-lastTyped>650||query===letter?letter:query+letter;lastTyped=now;
  const items=enabled(),start=query.length===1?items.indexOf(active)+1:0;
  const match=items.slice(start).concat(items.slice(0,start)).find(option=>option.textContent.toLocaleLowerCase().startsWith(query));
  if(match)highlight(match);
 });
 trigger.addEventListener('blur',close);
 document.addEventListener('pointerdown',event=>{if(!list.hidden&&!trigger.parentElement.contains(event.target))close()},true);
 window.addEventListener('blur',close);
 window.addEventListener('resize',()=>{if(!list.hidden)position()});
 window.addEventListener('hashchange',close);
 return {setOptions,setDisabled};
}
