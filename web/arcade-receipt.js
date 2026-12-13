// A match summary shows the winner's prize to everyone. Only animate this seat's payout.
export function seatKeys({room,you,spectator}){
 if(!room||room.phase!=='finished'||spectator)return 0;
 if(room.kind==='guess')return room.guess?.rewards?.[you]??0;
 return room.winner===you?room.keys||0:0;
}

// Result screens can be reopened or refreshed. Receipts never grant currency themselves.
export function createArcadeReceipt({applyWallet,rewards,sound}){
 const seen=new Set();
 function firstVisit(id){
  if(!id)return true;
  if(seen.has(id))return false;
  seen.add(id);
  if(seen.size>80)seen.delete(seen.values().next().value);
  try{
   const key='gdkingdom.arcade.receipts';
   const history=JSON.parse(sessionStorage.getItem(key)||'[]');
   if(history.includes(id))return false;
   sessionStorage.setItem(key,JSON.stringify([...history.slice(-39),id]));
  }catch{/* Storage may be disabled. The in-memory history still applies. */}
  return true;
 }
 return function receive(wallet,keys=0,anchor,id){
  const credit=Number.isSafeInteger(keys)&&keys>0&&keys<=wallet.demonKeys&&firstVisit(id);
  const ticket=credit?rewards.reserve('demonKeys',keys):null;
  applyWallet(wallet);
  if(!ticket)return;
  const box=anchor?.getBoundingClientRect();
  const visible=box?.width&&box.height&&box.top>=0&&box.bottom<=innerHeight&&box.left>=0&&box.right<=innerWidth;
  const origin=visible?anchor:{x:innerWidth/2,y:innerHeight*.61};
  rewards.launch(ticket,origin,{front:true,arcade:true,onLand:()=>sound.keyReward()});
 };
}
