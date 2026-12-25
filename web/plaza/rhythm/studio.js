import {timingLog,inputTime,signedMs,reportMarkup,practiceRange} from './feedback.js';
import {lowDetail,ultraPerformance} from '../../render-quality.js';
import {ashley,hammerBeat as ashDt,woods,createHammerPhrases,percussionBuffer} from './hammer-endless.js';
import {clearAccuracy,timingGrade,rhythmAccuracy,rhythmGrade,levelRules as regularLevels,tidalChart,waveRevision,hellRevision,hellStart,hellChart,waveStep,waveZero,waveZones,difficulties} from './levels.js';
import {oceanStage,makeCargo,makeSpeedboat,breaker,oceanCamera} from './ocean.js';
import {gdText} from '../../gd-text.js';
import {studio} from '.././plaza-store.js';
import {cubeFaceUrl} from '../../cube-appearance.js';
import {starterCube} from '../../cube-catalog.js';
export function openStudio(booth,parent,cube=starterCube,previewPending=false){

 const base='/plaza/rhythm/';
 const levelRules={...regularLevels},bonus=Object.create(null);
 let booklet=null,reading=false,personal={},encore=null,wood=woods,scenes=null;
 let lounge=null,picker=null,selection=0,learnedParts=[],pausedArt=null,tutorialArt=null,checks=[];
 const course=()=>!!encore;
 let dismissRanks=null,artPromise=null,waveJacket;
 const deviceKey=()=>boxing()?'cube':'hammer';
 const timingKey=()=>'offset-'+deviceKey();
 const calibratedKey=()=>'calibrated-'+deviceKey();
 function loadTiming(){
  offset=clamp(+read(timingKey(),read('offset',0)),-160,160);
 }
 const challenge=()=>mode==='fixed'||mode==='hell';
 function enterPlay(tutorial){
  if(challenge())return play();
  if(course()&&!read(calibratedKey(),false))return calibrate(tutorial?'tutorial':'run');
  if(tutorial&&!course())return calibrate('tutorial');
  return play(false,tutorial);
 }
 const introCalibration=()=>calBack==='tutorial'||calBack==='run';
 const hasPicker=()=>!!bonus[mode]||course()&&mode==='tidal';
 function pointsBoard(){
  if(!encore||dismissRanks)return;
  const choice=page==='catalog'?picker?.state().key:null;
  const wave=boxing()&&page==='catalog',key=wave?'tidal':choice||mode;
  const diff=wave?choice:difficulty;
  dismissRanks=encore.rankings({host:el,signal,name:titles[key]+(wave?' · '+diff:bonus[key]?' · '+bonus[key].mix:''),
   request:offset=>studio({op:'rhythm-points',mode:key,difficulty:diff,offset},signal),
   gradeLogo:menu().gradeLogo,close:()=>{dismissRanks=null}});
 }
 async function waveArt(){
  if(waveJacket)return waveJacket;
  if(!stockReady)await new Promise(resolve=>el.addEventListener('studio-ready',resolve,{once:true,signal}));
  if(signal.aborted)return;
  const old=c,art=document.createElement('canvas');
  art.width=1280;art.height=720;
  try{
   c=art.getContext('2d');
   oceanStage(c,-40,1320,-32,740,485,334,.3,true,decal);
   decal('shell',443,346,154,154,-.33);
   decal('star',356,249,69,69,-.21);
   decal('star',533,308,44,44,.14);
   waveJacket=art.toDataURL('image/webp',.86);
   return waveJacket;
  }finally{c=old}
 }
 function jackets(){
  if(!artPromise)artPromise=scenes.jackets().then(urls=>Promise.all(urls.slice(0,2).map(async url=>{
   const img=new Image();img.src=url;await img.decode();return img;
  }))).then(images=>tutorialArt=images).catch(err=>{artPromise=null;throw err});
  return artPromise;
 }
 const skipped=new Set();
 const required=()=>!challenge()&&!skipped.has(mode)&&(bonus[mode]?encore.missingLessons(mode,learnedParts).length>0:!read(learnKey(),false));
 const assetRoot='/owner/hammer/';
 // The Plaza server advertises the level pack after checking the player's access.
 async function loadBooklet(){
  if(reading||booklet||signal.aborted)return;
  reading=true;
  try{
   const [panel,response]=await Promise.all([
    import('../../owner/hammer-menu.js'),
    fetch(assetRoot+'set2.bin',{signal,cache:'no-store'})
   ]);
   if(!response.ok)throw Error('Level list unavailable');
   const data=await response.json();
   if(signal.aborted)return;
   scenes=panel.presentation(data.songs,fetch,signal,el);
   const glamour=data.songs.find(item=>item.mode==='stage3');
   glamour.duration=133.5;
   data.songs.push(panel.glamourIntro(glamour));
   data.icons.stage3a='/assets/faces/harder.webp';
   for(const item of data.songs){
    item.pass=clearAccuracy;
    item.phrases=panel.splitRhythms(item.phrases);
    bonus[item.mode]=item;
    levelRules[item.mode]=item;
    titles[item.mode]=item.title;
   }
   panel.loadStyle();
   booklet=data;encore=panel;wood=panel.materials;previewPending=false;
   loadTiming();
   for(const name of difficulties)data.icons[name]='/assets/faces/'+name+'.webp';
   jackets().catch(()=>{});
   lounge=panel.jukebox({scenes,track:cacheTrack,songs:bonus,open:openAudio,signal});
   el.dataset.encore='yes';el.dataset.steady=String(quiet);
   if(stockReady)bakePlanks();
   if(page==='lobby'){
    if(mode==='fixed')hammerHome=true;
    lobby(false);
   }
  }catch{
   previewPending=false;
   if(!signal.aborted&&page==='lobby'){
    lobby(false);
    post($('[data-msg]'),'Levels unavailable. Reopen the rhythm menu to retry.');
   }
  }finally{reading=false}
 }
 const badge=(name,cls='')=>`<img class="${cls}" alt="" src="${booklet.icons[name]}">`;
 let picking='songs',lastMain='stage4x',lastGlamour='stage3',hammerHome=true,highs={};
 let pickKey;
 function restorePicks(player){
  const key='level-picks-'+(player||'local');
  if(pickKey===key)return;
  pickKey=key;
  const picks=read(key,{});
  difficulty=difficulties.includes(picks.wave)?picks.wave:'normal';
  lastGlamour=picks.glamour==='stage3a'?'stage3a':'stage3';
  lastMain=picks.main==='stage4'?'stage4':'stage4x';
  selection=picks.index===1?1:0;
 }
 function rememberPicks(){
  if(pickKey)save(pickKey,{wave:difficulty,glamour:lastGlamour,main:lastMain,index:selection});
 }
 const menu=()=>encore.createMenu({mode,bonus,boarded,personal,levelBests,highs,levelRules,titles,
  fresh:!read('seen-levels-5-'+deviceKey(),false),mixButton,lastMain,lastGlamour,badge,action,fmt,durationText,title});
 function catalog(chosen=selection,selected=false){
  if(!encore)return;
  const cube=boxing();
  save('seen-levels-5-'+deviceKey(),true);
  if(cube){mode='tidal';chosen=0}
  const tracks=cube?Object.fromEntries(difficulties.map(k=>[k,{...levelRules.tidal,title:titles.tidal,
   mix:k[0].toUpperCase()+k.slice(1),bpm:150,count:tidalChart(k).length}])):bonus;
  picking='songs';hammerHome=false;setTraining(false);held.clear();
  view('catalog');
  overlay.innerHTML='<section class="hs-jukebox" aria-label="Rhythm levels"></section>';
  const root=$('.hs-jukebox');
  picker=encore.openPicker({root,chosen,selected,choices:cube?[difficulty]:[lastGlamour,lastMain],bonus:tracks,badge,fmt,durationText,
   cube,waveArt,pointsButton:encore.pointsButton,
   scenes,deck:lounge,gradeLogo:menu().gradeLogo,skipped,progress:()=>cube?read(learnKey(),false):learnedParts,
   personal:k=>({...highs[k],accuracy:highs[k]?.accuracy??(cube?levelBests:personal)[k]}),
   choose:k=>{
    if(cube){difficulty=k;rememberPicks();status();return}
    mode=k;el.dataset.game=k;selection=bonus[k].slot===2?0:1;
    if(selection)lastMain=k;else lastGlamour=k;
    rememberPicks();prepareTrack(k);status();
   }});
 }
 function returnToLevel(){
  stopSong();held.clear();charging=null;lesson=null;hit=judge=null;ashes=[];burst=[];settled=true;
  catalog(bonus[mode]?.slot===2?0:1);
 }
 function songMenu(group='songs'){
  if(!encore)return;
  if(group==='songs')return catalog();
  picking=group;hammerHome=true;view('songs');topText.innerHTML=title('Hammer Showdown');
  overlay.innerHTML=menu().songMenu(group);
  overlay.scrollTop=0;
  $('.hs-list [data-act=back]').focus({preventScroll:true});
 }
 const chart=[4.048,4.549,5.05,5.549,8.3,8.551,9.3,9.55,12.049,12.55,12.715,12.882,13.298,13.798,16.049,16.215,16.382,16.548,17.049,17.171,17.296,17.423,17.546,17.924,18.049,20.3,20.422,20.548,20.673,21.048,21.381,21.715,24.05,24.382,24.715,25.048,25.298,25.547,25.795,26.049,26.55,27.049,27.382,27.715,30.173,30.423,30.547,30.673,30.924,31.05,31.146,31.247,31.348,31.447,31.546,31.631,31.713,31.799,31.88,31.963,33.048,33.298,33.548,33.798,37.882,40.338,40.674,41.007,41.34,41.423,41.507,41.59,41.673,41.757,41.84,41.923,42.007,42.09,42.173,42.257,42.34,42.423,42.507,42.59,42.673,42.757,42.84,42.923,43.007,43.09,43.173,43.257,43.34,43.423,43.507],doc=document,el=doc.createElement('dialog'),lifetime=new AbortController(),signal=lifetime.signal;
 const $=s=>el.querySelector(s),on=(node,type,fn,capture=false)=>node.addEventListener(type,fn,{signal,capture});
 let earned=0,paid=0,limit=1800,reset=0,practice=false,drillReady=false;
 const number=new Intl.NumberFormat('en-US');
 const fmt=n=>number.format(n);
 const accuracyOf=a=>Math.floor(rhythmAccuracy(a)*10)/10;
 const boxing=()=>mode==='punch'||mode==='tidal';
 const timed=()=>!!levelRules[mode];
 const learnKey=()=>encore?'course-4-'+mode:boxing()?'learned4-punch':'learned3-hammer';
 const steps=()=>lessons.length;
 let difficulty='normal',boarded=false,tidalPaid=false,hellPaid=0,levelBests={},charging=null;
 const durationText=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
 const tierValue=()=>mode==='hell'?hellPaid:paid;
 const cueName=()=>style==='lofi'?'whoosh':'whistle';
 const daily=()=>`<span class="hs-day" title="${encore?'Daily limit for Endless and the Plaza quest.':'Daily limit for all rhythm games.'} Resets at midnight UTC.">${rewardIcon}<b>${fmt(earned)} / ${fmt(limit)}</b> today</span>`;
 function tiers(){
  return `<section class="hs-tiers" aria-label="${titles[mode]} rewards">
   <header>${rewardIcon} Best clear <small>${tierValue()?fmt(tierValue())+' earned':'One-time rewards'}</small></header>
   <div>${[[clearAccuracy,200],[90,250],[95,300],[98,700]].map(([a,b])=>`<span class="${tierValue()>=b?'won':''}">${a}%${a<100?'+':''}<strong>${b}${tierValue()>=b?' ✓':''}</strong></span>`).join('')}</div>
   <small>${encore?'Outside the daily limit. Higher tiers pay the difference.':'Earn the difference when you improve your best tier.'}</small></section>`;
 }
 function setTraining(on){practice=on;el.dataset.training=on?'yes':'no'}
 let balance=0,runKey=null,missData,wrong,stockReady=false;
 const rewardIcon='<span class="note-coin" role="img" aria-label="Music tokens"></span>';
 const stock={"b0":[0,59011,"image/png"],"b1":[59011,131864,"image/png"],"b2":[131864,205875,"image/png"],"b3":[205875,280468,"image/png"],"b4":[280468,339209,"image/png"],"b5":[339209,401409,"image/png"],"b6":[401409,456669,"image/png"],"b7":[456669,522414,"image/png"],"b8":[522414,577762,"image/png"],"b9":[577762,634247,"image/png"],"b10":[634247,711621,"image/png"],"b11":[711621,783336,"image/png"],"b12":[783336,806608,"image/webp"],"b13":[806608,865544,"image/webp"],"blank":[865544,1261346,"image/webp"]},fx={"p4":[0,1314,"image/png"],"p19":[1314,2608,"image/png"],"p27":[2608,4741,"image/png"],"p43":[4741,10494,"image/png"],"p46":[10494,17684,"image/png"],"p51":[17684,21743,"image/png"],"p70":[21743,23785,"image/png"],"p87":[23785,24887,"image/png"],"p111":[24887,27724,"image/png"],"p122":[27724,29820,"image/png"],"p137":[29820,30893,"image/png"],"p159":[30893,40071,"image/png"],"p175":[40071,46227,"image/png"],"p177":[46227,65496,"image/png"],"p187":[65496,90331,"image/png"],"p188":[90331,107081,"image/png"],"boom1":[107081,125798,"image/png"],"boom2":[125798,150955,"image/png"],"boom3":[150955,183015,"image/png"],"boom4":[183015,224555,"image/png"],"boom5":[224555,270635,"image/png"],"boom6":[270635,317923,"image/png"],"boom7":[317923,359380,"image/png"],"boom8":[359380,391585,"image/png"],"boom9":[391585,416409,"image/png"],"ice":[416409,430183,"image/png"],"fire":[430183,442684,"image/png"],"prism":[442684,458349,"image/png"],"star":[458349,486165,"image/png"],"cloud":[486165,494918,"image/png"],"brick":[494918,495348,"image/png"],"stone":[495348,495730,"image/png"],"gearwheel":[495730,509576,"image/png"],"gem":[509576,514479,"image/png"],"pillar":[514479,517405,"image/png"],"chevron":[517405,519154,"image/png"],"electric":[519154,544555,"image/png"],"sun":[544555,568117,"image/png"],"saw":[568117,581142,"image/png"],"moon":[581142,604806,"image/png"],"link":[604806,610413,"image/png"],"spike":[610413,613142,"image/png"],"tooth":[613142,623893,"image/png"],"tile":[623893,624323,"image/png"],"hex":[624323,628804,"image/png"]};
 let records=[];
 function updateBalance(data){
  for(const key of data.skippedTutorials||[])skipped.add(key);
  balance=data.balance;records=data.runs||[];
  highs={...data.personalRecords,...(data.hammerPreview?data.previewRecords:{})};
  if(previewPending&&!data.hammerPreview){previewPending=false;if(page==='lobby')lobby(false)}
  if(data.hammerPreview){
   restorePicks(data.rhythmPlayer);
   personal=data.previewBests||{};
   if(data.hammerLearned)learnedParts=[...new Set([...learnedParts,...data.hammerLearned])];
   loadBooklet();
  }
  boarded=!!data.boarded;tidalPaid=!!data.tidalPaid;hellPaid=data.hellPaid||0;levelBests=data.levelBests||{};
  earned=data.earned||0;paid=data.paid||0;limit=data.limit||1800;reset=data.reset||0;
  if(page==='lobby'){showScores();status()}
  else if(page==='songs')songMenu(picking);else if(page==='catalog')picker?.refresh();
 }
 function showScores(){
  const box=$('[data-runs]');
  const pocket=$('[data-pocket]');
  if(pocket)pocket.innerHTML=daily()+'<span>'+fmt(balance)+' total</span>';
  if(!box)return;
  const tile=$('[data-tile]');
  if(tile)tile.innerHTML=menu().chartTile(mode,true);
  const lock=$('[data-act=hell]');
  if(lock){lock.disabled=!boarded;lock.setAttribute('aria-label',boarded?'Rhythm Hell':'Finish Supermarket Boarding to unlock Rhythm Hell')}
  if(bonus[mode]){
   box.innerHTML=`<header><b>Level</b><span>${bonus[mode].phrases.reduce((n,p)=>n+p.beats.length,0)} nails</span></header>
    <small>${clearAccuracy}% to clear &nbsp; · &nbsp; 99% for S+ &nbsp; · &nbsp; No tokens</small>`;
   return;
  }
  if(mode==='tidal'){
   box.innerHTML=`<header><b>${tidalPaid?'Cleared ✓':'First clear'}</b><span>${rewardIcon} ${tidalPaid?'300 earned':'300 tokens'}</span></header>
   <div><small>70% to pass</small><b>${levelBests[difficulty]!=null?'Best '+levelBests[difficulty]+'%':'No score yet'}</b></div>
   <small>One bonus across all difficulties, even at the daily limit.</small>`;return;
  }
  if(timed()){box.innerHTML=tiers()+(boarded?'':'<small>Finish all 95 nails to unlock Rhythm Hell.</small>');return}
  const group=mode==='punch'?'punch':'endless';
  const list=records.filter(r=>r.mode===group&&r.id).slice(0,encore?25:10);
  box.innerHTML='<header><b>Top runs</b><span>10–1,000 '+rewardIcon+'</span></header>';
  if(encore)box.innerHTML='<header><b>'+gdText('Leaderboard','gold')+'</b><span></span></header>';
  const best=highs[group];
  if(best&&encore)box.insertAdjacentHTML('beforeend',`<small class="hs-my-run">Your best &nbsp; ${fmt(best.score)} pts · ${best.accuracy}% · ${best.combo}× · ${rhythmGrade(best.accuracy).rank}</small>`);
  if(!list.length){box.insertAdjacentHTML('beforeend','<small>No ranked runs yet.</small>');return}
  const rows=doc.createElement('section');rows.className='hs-ranking';box.append(rows);
  for(const [i,r] of list.entries()){
   const row=doc.createElement('div');
   row.innerHTML='<b>#'+(i+1)+'</b><button type="button" data-profile-source="social" aria-haspopup="dialog"><span></span></button><small></small><strong></strong>';
   const b=row.querySelector('button');
   b.dataset.rankedProfile=r.id;b.firstChild.textContent=r.name||'Player';
   b.setAttribute('aria-label','View '+(r.name||'player')+' profile');
   const pic=new Image(32,32);pic.alt='';pic.referrerPolicy='no-referrer';
   pic.onerror=()=>{pic.onerror=null;pic.src=cube.icon};pic.src=r.avatar||cube.icon;b.prepend(pic);
   row.querySelector('small').textContent=r.good+' hits · '+r.accuracy+'%';
   row.lastChild.textContent=r.score.toLocaleString('en-US');rows.append(row);
  }
  if(encore)encore.pageRuns(box.querySelector('header>span'),rows);
 }
 const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
 const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
 const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('gdk.plaza.'+key))??def}catch{return def}};
 const save=(key,value)=>{try{localStorage.setItem('gdk.plaza.'+key,JSON.stringify(value))}catch{}};
 const titles={tidal:'Tidal Wave',hell:'Rhythm Hell',fixed:'Supermarket Boarding',endless:'Endless',punch:'Cube Break'};
 let hammerPhrase;
 const percussion=new Map();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let quiet=read('steady',motion.matches)===true;
 on(motion,'change',e=>{
  quiet=e.matches||read('steady',false)===true;
  el.dataset.steady=String(quiet);
  const toggle=$('[name=steady]');if(toggle)toggle.checked=quiet;
 });
 let mode=booth==='punch'?'tidal':'fixed',page='lobby',raf=0,ready=false,failed=false,loadError='';
 let effects,musicBus,fxLevel=clamp(+read('effectLevel',.75)),trackLevel=clamp(+read('trackLevel',1));
 let analysis=timingLog(),focusLoop=null;
 let meterOn=read('timing-meter',true)!==false,pulseOn=read('pulse-on',true)!==false;
 let ac,mix,song,knock,music,start=0,resumeTime=0,gain=clamp(+read('level',.8)),offset=clamp(+read('offset',0),-160,160);
 const held=new Set();
 let songData,knockData,assetVersion=0;
 const pics={};
 let notes=[],boards=[],cues=[],cueIndex=0,chartEnd=0,tally,hit,judge,pulse,runId=0,roundStart=0,swingTime=-10,ashes=[],lastPaint=-1,settled=false;
 const icon=path=>`<svg width="25" height="25" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
 el.className='hs-room';el.setAttribute('aria-label','Rhythm games');
 el.innerHTML=`<canvas aria-label="Rhythm stage"></canvas>
 <div class="hs-top"><button aria-label="Back" data-act="back">${icon('M14 4l-8 8 8 8M7 12h14')}</button>
  <div class="hs-heading"><span>Kingdom Plaza</span><strong></strong></div>
  <div class="hs-stats"><span><small>Score</small><b data-score>0</b></span></div>
  <button aria-label="Pause" data-act="pause">${icon('M8 5v14M16 5v14')}</button>
  <button aria-label="Sound and timing" data-act="settings">${icon('M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4')}</button>
 </div><div class="hs-progress"><i></i></div>
 <div class="hs-rail" aria-hidden="true"><span>Early</span><div><i></i></div><span>Late</span><b>Ready</b></div>
 <div class="hs-controls"></div><div class="hs-overlay"></div>`;
 doc.body.append(el);el.showModal();
 const rail=$('.hs-rail'),needle=rail.querySelector('i'),signalText=rail.querySelector('b');
 function feedback(ms,grade){
  if(!meterOn)return;
  rail.dataset.grade=grade;
  needle.style.left=(50+clamp(ms/135,-1,1)*48)+'%';
  signalText.textContent=grade==='Miss'?'Miss':grade==='Extra'?'Extra':signedMs(ms);
  if(pulseOn&&!quiet&&!lowDetail()){
   rail.getAnimations?.().forEach(a=>a.cancel());
   rail.animate?.([{filter:'brightness(1.55)'},{filter:'none'}],{duration:170});
  }
 }
 function holdMeter(t){
  if(!charging){if(rail.dataset.hold){delete rail.dataset.hold;signalText.textContent='Ready'}return}
  const n=charging.n,progress=clamp(1-(n.t-t)/n.hold);
  rail.dataset.hold='yes';needle.style.left=(2+progress*96)+'%';
  post(signalText,n.t-t<=.045?'Release':'Hold');
 }
 function recap(loops=false){return reportMarkup(analysis,offset,loops,durationText)}
 function loopResult(){
  const span=focusLoop;
  view('done');
  overlay.innerHTML=`<section class="hs-card hs-result" data-rank="A">
   <h2>${title('Practice complete')}</h2>
   <div class="hs-recap">${accuracyOf(tally)}% · ${tally.perfect} perfect · ${tally.miss} missed</div>
   ${recap()}<small>${durationText(span.begin)} · Practice only · No score submitted</small>
   <div class="hs-again">${action('lobby','Levels')}${action('retry-focus','Loop again','hs-go')}${action('restart','Full run')}</div></section>`;
  overlay.scrollTop=0;
 }

 const canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:false}),overlay=$('.hs-overlay'),controls=$('.hs-controls'),topText=$('.hs-heading strong'),progress=$('.hs-progress i');
 const done=new Promise(resolve=>el.addEventListener('close',()=>{
  stopCalibration();lifetime.abort();cancelAnimationFrame(raf);stopSong();held.clear();runId++;ac?.close().catch(()=>{});el.remove();resolve();
 },{once:true}));
 parent.addEventListener('abort',()=>{if(el.open)el.close()},{once:true,signal});
 const title=t=>gdText(t,'gold');
 function openAudio(){
  if(!ac){
   ac=new AudioContext({latencyHint:'interactive'});
   on(ac,'statechange',()=>{if(page==='play'&&['suspended','interrupted'].includes(ac.state))pause()});
   mix=ac.createGain();mix.gain.value=gain;
   musicBus=ac.createGain();musicBus.gain.value=trackLevel;musicBus.connect(mix);
   effects=ac.createGain();effects.gain.value=fxLevel;effects.connect(mix);
   const comp=ac.createDynamicsCompressor();comp.threshold.value=-3;comp.knee.value=2;comp.ratio.value=8;comp.attack.value=.002;comp.release.value=.055;
   mix.connect(comp).connect(ac.destination);
  }
  return {audio:ac,bus:musicBus,fx:effects};
 }
 function view(next){
  if(page==='briefing'&&demo){demo=null;stopSong()}
  if(picker){if(page==='catalog'&&!boxing())selection=picker.state().chosen;picker=null}
  if(['lobby','catalog','play','learned','done','songs'].includes(next))pausedArt=null;
  if(next!=='catalog')lounge?.cue(course()&&(['lobby','songs'].includes(next)||next==='settings'&&!pausedArt)?'lounge':'');
  if(!pausedArt)delete el.dataset.frozen;
  $('.hs-lesson')?.remove();
  if(course())overlay.scrollTop=0;
  page=next;el.dataset.view=page;el.dataset.game=mode;overlay.replaceChildren();
  const heading=next==='lobby'?'Rhythm games':practice&&(!course()||next!=='learned')?'Practice':titles[mode];
  if(course())topText.innerHTML=title(heading);
  else topText.textContent=heading;
  el.querySelector('.hs-clock')?.remove();
  if(page==='play'){
   rail.hidden=!meterOn;rail.dataset.grade='';delete rail.dataset.hold;
   signalText.textContent='Ready';needle.style.left='50%';
   if(focusLoop)topText.textContent='Practice · '+durationText(focusLoop.begin);
   // Leave the area above the beat lane free for the instructions in a lesson.
   if(practice)$('[data-act=pause]').before(rail);
   else controls.before(rail);
   if(timed()&&!practice||practice&&course()){
    const timer='<time class="hs-clock" aria-label="Song time remaining"></time>';
    if(practice)rail.insertAdjacentHTML('beforebegin',timer);
    else el.insertAdjacentHTML('beforeend',timer);
   }
   el.focus({preventScroll:true});
   controls.innerHTML='<div data-tip></div><button data-strike>'+gdText(boxing()?'Punch':'Strike')+' <kbd>Space</kbd></button>';
   if(practice){
    controls.insertAdjacentHTML('beforeend','<span class="hs-pass-label">'+skipHint()+
     (course()?'<span>'+gdText('65% to pass','gold')+'</span>':'')+'</span>');
    if(!course())$('[data-tip]').textContent='Practice';
   }
   hudNodes={time:$('.hs-clock'),strike:$('[data-strike]'),score:$('[data-score]'),tip:$('[data-tip]')};
  }else controls.replaceChildren();
 }
 function action(key,label,cls=''){return `<button class="${cls}" data-act="${key}">${gdText(label)}</button>`}
 function skipHint(){
  return '<button type="button" data-act="ask-skip" aria-keyshortcuts="T">'+gdText('Press T to skip')+'</button>';
 }
 function status(){
  if(page!=='lobby'&&page!=='catalog')return;
  const b=$('[data-act=play]');if(!b)return;
  const song=bonus[mode],waiting=song&&!available.has(recording(mode));
  b.disabled=(!ready||waiting&&!trackErrors.has(recording(mode)))&&!failed;
  const practiceButton=$('[data-act=practice]');
  if(practiceButton)practiceButton.disabled=!ready;
  if(page==='catalog'){
   const label=waiting&&!failed?(trackErrors.has(recording(mode))?'Retry track':'Loading'):failed?'Retry':!ready?'Loading':required()?'Start tutorial':'Play';
   const text=$('[data-play-text]');if(text&&text.dataset.name!==label){text.innerHTML=gdText(label);text.dataset.name=label}
   post($('[data-msg]'),failed?loadError:'');return;
  }
  if(encore&&(!ready||waiting)&&!failed)b.innerHTML=gdText('Loading');
  else if(waiting&&!failed)b.textContent=trackErrors.has(recording(mode))?'Retry track':'Loading track…';
  else if(ready&&!failed)b.innerHTML=gdText(encore&&required()?'Learn and play':'Play');
  else b.textContent=failed?'Retry download':'Loading audio…';
  $('[data-msg]').textContent=failed?loadError:(!timed()||!encore&&mode!=='tidal')&&earned>=limit?'Daily limit reached. Rewards reset at midnight UTC.':'';
 }
 let dataRequest=0;
 function lobby(refresh=true){
  focusLoop=null;
  stopSong();held.clear();charging=null;setTraining(false);view('lobby');hit=judge=null;ashes=[];burst=[];lesson=null;
  if(hasPicker()&&!hammerHome)return catalog(bonus[mode]?.slot===2?0:1,true);
  const punch=boxing(),endless=mode==='endless',wave=mode==='tidal',hell=mode==='hell';
  backdrop=null;
  const extra=bonus[mode];
  const loading=previewPending&&!encore;
  const info=extra?extra.info:wave?'Tap when an object reaches your glove. Hold on the low tone. Release on the high chime as the shard lands.':
   hell?'Listen, then echo each note with a tap. Alternate F and J for fast rolls. Reach '+clearAccuracy+'% to clear.':
   mode==='punch'?'Follow the '+cueName()+'. Tap at glove height. Hold on the low tone and release when the shard lands.':
   endless?'Ashley Wave Trials · 164 BPM. Tap when each nail reaches the hammer.':
   'Tap at the hammer face. Finish all 95 nails and hit '+clearAccuracy+'% accuracy to earn tokens.';
  overlay.innerHTML=loading?'<div class="hs-load" role="status">'+gdText('Loading','gold')+'</div>':
   encore?menu().hammerLobby(info,hammerHome):`<section class="hs-card hs-selection">
   <div class="hs-tabs" aria-label="Game">${action('hammer','Hammer Showdown',punch?'':'on')}${action('punch','Cube Break',punch?'on':'')}</div>
   <div class="hs-levels hs-mode">${action(punch?'tidal':'fixed','Levels',timed()?'on':'')}${action(punch?'punch-loop':'endless','Endless',timed()?'':'on')}</div>
   ${timed()?`${!punch?`<div class="hs-deck hs-songs" role="group" aria-label="Rhythm levels">
     <button data-act="fixed" aria-pressed="${!hell}">1 · Boarding</button>
     <button data-act="hell" aria-pressed="${hell}">2 · Rhythm Hell</button></div>`:''}
    <section class="hs-song" data-title="${mode}">
     <small>Level ${hell?2:1} &nbsp; · &nbsp; ${wave?'150':'120'} BPM &nbsp; · &nbsp; ${durationText(Math.ceil(levelRules[mode].duration))}</small>
     <h2>${title(titles[mode])}</h2>
     ${wave?'<span>Shiawase VIP · Vorlex Remix</span>':''}
    </section>`:`<h2>${title(punch?'Cube Break':'Hammer Showdown')}</h2>`}
   ${wave?`<div class="hs-deck hs-difficulties" role="group" aria-label="Difficulty">${difficulties.map((d,i)=>`<button data-act="${d}" aria-pressed="${difficulty===d}">${gdText(['Easy','Normal','Hard'][i])}</button>`).join('')}</div>`:''}
   <p>${info}</p>
   ${endless?`<div class="hs-wood" aria-label="Plank rhythms">
    ${wood.map(w=>`<span style="--grain:${w.color}"><b>${w.name}</b> <i>${w.beat}</i>${w.unlock?` <em>${w.unlock} nails</em>`:''}</span>`).join('')}
   </div>`:''}
   ${mode==='punch'?'<div class="hs-deck" role="group" aria-label="Cube Break soundtrack">'+mixButton('lofi','Lo-fi')+mixButton('funk','Funk Pop')+'</div>':''}
   ${!timed()?'<div class="hs-costs"><img src="/card-art/heart.webp" alt="Heart loss"> 5 hearts · Early or late −0.1 <span>Miss or extra −0.5</span></div>':''}
   <div data-runs></div>
   <div class="hs-pocket" data-pocket></div>
   <div class="hs-playrow">${challenge()?'':action('practice','Tutorial')}${action('play','Play','hs-go')}</div><small data-msg role="status"></small></section>`;
  overlay.scrollTop=0;
  if(encore)jackets().catch(()=>{});
  if(extra&&!hammerHome){prepareTrack(mode);scenes.prepare(extra.slot)}
  else if(!extra&&mode!=='fixed')cacheTrack(timed()?mode:punch?playlists[style][0]:'ashley').catch(()=>{});
  showScores();
  if(refresh){
   const request=++dataRequest;
   studio({op:'scores'},signal).then(d=>{if(request===dataRequest)updateBalance(d)}).catch(()=>{
    if(previewPending){previewPending=false;if(page==='lobby')lobby(false)}
    if(page==='lobby')post($('[data-msg]'),'Reopen the menu to refresh progress.');
   });
  }
  status();
 }
 function selectLobbyTab(key,keyboard){
  // The switch replaces the pressed button. Finish the bounce on its new copy.
  lobby(false);
  const tab=$('.hs-landing button[data-act="'+key+'"]');
  if(!tab)return;
  tab.classList.add('hs-picked');
  if(keyboard)tab.focus({preventScroll:true});
 }
 const setting=t=>course()?gdText(t):t;
 function settings(back){
  view('settings');overlay.innerHTML=`<section class="hs-card" data-return="${back}"><h2>${title('Sound and timing')}</h2>
  <label><span>${setting('Master')}</span> <output>${Math.round(gain*100)}%</output><input type="range" name="level" min="0" max="100" value="${Math.round(gain*100)}"></label>
  <label><span>${setting('Music')}</span> <output>${Math.round(trackLevel*100)}%</output><input type="range" name="track" min="0" max="100" value="${Math.round(trackLevel*100)}"></label>
  <label><span>${setting('Effects')}</span> <output>${Math.round(fxLevel*100)}%</output><input type="range" name="effects" min="0" max="100" value="${Math.round(fxLevel*100)}"></label>
  <label><span>${setting('Hit offset')}</span> <output>${offset} ms</output><input type="range" name="offset" min="-160" max="160" step="5" value="${offset}"></label>
  <div class="hs-levels">${action('calibrate','Calibrate')}${action('reset-offset','Reset offset')}</div>
  <label class="hs-steady"><input type="checkbox" name="steady" ${quiet?'checked':''}> ${course()?gdText('Reduce motion'):encore?'Reduce motion · no shake, zoom or particles':'Steady camera and clear view'}</label>
  <label class="hs-steady"><input type="checkbox" name="meter" ${meterOn?'checked':''}> Show timing meter</label>
  <label class="hs-steady"><input type="checkbox" name="pulse" ${pulseOn?'checked':''}> Pulse on hit</label>
  ${action('done','Done','hs-go')}</section>`;
 }
 on(el,'input',e=>{
  if(e.target.name==='meter'){meterOn=e.target.checked;save('timing-meter',meterOn);return}
  if(e.target.name==='pulse'){pulseOn=e.target.checked;save('pulse-on',pulseOn);return}
  if(!e.target.matches('input[type=range],input[name=steady]')||e.target.name==='suggestion')return;
  if(e.target.name==='steady'){quiet=e.target.checked;el.dataset.steady=String(quiet);save('steady',quiet);return}
  const v=+e.target.value;
  if(e.target.name==='level'){gain=v/100;if(mix)mix.gain.value=gain;save('level',gain)}
  else if(e.target.name==='effects'){fxLevel=v/100;if(effects)effects.gain.value=fxLevel;save('effectLevel',fxLevel)}
  else if(e.target.name==='track'){trackLevel=v/100;if(musicBus)musicBus.gain.value=trackLevel;save('trackLevel',trackLevel)}
  else {offset=v;save(timingKey(),v)}
  e.target.previousElementSibling.textContent=v+(e.target.name==='offset'?' ms':'%');
 });
 async function preload(){
  failed=false;loadError='';status();
  const version=++assetVersion;
  try{
   const load=async file=>{const r=await fetch(base+file,{signal,cache:'default'});if(!r.ok)throw Error('Reopen Kingdom Plaza.');return r.arrayBuffer()};
   const picture=async name=>{const im=new Image();im.src=base+name+'.webp';await im.decode();pics[name]=im};
   const image=async(key,url)=>{const im=new Image();im.src=url;await im.decode();pics[key]=im};
   const atlas=async(file,entries)=>{
    const buf=await load(file);
    await Promise.all(Object.entries(entries).map(async([key,[a,b,type]])=>{
     const url=URL.createObjectURL(new Blob([buf.slice(a,b)],{type}));
     try{await image(key,url)}finally{URL.revokeObjectURL(url)}
    }));
   };
   // A missing cosmetic sprite should never block a song.
   const pilot={...starterCube,kit:'1',palette:{primary:'#00ffff',secondary:'#ffffff'}};
   void Promise.all([picture('zoink'),cubeFaceUrl(pilot).then(url=>image('pilot',url))])
    .then(()=>{pics.speedboat=makeSpeedboat(pics.zoink,pics.pilot)}).catch(()=>{});
   [songData,knockData,missData]=await Promise.all([load('boarding.mp3'),load('knock.mp3'),load('miss.mp3'),atlas('shelves.bin',stock),atlas('fx.bin',fx),
    ...['hammer','nail','boards','gear','ground','claw'].map(picture),image('arrow','/assets/ui/nav-arrow.webp'),image('heart','/card-art/heart.webp'),image('gdGold','/assets/ui/pusab-gold.webp'),
    image('cube',await cubeFaceUrl(cube).catch(()=>cube.icon)),image('coin','/assets/packs/coin.png'),
    image('core','/arcade-art/collectibles/fireShardBig_001.png'),
    image('mana','/interface-art/invest/mana.png'),image('spray','/plaza/rhythm/spray.png'),image('splash','/plaza/rhythm/splash.png'),image('block','/army-art/gd-block.png'),image('note','/interface-art/music-note.png')]);
   prepSprites();prepareArt();Object.assign(pics,makeCargo());wordStamps();stockReady=true;backdrop=null;
   if(version===assetVersion){ready=true;el.dispatchEvent(new Event('studio-ready'))}
  }catch(err){failed=true;loadError='Check the connection and your sign-in.'}
  status();
 }
 const post=(node,str)=>{if(node&&node.textContent!==str)node.textContent=str};
 let hudNodes=null,hudDirty=false;
 function scoreboard(){hudDirty=true}
 function paintScore(){
  if(!hudNodes||!hudDirty)return;
  hudDirty=false;
  post(hudNodes.score,fmt(tally.score));
 }
 function paused(){
  view('pause');
  overlay.innerHTML=`<section class="hs-card hs-menu"><h2>${title('Paused')}</h2>
   <p>${course()?gdText(practice?'Tutorial '+(lesson.index+1)+' of '+steps():titles[mode]):practice?'Practice · Step '+(lesson.index+1)+' of '+steps():titles[mode]}</p>
   ${course()?`<div class="hs-position">${durationText(resumeTime)} ${bonus[mode]?'<b>'+bonus[mode].mix+'</b>':''}</div>`:''}
   <div class="hs-grades"><span>${fmt(tally.score)} points</span><span>${tally.good} hits</span><span>${accuracyOf(tally)}%</span></div>
   ${action('resume','Resume','hs-go')}
   <div class="hs-levels">${action('restart','Restart')}${action('options','Settings')}</div>
   ${action('lobby',hasPicker()?'Levels':'Main menu')}${practice?skipHint():''}</section>`;
  $('[data-act=resume]').focus({preventScroll:true});
 }
 function requestExit(restart=false){
  if(practice)return restart?play(false,true):lobby();
  el.dataset.exitIntent=restart?'restart':'leave';view('confirm');
  overlay.innerHTML=`<section class="hs-card hs-menu"><h2>${title(restart?'Restart run?':'Leave run?')}</h2>
    <div class="hs-saved-score"><b>${fmt(tally.score)}</b> points</div>
    <p>${restart?'Restarting':'Leaving'} now ends this run without saving the score or earning tokens.</p>
    ${action('resume','Keep playing','hs-go')}
    <div class="hs-levels">${action('stay','Back')}${action('exit-run',restart?'Restart':'Leave run','hs-leave')}</div>
   </section>`;
  $('[data-act=stay]').focus({preventScroll:true});
 }
 let skipFrom='',savingSkip=false;
 function askSkip(){
  if(!practice||!['play','briefing','pause'].includes(page))return;
  skipFrom=page;
  if(page==='play')freezePlay();
  view('skip');
  overlay.innerHTML=`<section class="hs-card hs-menu hs-skip-confirm" role="alertdialog" aria-labelledby="hs-skip-title" aria-describedby="hs-skip-prompt">
   <h2 id="hs-skip-title">${title('Skip tutorial?')}</h2>
   <p id="hs-skip-prompt">Are you sure you want to skip the tutorial?</p>
   <div class="hs-levels">${action('keep-tutorial','Go back')}${action('skip-tutorial','Skip','hs-go')}</div>
   <small role="status" data-skip-status></small></section>`;
  $('[data-act=keep-tutorial]').focus({preventScroll:true});
 }
 function keepTutorial(){
  if(page!=='skip'||savingSkip)return;
  if(skipFrom==='briefing')return briefLesson();
  if(skipFrom==='pause')return paused();
  return play(true);
 }
 async function skipTutorial(){
  if(page!=='skip'||savingSkip||!practice)return;
  const id=runId,key=mode,btn=$('[data-act=skip-tutorial]'),stay=$('[data-act=keep-tutorial]');
  savingSkip=true;btn.disabled=stay.disabled=true;
  const status=$('[data-skip-status]');
  status.textContent='Saving…';
  try{
   if(!skipped.has(key)){
    const result=await studio({op:'skip-tutorial',mode:key},AbortSignal.any([signal,AbortSignal.timeout(9000)]));
    if(!result.skippedTutorials?.includes(key))throw Error('Skip was not saved');
    skipped.add(key);
   }
   if(!signal.aborted&&page==='skip'&&id===runId&&mode===key)void play();
  }catch{
   status.textContent='Could not save. Try again or go back.';
   btn.disabled=stay.disabled=false;
  }finally{savingSkip=false}
 }
 function pause(){
  if(page!=='play')return;
  freezePlay();paused();
 }
 function freezePlay(){
  resumeTime=Math.max(0,clock());
  if(charging){resumeTime=Math.max(0,charging.n.t-charging.n.hold-.48);charging=null}
  if(course()){
   pausedArt=bitmap(canvas.width,canvas.height,g=>g.drawImage(canvas,0,0));
   el.dataset.frozen='yes';
  }
  held.clear();stopSong();
 }
 // Download after the stage starts. Decode only the earned result and
 // balance all six clips to approximately the same perceived loudness.
 const resultLevels={'grade-s':.71,'grade-a':1,'grade-b':.48,'grade-c':1.35,'grade-d':1.9,'grade-f':1.02};
 const resultData=new Map();
 function fetchResult(key){
  if(!resultData.has(key)){
   const request=fetch(base+key+'.mp3',{signal,priority:'low'}).then(r=>{
    if(!r.ok)throw Error('Result audio unavailable.');
    return r.arrayBuffer();
   }).catch(()=>{resultData.delete(key);return null});
   resultData.set(key,request);
  }
  return resultData.get(key);
 }
 async function playResult(key,id){
  if(!fxLevel||!gain)return;
  const bytes=await fetchResult(key);
  if(!bytes||signal.aborted||id!==runId||page!=='done')return;
  const buffer=await ac.decodeAudioData(bytes.slice(0)).catch(()=>null);
  if(!buffer||signal.aborted||id!==runId||page!=='done')return;
  const src=ac.createBufferSource();src.buffer=buffer;
  voice(src,ac.currentTime+.045,resultLevels[key]);
 }
 function finish(){
  if(settled)return;settled=true;
  stopSong();held.clear();charging=null;resumeTime=timed()?Math.min(chartEnd,clock()):clock();
  if(focusLoop)return loopResult();
  if(!course())return results();
  // Keep the last frame, including the final wide shot, until fully covered.
  const id=runId,curtain=document.createElement('div');
  page='outro';curtain.className='hs-curtain';el.append(curtain);
  const duration=quiet?160:520;
  const closing=curtain.animate([{opacity:0},{opacity:1}],{duration,easing:'ease-in',fill:'forwards'});
  closing.finished.then(()=>{
   if(signal.aborted||id!==runId||page!=='outro'){curtain.remove();return}
   results();
   closing.cancel();
   const reveal=curtain.animate([{opacity:1},{opacity:0}],{duration:quiet?105:320,delay:quiet?50:145,fill:'both',easing:'ease-out'});
   reveal.finished.then(()=>curtain.remove(),()=>curtain.remove());
  },()=>curtain.remove());
 }
 function results(){
  const accuracy=accuracyOf(tally);
  const cleared=timed()&&accuracy>=levelRules[mode].pass&&tally.good+tally.miss===notes.length;
  const {rank,sound}=rhythmGrade(accuracy);
  view('done');
  if(course()&&cleared&&accuracy===100&&rank==='S+'){
   void lounge.tap('perfect');
   const id=runId;
   setTimeout(()=>{if(!signal.aborted&&page==='done'&&runId===id)void playResult(sound,id)},640);
  }else void playResult(sound,runId);
  const headline=!timed()?'Run over':cleared?'Stage clear!':'Try again';
  const meter='<i class="hs-meter" aria-hidden="true">'+[2,4,3,6,8,4,7,3,5,2].map((n,i)=>
   '<i style="--h:'+n+';--delay:-'+((i*7)%13)*.06+'s"></i>').join('')+'</i>';
  const record='<div class="hs-vinyl"><i class="hs-grooves"></i>'+
   '<span class="hs-stamp"><strong data-grade="'+rank[0]+'" data-label="'+rank+'" class="hs-ink hs-glint" aria-label="Grade '+rank+'">'+rank+'</strong></span>'+
   '<i class="hs-glimmer"></i><i class="hs-glimmer"></i><i class="hs-glimmer"></i></div>';
  const stat=(name,value,tone)=>'<div class="hs-line '+tone+'"><span class="hs-ink" data-label="'+name+'">'+name+'</span><b>'+fmt(value)+'</b></div>';
  const score=fmt(tally.score),detail=tally.good+(boxing()?' objects smashed':' nails driven');
  overlay.innerHTML=`<section class="hs-card hs-result" data-rank="${rank[0]}" data-steady="${quiet}" aria-label="Run results">
   <h2>${meter}<span class="hs-ink hs-glint" data-label="${headline}">${headline}</span>${meter}</h2>
   <div class="hs-totals">
    ${encore?'<div class="hs-vinyl">'+menu().gradeLogo(accuracy)+'</div>':record}
    <div class="hs-numbers">
     <div class="hs-points${score.length>7?' is-long':''}"><b class="hs-ink" data-label="${score}">${score}</b> <small>points</small></div>
     <div class="hs-precision"><b class="hs-ink" data-label="${accuracy}%">${accuracy}%</b> <small>${encore&&accuracy===100?encore.perfectLabel:'accuracy'}</small></div>
    </div>
    <div class="hs-breakdown">
     ${stat('Perfect',tally.perfect,'is-perfect')}${stat('Good',tally.good-tally.perfect-tally.nice,'is-good')}
     ${stat('Nice',tally.nice,'is-nice')}${stat('Missed',tally.miss,'is-missed')}
     ${stat('Best streak',tally.best,'is-streak')}${stat('Extra taps',tally.extra,'is-extra')}
    </div>
   </div>
   <div class="hs-recap">${detail}</div>
   ${recap(timed())}
   ${timed()&&!cleared?'<p class="hs-goal">Reach '+levelRules[mode].pass+'% accuracy to clear '+titles[mode]+'.</p>':''}
   <div class="hs-payment" role="status">Saving run…</div>
   <div class="hs-again">${action('lobby',hasPicker()?'Levels':'Main menu')}${action('restart','Play again','hs-go')}</div>
  </section>`;
  overlay.scrollTop=0;
  const note=$('.hs-payment');
  const result={op:'finish',playedMs:Math.max(0,Math.round(resumeTime*1000)),id:runKey,mode,score:tally.score,good:tally.good,miss:tally.miss,extra:tally.extra,perfect:tally.perfect,nice:tally.nice,combo:tally.best};
  const sendResult=async()=>{
   try{
    const d=await studio(result);dataRequest++;updateBalance(d);
    const quest=d.quest;
    const questNotice=quest?.played&&!quest.claimed&&d.earned<d.limit?'<small class="hs-ready">Plaza soundcheck is ready to claim in Daily Quests.</small>':'';
    if(!note.isConnected)return;
    if(bonus[result.mode]){
     note.innerHTML='Personal best · '+fmt(d.previewRecords[result.mode].score)+' points'+questNotice;
     return;
    }
    const detail=encore&&(result.mode==='hell'||result.mode==='fixed')?(d.award?'Challenge bonus · Outside daily limit':cleared?'Tier already paid':''):result.mode==='tidal'?(d.award?'First clear · Outside daily limit':cleared?'First clear already paid':''):d.eligible>d.award?'Daily limit reached':cleared&&!d.award?'Tier already paid':'';
    note.innerHTML=`<div class="hs-payout"><div class="hs-pocket"><span>${rewardIcon} <b>+${fmt(d.award)}</b> · ${fmt(d.balance)} total</span>${detail?'<small>'+detail+'</small>':''}</div>${daily()}</div>${timed()&&mode!=='tidal'?tiers():''}${questNotice}`;
    if(result.mode==='fixed'&&d.boarded)note.nextElementSibling.insertAdjacentHTML('beforeend',action('hell',encore?'Next challenge':'Next level','hs-next'));
   }catch{note.innerHTML='<button type="button">Retry saving run</button>';note.firstChild.onclick=sendResult}
  };
  sendResult();
 }


 const bank={"tracks":{"velvet":{"bpm":80,"beats":112},"chill":{"bpm":85.575,"beats":112},"freestyle":{"bpm":92,"beats":112},"mountain":{"bpm":117,"beats":112},"pop":{"bpm":130,"beats":112},"drums":{"bpm":132,"beats":112},"dance":{"bpm":120,"beats":32}},"clips":{"punch0":[0.0,0.39],"punch1":[0.4525,0.39],"punch2":[0.905,0.39],"punch3":[1.3575,0.39],"ice0":[1.81,0.91],"ice1":[2.7825,0.91],"ice2":[3.755,0.91],"ice3":[4.7275,0.91],"ice4":[5.7,0.91],"cue0":[6.6725,0.165],"finish0":[6.9,1.86],"wood0":[8.8225,0.87]}};
 const ashIn=ashley.phase+ashley.loopBeat*ashDt,ashOut=ashley.phase+ashley.endBeat*ashDt;
 const playlists={lofi:['velvet','chill','freestyle'],funk:['dance','mountain','pop','drums']};
 const trackLabels={ashley:'Ashley Wave Trials',dance:'Dance',mountain:'Mountain',pop:'Loop Beat',drums:'Percussion',velvet:'Lo-fi Loop',chill:'Chill Beat',freestyle:'Freestyle'};
 let style=read('mix','funk')==='lofi'?'lofi':'funk';
 const mixButton=(id,name)=>'<button data-act="'+id+'" aria-pressed="'+(style===id)+'"><img src="/interface-art/music-note.png" alt="">'+gdText(name)+'</button>';
 const trackData=new Map(),audio=new Map(),available=new Set(),trackErrors=new Set();
 async function prepareTrack(modeAtSelection){
  const key=recording(modeAtSelection);
  if(available.has(key))return;
  trackErrors.delete(key);status();
  try{
   await cacheTrack(key);
   available.add(key);
  }catch{
   if(!signal.aborted)trackErrors.add(key);
  }
  if(!signal.aborted)status();
 }
 let segments=[],section=0,deckTimer=0,deckGain=null,punchCount=0,burst=[],iceCount=0;
 const scheduled=new Set();
 const recording=k=>k==='stage4x'?'stage4':k==='stage3a'?'stage3':k;
 function cacheTrack(track){
  const name=recording(track);
  if(!trackData.has(name))trackData.set(name,(async()=>{
   if(name==='stage3'&&scenes)return scenes.sealed('extended');
   const r=bonus[name]?await fetch(assetRoot+(name==='stage3'?'glamour':'04')+'.bin',{signal,cache:'no-store'}):
    await fetch(base+name+'.mp3'+(name==='hell'?'?mix='+hellRevision:''),{signal,cache:'default'});
   if(!r.ok)throw Error('Audio '+name+' unavailable');
   return r.arrayBuffer();
  })().catch(e=>{trackData.delete(name);throw e}));
  return trackData.get(name);
 }
 const practiceTrack=()=>mode==='endless'?'ashley':recording(mode);
 async function loadDeck(){
  const names=practice&&!course()?(boxing()?['velvet','ringside']:['velvet']):
   mode==='fixed'?[]:mode==='punch'?[...playlists[style],'ringside']:
   mode==='tidal'?['tidal','ringside']:[practiceTrack()];
  if(boxing()&&!clips.size)names.push('tidal-hits');
  for(const key of audio.keys())if(!names.includes(key))audio.delete(key);
  await Promise.all(names.map(async key=>{
   if(audio.has(key))return;
   if((bonus[key]||key==='tidal')&&lounge){
    const track=await lounge.buffer(key);
    if(track.duration<levelRules[key].duration-.1)throw Error('Incomplete preview track');
    audio.set(key,track);return;
   }
   const data=await cacheTrack(key);
   if(signal.aborted)return;
   // Decode once at the sample rate of the bank, even on a high-rate device.
   const decoder=new OfflineAudioContext(2,1,32000);
   const buffer=await decoder.decodeAudioData(data.slice(0));
   if(key!=='ringside'&&key!=='tidal-hits'&&buffer.duration<(levelRules[key]?levelRules[key].duration-.1:key==='ashley'?ashOut:bank.tracks[key].beats*60/bank.tracks[key].bpm))throw Error('Incomplete audio');
   audio.set(key,buffer);
  }));
  if(boxing()&&!clips.size){
   prepareSounds(audio.get('ringside'),audio.get('tidal-hits'));
   audio.delete('tidal-hits');
  }
 }
 // Allocate and mix the short samples while loading. A press only starts cached audio.
 const clips=new Map();
 function prepareSounds(bankAudio,hits){
  const hz=bankAudio.sampleRate,src=bankAudio.getChannelData(0);
  // Half-second slots with the leading silence trimmed. Only the charged
  // shard gets the full glass tail so quick taps leave the next call clear.
  const breaks={glass:[0,.30],ceramic:[.5,.29],pop:[1,.19],shatter:[1.5,.72]};
  const samples=hits.getChannelData(0);
  for(const [key,[at,duration]] of Object.entries(breaks)){
   const length=Math.round(duration*hz),offset=Math.round(at*hz);
   const b=ac.createBuffer(1,length,hz);
   b.copyToChannel(samples.subarray(offset,offset+length),0);
   clips.set(key,b);
  }
  for(const [key,[from,length]] of Object.entries(bank.clips)){
   const whistle=key==='cue0',punch=key.startsWith('punch');
   const len=Math.floor(hz*(whistle?.102:length)),off=Math.round(from*hz);
   const b=ac.createBuffer(1,len,hz),dst=b.getChannelData(0);
   const level=whistle?.215:punch?.34:key==='finish0'?.124:key==='wood0'?.133:.154;
   for(let i=0;i<len;i++){
    const t=i/hz;
    const low=punch?.075*Math.sin(tau*(51*t+2.7*(1-Math.exp(-35*t))))*Math.exp(-21*t):0;
    dst[i]=(low+level*(src[off+i]||0))*Math.min(1,(len-i)/(.015*hz));
   }
   clips.set(key,b);
   if(punch){
    const hit=ac.createBuffer(1,len,hz),body=hit.getChannelData(0);
    for(let i=0;i<len;i++)body[i]=dst[i]*1.85;
    clips.set('heavy'+key,hit);
   }
  }
  // A soft broadband air sweep follows each incoming lo-fi object. No pitched whistle layer.
  const air=ac.createBuffer(1,Math.ceil(hz*.148),hz),a=air.getChannelData(0);
  let slow=0,quick=0,seed=41,max=0;
  for(let i=0;i<a.length;i++){
   seed=1664525*seed+1013904223>>>0;
   const x=seed/2147483648-1,u=i/a.length,env=Math.sin(Math.PI*u)**1.6;
   quick+=(x-quick)*(.13+.45*env);slow+=(quick-slow)*(.035+.105*u);
   a[i]=(quick-slow)*env;max=Math.max(max,Math.abs(a[i]));
  }
  for(let i=0;i<a.length;i++)a[i]*=.38/max;
  clips.set('air',air);
  // Short, pitch-stable calls. A low rising chord is reserved for charge notes.
  for(const [name,hz0,hz1,life,volume] of [['drop',960,740,.11,.37],['pair',1210,1020,.09,.33],['pull',375,475,.14,.39],['grip',310,218,.18,.57],['snap',1530,1320,.145,.45]]){
   const out=ac.createBuffer(1,Math.round(hz*life),hz),pcm=out.getChannelData(0);
   for(let i=0;i<pcm.length;i++){
    const u=i/pcm.length,r=tau*life*(u*hz0+.5*u*u*(hz1-hz0));
    pcm[i]=volume*Math.min(1,u*24)*(1-u)**1.65*(Math.sin(r)+.31*Math.sin(r*1.5));
   }
   clips.set(name,out);
  }
 }
 function sample(key,when,rate=1){soundAt(clips.get(key),when,rate)}
 function resetDeck(){
  segments=[];section=0;burst=[];iceCount=punchCount=0;
  if(mode==='endless')hammerPhrase=createHammerPhrases();
  extend(0);
 }
 function nextSegment(){
  if(mode==='endless'){
   const i=section++,from=i?ashley.loopBeat:0,beats=ashley.endBeat-from;
   const t=segments.at(-1)?.end??ashley.phase;
   const s={i,track:'ashley',from,beats,t,dt:ashDt,end:t+beats*ashDt,lap:i};
   segments.push(s);return s;
  }
  const set=playlists[style],i=section++,index=i%set.length,lap=Math.floor(i/set.length);
  const track=set[index],{bpm}=bank.tracks[track],dt=60/bpm;
  const beats=track==='dance'?32:lap%3===2?64:48;
  const from=track==='dance'?0:[0,48,16,64,32,0][lap%6];
  const t=segments.at(-1)?.end??0;
  const block={i,track,dt,t,end:t+beats*dt,beats,from,lap};
  segments.push(block);return block;
 }
 const locate=t=>segments.find(s=>s.end>t)||segments.at(-1);
 const phaseAt=t=>{const s=locate(t);return s?(t-s.t)/s.dt:2*t};
 function drawBag(items,avoid){
  const a=items.filter(k=>k!==avoid);return a[Math.floor(Math.random()*a.length)]??items[0];
 }
 function boxingBar(s,base){
  const at=s.t+base*s.dt,beat=s.dt,level=Math.min(9,Math.floor(at/17));
  const intro=s.i===0&&base===0,final=base+8===s.beats;
  const drum=s.track==='drums',laid=style==='lofi',funk=s.track==='pop';
  const pattern=chartEnd++;
  // Each call previews a short cell. All events land at a subdivision of the source track.
  function group(b,steps,heavy=false){
   const t=at+b*beat,count=steps.length;
   const lead=beat*(laid?1.5:2);
   const gap=Math.min(.166,beat*.32);
   const type=heavy?'fire':count===3?'prism':count===2?(steps[1]===.5?'ice':'mana'):(pattern+Math.floor(b))%4===0?'wood':'star';
   const cue={t:t-lead,at:t,count,gap:count>1?steps[1]*beat:gap,heavy,lead};cues.push(cue);
   for(let j=0;j<count;j++){
    const time=t+steps[j]*beat;
    const object=level>=2&&count===1&&!heavy?(['mana','electric'][pattern%5]||type):type;
    const n={t:time,cue,type:object,lead,dt:beat,finish:heavy&&j===count-1,order:punchCount++,index:j,count,stage:pattern+1};
    const last=notes.at(-1);
    if(last&&time-last.t<.31)last.dense=n.dense=true;
    notes.push(n);
   }
  }
  if(intro){group(2,[0]);group(6,[0]);return}
  const pair=[0,.5],trio=laid?[0,1/3,2/3]:[0,2/3,4/3],one=[0];
  if(at<16){
   group(2,one);group(4,pattern>=2?pair:one);group(6,one,final);return;
  }
  // Triplets span two beats on faster songs, and one beat on Lo-fi.
  const pools=[[one,pair],[one,pair,pair],[one,pair,[0,1],pair],[one,pair,trio,[0,1]]];
  const pick=()=>{const a=pools[Math.min(3,Math.floor(level/1.45))];return a[Math.floor(Math.random()*a.length)]};
  // Reserve a whole phrase for the first charge, then shorten the recovery.
  if(level>=2&&pattern%(level>=6?4:6)===2){
   group(1,one);
   if(level>=4)group(2.5,pair);
   chargeAt(at+6*beat,beat*(level>=6?1.5:2),beat,punchCount++,pattern+1);
   if(level>=7)group(7,pair);
   return;
  }
  const syncopated=level>=1&&(laid?pattern%3===1:pattern%4===2);
  const start=(s.i&&base===0)?2:syncopated?1.5:1;
  const signature={velvet:[0,.5],chill:[0,1],freestyle:trio,dance:one,mountain:[0,1],pop:pair,drums:pair};
  const a=drum?pair:level>=2&&pattern%4===0?trio:base===0?signature[s.track]:pick();
  group(start,a);
  const busy=level>=3&&(drum||level>=6||pattern%3===0);
  if(busy&&start===1){
   group(3,level>=6?pick():pair);
   group(5,level>=5&&pattern%2?trio:one);
   group(7,final?one:(level>6?pair:one),final);return;
  }
  const answer=s.track==='freestyle'&&pattern%2?trio:s.track==='chill'&&base%16===0?one:pick();
  group(funk||laid&&level>2?4.5:4,answer);
  group(final?7:6.5,final?one:level>1?pair:one,final);
 }
 // Each eight-beat phrase shares the MP3's measured grid, including the exact loop boundary.
 function nailBar(s,base){
  const at=s.t+base*ashDt,stage=++chartEnd;
  for(const {kind,beats} of hammerPhrase(s.from+base,s.lap,at,tally.good)){
   const material=wood[kind],first=at+beats[0]*ashDt;
   for(const beat of beats){
    const t=at+beat*ashDt,prev=notes.at(-1);
    const n={t,wood:kind,stage,dt:ashDt};
    if(prev&&t-prev.t<.25)n.dense=prev.dense=true;
    notes.push(n);
    if(course())placeNail(n);
    if(material.unlock){
     const accent=material.accent(beat),key=2*kind+Number(accent);
     if(!percussion.has(key))percussion.set(key,percussionBuffer(ac,material,accent));
     cues.push({t,at:t,count:1,gap:0,stroke:percussion.get(key),rate:material.pitch(beat)});
    }
   }
   boards.push({from:first-.081,to:notes.at(-1).t+.081,wood:kind,at,beats});
  }
 }
 function extend(t){
  // Keep the visible belt filled, but let the next phrase react to actual hits.
  const horizon=mode==='endless'?2.2:7;
  while(roundStart<t+horizon){
   const prev=segments.at(-1);
   const s=(!prev||prev.bar>=prev.beats)?nextSegment():prev;
   const b=s.bar||0;
   if(mode==='punch')boxingBar(s,b);else nailBar(s,b);
   s.bar=b+8;roundStart=s.t+s.bar*s.dt;
  }
  while(notes.length&&notes[0].t<t-3)notes.shift();
  while(boards.length&&boards[0].to<t-3)boards.shift();
  while(cues.length&&cues[0].at<t-3)cues.shift();
  while(segments.length>1&&segments[0].end<t-3){scheduled.delete(segments.shift())}
 }
 function chargeAt(t,hold,dt,order,stage){
  const press=t-hold,lead=2*dt;
  const n={t,hold,dt,lead:lead+hold,order,type:'core',stage,count:1,index:0,finish:true};
  cues.push({t:press-lead,at:press,count:1,gap:0,clip:'pull'},
    {t:press-dt,at:press,count:1,gap:0,clip:'pull',rate:1.24},
    {t:press,at:press,count:1,gap:0,clip:'grip'},
    {t,at:t,count:1,gap:0,clip:'snap'});
  notes.push(n);return n;
 }
 function waveNotes(){
  segments=[{t:waveZero,dt:waveStep,i:0,track:'tidal',beats:454,end:Infinity}];
  for(const a of tidalChart(difficulty)){
   const {t,order,hold}=a;
   if(hold){chargeAt(t,hold,waveStep,order,1);continue}
   const lead=2*waveStep;
   notes.push({...a,dt:waveStep,lead,stage:1,count:1,index:0});
   cues.push({t:t-lead,at:t,count:1,gap:0,clip:a.type==='ice'?'pair':'drop'});
  }
  cues.sort((a,b)=>a.t-b.t);
  chartEnd=audio.get('tidal').duration;
 }
 // Share the claw hand-off instant with the renderer. The transport applies
 // the player's display offset to placement only, never to the metronome.
 function nailLead(){
  return practice?2*trainingBeat:bonus[mode]?240/bonus[mode].bpm:mode==='endless'?2*ashDt:2;
 }
 function placeNail(n){
  n.drop=n.t-nailLead();
  cues.push({t:n.drop,at:n.t,count:1,gap:0,placement:true});
 }
 const cueTime=cue=>cue.t+(cue.placement?offset*.001:0);
 function scheduleDeck(pos){
  if(!deckGain||signal.aborted)return;
  if(practice&&course())for(const s of excerpts){
   if(scheduled.has(s)||s.end<=pos||s.t>pos+.6)continue;
   const begin=Math.max(pos,s.t),span=s.end-begin,at=start+begin;
   if(span<.004)continue;
   scheduled.add(s);
   const src=ac.createBufferSource(),env=ac.createGain();
   src.buffer=s.buffer;
   if(s.loop){src.loop=true;src.loopStart=s.clip;src.loopEnd=s.loopEnd}
   const loud=mode==='endless'?.23:.76;
   const ramp=Math.min(begin===s.t?.44:.045,span*.28);
   env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(loud,at+ramp);
   env.gain.setValueAtTime(loud,at+span-Math.min(.74,span*.32));env.gain.linearRampToValueAtTime(0,at+span);
   src.connect(env).connect(deckGain);voices.add(src);
   src.onended=()=>{voices.delete(src);src.disconnect();env.disconnect()};
   const offset=s.loop?(begin-s.t)%(s.loopEnd-s.clip):begin-s.t;
   src.start(at,s.clip+offset,span);
  }
  if(!practice&&mode==='punch')for(const s of segments){
   if(scheduled.has(s)||s.end<=pos||s.t>pos+6)continue;
   scheduled.add(s);
   const src=ac.createBufferSource(),envelope=ac.createGain(),begin=Math.max(pos,s.t);
   src.buffer=audio.get(s.track);
   const at=start+begin,cut=start+s.end,span=cut-at;
   const v=envelope.gain;
   v.setValueAtTime(0,at);v.linearRampToValueAtTime(1,at+Math.min(.006,span/4));
   const dip=Math.min(span*.5,s.dt*.31);
   v.setValueAtTime(1,cut-dip);v.linearRampToValueAtTime(.035,cut-dip*.35);
   v.linearRampToValueAtTime(0,cut);
   src.connect(envelope).connect(deckGain);voices.add(src);
   src.onended=()=>{voices.delete(src);src.disconnect();envelope.disconnect()};
   src.start(at,s.from*s.dt+begin-s.t,span);
  }
  for(const cue of cues){
   if(cue.played||cueTime(cue)>pos+.32)continue;
   cue.played=true;
   for(let j=0;j<cue.count;j++){
    const when=start+cueTime(cue)+j*cue.gap;
    if(when<ac.currentTime-.035)continue;
    if(cue.placement){
     const shot=lounge.kit.get('nailgun');
     if(shot){
      const src=ac.createBufferSource();src.buffer=shot;
      voice(src,Math.max(when,ac.currentTime),.46);
     }
    }else if(cue.stroke)soundAt(cue.stroke,when,cue.rate,musicBus);
    else if(course()&&boxing()&&!cue.click&&(!cue.clip||cue.clip==='drop'||cue.clip==='pair')&&lounge.kit.has('throw1')){
     const alt=cue.clip==='pair'||(cue.clip!=='drop'&&(cue.heavy||j%2));
     soundAt(lounge.kit.get(alt?'throw2':'throw1'),when);
    }else if(cue.clip)sample(cue.clip,when,cue.rate||1);
    else if(cue.click)clickTrack(when,cue.accent);
    else if(cue.bell)tone(0,when);
    else if(style==='lofi')sample('air',when,(cue.heavy?.81:1)+j*.095);
    else sample('cue0',when,(cue.heavy?.84:1.06)+j*.11);
   }
  }
 }
 function launchDeck(pos){
  deckGain=ac.createGain();deckGain.gain.value=1;deckGain.connect(musicBus);
  if(practice&&!course())practiceMusic(pos);
  else if(mode==='tidal'&&!practice){
   const src=ac.createBufferSource();src.buffer=audio.get('tidal');
   deckGain.gain.value=.46;src.connect(deckGain);music=src;src.start(start+pos,pos);
  }
  if(mode==='endless'&&!practice){
   const src=ac.createBufferSource();src.buffer=audio.get('ashley');
   src.loop=true;src.loopStart=ashIn;src.loopEnd=ashOut;
   // The uploaded Ashley master is roughly four times louder than the other songs.
   deckGain.gain.value=.275;
   src.connect(deckGain);music=src;
   const seek=pos<ashOut?pos:ashIn+(pos-ashIn)%(ashOut-ashIn);
   src.start(start+pos,seek);
  }
  for(const cue of cues)cue.played=cueTime(cue)<(cue.stroke||cue.placement?pos:pos-.024);
  scheduleDeck(pos);
  deckTimer=setInterval(()=>{if(page==='play')scheduleDeck(Math.max(resumeTime,clock()))},50);
 }
 function stopDeck(){
  clearInterval(deckTimer);scheduled.clear();deckGain?.disconnect();deckGain=null;
 }

// Audio clock and input use the same time base. Ignore duplicate and isolated outlier taps.
 let calibration=null,calBack='lobby';
 const beatSeconds=.625;
 const msLabel=n=>(n>0?'+':'')+n+' ms';
 const quantize=n=>clamp(Math.round(n/5)*5,-160,160);
 function stopCalibration(){
  const c=calibration;
  calibration=null;
  if(!c)return;
  cancelAnimationFrame(c.frame);
  c.audio?.close().catch(()=>{});
 }
 function leaveCalibration(){
  const to=calBack;stopCalibration();
  if(course()&&introCalibration())save(calibratedKey(),true);
  if(to==='run')return play();
  if(to==='tutorial')return play(false,true);
  settings(to);
 }
 function calibrate(to){
  stopCalibration();calBack=to;view('calibrate');
  const state=calibration={edits:offset,samples:new Map(),playing:false};
  if(course())topText.innerHTML=title('Sound and timing');else post(topText,'Sound and timing');
  overlay.innerHTML=`<section class="hs-card hs-cal">
   <h2>${title('Calibrate')}</h2>
   ${course()?`<div class="hs-test-for">${gdText(boxing()?'Cube Break':'Hammer Showdown')}</div>`:''}
   <div class="cal-sub">${titles[mode]}  ·  96 BPM</div>
   <p>${course()?'Listen to two clicks. Then tap eight times as the stars meet.':'Listen for two count-in clicks. Then tap with each of the next eight clicks as the stars meet. Use the same headphones and controls you’ll play with.'}</p>
   <div class="cal-road">${course()?'<i></i><i></i>':'<i>★</i><i>★</i>'}<b>${rewardIcon}</b></div>
   <div class="cal-dots" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
   <div data-cal-status role="status">Tap the button or press Space to begin.</div>
   ${action('check-beat','Start test','hs-go')}
   <label><span>${setting('Hit offset')}</span> <output>${msLabel(offset)}</output><input name="suggestion" type="range" min="-160" max="160" step="5" value="${offset}"></label>
   <div class="hs-levels">${action('cal-skip',introCalibration()?(course()?'Keep offset':'Skip'):'Cancel')}${action('cal-save',to==='tutorial'?'Save and learn':to==='run'?'Save and play':'Save','hs-go')}</div>
  </section>`;
  const slider=$('[name=suggestion]'),btn=$('[data-act=check-beat]'),status=$('[data-cal-status]');
  state.pad=btn;
  function suggest(n){
   state.edits=n;slider.value=n;
   post(slider.previousElementSibling,msLabel(n));
  }
  on(slider,'input',()=>suggest(+slider.value));
  const dots=[...el.querySelectorAll('.cal-dots i')],road=$('.cal-road'),disc=road.querySelector('b');
  const [a,b]=road.querySelectorAll('i');
  function result(){
   state.playing=false;btn.innerHTML=gdText('Try again');slider.disabled=false;
   $('[data-act=cal-save]').disabled=false;
   disc.style.transform='';a.style.transform=b.style.transform='';
   const vals=[...state.samples.values()].sort((a,b)=>a-b);
   const median=v=>(v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2;
   const center=median(vals);
   const stable=vals.filter(v=>Math.abs(v-center)<=60);
   if(stable.length<5){
    post(status,'Too few steady taps. Try again or adjust manually.');return;
   }
   suggest(quantize(median(stable)));
   post(status,stable.length+' steady taps  ·  Suggested '+msLabel(state.edits)+(Math.abs(center)>160?' (limit)':''));
  }
  state.tap=async stamp=>{
   if(state.waiting)return;
   if(state.playing){
    const at=state.audio.currentTime-clamp((performance.now()-stamp)/1000,0,.1);
    const index=Math.round((at-state.start)/beatSeconds);
    if(index<0||index>=8||state.samples.has(index))return;
    const delta=Math.round((at-state.start-index*beatSeconds)*1000);
    if(Math.abs(delta)>265)return;
    state.samples.set(index,delta);dots[index].className='caught';
    post(status,state.samples.size+' taps  ·  '+(Math.abs(delta)<=20?'On beat':Math.abs(delta)+' ms '+(delta>0?'late':'early')));
    return;
   }
   try{
    state.waiting=true;
    const ctx=state.audio??=new AudioContext({latencyHint:'interactive'});
    await ctx.resume();
    if(state!==calibration)return;
    state.samples.clear();dots.forEach(x=>x.className='');
    if(lounge)await lounge.ready;
    if(state!==calibration)return;
    const when=ctx.currentTime+.36;
    state.start=when+2*beatSeconds;state.playing=true;
    slider.disabled=true;$('[data-act=cal-save]').disabled=true;btn.innerHTML=gdText('Tap');
    for(let i=0;i<10;i++){
     const t=when+i*beatSeconds;
     const clip=lounge?.kit.get(i%4===3?'ding':'clickbeat');
     if(clip){
      const src=ctx.createBufferSource(),level=ctx.createGain();
      src.buffer=clip;level.gain.value=gain*fxLevel;
      src.connect(level).connect(ctx.destination);src.start(t);
      continue;
     }
     const osc=ctx.createOscillator(),v=ctx.createGain();
     osc.frequency.value=i<2?520:i%4===2?1140:890;
     v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(.23*gain,t+.006);
     v.gain.exponentialRampToValueAtTime(.0001,t+.094);
     osc.connect(v).connect(ctx.destination);osc.start(t);osc.stop(t+.11);
    }
    const animate=()=>{
     if(calibration!==state)return;
     const pos=(ctx.currentTime-when)/beatSeconds;
     if(pos>9.51)return result();
     const idx=Math.floor(pos)-2,frac=pos-Math.floor(pos),beat=Math.pow(.5+.5*Math.cos(tau*frac),5);
     if(pos<1.95)post(status,pos<1?'Listen  ·  1':'Listen  ·  2');
     else if(!state.samples.size)post(status,'Tap with each click');
     if(idx>=0&&!dots[idx].className)dots[idx].className='heard';
     disc.style.transform='scale('+(quiet?1:1+.21*beat)+')';
     disc.style.filter='brightness('+(1+beat*.9)+')';
     const travel=quiet?40:(1-frac)*41;
     a.style.left=50-travel+'%';b.style.left=50+travel+'%';
     state.frame=requestAnimationFrame(animate);
    };animate();
   }catch{state.playing=false;post(status,'Enable audio to try again, or set the offset manually.')}
   finally{state.waiting=false}
  };
  on(btn,'pointerdown',e=>{if(e.button===0){e.preventDefault();state.tap(e.timeStamp)}});
  on(btn,'click',e=>{if(e.detail===0)state.tap(e.timeStamp)});
  btn.focus({preventScroll:true});
 }
 signal.addEventListener('abort',stopCalibration,{once:true});
 on(window,'blur',()=>{if(calibration?.playing)calibrate(calBack)});


 // Training has its own clock and does not submit a run.
 let trainingBpm=72,trainingBeat=60/trainingBpm,excerpts=[];
 const basicDrills=[
  {title:'Find the beat',wood:0,groups:[[3,[0]],[5,[0]],[7,[0]]],
   hammer:'The claw sets a nail. Tap once when it reaches the gold line.',
   punch:'Listen for the cue. Punch once as the star reaches the ring.'},
  {title:'Quick pairs',wood:1,groups:[[3,[0,.5]],[6,[0,.5]]],
   hammer:'Two close nails need two taps. Try alternating F and J.',
   punch:'Two quick cues mean two punches. Tap once for each ice block.'},
  {title:'Offbeats',wood:2,groups:[[2.5,[0]],[3.5,[0]],[4.5,[0]],[5.5,[0]],[6.5,[0]]],
   hammer:'Count “one and two and”. Hit the nails on “and”, between clicks.',
   punch:'Count “one and two and”. Punch the stars between clicks, on “and”.'},
  {title:'Triplets',wood:3,groups:[[2.5,[0,2/3,4/3]],[5.5,[0,2/3,4/3]]],
   hammer:'Fit three even taps into two beats. Repeat for the next plank.',
   punch:'Three cues mean three punches. Space them evenly over two beats.'},
  {title:'Charge punch',groups:[[4,[0]],[7,[0]]],charge:true,
   punch:'When the countdown says HOLD, press and keep holding. Release on the high chime as the gold shard lands.'}
 ];
 let lesson=null,lessons=[];
 function stageLesson(index,base,retry=false,tooMany=false,previous=null){
  if(lessons[index].beat){
   trainingBeat=lessons[index].beat;trainingBpm=60/trainingBeat;
   segments[0].dt=trainingBeat;
  }
  const step=lessons[index],box=boxing(),dt=trainingBeat,lead=dt*2;
  const targets=[];
  const prior={};for(const key of ['perfect','nice','good','extra','score','miss','best'])prior[key]=tally[key];
  if(course()){
   notes=[];boards=[];cues=[];chartEnd=0;hit=judge=null;burst=[];ashes=[];charging=null;
   const buffer=mode==='fixed'?song:audio.get(step.track||practiceTrack());
   const section=encore.practiceLoop(step,dt,buffer.duration);
   excerpts=[{...section,buffer,t:base,end:base+section.span}];
  }
  const rounds=course()?excerpts[0].rounds:1;
  for(let cycle=0;cycle<rounds;cycle++)for(const [at,pattern] of step.groups){
   const anchor=base+(8*cycle+at)*dt,count=pattern.length;
   if(step.charge){
    targets.push(chargeAt(anchor,dt,dt,chartEnd++,index+1));continue;
   }
   const cue={t:anchor-lead,at:anchor,count,lead,gap:count>1?pattern[1]*dt:0};
   if(box&&mode!=='tidal')cues.push(cue);
   for(const [i,offset] of pattern.entries()){
    const time=anchor+offset*dt;
    const n={t:time,lead,stage:index+1,dt,wood:step.wood,index:i,count,order:chartEnd++};
    if(step.kinds){
     n.wood=step.kinds[i];n.dense=!!(pattern[i+1]-offset<=.26||offset-pattern[i-1]<=.26);
     n.roll=!!(pattern[i+1]-offset<=.13||offset-pattern[i-1]<=.13);
    }
    if(box){
     if(mode==='tidal')cues.push({t:time-lead,at:time,count:1,gap:0,clip:count===2?'pair':'drop'});
     n.cue=cue;n.type=count===1?'star':count===2?'ice':'prism'}
    else if(course())placeNail(n);
    else{
     n.drop=time-lead;
     cues.push({t:n.drop,at:time,count:1,lead,gap:.14,bell:true});
    }
    notes.push(n);targets.push(n);
   }
   if(step.kinds)boards.push(...encore.planksFor(targets.slice(-count)));
   else if(!box)boards.push({from:anchor-.185,to:targets.at(-1).t+.185,wood:step.wood});
  }
  // The click track stays on the quarter note, including the lesson on offbeats.
  const ticks=step.kinds?16:8;
  for(let i=0;i<ticks*rounds;i++){
   const at=base+i*dt*8/ticks;
   cues.push({t:at,at,count:1,gap:0,click:true,accent:course()?i%4===3:i%4===0});
  }
  cues.sort((a,b)=>a.t-b.t);
  lesson={index,base,targets,retry,tooMany,previous,prior,extras:tally.extra,required:Math.ceil(targets.length*2/3)};
  roundStart=base+8*dt*rounds;
  if(!course()&&page==='play')showLesson();
 }
 let demo=null;
 // The demonstration and the audio run on the same clock. Schedule just
 // ahead, cancel queued voices on Ready, Back, close or a new section.
 function previewPattern(slots){
  const cells=[...el.querySelectorAll('.hs-example i')];
  const times=slots.map(n=>n.t-slots[0].t),span=times.at(-1)+1.1;
  let cycle=ac.currentTime+.33,index=0;
  const clip=boxing()?clips.get('glass'):knock;
  if(!clip||!cells.length)return;
  demo=()=>{
   const t=ac.currentTime;
   if(t>=cycle+span){cycle+=Math.floor((t-cycle)/span)*span;index=0}
   while(index<times.length&&cycle+times[index]<t+.16){
    const when=cycle+times[index];
    if(when>=t-.02){
     const src=ac.createBufferSource();
     src.buffer=clip;
     voice(src,Math.max(t,when),boxing()?.52:.42);
    }
    index++;
   }
   for(let j=0;j<cells.length;j++){
    const elapsed=t-cycle-times[j],on=elapsed>=0&&elapsed<Math.min(.19,(times[j+1]-times[j])*.86||.19);
    cells[j].classList.toggle('is-hit',on);
   }
  };
  demo();
 }
 function briefLesson(){
  held.clear();stopSong();view('briefing');
  const step=lessons[lesson.index],box=boxing();
  const name=box?'Cube Break':step.mixed?'Mixed':wood[step.wood].name;
  const tip=step[box?'punch':'hammer'];
  const first=lesson.targets[0].t;
  const slots=lesson.targets.filter(n=>n.t<8*trainingBeat);
  const width=slots.at(-1).t-first+(step.charge?trainingBeat:0);
  const row=slots.map(n=>{
   const pct=6+88*(n.t-(n.hold||0)-first+(step.charge?trainingBeat:0))/(width||1);
   return `<i style="left:${pct}%;--width:${n.hold?88*n.hold/width:0}%"></i>`;
  }).join('');
  topText.innerHTML=title('Tutorial');
  overlay.innerHTML=`<section class="hs-card hs-brief" style="--ink:${box?'#68f5ff':wood[step.wood].color}">
   <div class="hs-section-no">${gdText('Part '+(lesson.index+1)+' / '+steps())} <span>${name}</span></div>
   <h2>${title(step.title)}</h2>
   ${lesson.retry?`<div class="hs-retry">${lesson.previous}% · ${lesson.tooMany?'Avoid extra taps.':'Try this part again.'}</div>`:''}
   <p>${tip}</p>
   <div class="hs-example" aria-label="${slots.length} targets per pattern">${row}</div>
   <div class="hs-lesson-keys">${step.charge?'Hold Space and release':box?'Punch':'Strike'} &nbsp; <kbd>Space</kbd> <kbd>F</kbd> <kbd>J</kbd></div>
   <div class="hs-brief-info"><span>${Math.round(roundStart)} sec · ${excerpts[0].rounds} rounds</span><div>${skipHint()}<b>65% to pass</b></div></div>
   ${action('drill',lesson.retry?'Try again':'Ready','hs-go')}
  </section>`;
  $('[data-act=drill]').focus({preventScroll:true});
  previewPattern(slots);
 }
 function startLesson(){
  if(!lesson||!practice||!course())return;
  void ac.resume().catch(()=>{});
  demo=null;stopSong();held.clear();resumeTime=0;lastBuzz=-10;start=ac.currentTime+.95;
  launchDeck(0);view('play');showLesson();lastPaint=-1;
 }
 function showLesson(){
  $('.hs-lesson')?.remove();
  const step=lessons[lesson.index],box=boxing();
  const tip=course()&&lesson.retry?lesson.previous+'% · '+(lesson.tooMany?'Avoid extra taps. ': 'Try again. ')+step[box?'punch':'hammer']:(lesson.tooMany?'Avoid extra taps. ':lesson.retry?`Land ${lesson.required} of ${lesson.targets.length}. `:``)+step[box?'punch':'hammer'];
  if(course())topText.innerHTML=gdText('Tutorial','gold');
  else post(topText,'Practice · '+trainingBpm+' BPM');
  el.insertAdjacentHTML('beforeend',`<section class="hs-lesson" role="status">
    <div><b>${course()?gdText((lesson.retry?'Retry ':'')+(lesson.index+1)+' / '+steps(),'gold'):(lesson.retry?'Retry ':'')+(lesson.index+1)+' / '+steps()}</b><strong>${title(step.title)}</strong>
    <span class="hs-pulse" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>
    <p>${box||!encore||step.mixed?'':`<b style="color:${wood[step.wood].color}">${wood[step.wood].name} · </b>`}${tip}</p></section>`);
  lesson.pips=[...el.querySelectorAll('.hs-pulse i')];
 }
 function report(){
  const diff=k=>tally[k]-lesson.prior[k],good=diff('good');
  return {key:lessons[lesson.index].key,good,perfect:diff('perfect'),nice:diff('nice'),
   extra:diff('extra'),miss:lesson.targets.length-good};
 }
 function practiceHud(t){
  const {targets,base,index,pips,required}=lesson,beat=(t-base)/trainingBeat;
  const done=targets.reduce((sum,k)=>sum+(k.ok?1:0),0);
  const percent=course()?encore.markLesson(report()):0;
  const count=targets.filter(n=>n.done).length;
  const live=count&&course()?encore.markLesson({...report(),miss:count-done}):0;
  const before=targets[0].t-(targets[0].hold||0)-t;
  post(hudNodes.tip,course()&&before>.22?'Ready  ·  '+Math.ceil(before/trainingBeat):
   done+' / '+targets.length+' hits'+(course()?' · '+live+'%':''));
  if(course()&&hudNodes.time)post(hudNodes.time,durationText(Math.max(0,Math.ceil(roundStart-t))));
  const met=course()?percent>=encore.minimum:done>=required&&tally.extra-lesson.extras<=2;
  if(met!==lesson.met||hudNodes.tip.dataset.passed==null){
   lesson.met=met;hudNodes.tip.dataset.passed=String(met);
  }
  if(pips){
   const current=Math.floor(Math.max(beat,0)*(lessons[index].kinds?2:1))%4;
   if(lesson.lastPulse!==current){pips.forEach((n,i)=>n.classList.toggle('lit',i===current));lesson.lastPulse=current}
  }
  return (index+clamp((t-base)/(roundStart-base)))/steps();
 }
 function extendLesson(t){
  if(!lesson||drillReady)return;
  if(t>=roundStart-(course()?0:.34)){
   const {targets,index,extras,required}=lesson;
   const mark=course()?report():null,accuracy=mark?encore.markLesson(mark):null;
   const won=mark?accuracy>=encore.minimum:targets.filter(k=>k.ok).length>=required&&tally.extra-extras<=2;
   if(won&&mark)checks.push(mark);
   if(won&&index===steps()-1){drillReady=roundStart;return}
   const tooMany=tally.extra-extras>2;
   if(course()){
    if(!won){
     Object.assign(tally,lesson.prior);tally.combo=0;
    }
    stageLesson(index+(won?1:0),0,!won,tooMany,accuracy);
    briefLesson();return;
   }
   stageLesson(index+(won?1:0),roundStart,!won,tooMany,accuracy);
  }
  while(notes[0]?.t<t-2)notes.shift();
  while(boards[0]?.to<t-2)boards.shift();
  while(cues[0]?.at<t-2)cues.shift();
 }
 function practiceMusic(pos){
  const src=ac.createBufferSource();
  src.buffer=audio.get('velvet');src.loop=true;src.loopStart=0;src.loopEnd=32*60/80;
  src.playbackRate.value=trainingBpm/80;deckGain.gain.value=.6;
  src.connect(deckGain);music=src;
  src.start(start+pos,(pos*src.playbackRate.value)%src.loopEnd);
 }
 function clickTrack(when,strong){
  const clip=lounge?.kit.get(strong?'ding':'clickbeat');
  if(clip)return soundAt(clip,when);
  const oscillator=ac.createOscillator();oscillator.type='sine';
  oscillator.frequency.value=strong?1020:715;
  voice(oscillator,Math.max(when,ac.currentTime),strong?.125:.087,.08);
 }
 function learned(){
  stopSong();held.clear();
  if(!bonus[mode])save(learnKey(),true);
  view('learned');
  const aim=mode==='tidal'?'Ice comes in quick pairs. When the wave covers the objects, repeat the bar you just played.':boxing()?'The ring disappears. Punch as each object drops to glove height.':'The gold guide disappears. Tap as each nail reaches the hammer face.';
  overlay.innerHTML=`<section class="hs-card"><h2>${title('Ready to play!')}</h2>
   <div class="hs-grades"><span>${tally.perfect} perfect</span><span>${tally.good} hits</span><span>${steps()} / ${steps()} steps</span></div>
   ${boxing()||!encore?'':`<b>${gdText('Patterns learned')}</b>${menu().woodGuide(true)}`}
   ${recap()}
   <p>${aim} Only consecutive perfect hits build a combo.</p>
   <p>${timed()?'Finish the song with '+levelRules[mode].pass+'% accuracy to clear.':'Early and late hits cost 0.1 heart. A miss costs half a heart.'}</p>
   ${action('begin','Start game','hs-go')}<div class="hs-levels">${action('practice','Practice again')}${action('lobby',hasPicker()?'Levels':'Main menu')}</div></section>`;
  if(bonus[mode]){
   const btn=$('[data-act=begin]'),snapshot={op:'hammer-course',mode,sections:checks};
   const complete=async()=>{
    btn.disabled=true;btn.innerHTML=gdText('Saving');
    try{
     const result=await studio(snapshot,signal);
     learnedParts=[...new Set([...learnedParts,...result.hammerLearned])];
     btn.dataset.act='begin';btn.onclick=null;btn.innerHTML=gdText('Start game');
    }catch{
     btn.dataset.act='save-course';btn.onclick=e=>{e.stopPropagation();complete()};btn.innerHTML=gdText('Retry saving');
    }finally{btn.disabled=false}
   };
   void complete();
  }
 }


 const clock=()=>ac?ac.currentTime-start:0;
 function stopSong(){
  stopDeck();
  if(music){try{music.stop()}catch{}music.disconnect();music=null}
  for(const n of voices)try{n.stop()}catch{}
  voices.clear();
 }
 const voices=new Set();
 function soundAt(buffer,when,rate=1,bus=effects){
  if(!buffer)return;
  const src=ac.createBufferSource();src.buffer=buffer;src.playbackRate.value=rate;
  src.connect(bus);voices.add(src);
  src.onended=()=>{voices.delete(src);src.disconnect()};
  src.start(Math.max(ac.currentTime,when));
 }
 function voice(src,when,level,seconds){
  const volume=ac.createGain();
  volume.gain.value=level;
  src.connect(volume).connect(effects);
  voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();volume.disconnect()};
  if(seconds){
   volume.gain.setValueAtTime(.001,when);volume.gain.linearRampToValueAtTime(level,when+.008);
   volume.gain.exponentialRampToValueAtTime(.001,when+seconds);
  }
  src.start(when);if(seconds)src.stop(when+seconds+.01);
 }
 function tone(i,when=ac.currentTime){
  const s=ac.createOscillator();s.type='triangle';s.frequency.value=[523.25,659.25,784,1046.5][i];
  voice(s,Math.max(when,ac.currentTime),.22,.31);
 }
 function noise(rate,level,when){
  const b=ac.createBufferSource();b.buffer=knock;b.playbackRate.value=rate;
  voice(b,Math.max(when,ac.currentTime),level);
 }
 // Keep audio and animation on the same transport. The song's beat
 // positions are absolute so neither tempo nor the frame rate can drift.
 function prepareBonus(track){
  const dt=60/track.bpm;
  for(const section of track.phrases){
   for(const beat of section.beats){
    const t=track.phase+beat*dt;
    const prior=notes.at(-1),gap=t-(prior?.t??-10);
    if(gap<=.22)prior.dense=true;
    if(gap<=.115)prior.roll=true;
    notes.push({t,wood:section.kind,dense:gap<=.22,roll:gap<=.115});
   }
  }
  boards=encore.planksFor(notes);
  chartEnd=Math.min(audio.get(recording(mode)).duration,track.duration);
 }
 function prepare(){
  analysis=timingLog();
  tally={score:0,good:0,perfect:0,nice:0,combo:0,best:0,miss:0,extra:0,hp:timed()||practice?null:5};
  notes=[];boards=[];cues=[];cueIndex=0;settled=false;roundStart=0;chartEnd=0;resumeTime=0;hit=judge=null;swingTime=-10;ashes=[];pulse=null;
  drillReady=0;burst=[];lesson=null;charging=null;segments=[];
  if(practice){
   const grid=course()?encore.sampleGrid(mode,bonus[mode],style):{bpm:72};
   trainingBpm=grid.bpm;trainingBeat=60/trainingBpm;excerpts=[];checks=[];
   segments=[{i:0,t:0,end:Infinity,dt:trainingBeat,beats:32,track:'practice'}];
   lessons=boxing()?basicDrills:encore?encore.hammerLessons(mode,bonus[mode]):basicDrills.slice(0,4);
   if(bonus[mode])lessons=encore.songCourse(mode,bonus[mode],lessons,learnedParts);
   else if(course()&&mode==='punch')lessons=lessons.map((step,i)=>{
    const mix=playlists[style],track=mix[style==='funk'&&step.charge?1:i%mix.length];
    const sourceBeat=60/bank.tracks[track].bpm;
    // Rotate through the selected set. Later lessons use a new phrase even on a short loop.
    const clip=sourceBeat*(i*8%bank.tracks[track].beats);
    return {...step,track,beat:sourceBeat*grid.stride,clip};
   });
   else if(course())lessons=lessons.map((step,i)=>({...step,clip:grid.phase+grid.bars[i%grid.bars.length]*trainingBeat/grid.stride}));
   stageLesson(0,0);
  }else if(bonus[mode])prepareBonus(bonus[mode]);
  else if(mode==='tidal')waveNotes();
  else if(timed()){
   const timeline=mode==='hell'?hellChart:chart;
   timeline.forEach((t,i)=>{
    const gap=Math.min(t-(timeline[i-1]??-10),(timeline[i+1]??Infinity)-t);
    notes.push({t,drop:t-2,wood:encore?encore.challengeWood(mode,t):2,dense:gap<.19,roll:gap<.09});
   });
   if(encore)boards=encore.planksFor(notes);
   else{
    // All boards share the same wood in the song chart. Long runs get one strip.
    let first=-1,prev=0;
    for(let i=0;i<notes.length;i++){
     const n=notes[i];
     if(first<0||n.t-prev>.56){
      first=n.t;boards.push({from:first-.35,to:first+.35,wood:2});
     }
     boards.at(-1).to=n.t+.29;prev=n.t;
    }
   }
   chartEnd=mode==='hell'?audio.get('hell').duration:song.duration;
  }else resetDeck();
  if(course()&&!practice&&timed()&&!boxing())for(const n of notes)placeNail(n);
  scoreboard();
 }
 async function play(resume=false,lesson=false,range=null){
  if(!resume&&!lesson&&course()&&required())return enterPlay(true);
  if(failed){preload();return}
  if(!ready||page==='loading')return;
  if(!resume){stopSong();setTraining(lesson);loadTiming();focusLoop=range}
  const id=++runId;
  const recordKey=mode==='tidal'?difficulty:mode;
  const gold=course()&&hasPicker()&&!practice&&(highs[recordKey]?.accuracy??(bonus[mode]?personal:levelBests)[recordKey])===100;
  view('loading');overlay.innerHTML=course()?`<div role="status" class="hs-loading"><i></i>${gdText('Loading','gold')}<b class="hs-beatline" data-gold="${gold}"><i></i></b></div>`:'<div class="hs-load">Getting the stage ready…</div>';
  try{
   openAudio();
   await ac.resume();
   if(lounge)await lounge.ready;
   if(!song||!knock||!wrong)[song,knock,wrong]=await Promise.all([songData,knockData,missData].map(b=>ac.decodeAudioData(b.slice(0))));
   if(mode==='punch')for(let i=0;i<4;i++)scene(i);
   if(practice&&bonus[mode]){
    await Promise.all([jackets(),loadDeck()]);
   }
   else if(!practice&&bonus[mode])await Promise.all([loadDeck(),scenes.prepare(bonus[mode].slot)]);
   else if(practice||mode!=='fixed')await loadDeck();
   if(id!==runId||signal.aborted)return;
   if(!resume)runKey=(practice||focusLoop)?null:(await studio({op:'start',mode,difficulty,chartRevision:bonus[mode]?2:undefined,hellRevision:mode==='hell'?hellRevision:undefined,waveRevision:mode==='tidal'?waveRevision:undefined},signal)).id;
   if(signal.aborted||id!==runId)return;
   stopSong();held.clear();
   if(!resume)prepare();
   if(!resume&&practice&&course())return briefLesson();
   if(!resume&&focusLoop){
    notes=notes.filter(n=>n.t>=focusLoop.begin&&n.t<focusLoop.begin+10);
    if(!notes.length)throw Error('Practice section unavailable');
    resumeTime=focusLoop.start;
   }
   const pos=resumeTime;
   const when=ac.currentTime+(resume?1.02:focusLoop?.48:.12);
   start=when-pos;lastBuzz=-10;
   if(!boxing()&&timed()&&!practice){
    music=ac.createBufferSource();music.buffer=mode==='fixed'?song:audio.get(recording(mode));
    music.connect(musicBus);
    music.start(when,Math.min(pos,music.buffer.duration),Math.max(0,chartEnd-pos));
    if(course())launchDeck(pos);
   }else launchDeck(pos);
   if(resume)for(const dt of [1,.5])noise(1.28,.22,when-dt);
   view('play');lastPaint=-1;
   if(!practice&&fxLevel&&gain)Object.keys(resultLevels).forEach(fetchResult);
   if(practice)showLesson();
  }catch(err){
   if(signal.aborted||id!==runId)return;
   console.warn('Stage audio',err);failed=true;ready=false;loadError='Audio could not start. Try again with sound enabled.';lobby();
  }
 }
 const transport=()=>page==='play'?Math.max(clock(),resumeTime):resumeTime;
 // Give rapid rolls a clean attack without piling up half-second tails.
 let lastKnock;
 function driveNail(n){
  const at=ac.currentTime,rate=wood[n.wood].rate*(1+Math.sin(n.t*38)*.018);
  if(practice||mode!=='hell'&&!bonus[mode]){soundAt(knock,at,rate);return}
  if(lastKnock&&lastKnock.until>at){
   const gain=lastKnock.gain;
   gain.cancelScheduledValues(at);gain.setTargetAtTime(0,at,.002);
  }
  const src=ac.createBufferSource(),vol=ac.createGain(),gain=vol.gain;
  const end=at+(n.roll?.084:n.dense?.123:.196);
  src.buffer=knock;src.playbackRate.value=rate;
  gain.setValueAtTime(n.roll?.81:.95,at);
  gain.setTargetAtTime(0,at+.033,(end-at-.033)/5);
  src.connect(vol).connect(effects);voices.add(src);
  src.onended=()=>{voices.delete(src);src.disconnect();vol.disconnect()};
  src.start(at);src.stop(end);lastKnock={gain,until:end};
 }
 function judgeHit(n,t,dt){
  if(n.done)return;
  n.done=true;n.ok=true;n.hit=t;
  analysis.record(n.t,dt,{hold:!!n.hold,release:!!n.badRelease});
  delete rail.dataset.hold;feedback(Math.round(dt*1000),timingGrade(dt));
  const grade=timingGrade(dt),perfect=grade==='Perfect',nice=grade==='Nice';
  n.nice=nice;n.grade=grade;
  if(nice)tally.nice++;
  tally.good++;tally.combo=perfect?tally.combo+1:0;
  if(mode==='endless'&&!practice){
   const material=wood.find(w=>w.unlock===tally.good);
   if(material)tally.unlocked={material,t};
  }
  if(perfect){tally.perfect++;tally.best=Math.max(tally.best,tally.combo)}
  else loseHealth(1);
  tally.score+=perfect?100+Math.min(30,tally.combo-1)*2:nice?40:65;
  judge={t,label:grade+'!',timing:dt<0?'Early':'Late',combo:tally.combo};
  if(!boxing()){
   const fast=n.dense||mode==='endless'&&n.wood!==0;
   hit={t,fast,n,lift:(fast?.48:.76)*(course()?(perfect?1.08:nice?.76:.9):1)};swingTime=t;
   driveNail(n);
   const count=course()?(perfect?fast?7:12:nice?3:6):fast?4:7;
   if(!quiet)for(let i=0;i<count;i++){
    const vx=(Math.random()-.5)*(course()&&perfect?570:420);
    ashes.push({t:t+.022,vx,vy:-65-Math.random()*(course()&&nice?128:285),a:i+Math.random()*3,
     icon:course()&&(perfect?['flashStar','p27','star','p19'][i%4]:nice?'p70':null)});
   }
   if(ashes.length>36)ashes.splice(0,ashes.length-36);
  }else{hit={t,n};impact(n,t)}
  scoreboard();
  if(tally.hp===0)finish();
 }
 function loseHealth(tenths){
  if(tally.hp===null)return;
  tally.hp=Math.max(0,Math.round(tally.hp*10)-tenths)/10;
  tally.hurt=clock();
 }
 let lastBuzz=-10;
 function miss(n,t,extra=false){
  if(n){n.done=true;n.missed=t;analysis.record(n.t,0,{miss:true,hold:!!n.hold,release:!!n.badRelease})}
  delete rail.dataset.hold;feedback(0,extra?'Extra':'Miss');
  if(extra)tally.extra++;else tally.miss++;
  tally.combo=0;
  loseHealth(5);
  judge={t,label:extra?'Off beat':'Miss',color:'#ff9689'};scoreboard();
  if(tally.hp===0)return finish();
  if(mode!=='hell'&&t-lastBuzz>(bonus[mode]?.45:.21)){
   soundAt(wrong,ac.currentTime,1.12);
   lastBuzz=t;
  }
 }
 // Judge against the physical down/up time on the same clock as the audio.
 // Give the browser one short queue allowance before marking a frame miss.
 const queueSlack=.105;
 function eventClock(now,stamp){
  return inputTime(now,stamp,performance.now(),performance.timeOrigin,queueSlack);
 }
 function strike(key,stamp){
  if(page!=='play'||clock()<resumeTime||held.has(key)||drillReady)return;
  held.add(key);
  // Use the input timestamp if a delayed paint queued this event.
  const now=clock(),t=now-offset*.001,eventTime=eventClock(now,stamp);
  const target=eventTime-offset*.001;
  const priorMiss=tally.miss;
  update(eventTime,true);
  if(page!=='play')return;
  // Each independent down event consumes at most one note. Never score in the frame loop.
  let n=null,best=Infinity;
  for(const item of notes){
   if(item.done||charging?.n===item||item.hold&&charging)continue;
   const dt=Math.abs(item.t-(item.hold||0)-target);
   // Match the closest target. Equal offsets keep the earlier note.
   if(timingGrade(dt)!=='Miss'&&dt<best){n=item;best=dt}
  }
  if(!n){
   if(charging||tally.miss!==priorMiss)return;
   if(boxing())hit={t,n:null};
   else{hit={t,fast:false,n:null,lift:.65};if(mode!=='hell')noise(.78,.24,ac.currentTime+.025)}
   if(t>(notes[0]?.t??0)-.38&&notes.some(k=>!k.done))miss(null,t,true);
   return;
  }
  if(n.hold){
   charging={n,key,error:target-(n.t-n.hold)};
   return;
  }
  judgeHit(n,t,target-n.t);
 }
 function releaseKey(key,stamp,cancelled=false){
  held.delete(key);
  if(page!=='play'||!charging||charging.key!==key)return;
  const {n,error}=charging;charging=null;
  const now=clock(),t=now-offset*.001,dt=eventClock(now,stamp)-offset*.001-n.t;
  n.badRelease=timingGrade(dt)!=='Perfect';
  if(cancelled||timingGrade(dt)==='Miss')miss(n,t);
  else judgeHit(n,t,Math.abs(error)>Math.abs(dt)?error:dt);
 }
 function update(t,fromInput=false){
  if(settled||page!=='play'||t<resumeTime)return;
  if(practice){
   if(drillReady){if(t>=drillReady)learned();return}
   extendLesson(t);if(page!=='play')return;
  }else if(!timed())extend(t);
  const corrected=t-offset*.001;
  for(const n of notes){
   if(n.done)continue;
   const target=charging?.n===n?n.t:n.t-(n.hold||0);
   if(target>Math.max(t+.015,corrected))continue;
   if(corrected>=target&&timingGrade(Math.max(0,corrected-target-(fromInput?0:queueSlack)))==='Miss'){
    if(charging?.n===n){n.badRelease=true;charging=null}
    miss(n,corrected);if(settled)return
   }
  }
  if(!practice&&timed()){
   if(focusLoop){
    post(hudNodes.time,durationText(Math.ceil(Math.max(0,focusLoop.end-t))));
    if(t>=focusLoop.end&&corrected>=focusLoop.end)return finish();
    return;
   }
   post(hudNodes.time,durationText(Math.ceil(Math.max(0,chartEnd-t))));
   if(t>=chartEnd+.02&&corrected>=chartEnd+.02)finish();
  }
 }
 function back(){
  if(page==='skip')return keepTutorial();
  if(page==='outro')return;
  if(dismissRanks)return dismissRanks();
  if(page==='briefing')return hasPicker()?returnToLevel():lobby();
  if(page==='calibrate'){stopCalibration();return introCalibration()?lobby():settings(calBack)}
  if(page==='catalog'){
   if(picker?.state().selected)return picker.collapse();
   hammerHome=true;mode=boxing()?'tidal':'fixed';lobby(false);$('[data-act=songs]')?.focus({preventScroll:true});return;
  }
  if((page==='done'||page==='learned')&&hasPicker())return returnToLevel();
  if(page==='songs'){hammerHome=true;lobby(false);$('.hs-mode [data-act='+picking+']')?.focus({preventScroll:true});return}
  if(page==='lobby'&&encore&&!hammerHome){
   if(boxing()){hammerHome=true;mode='tidal';lobby(false);return}
   if(mode==='endless'){hammerHome=true;lobby(false);$('[data-act=endless]')?.focus();return}
   return songMenu(bonus[mode]?'songs':'challenges');
  }
  if(page==='lobby'){el.close();return}
  if(page==='settings'){
   const target=$('.hs-card')?.dataset.return;
   if(target==='pause')paused();else if(target==='songs')songMenu(picking);else lobby();
   return;
  }
  if(page==='play'){pause();return}
  if(page==='pause'){requestExit();return}
  if(page==='confirm'){paused();return}
  runId++;lobby();
 }
 on(el,'cancel',e=>{e.preventDefault();back()});
 for(const type of ['pointerdown','keydown'])on(el,type,e=>{if(!e.target.closest('[data-sound]'))lounge?.unlock()},true);
 on(el,'pointerover',e=>{
  const button=e.target.closest('button');
  if(lounge&&e.pointerType==='mouse'&&button&&!button.disabled&&!button.contains(e.relatedTarget)&&
    button.closest('.hs-jukebox,.hs-selection,.hs-list,.hs-chart-sheet'))void lounge.tap('hover');
 },true);
 on(el,'click',e=>{
  if(page==='outro'){e.preventDefault();e.stopImmediatePropagation();return}
  const button=e.target.closest('button');
  if(!lounge||!button||button.disabled||button.matches('[data-strike],[data-act=check-beat]'))return;
  void lounge.tap(['play','begin','drill','restart'].includes(button.dataset.act)?'accept':'click');
 },true);
 on(el,'click',e=>{
  if(e.target.closest('[data-points-board]'))return pointsBoard();
  if(e.target.closest('[data-sound]'))return lounge?.toggle();
  const key=e.target.closest('[data-act]')?.dataset.act;if(!key)return;
  if(key==='ask-skip')return askSkip();
  if(key==='keep-tutorial')return keepTutorial();
  if(key==='skip-tutorial')return skipTutorial();
  if(['back','done'].includes(key))return back();
  if(key==='focus-loop'&&page==='done'&&timed()){
   const range=practiceRange(notes,Number(e.target.closest('[data-index]').dataset.index),chartEnd);
   if(range)return play(false,false,range);
   return;
  }
  if(key==='retry-focus'&&page==='done'&&focusLoop)return play(false,false,focusLoop);
  if(key==='apply-offset'&&['done','learned'].includes(page)){
   const btn=e.target.closest('button');
   if(btn.dataset.restore){
    offset=Number(btn.dataset.restore);delete btn.dataset.restore;
    btn.textContent='Restored '+signedMs(offset);btn.disabled=true;
   }else{
    btn.dataset.restore=String(offset);offset=analysis.summary(offset).suggested;
    btn.textContent='Saved '+signedMs(offset)+' · Undo';
   }
   save(timingKey(),offset);return;
  }
  if(key==='calibrate')return calibrate($('.hs-card').dataset.return);
  if(key==='reset-offset'){offset=0;save(timingKey(),0);return settings($('.hs-card').dataset.return)}
  if(key==='cal-save'||key==='cal-skip'){
   if(key==='cal-save'){offset=calibration.edits;save(timingKey(),offset);if(course())save(calibratedKey(),true)}
   return leaveCalibration();
  }
  if(key==='settings'||key==='options')return settings(page);
  if(key==='lobby'){
   if((page==='done'||page==='learned')&&hasPicker())return returnToLevel();
   if(page==='pause')return requestExit();
   if(page==='done')hammerHome=true;
   return lobby();
  }
  if(key==='stay')return paused();
  if(key==='exit-run'&&page==='confirm'){
   if(el.dataset.exitIntent==='restart')return play(false,practice);
   runId++;if(hasPicker())return returnToLevel();hammerHome=true;return lobby();
  }
  if(key==='pause')return pause();
  if(key==='lofi'||key==='funk'){style=key;save('mix',style);return selectLobbyTab(key,e.detail===0)}
  if(key==='resume')return play(true);
  if(key==='practice')return enterPlay(true);
  if(key==='drill'&&page==='briefing')return startLesson();
  if(key==='begin'){
   if(course()&&(page!=='learned'||required()))return;
   if(!course())save(learnKey(),true);return play();
  }
  if(key==='play'&&bonus[mode]&&!available.has(recording(mode)))return prepareTrack(mode);
  if(key==='play')return enterPlay(required());
  if(key==='restart')return page==='pause'?requestExit(true):play(false,practice);
  if(difficulties.includes(key)){
   difficulty=key;rememberPicks();
   for(const b of el.querySelectorAll('.hs-difficulties button'))b.setAttribute('aria-pressed',String(b.dataset.act===key));
   showScores();return;
  }
  if(key==='songs'||key==='challenges')return songMenu(key);
  if(key==='hell'&&!boarded)return;
  if(['fixed','hell','tidal','endless','punch','hammer','punch-loop'].includes(key)){
   hammerHome=key==='hammer'||key==='punch';
   mode=key==='hammer'?'fixed':key==='punch'?'tidal':key==='punch-loop'?'punch':key;
   if(course())loadTiming();
   selectLobbyTab(key,e.detail===0);
  }
 });
 on(el,'pointerdown',e=>{
  if(page!=='play'||e.button!==0||e.target.closest('[data-act]'))return;
  e.preventDefault();
  // Capture may already have ended when a delayed touch reaches the main thread.
  try{el.setPointerCapture(e.pointerId)}catch{}
  const key='p'+e.pointerId;
  if(held.has(key))releaseKey(key,e.timeStamp,true);
  strike(key,e.timeStamp);
 },true);
 // A child losing implicit capture isn't a release. Observe the actual end
 // even if the finger leaves the canvas or the strike label changes.
 for(const k of ['pointerup','pointercancel','lostpointercapture'])on(window,k,e=>{
  const key='p'+e.pointerId;
  if(!held.has(key)||k==='lostpointercapture'&&e.target!==el)return;
  if(k!=='pointerup'&&charging?.key===key){pause();return}
  releaseKey(key,e.timeStamp,k!=='pointerup');
 },true);
 on(window,'keydown',e=>{
  if(!el.open||page!=='play'&&!el.contains(e.target))return;
  if(e.ctrlKey||e.altKey||e.metaKey||!e.target?.closest)return;
  const k=e.code;
  if(practice&&['play','briefing','pause','skip'].includes(page)&&(k==='KeyT'||e.key==='t'||e.key==='T')){
   e.preventDefault();e.stopPropagation();if(!e.repeat)askSkip();return;
  }
  if(k==='Escape'){
   e.preventDefault();e.stopPropagation();if(!e.repeat)back();return;
  }
  if(page==='calibrate'&&['Space','KeyD','KeyF','KeyJ','KeyK','Enter'].includes(k)){
   if(e.target.closest('button:not([data-act=check-beat]),input')&&['Enter','Space'].includes(k))return;
   e.preventDefault();e.stopPropagation();if(!e.repeat)calibration.tap(e.timeStamp);return;
  }
  if(e.target.closest('[data-act=ask-skip]')&&(k==='Space'||k==='Enter'))return;
  if(page==='briefing'&&(k==='Enter'||k==='Space')&&!e.target.closest('[data-act=back]')){
   e.preventDefault();e.stopPropagation();if(!e.repeat)$('[data-act=drill]')?.click();return;
  }
  if(page==='pause'&&k==='Space'&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)play(true);return}
  if(page!=='play')return;
  if(k==='KeyP'){e.preventDefault();if(!e.repeat)pause();return}
  const pad=['KeyD','KeyF','KeyJ','KeyK'].indexOf(k);
  if(pad<0&&k!=='Space'&&k!=='Enter')return;
  if(e.target.closest?.('[data-act]')&&k==='Enter')return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat){
   if(held.has(k))releaseKey(k,e.timeStamp,true);
   strike(k,e.timeStamp);
  }
 },true);
 on(window,'keyup',e=>releaseKey(e.code,e.timeStamp),true);
 on(window,'blur',pause);on(doc,'visibilitychange',()=>{if(doc.hidden)pause()});


 // Bake the GD lettering once. Only the bright pass moves during the hit.
 function wordStamps(){
  const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!';
  const widths=[85,80,84,79,76,75,84,85,51,61,82,72,89,77,85,83,85,83,79,81,82,85,90,84,84,76,78,65,77,77,85,75,78,77,72,79,50];
  pics.feedback={};
  const word=(label,light,mid,shade)=>{
   const ids=Array.from(label,k=>letters.indexOf(k));
   const width=ids.reduce((w,i)=>w+(i<0?34:widths[i]-5),6);
   const stamp=bitmap(width,96,g=>{
    let x=0;
    for(const i of ids){
     if(i<0){x+=34;continue}
     g.drawImage(pics.gdGold,i%8*94,Math.floor(i/8)*92,widths[i],92,x,0,widths[i],92);
     x+=widths[i]-5;
    }
    const mask=g.getImageData(0,0,width,96),pixels=mask.data;
    for(let i=0;i<pixels.length;i+=4)pixels[i+3]*=clamp((pixels[i]-55)/155);
    const ink=bitmap(width,96,h=>{
     h.putImageData(mask,0,0);h.globalCompositeOperation='source-in';
     const fill=h.createLinearGradient(0,10,0,84);
     for(const [p,color] of [[0,'white'],[.26,light],[.51,light],[.52,mid],[.87,shade],[1,light]])fill.addColorStop(p,color);
     h.fillStyle=fill;h.fillRect(0,0,width,96);
    });
    g.drawImage(ink,0,0);
    g.globalCompositeOperation='destination-over';g.drawImage(g.canvas,0,4);
   });
   pics.feedback[label]=stamp;
  };
  word('PERFECT!','#fffda0','#ffdf27','#ff8a12');
  word('NICE!','#fff6ff','#ffb3ff','#ec61ff');
  word('GOOD!','#baffef','#47ffd2','#0dc8f4');
  word('MISS','#ffd8b7','#ff817b','#ff335c');
  word('OFF BEAT','#ffc6e4','#ff7396','#ef335d');
  pics.sweep=bitmap(384,100,()=>{});
 }
 function strain(age){
  if(quiet||age<0||age>=.22)return 0;
  return Math.sin(age*tau*9)*(1-age/.22);
 }
 function showJudge(t,x,y){
  if(!judge)return;
  const age=t-judge.t;
  if(age<0||age>.48)return;
  const a=age/.48,combo=judge.combo;
  const nice=judge.label==='Nice!',good=judge.label==='Good!'||nice,milestone=combo>0&&combo%10===0;
  const glyph=pics.feedback[judge.label.toUpperCase()];
  const w=(combo?251:good?172:judge.label==='Miss'?138:220)*(small?.87:1),h=w*glyph.height/glyph.width;
  const pop=quiet?1:1+.16*Math.sin(Math.PI*clamp(age/.147));
  c.save();c.translate(x,y-(quiet?0:a*14));c.scale(pop,pop);
  if(nice)c.rotate(strain(age)*.046);
  c.globalAlpha=1-ease((a-.70)/.30);
  if(!quiet&&age<.29){
   const layer=pics.sweep,g=layer.getContext('2d'),dx=-50+(w+100)*age/.29;
   g.clearRect(0,0,layer.width,layer.height);g.drawImage(glyph,0,0,w,h);
   const band=g.createLinearGradient(dx-27,0,dx+28,h*.58);
   band.addColorStop(0,'#fff0');band.addColorStop(.5,'#fffffac4');band.addColorStop(1,'#fff0');
   g.globalCompositeOperation='source-atop';g.fillStyle=band;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
   c.drawImage(layer,0,0,w,h,-w/2,-h/2,w,h);
  }else c.drawImage(glyph,-w/2,-h/2,w,h);
  if(combo){
   const count=combo+'×',width=22*count.length+39,center=-width/2;
   rect(center,-63,30,30,'#082959',6,milestone?'#57fff1':'#ffda56',2);
   c.drawImage(pics.cube,center+3,-60,24,24);
   print(count,center+36,-48,30,milestone?'#76fffb':'#fffacd','#121837','left');
   if(!quiet){
    const star=1+17*Math.sin(Math.PI*clamp(age/.38));
    for(const side of [-1,1])decal('p27',side*(w/2+6+a*14),side*8-10*a,star,star*1.55,age*3);
    if(milestone)decal('p87',-3,-28,156,84,0,.4*(1-a));
   }
  }else{
   const timing=good?judge.timing:'',loss=tally.hp===null?'':good?'−0.1':'−0.5';
   if(timing||loss)print([timing,loss].filter(Boolean).join('  '),0,-43,23,good?'#dbfffe':'#ffb09f');
  }
  c.restore();
 }
 // Effects are restricted to later musical phrases. The chart, audio and hit windows never move.
 function phraseFx(t){
  if(quiet||practice||mode==='fixed'||page==='lobby'||t<18)return null;
  const block=locate(t),beat=(t-block.t)/block.dt;
  const phrase=Math.floor(beat/8)+block.i*3,part=beat%8;
  if(phrase%3===0||part<4)return null;
  const ramp=clamp(.34+(t-18)/105),u=(part-4)/4;
  const pressure=Math.sin(Math.PI*u)**2*ramp;
  const accent=Math.pow(Math.max(0,Math.cos(beat*tau)),4);
  const side=phrase%2?1:-1;
  return {u,side,obscure:t>29&&phrase%3===2,
   pan:side*pressure*Math.sin(tau*u)*31,tilt:side*pressure*.039,
   zoom:pressure*(.071+.032*accent),lift:pressure*accent*8};
 }
 function passObject(fx,x,y){
  if(!fx?.obscure)return;
  // Crystal shutters sweep over the approach path. Keep the final contact area clear.
  const u=fx.side>0?fx.u:1-fx.u,range=screenX+W/scale-x;
  const px=x+range*(.41+.48*u);
  if(px-x<128)return;
  const amount=Math.sin(fx.u*Math.PI)**2;
  c.save();c.translate(px,y);c.rotate(-.16+.28*u);
  c.globalAlpha=.56*amount;
  rect(-30,-335,60,645,'#051535');
  rect(-30,-335,4,645,'#56eaff');rect(26,-335,4,645,'#ffc5ff');
  for(let i=-3;i<=3;i++)decal('tile',0,i*72+(u-.5)*93,49,49,Math.PI/4,.93);
  decal('wheel',0,1,121,121,fx.u*tau);
  decal('prism',0,1,46,46,-fx.u*tau);
  c.restore();
 }


 const tau=2*Math.PI;
 const hammerEdge=new Path2D('M221 206Q240 164 257 145Q290 104 349 102L397 101Q405 102 415 111Q432 123 457 115L472 107L503 107Q509 115 507 149Q507 162 502 163L470 163Q443 151 422 158Q407 160 401 186L403 246L401 290Q402 320 404 347Q407 389 406 426Q404 514 410 625Q411 640 374 641Q339 641 331 630L335 409Q337 318 341 271L339 187Q325 136 303 142Q274 145 230 205Z');
 let c=ctx,W=1280,H=680,scale=1,ox=0,oy=0,backdrop=null,screenX=0,screenY=0,small=false;
 function rect(x,y,w,h,color,r=0,line=null,thick=3){
  c.fillStyle=color;
  if(!r&&!line){c.fillRect(x,y,w,h);return}
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  if(line){c.lineWidth=thick;c.strokeStyle=line;c.stroke()}
 }
 function circle(x,y,r,color,border,line=3){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  if(border){c.lineWidth=line;c.strokeStyle=border;c.stroke()}
 }
 function grad(y,h,a,b){
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;
 }
 function print(str,x,y,size,color='#fff',edge='#152842',align='center'){
  c.textAlign=align;c.textBaseline='middle';
  c.font='400 '+size+'px "Russo One", "Arial Black", sans-serif';c.lineJoin='round';
  if(edge){c.lineWidth=Math.max(3,size/6);c.strokeStyle=edge;c.strokeText(str,x,y+2)}
  c.fillStyle=color;c.fillText(str,x,y);
 }
 function poly(p,color){
  c.fillStyle=color;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
 }
 function layout(){
  const w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio||1,ultraPerformance()?1:lowDetail()?1.25:2,(lowDetail()?1280:1728)/Math.max(w,h));
  const cw=Math.floor(w*ratio),ch=Math.floor(h*ratio);
  if(canvas.width!==cw)canvas.width=cw;
  if(canvas.height!==ch)canvas.height=ch;
  W=canvas.width;H=canvas.height;small=w/h<1.14;
  scale=Math.min(W/(small?860:1280),H/672);
  ox=W/2-(small?565:640)*scale;oy=H/2-335*scale;
  if(small&&page==='lobby')oy=Math.max(40*ratio,H*.32-325*scale);
  screenX=-ox/scale;screenY=-oy/scale;backdrop=null;
 }
 const resize=new ResizeObserver(layout);resize.observe(el);signal.addEventListener('abort',()=>resize.disconnect());
 function prepSprites(){
  // Bake the supplied GD sheet disc and game arrow once, preserving their outlines.
  function yellow(im,box,angle){
   const icon=document.createElement('canvas');icon.width=box[2];icon.height=box[3];
   const g=icon.getContext('2d');
   g.drawImage(im,...box,0,0,icon.width,icon.height);
   const pixels=g.getImageData(0,0,icon.width,icon.height),p=pixels.data;
   for(let i=0;i<p.length;i+=4){
    const min=Math.min(p[i],p[i+1],p[i+2]),max=Math.max(p[i],p[i+1],p[i+2]);
    if(max-min<20)continue;
    p[i]=Math.min(255,max*1.12);p[i+1]=max*(angle?.80:.87);p[i+2]=min*.6;
   }
   g.putImageData(pixels,0,0);return icon;
  }
  pics.gold=yellow(pics.blank,[1190,690,282,282],true);
  pics.pointer=yellow(pics.arrow,[0,0,pics.arrow.width,pics.arrow.height],false);
 }
 function pointer(x,y,down){
  if(!pics.pointer)return;
  c.save();c.translate(x,y);c.rotate(down?-Math.PI/2:Math.PI/2);c.drawImage(pics.pointer,-17,-20,34,40);c.restore();
 }
 function hearts(x,y,total){
  if(!pics.heart||tally.hp===null)return;
  const left=Math.round(10*tally.hp);
  for(let i=0;i<total;i++){
   const f=clamp((left-10*i)/10),px=x+39*i;
   if(f<1){c.globalAlpha=.2;c.drawImage(pics.heart,px,y,34,32);c.globalAlpha=1}
   if(f>0)c.drawImage(pics.heart,0,0,pics.heart.width*f,pics.heart.height,px,y,34*f,32);
  }
  if(left%10)print((left/10).toFixed(1),x+39*total-18,y+44,19,'#fff');

 }
 function paintShelf(x,y,n,seed){
  rect(x-10,y-135,n*56+14,139,grad(y-135,139,'#06203c','#568a9f'),9);
  if(stockReady)for(let i=0;i<n;i++){
   const id=(seed*5+i+Math.floor(i/2)*2)%14,im=pics['b'+id],cx=x+i*56+18;
   const h=93+((id*17+seed*5)%30),w=h*(id===12?.332:id===13?.31:1);
   c.save();c.translate(cx,y-5);
   c.fillStyle='#071432ab';c.beginPath();c.ellipse(0,-1,22,5,0,0,tau);c.fill();
   if(id===13){
    c.scale(w/309,h/983);c.translate(-500,-991);
    const path=new Path2D('M444 14 L554 14 L557 122 L570 246 L567 315 L644 395 L647 461 L638 955 Q636 985 592 986 L402 986 Q360 983 357 952 L351 401 L431 316 L430 233 L444 120Z');
    c.clip(path);c.drawImage(im,0,0);
   }else if(id===12)c.drawImage(im,248,46,202,611,-w/2,-h,w,h);
   else c.drawImage(im,-w/2,-h,w,h);
   c.restore();
  }
  rect(x-11,y-3,n*56+15,15,'#0e2b45',3);rect(x-11,y-4,n*56+15,5,'#b5e7f5',1);
  for(let k=0;k<n;k+=3){rect(x+k*56,y,38,12,'#ffcb52',2);rect(x+k*56+5,y+3,20,2,'#693e12aa')}
 }
 const roll=[],stages=new Map();
 function bitmap(w,h,paint){
  const stamp=document.createElement('canvas');
  stamp.width=w;stamp.height=h;
  const old=c;c=stamp.getContext('2d');
  try{paint(c)}finally{c=old}
  return stamp;
 }
 function prepareArt(){
  const cut=(key,x,y,w,h,a,b)=>bitmap(a,b,g=>{
   g.imageSmoothingQuality='high';g.drawImage(pics[key],x,y,w,h,0,0,a,b);
  });
  pics.mallet=bitmap(740,740,g=>{
   g.lineWidth=8;g.strokeStyle='#142033';g.lineJoin='round';g.stroke(hammerEdge);
   g.clip(hammerEdge);g.drawImage(pics.hammer,0,0);
  });
  pics.glove=cut('gear',48,115,470,812,144,249);
  pics.sneaker=cut('gear',613,238,919,581,200,126);
  pics.jawL=cut('claw',180,941,330,569,132,228);
  pics.jawR=cut('claw',514,941,334,569,134,228);
  pics.piston=bitmap(172,298,g=>{
   g.scale(.4,.4);g.translate(-300,-345);
   g.drawImage(pics.claw,300,345,430,599,300,345,430,599);
   g.drawImage(pics.claw,345,941,333,147,345,941,333,147);
  });
  pics.cable=cut('claw',470,8,84,320,44,100);
  pics.wheel=cut('saw',0,0,pics.saw.width,pics.saw.height,184,184);
  pics.shaft=cut('nail',148,35,54,289,54,289);
  if(course()){
   pics.nailEdge=edge(pics.shaft,20,4);
   pics.hammerEdge=edge(pics.mallet,26,3.5);
  }
  const strip=bitmap(128,160,g=>{
   g.scale(2,2);rect(0,0,64,80,'#091933');
   rect(0,2,64,68,grad(2,68,'#6685a5','#142643'));
   rect(0,18,64,46,grad(18,49,'#10223b','#354d6e'));
   rect(0,19,64,2,'#040a23');rect(0,70,64,2,'#50627d');
   rect(0,77,64,3,'#a6d1df');
   circle(32,42,27,'#456180','#000c27',3);
   circle(32,42,22,'#142b49','#a8c1d2',2);
   circle(1,41,3,'#7592a7');circle(65,41,3,'#7592a7');
  });
  pics.rail=ctx.createPattern(bitmap(128,160,g=>{
   g.scale(2,2);rect(0,0,62,16,'#09152a',4);
   rect(1,0,60,14,grad(0,14,'#85a3bb','#2b4968'),3);
   rect(4,2,54,3,'#c9ebf8',1);rect(7,71,50,3,'#48eaff',1);
  }),'repeat-x');
  for(let i=0;i<24;i++){
   const seg=bitmap(128,160,g=>{
    g.drawImage(strip,0,0);g.scale(2,2);g.translate(32,42);
    g.rotate(-i*tau/72);
    for(let j=0;j<3;j++){g.rotate(tau/3);rect(6,-3,14,6,'#8ba8ba',2)}
    circle(0,0,8,'#d4e8fb','#0d1f38',2);circle(0,0,3,'#5d748f');
   });
   roll[i]=ctx.createPattern(seg,'repeat-x');
  }
  bakePlanks();
  stages.clear();
 }
 function bakePlanks(){
  // The private strip renderer repeats the middle grain at native scale.
  for(let kind=0;kind<wood.length;kind++)for(const parts of encore?[1]:kind===2?[1,2,3,4,5]:wood[kind].unlock?[1,2,3,4]:[1]){
   const w=parts*435;
   pics['plank'+kind+parts]=bitmap(Math.ceil((w+12)*1.5),132,g=>{
    g.scale(1.5,1.5);g.translate(3,-425);boardArt(0,w,kind);
   });
  }
 }
 const conveyorY=506;
 function belt(t,speed){
  if(!pics.rail)return;
  const left=screenX-66,width=W/scale+132;
  const travel=practice||timed()?t*speed:t*(small?393:475)+(t<170/1.3?t*t*.65:170*t-170*170/2.6);
  const shift=travel%64;
  c.save();c.translate(0,conveyorY);c.scale(.5,.5);
  rect(left*2,0,width*2,160,roll[(Math.floor(travel*72/(tau*24))%24+24)%24]);
  c.translate(-shift*2,0);
  rect((left+shift)*2,0,width*2,160,pics.rail);
  c.restore();
 }
 function shop(){
  backdrop=document.createElement('canvas');backdrop.width=W;backdrop.height=H;
  c=backdrop.getContext('2d');c.setTransform(scale,0,0,scale,ox,oy);
  const left=screenX,right=left+W/scale,top=screenY,bottom=top+H/scale;
  rect(left-1,top-1,right-left+2,bottom-top+2,grad(0,610,'#276785','#73dcd9'));
  // The recessed aisles sit behind a glass wall.
  for(let j=-2;j<4;j++){
   const x=4+472*j;rect(x,45,457,384,'#497f9f',10,'#154268',9);
   paintShelf(x+12,213,8,j+4);paintShelf(x+12,357,8,j+7);
   poly([[x,53],[x+181,53],[x+45,360],[x,360]],'#fff9d921');
   poly([[x+210,53],[x+239,53],[x+83,360],[x+54,360]],'#fff9d921');
  }
  rect(left,top,right-left,438-top,'#04153160');
  rect(left,top,right-left,62-top,grad(top,62-top,'#102342','#278ca2'));
  if(top<-112){
   for(let j=0;j<21;j++){
    const height=27+26*(1+Math.cos(j*2.1))+11*Math.sin((j+3)*1.26);
    rect(565+(j-10)*44,16-height,32,height,'#91faff28',8);
   }
   if(page==='play')print('HAMMER SHOWDOWN',565,-116,48,'#ffdb67');
  }
  for(let k=-10;k<26;k++){
   const x=k*83;const col=k%2?'#ff6958':'#fff2c4';
   rect(x,36,83,84,'#0e273e55',23);
   rect(x,8,83,101,col,22);rect(x,2,83,79,col);
   rect(x,70,83,11,'#5e274420');rect(x+8,86,61,6,'#ffffff55',3);
  }
  rect(left,355,right-left,16,'#cfe1ab');rect(left,371,right-left,13,'#253755');
  rect(left,384,right-left,bottom-384,grad(384,250,'#338d97','#102942'));
  for(let i=-16;i<28;i++){
   rect(i*72,384,68,250,'#449295',3);
   rect(i*72+8,385,4,250,'#adf9cd55');
  }
  rect(left,501,right-left,bottom-501,grad(501,208,'#116471','#0d263c'));
  rect(left,503,right-left,83,'#112737');rect(left,507,right-left,8,'#abcbd1');
  for(let i=-12;i<30;i++){
   circle(i*64,547,29,'#56839d','#0a1e35',4);circle(i*64,547,20,'#153558');circle(i*64,547,8,'#b0d4d6');
  }
  rect(left,576,right-left,12,'#1d2439');rect(left,583,right-left,4,'#83c5cb');
  c=ctx;
 }
 const xy=[[32,20,293,65],[30,110,294,59],[44,189,277,58],[36,268,284,70]];
 function board(x,w,k){
  if(w<3)return;
  if(encore){
   const tile=pics['plank'+k+1];
   if(!tile)return;
   // Fixed end caps preserve the bevel and shadow, even on very short
   // joins. Mirror alternate grain strips so adjoining pixels match.
   const cap=Math.min(23,w/2),unit=1.5;
   const blit=(from,len,to,flip=false)=>{
    if(len<=0)return;
    if(flip){c.save();c.translate(2*to+len,0);c.scale(-1,1)}
    c.drawImage(tile,(from+3)*unit,0,len*unit,132,to,425,len+.3,88);
    if(flip)c.restore();
   };
   blit(-3,cap+3,x-3);
   const step=435-2*cap;
   for(let i=0,left=cap;left<w-cap;i++,left+=step){
    const len=Math.min(step,w-left-cap),flip=i%2===1;
    blit(flip?435-cap-len:cap,len,x+left,flip);
   }
   blit(435-cap,cap+9,x+w-cap);
   return;
  }
  const parts=clamp(Math.round(w/435),1,k===2?5:wood[k].unlock?4:1);
  const stamp=pics['plank'+k+parts];
  if(!stamp)return;
  const f=w/(parts*435);
  c.drawImage(stamp,x-3*f,425,w+12*f,88);
 }
 function boardArt(x,w,k){
  const y=428;
  rect(x+6,y+9,w,74,'#0c193aae',12);
  c.save();c.beginPath();c.roundRect(x,y,w,77,11);c.clip();
  rect(x,y,w,77,wood[k].tint||['#f1c58c','#98552e','#d8965c','#673419'][k]);
  if(pics.boards){
   const [u,v,a,b]=xy[k]||xy[0],n=Math.max(1,Math.round(w/435)),part=w/n;
   for(let j=0;j<n;j++){
    const e=j===0?0:14,f=j===n-1?0:14;
    c.save();
    if(j%2){c.translate(2*(x+part*(j+.5)),0);c.scale(-1,1)}
    c.drawImage(pics.boards,u+(j%2?f:e),v,a-e-f,b,x+part*j,y,part+.6,77);
    c.restore();
   }
  }
  if(wood[k].tint){
   c.save();
   // The yellow grain turns a cyan stain green. Keep the shading, so
   // offbeats stay distinct from the green swing planks.
   if(encore&&k===2){c.globalCompositeOperation='saturation';rect(x,y,w,77,'#888')}
   c.globalCompositeOperation='multiply';rect(x,y,w,77,wood[k].tint);c.restore();
   rect(x,y,w,3,wood[k].color);rect(x,y+69,w,4,wood[k].color);
  }
  rect(x,y+3,w,4,'#fff1af65');rect(x,y+68,w,9,'#43123155');
  c.restore();rect(x,y,w,77,'#0000',11,'#381b20',3);
 }
 // Cache the alpha silhouettes once, so bursts never need a per-frame blur.
 function edge(src,margin,radius){
  return bitmap(src.width+margin*2,src.height+margin*2,g=>{
   const white=bitmap(src.width,src.height,m=>{
    m.drawImage(src,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#fff';m.fillRect(0,0,src.width,src.height)
   });
   g.shadowColor='#deefff';g.shadowBlur=margin*.62;
   g.drawImage(white,margin,margin);g.drawImage(white,margin,margin);
   g.shadowBlur=0;
   for(let j=0;j<12;j++)g.drawImage(white,margin+Math.cos(j*tau/12)*radius,margin+Math.sin(j*tau/12)*radius);
  });
 }
 function nail(x,y,cap=false,missed=false,dense=false,glow=0){
  const w=dense==='roll'?(small?10:13):dense?17:28,h=Math.min(146,431-y);
  if(glow&&h>0&&pics.shaft){
   pics.nailEdge??=edge(pics.shaft,20,4);
   c.save();c.globalAlpha*=glow;c.drawImage(pics.nailEdge,0,0,94,20+289*h/146,x-w*47/54,y-20*146/289,w*94/54,h+20*146/289);c.restore();
  }
  if(pics.shaft&&h>0)c.drawImage(pics.shaft,0,0,54,289*h/146,x-w/2,y,w,h);
  // The owner build uses the metal head already in the sprite, even on a miss.
  if(!encore)rect(x-w/2+1,y,w-2,6,missed?'#fa4a4d':cap?'#ffe333':'#f4feff',3,'#102845',1.85);
 }
 function hammer(x,y,lift,size=1,glow=0){
  if(!pics.mallet)return;
  c.save();c.translate(x,y);c.rotate(Math.PI/2-.83*lift);c.scale(.89*size,.89*size);
  if(glow){
   pics.hammerEdge??=edge(pics.mallet,26,3.5);
   c.globalAlpha=glow;c.drawImage(pics.hammerEdge,-532,-161);c.globalAlpha=1;
  }
  c.drawImage(pics.mallet,-506,-135);c.restore();
 }
 function beam(x,tip,beat){
  const a=grad(122,315,'#ffd84900','#ffce425b');rect(x-19,112,38,318,a);
  rect(x-2,163,4,266,'#ffe463b5');
  for(const i of [-1,1])rect(x+i*20-2,tip+6,4,118,'#ffda532f');
  pointer(x,tip-33,true);
  const r=32+beat*4;
  if(pics.gold)c.drawImage(pics.gold,x-r,548-r,r*2,r*2);
  circle(x,548,22,'#11234b');pointer(x,548,false);
 }
 function feeder(x,head,open){
  if(!pics.piston)return;
  // Both pivots stay pinned to the cylinder. The cable feeds vertically from the ceiling.
  const size=.144,angle=.068+.29*open;
  const ceiling=Math.min(-4,screenY-4),join=head-163;
  if(join>ceiling){
   const h=join-ceiling;
   c.drawImage(pics.cable,x-12,ceiling,24,h+2);
  }
  c.save();c.translate(x,head+3);c.scale(size,size);c.translate(-512,-1493);
  c.save();c.translate(351,964);c.rotate(angle);c.drawImage(pics.jawL,-171,-23,330,569);c.restore();
  c.save();c.translate(673,964);c.rotate(-angle);c.drawImage(pics.jawR,-159,-23,334,569);c.restore();
  c.drawImage(pics.piston,300,345,430,745);c.restore();
 }
 function boothPreview(t){
  const beat=quiet?.5:.5+.5*Math.cos(t*tau*2);
  const x=small?547:427;
  const startX=screenX,finishX=startX+W/scale;
  for(let i=0;i<5;i++)board(startX-300+i*565,554,i%2?2:0);
  for(let i=1;i<6;i++)nail(x+158*i,295);
  feeder(x+158,296,.05);
  nail(x,295);
  const lift=.62+.12*beat;
  hammer(x-34,221+beat*9,lift,small?.84:.91);
 }

 function impact(n,t){
  const now=ac.currentTime,big=n.finish,wave=mode==='tidal'||!!n.hold;
  const material=n.hold?'shatter':n.type==='shell'?'ceramic':n.type==='ball'?'pop':'glass';
  const glass=wave?material==='glass'||material==='shatter':['ice','prism','electric'].includes(n.type);
  const pitch=Math.sin(n.order*3.82)*.037;
  sample((wave?'heavypunch':'punch')+(n.order%4),now,(big?.89:1)+pitch);
  if(wave){
   const rate=n.hold?.88:n.type==='ice'?1.27:n.type==='mana'?1.1:n.type==='prism'?.93:1;
   sample(material,now+.004,rate+pitch);
  }else{
   if(glass)sample('ice'+(iceCount++%5),now+.006,n.type==='prism'?.89:1.08);
   if(n.type==='wood')sample('wood0',now+.004,.97);
   if(big)sample('finish0',now+.004);
  }
  burst.push({t,n});
  if(!quiet)for(let i=0;i<(big?20:glass?12:8);i++){
   const a=Math.random()*tau,s=(big?780:465)*(.35+Math.random());
   const icon=n.hold?['core','p19','p27','flashStar','p51']:glass?['p137','p51','p27',n.type,'p4']:big?['p19','star','fire','p70','p27']:['p4','p19','p27','p70','p46'];
   ashes.push({t,icon:icon[i%icon.length],vx:Math.cos(a)*s+74,vy:Math.sin(a)*s-89,r:a,life:.26+Math.random()*(big?.6:.32),size:(8+Math.random()*21)*(big?1.55:1)});
  }
  if(ashes.length>38)ashes.splice(0,ashes.length-38);
 }
 function decal(key,x,y,w,h=w,rot=0,alpha=1){
  const im=pics[key];if(!im||alpha<=0||w<=0||h<=0)return;
  c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha*=clamp(alpha);
  if(!key.startsWith('p')||key==='prism'){
   const s=Math.min(w/im.width,h/im.height);w=im.width*s;h=im.height*s;
  }
  c.drawImage(im,-w/2,-h/2,w,h);c.restore();
 }
 function stroke(x,y,midX,midY,x2,y2,width,color){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(midX,midY,x2,y2);c.lineWidth=width;c.lineCap='round';c.strokeStyle=color;c.stroke();
 }
 const colors=[
  ['#031954','#004cd0','#00c1ff','#96ffff','#052f85'],
  ['#140936','#291587','#aa62f8','#ffc2fa','#38146f'],
  ['#001735','#00437a','#04cccf','#c5fff7','#003861'],
  ['#200745','#720bbb','#ff7976','#fff2a7','#450952']
 ];
 // Draw the scenery once per palette. Use the same world coordinates at all DPRs.
 function scene(index){
  if(stages.has(index))return stages.get(index);
  const [dark,sky,light,rim,ink]=colors[index],night=index%2;
  const art=bitmap(1664,864,g=>{
   g.translate(192,379);
   rect(-192,-379,1664,864,grad(-326,780,dark,light));
   if(!night){
    rect(-192,-379,1664,864,grad(-140,625,sky,light));
    // Offset, inset panels from the classic blue block motif.
    for(let i=-2;i<14;i++)for(let j=-4;j<6;j++){
     const x=i*124-12,y=j*124-69,seed=(i*7+j*29+1254)%11;
     const indent=seed<3?17:seed===5?32:4;
     rect(x+2,y+2,120,120,'#04185840',3);
     rect(x+4,y+4,116,116,seed%2?'#1c63ae33':'#0252a45e',3);
     rect(x+indent,y+indent,124-indent*2,124-indent*2,seed%3?'#38cdfe27':'#61ffff32',2);
     rect(x+indent,y+indent,124-indent*2,3,'#b8faff17');
     if(seed===5)rect(x+41,y+41,42,42,'#17409d4d');
    }
    if(index===2){
     for(let u=-3;u<9;u++)for(let j=0;j<3;j++){
      decal('hex',u*252+126*(j%2),418-219*j,239,211,0,.078);
     }
     for(const x of [129,1150]){
      for(let j=0;j<5;j++)decal('chevron',x,405-j*42,38,38,-Math.PI/2,.49-j*.073);
     }
    }
   }else{
    rect(-192,-379,1664,864,grad(-155,600,sky+'dd',light));
    for(let i=0;i<67;i++){
     const x=-197+(i*359)%1629,y=-121+(i*89)%541;
     decal('p27',x,y,9+i%15,9+i%15,0,.38);
    }
    const sx=index===1?915:338;
    decal('p159',sx,164,470,470,0,.39);
    decal(index===1?'moon':'sun',sx,164,174,174);
    for(let i=0;i<6;i++)decal('cloud',i*358-156,199+(i*51)%104,281,90,0,.19);
    for(let j=0;j<3;j++)for(let i=-3;i<10;i++){
     const x=i*224-j*73,y=204+j*76+((i*93+491)%124);
     poly([[x-193,485],[x,y],[x+186,485]],j===0?ink+'58':j===1?ink+'aa':ink);
     poly([[x-193,485],[x,y],[x-34,485]],'#58efff19');
    }
   }
   for(let u=0;u<9;u++){
    const x=-332+u*218;
    poly([[x,-379],[x+43,-379],[x+426,485],[x+363,485]],'#dbffff07');
   }
   // The narrow blocks at the edges frame the play lane without hiding targets.
   for(const side of [-1,1]){
    g.save();
    g.translate(side===1?1280:0,485);g.scale(-side,1);
    for(let i=-3;i<3;i++){
     const x=i*69,y=-[5,4,5,4,2,1][i+3]*69;
     for(let h=y;h<0;h+=69){
      rect(x+1,h+1,67,67,dark,1,rim+'9e',2);
      decal('tile',x+35,h+35,62,62,0,.65);
      rect(x+8,h+8,53,53,ink+'50',0,rim+'4d',2);
     }
     const ornament=i===1?'gem':'spike',im=pics[ornament];
     if(im){
      const h=i===1?54:58,w=h*im.width/im.height;
      decal(ornament,x+34.5,y-h/2+2,w,h,0,.94);
     }
     rect(x,y,69,3,rim);
    }
    g.restore();
   }
   if(index===0||index===2)for(const x of [190,1094]){
    for(let k=-3;k<2;k++)decal('link',x,46+k*89,22,93,0,.76);
   }
   rect(-192,-379,1664,200,grad(-379,200,dark,dark+'00'));
  });
  stages.set(index,art);return art;
 }
 function stageSky(t,left,right,ground,phase,beat,live,wallop,finale){
  const block=live?locate(t):null;
  const i=block?.i||0,idx=(i+(style==='lofi'?1:0))%4;
  const blend=!i||quiet?1:ease((t-block.t)/(block.dt*2));
  const top=screenY-160,width=right-left,bot=screenY+H/scale+160;
  const [dark,sky,light,rim]=colors[idx];
  const x0=Math.min(-192,left),x1=Math.max(1472,right);
  const paint=id=>{
   const im=scene(id);
   if(top<-378)rect(left,top,width,-377-top,colors[id][0]);
   // Tile the extra edges at native scale on ultrawide screens.
   c.drawImage(im,-192,-379);
   for(const dir of [-1,1]){
    const edge=dir===1?1472:-192;
    for(let d=0;d<(dir===1?x1-1472:-192-x0);d+=180){
     if(dir===1)c.drawImage(im,1484,0,180,864,edge+d,-379,180,864);
     else c.drawImage(im,0,0,180,864,edge-180-d,-379,180,864);
    }
   }
   if(!(id%2)){
    const r=quiet?0:phase*.21;
    for(const x of [190,1094]){
     const u=x;
     decal('wheel',u,209,88,88,x>500?r:-r,.68);
     decal('gem',u,209,32,32,0,.9);
    }
   }
  };
  if(!stockReady){rect(left,top,width,bot-top,sky);return}
  if(blend<1){paint((idx+3)%4);c.globalAlpha=blend}
  paint(idx);c.globalAlpha=1;
  if(!quiet){
   for(let j=0;j<7;j++){
    const x=(203*j+125),y=431-(191*j+phase*14)%337;
    decal('p27',x,y,13+8*beat,13+8*beat,0,.3+.42*beat);
   }
   if(finale>.05){
    c.globalAlpha=.15*finale;rect(left,top,width,ground-top,rim);c.globalAlpha=1;
   }
  }
  const floor=ground-3,h=(x1-x0)*pics.ground.height/pics.ground.width;
  c.drawImage(pics.ground,x0,floor,x1-x0,h);
  if(bot>floor+h)rect(left,floor+h-1,width,bot-floor-h+3,grad(floor+h,288,'#042354','#03132f'));
  if(idx)rect(left,floor,width,h,light+'21');
  rect(left,floor-6,width,5,dark);rect(left,floor-3,width,4,rim);rect(left,floor-1,width,2,'#ecffff');
 }
 function paintGear(glove,x,y,w,angle,flip=false,press=0){
  c.save();c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1);
  const h=w*(glove?1.73:.632);
  c.scale(1+press*.083,1-press*.091);
  c.drawImage(glove?pics.glove:pics.sneaker,-w/2,-h/2,w,h);
  c.restore();
 }
 function boxer(t,live,x,ground,target,cy,phase,beat){
  const n=live?hit?.n:null,age=live&&hit?t-hit.t:10;
  const missed=live&&judge&&['Miss','Off beat'].includes(judge.label)?t-judge.t:8;
  const wind=live?notes.find(k=>!k.done):null;
  const anticipation=wind?clamp(1-(wind.t-t)/.21):0;
  const bob=quiet?0:Math.cos(phase*tau);
  const p=clamp((age+.005)/(n?.dense?.154:.216));
  const drive=ease((age+.006)/.017)*(1-ease((p-.2)/.8));
  const flinch=quiet?0:Math.sin(Math.PI*clamp(missed/.36))+(n?.nice?.22*strain(age):0);
  const sway=quiet?0:Math.sin(phase*Math.PI);
  const power=live&&charging?clamp(1-(charging.n.t-t)/charging.n.hold):0;
  const travel=drive*(n?.finish?59:39),reel=flinch*33+anticipation*6+power*27;
  const px=x+travel-reel+7*sway,py=ground-149+bob*7+anticipation*8+flinch*13-drive*8;
  const ink='#060f30',rear=n&&n.order%2;
  c.fillStyle='#010f3c9e';c.beginPath();c.ellipse(x+10+travel*.45,ground+8,139+travel*.13,18-bob*2,0,0,tau);c.fill();
  for(const side of [-1,1]){
   const shoeX=x+side*60+(side===1?drive*19:drive*5);
   const toe=quiet?0:(side===-1?drive*.34+Math.max(0,sway)*.08:Math.max(0,-sway)*.094);
   const ankle=ground-22-toe*47;
   stroke(px+side*41,py+40,shoeX+side*9,ankle-48,shoeX-6,ankle,28,ink);
   paintGear(false,shoeX+7,ankle-6,99,toe);
  }
  c.save();c.translate(px,py);c.rotate(drive*.115-flinch*.22+sway*.033);
  c.scale(1+.027*bob,1-.025*bob);c.drawImage(pics.cube,-92,-94,184,184);c.restore();
  if(live&&!practice&&tally.hp!==null&&tally.hp<=2){
   c.save();c.translate(px-86,py-97);c.rotate(-.16+.08*bob);
   for(let i=0;i<4;i++){stroke(-17,-6,-6,-5,-6,-17,5,'#721322');stroke(-17,-6,-6,-5,-6,-17,3,'#ff5e3c');c.rotate(Math.PI/2)}c.restore();
  }else if(missed<.74){
   const y=py-83+missed*98;
   circle(px-85,y,10,'#59f9ff',ink,3);poly([[px-94,y-3],[px-84,y-23],[px-76,y-3]],'#59f9ff');
   circle(px-88,y-2,3,'#fff');
  }
  for(const side of [-1,1]){
   const extending=(rear?-1:1)===side?drive:0;
   const restX=px+(side===1?102:-64)+2*bob;
   const restY=py+(side===1?12:44)+sway*7;
   const gx=restX+(target-48-restX)*extending,gy=restY+(cy-restY)*extending;
   const rot=(side===1?.48:.26)+sway*.05;
   const angle=rot+(Math.PI/2-rot)*extending-power*.41;
   const armX=gx-38*Math.sin(angle),armY=gy+36*Math.cos(angle);
   stroke(px+side*56,py+49,armX-14,py+74-extending*60,armX,armY,23,ink);
   if(extending>.55&&age<.1)decal('p70',gx-78,gy,139,42,.54,.63);
   const draw=side===1?power:0;
   paintGear(true,gx,gy,63+extending*(n?.hold?40:10)+draw*35,angle,side===-1,extending);
  }
 }
 function burstArt(t,x,y){
  burst=burst.filter(r=>t-r.t<.66);
  for(const {t:at,n} of burst){
   const age=t-at,big=n.finish,u=age/(big?.5:.29);
   if(u<0||u>1)continue;
   const d=(big?360:199)*(.66+u*.6);
   if(!quiet){
    if((mode==='tidal'&&!practice)||n.hold){
     decal('spray',x+22,y-14,d*1.38,d*1.38,-.4+u,.94*(1-u));
     decal('splash',x,y,d,d,-u*.85,1-u);
    }
    decal('boom'+(1+Math.min(8,Math.floor(9*u))),x,y,d,d,n.order*.68,(1-.65*u)*(mode==='tidal'&&!big?.64:1));
    c.save();
    decal(n.type==='ice'?'p177':n.type==='prism'?'p175':big?'p187':'p87',x,y,d*1.18,d*1.18,.5*u,.96*(1-u));
    decal('p159',x,y,d*.84,d*.84,0,1-u);c.restore();
   }else circle(x,y,38,'#fff4','#fff',3);
  }
  ashes=ashes.filter(q=>t-q.t<q.life);
  for(const a of ashes){
   const age=t-a.t,v=age/a.life;
   if(v<0)continue;
   decal(a.icon,x+age*a.vx,y+age*a.vy+622*age*age,a.size,a.size,a.r+age*10,1-v*v);
  }
 }
 // The shard is the only incoming object. Two count-in tones precede the
 // press, then a gold dial fills through the hold to the high release tone.
 function holdPrompt(n,t){
  const left=n.t-t,until=left-n.hold,active=charging?.n===n;
  if(active)return left<=.052?'Release':'Holding';
  if(until<=.052)return 'Hold';
  return 'Ready';
 }
 function powerCue(n,t,x,y){
  const left=n.t-t,until=left-n.hold,active=charging?.n===n;
  const state=holdPrompt(n,t),now=state==='Hold'||state==='Release';
  const progress=active?clamp(1-left/n.hold):clamp(1-until/(2*n.dt));
  const dialY=y+85,ink='#081333',color=state==='Release'?'#74ffcb':active?'#ffcd39':'#fff597';
  const label=state==='Ready'?'HOLD IN '+(until>n.dt?2:1):state.toUpperCase();
  c.save();
  c.translate(x,dialY);
  const scale=now&&!quiet?1.08:1;c.scale(scale,scale);
  rect(-110,-26,220,52,ink,15,color,3);
  circle(-79,0,16,ink,'#505472',5);
  if(progress>0){
   c.beginPath();c.arc(-79,0,16,-Math.PI/2,tau*progress-Math.PI/2);
   c.strokeStyle=color;c.lineCap='round';c.lineWidth=5;c.stroke();
  }
  if(now)circle(-79,0,8,color);
  print(label,21,1,23,color);
  c.restore();
 }
 // Continue from the incoming arc with the same velocity. An unbroken
 // shard skips along the floor, clear of the next target and its prompts.
 function passingShard(n,age,x,y,left,ground,range){
  const vx=range/n.lead,vy=4*165/n.lead;
  const px=x-vx*age-Math.max(0,x-left-vx)*age*age;
  const floor=ground-61,g=1460;
  const contact=Math.sqrt(vy*vy+2*g*(floor-y));
  const since=age-(contact-vy)/g;
  const py=since<0?y+vy*age+.5*g*age*age:floor-Math.max(0,(.59*contact-.5*g*since)*since);
  const spin=quiet?0:tau*(.75*age/n.lead+.65*age*age);
  decal('core',px,py,145,145,spin);
 }
 function punchFrame(t,live){
  const left=screenX-130,right=screenX+W/scale+130,ground=485,cy=331;
  const x=live?(small?368:425):(small?442:307),target=x+(small?244:live?286:237);
  const ocean=mode==='tidal'&&(!practice||course());
  const phase=live&&!(ocean&&practice)?phaseAt(t):ocean?334+(quiet?0:Math.sin(t*.12)*9):t*(style==='lofi'?1.333:2);
  const beat=quiet?0:Math.pow(.5+.5*Math.cos(phase*tau),4);
  const age=live&&hit?.n?t-hit.t:3,wallop=quiet?0:1-clamp(age/.195);
  const last=live?burst.findLast(q=>q.n.finish):null;
  const finale=last&&!quiet?1-clamp((t-last.t)/.61):0;
  const fx=live&&!(practice&&course())?(ocean?(!quiet?oceanCamera(phase,beat):null):phraseFx(t)):null;
  const zoom=quiet?1:1+.012*Math.sin(phase*Math.PI/4)+wallop*.019+finale*.044+(fx?.zoom||0);
  // Give the distant scenery a shorter travel than the fighter.
  if(fx){
   c.save();c.translate(target+fx.pan*.46,ground-fx.lift);
   c.rotate(fx.tilt);c.scale(1+fx.zoom,1+fx.zoom);c.translate(-target,-ground);
  }
  if(ocean)oceanStage(c,left,right,screenY-112,screenY+H/scale+112,ground,phase,beat,quiet,decal,live&&!practice&&!!pics.speedboat);
  else stageSky(t,left,right,ground,phase,beat,live,wallop,finale);
  if(fx)c.restore();
  if(!stockReady)return;
  // The camera follows the action. Keep the ground and its horizon on a stable pixel grid.
  c.save();c.translate(target+wallop*Math.sin(age*101)*3+(fx?.pan||0),ground+wallop*Math.cos(age*127)*2-(fx?.lift||0));
  c.rotate(quiet?0:.005*Math.sin(phase*.49)+finale*.019+(fx?.tilt||0));c.scale(zoom,zoom);c.translate(-target,-ground);
  const range=Math.max(right-145-target,small?362:408);
  let passing=null;
  if(live){
   for(const n of notes){
    if(n.ok)continue;
    const d=n.t-t,progress=1-d/n.lead;
    if(n.hold&&d<0){
     if(d>=-1)passing=n;
     continue;
    }
    if(progress<0||d<-.38)continue;
    const size=n.hold?145:n.finish?117:n.type==='wood'?77:ocean?79:89;
    const xx=target+range*d/n.lead;
    const height=n.finish?165:n.type==='prism'?128:89;
    const yy=cy-4*height*progress*(1-progress);
    if(d<0&&n.missed&&!quiet){
     const v=clamp(-d/.38);
     decal('p122',xx,ground-36,58+v*80,70,0,Math.sin(v*Math.PI));
    }
    const rot=quiet?0:(progress-1)*tau*.75;
    const alpha=clamp(progress*8)*clamp(1+d/.34);
    const image=n.type==='wood'?'block':n.type;
    if(!quiet&&!n.hold){
     c.save();
     decal('p159',xx,yy,size*1.85,size*1.85,rot,.34*alpha);c.restore();
    }
    decal(image,xx,yy,size,size,rot,alpha);
   }
  }else decal(ocean?'shell':'mana',target,cy-beat*8,94,94);
  if(ocean&&live&&!quiet&&!practice)breaker(c,phase,target,right,ground,decal);
  passObject(fx,target,cy);
  boxer(t,live,x,ground,target,cy,phase,beat);
  if(passing)passingShard(passing,t-passing.t,target,cy,left,ground,range);
  if(live){
   const next=notes.find(k=>!k.done);
   const early=next?.hold&&charging?.n!==next?next.hold:0;
   const delta=next?next.t-t-early:4;
   const aim=next?clamp(delta/(next.lead-early)):1;
   const ringColor=next?.finish?'#ffae55':'#fff9ba';
   if(practice&&!next?.hold){
   c.save();c.lineCap='round';
   circle(target,cy,51,'#06134d18','#0319588c',6);
   c.setLineDash([11,10]);circle(target,cy,51,'#fff0','#dbfbff',3);c.restore();
   if(next&&aim<1){
    const radius=51+aim*47;
    circle(target,cy,radius,'#fff0',ringColor,3.6);
    for(let j=0;j<next.count;j++)circle(target+(j-(next.count-1)/2)*22,cy+76,7,j<next.index?'#436bad':ringColor,'#092550',3);
   }
   }
   burstArt(t,target,cy);
   if(next?.hold&&t>=next.t-next.lead)powerCue(next,t,target,cy);
  }
  c.restore();
  if(live){
   if(!practice&&!timed()){
    const hx=small?718:1034;
    rect(hx-9,109,209,49,'#091b49db',13,'#88f7ff96',2);
    hearts(hx,117,5);
   }
   showJudge(t,target-49,197);
   if(ocean&&!practice){
    if(!small&&!focusLoop)post(topText,'Tidal Wave · '+(waveZones.findLast(([bar])=>phase>=bar*4)?.[1]||'The depths'));
    post(hudNodes.tip,tally.good+tally.miss+tally.extra?accuracyOf(tally)+'% · '+tally.good+' hits':'Aim for '+levelRules[mode].pass+'%');
   }else if(!practice)post(hudNodes.tip,tally.good+(tally.good===1?' hit':' hits'));
   const pending=notes.find(n=>!n.done);
   const state=pending?.hold&&t>=pending.t-pending.lead?holdPrompt(pending,t):'Punch';
   if(hudNodes.strike?.dataset.label!==state&&page==='play'){
    hudNodes.strike.dataset.label=state;hudNodes.strike.innerHTML=gdText(state)+' <kbd>Space</kbd>';
   }
  }
 }


 function grooveGuide(t){
  const px=small?268:185;
  const unlock=tally.unlocked;
  if(unlock&&t-unlock.t<1.45){
   const {color,beat,name,unlock:goal}=unlock.material;
   rect(px-122,112,244,66,'#081c3bed',13,color,3);
   print(goal+' nails  ·  Unlocked!',px,132,16);
   print(name+' · '+beat,px,157,19,color);
   return;
  }
  if(encore)return;
  const b=boards.find(a=>wood[a.wood].unlock&&t>=a.at-3*ashDt&&t<a.at+8*ashDt);
  if(!b)return;
  const m=wood[b.wood],step=(t-b.at)/ashDt;
  rect(px-122,112,244,66,'#081c3bed',13,m.color,3);
  print((step<0?'Next  ·  ':'')+m.beat,px,131,18,m.color);
  rect(px-105,156,210,3,'#4b6489');
  for(let i=0;i<=8;i++)rect(px-106+i*26,151,2,13,'#6585ae');
  for(const d of b.beats){
   const x=px-105+d*26,accent=m.accent(d);
   rect(x-4,accent?146:150,8,accent?22:14,d<step?'#7394ae':accent?'#fff':m.color,3);
  }
  if(step>=0)rect(px-106+step*26,143,3,28,m.color,1);
 }

 function hammerFrame(t,fx,focus){
  const endless=mode==='endless',x=small?425:512,topY=295,bottom=423;
  const right=screenX+W/scale,left=screenX;
  const track=!practice&&bonus[mode];
  const speed=practice?(small?195:258):track?(small?308:396):endless?(small?393:475)+Math.min(170,t*1.3):(small?202:270);
  const close=focus?.close,zoom=focus?.zoom||1;
  const dt=practice?trainingBeat:track?60/track.bpm:endless?locate(t).dt:.5;
  const lead=nailLead();

  c.save();
  if(fx){
   c.translate(x+fx.pan*.54,topY-fx.lift);
   c.rotate(fx.tilt*.42);c.scale(1+fx.zoom*.65,1+fx.zoom*.65);c.translate(-x,-topY);
  }
  if(zoom!==1){
   c.translate(x,topY+64*(zoom-1));c.scale(zoom,zoom);c.translate(-x,-topY);
  }
  belt(t,speed);
  const at=s=>x+(s-t)*speed;
  const beat=quiet?0:Math.pow(.5+.5*Math.cos(tau*(practice||endless?phaseAt(t):track?(t-track.phase)/dt:(t-(mode==='hell'?hellStart:.048))*2)),3);
  const accent=course()&&!quiet&&hit?.n?.grade==='Perfect'?.62*(1-clamp((t-hit.t)/.19)):0;
  const glow=Math.max(accent,(focus?.amount||0)*(quiet?.66:.87+.13*beat));
  const since=hit?t-hit.t:10,fast=!!hit?.fast;
  const next=notes.find(n=>!n.done);
  const active=next?.t??t+10;
  const anticipated=clamp(1-(active-t)/.22);
  const rise=quiet?.42:.51+.25*anticipated+.065*beat;
  const lag=fast?.009:.013,press=fast?.017:.022;
  const swing=ease((since+.006)/lag),drive=ease((since+.006-lag)/press);
  const lifted=ease((since-lag-press-.006)/(fast?.076:.125));
  const amp=quiet||!hit?.n?0:Math.sin(since*119)*1.7*(1-clamp(since/.106))*drive;
  const fc=next&&active-t<.65?next.wood:boards.find(b=>b.from<=t&&t<=b.to)?.wood??0;
  c.save();c.translate(0,amp);
  for(let j=0;j<boards.length;j++){
   const b=boards[j],lo=at(b.from),hi=at(b.to);
   if(hi<left-10||lo>right+10)continue;
   board(lo,hi-lo,b.wood);
   const material=wood[b.wood];
   if(!encore){
    if(material.unlock)for(const beat of b.beats||[]){
     const tick=at(b.at+beat*ashDt);
     if(tick<left-8||tick>right+8)continue;
     const strong=material.accent(beat);
     rect(tick-6,433,12,strong?14:8,strong?'#fffde7':material.color,3,'#0e1c46',1.5);
    }
    if(!endless||practice||hi<=lo+98)continue;
   }
   // One moving caption per strip. Leave the nail line completely clear.
   const full=material.name+'  ·  '+material.beat;
   const w=hi-lo;
   const caption=!encore?(w>320?full:material.name):w>248?full:w>130?material.beat:w>85?material.name:'';
   if(caption&&!close){
    const tw=!encore?(w>320?248:90):w>248?235:w>130?124:80;
    const center=clamp(x,lo+tw/2+5,hi-tw/2-5);
    rect(center-tw/2,454,tw,32,'#170e25cf',8);
    print(caption,center,470,w>248?17:14,material.color,null);
   }
  }
  if(practice)beam(x,topY,beat);
  // Track the plank, open the jaws, lift and return to the pickup position.
  // Keeping both sides of a handoff gives fast runs a continuous motion.
  let prev=null,nextDrop=null;
  for(const n of notes){
   if(n.t-lead<=t)prev=n;
   else{nextDrop=n;break}
  }
  const last=prev?t-(prev.t-lead):10,until=nextDrop?nextDrop.t-lead-t:10;
  const span=Math.min(last+until,.34);
  const ascent=ease(last/(span*.49)),descent=ease(1-until/(span*.48));
  const reach=37+31*clamp((span-.12)/.22);
  const riseBy=reach*ascent*(1-descent);
  const grabX=at(t+lead)+speed*(until*descent-last*(1-ascent));
  const open=ease(last/(span*.23))*(1-ease((span*.62-until)/(span*.22)));
  for(const n of notes){
   let nx=at(n.t),d=n.t-t;
   if(nx<left-80||nx>right+60||d>lead+.21)continue;
   const carried=d>lead;
   if(carried&&(n!==nextDrop||until>span*.6))continue;
   let ny=topY;
   if(carried){nx=grabX;ny-=riseBy}
   if(n.ok){
    const quick=n.dense||endless&&n.wood!==0;
    const delay=quick?.009:.013,duration=quick?.017:.022;
    const age=t-n.hit+.006;
    ny=topY+(bottom-topY)*ease((age-delay)/duration);
    nx=x+(nx-x)*ease((age-delay-duration)/(quick?.058:.094));
   }
   if(n.missed)ny+=Math.sin((t-n.missed)*16)*3;
   if(!n.ok&&!carried){
    c.fillStyle='#40232788';c.beginPath();c.ellipse(nx,430,11,2.7,0,0,tau);c.fill();
   }
   if(carried)c.globalAlpha=clamp((span*.6-until)/(.12*span));
   nail(nx,ny,!n.done&&!carried&&n===next&&d<=.065,n.missed,n.roll?'roll':n.dense,glow);
   if(carried)c.globalAlpha=1;
  }
  if(!close)feeder(grabX,topY-riseBy,open);
  if(!wood[fc].unlock)passObject(fx,x,250);
  const recovery=fast&&since<.26?.45+(rise-.45)*ease((since-.14)/.12):rise;
  const tight=quiet?0:focus?.amount||0;
  const lift=((hit?hit.lift:rise)*(1-swing)+recovery*lifted)*(1-.27*tight);
  const carry=1-lifted;
  const y=topY-97*lift+(bottom-topY)*drive*carry;
  const hx=x-lift*102;
  const wobble=hit?.n?.nice?strain(since):0;
  if(focus?.amount&&!quiet)scenes.halo(c,hx,y-46,(t-track.phase)/dt,glow);
  hammer(hx+5*wobble,y+3*wobble,lift+.05*wobble,(small?.79:.91)-.04*tight,glow);
  if(track&&hit?.n?.grade==='Perfect'&&!quiet)scenes.hitSparks(c,since-lag,x,bottom-7,fast,glow);
  if(hit?.n&&since>lag&&since<.145&&!quiet){
   const a=(since-lag)/.135;
   const grade=hit.n.grade;
   if(!course()||grade==='Perfect'){
    decal('p87',x,bottom-10,106+82*a,78+48*a,0,1-a);
    decal('p27',x,bottom-5,69+90*a,34,0,1-a);
    if(course())circle(x,bottom-10,18+62*a,'transparent','#ffed93',5*(1-a));
   }else if(grade==='Good'){
    c.save();c.globalAlpha=1-a;
    circle(x,bottom-7,9+25*a,'transparent','#91faff',3*(1-a));c.restore();
   }
   else decal('p70',x,bottom-9,39+30*a,48,.42,1-a);
  }
  ashes=ashes.filter(s=>t-s.t<.42);
  for(const s of ashes){
   const a=t-s.t;if(a<0)continue;
   c.save();c.translate(x+a*s.vx,426+a*s.vy+760*a*a);c.rotate(a*15+s.a);c.globalAlpha=1-a/.42;
   if(s.icon)decal(s.icon,0,0,12+8*Math.sin(s.a),16);else if(course())circle(0,0,2.6,'#a6faff');else rect(-4,-2,9,4,'#ffc679');c.restore();
  }
  c.restore();
  c.restore();
  const cx=small?565:640;
  const wait=practice?0:endless?ashley.phase+4*ashDt:notes[0].t;
  const opening=!endless||segments[0].i===0;
  if(track){
   const pos=(t-track.phase)/dt;
   if(pos>=4&&pos<8)print(String(Math.ceil(8-pos)),x+26,198,45,'#ffe568');
   else showJudge(t,x+58,205);
  }else if(mode==='hell'&&!practice&&t<42.78){
   const call=(t-hellStart)%4,listen=t<hellStart||call<2;
   const cx=small?686:911;
   const color=listen?'#8afaff':'#ffd658';
   rect(cx-99,139,198,encore?48:62,'#071833db',12,color,2);
   print(t<hellStart?'Get ready':listen?'Listen':'Hammer!',cx,164,25,color);
   if(!encore)for(let i=0;i<4;i++)circle(cx-33+i*22,188,4.5,i===Math.floor((call%2)*2)?color:'#536f93');
   showJudge(t,x+58,205);
  }else if(opening&&t<wait-.23){
   const count=Math.ceil((wait-t)/dt);
   const word=count>4?'Watch the bells':String(5-count);
   print(word,cx,187,count>4?36:46,'#ffe568');
  }else showJudge(t,x+58,205);
  if(practice)return;
  if(endless){
   const px=small?744:1102;
   if(!encore){
    rect(px-122,112,244,66,'#142348ec',13,wood[fc].color,3);
    print(wood[fc].name+' · '+wood[fc].beat,px,131,18,wood[fc].color);
   }
   grooveGuide(t);
   hearts(px-95,142,5);
   post(hudNodes.tip,'Plank '+(next?.stage??1)+'  ·  '+tally.good+' nails');
  }else{
   const progress=tally.good+tally.miss;
   post(hudNodes.tip,(progress?accuracyOf(tally)+'%':'Aim for '+levelRules[mode].pass+'%')+'  ·  '+progress+' / '+notes.length);
  }
 }
 let wasSmall;
 function frame(ts){
  if(signal.aborted||!el.open)return;
  raf=requestAnimationFrame(frame);
  if(doc.hidden)return;
  if(page!=='play'&&ts-lastPaint<40)return;
  lastPaint=ts;
  if(lounge&&['catalog','lobby','songs'].includes(page)){
   const {pulse,fraction,muted,silent,failed}=lounge.tick();
   el.style.setProperty('--pulse',quiet?'0':pulse.toFixed(3));
   const meter=$('.hs-beatline i');
   if(meter)meter.style.width=(fraction*100).toFixed(3)+'%';
   const audioButton=$('[data-sound]');
   if(audioButton){
    const label=muted?'Music off':failed?'Retry audio':silent?'Tap for sound':'Preview · 40%';
    if(audioButton.dataset.label!==label){
     post($('[data-now]'),label);audioButton.dataset.label=label;
     audioButton.setAttribute('aria-pressed',String(muted));
     audioButton.setAttribute('aria-label',muted||failed||silent?'Enable menu music':'Mute menu music');
    }
   }
  }
  if(page==='catalog'||page==='outro')return;
  if(page==='briefing'&&demo)demo();
  if(wasSmall!==page){layout();wasSmall=page}
  if(pausedArt){
   ctx.setTransform(1,0,0,1,0,0);
   ctx.drawImage(pausedArt,0,0,W,H);return;
  }
  const playMode=['play','pause','done','confirm'].includes(page);
  const raw=playMode?transport():ts*.001,t=playMode?raw-offset*.001:raw;
  if(page==='play'){
   update(raw);
   if(page!=='play')return;
   paintScore();if(meterOn)holdMeter(t);
  }
  const songView=playMode&&!practice&&bonus[mode];
  const pos=songView?(t-songView.phase)*songView.bpm/60:0;
  const focus=songView?encore.focusState(songView.slot,pos,quiet):null;
  c=ctx;c.setTransform(1,0,0,1,0,0);
  const between=course()&&['calibrate','loading','learned','briefing'].includes(page);
  const useCover=bonus[mode]&&(between||playMode&&practice);
  const drill=useCover&&tutorialArt?.[bonus[mode].slot===2?0:1];
  if(useCover&&!drill){c.fillStyle=bonus[mode].slot===2?'#32194d':'#091838';c.fillRect(0,0,W,H);return}
  const railTop=oy+scale*conveyorY;
  const painted=drill?scenes.practiceFrame(c,W,H,drill,railTop,bonus[mode].slot):songView&&scenes.frame(c,W,H,songView.slot,pos,quiet,focus,railTop);
  if(drill&&between)return;
  if(!painted&&!boxing()&&!backdrop){shop();c=ctx;c.setTransform(1,0,0,1,0,0)}
  const fx=mode==='endless'&&playMode&&!practice?phraseFx(t):null;
  if(fx){
   const zoom=1+.48*fx.zoom;
   c.translate(W/2+fx.pan*scale*.22,H/2-fx.lift*scale*.4);c.scale(zoom,zoom);
   c.drawImage(backdrop,-W/2,-H/2);
  }else if(!boxing()&&!painted)c.drawImage(backdrop,0,0);
  c.setTransform(scale,0,0,scale,ox,oy);
  if(playMode){
   const ratio=practice?practiceHud(t):!timed()?clamp(phaseAt(t)/locate(t).beats):clamp(t/Math.max(.1,chartEnd));
   if(!practice&&!timed()){
    const label=trackLabels[locate(t).track];
    post(topText,(mode==='punch'?'Cube Break':'Endless')+(small?'':' · '+label));
   }
   const shown=focusLoop?clamp((raw-focusLoop.start)/(focusLoop.end-focusLoop.start)):ratio;
   progress.style.transform='scaleX('+shown+')';
   if(boxing())punchFrame(t,true);else hammerFrame(t,fx,focus);
   if(page==='play'&&practice&&course()&&resumeTime===0&&clock()<0)print('Ready!',small?565:640,249,36,'#feff77');
   if(page==='play'&&resumeTime>0&&clock()<resumeTime)print('Resume in '+Math.ceil((resumeTime-clock())*2),small?565:640,249,36,'#feff77');
  }else if(boxing())punchFrame(t,false);else{belt(t,270);boothPreview(t)}
 }
 lobby();layout();preload();raf=requestAnimationFrame(frame);return done;


}
