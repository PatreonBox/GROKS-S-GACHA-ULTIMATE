import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {gameCreditsAndTerms} from './game-credits.js';
import {disclaimerVersion,hasAcceptedDisclaimer} from './disclaimer-rules.js';

export function confirmGameDisclaimer(wallet,confirm){
 if(hasAcceptedDisclaimer(wallet))return Promise.resolve(wallet);
 const dialog=document.createElement('dialog');
 dialog.className='game-disclaimer';
 dialog.setAttribute('aria-labelledby','disclaimerTitle');
 dialog.innerHTML='<section class="gd-list-board disclaimer-board"><header>'+
  '<h2 id="disclaimerTitle">'+ico('info')+gdText('Game Disclaimer')+'</h2></header>'+
  '<div class="disclaimer-scroll" tabindex="0" role="region" aria-label="Disclaimer, credits, and Terms of Play" autofocus>'+gameCreditsAndTerms()+'</div>'+
  '<div class="disclaimer-actions"><div><p data-disclaimer-instruction>Scroll to the end of the Terms of Play to enable Confirm.</p><p role="status" data-disclaimer-status></p></div>'+
  '<button class="primary" type="button" disabled>'+gdText('Confirm')+'</button></div></section>';
 const scroller=dialog.querySelector('.disclaimer-scroll');
 const button=dialog.querySelector('button'),status=dialog.querySelector('[data-disclaimer-status]');
 const instruction=dialog.querySelector('[data-disclaimer-instruction]');
 let reachedEnd=false,submitting=false,result=null;
 const update=()=>{
  if(!reachedEnd&&scroller.clientHeight>0&&scroller.scrollTop+scroller.clientHeight>=scroller.scrollHeight-2){
   reachedEnd=true;
   instruction.textContent='By selecting Confirm, you agree to the Terms of Play.';
  }
  button.disabled=submitting||!reachedEnd;
 };
 const observer=new ResizeObserver(update);
 const completion=new Promise(resolve=>{
  dialog.addEventListener('close',()=>{
   observer.disconnect();
   dialog.remove();
   resolve(result);
  },{once:true});
 });
 scroller.addEventListener('scroll',update,{passive:true});
 dialog.addEventListener('cancel',event=>event.preventDefault());
 button.onclick=async()=>{
  if(submitting||!reachedEnd)return;
  submitting=true;update();
  status.textContent='Saving confirmation…';
  try{
   const {wallet:updated}=await confirm(disclaimerVersion);
   if(!hasAcceptedDisclaimer(updated))throw Error('Confirmation could not be saved. Try again.');
   result=updated;
   dialog.close();
  }catch(error){
   status.textContent=error.message;
   submitting=false;update();
  }
 };
 document.body.append(dialog);
 dialog.showModal();
 observer.observe(scroller);
 update();
 return completion;
}
