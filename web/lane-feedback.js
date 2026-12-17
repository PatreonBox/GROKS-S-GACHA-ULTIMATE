// Start the wind-up at the simulation event. Hit sounds, shatter, recoil,
// damage numbers and KO all land on the same visual frame.
export const contactTicks=f=>f.label?0:f.signature?6:f.ranged?4:3;
export const laneMove=f=>({...f,signature:!!f.signature,arenaScene:f.scene??f.sourceCard,moveSlot:f.slot,
 kind:f.ko?'knockout':f.kind||'damage',amount:f.damage,absorbed:f.shield});
