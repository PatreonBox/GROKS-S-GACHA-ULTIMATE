// The next seat's clock starts after the impact, hand-off and any new load.
export const orbMaxHp=5;
export const canRecover=(hp,stage)=>stage<3&&hp>1&&hp<orbMaxHp;
export const passMs=1350;
export const mixMs=4900;
export const dealMs=650;

// Impact is public. Between shots only the scanning player has a color.
export function orbCoreColor({scan,amp},move,age){
 if(age<.82&&move?.color)return move.color;
 return scan||(amp?'pink':'green');
}

// Only public pre-move information affects the wait. A red and a yellow
// charge at the same table must give exactly the same cues.
export function windupMs(action,actor,target,amp,left){
 const risk=(orbMaxHp-(target?.hp??actor.hp))*360+(target!==actor?(orbMaxHp-actor.hp)*120:0);
 if(action==='pulse'){
  const critical=target.hp<=(amp?2:1);
  return 1150+risk+(critical?380:0)+(amp?240:0)+(left<=2?180:0);
 }
 const duration={drink:1170,scan:870,amp:960,cuffs:850,heal:980}[action];
 return duration+Math.round(risk*.26);
}

// Decorative samples use the counts alone. Each exchange gets its own pair
// of lanes, so two samples never occupy the same slot or cross on one line.
export function mixSamples([live,blank],random=Math.random){
 const slots=Array.from({length:live+blank},(_,i)=>({kind:i<live?'live':'blank',steps:[]}));
 for(let i=slots.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [slots[i],slots[j]]=[slots[j],slots[i]];
 }
 const dots=slots.slice(),side=random()<.5?0:1;
 for(let step=0;step<4;step++){
  const first=(side+step)%2;
  for(let i=first;i+1<slots.length;i+=2){
   if(i!==first&&random()<.22)continue;
   [slots[i],slots[i+1]]=[slots[i+1],slots[i]];
  }
  slots.forEach((dot,i)=>dot.steps.push(i));
 }
 return dots;
}
