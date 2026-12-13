const testAudio=typeof location!=='undefined'&&new URLSearchParams(location.search).has('gd-test');
const preferenceStorage=()=>testAudio?sessionStorage:localStorage;
const storageKey='gdlb.audioLevels';
const defaultPercent=key=>key==='music'?44:50;
const changes=new EventTarget();
const valid=value=>Number.isInteger(value)&&value>=0&&value<=100;
function readLevels(){
 let saved;
 try{saved=JSON.parse(preferenceStorage().getItem(storageKey));}catch{}
 const channel=key=>valid(saved?.[key])?saved[key]:defaultPercent(key);
 const previous=key=>channel(key)||(valid(saved?.previous?.[key])&&saved.previous[key])||defaultPercent(key);
 return {sfx:channel('sfx'),music:channel('music'),previous:{sfx:previous('sfx'),music:previous('music')}};
}
const ambienceKey='gdlb.kingdomAmbience';
function readAmbience(){
 try{return preferenceStorage().getItem(ambienceKey)!=='off';}catch{return true;}
}
let levels=readLevels(),ambience=readAmbience();
export const kingdomAmbienceEnabled=()=>ambience;
export function setKingdomAmbience(enabled){
 if(ambience===enabled)return;
 ambience=enabled;
 try{preferenceStorage().setItem(ambienceKey,enabled?'on':'off');}catch{}
 changes.dispatchEvent(new Event('change'));
}
export const audioPercent=channel=>levels[channel];
export const musicVolume=base=>base*levels.music/100*.60;
export function setAudioPercent(channel,value){
 if(!Object.hasOwn(levels.previous,channel)||!valid(value)||levels[channel]===value)return;
 levels={...levels,[channel]:value,previous:{...levels.previous,[channel]:value||levels[channel]}};
 try{preferenceStorage().setItem(storageKey,JSON.stringify(levels));}catch{}
 changes.dispatchEvent(new Event('change'));
}
export function toggleAudioChannel(channel){
 setAudioPercent(channel,levels[channel]?0:levels.previous[channel]);
}
export function onAudioLevels(update){
 changes.addEventListener('change',update);
 return ()=>changes.removeEventListener('change',update);
}
if(typeof window!=='undefined')window.addEventListener('storage',event=>{
 if(event.key!==storageKey&&event.key!==ambienceKey&&event.key!==null)return;
 levels=readLevels();ambience=readAmbience();changes.dispatchEvent(new Event('change'));
});
