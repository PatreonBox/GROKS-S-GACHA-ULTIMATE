// Invitations live in the fragment, outside HTTP referrers and request logs.
export async function openChallenge(code,sound){
 const dialog=document.createElement('dialog');
 dialog.className='player-dialog gh-invite';
 dialog.setAttribute('aria-label','Private challenge');
 dialog.style.cssText='box-sizing:border-box;width:min(94vw,410px);height:auto;padding:22px;text-align:center;color:white;background:#132753;border:3px solid #61dcff;border-radius:16px;';
 dialog.innerHTML='<h2>Private challenge</h2><p role="status" style="margin:18px 0">Checking invitation…</p><button class="primary" hidden>Accept</button> <button class="outline">Close</button>';
 const message=dialog.querySelector('p'),accept=dialog.querySelector('.primary');
 dialog.querySelector('.outline').onclick=()=>dialog.close();
 let entering=false;
 dialog.onclose=()=>{
  dialog.remove();
  if(!entering&&location.hash==='#challenge/'+code)history.replaceState(history.state,'','#menu');
 };
 document.body.append(dialog);dialog.showModal();
 async function request(op){
  const res=await fetch('/api/game?view=ghess',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,code}),signal:AbortSignal.timeout(10000)});
  const data=await res.json();
  if(!res.ok)throw Error(res.status===404?'This invite is no longer available. Ask for a fresh link.':data.error||'Could not connect. Try the invitation again.');
  return data;
 }
 const fail=err=>{message.textContent=err.message;accept.disabled=false};
 async function enter(join){
  accept.disabled=true;
  try{
   if(join)await request('join');
   const {boardGame}=await import('./games.js');
   if(!dialog.open)return;
   entering=true;dialog.close();
   const board=boardGame.open({sound,guest:true});
   // Keep a live game reloadable through the original invitation.
   history.replaceState(history.state,'','#challenge/'+code);
   board.addEventListener('close',()=>history.replaceState(history.state,'','#menu'),{once:true});
  }catch(error){fail(error)}
 }
 try{
  const {host,clock,joined}=await request('preview');
  if(!dialog.open)return;
  if(joined)return enter(false);
  const [minutes,seconds]=clock.split('+');
  message.textContent=host+' invited you to play Ghess! Classic chess · '+minutes+' min'+(+seconds?' + '+seconds+' sec per move':'')+'. The clock starts when you accept. This game counts toward your Gelo.';
  const boardStyle=document.createElement('label');
  boardStyle.style.cssText='display:block;margin-bottom:18px';
  boardStyle.innerHTML='<span>Board style </span><select style="color:#fff;background:#19346c;border:2px solid #80caff;border-radius:6px;padding:9px"><option value="gd">GD</option><option value="classic">Classic</option><option value="wood">Wood</option></select>';
  const choice=boardStyle.querySelector('select');
  try{choice.value=localStorage.getItem('gdk-board-theme')||'gd'}catch{}
  accept.before(boardStyle);
  accept.hidden=false;accept.onclick=()=>{
   try{localStorage.setItem('gdk-board-theme',choice.value)}catch{}
   enter(true);
  };
 }catch(error){fail(error)}
}
