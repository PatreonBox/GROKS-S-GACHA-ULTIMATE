// Background 01 and the track share a hue, with a darker floor under the hazards.
const palettes=[
 [48,103,177], [125,72,170], [37,130,118], [159,86,57], [69,94,165]
];
const first={spike:3,saw:0,endurance:1};
const read=(r,g,b)=>'rgb('+r+' '+g+' '+b+')';

export function drillAppearance(kind,seconds,reduced){
 const phase=Math.floor(seconds/15),step=(first[kind]+phase)%palettes.length;
 const after=(step+1)%palettes.length;
 const mix=reduced?0:Math.max(0,(seconds%15-14)/1);
 const color=palettes[step].map((part,i)=>Math.round(part+(palettes[after][i]-part)*mix));
 return {wall:read(...color),floor:color.map(v=>v/255*.79)};
}

const shards=Array.from({length:22},(_,i)=>{
 const angle=i*2.399963,force=58+i%5*31;
 return {dx:Math.cos(angle)*force,dy:Math.sin(angle)*force*.77,dz:62+i%6*24,size:2+i%4};
});

export function paintDrillDeath(g,x,z,age,color,reduced,y=0){
 if(age>.68||reduced&&age>.18)return;
 const elapsed=reduced?.095:age;
 const fade=Math.max(0,1-elapsed/.68),r=12+elapsed*144;
 g.ring(x,y+12,z,r,Math.max(3,r-3.6),2,'#f9ffff',{pitch:Math.PI/2,segments:24,light:1,alpha:fade*.88});
 if(reduced)return;
 const echo=6+elapsed*116;
 g.ring(x,y+15,z,echo,Math.max(2,echo-2.3),1.5,color,{pitch:Math.PI/2,segments:20,light:1,alpha:fade*.8});
 if(elapsed<.14){
  const flash=13+elapsed*56;
  g.box(x,y+16,z,flash,flash*.24,flash,'#fff5d5',{yaw:elapsed*10,roll:.77,light:1,alpha:(1-elapsed/.14)*.8});
 }
 for(const [i,{dx,dy,dz,size}] of shards.entries()){
  const height=Math.max(3,z+dz*elapsed-225*elapsed**2);
  const spin=(i%2?1:-1)*elapsed*8.3;
  g.box(x+dx*elapsed,y+13+dy*elapsed,height,size,size,size,i%3===0?'#fff2ce':i%3===1?color:'#d7faff',
   {roll:spin,pitch:spin*.63,yaw:spin*.44,light:1,alpha:fade});
 }
}
