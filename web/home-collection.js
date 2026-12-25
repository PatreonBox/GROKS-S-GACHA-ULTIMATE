// Cosmetic only. Each house stores one display slot. A bond is tied to the
// displayed card and survives moving it to a different house.
export const framePrices={aurora:{mana:180,stars:0},solar:{mana:0,stars:6}};
export const bondLevel=visits=>1+Math.min(4,Math.floor(Math.max(0,visits||0)/3));
export const visitDelay=15*60*1000;
export function homeDisplay(w,records,{houseId,id,op,frame},now){
 const k=w.kingdom,h=k?.houses?.find(h=>h.id===houseId);
 if(!h)throw Error('Choose a house on your plot.');
 if(op==='remove'){
  delete h.display;
  return {houseId};
 }
 const card=Number.isSafeInteger(id)&&records.find(c=>c.id===id&&c.copies>0&&c.row);
 if(!card)throw Error('Choose a card in your collection.');
 if(op==='place'){
  const all=[...k.houses,...(k.storage||[])];
  const prior=all.find(r=>r.display?.id===id);
  const display=prior?.display||{id,title:String(card.row[1]).slice(0,100),visits:0};
  if(prior&&prior!==h)delete prior.display;
  h.display=display;
  return {id,level:bondLevel(display.visits)};
 }
 const d=h.display;
 if(!d||d.id!==id)throw Error('The displayed card changed.');
 if(op==='hello'){
  if(d.visits>=12)throw Error('Friendship is already level 5.');
  if(d.last!=null&&now<d.last+visitDelay)throw Error('This card is resting. Visit again in a few minutes.');
  d.last=now;d.visits++;
  return {id,level:bondLevel(d.visits)};
 }
 if(op!=='frame'||frame!=='classic'&&!Object.hasOwn(framePrices,frame))throw Error('Choose a frame.');
 const unlocked=k.displayFrames||[];
 if(frame!=='classic'&&!unlocked.includes(frame)){
  const {mana,stars}=framePrices[frame];
  if((k.mana||0)<mana||(k.stars||0)<stars)throw Error('You need more Mana Orbs or Stars.');
  if(mana)k.mana-=mana;
  if(stars)k.stars=(Math.round(k.stars*10)-stars*10)/10;
  k.displayFrames=[...unlocked,frame];
 }
 h.frame=frame;
 return {id,frame};
}
