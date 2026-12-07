export const mineIcon=name=>'/interface-art/mine/gd/'+name+'.webp';
export const scratchArt='/assets/mine/shopkeeper.webp';

const coin='/assets/packs/coin.png',tap='#ffdb82',auto='#87eff7',forge='#ceaeff';
const trackColors=[tap,auto,forge];
const minutes=count=>count*60_000;
function branch(column,art,id,name,parent,price,requires,effects,description){
 return {id,name,parents:parent?[parent].flat():[],price,requires,description,
  art:art.startsWith('/')?art:mineIcon(art),color:trackColors[column],...effects};
}
const hit=(...args)=>branch(0,...args);
const run=(...args)=>branch(1,...args);
const make=(...args)=>branch(2,...args);

const layers=[
 [run(coin,'pick','Prospector’s Pick',null,60,['cursor',1],{tap:.3},'+0.3 coins per tap')],
 [
  hit('hand','grip','Weighted Tap','pick',180,['cursor',4],{tap:.6},'+0.6 coins per tap'),
  run('clock','clockwork','Clockwork','pick',450,['cursor',8],{rate:25},'+25% machine income'),
  make('gear','dies','Reinforced Dies','pick',710,['press',2],{doubles:['press']},'2× Saw Press output')
 ],
 [
  hit('pad','spring','Spring Load','grip',900,['cursor',14],{tap:1.2},'+1.2 coins per tap'),
  run('hand','redial','Turbo Cursor','clockwork',2_600,['cursor',20],{doubles:['cursor'],tap:.8},'2× Auto Cursor output and +0.8 coins per tap'),
  make('/card-art/backs/spider.webp','silkfeed','Silk Feed','dies',5_500,['spider',3],{doubles:['spider']},'2× Spider Grab output')
 ],
 [
  hit('tools','hammer','Forge Hammer','spring',7_500,['press',12],{tap:3,tapRateBp:20},'+3 coins and 0.2% of base machine output per tap'),
  run('orbs','relay','Relay Switch','redial',15_000,['spider',10],{rate:30},'+30% machine income'),
  make('shopkeeper','network','Mint Network','silkfeed',29_000,['mint',4],{doubles:['mint']},'2× Shopkeeper output')
 ],
 [
  hit('rocket','quickstrike','Quick Strike','hammer',40_000,['spider',14],{tap:7},'+7 coins per tap'),
  run('clock','shifts','Extra Shift','relay',64_000,['mint',8],{rate:55},'+55% machine income'),
  make('silver','receipts','Golden Receipts','network',165_000,['mint',12],{tap:9,rate:35},'+9 coins per tap and +35% machine income')
 ],
 [
  hit('crystal','diamond','Diamond Pick','quickstrike',480_000,['scratch',6],{tap:21,tapRateBp:30},'+21 coins and 0.3% of base machine output per tap'),
  run('hand','swarm','Cursor Swarm','shifts',1_150_000,['cursor',40],{doubles:['cursor','spider'],rate:45},'2× Auto Cursor and Spider Grab output and +45% machine income'),
  make('ice','cooling','Crystal Cooling','receipts',1_850_000,['reactor',3],{doubles:['reactor']},'2× Crystal Reactor output')
 ],
 [
  hit('tools','titan','Titan Hammer','diamond',4_800_000,['reactor',8],{tap:95,tapRateBp:35},'+95 coins and 0.35% of base machine output per tap'),
  run('fire','overdrive','Overdrive','swarm',8_500_000,['reactor',10],{rate:125},'+125% machine income'),
  make('crystal','resonance','Crystal Resonance','cooling',18_000_000,['reactor',12],{doubles:['scratch'],rate:40},'2× Scratch output and +40% machine income')
 ],
 [
  hit('spark','prismtap','Prism Strike','titan',45_000_000,['reactor',16],{tap:160},'+160 coins per tap'),
  run(scratchArt,'cycle','Scratch Cycle','overdrive',100_000_000,['scratch',20],{doubles:['scratch','mint'],workMs:minutes(30)},'2× Scratch and Shopkeeper output'),
  make('tools','prismdies','Prism Dies','resonance',180_000_000,['foundry',2],{doubles:['press','spider','mint']},'2× Saw Press, Spider Grab and Shopkeeper output')
 ],
 [
  hit('orbs','pulsedriver','Pulse Driver','prismtap',630_000_000,['reactor',25],{tap:460,tapRateBp:40},'+460 coins and 0.4% of base machine output per tap'),
  run('moon','nightshift','Night Shift','cycle',1_350_000_000,['foundry',10],{rate:100},'+100% machine income'),
  make('fire','fusion','Fusion Core','prismdies',2_500_000_000,['foundry',16],{doubles:['reactor','foundry']},'2× Crystal Reactor and Demon Foundry output')
 ],
 [
  hit('pad','echo','Echo Strike','pulsedriver',6_000_000_000,['foundry',22],{tap:850,tapRateBp:50},'+850 coins and 0.5% of base machine output per tap'),
  run('crystal','refraction','Refraction','nightshift',12_000_000_000,['reactor',35],{rate:150,workMs:minutes(75)},'+150% machine income'),
  make('fire','embercrew','Ember Crew','fusion',18_000_000_000,['foundry',25],{rate:90},'+90% machine income')
 ],
 [
  hit('crystal','precision','Precision Cut','echo',38_000_000_000,['foundry',32],{tap:1750,tapRateBp:55},'+1,750 coins and 0.55% of base machine output per tap'),
  run('moon','moonprint','Moonlight Mint','refraction',65_000_000_000,['foundry',34],{rate:170},'+170% machine income'),
  make('/assets/faces/demon-extreme.webp','parallel','Parallel Foundry','embercrew',100_000_000_000,['foundry',38],
   {doubles:['foundry'],workMs:minutes(120)},'2× Demon Foundry output')
 ],
 [
  hit('tools','counterweight','Heavy Tap','precision',68_000_000_000,['foundry',34],
   {tap:3200,tapRateBp:35},'+3,200 coins and 0.35% of base machine output per tap'),
  run('crown','archive','Golden Archive',['precision','moonprint','parallel'],285_000_000_000,['foundry',48],
   {tap:2400,rate:250,workMs:minutes(150)},'+2,400 coins per tap and +250% machine income'),
  make('gear','mirrorpress','Mirror Press','parallel',98_000_000_000,['press',40],
   {doubles:['press','reactor'],rate:65,gemCost:5},'2× Saw Press and Crystal Reactor output and +65% machine income')
 ],
 [
  hit('spark','kinetic','Kinetic Strike','counterweight',145_000_000_000,['cursor',60],
   {tap:6000,tapRateBp:45,gemCost:8},'+6,000 coins and 0.45% of base machine output per tap'),
  run('crown','vaultseal','Royal Reserve','archive',1_450_000_000_000,['foundry',60],
   {tap:5000,rate:225,workMs:minutes(180)},'+5,000 coins per tap and +225% machine income'),
  make(scratchArt,'catalyst','Scratch Catalyst',['mirrorpress','cycle'],210_000_000_000,['scratch',45],
   {doubles:['scratch','mint'],rate:120},'2× Scratch and Shopkeeper output and +120% machine income')
 ],
 [
  hit('pad','shockwave','Shockwave','kinetic',420_000_000_000,['foundry',44],
   {tap:9000,tapRateBp:50},'+9,000 coins and 0.5% of base machine output per tap'),
  run('clock','secondwind','Second Wind','vaultseal',600_000_000_000,['foundry',62],
   {rate:150,gemCost:10},'+150% machine income'),
  make('fire','tempered','Tempered Foundry','catalyst',720_000_000_000,['foundry',52],
   {doubles:['reactor','foundry'],gemCost:12},'2× Crystal Reactor and Demon Foundry output')
 ],
 [
  hit('crystal','seismic','Seismic Tap',['shockwave','secondwind'],1_000_000_000_000,['foundry',54],
   {tap:15000,tapRateBp:60},'+15,000 coins and 0.6% of base machine output per tap'),
  run('orbs','feedback','Feedback Loop','secondwind',1_350_000_000_000,['reactor',60],
   {rate:180},'+180% machine income'),
  make('silver','royaldies','Royal Dies','tempered',1_800_000_000_000,['foundry',64],
   {doubles:['foundry','scratch','spider']},'2× Demon Foundry, Scratch and Spider Grab output')
 ],
 [
  hit('spark','goldenstrike','Golden Strike','seismic',2_400_000_000_000,['cursor',72],
   {tap:25000,tapRateBp:75,gemCost:15},'+25,000 coins and 0.75% of base machine output per tap'),
  run('crystal','mintengine','Mint Engine',['feedback','royaldies'],3_150_000_000_000,['reactor',75],
   {rate:200,gemCost:20},'+200% machine income'),
  make('crown','grandforge','Grand Forge',['royaldies','feedback'],4_000_000_000_000,['foundry',75],
   {doubles:['foundry'],rate:100},'2× Demon Foundry output and +100% machine income')
 ]
];

