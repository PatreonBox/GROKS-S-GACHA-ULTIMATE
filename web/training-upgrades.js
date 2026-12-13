// Earn currency on the same verified finish that awards training. Never accept a balance from the client.
export const tools={
 hammer:{title:'Hammer',costs:[2000,4000],icon:'hammer'},
 undo:{title:'Undo 2 drops',costs:[5000,8000],icon:'retry'},
 bigger:{title:'+1 Bigger balls',costs:[12000],icon:'zoomIn'},
 boost:{title:'Boost start',costs:[150],icon:'fire'}
};
export const hammerMaxTier=8;
export function bankTraining(wallet,saw,amount){
 const store=wallet.trainingShop??={};
 const key=saw?'clears':'points',total=saw?'totalClears':'totalPoints';
 store[key]=(store[key]||0)+amount;
 store[total]=(store[total]||0)+amount;
 if(!saw)store.completed=true;
}
export function shopOrder(wallet,{id,level,enabled}){
 if(!Object.hasOwn(tools,id))throw Error('Select an upgrade.');
 const saw=id==='boost',store=wallet.trainingShop??={};
 if(!saw&&(wallet.difficultyRun||!store.completed))throw Error('Bank your Level Difficulty score to open the shop.');
 if(saw&&Object.values(wallet.drills||{}).some(d=>d.kind==='saw'))throw Error('Bank your Saw Run before changing Boost start.');
 if((store[id]||0)!==level)throw Error('This upgrade changed. Reopen the shop.');
 if(enabled!==undefined){
  if(!saw||level!==1||typeof enabled!=='boolean')throw Error('Unlock Boost start first.');
  store.enabled=enabled;
  return;
 }
 const cost=tools[id].costs[level],currency=saw?'clears':'points';
 if(!cost)throw Error('Fully upgraded.');
 if((store[currency]||0)<cost)throw Error('You need more '+currency+'.');
 store[currency]-=cost;
 store[id]=level+1;
 if(saw)store.enabled=true;
}
