import {gdText} from './gd-text.js';

let activePrompt;

function saveDecision(subject,owner,allowDiscard=false){
 if(activePrompt?.open)return Promise.resolve('edit');
 const prompt=document.createElement('dialog');
 activePrompt=prompt;
 prompt.className='unsaved-changes';
 prompt.setAttribute('aria-labelledby','unsavedChangesTitle');
 prompt.setAttribute('aria-describedby','unsavedChangesDetail');
 const detail='Save your '+subject+' before closing? '+(allowDiscard?'Cancel leaves without saving.':'Cancel returns to editing.');
 prompt.innerHTML='<form method="dialog"><h2 id="unsavedChangesTitle">'+gdText('Save changes?')+'</h2>'+
  '<p id="unsavedChangesDetail">'+gdText(detail)+'</p><footer><button class="outline" value="'+(allowDiscard?'discard':'edit')+'">'+gdText('Cancel')+'</button>'+
  '<button class="primary" value="save" autofocus>'+gdText('Save')+'</button></footer></form>';
 document.body.append(prompt);
 const dismiss=()=>prompt.open&&prompt.close('edit');
 owner?.addEventListener('close',dismiss,{once:true});
 return new Promise(resolve=>{
  prompt.addEventListener('close',()=>{
   owner?.removeEventListener('close',dismiss);
   prompt.remove();
   if(activePrompt===prompt)activePrompt=null;
   resolve(owner&&!owner.open?'edit':prompt.returnValue||'edit');
  },{once:true});
  prompt.showModal();
 });
}
export async function confirmSaveChanges(subject,owner){
 return await saveDecision(subject,owner)==='save';
}

// Run the editor's save path so validation and network errors keep the draft open.
export function guardEditorClose(dialog,getEditor,close=()=>dialog.close()){
 async function request(){
  if(!dialog.open)return;
  const editor=getEditor();
  if(editor?.busy)return;
  if(!editor?.dirty){close();return;}
  const decision=await saveDecision(editor.subject,dialog,editor.allowDiscard);
  if(!dialog.open)return;
  if(decision==='save')await editor.save();
  else if(decision==='discard')close();
 }
 dialog.addEventListener('cancel',event=>{
  if(event.target===dialog){event.preventDefault();request();}
 });
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const bounds=dialog.getBoundingClientRect();
  if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)request();
 });
 return request;
}
