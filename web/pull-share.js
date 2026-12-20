import {gdText} from './gd-text.js';
import {changePullLink} from './game-client.js';

export function sharePull(opening,item){
 const modal=document.createElement('dialog');
 modal.className='pull-share';
 modal.setAttribute('aria-labelledby','pull-share-title');
 modal.innerHTML='<header><h2 id="pull-share-title">'+gdText('Share pull','gold')+'</h2><button type="button" aria-label="Close" data-close>×</button></header>'+
  '<img alt="" hidden><p role="status">Creating your link…</p>'+
  '<section hidden><input aria-label="Public pull link" readonly><div>'+
  '<button type="button" class="primary" data-copy>Copy link</button><a class="outline" target="_blank" rel="noopener noreferrer">Open in 3D</a>'+
  (navigator.share?'<button class="outline" type="button" data-send>Share…</button>':'')+'</div>'+
  '<small>Anyone with this link can see this card and its odds. Your profile stays private.</small>'+
  '<button type="button" data-remove>Disable link</button></section>';
 document.body.append(modal);
 const $=s=>modal.querySelector(s),status=$('p'),field=$('input'),remove=$('[data-remove]');
 const change=code=>changePullLink(opening.id,item.drawIndex,code);
 $('[data-close]').onclick=()=>modal.close();
 modal.onclose=()=>modal.remove();
 modal.showModal();
 field.onclick=()=>field.select();
 async function copy(){
  try{await navigator.clipboard.writeText(field.value);status.textContent='Link copied! Paste it in Discord.'}
  catch{field.focus();field.select();status.textContent='Copy the selected link to share your card.'}
 }
 change().then(({code})=>{
  if(!modal.open)return;
  if(!code)throw Error('Link unavailable.');
  const url=location.origin+'/pull/'+code;
  field.value=url;$('a').href=url;$('section').hidden=false;
  const img=$('img');img.onload=()=>{img.hidden=false};img.src=url+'/preview.jpg';
  $('[data-copy]').onclick=copy;
  if(navigator.share)$('[data-send]').onclick=async()=>{
   try{await navigator.share({title:'GD Kingdom · '+item.row[1],url})}
   catch(error){if(error.name!=='AbortError')await copy()}
  };
  remove.onclick=async()=>{
   remove.disabled=true;
   try{
    await change(code);
    $('section').hidden=true;img.hidden=true;img.onload=null;
    status.textContent='Link disabled. Share again for a new link.';
   }catch(error){status.textContent=error.message;remove.disabled=false}
  };
  copy();
 }).catch(error=>{status.textContent=error.message});
 return modal;
}
