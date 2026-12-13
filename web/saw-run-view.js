import {drawDrillBlock} from './drill-block.js';
import {paintDrillDeath} from './drill-appearance.js';
import {drillDepth,sawRadius} from './drill-physics.js';
import {sawBladeFrame} from './saw-run-camera.js';
import {sawRunBarriers,sawRunRoad,sawRunRotor} from './saw-run-physics.js';
import {twinPlatforms,sawBridgePose,sawBridgeSupports,sawDeckHeight,sawTerrainAt,openDeckSawRunVersion,segmentedSawRunVersion,terrainSawRunVersion,bankedSawRunVersion} from './saw-run-terrain.js';

const deck='#294c73',panel='#142844',ledge='#142c4b',rail='#67eee3';
const barriers=['#c3ebff','#355c88','#142543'];
const tunnel=['#aefcee','#2e8496','#163756'];
const laser=['#ff9090','#b92044','#50132d'];
const supports=['#638eb2','#203d65','#142746'];
const lit={light:1};
const rowStep=86;

export function sawViewHeight({dist,trackSeed,sawHeight,version}){
 if(version<terrainSawRunVersion)return 0;
 const sample=at=>sawTerrainAt(at,trackSeed,version).height;
 const smooth=sample(dist)*.58+(sample(dist-124)+sample(dist+124))*.21;
 return Math.max(smooth,sawHeight-(version>=segmentedSawRunVersion?163:92));
}

function paintLip(g,y,z,edge,launch,marked=false){
 const rim=launch?'#ffcb76':'#83ffe3',side=launch?1:-1;
 const depth=marked?64:36;
 g.surface([[-edge,y,z],[edge,y,z],[edge,y,z-depth],[-edge,y,z-depth]],ledge);
 g.beam([-edge,y,z],[edge,y,z],marked?7:4,rim,lit);
 if(marked){
  g.surface([[-edge,y+side*.5,z-5],[edge,y+side*.5,z-5],[edge,y+side*.5,z-26],[-edge,y+side*.5,z-26]],launch?'#663929':'#174f63',lit);
  g.beam([-edge,y,z-34],[edge,y,z-34],2.5,launch?'#ee8656':'#4baec1');
 }
 for(let x=-edge+27;x<edge-17;x+=42){
  g.surface([[x-9,y+side*.4,z-5],[x+3,y+side*.4,z-5],[x-5,y+side*.4,z-18],[x-17,y+side*.4,z-18]],rim,lit);
 }
}

