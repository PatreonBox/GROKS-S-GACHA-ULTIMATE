import {gdText} from './gd-text.js';
import {ico} from './icons.js';
import {seenGuide,markGuide} from './guide-progress.js';
import {drillSprites} from './drill-sprites.js';
import {orbSprites} from './combat-arts.js';
import {createTidalWaveSprite} from './tidal-wave-art.js';
import {arcadeSprites} from './arcade-sprites.js';
import {endlessKeyLimit,endlessKeyResetHours} from './remix-endless.js';
export const helpButton='<button type="button" class="minigame-help" data-minigame-help aria-label="How to play" title="How to play" aria-haspopup="dialog"><img class="gd-ui-icon" src="/assets/ui/info.webp" alt=""><span>'+gdText('How to Play')+'</span></button>';
export const drillGuideId=kind=>'drill-'+kind+(kind==='saw'?'-4':kind==='spike'?'-3':'-1');
export const remixGuideId=remix=>'remix-'+remix.id+(remix.mark==='BLINK'?'-2':'');

const drillGuides={
 spike:{keys:['←','→','Space'],touch:'Drag to aim, then lift your finger. You can also tap the playfield.',pauseLabel:'Save & Exit',tips:[
  ['Merge matching faces','Drop a face onto one with the same difficulty. Each merge makes a bigger face and adds points.'],
  ['Keep faces inside the cup','Faces can rise above the rim. If one falls down the outside and past the cup, the run ends. You can undo two drops once.'],
  ['Continue later','Every drop is saved to your account. Choose Save & Exit to return to the same board later.']
 ]},
 saw:{keys:['A','D','←','→'],touch:'Drag the saw or hold a Left or Right button.',tips:[
  ['Roll into the ramps','Gold arrows launch you. Pink arrows boost you up to 3×. Steer in the air to line up your landing.'],
  ['Reach 700%','Speed builds more slowly past 550%. Even a boost stops at 700%.'],
  ['Ride the rails','Follow a sliding deck across the gap. Some bridges have only one moving deck.'],
  ['Read the track ahead','Go around orange-rimmed holes. Follow the center stripes across banked decks, then look ahead for switchbacks.']
 ]},
 endurance:{keys:['A','D','←','→'],touch:'Use the lane buttons or tap the playfield.',tips:[
  ['Thread a lit portal','Look for the glowing portal rings on the track. Press left or right once to move one lane.'],
  ['Look one ring ahead','The gates come closer together for five and a half minutes. At top speed, plan the next lane before you cross.'],
  ['Watch your gravity','The track keeps speeding up through every flip. Right moves you left and Left moves you right while upside down.']
 ],portals:[['Yellow','Flip upside down'],['Green','Toggle gravity'],['Blue','Return upright']]}
};

const modes={
 cube:{touch:'Tap the playfield or Tap to jump.',basics:['Jump over spikes','Press to jump. Let go between jumps to control your timing.']},
 ball:{touch:'Tap the playfield or Flip gravity.',basics:['Roll on either surface','Tap when the ball touches the floor or ceiling to flip gravity.']},
 wave:{touch:'Hold the playfield or Hold to climb.',basics:['Fly the wave','Hold to climb diagonally. Release to dive. Use short pulses to stay between the sloped walls.']},
 ufo:{touch:'Tap the playfield or Tap to flap.',basics:['Hop through the gaps','Each tap gives one hop. Allow time to fall into low gaps, then tap again to reach higher openings.']},
 ship:{touch:'Hold the playfield or Hold to climb.',basics:['Fly the ship','Hold for thrust and release to descend. Start changing height early to allow for momentum.']}
};
const remixTips={
 SURF:['Follow the surf','Look ahead to the next narrow bend. Stay inside the channel until the cut.'],
 DRAIN:['Stay between the walls','Use short taps to stay near the middle of the two-block passage. Start rising or falling before each slope.'],
 KEY:['Track the green key','Read the triangular slopes. Use shorter taps after the mini portal while you track the green key. At the finish, choose its slot or press 1–8.'],
 RINGS:['Watch the portals','Take shorter taps in mini-wave sections. After a gold gravity portal, hold to dive and release to climb. Cyan restores normal gravity.'],
 '99%':['Tap the pink orbs','Tap again as you enter each orb to cross the final gap. Use Practice finale to repeat the ending.',orbSprites[0]],
 HIVE:['Steer around the bees','Watch the bees drift and choose the open side of each comb divider. Start changing height before the 3× turns.'],
 BLINK:['Land, then flip again','Tap at the arrows to flip. Land on the ledge before the next flip. Tap blue orbs in midair to reverse early.',arcadeSprites.blueOrb],
 SNOOZE:['Read the block walls','Flip early to pass the square stacks. Roll along the flat ledges, then flip again before the next spike row.'],
 '8 BIT':['Clear each cluster in one jump','Aim to be at the top of your jump over the middle of a spike cluster. Check both edges before jumping a pit.'],
 MINI:['Adjust after the pink portal','The mini wave climbs and dives twice as steeply. At the gold dual portal, hold to bring the ships together and release to spread them apart.',drillSprites.mini],
 GEO:['Tap the colored orbs','Blue orbs flip gravity and send you toward the new floor. Pink orbs give a softer hop. Tap again to clear the next pillar.',arcadeSprites.ufo],
 CIRCUIT:['Carry your momentum','Start lowering before a passage dips and lift just before it rises.'],
 LIFT:['Jump from the rising ledges','Use the slope to line up your jump, then release before reaching the next ledge.'],
 DUSK:['Make small corrections','The ship keeps drifting after you let go. Use short taps through the night tunnel.']
};

