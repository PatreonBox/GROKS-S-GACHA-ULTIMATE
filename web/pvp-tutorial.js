import {arenaCard,applyMove,newDuel} from './pvp-rules.js';
import {pool} from './pack-engine.js';
import {gdText} from './gd-text.js';
import {ico} from './icons.js';

export const pvpTutorialGuide='pvp-first-battle';

const lessons=[
 ['Target a rival and attack','Tap any rival card. The highlighted ally takes the turn and Attack adds 1 charge.'],
 ['Guard and charge','Guard shields the acting ally for 12% of its max HP and gives your team 2 charge. Watch the blue shield bar.'],
 ['Spend charge on a Signature','Choose a rival and use Signature. This move costs 2 charge. Extreme Demons earn Signature and Ultimate as their card level rises.']
];
export function pvpLesson(match){
 if(match.winner!==null)return '';
 const step=Math.floor(match.turns/2);
 if(step>=lessons.length)return '<aside class="pvp-tutorial-lesson"><strong>'+gdText('Finish off the rivals!')+'</strong>'+
  '<button type="button" class="outline" data-pvp="skip-tutorial">'+gdText('Skip tutorial')+'</button></aside>';
 const [title,text]=lessons[step];
 return '<aside class="pvp-tutorial-lesson"><div><small>'+gdText('Step '+(step+2)+' / 4')+'</small><strong>'+gdText(title)+'</strong><p>'+text+'</p></div>'+
  '<button type="button" class="outline" data-pvp="skip-tutorial">'+gdText('Skip tutorial')+'</button></aside>';
}
export function pvpTutorialIntro(){
 const dialog=document.createElement('dialog');
 dialog.className='battle-retreat tutorial-confirm pvp-tutorial-intro';
 dialog.setAttribute('aria-labelledby','pvp-tutorial-title');
 dialog.innerHTML='<p>'+ico('pvp')+' '+gdText('Step 1 / 4')+'</p><h2 id="pvp-tutorial-title">'+gdText('Learn PvP Arena')+'</h2>'+
  '<p>Take turns against a training rival to learn targeting, charge, Guard, and Signature. This lesson is unranked. Real matches award Elo and placement progress.</p>'+
  '<div><button type="button" class="primary" data-start-pvp-tutorial autofocus>'+gdText('Start lesson')+'</button>'+
  '<button type="button" class="outline" data-skip-pvp-tutorial>'+gdText('Skip')+'</button></div>';
 return dialog;
}
export async function newPvpTutorial(){
 const rows=await pool('Easy'),choices=rows.filter(row=>row[0]>0).slice(0,5);
 if(choices.length<5)throw Error('The training cards are unavailable. Try again.');
 const cards=choices.slice(0,3).map(row=>arenaCard(row));
 const rivals=choices.slice(3).map(row=>{
  const card=arenaCard(row),hp=Math.round(cards[0].attack*2.5);
  return {...card,hp,maxHp:hp,attack:Math.round(cards[0].maxHp*.08)};
 });
 const state=newDuel([{cards,alias:'Your squad',elo:0},{cards:rivals,alias:'Training rival',elo:0}],0);
 return {...state,id:crypto.randomUUID(),seat:0,revision:0,deadline:Number.MAX_SAFE_INTEGER,friendly:true,tutorial:true};
}

export function pvpTutorialMove(match,move){
 const required=['strike','guard','signature'][Math.floor(match.turns/2)];
 if(required&&move.kind!==required)throw Error('Try '+({strike:'Attack',guard:'Guard',signature:'Signature'}[required])+' for this lesson.');
 const next=structuredClone(match);
 applyMove(next,move);
 if(next.winner===null){
  const target=next.sides[0].cards.findIndex(card=>card.hp>0);
  applyMove(next,{kind:'strike',target});
 }
 next.revision++;
 return next;
}
