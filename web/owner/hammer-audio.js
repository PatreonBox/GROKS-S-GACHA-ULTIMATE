// Audio stays on the studio's music bus. There is one transport for the
// library and a separate, explicitly started transport for a run.
export const lobbyTempo=88;
export const loopIn=.3;
export const loopOut=loopIn+116*60/lobbyTempo;
export const samples={lounge:{bpm:lobbyTempo,phase:.675,level:.42},stage3:{level:.40},stage4:{level:.40}};

export function jukebox({scenes,track,songs,open,signal}){
 const buffers=new Map();
 let playing,request=0,target='',muted=false,waiting='',failed=false;
 async function buffer(name){
  if(!buffers.has(name)){
   const pending=(async()=>{
    const data=await (name==='lounge'?scenes.sealed('lounge'):track(name));
    const decoder=new OfflineAudioContext(2,1,32000);
    const decoded=await decoder.decodeAudioData(data.slice(0));
    if(name==='lounge'&&decoded.duration<loopOut)throw Error('Menu track incomplete');
    return decoded;
   })().catch(err=>{buffers.delete(name);throw err});
   buffers.set(name,pending);
  }
  return buffers.get(name);
 }
 function retire(entry,time=.14){
  if(!entry)return;
  const {audio,source,fader}=entry,at=audio.currentTime;
  const param=fader.gain;
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(at);
  else{const v=param.value;param.cancelScheduledValues(at);param.setValueAtTime(v,at)}
  param.linearRampToValueAtTime(0,at+time);
  source.stop(at+time+.008);
 }
 function stop(){
  request++;waiting='';retire(playing,.055);playing=null;
 }
 async function cue(name){
  target=name;
  if(!name||muted||document.hidden||signal.aborted){stop();return}
  if(waiting===name)return;
  const id=++request;
  failed=false;
  if(playing?.name===name){waiting='';return}
  waiting=name;
  try{
   const {audio,bus}=open();
   if(audio.state!=='running')void audio.resume().catch(()=>{});
   const data=await buffer(name);
   if(id!==request||signal.aborted)return;
   const source=audio.createBufferSource(),fader=audio.createGain(),start=audio.currentTime+.008;
   source.buffer=data;source.loop=true;
   const track=songs[name]||samples.lounge;
   source.loopStart=name==='lounge'?loopIn:0;
   source.loopEnd=name==='lounge'?loopOut:Math.min(data.duration,32*60/track.bpm);
   source.connect(fader).connect(bus);
   source.onended=()=>{source.disconnect();fader.disconnect()};
   fader.gain.setValueAtTime(0,start);
   fader.gain.linearRampToValueAtTime(samples[name].level,start+.115);
   source.start(start,source.loopStart);
   retire(playing);
   playing={name,source,fader,audio,start,track};
  }catch{
   if(request===id&&!signal.aborted)failed=true;
  }finally{if(request===id)waiting=''}
 }
 function tick(){
  if(!playing)return {silent:true,failed,muted,pulse:0,fraction:0};
  const {track,source,audio,start,name}=playing;
  const silent=audio.state!=='running',span=source.loopEnd-source.loopStart;
  const t=Math.max(0,audio.currentTime-start)%span;
  const beat=(t+source.loopStart-track.phase)*track.bpm/60;
  return {name,silent,muted,failed,pulse:silent?0:Math.pow(1-(beat-Math.floor(beat)),4),fraction:t/span};
 }
 function unlock(){
  if(!target||muted||signal.aborted)return;
  const {audio}=open();
  if(audio.state!=='running')void audio.resume().catch(()=>{});
 }
 function toggle(){
  if(!muted&&(failed||playing&&playing.audio.state!=='running')){unlock();cue(target);return}
  muted=!muted;cue(target);
 }
 document.addEventListener('visibilitychange',()=>cue(target),{signal});
 signal.addEventListener('abort',()=>{stop();buffers.clear()},{once:true});
 return {cue,tick,unlock,toggle,buffer};
}