export function drillGuide(kind,drill){
 return {...drillGuides[kind],id:drillGuideId(kind),name:drill.name,icon:drill.icon,color:drill.color,
  outcome:kind==='spike'?'Extreme Demon secures up to level 65 and 65 spike mastery. Merge two for ILL and a level 100 milestone. Each card’s caps apply.':
   kind==='saw'?'Clear obstacles for card XP and mastery. Perfect clears improve your rewards.':'Each clear earns 6 card XP. Perfects raise your accuracy and speed up XP and drill upgrades.'};
}
export function remixGuide(remix,cubeIcon,{endless=false}={}){
 const mode=modes[remix.mode];
 const endlessTips={
  KEY:['Read the next chamber','LIMBO alternates full-size and mini-wave rooms. Shorten your taps after the mini portal.'],
  MINI:['Match the steeper turns','The mini portal doubles the wave slope. Read the points ahead and use shorter taps.'],
  '99%':['Look for the next landing','Jump over the spikes and across the gaps between the separate platforms.']
 };
 const tip=endless?(endlessTips[remix.mark]??remixTips[remix.mark]):remixTips[remix.mark];
 return {id:remixGuideId(remix),name:remix.name,color:remix.color,icon:arcadeSprites[remix.mode]||cubeIcon,
  keys:['Space','↑','W'],touch:mode.touch,tips:[mode.basics,tip],
  outcome:endless?'Steer into Demon Keys and survive for XP. All Endless courses share a '+endlessKeyLimit+
   '-key limit per '+endlessKeyResetHours+'-hour window.':
   'Reach 100% to clear the course and earn available Demon Keys.'};
}

export function installMinigameGuide(owner,guide,pause){
 const trigger=owner.querySelector('[data-minigame-help]'),help=document.createElement('dialog');
 let returnFocus;
 help.className='help-sheet minigame-guide';help.style.setProperty('--guide',guide.color);
 help.setAttribute('aria-label','How to Play '+guide.name);
 const portals=guide.portals?'<div class="guide-portals">'+guide.portals.map(([color,rule],i)=>
  '<div><img src="'+drillSprites.portals[i]+'" alt=""><b>'+color+'</b><span>'+rule+'</span></div>').join('')+'</div>':'';
 help.innerHTML='<div class="help-header"><img class="help-game-icon" src="'+guide.icon+'" alt=""><div><p>'+gdText('How to Play')+'</p><h2>'+gdText(guide.name)+'</h2></div><button type="button" class="help-close" aria-label="Close tutorial">'+ico('x')+'</button></div>'+
  '<div class="help-body"><dl class="guide-controls"><div><dt>Keyboard</dt><dd>'+guide.keys.map(key=>'<kbd>'+key+'</kbd>').join('')+'</dd></div><div><dt>'+(guide.pauseLabel??'Pause')+'</dt><dd><kbd>Esc</kbd></dd></div><div><dt>Touch</dt><dd>'+guide.touch+'</dd></div></dl>'+
  '<div class="guide-tips">'+guide.tips.map(([title,text,image])=>'<section>'+(image?'<img src="'+image+'" alt="">':'')+'<h3>'+gdText(title)+'</h3><p>'+text+'</p></section>').join('')+'</div>'+portals+'</div>'+
  '<div class="help-footer"><p>'+guide.outcome+'</p><button type="button" class="guide-primary" autofocus>'+gdText('Got it')+'</button></div>';
 if(guide.icon===arcadeSprites.wave){
  createTidalWaveSprite({palette:{primary:'#a6f4ff',secondary:'#ffffff'}},sprite=>{
   help.querySelector('.help-game-icon').src=sprite.toDataURL();
  });
 }
 owner.append(help);
 function show(){
  if(!owner.open||help.open)return;
  returnFocus=document.activeElement;
  pause();help.showModal();
 }
 for(const button of help.querySelectorAll('button'))button.onclick=()=>help.close();
 help.addEventListener('cancel',event=>{event.stopPropagation();event.preventDefault();help.close()});
 help.addEventListener('close',()=>{
  markGuide(guide.id);
  if(owner.open)(returnFocus?.isConnected?returnFocus:trigger).focus({preventScroll:true});
 });
 owner.addEventListener('close',()=>{if(help.open)help.close()},{once:true});
 trigger.onclick=show;
 return {get open(){return help.open},welcome(){if(!seenGuide(guide.id))show()}};
}
