export const seasonOne={
 id:1,start:Date.parse('2026-12-14T22:00:00+07:00'),end:Date.parse('2026-12-28T22:00:00+07:00')
};
const prizes={
 Grey:[[3,0],[3,0]],Violet:[[10,0],[10,0]],Pink:[[20,0],[20,0],[30,50]],
 Teal:[[35,100],[40,300],[40,300]],Coral:[[50,400],[50,400],[55,550]],
 Emerald:[[75,700],[75,700],[80,800]],Bronze:[[100,1000],[100,1000],[100,1000]],
 Silver:[[150,1500],[150,1500],[165,2000]],Gold:[[200,2000],[200,2000],[250,3000]],
 Diamond:[[350,4000],[350,4000],[500,5000]],Champion:[[750,7500]]
};
export function seasonPrize(rank){
 const [keys,gems]=prizes[rank.name.split(' ')[0]][(rank.division||1)-1];
 return {keys,gems:Math.round(gems*1.3)};
}
export function seasonStatus(now=Date.now()){
 const {start,end}=seasonOne;
 if(now>=end)return 'Season 1 ended';
 const upcoming=now<start,seconds=Math.ceil(((upcoming?start:end)-now)/1000);
 const clock=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 return (upcoming?'Starts in ':'Ends in ')+Math.floor(seconds/86400)+'d '+clock;
}
