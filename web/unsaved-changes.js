import {gdText} from './gd-text.js';

let activePrompt;

export function confirmSaveChanges(subject,owner){
 if(activePrompt?.open)return Promise.resolve(false);
 const prompt=document.createElement('dialog');
 activePrompt=prompt;
 prompt.className='unsaved-changes';
 prompt.setAttribute('aria-labelledby','unsavedChangesTitle');
 prompt.setAttribute('aria-describedby','unsavedChangesDetail');
 prompt.innerHTML='<form method="dialog"><h2 id="unsavedChangesTitle">'+gdText('Save changes?')+'</h2>'+
  '<p id="unsavedChangesDetail"></p><footer><button class="outline" value="cancel" autofocus>Cancel</button>'+
  '<button class="primary" value="save">Save</button></footer></form>';
 prompt.querySelector('p').textContent='Save your '+subject+' before closing? Cancel returns to editing.';
 document.body.append(prompt);
 const dismiss=()=>prompt.open&&prompt.close('cancel');
 owner?.addEventListener('close',dismiss,{once:true});
 return new Promise(resolve=>{
  prompt.addEventListener('close',()=>{
   owner?.removeEventListener('close',dismiss);
   prompt.remove();
   if(activePrompt===prompt)activePrompt=null;
   resolve(prompt.returnValue==='save'&&(!owner||owner.open));
  },{once:true});
  prompt.showModal();
 });
}

// Use the editor's own save path so validation and network errors keep the draft open.
export function guardEditorClose(dialog,getEditor,close=()=>dialog.close()){
 async function request(){
  if(!dialog.open)return;
  const editor=getEditor();
  if(editor?.busy)return;
  if(!editor?.dirty){close();return;}
  if(await confirmSaveChanges(editor.subject,dialog))await editor.save();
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