function paintRoad(g,{tile,arrows},run,dist,rear,far,offset,time){
 const edge=at=>sawRunRoad(at,run.trackSeed,run.version).edge;
 const terrain=run.version>=terrainSawRunVersion;
 const banks=run.version>=bankedSawRunVersion;
 const flat={deck:true,end:Infinity,height:0,grade:0};
 let at=Math.floor((dist-rear)/rowStep)*rowStep;
 while(at<dist+far){
  const floor=terrain?sawTerrainAt(at,run.trackSeed,run.version):flat;
  const {bridge,hole}=floor;
  if(bridge&&at>=bridge.start&&at<bridge.end){
   if(!banks)paintLip(g,dist-bridge.start,bridge.height-offset,edge(bridge.start),false);
   paintMovingBridge(g,tile,run,bridge,time,dist,offset,floor.columns);
   if(!banks)paintLip(g,dist-bridge.end,bridge.height-offset,edge(bridge.end),false);
   at=bridge.end;continue;
  }
  if(!floor.deck){
   paintLip(g,dist-floor.start,floor.startHeight-offset,edge(at),true,banks);
   at=floor.end;continue;
  }
  const boundary=Math.min(bridge&&at<bridge.start?bridge.start:Infinity,hole&&(at<hole.end)?at<hole.start?hole.start:hole.end:Infinity);
  const end=Math.min(floor.end,boundary,(Math.floor(at/rowStep)+1)*rowStep),length=end-at;
  const y=dist-at,next=dist-end,nearEdge=edge(at),farEdge=edge(end);
  const z=floor.height-offset,zNext=z+floor.grade*length;
  const face=(x0,x1,x2,x3,a=0)=>[[x0,y,z+a],[x1,y,z+a],[x2,next,zNext+a],[x3,next,zNext+a]];
  const split=hole&&at>=hole.start&&at<hole.end;
  if(split){
   const {left,right}=hole,rim=banks?'#ff9b65':'#ffba71';
   g.surface(face(-nearEdge,left,left,-farEdge),deck,lit);
   g.surface(face(right,nearEdge,farEdge,right),deck,lit);
   for(const x of [left,right]){
    const depth=banks?67:34,outer=x+Math.sign(x)*7;
    g.surface([[x,y,z],[x,next,zNext],[x,next,zNext-depth],[x,y,z-depth]],banks?'#472536':ledge);
    g.beam([x,y,z+1.8],[x,next,zNext+1.8],banks?5:3,rim,lit);
    if(banks)g.surface(face(x,outer,outer,x,2.4),'#d3674c',lit);
   }
   if(at===hole.start){
    g.beam([left,y,z+1.8],[right,y,z+1.8],banks?7:4,rim,lit);
    if(banks)g.surface([[left,y,z],[right,y,z],[right,y,z-54],[left,y,z-54]],'#472536');
   }
   if(end===hole.end){
    g.beam([left,next,zNext+1.8],[right,next,zNext+1.8],banks?7:4,rim,lit);
    if(banks)g.surface([[left,next,zNext],[right,next,zNext],[right,next,zNext-54],[left,next,zNext-54]],'#472536');
   }
  }else g.surface(face(-nearEdge,nearEdge,farEdge,-farEdge),floor.ramp?'#365876':deck,lit);
  if(floor.lip&&at===floor.start)paintLip(g,y,z,nearEdge,false,banks);
  if(length>17&&at<dist+1720){
   const tint=at<dist+680?'#dae9ff':'#91b5e2';
   const columns=floor.columns??5;
   for(let col=0;col<columns;col++){
    const left=col*2/columns-1,right=left+2/columns,inset=col===0?7:2,end=col===columns-1?7:2;
    if(split&&left*nearEdge+inset<hole.right&&right*nearEdge-end>hole.left)continue;
    const points=[
     [left*nearEdge+inset,y-2,z+1.3+2*floor.grade],[right*nearEdge-end,y-2,z+1.3+2*floor.grade],
     [right*farEdge-end,next+2,zNext+1.3-2*floor.grade],[left*farEdge+inset,next+2,zNext+1.3-2*floor.grade]
    ];
    if(tile)g.picture(tile,points,floor.booster?'#ff89ec':floor.ramp?'#e8d0a3':tint);
    else g.surface(points,panel,lit);
   }
  }
  for(const side of [-1,1]){
   const a=side*nearEdge,b=side*farEdge;
   g.surface([[a,y,z],[b,next,zNext],[b,next,zNext-36],[a,y,z-36]],ledge);
   g.surface(face(a,a-side*5,b-side*5,b,1.8),floor.booster?'#ff73e2':floor.ramp?'#ffc878':at<dist+1700?rail:'#40859b',lit);
  }
  if(floor.ramp&&at<=floor.end-67&&end>floor.end-67){
   const marker=(x,back)=>[x,dist-floor.end+back,z+(floor.end-at-back)*floor.grade+3.3];
   if(floor.booster){
    for(const back of [42,131,220])for(const sign of [-1,1])
     g.beam(marker(0,back),marker(sign*126,back+46),10,'#ff66e0',lit);
   }else for(const x of [-128,0,128]){
    const marks=[marker(x-28,86),marker(x+28,86),marker(x+28,28),marker(x-28,28)];
    if(arrows)g.picture(arrows,[marks[3],marks[2],marks[1],marks[0]],'#ffe5a9');
    else g.surface(marks,'#d0a754',lit);
   }
  }
  if(banks&&hole&&at<=hole.start-76&&end>hole.start-76){
   const marker=dist-hole.start+76,markHeight=z+(hole.start-76-at)*floor.grade+3;
   for(const side of [-1,1]){
    const mid=side*(nearEdge+hole.right)*.5;
    g.beam([mid-14,marker+10,markHeight],[mid,marker-5,markHeight],4,'#9affec',lit);
    g.beam([mid,marker-5,markHeight],[mid+14,marker+10,markHeight],4,'#9affec',lit);
   }
  }
  at=end;
 }
}

