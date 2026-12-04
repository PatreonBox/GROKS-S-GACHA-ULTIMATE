const storageKey='gdlb.audioLevels';
const defaultPercent=50;
const changes=new EventTarget();
const valid=value=>Number.isInteger(value)&&value>=0&&value<=100;
function readLevels(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(storageKey));}catch{}
 return {sfx:valid(saved?.sfx)?saved.sfx:defaultPercent,music:valid(saved?.music)?saved.music:defaultPercent};
}
const ambienceKey='gdlb.kingdomAmbience';
function readAmbience(){
 try{return localStorage.getItem(ambienceKey)!=='off';}catch{return true;}
}
let levels=readLevels(),ambience=readAmbience();
export const kingdomAmbienceEnabled=()=>ambience;
export function setKingdomAmbience(enabled){
 if(ambience===enabled)return;
 ambience=enabled;
 try{localStorage.setItem(ambienceKey,enabled?'on':'off');}catch{}
 changes.dispatchEvent(new Event('change'));
}
export const audioPercent=channel=>levels[channel];
export const musicVolume=base=>base*levels.music/100;
export function setAudioPercent(channel,value){
 if(!Object.hasOwn(levels,channel)||!valid(value)||levels[channel]===value)return;
 levels={...levels,[channel]:value};
 try{localStorage.setItem(storageKey,JSON.stringify(levels));}catch{}
 changes.dispatchEvent(new Event('change'));
}
export function onAudioLevels(update){
 changes.addEventListener('change',update);
 return ()=>changes.removeEventListener('change',update);
}
if(typeof window!=='undefined')window.addEventListener('storage',event=>{
 if(event.key!==storageKey&&event.key!==ambienceKey&&event.key!==null)return;
 levels=readLevels();ambience=readAmbience();changes.dispatchEvent(new Event('change'));
});
