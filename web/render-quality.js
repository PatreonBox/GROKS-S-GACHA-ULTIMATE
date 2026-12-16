// A device preference shared by the interface and the separately bundled scenes.
const key='gdlb.visuals.quality';
const normalize=value=>value==='low'||value==='ultra'?value:'high';
const root=globalThis.document?.documentElement;
function saved(){
 try{return normalize(localStorage.getItem(key))}catch{return 'high'}
}
function apply(value){
 if(root)root.dataset.quality=value;
 const field=globalThis.document?.getElementById('renderQuality');
 if(field)field.value=value;
}
if(!root?.dataset?.quality)apply(saved());
export const qualityMode=()=>root?.dataset?.quality||'high';
export const lowDetail=()=>qualityMode()!=='high';
export const ultraPerformance=()=>qualityMode()==='ultra';
export const pixelRatio=()=>Math.min(globalThis.devicePixelRatio||1,ultraPerformance()?.65:lowDetail()?.9:Infinity);
export function setQuality(value){
 value=normalize(value);
 try{localStorage.setItem(key,value)}catch{}
 apply(value);
}
globalThis.window?.addEventListener('storage',e=>{
 if(e.key===key||e.key===null)apply(saved());
});
