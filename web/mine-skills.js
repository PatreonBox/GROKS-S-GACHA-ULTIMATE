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
  make('gear','dies','Reinforced Dies','grip',710,['press',2],{doubles:['press']},'2× Saw Press output')
 ],
 [
  hit('pad','spring','Spring Load',['grip','clockwork'],900,['cursor',14],{tap:1.2},'+1.2 coins per tap'),
  run('hand','redial','Turbo Cursor','clockwork',2_600,['cursor',20],{doubles:['cursor'],tap:.8},'2× Auto Cursor output and +0.8 coins per tap'),
  make('/card-art/backs/spider.webp','silkfeed','Silk Feed','dies',5_500,['spider',3],{doubles:['spider']},'2× Spider Grab output')
 ],
 [
  hit('tools','hammer','Forge Hammer',['spring','silkfeed'],7_500,['press',12],{tap:3,tapRateBp:20},'+3 coins and 0.2% of base machine output per tap'),
  run('orbs','relay','Relay Switch',['redial','spring'],15_000,['spider',10],{rate:30},'+30% machine income'),
  make('shopkeeper','network','Mint Network',['relay','hammer'],29_000,['mint',4],{doubles:['mint']},'2× Shopkeeper output')
 ],
 [
  hit('rocket','quickstrike','Quick Strike','hammer',40_000,['spider',14],{tap:7},'+7 coins per tap'),
  run('clock','shifts','Extra Shift','relay',64_000,['mint',8],{rate:55},'+55% machine income'),
  make('silver','receipts','Golden Receipts',['shifts','network'],165_000,['mint',12],{tap:9,rate:35},'+9 coins per tap and +35% machine income')
 ],
 [
  hit('crystal','diamond','Diamond Pick',['quickstrike','network'],480_000,['scratch',6],{tap:21,tapRateBp:30},'+21 coins and 0.3% of base machine output per tap'),
  run('hand','swarm','Cursor Swarm','network',1_150_000,['cursor',40],{doubles:['cursor','spider'],rate:45},'2× Auto Cursor and Spider Grab output and +45% machine income'),
  make('ice','cooling','Crystal Cooling','receipts',1_850_000,['reactor',3],{doubles:['reactor']},'2× Crystal Reactor output')
 ],
 [
  hit('tools','titan','Titan Hammer','diamond',4_800_000,['reactor',8],{tap:95,tapRateBp:35},'+95 coins and 0.35% of base machine output per tap'),
  run('fire','overdrive','Overdrive',['swarm','diamond'],8_500_000,['reactor',10],{rate:125},'+125% machine income'),
  make('crystal','resonance','Crystal Resonance',['cooling','overdrive'],18_000_000,['reactor',12],{doubles:['scratch'],rate:40},'2× Scratch output and +40% machine income')
 ],
 [
  hit('spark','prismtap','Prism Strike',['titan','overdrive'],45_000_000,['reactor',16],{tap:160},'+160 coins per tap'),
  run(scratchArt,'cycle','Scratch Cycle','overdrive',100_000_000,['scratch',20],{doubles:['scratch','mint'],workMs:minutes(30)},'2× Scratch and Shopkeeper output'),
  make('tools','prismdies','Prism Dies','resonance',180_000_000,['foundry',2],{doubles:['press','spider','mint']},'2× Saw Press, Spider Grab and Shopkeeper output')
 ],
 [run('/interface-art/invest/user.png','gdInvest','GDInvest','cycle',150_000_000,['scratch',20],{workMs:minutes(30)},'Unlock the global market. Trade six assets with your coins.')],
 [
  hit('orbs','pulsedriver','Pulse Driver','prismtap',630_000_000,['reactor',25],{tap:460,tapRateBp:40},'+460 coins and 0.4% of base machine output per tap'),
  run('moon','nightshift','Night Shift',['cycle','prismdies'],1_350_000_000,['foundry',10],{rate:100},'+100% machine income'),
  make('fire','fusion','Fusion Core',['prismdies','nightshift'],2_500_000_000,['foundry',16],{doubles:['reactor','foundry']},'2× Crystal Reactor and Demon Foundry output')
 ],
 [
  hit('pad','echo','Echo Strike',['pulsedriver','nightshift'],6_000_000_000,['foundry',22],{tap:850,tapRateBp:50},'+850 coins and 0.5% of base machine output per tap'),
  run('crystal','refraction','Refraction','nightshift',12_000_000_000,['reactor',35],{rate:150,workMs:minutes(75)},'+150% machine income'),
  make('fire','embercrew','Ember Crew','fusion',18_000_000_000,['foundry',25],{rate:90},'+90% machine income')
 ],
 [
  hit('crystal','precision','Precision Cut',['echo','refraction'],38_000_000_000,['foundry',32],{tap:1750,tapRateBp:55},'+1,750 coins and 0.55% of base machine output per tap'),
  run('moon','moonprint','Moonlight Mint',['embercrew','refraction'],65_000_000_000,['foundry',34],{rate:170},'+170% machine income'),
  make('/assets/faces/demon-extreme.webp','parallel','Parallel Foundry','moonprint',100_000_000_000,['foundry',38],
   {doubles:['foundry'],workMs:minutes(120)},'2× Demon Foundry output')
 ],
 [
  hit('tools','counterweight','Heavy Tap','precision',68_000_000_000,['foundry',34],
   {tap:3200,tapRateBp:35},'+3,200 coins and 0.35% of base machine output per tap'),
  run('crown','archive','Golden Archive',['parallel','moonprint'],285_000_000_000,['foundry',48],
   {tap:2400,rate:250,workMs:minutes(150)},'+2,400 coins per tap and +250% machine income'),
  make('gear','mirrorpress','Mirror Press','parallel',98_000_000_000,['press',40],
   {doubles:['press','reactor'],rate:65,gemCost:75},'2× Saw Press and Crystal Reactor output and +65% machine income')
 ],
 [
  hit('spark','kinetic','Kinetic Strike','counterweight',145_000_000_000,['cursor',60],
   {tap:6000,tapRateBp:45,gemCost:120},'+6,000 coins and 0.45% of base machine output per tap'),
  run('crown','vaultseal','Royal Reserve','archive',1_450_000_000_000,['foundry',60],
   {tap:5000,rate:225,workMs:minutes(180)},'+5,000 coins per tap and +225% machine income'),
  make(scratchArt,'catalyst','Scratch Catalyst','mirrorpress',210_000_000_000,['scratch',45],
   {doubles:['scratch','mint'],rate:120},'2× Scratch and Shopkeeper output and +120% machine income')
 ],
 [
  hit('pad','shockwave','Shockwave','kinetic',420_000_000_000,['foundry',44],
   {tap:9000,tapRateBp:50},'+9,000 coins and 0.5% of base machine output per tap'),
  run('clock','secondwind','Second Wind','vaultseal',600_000_000_000,['foundry',62],
   {rate:150,gemCost:150},'+150% machine income'),
  make('fire','tempered','Tempered Foundry',['catalyst','shockwave'],720_000_000_000,['foundry',52],
   {doubles:['reactor','foundry'],gemCost:180},'2× Crystal Reactor and Demon Foundry output')
 ],
 [
  hit('crystal','seismic','Seismic Tap',['shockwave','secondwind'],1_000_000_000_000,['foundry',54],
   {tap:15000,tapRateBp:60},'+15,000 coins and 0.6% of base machine output per tap'),
  run('orbs','feedback','Feedback Loop',['secondwind','seismic'],1_350_000_000_000,['reactor',60],
   {rate:180},'+180% machine income'),
  make('silver','royaldies','Royal Dies',['tempered','seismic'],1_800_000_000_000,['foundry',64],
   {doubles:['foundry','scratch','spider']},'2× Demon Foundry, Scratch and Spider Grab output')
 ],
 [
  hit('spark','goldenstrike','Golden Strike','seismic',2_400_000_000_000,['cursor',72],
   {tap:25000,tapRateBp:75,gemCost:225},'+25,000 coins and 0.75% of base machine output per tap'),
  run('crystal','mintengine','Mint Engine',['feedback','goldenstrike'],3_150_000_000_000,['reactor',75],
   {rate:200,gemCost:300},'+200% machine income'),
  make('crown','grandforge','Grand Forge',['royaldies','goldenstrike'],4_000_000_000_000,['foundry',75],
   {doubles:['foundry'],rate:100},'2× Demon Foundry output and +100% machine income')
 ],
 [
  hit('hand','flywheel','Flywheel','goldenstrike',5_800_000_000_000,['cursor',160],
   {tap:65000,tapRateBp:95},'+65,000 coins and 0.95% of base machine output per tap'),
  run('ice','coldstart','Cold Start','mintengine',7_500_000_000_000,['reactor',125],
   {doubles:['reactor'],rate:260},'2× Crystal Reactor output and +260% machine income'),
  make('gear','dieset','Master Dies','grandforge',9_500_000_000_000,['foundry',115],
   {doubles:['press','foundry']},'2× Saw Press and Demon Foundry output')
 ],
 [
  run('orbs','simulcast','Simulcast',['coldstart','flywheel'],15_000_000_000_000,['stream',55],
   {gemCost:400,doubles:['stream']},'2× output from every Doggie’s Stream'),
  hit('crown','ovation','Standing Ovation',['dieset','simulcast'],24_000_000_000_000,['stream',120],
   {gemCost:600,tapRateBp:150,rate:420},'+1.5% of base machine output per tap and +420% machine income')
 ],
 [
  hit('hand','pawclick','Paw Clicks','coldstart',9_000_000_000_000,['furry',1],
   {tapRateBp:35},'Who needs a Sayo? +0.35% of base output per tap'),
  make('ice','floof','Extra Floof',['simulcast','pawclick'],17_000_000_000_000,['furry',20],
   {doubles:['furry']},'It’s a buff, I swear. 2× Zoink’s Furry output'),
  run('orbs','chatspam','Chat Spam','ovation',28_000_000_000_000,['furry',40],
   {doubles:['stream']},'Chat said fluke. 2× Doggie’s Stream output')
 ],
 [
  hit('rocket','lastclick','Last Click','pawclick',39_000_000_000_000,['furry',60],
   {tapRateBp:65},'Don’t die at 98. +0.65% of base output per tap'),
  make('fire','noclip','No Pawclip',['floof','chatspam'],58_000_000_000_000,['furry',80],
   {doubles:['furry']},'Handcam check passed. 2× Zoink’s Furry output'),
  run('crown','heliopolis','Heliopolis',['lastclick','noclip'],90_000_000_000_000,['furry',120],
   {rate:325,tapRateBp:75},'GG FIRST VICTOR! +325% machine income and +0.75% of base output per tap')
 ]
];

