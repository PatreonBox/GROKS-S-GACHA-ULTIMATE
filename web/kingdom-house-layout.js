const baseSize={width:3.15,depth:2.72};
const baseEntry={front:1.16,width:1.24,height:1.43,floor:.164,approach:2.55,inside:-.24};
const sizes=[
 [baseSize.width,baseSize.depth,3.26],
 [3.32,2.91,3.31],
 [3.56,3.56,3.86],
 [4.02,4.29,4.16],
 [4.50,5.04,4.48]
];

const geometry=sizes.map(([width,depth,height],index)=>{
 const scaleX=width/baseSize.width,scaleZ=depth/baseSize.depth;
 const entry={...baseEntry,front:baseEntry.front*scaleZ,width:baseEntry.width*scaleX,
  approach:baseEntry.approach+(depth-baseSize.depth)/2,inside:baseEntry.inside*scaleZ};
 return {level:index+1,size:{width,depth},height,scaleX,scaleZ,entry};
});

export function houseGeometry(level){
 return geometry[level-1]??geometry[0];
}

export const houseResidentCapacity=level=>houseGeometry(level).level>=3?2:1;
export const houseResidents=house=>[house.resident,house.roommate].filter(Boolean);

// Saves use the first six cells for the back and front rows. Keep those IDs
// and put the newly unlocked positions between the existing rows.
const columns=['Left','Center','Right'];
const roomLayouts=[
 {width:.8,depth:.92,rows:[['Back',-.46],['Front',.46]]},
 {width:.84,depth:.96,rows:[['Back',-.48],['Front',.48]]},
 {width:.92,depth:.70,rows:[['Back',-.70],['Front',.70],['Middle',0]]},
 {width:1.04,depth:.70,rows:[['Back',-1.05],['Front',1.05],['Rear middle',-.35],['Front middle',.35]]},
 {width:1.14,depth:.68,rows:[['Back',-1.36],['Front',1.36],['Rear middle',-.68],['Front middle',.68],['Center',0]]}
];
const roomCells=roomLayouts.map(({width,depth,rows})=>rows.flatMap(([row,z],index)=>columns.map((column,col)=>({
 id:index*columns.length+col,label:row+' '+column.toLowerCase(),x:(col-1)*width,z,width,depth
}))));

export function houseRoomCells(level){
 return roomCells[houseGeometry(level).level-1];
}

export function validHouseRoomCell(level,cell){
 return Number.isInteger(cell)&&cell>=0&&cell<houseRoomCells(level).length;
}