// Map positions are independent of purchase order. The outer paths trace the
// cube, then the branches wind inward and spread around the central upgrades.
const mapPositions=[
 [[48,0]],
 [[24,.86],[55,1.4],[80,.75]],
 [[18,1.98],[45,2.57],[84,1.85]],
 [[18,3.14],[62,3.64],[84,3.02]],
 [[22,4.32],[49,4.96],[80,4.39]],
 [[28,5.68],[52,6.33],[75,5.65]],
 [[17,6.7],[41,7.34],[83,6.78]],
 [[29,7.96],[17,8.96],[77,8.04]],
 [[54,8.60],[54,9.59],[84,9.12]],
 [[26,10.23],[50,10.99],[80,10.28]],
 [[17,11.34],[42,12.04],[76,11.73]],
 [[18,12.77],[48,13.27],[84,12.82]],
 [[19,13.85],[49,14.72],[77,13.8]],
 [[19,15.08],[57,15.97],[82,15.15]],
 [[28,16.76],[57,17.38],[82,16.4]],
 [[17,18.17],[48,18.77],[82,18.44]]
];

export const mineSkills=layers.flatMap((layer,i)=>layer.map((skill,j)=>{
 const [x,row]=mapPositions[i][j];
 return {...skill,x,row,purchaseXp:Math.min(120,10+Math.floor(6*Math.log10(skill.price)))};
}));
