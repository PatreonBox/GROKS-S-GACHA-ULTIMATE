export const clocks={
 '1+0':['Bullet',60,0],'2+1':['Bullet',120,1],
 '3+2':['Blitz',180,2],'5+0':['Blitz',300,0],
 '10+0':['Rapid',600,0],'15+10':['Rapid',900,10]
};
export const rivals={
 easy:{name:'Pip',level:'Easy',rating:650,art:'easy'},
 normal:{name:'Pulse',level:'Normal',rating:1100,art:'normal'},
 hard:{name:'Havoc',level:'Hard',rating:1550,art:'demon-extreme'}
};
export const names={p:'Cube',n:'Robot',b:'Wave',r:'Kingdom Tower',q:'Swing Copter',k:'Crowned Cube'};
export const roles={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'};
export const orbGoal=5;
export const bonusSeconds=clock=>clocks[clock][1]<=120?2:clocks[clock][1]<=300?4:8;
