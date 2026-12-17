export const clocks={
 '1+0':['Bullet',60,0],'2+1':['Bullet',120,1],
 '3+2':['Blitz',180,2],'5+0':['Blitz',300,0],
 '10+0':['Rapid',600,0],'15+10':['Rapid',900,10]
};
export const rivals={
 easy:{level:'Easy',range:[150,549],rating:350,art:'easy'},
 normal:{level:'Normal',range:[550,999],rating:750,art:'normal'},
 hard:{level:'Hard',range:[1000,1700],rating:1350,art:'demon-extreme'}
};
export const names={p:'Cube',n:'Robot',b:'Wave',r:'Spider',q:'Swing Copter',k:'Crowned Cube'};
export const roles={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'};
export const orbGoal=5;
export const bonusSeconds=clock=>clocks[clock][1]<=120?2:clocks[clock][1]<=300?4:8;