function rowPoint(frame,lateral,back,height){
 return [frame.x+lateral*frame.cos-back*frame.sin,frame.y+lateral*frame.sin+back*frame.cos,frame.z+height];
}

function paintMovingBridge(g,texture,run,bridge,time,dist,offset,columns){
 if(bridge.twin){
  const y=dist-bridge.center,z=bridge.height-offset;
  for(const sign of [-1,1]){
   const cy=y+sign*174;
   g.beam([-214,cy,z-40],[214,cy,z-40],13,'#254c82',lit);
   g.beam([-214,cy,z-33],[214,cy,z-33],4,'#7bfaff',lit);
   for(const end of [-1,1])drawDrillBlock(g,end*211,cy,z-35,18,30,32,true,true,{colors:tunnel});
  }
  for(const {x,half,depth} of twinPlatforms(bridge,time)){
   const color=bridge.single||x<0?'#34fff3':'#f2a6ff';
   drawDrillBlock(g,x,y,z-23,half*2,depth*2,46,true,true,{colors:tunnel});
   for(let i=0;i<6;i++){
    const back=y+depth-i*depth/3-3,front=back-depth/3+6;
    const quad=[[x-half+3,back,z+1],[x+half-3,back,z+1],[x+half-3,front,z+1],[x-half+3,front,z+1]];
    if(texture)g.picture(texture,quad,color);else g.surface(quad,'#17618f',lit);
   }
   for(const side of [-1,1]){
    g.beam([x+side*half,y-depth,z+2],[x+side*half,y+depth,z+2],5,color,lit);
    g.beam([x+side*48,y+depth-24,z+4],[x,y+depth-60,z+4],7,color,lit);
   }
   if(bridge.single)for(const side of [-1,1])for(const dy of [-1,1])
    g.beam([x+side*24,y+dy*25,z+4],[x+side*50,y,z+4],6,'#ddffff',lit);
   g.beam([x-half,y+depth,z],[x+half,y+depth,z],6,color,lit);
  }
  return;
 }
 const {width,depth,angle,tilt}=sawBridgePose(bridge,time,run.trackSeed,run.version);
 const roll=Math.cos(tilt),rise=Math.sin(tilt),banks=run.version>=bankedSawRunVersion;
 const frame={x:0,y:dist-bridge.center,z:bridge.height-offset,angle,cos:Math.cos(angle),sin:Math.sin(angle)};
 const corners=[[-width,depth],[width,depth],[width,-depth],[-width,-depth]];
 const point=([x,y],z=0)=>rowPoint(frame,x*roll,y,z+x*rise);
 g.surface(corners.map(c=>point(c)),banks?'#216765':'#285c73',lit);
 for(let i=0;i<corners.length;i++){
  const a=corners[i],b=corners[(i+1)%corners.length];
  g.surface([point(a),point(b),point(b,-37),point(a,-37)],banks?'#164453':'#113748',lit);
  g.beam(point(a,2),point(b,2),banks?5:4,i%2?'#67eee3':'#ffdb86',lit);
 }
 const across=2*width/columns,along=depth*.5;
 for(let row=0;row<4;row++)for(let col=0;col<columns;col++){
  const a=-width+col*across,b=-depth+row*along;
  const points=[[a+4,b+along-4],[a+across-4,b+along-4],[a+across-4,b+4],[a+4,b+4]].map(c=>point(c,1.9));
  if(texture)g.picture(texture,points,banks&&col===(columns-1)/2?'#defff3':'#a9ffea');
  else g.surface(points,'#193c4d',lit);
 }
 if(banks)for(const side of [-1,1]){
  const x=side*width/columns;
  g.beam(point([x,-depth+14],2.6),point([x,depth-14],2.6),2.2,'#7af8e9',lit);
 }
 drawDrillBlock(g,0,frame.y,frame.z-75,90,88,78,true,true,{colors:supports});
}

