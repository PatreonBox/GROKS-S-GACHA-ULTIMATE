import {releaseMusic} from './lineup.js';

const el=id=>document.getElementById(id);
export function setupMusic(preview){
 const song=el('song'),reel=el('reel'),mute=el('mute'),volume=el('volume'),video=el('video'),music=el('music');
 let saved={};
 try{saved=JSON.parse(localStorage.getItem('gdk-menu'))||{}}catch{}
 volume.value=Number.isFinite(saved.volume)?saved.volume:30;
 music.checked=saved.music!==false;
 video.checked=saved.video??!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let key='',mix=false,slot=0,resume=0,lastWrite=-1,failed=0,hold=false,phase='',context,wet,output;
 let blocked=false;
 let analyser,bins,floor=0,pulse=0,previous=0;
 // Compare the bass transient to the recent level, so a loud, sustained
 // chord doesn't keep the logo enlarged. No extra audio output path.
 function beat(now){
  if(!analyser||hold||song.paused||!enabled()||context.state!=='running'){
   previous=floor=pulse=0;return 0;
  }
  analyser.getFloatFrequencyData(bins);
  const lo=Math.max(1,Math.ceil(38*analyser.fftSize/context.sampleRate));
  const hi=Math.ceil(200*analyser.fftSize/context.sampleRate);
  let power=0;
  for(let i=lo;i<=hi;i++)power+=10**(bins[i]/10);
  const energy=Math.sqrt(power);
  const dt=Math.min(160,now-previous);
  if(!previous||now-previous>450)floor=energy;
  previous=now;
  floor+=(energy-floor)*(1-Math.exp(-dt/330));
  const attack=Math.min(1,Math.max(0,(energy-floor*1.09)/(.008+floor*.84)));
  pulse=Math.max(attack,pulse*Math.exp(-dt/112));
  return pulse;
 }
 const enabled=()=>music.checked&&+volume.value>0;
 const level=()=>enabled()?+volume.value/100:0;
 function room(){
  // Keep direct HTML audio if the browser has not allowed a Web Audio
  // context yet. Once connected, the same element supplies every track.
  if(!window.AudioContext||!enabled()||hold)return;
  try{
   context??=new AudioContext();
   if(context.state!=='running'){
    context.onstatechange=()=>{if(context.state==='running'&&!output)room()};
    context.resume().catch(()=>{});return;
   }
   if(output)return;
   const impulse=context.createBuffer(2,Math.ceil(context.sampleRate*1.8),context.sampleRate);
   for(let i=0;i<2;i++){
    const data=impulse.getChannelData(i);
    for(let t=0;t<data.length;t++)data[t]=(Math.random()*2-1)*Math.pow(1-t/data.length,3);
   }
   const convolver=context.createConvolver();convolver.buffer=impulse;
   wet=context.createGain();wet.gain.value=0;
   output=context.createGain();
   output.connect(context.destination);
   const source=context.createMediaElementSource(song);
   source.connect(output);
   analyser=context.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.26;
   bins=new Float32Array(analyser.frequencyBinCount);source.connect(analyser);
   source.connect(convolver).connect(wet).connect(output);
   tone();
  }catch{}
 }
 function tone(){
  if(!output)return;
  const time=context.currentTime;
  wet.gain.setTargetAtTime(({hour:.16,minute:.28,final:.36})[phase]||0,time,.28);
  output.gain.setTargetAtTime(enabled()&&!hold?1:0,time,.015);
 }
 function chime(notes){
  if(!output||!enabled()||hold)return;
  notes.forEach((hz,i)=>{
   const t=context.currentTime+i*.095,osc=context.createOscillator(),env=context.createGain();
   osc.frequency.value=hz;
   env.gain.setValueAtTime(0,t);
   env.gain.linearRampToValueAtTime(.24*level(),t+.012);
   env.gain.exponentialRampToValueAtTime(.0001,t+.68);
   osc.connect(env).connect(output);osc.start(t);osc.stop(t+.7);
  });
 }
 function remember(){
  if(preview||!key||resume||song.error)return;
  try{localStorage.setItem(key,JSON.stringify({slot,time:song.currentTime}))}catch{}
 }
 function updateMusicButton(){
  const on=enabled(),retry=on&&(blocked||song.error);
  mute.firstElementChild.src=retry?'/assets/ui/game-play.webp':'/assets/ui/music-'+(on?'on':'off')+'.webp';
  mute.title=retry||!on?'Play music':'Mute music';
  mute.setAttribute('aria-label',mute.title);
  mute.setAttribute('aria-pressed',String(on&&!retry));
 }
 function sync(){
  song.volume=level();tone();
  el('level').textContent=volume.value+'%';
  updateMusicButton();
  if(!enabled()||hold)song.pause();
  else if(key&&song.paused&&!song.error){
   song.play().catch(error=>{
    if(error.name==='NotAllowedError'&&enabled()&&!hold&&song.paused){
     blocked=true;updateMusicButton();
    }
   });
  }
  if(!key||!video.checked||document.hidden||hold)reel.pause();
  else if(reel.paused)reel.play().catch(()=>{});
 }
 function seek(){
  if(resume&&Number.isFinite(song.duration)){
   if(resume<song.duration-.1)song.currentTime=resume;
   resume=0;
  }
 }
 function load(index,time=0){
  slot=index;resume=time;lastWrite=-1;
  const item=releaseMusic[slot];
  el('radio').title=item.title;
  el('slot').textContent='Launch mix   '+(slot+1)+' / '+releaseMusic.length;
  el('track').textContent=item.title;el('trackInfo').textContent=item.title;
  el('elapsed').value=0;
  el('radio').hidden=!mix;
  song.loop=!mix;
  if(song.getAttribute('src')!==item.src||song.error){song.src=item.src;song.load()}
  else{if(!resume&&song.currentTime>0)song.currentTime=0;seek()}
  sync();
 }
 const advance=()=>load((slot+1)%releaseMusic.length);
 song.onloadedmetadata=seek;
 song.onended=()=>{if(mix)advance()};
 song.onerror=()=>{
  if(mix&&++failed<releaseMusic.length)advance();
  else updateMusicButton();
 };
 song.onplaying=()=>{
  failed=0;blocked=false;updateMusicButton();
  el('radio').classList.add('playing');room();
 };
 song.onpause=()=>{el('radio').classList.remove('playing');remember()};
 song.ontimeupdate=()=>{
  el('elapsed').value=song.currentTime/song.duration||0;
  if(lastWrite!==Math.floor(song.currentTime)){remember();lastWrite=Math.floor(song.currentTime)}
 };
 function save(){
  if(!preview)try{localStorage.setItem('gdk-menu',JSON.stringify({music:music.checked,volume:+volume.value,video:video.checked}))}catch{}
  sync();
 }
 mute.onclick=()=>{
  if(enabled()&&(blocked||song.error)){
   if(song.error){failed=0;load(slot)}else sync();
   return;
  }
  music.checked=!enabled();
  if(music.checked&&!+volume.value)volume.value=30;
  save();
 };
 music.onchange=()=>{if(music.checked&&!+volume.value)volume.value=30;save()};
 video.onchange=save;
 volume.oninput=()=>{music.checked=+volume.value>0;save()};
 document.addEventListener('visibilitychange',()=>{remember();sync()});
 window.addEventListener('pagehide',()=>{remember();hold=true;song.pause();reel.pause()});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 for(const event of ['pointerdown','pointerup','keydown','click'])document.addEventListener(event,e=>{
  if(!key||!enabled()||hold||mute.contains(e.target))return;
  if(song.paused)sync();
  room();
 },{passive:true});
 // Wait for the server to identify the event before starting audio.
 sync();
 return {
  start(event){
   const next=event?'gdk.launch.mix.'+event:'gdk.title.boss';
   if(next===key)return;
   remember();key=next;mix=!!event;failed=0;
   let point;
   if(!preview)try{point=JSON.parse(localStorage.getItem(key))}catch{}
   const index=point?.slot;
   load(mix&&Number.isInteger(index)&&index>=0&&index<releaseMusic.length?index:0,
    Number.isFinite(point?.time)&&point.time>0?point.time:0);
  },
  stage(next,beat){
   const changed=phase!==next;phase=next;tone();
   if(phase==='final'&&beat)chime([beat<4?988:740]);
   else if(changed&&next==='minute')chime([330,494,660]);
   else if(changed&&next==='hour')chime([392,587]);
  },
  beat,
  level,
  suspend(value){hold=value;sync()}
 };
}
