import {playableCard,cardFace} from './card-frame.js';
import {cardBackMark,cardStockEdges} from './card-print.js';
import {finishLabels} from './card-finishes.js';
import {bindTurntable} from './pack-model.js';
import {gdText} from './gd-text.js';

const root=document.getElementById('pull-showcase');
const card=JSON.parse(root.dataset.print);
const $=selector=>root.querySelector(selector);
const model=$('.package-float');
// Keep the original difficulty visible even when the thumbnail service is offline.
document.addEventListener('error',event=>{
 const img=event.target;
 if(img.matches?.('[data-card-artwork]')&&img.hidden&&!img.dataset.fallback){
  img.dataset.fallback='';
  img.src=cardFace(card.difficulty);
 }
},true);
const front=playableCard(card,()=>card.cover,{eager:true,artSize:'high',classes:'shared-face'});
model.classList.add('card-stock');
model.dataset.cardRarity=card.rarity.toLowerCase();
model.dataset.finish=card.finish;
model.innerHTML=cardStockEdges+'<div class="gd-card-back">'+cardBackMark(card)+'</div>'+front;
const picture=model.querySelector('[data-card-artwork]');
function lit(){
 if(picture.naturalWidth){
  const backdrop=new Image();backdrop.className='level-glow';backdrop.alt='';
  backdrop.src=picture.currentSrc;document.body.prepend(backdrop);
 }
}
if(picture?.naturalWidth)lit();
else picture?.addEventListener('load',lit,{once:true});

$('h1').innerHTML=gdText(card.title);
$('.play').innerHTML=gdText('Play GD Kingdom');
$('h1').style.setProperty('--title-length',Math.max(...card.title.split(/\s+/).map(s=>s.length),1));
$('.pull-odds strong').innerHTML=(card.odds.startsWith('≈ ')?'≈ ':'')+gdText(card.odds.replace(/^≈ /,''),'gold');
const finish=card.finish==='standard'?'':finishLabels[card.finish];
$('#scope').textContent=[card.scope,finish,card.base?'Base '+card.base:''].filter(Boolean).join(' · ');
$('#details').textContent=[card.rarity,finish,card.edition?'Serial #'+card.edition:''].filter(Boolean).join(' · ');
bindTurntable($('.showcase-stage'),'card');
const replay=$('.watch');
if(replay){
 let audio;
 replay.innerHTML=gdText('Replay reveal');
 replay.onclick=async()=>{
  replay.disabled=true;
  try{
   const [{createPackSound},{rareTiers,playRareReveal}]=await Promise.all([import('./pack-sound.js'),import('./rare-reveal.js')]);
   audio??=createPackSound();audio.unlock();
   const tier=rareTiers.find(t=>t.effect===card.effect);
   const scene=playRareReveal({tier,levelId:card.id,difficulty:card.difficulty,rank:card.rank,finish:card.finish,
    mystery:card.fresh,title:card.title,cardHTML:front,odds:card.odds,oddsLabel:card.scope+(finish?' · '+finish:''),
    sound:audio,toggleSound:()=>audio.toggle()});
   await scene.done;
  }catch{replay.textContent='Retry reveal'}
  finally{replay.disabled=false}
 };
}