function blockRow(g,frame,left,right,base,height,depth,colors){
 const tiles=Math.max(1,Math.ceil((right-left)/56)),width=(right-left)/tiles;
 for(let i=0;i<tiles;i++){
  const point=rowPoint(frame,left+(i+.5)*width,0,base+height/2);
  drawDrillBlock(g,...point,width,depth,height,i===0,i===tiles-1,
   {colors,yaw:frame.angle,showFar:frame.angle!==0});
 }
}

function laserStrip(g,frame,left,right,depth,height,reduced,side=1){
 const face=(depth/2+.8)*side;
 const a=rowPoint(frame,left+1,face,height*.64),b=rowPoint(frame,right-1,face,height*.64);
 g.beam(a,b,2.5,'#ffe2cf',lit);
 if(!reduced)g.beam(a,b,7,'#ff4058',{light:1,alpha:.26});
}

function paintRotor(g,texture,row,time,y,z,reduced){
 const rotor=sawRunRotor(row,time),{angle,x,halfLength,halfDepth,height}=rotor;
 const frame={x,y,z,angle,cos:Math.cos(angle),sin:Math.sin(angle)};
 const radius=halfLength+9;
 g.ring(x,y,z+.9,radius+6,radius,3,'#74cde9',{...lit,segments:28});
 g.ring(x,y,z+1.1,radius,0,3.8,'#153759',{...lit,segments:28});
 const tile=radius*.43;
 for(let col=-1;col<=1;col++)for(let line=-1;line<=1;line++){
  const a=(col-.5)*tile+1,b=(col+.5)*tile-1;
  const c=(line-.5)*tile+1,d=(line+.5)*tile-1;
  const face=[[a,d],[b,d],[b,c],[a,c]].map(([u,v])=>rowPoint(frame,u,v,3.6));
  if(texture)g.picture(texture,face,'#8cefff');
  else g.surface(face,'#27608c',lit);
 }
 for(const sign of [-1,1]){
  const a=rowPoint(frame,sign*(halfLength+1),-12,3.7),b=rowPoint(frame,sign*(halfLength+1),12,3.7);
  g.beam(a,b,3.5,'#78ffea',lit);
 }
 blockRow(g,frame,-halfLength,halfLength,3,height,2*halfDepth,laser);
 laserStrip(g,frame,-halfLength,halfLength,2*halfDepth,height+3,reduced);
 laserStrip(g,frame,-halfLength,halfLength,2*halfDepth,height+3,reduced,-1);
}

function paintStructure(g,texture,run,row,time,y,z,edge,reduced){
 if(row.type==='rotor'){paintRotor(g,texture,row,time,y,z,reduced);return}
 const frame={x:0,y,z,angle:0,cos:1,sin:0},depth=row.depth;
 const walls=sawRunBarriers(run,row,time);
 const isTunnel=row.type==='tunnel'||row.type==='portico'||row.type==='gantry';
 for(const {left,right,height,laser:hazard} of walls){
  blockRow(g,frame,left,right,0,height,depth,hazard?laser:isTunnel?tunnel:barriers);
  if(hazard)laserStrip(g,frame,left,right,depth,height,reduced);
  else if(!isTunnel&&right-left>=36){
   // Face markers sit on the obstacle, inside its collision width.
   const cx=(left+right)/2,cy=y+depth/2+1,cz=z+height*.53;
   const r=Math.min(13,(right-left)*.27,height*.26);
   for(const sign of [-1,1]){
    g.beam([cx-r,cy,cz],[cx,cy,cz+r*sign],3.5,'#fff1a4',lit);
    g.beam([cx,cy,cz+r*sign],[cx+r,cy,cz],3.5,'#fff1a4',lit);
   }
  }
 }
 if(row.type==='laser'||row.type==='shutter'){
  for(const side of [-1,1])drawDrillBlock(g,side*(edge+16),y,z-15,32,depth,30,true,true,{colors:laser});
 }
 if(row.type==='fork'||row.type==='pillars'){
  const {left,right,height}=walls[1];
  drawDrillBlock(g,(left+right)/2,y,z+height+9,right-left+8,depth+8,18,true,true,{colors:tunnel});
 }
 if(isTunnel){
  const [left,right]=walls;
  const a=left.right-29,b=right.left+29,base=left.height;
  blockRow(g,frame,a,b,base,27,depth,tunnel);
  for(const [x,dir] of [[left.right,1],[right.left,-1]]){
   const cy=y+depth/2+1;
   g.beam([x,cy,z+3],[x,cy,z+base],4,'#75ffeb',lit);
   for(const sign of [-1,1])g.beam([x-23*dir,cy,z+base*.5+12*sign],[x-10*dir,cy,z+base*.5],4,'#bafff3',lit);
  }
  g.beam([a,y+depth/2+1,z+base+14],[b,y+depth/2+1,z+base+14],2.5,'#aaffef',lit);
 }
}

