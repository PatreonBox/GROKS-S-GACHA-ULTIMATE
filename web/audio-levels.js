const storageKey='gdlb.audioLevels';
const defaultPercent=50;
const changes=new EventTarget();
const valid=value=>Number.isInteger(value)&&value>=0&&value<=100;
function readLevels(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(storageKey));}catch{}
 return {sfx:valid(saved?.sfx)?saved.sfx:defaultPercent,music:valid(saved?.music)?saved.music:defaultPercent};
}
let levels=readLevels();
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
 if(event.key===storageKey||event.key===null){levels=readLevels();changes.dispatchEvent(new Event('change'));}
});
