const key='gdlb.visuals.demon-subtiers';
function savedSubtiers(){
 try{return localStorage.getItem(key)!=='off'}catch{return true}
}
let subtiers=savedSubtiers();
function apply(){
 globalThis.document?.documentElement.toggleAttribute('data-classic-demons',!subtiers);
}
apply();

export const demonSubtiersEnabled=()=>subtiers;
export function setDemonSubtiers(enabled){
 subtiers=Boolean(enabled);
 try{localStorage.setItem(key,subtiers?'on':'off')}catch{/* Keep the setting for this page. */}
 apply();
}
globalThis.window?.addEventListener('storage',event=>{
 if(event.key!==key&&event.key!==null)return;
 subtiers=savedSubtiers();apply();
 const input=document.getElementById('demonSubtiers');
 if(input)input.checked=subtiers;
});
