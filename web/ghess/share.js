// Per-side mean of an exponential score based on the loss in expected
// outcome against the best line. A 10 point loss scores roughly 67%.
export function accuracy(grades,parity){
 let sum=0,n=0;
 for(let i=parity;i<grades.length;i+=2){
  const g=grades[i];
  if(!g)return null;
  const loss=g.label==='Checkmate'||g.label==='Forced'?0:g.loss??0;
  sum+=Math.exp(-4*Math.max(0,loss));
  n++;
 }
 return n?Math.round(1000*sum/n)/10:null;
}
export function evidence(record){
 return Array.from({length:record.moves.length+1},(_,i)=>{
  const lines=record.lines.get(i);
  return lines?.length?lines.slice(0,2).map(row=>[row.cp,...row.pv.slice(0,4)]):null;
 });
}
async function linkFor(task){
 if(task.publicLink)return task.publicLink;
 const record=task.record;
 if(record?.link)return record.link;
 if(!record||!record.grades.every(Boolean))throw Error('Wait for the review to finish.');
 const {id,practice,players,clock,fen,cubes,moves,end}=record.game;
 const r=await fetch('/ghess/play/save-review',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({match:{id,practice:!!practice,players,clock,fen,cubes,moves,end},deep:record.deep,lines:evidence(record)}),signal:AbortSignal.timeout(15000)});
 const body=await r.json();
 if(!r.ok||!body.code)throw Error(body.error||'Could not share the review.');
 return record.link=new URL('/ghess/play/review/'+body.code,location.origin).href;
}
export async function copyReview(button,task){
 if(button.disabled)return;
 button.disabled=true;
 const pending=linkFor(task);
 // Keep the user gesture for browsers which require a synchronous clipboard call.
 let copied=false;
 try{
  if(globalThis.ClipboardItem&&navigator.clipboard?.write){
   const blob=pending.then(link=>new Blob([link],{type:'text/plain'}));
   blob.catch(()=>{});
   await navigator.clipboard.write([new ClipboardItem({'text/plain':blob})]);
  }else await navigator.clipboard.writeText(await pending);
  copied=true;
 }catch{}
 let link,error;
 try{link=await pending}catch(e){error=e.message}
 if(!button.isConnected)return;
 if(copied){
  button.textContent='Link copied!';
  setTimeout(()=>{button.textContent='Copy review link';button.disabled=false},1900);
  return;
 }
 button.disabled=false;
 const box=document.createElement('dialog');
 box.className='gh-sub gh-copy';
 box.innerHTML='<p></p><button type="button" class="outline">Close</button>';
 box.querySelector('p').textContent=link?'Select and copy this review link. Anyone with it can watch the game.':error;
 if(link){
  const field=document.createElement('input');
  field.type='text';field.readOnly=true;field.value=link;field.setAttribute('aria-label','Review link');
  field.onfocus=field.onclick=()=>field.select();
  box.querySelector('button').before(field);
 }
 box.querySelector('button').onclick=()=>box.close();
 box.onclose=()=>box.remove();
 button.closest('dialog').append(box);box.showModal();box.querySelector('input')?.select();
}
