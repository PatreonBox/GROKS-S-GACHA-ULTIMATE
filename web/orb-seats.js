// Clockwise from the host. The left and right chairs share one axis.
export function seatAngles(size){
 return size===2?[0,Math.PI]:size===3?[0,-Math.PI*2/3,Math.PI*2/3]:[0,-Math.PI/2,Math.PI,Math.PI/2];
}
export function rivalsInOrder(players,you){
 const start=players.findIndex(p=>p.id===you)+1;
 return [...players.slice(start),...players.slice(0,start)].filter(p=>p.id!==you&&!p.out&&p.hp>0);
}
