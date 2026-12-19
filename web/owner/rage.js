import {audioPercent} from '../audio-levels.js';

const clamp=p=>Math.max(0,Math.min(1,p));
function ease(p){p=clamp(p);return p*p*(3-2*p)}
const stages={
 'screen-smash':[[1,1.52,2.04,2.88],[]],
 'keys-smash':[[],[.95,1.44,2.32]],
 'full-rage':[[1,1.52,2.04,2.88],[3.77,4.22,5.04]]
};

// Everything in a take belongs to the local replay. The actual PC keeps producing.
export function smashSequence(key){
 const [glass,keys]=stages[key],hits=[...glass,...keys];
 const end=hits.at(-1),dismount=end+1.04,duration=dismount+1.54;
 return {glass,keys,hits,duration,dismount,createRig};
}
export function rageShot(key,frame,sound){
 const sequence=smashSequence(key),{glass,keys,hits}=sequence,end=hits.at(-1);
 const style=document.createElement('style');
 style.textContent=`
  body #kingdomRoom>.kingdom-frame.inside-house{position:fixed;inset:0;z-index:10000;width:100%;height:100dvh;grid-template-columns:1fr;grid-template-rows:1fr;cursor:none}
  body #kingdomRoom>.kingdom-frame.inside-house>:not(canvas){display:none!important}
  body #kingdomRoom>.kingdom-frame.inside-house>canvas{width:100%;height:100%;pointer-events:none}
 `;
 document.head.append(style);
 const timers=[],players=[];
 function sample(at,file,rate,level,start=0,span=0){
  const a=new Audio('/plaza/rhythm/'+file+'.mp3');
  players.push(a);a.preload='auto';a.preservesPitch=false;a.playbackRate=rate;
  timers.push(setTimeout(()=>{
   if(!sound?.enabled||document.hidden||!frame.isConnected)return;
   a.volume=level*audioPercent('sfx')/100;
   a.currentTime=start;a.play().catch(()=>{});
   if(span)timers.push(setTimeout(()=>a.pause(),1000*span/rate));
  },1000*at));
 }
 const lastGlass=glass.at(-1),lastKey=keys.at(-1);
 for(const [i,t] of hits.entries()){
  sample(t,'knock',t===end?.64:1.1-i*.052,.86);
  if(t===lastGlass)sample(t,'tidal-hits',.85,.95,1.5);
  else if(t===lastKey)sample(t,'tidal-hits',.72,.98,.5,.37);
  else if(glass.includes(t))sample(t,'tidal-hits',1.3-i*.13,.47,0,.32);
  else sample(t,'tidal-hits',1.24,.42,.5,.29);
 }
 let target;
 function follow(camera,station,t,quiet){
  target??=camera.position.clone();
  const low=keys.length?(glass.length?ease((t-lastGlass-.15)/.6):1):0;
  const finish=ease((t-end-.48)/1.42);
  const push=quiet?0:ease((t-.25)/1.9)*(1-finish);
  const angle=quiet?.76:.89-.22*push+.07*low;
  const high=quiet?.66:.5+.39*low-.13*push+.09*finish;
  const impact=hits.findLast(at=>at<=t);
  const dt=t-(impact??-1);
  const shake=quiet?0:Math.exp(-15*dt)*(impact===end||impact===lastGlass?.035:.016);
  const x=station.userData.level>=2?-.09:0;
  target.set(x,.614+.018*push-.045*low*push-.12*finish,.07-.044*push+.049*low*push);
  station.localToWorld(target);
  target.y+=shake*Math.sin(dt*82);
  camera.position.set(5*Math.sin(angle),5*high,5*Math.cos(angle)).applyQuaternion(station.quaternion).add(target);
  const aspect=(camera.right-camera.left)/(camera.top-camera.bottom);
  camera.zoom=(camera.top-camera.bottom)/Math.max(.87-(.12-.048*low)*push+.15*finish,(1-.16*push+.15*finish)/aspect);
  camera.lookAt(target);camera.rotateZ(shake*Math.sin(97*dt));
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 return {...sequence,follow,cleanup(){
  for(const id of timers)clearTimeout(id);
  for(const a of players)a.pause();
  style.remove();
 }};
}

function createRig({THREE:T,station,rig,art,furnitureParts,sit}){
 const group=new T.Group(),screen=new T.Group(),upgraded=station.userData.level>=2;
 group.name='smash-props';station.add(group);group.add(screen);
 screen.position.copy(rig.screen.position);screen.position.z+=.011;
 const glassZ=rig.screen.position.z;
 const w=upgraded?.420:.377,h=upgraded?.297:.257,x=rig.seat.position.x;
 const ink='#0a1421',glint='#daffff';
 const frame=new T.Group();screen.add(frame);
 const board=furnitureParts();
 board.box('#083a38',0,0,0,w-.003,h-.003,.005);
 for(const side of [-1,1]){
  for(let j=0;j<8;j++){
   const y=(j-3.5)*.021;
   board.rod(j%3?'#64c586':'#c39544',[side*.034,y*.54,.004],[side*.093,y,.004],.0018);
   board.box('#c7a866',side*.049,y*.66,.007,.018,.005,.006);
  }
  board.box(ink,side*.099,.017,.006,.029,.063,.007);
 }
 board.box('#121c29',0,0,.008,.088,.086,.01);
 board.box('#48596c',0,0,.013,.066,.062,.006);
 const split=[[-.061,.09],[-.014,.029],[-.023,.008],[.008,-.009],[-.01,-.028],[.047,-.087]];
 for(let i=1;i<split.length;i++){
  const a=split[i-1],b=split[i];
  board.rod('#ff9739',[...a,.017],[...b,.017],.0058);
  board.rod('#100e18',[...a,.021],[...b,.021],.0038);
 }
 frame.add(board.finish('fractured-circuit'));
 // Facets meet the bezel and break inward at uneven depths around the chip.
 const bezel=furnitureParts(),points=[];
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,dx=Math.cos(a),dy=Math.sin(a),r=.497/Math.max(Math.abs(dx)/w,Math.abs(dy)/h);
  const f=(i%4===0?.69:.52+.11*Math.sin(i*9));
  points.push([[dx*r,dy*r,.014],[dx*r*f,dy*r*f,.021+.012*Math.cos(5*i)]]);
 }
 for(let i=0;i<points.length;i++){
  const [a,b]=points[i],[d,c]=points[(i+1)%points.length];
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([...a,...d,...b,...b,...d,...c],3));
  geo.computeVertexNormals();
  bezel.add(geo,['#285574','#182236','#0d2533','#437593'][i%4],0,0,0);
  bezel.rod(i%2?glint:'#8ed6f9',b,c,.0024);
  bezel.rod(i%3?'#6497b4':glint,a,b,.0014);
 }
 const rim=bezel.finish('torn-panel');rim.material.side=T.DoubleSide;frame.add(rim);
 const cracks=[];
 const limit=(d,offset,size)=>Math.abs(d)<1e-8?Infinity:(Math.sign(d)*size*.485-offset)/d;
 for(let i=0;i<3;i++){
  const p=furnitureParts(),cx=[-.061,.068,-.014][i],cy=[.03,-.023,.006][i];
  for(let j=0;j<11;j++){
   const a=j*2*Math.PI/11+.31*i,dx=Math.cos(a),dy=Math.sin(a);
   const r=Math.min(limit(dx,cx,w),limit(dy,cy,h),.094+.05*i+.041*Math.sin(3*j));
   const elbow=[cx+dx*r*.48-dy*.009,cy+dy*r*.48+dx*.009,.004+i*.001];
   const to=[cx+r*dx,cy+r*dy,.004+i*.001];
   p.rod(ink,[cx,cy,.003],elbow,.004);
   p.rod(glint,[cx,cy,.007],elbow,.0023);p.rod('#aadaee',elbow,to,.0017);
   if(j%2)p.rod(glint,elbow,[cx+dx*r*.71-dy*.023,cy+dy*r*.71+dx*.023,.006],.0011);
  }
  const mesh=p.finish('spider-crack-'+i);cracks.push(mesh);screen.add(mesh);
 }
 // Both halves have their own broken case, traces, switches and space bar.
 const halves=[-1,1].map(side=>{
  const p=furnitureParts();
  p.box('#948c74',0,0,0,.177,.027,.122,.004);
  p.box('#305a4a',0,.015,0,.178,.006,.113);
  for(let j=0;j<6;j++)p.box(j%2?'#d3bb87':'#45352e',-side*(.088+.003*(j%3)),0,(j-2.5)*.02,.009+(j%3)*.005,.017,.015);
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   if(i<2&&(i===0||j===1))continue;
   const pos=side*(i-2.5)*.026;
   p.box(j===3?'#648188':'#e9dfc1',pos,.026,(j-1.5)*.026,.022,.014,.020,.002);
  }
  p.rod('#fd7a32',[-side*.089,.01,.022],[-side*.118,.01,.007],.002);
  p.rod('#96dbf3',[-side*.089,.01,-.028],[-side*.111,-.004,-.05],.002);
  const mesh=p.finish(side<0?'keyboard-left':'keyboard-right');group.add(mesh);return mesh;
 });
 const sparks=new T.Group();group.add(sparks);
 const hot=new T.MeshBasicMaterial({color:'#fff3ad'}),spark=new T.OctahedronGeometry(.009);
 for(let i=0;i<12;i++)sparks.add(new T.Mesh(spark,hot));
 const light=new T.PointLight(0xffb849,0,.76,1.8);group.add(light);
 const fall=(pieces,t,at,isGlass,quiet)=>{
  const age=t-at;
  pieces.visible=age>=0;
  if(!pieces.visible)return;
  for(const [i,obj] of pieces.children.entries()){
   const side=i%2?1:-1,u=quiet?1:clamp((age-i*.006)/(.47+(i%4)*.075));
   const floor=i>=6;
   const tx=side*(.23+(i%5)*.052),tz=floor?.23+i*.03:.002+(i%3)*.058;
   const z=isGlass?screen.position.z+.04:.074;
   obj.position.set(x+(tx-x)*u,(isGlass?screen.position.y:.508)*(1-u)+(floor?.016:.475)*u+4*u*(1-u)*(.096+.026*(i%6)),z+(tz-z)*u);
   obj.rotation.set(u*i*1.4,u*7.3,i*.82*u);obj.scale.setScalar(isGlass?1.17:.95);
  }
 };
 return {active:false,stop(){
  this.active=false;group.visible=false;
  rig.unit.position.set(0,0,0);rig.unit.rotation.set(0,0,0);
  rig.keyboard.rotation.set(0,0,0);rig.keyboard.position.set(0,0,0);
  rig.screen.position.z=glassZ;
  art.debris.visible=false;art.layoutSeed=null;
  for(const hand of art.hands){hand.visible=false;hand.scale.setScalar(1)}
  for(const set of [art.glassOnFloor,art.keysOnFloor])for(const obj of set.children)obj.scale.setScalar(1);
 },play(body,t,take,quiet){
  this.active=group.visible=true;
  const {glass,keys,hits,dismount}=take;
  const glassAt=glass.at(-1)??Infinity,keyAt=keys.at(-1)??Infinity;
  const count=glass.filter(at=>at<=t).length,split=t>=keyAt,rupture=t>=glassAt;
  const index=hits.findLastIndex(at=>at<=t),at=hits[index]??-1,age=t-at;
  const next=hits[index+1]??Infinity,before=next-t;
  const recoil=quiet?0:Math.exp(-10*age)*Math.sin(age*30);
  const recent=age<.24;
  const blow=recent?index:index+1;
  const targetScreen=blow<glass.length;
  const charge=quiet?0:ease((.49-before)/.31);
  const smack=quiet?0:recent?1-ease(age/.24):ease(1-before/.145);
  const lift=charge*(1-smack),side=blow%2?1:-1;
  rig.joy.visible=rig.stress.visible=rig.sparks.visible=false;
  rig.anger.visible=!!body&&!quiet&&t>.14&&t<dismount-.21;
  rig.anger.position.set(x+.17,.74+lift*.045,.36);rig.anger.scale.setScalar(1.55+.33*lift);
  rig.screen.userData.playing=t<.23;
  rig.screen.userData.gameClock=4.6+Math.min(.23,t);
  rig.screen.userData.outcome=t<.23?0:-1;
  rig.screen.visible=!rupture;rig.unit.visible=true;
  rig.unit.position.z=targetScreen?-.019*recoil:0;
  rig.screen.position.z=glassZ+rig.unit.position.z;
  screen.position.z=rig.screen.position.z+.011;
  frame.visible=rupture;
  for(let i=0;i<3;i++)cracks[i].visible=!rupture&&count>i;
  rig.keyboard.visible=!split;rig.keyboard.position.y=targetScreen?0:.02*Math.abs(recoil);
  art.cracked.visible=art.wreck.visible=false;art.debris.visible=split||rupture;
  fall(art.glassOnFloor,t,glassAt,true,quiet);fall(art.keysOnFloor,t,keyAt,false,quiet);
  for(const [i,half] of halves.entries()){
   half.visible=split;
   if(!split)continue;
   const sign=i?1:-1,p=quiet?1:clamp((t-keyAt)/.62),arc=4*p*(1-p);
   half.position.set(x+sign*(.092+(i?.056:.116)*ease(p)),.478+arc*(i?.16:.20),.063+p*(i?.019:-.002));
   half.rotation.set(.76*arc,sign*p*(i?.15:-.24),-sign*(.98*arc));
  }
  const pulse=quiet?1:clamp(age/.26);
  sparks.visible=pulse<1;
  light.intensity=(1-pulse)**2*.15;
  sparks.position.set(x,targetScreen?screen.position.y:.514,targetScreen?.025:.088);light.position.copy(sparks.position);light.position.z+=.08;
  if(sparks.visible)for(const [i,p] of sparks.children.entries()){
   const a=i*Math.PI/6,r=(.117+.21*pulse)*(i%2?.8:1);
   p.position.set(r*Math.cos(a),r*Math.sin(a)+.056*pulse,.14*pulse);
   p.scale.set(5*(1-pulse),1.23*(1-pulse),1.18*(1-pulse));p.rotation.z=a;
  }
  if(body){
   const pose=rig.pose;
   pose.x=0;pose.y=lift*.58+Math.max(0,recoil)*.38;pose.z=.105*smack;
   pose.pitch=.29*lift-.51*smack+.19*recoil;
   pose.yaw=side*.26*(lift-smack);pose.roll=side*.13*lift+.035*Math.sin(t*49)*lift;
   pose.w=1+.085*smack;pose.h=1-.14*smack;
   sit(body,rig.seat,pose);
  }
  for(const [i,hand] of art.hands.entries()){
   const sign=i?1:-1;
   hand.visible=!!body&&!quiet&&t>.12&&t<dismount-.35;
   if(!hand.visible)continue;
   const both=hits[blow]===glassAt||hits[blow]===keyAt;
   const strength=both||sign===side?1:.18;
   const wind=lift*strength,hit=smack*strength;
   const contact=targetScreen?screen.position.y+[.03,-.023,.006,0][blow]:.54;
   hand.position.set(x+sign*(.134-.081*hit),.538+wind*.32+hit*(contact-.538),.266+.071*wind-hit*(targetScreen?.252:.194));
   hand.rotation.set(-.83*wind+.44*hit,sign*.25,sign*(.22+.54*wind));
   hand.scale.setScalar(1.15+.32*wind+.21*hit);
  }
 }};
}

