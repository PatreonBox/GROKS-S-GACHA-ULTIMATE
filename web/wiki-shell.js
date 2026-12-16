// A single dialog stays in the current tab. Nothing is downloaded until opened.
export function connectWiki({sound,api,route}){
 const button=document.getElementById('kingdomWikiButton');
 const dialog=document.createElement('dialog'),host=document.createElement('div');
 dialog.id='kingdomWiki';dialog.setAttribute('aria-label','GD Kingdom Wiki');
 host.className='wikiFrame';dialog.append(host);document.body.append(dialog);
 const shadow=host.attachShadow({mode:'open'});
 let controller,session,checking=false,clock,rendered=false;
 function cue(name){
  sound.playGameReady(name,{level:name==='uiTap'?.31:.57},()=>name==='gdQuit'||dialog.open);
 }
 function dispose(){
  clearInterval(clock);controller?.abort();session=null;rendered=false;
  shadow.replaceChildren();
 }
 function close(){if(dialog.open){dialog.close();cue('gdQuit')}dispose()}
 function waiting(text,again){
  shadow.replaceChildren();const section=document.createElement('div');
  section.style.cssText='display:grid;gap:18px;justify-items:center;place-content:center;height:100%;text-align:center;color:white;font:700 19px system-ui';
  const p=document.createElement('p');p.textContent=text;section.append(p);
  for(const [title,fn] of [['Try again',again],['Back to game',close]]){
   if(!fn)continue;
   const b=document.createElement('button');b.textContent=title;b.onclick=fn;
   b.style.cssText='color:white;background:#1269d1;font:700 16px system-ui;padding:10px 24px;border:2px solid white;border-radius:8px;cursor:pointer';
   section.append(b);
  }
  shadow.append(section);
 }
 async function check(){
  if(!rendered||checking||!session||!dialog.open||document.hidden)return;
  const key=controller;checking=true;
  try{
   const info=await api({action:'check'},key.signal);
   if(key===controller&&session){
    if(info.owned.join(',')!==session.owned.map(r=>r[0]).join(','))return open('cards');
    host.style.visibility='';
   }
  }catch(err){
   if(!key.signal.aborted&&(session?.owned.length||err.status===401||err.status===403))close();
  }finally{checking=false}
 }
 async function open(topic='home'){
  if(button.hidden)return;
  const first=!dialog.open;
  dispose();host.style.visibility='';controller=new AbortController();
  const {signal}=controller;
  if(first){dialog.showModal();sound.unlock();cue('gdPlay')}
  waiting('Opening the Kingdom Wiki…');
  const request=async body=>{
   try{return await api(body,signal)}catch(err){
    if(!signal.aborted&&err.status===401)close();
    if(!signal.aborted&&err.status===404&&session?.owned.length)queueMicrotask(check);
    throw err;
   }
  };
  try{
   const [mod,state]=await Promise.all([import('./wiki-reader.js'),request({action:'boot'})]);
   if(signal.aborted||!dialog.open)return;
   session=state;
   mod.mountWiki({shadow,session,request,initial:topic==='secret-vault'&&!state.owned.length?'cards':topic,
    go:path=>{if(!signal.aborted){close();route(path)}},close,sound:cue,refresh:path=>{if(!signal.aborted)open(path)},signal});
   rendered=true;
   // Recheck on focus and on inventory changes. Keep private data out of hidden tabs.
   if(state.owned.length)clock=setInterval(check,8000);
  }catch(err){if(!signal.aborted)waiting(err.message,()=>open(topic))}
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('close',()=>{if(!dialog.open)dispose()});
 button.addEventListener('click',()=>open());
 document.addEventListener('gdk-open-wiki',e=>open(typeof e.detail==='string'?e.detail:'home'));
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&session?.owned.length)host.style.visibility='hidden';
  else check();
 });
 window.addEventListener('focus',check);
 window.addEventListener('pagehide',close);
 new MutationObserver(()=>{if(button.hidden&&dialog.open)close()}).observe(button,{attributeFilter:['hidden']});
 return {open,close,check};
}