// The opening traces the upper edge and eye sockets of Cube 4. Deeper rooms
// turn back toward the middle at shared upgrades. Colors describe the reward.
const positions={
 pick:[18,0,10,0.02], grip:[51,0.1,26,0.13], clockwork:[16,1.31,10,1.4], dies:[82,0.47,43,0.04],
 spring:[50,1.45,28,1.47], redial:[16,2.66,11,2.82], silkfeed:[82,1.58,59,0.14], hammer:[82,2.97,74,0.18],
 relay:[47,2.93,44,1.67], network:[51,4.39,61,1.56], quickstrike:[82,4.76,90,0.03], shifts:[16,4.05,28,2.96],
 receipts:[18,5.44,45,3.03], diamond:[82,5.79,89,1.55], swarm:[50,5.92,62,2.96], cooling:[18,6.82,11,4.38],
 titan:[82,7.15,92,2.93], overdrive:[50,7.28,77,3.27], resonance:[19,8.2,28,4.48], prismtap:[82,8.55,91,4.4],
 cycle:[49,8.73,63,4.41], prismdies:[16,9.62,45,4.44], pulsedriver:[82,9.97,92,5.85], nightshift:[50,10.07,45,5.92],
 fusion:[16,11.04,27,5.91], echo:[82,11.35,76,5.91], refraction:[48,11.55,60,5.76], embercrew:[19,12.44,11,6.35],
 gdInvest:[63,10.01,77,4.54], precision:[54,12.93,62,7.25], moonprint:[18,13.83,29,7.25], parallel:[48,14.45,44,7.29], counterweight:[82,13.83,77,7.31],
 archive:[17,15.23,12,8.04], mirrorpress:[49,15.95,36,8.69], kinetic:[83,15.23,92,7.23], vaultseal:[17,16.64,14,9.55],
 catalyst:[49,17.37,52,8.73], shockwave:[83,16.66,90,8.68], secondwind:[17,18.05,29,10.03], tempered:[82,18.1,71,9.41],
 seismic:[48,18.83,49,10.19], feedback:[17,19.52,24,11.58], royaldies:[82,19.56,87,10.54], goldenstrike:[49,20.33,58,11.59],
 mintengine:[20,21.08,39,12.65], grandforge:[79,21.11,77,12.28],
 flywheel:[50,22.04,58,13.05], coldstart:[17,22.64,20,13.54], dieset:[82,22.65,87,13.73],
 simulcast:[30,23.98,39,14.48], ovation:[70,24.38,67,14.68],
 pawclick:[16,25.47,18,15.66], floof:[48,26.06,44,16.15], chatspam:[83,25.95,83,16.02],
 lastclick:[17,27.08,27,17.28], noclip:[69,27.56,66,17.51], heliopolis:[43,28.94,48,18.97],
};
export const mineSkills=layers.flat().map(skill=>{
 const [x,baseRow,wideX,wideRow]=positions[skill.id];
 // In the narrow three-column tree the investment branch needs its own row.
 const row=baseRow>=10.07?baseRow+1.22:baseRow;
 return {...skill,x,row,wideX,wideRow,purchaseXp:Math.min(120,10+Math.floor(6*Math.log10(skill.price)))};
});