function paintTrestles(g,run,dist,far,offset){
 const spacing=430;
 for(let index=Math.ceil((dist-350)/spacing);index*spacing<dist+far;index++){
  const at=index*spacing,y=dist-at,outer=sawRunRoad(at,run.trackSeed,run.version).edge-24;
  const floor=run.version>=terrainSawRunVersion?sawTerrainAt(at,run.trackSeed,run.version):null;
  if(floor&&(!floor.deck||at-floor.start<34||floor.end-at<34))continue;
  if(floor?.bridge&&at>=floor.bridge.start&&at<floor.bridge.end)continue;
  const z=(floor?.height||0)-offset;
  for(const side of [-1,1]){
   drawDrillBlock(g,side*outer,y,z-74,62,54,86,true,true,{colors:supports});
   drawDrillBlock(g,side*outer,y,z-136,44,39,45,true,true,{colors:tunnel});
   const x=side*(outer+140+(index%3)*32),tiers=2+Math.abs(index+side*2)%4;
   const towerY=y+side*82;
   for(let tier=0;tier<tiers;tier++){
    drawDrillBlock(g,x,towerY,z-170+tier*55,71,67,55,true,true,{colors:supports});
   }
  }
  g.beam([-outer,y,z-91],[outer,y,z-91],11,'#254a62');
 }
}

const teeth=14,turn=Math.PI*2;
const toothProfile=Array.from({length:teeth},(_,i)=>[
 [i, .82], [i+.18, .96], [i+.37, 1], [i+.57, .82]
]).flat();
const hubProfile=Array.from({length:28},(_,i)=>i*turn/28);

function paintBlade(g,sprites,center,heading,lean,spin,scale=1,camera){
 const c=Math.cos(heading),s=Math.sin(heading),tilt=Math.sin(lean),up=Math.cos(lean);
 const aligned=camera?sawBladeFrame(camera,center):null;
 // Keep the axle across the track and the rolling disc pointed straight ahead.
 const point=aligned?(forward,vertical,axle)=>aligned(scale*axle,scale*vertical,scale*forward):(forward,vertical,axle)=>[
  center[0]+scale*(s*forward+c*(up*axle-tilt*vertical)),
  center[1]+scale*(-c*forward+s*(up*axle-tilt*vertical)),
  center[2]+scale*(up*vertical+tilt*axle)
 ];
 const radial=(angle,radius,axle)=>point(Math.cos(angle)*radius,Math.sin(angle)*radius,axle);
 const tip=toothProfile.map(([phase,radius])=>({
  angle:spin+phase*turn/teeth,radius:sawRadius*radius
 }));
 const rotate=side=>tip.map(({angle,radius})=>({
  face:radial(angle,radius-2.2,side*5.2),
  edge:radial(angle,radius,side*2.9)
 }));
 const left=rotate(-1),right=rotate(1);
 const sides=[[left,point(0,0,-5.2)],[right,point(0,0,5.2)]];
 for(let i=0;i<tip.length;i++){
  const next=(i+1)%tip.length;
  g.surface([left[i].edge,left[next].edge,right[next].edge,right[i].edge],'#8596a6');
  for(const [row,hub] of sides){
   const a=row[i],b=row[next];
   g.surface([a.edge,b.edge,b.face,a.face],i%4===1?'#e4f0f5':'#bacbd4');
   g.surface([a.face,b.face,hub],'#728795');
  }
 }
 const accent=sprites.cubeColor||rail;
 for(const side of [-1,1]){
  const rim=hubProfile.map(angle=>radial(angle,16,side*6.6));
  const inset=hubProfile.map(angle=>radial(angle,11.6,side*7.15));
  const cap=point(0,0,side*7.15);
  for(let i=0;i<rim.length;i++){
   const next=(i+1)%rim.length;
   g.surface([rim[i],rim[next],inset[next],inset[i]],accent,{light:.87});
   g.surface([inset[i],inset[next],cap],'#132b42',lit);
  }
  g.picture(sprites.portrait,[[-1,1],[1,1],[1,-1],[-1,-1]]
   .map(([u,v])=>point(side*u*8.5,v*8.5,side*7.35)));
 }
}

