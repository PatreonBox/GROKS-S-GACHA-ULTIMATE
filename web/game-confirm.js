import {gdText} from './gd-text.js';
import {ico} from './icons.js';

// Native modal focus containment with the game's buttons and bitmap lettering.
export function gameConfirm(message,accept='Confirm',typeText=false){
 return new Promise(resolve=>{
  const box=document.createElement('dialog');
  box.className='gd-list-board game-confirm';
  box.setAttribute('aria-label',typeText?'Enter confirmation':'Confirm action');
  box.innerHTML='<form method="dialog"><h2>'+ico('roomFlag')+gdText(typeText?'Final check':'Are you sure?','gold')+
   '</h2><p></p>'+(typeText?'<input aria-label="Confirmation" autocomplete="off" autofocus required>':'')+
   '<div><button class="outline" value="cancel" formnovalidate '+(typeText?'':'autofocus')+'>'+gdText('Cancel')+
   '</button><button value="ok" class="primary">'+gdText(accept)+'</button></div></form>';
  box.querySelector('p').textContent=message;
  box.addEventListener('close',()=>{
   const result=box.returnValue==='ok'&&(typeText?box.querySelector('input').value:true);
   box.remove();resolve(result);
  },{once:true});
  document.body.append(box);box.showModal();
 });
}