export function paintSawRun(g,run,pose,pace,camera,sprites,{reduced,deathAge}){
 const {dist,x,v,time}=pose,{tile}=sprites,{rear}=camera;
 const road=at=>sawRunRoad(at,run.trackSeed,run.version),terrain=run.version>=terrainSawRunVersion;
 const offset=sawViewHeight(pose),height=(pose.sawHeight??0)-offset;
 const far=Math.min(4900,Math.max(drillDepth,pace.speed*2.4)+180);
 paintRoad(g,sprites,run,dist,rear,far,offset,time);
 paintTrestles(g,run,dist,far,offset);
 const {gates,lastGate}=run;
 const visible=lastGate&&!gates.includes(lastGate)?[lastGate,...gates]:gates;
 for(const gate of visible)for(const row of gate.rows){
  const y=dist-row.distance;
  if(y<=rear&&y>=-far){
   const {z,edge}=road(row.distance);
   paintStructure(g,tile,run,row,time,y,terrain?z-offset:0,edge,reduced);
  }
 }
 const lean=reduced||terrain?0:Math.max(-.06,Math.min(.06,-v*.00018));
 const openDeck=run.version>=openDeckSawRunVersion,bladeCamera=openDeck?camera:null;
 const heading=run.version>=segmentedSawRunVersion?.31:terrain?.18+Math.max(-.025,Math.min(.025,v/pace.speed*.045)):
  .29+Math.max(-.06,Math.min(.06,v/pace.speed*.10));
 const spin=reduced?0:-dist/sawRadius;
 if(!run.failed){
  const floor=terrain?sawTerrainAt(dist,run.trackSeed,run.version):null;
  const bridge=floor?.bridge,overBridge=bridge&&dist>=bridge.start&&dist<bridge.end;
  const supported=overBridge?sawBridgeSupports(bridge,dist,x,pose):(!floor||floor.deck)&&Math.abs(x)+14<road(dist).edge;
  const level=openDeck?sawDeckHeight(floor,dist,x,pose):supported?floor?.height??0:null;
  if(level!==null){
   const z=level-offset+4.3,grade=floor?.grade||0;
   const shadow=hubProfile.map(angle=>[x+14*Math.cos(angle),24*Math.sin(angle),z-24*Math.sin(angle)*grade]);
   g.surface(shadow,'#081524',{light:1,alpha:.45/(1+Math.max(0,height-z)*.021)});
   const landing=time-pose.sawLandedAt;
   if(!reduced&&landing>=0&&landing<.24)
    g.ring(x,landing*pace.speed*.42,z,16+landing*106,13+landing*106,1.8,'#dafcf9',{light:1,alpha:.53*(1-landing/.24)});
  }
  if(pose.launchAt!==undefined&&!reduced){
   for(let i=0;i<16;i++){
    const a=i*2.4+time*3,r=36+11*(i%4),dx=x+Math.cos(a)*r,z=height+sawRadius+Math.sin(a)*r;
    const y=(time*840+i*47)%240;
    g.beam([dx,y,z],[dx,y+54,z-7],2.8,i%2?'#ff76db':'#ffeb76',{light:1,alpha:.9-y/300});
   }
  }
  paintBlade(g,sprites,[x,0,sawRadius+height],heading,lean,spin,1,bladeCamera);
 }else if(run.failure==='fall'&&!reduced){
  const age=deathAge??0;
  if(age<.69){
   const dropping=[x+Math.sign(x)*age*101,-age*208,sawRadius+height-490*age**2];
   paintBlade(g,sprites,dropping,heading,lean+age*2.6,spin-age*18,1-age*.39,bladeCamera);
  }
 }else paintDrillDeath(g,x,sawRadius+height,deathAge??0,sprites.cubeColor,reduced);
}
