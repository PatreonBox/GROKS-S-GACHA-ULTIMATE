import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cubeAppearanceKey,neutralCubeColors} from '../web/cube-catalog.js';
import {cubeFaceCanvas} from '../web/cube-appearance.js';
import {iconKitShapes} from '../web/icon-kit-data.js';

const turn=Math.PI*2;
const rect=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const cornered=(w,h,c)=>[[-w/2+c,-h/2],[w/2-c,-h/2],[w/2,-h/2+c],[w/2,h/2-c],
 [w/2-c,h/2],[-w/2+c,h/2],[-w/2,h/2-c],[-w/2,-h/2+c]];
function polar(r,a,x=0,y=0){return [x+Math.cos(a)*r,y+Math.sin(a)*r]}
function polygon(n,r,angle=0,x=0,y=0){
 return Array.from({length:n},(_,i)=>polar(r,angle+turn*i/n,x,y));
}
function rotateFace(points,angle){
 const c=Math.cos(angle),s=Math.sin(angle);
 return points.map(([x,y])=>[x*c-y*s,x*s+y*c]);
}
function path(points,type=THREE.Shape){
 const outline=new type(points.map(([x,y])=>new THREE.Vector2(x,y)));
 outline.closePath();return outline;
}
function features(cube){
 const accent=new THREE.Color(cube.color);
 const colors={
  bright:accent.clone(),mid:accent.clone().multiplyScalar(.43),deep:accent.clone().multiplyScalar(.14),
  edge:accent.clone().lerp(new THREE.Color('#edf7ff'),.37),glow:accent.clone().lerp(new THREE.Color('#ffffff'),.16),
  dark:new THREE.Color('#0e172b'),trim:new THREE.Color('#30425c'),silver:new THREE.Color('#9bb1d0')
 };
 const secondary=cube.palette?new THREE.Color(cube.palette.secondary):null;
 if(secondary)Object.assign(colors,{
  edge:secondary.clone(),glow:secondary.clone(),dark:new THREE.Color('#17171c'),
  trim:secondary.clone().multiplyScalar(.32),silver:secondary.clone().multiplyScalar(.79)
 });
 // Faces and emblems are layered outward along +Z. The hull supplies the other sides.
 const batches=[[],[]];
 function add(geometry,paint,z){
  if(geometry.index){const flat=geometry.toNonIndexed();geometry.dispose();geometry=flat}
  let tint=colors[paint];
  if(!tint){
   tint=new THREE.Color(paint);
   const peak=Math.max(tint.r,tint.g,tint.b),range=peak-Math.min(tint.r,tint.g,tint.b);
   if(secondary){
    if(peak>.045)tint=(range>.13?accent:secondary).clone().multiplyScalar(peak);
    else tint.setRGB(peak*.72,peak*.72,peak*.72);
   }
  }
  const positions=geometry.getAttribute('position'),rgb=new Float32Array(positions.count*3);
  for(let i=0;i<positions.count;i++)tint.toArray(rgb,i*3);
  geometry.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  geometry.translate(0,0,z);
  const batch=batches[paint==='glow'?1:0];
  batch.push(geometry);
 }
 function box(x,y,z,w,h,d,paint,r=.032,angle=0){
  const geometry=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
  geometry.rotateZ(angle).translate(x,y,0);
  add(geometry,paint,z);
 }
 function form(points,z,depth,paint,{bevel=.018,holes=[]}={}){
  const shape=path(points);
  for(const hole of holes)shape.holes.push(path(hole,THREE.Path));
  const geometry=new THREE.ExtrudeGeometry(shape,{
   depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:1
  });
  add(geometry.translate(0,0,-depth/2),paint,z);
 }
 function disc(x,y,z,rad,depth,paint,sides=16){
  const geometry=new THREE.CylinderGeometry(rad,rad,depth,sides);
  geometry.rotateX(Math.PI/2).translate(x,y,0);
  add(geometry,paint,z);
 }
 function ring(x,y,z,outer,inner,depth,paint,segments=24){
  form(polygon(segments,outer,0,x,y),z,depth,paint,{
   holes:[polygon(segments,inner,0,x,y)],bevel:.009
  });
 }
 function band(z,outer,inner,start,sweep,depth,paint,x=0,y=0){
  const n=Math.max(3,Math.ceil(sweep*4));
  const angles=Array.from({length:n+1},(_,i)=>start+sweep*i/n);
  form([...angles.map(a=>polar(outer,a,x,y)),...angles.reverse().map(a=>polar(inner,a,x,y))],
   z,depth,paint,{bevel:.009});
 }
 function orb(x,y,z,w,h,d,paint){
  const geometry=new THREE.SphereGeometry(1,14,10);
  geometry.scale(w/2,h/2,d/2).translate(x,y,0);
  add(geometry,paint,z);
 }
 function ribbon(points,z,width,paint){
  const center=points.map(([x,y])=>new THREE.Vector3(x,y,0));
  const curve=new THREE.CatmullRomCurve3(center);
  add(new THREE.TubeGeometry(curve,20,width,6,false),paint,z);
 }
 function finish(){
  const model=new THREE.Group();
  const bounds=new THREE.Box3();
  const merged=batches.map(pieces=>{
   if(!pieces.length)return null;
   const geometry=mergeGeometries(pieces);
   pieces.forEach(piece=>piece.dispose());
   geometry.computeBoundingBox();bounds.union(geometry.boundingBox);return geometry;
  });
  const origin=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
  const scale=Math.min(1.17/size.y,1.35/size.x,1.35/size.z);
  for(let i=0;i<merged.length;i++){
   const geometry=merged[i];if(!geometry)continue;
   geometry.translate(-origin.x,-bounds.min.y,-origin.z).scale(scale,scale,scale).translate(0,-.53,0);
   const material=i===0?new THREE.MeshStandardMaterial({
    vertexColors:true,roughness:.49,metalness:.13,emissive:'#40506a',emissiveIntensity:.10
   }):new THREE.MeshBasicMaterial({vertexColors:true});
   const mesh=new THREE.Mesh(geometry,material);
   mesh.castShadow=i===0;mesh.receiveShadow=i===0; model.add(mesh);
  }
  model.name=cube.name;model.userData.cubeId=cube.id;
  return model;
 }
 return {box,form,disc,ring,band,orb,ribbon,finish};
}
const tinyRim={bevel:.009};
const recipes={
 // Core Frame
 '01'({box,form}){
  const frame=cornered(1.02,1.02,.095),window=rect(0,0,.54,.54);
  form(frame,0,.55,'deep',{holes:[window],bevel:.05});
  form(frame,.317,.10,'bright',{holes:[rect(0,0,.61,.61)],bevel:.022});
  form(cornered(.79,.79,.052),.293,.055,'dark',{holes:[rect(0,0,.48,.48)],bevel:.012});
  box(0,0,0,.49,.49,.44,'trim',.056);
  box(0,0,.257,.27,.27,.12,'glow',.023,0);
  for(const x of [-.42,.42])for(const y of [-.42,.42])box(x,y,.389,.068,.068,.023,'edge',.01,0);
 },
 // Square One
 '02'({box,form,orb}){
  box(0,0,0,1,1,.82,'mid',.12);
  form(cornered(.92,.92,.102),.419,.078,'bright');
  for(const x of [-.22,.22]){
   box(x,.16,.465,.23,.24,.08,'dark',.039,0);
   orb(x,.177,.519,.115,.125,.048,'trim');
   box(x+.024,.202,.546,.041,.045,.02,'edge',.008,0);
  }
  box(0,-.19,.475,.67,.18,.08,'dark',.043,0);
  box(0,-.209,.508,.50,.035,.023,'deep',.007,0);
  for(const x of [-.42,.42])box(x,-.335,0,.12,.095,.74,'edge',.023);
 },
 // Crossbolt
 '06'({box,form,disc}){
  const bolt=[[-.16,.54],[.16,.54],[.16,.29],[.29,.29],[.29,.165],[.54,.165],[.54,-.165],[.29,-.165],[.29,-.29],[.16,-.29],[.16,-.54],[-.16,-.54],[-.16,-.29],[-.29,-.29],[-.29,-.165],[-.54,-.165],[-.54,.165],[-.29,.165],[-.29,.29],[-.16,.29]];
  for(const x of [-.37,.37])for(const y of [-.37,.37]){
   box(x,y,0,.27,.27,.55,'dark',.049);
   box(x,y,.287,.19,.19,.05,'trim',.028,0);
  }
  form(bolt,0,.45,'deep',{bevel:.04});
  form(bolt,.256,.095,'bright',{holes:[rect(0,0,.23,.23)],bevel:.018});
  disc(0,0,.269,.10,.054,'glow',4);
 },
 // Bone Block
 '13'({box,form}){
  const bone=[[-.48,.46],[.48,.46],[.48,-.085],[.125,-.085],[.125,-.26],[.48,-.26],[.48,-.49],[-.48,-.49],[-.48,-.26],[-.125,-.26],[-.125,-.085],[-.48,-.085]];
  form(bone,0,.51,'trim',{bevel:.06});
  const sockets=[rect(-.22,.185,.20,.20),rect(.22,.185,.20,.20)];
  form(bone,.302,.12,'bright',{holes:sockets,bevel:.022});
  for(const x of [-.22,.22])box(x,.185,.239,.29,.29,.08,'dark',.019,0);
  for(const x of [-.35,0,.35])box(x,-.371,.371,.102,.049,.025,'edge',.01,0);
  box(0,-.153,0,.17,.15,.61,'mid',.021);
 },
 // Shard Grid
 '27'({box,form}){
  box(0,0,0,.74,.74,.43,'dark',.07,Math.PI/4);
  for(const x of [-1,1])for(const y of [-1,1]){
   const corner=[[.18,.51],[.51,.51],[.51,.18],[.39,.18],[.39,.39],[.18,.39]]
    .map(([u,v])=>[x*u,y*v]);
   form(corner,0,.50,'deep',{bevel:.029});
   form(corner,.278,.076,'bright',tinyRim);
   box(x*.33,y*.33,.15,.135,.135,.32,'trim',.023,0);
  }
  const top=[[-.225,.255],[.225,.255],[0,.035]],bottom=top.map(([x,y])=>[x,-y]);
  form(top,.313,.125,'edge');form(bottom,.313,.125,'bright');
  form([[0,.14],[.14,0],[0,-.14],[-.14,0]],.411,.065,'glow',tinyRim);
 },
 // Iron Grin
 '39'({form,box}){
  const hull=[[-.42,-.47],[.42,-.47],[.51,-.35],[.51,.22],[.42,.27],[.54,.55],[.14,.475],[0,.425],[-.14,.475],[-.54,.55],[-.42,.27],[-.51,.22],[-.51,-.35]];
  form(hull,0,.68,'deep',{bevel:.049});
  form(hull,.358,.11,'mid');
  form(hull.map(([x,y])=>[x*.91,y*.91]),.435,.047,'bright',tinyRim);
  for(const x of [-.23,.23])box(x,.156,.469,.225,.219,.065,'dark',.032,0);
  box(0,-.227,.467,.71,.263,.068,'dark',.035,0);
  for(const x of [-.225,0,.225]){
   box(x,-.131,.514,.102,.109,.051,'edge',.012,0);
   box(x+.044,-.309,.513,.099,.094,.049,'mid',.012,0);
  }
 },
 // Jelly Chomp
 '90'({form,orb,box}){
  const squish=[[-.43,-.47],[.43,-.47],[.49,-.36],[.40,-.22],[.42,.20],[.49,.34],[.44,.47],[-.44,.47],[-.49,.34],[-.42,.20],[-.40,-.22],[-.49,-.36]];
  form(squish,0,.66,'deep',{bevel:.065});
  form(squish,.35,.13,'bright',{bevel:.041});
  const mouth=[[-.34,.19],[-.225,.105],[-.13,.19],[0,.115],[.13,.19],[.225,.105],[.34,.19],[.31,-.28],[.18,-.37],[-.18,-.37],[-.31,-.28]];
  form(mouth,.452,.062,'dark');
  orb(-.088,-.225,.486,.42,.23,.13,'#a0439b');
  orb(.083,-.24,.495,.28,.18,.095,'mid');
  for(const x of [-.29,.29]){
   orb(x,.39,.294,.29,.28,.34,'trim');
   orb(x,.418,.447,.148,.162,.13,'dark');
   orb(x-.035,.454,.502,.056,.057,.030,'edge');
   box(x,-.376,0,.19,.16,.65,'mid',.049);
  }
 },
 // Star Circuit
 '22'({box,form,disc}){
  const star=Array.from({length:16},(_,i)=>polar(i%2?.34:.50,i*turn/16));
  form(star,0,.48,'trim',{bevel:.036});
  form(star,.275,.12,'bright');
  for(let i=0;i<8;i++){
   const a=i*turn/8,[x,y]=polar(i%2?.57:.51,a);
   box(x*.77,y*.77,0,.14,.26,.32,'deep',.022,a-Math.PI/2);
   box(x,y,0,i%2?.19:.11,i%2?.19:.15,.39,'mid',.027,a+(i%2?Math.PI/4:0));
   disc(x,y,.218,i%2?.072:.043,.058,'glow',4);
  }
  form(polygon(4,.34),.381,.079,'dark',{holes:[polygon(4,.182)],bevel:.013});
  disc(0,0,.269,.133,.22,'deep',4);
  disc(0,0,.398,.083,.056,'glow',4);
 },
 // Singularity
 '31'({disc,ring,orb,band}){
  disc(0,0,0,.51,.70,'deep',16);
  orb(0,0,0,1.03,1.03,.88,'dark');
  ring(0,0,.301,.515,.413,.16,'trim');
  ring(0,0,.414,.364,.292,.068,'dark');
  ring(0,0,.456,.228,.155,.048,'mid');
  orb(0,0,.423,.268,.268,.22,'bright');
  disc(0,0,.54,.083,.023,'glow',18);
  for(let i=0;i<4;i++)band(.384,.533,.485,i*turn/4+.13,.30,.081,'edge');
 },
 // Glitch Mask
 '56'({box,form}){
  box(0,0,0,.93,.93,.67,'dark',.081);
  form([[-.49,-.46],[-.03,-.46],[-.035,-.12],[.018,-.038],[-.02,.45],[-.41,.49],[-.49,.40]],.362,.135,'bright');
  form([[.045,-.44],[.47,-.42],[.47,.42],[.38,.48],[.036,.44],[.065,.07],[.022,-.06]],.382,.123,'mid');
  const eye=[[-.41,.062],[-.334,.28],[-.081,.094],[-.090,-.066],[-.30,-.214]];
  for(const side of [-1,1]){
   form(eye.map(([x,y])=>[x*side,y]),.453,.081,'dark');
   form([[-.339,.097],[-.161,.065],[-.256,-.008]].map(([x,y])=>[x*side,y]),.515,.032,'trim',tinyRim);
  }
  for(const [x,y] of [[-.44,.38],[.46,-.31],[.37,.438],[-.39,-.45]])box(x,y,.10,.17,.156,.50,'edge',.011,0);
 },
 // Broken Gear
 '75'({form,box,disc,ring}){
  const torn=[[-.5,-.47],[.53,-.47],[.49,-.21],[.32,-.29],[.19,-.205],[.07,-.282],[-.12,-.105],[-.01,.035],[.2,-.056],[.34,.055],[.49,-.008],[.5,.49],[-.49,.49],[-.337,.335],[-.47,.195],[-.32,.102],[-.5,-.074]];
  form(torn,0,.56,'deep',{bevel:.042});
  form(torn,.298,.113,'bright');
  ring(.035,.279,.381,.201,.129,.10,'trim',16);
  disc(.035,.279,.40,.103,.07,'dark',14);
  disc(.035,.279,.442,.06,.021,'mid',12);
  box(.322,-.145,0,.17,.082,.58,'trim',.016,-.59);
  box(-.293,-.37,.391,.19,.062,.044,'edge',.01,0);
 },
 // Sky Knot
 '199'({form,box}){
  const triangles=[[[-.48,.46],[.48,.46],[0,-.035]],[[-.48,-.46],[.48,-.46],[0,.035]]];
  for(const triangle of triangles){
   const center=triangle.reduce(([x,y],[u,v])=>[x+u/3,y+v/3],[0,0]);
   form(triangle,0,.53,'trim',{holes:[triangle.map(([x,y])=>[center[0]+(x-center[0])*.62,center[1]+(y-center[1])*.62])],bevel:.041});
  }
  form([[-.49,-.49],[.49,.49],[.49,-.234],[.257,-.022],[.354,.08],[.369,.033],[.369,.194],[-.49,-.49]],.31,.135,'bright');
  form([[-.476,-.47],[-.476,.234],[-.237,.03],[-.333,-.078],[-.359,-.029],[-.359,-.191],[.47,.49]],.318,.12,'mid');
  box(0,0,.411,.19,.19,.106,'edge',.022,Math.PI/4);
 },
 // Circuit Sentinel
 '217'({box,disc,ring}){
  box(0,.065,0,.77,.78,.69,'deep',.051);
  box(0,.137,.375,.61,.61,.118,'bright',.027,0);
  ring(0,.137,.454,.195,.128,.078,'trim',16);
  disc(0,.137,.47,.096,.04,'dark',16);
  disc(0,.137,.497,.052,.025,'glow',8);
  for(const x of [-.49,.49]){
   box(x,.196,0,.13,.61,.50,'mid',.039);
   box(x,.258,.273,.075,.335,.074,'edge',.012,0);
   box(x*.69,-.38,0,.251,.28,.62,'trim',.035);
   box(x*.69,-.394,.327,.174,.176,.052,'bright',.016,0);
  }
  box(0,-.41,0,.14,.22,.62,'dark',.020);
 },
 // Shatterstorm
 '134'({form,box,disc}){
  box(0,0,0,.39,.39,.53,'dark',.036,Math.PI/4);
  for(let i=0;i<4;i++){
   const a=i*turn/4;
   const shard=[[.06,.16],[.33,.51],[.53,.51],[.49,.28],[.35,.143],[.30,-.011],[.166,.024]];
   const blade=shard.map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]);
   form(blade,i%2?.07:-.07,.52,'trim',{bevel:.030});
   form(blade,.331,.099,i%2?'mid':'bright');
   const ridge=[[.19,.17],[.386,.454],[.476,.457],[.413,.338],[.28,.161]]
    .map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]);
   form(ridge,.391,.052,'edge',tinyRim);
  }
  disc(0,0,.299,.158,.097,'glow',4);
 },
 // Side Eye
 '321'({form,box,orb}) {
  const face=[[-.51,-.47],[.51,-.47],[.51,.24],[.39,.37],[.25,.46],[0,.51],[-.28,.46],[-.43,.35],[-.51,.22]];
  form(face,0,.67,'deep',{bevel:.06});
  form(face,.358,.098,'mid');
  const cap=[[-.50,.10],[-.45,.30],[-.28,.47],[-.025,.534],[.228,.484],[.381,.412],[.51,.224],[.489,.123],[.343,.088],[.207,.122],[.129,.045],[-.006,.091],[-.15,.166],[-.359,.113]];
  form(cap,.405,.136,'trim',{bevel:.028});
  orb(-.242,-.117,.422,.40,.292,.163,'dark');
  form([[.07,-.176],[.112,-.067],[.449,.081],[.452,-.094],[.379,-.255],[.176,-.278]],.454,.096,'dark');
  const squint=[[.126,-.164],[.408,-.042],[.376,-.178],[.303,-.22],[.202,-.215]];
  form(squint,.522,.034,'glow',tinyRim);
  orb(.294,-.15,.547,.096,.082,.046,'trim');
  box(-.035,-.358,.456,.16,.072,.052,'dark',.031,-.27);
 },
 // Tempest Core
 '305'({box,form}){
  const body=cornered(1.03,1.03,.072);
  form(body,0,.62,'#253957',{bevel:.046});
  form(cornered(.988,.988,.078),.317,.080,'dark',{bevel:.021});
  const vane=[[-.43,.432],[-.075,.432],[.112,.258],[.024,.168],[-.144,.321],[-.322,.321],[-.366,.260],[-.45,.31]];
  const channel=[[.081,.458],[.355,.458],[.448,.365],[.448,.234],[.375,.267],[.327,.351],[.175,.351]];
  const stripe=[[-.409,.406],[-.10,.406],[-.053,.365],[-.381,.365]];
  for(let i=0;i<4;i++){
   const angle=i*turn/4;
   form(rotateFace(vane,angle),.389,.101,'bright',{bevel:.013});
   form(rotateFace(stripe,angle),.45,.016,'edge',tinyRim);
   form(rotateFace(channel,angle),.369,.082,'#506883',tinyRim);
   const [x,y]=polar(.482,angle);
   box(x,y,-.07,.064,.298,.35,'#506883',.015,angle);
  }
  form(polygon(4,.218),.38,.075,'#5c6f8c');
  form(polygon(4,.167),.435,.064,'dark',tinyRim);
  form(polygon(4,.091),.478,.044,'glow',tinyRim);
 },
 // Solar Orrery
 '402'({form,box}){
  form(cornered(1.04,1.04,.11),0,.61,'#5c4335',{bevel:.047});
  form(cornered(.981,.981,.111),.317,.09,'bright',{bevel:.022});
  form(cornered(.827,.827,.103),.374,.055,'dark',tinyRim);
  const bracket=[[.264,.424],[.383,.424],[.455,.352],[.455,.243],[.412,.243],[.367,.326],[.264,.356]];
  const ray=[[-.072,.292],[0,.427],[.072,.292],[0,.256]];
  for(let i=0;i<4;i++){
   const angle=i*turn/4;
   form(rotateFace(bracket,angle),.405,.043,'edge',tinyRim);
   form(rotateFace(ray,angle),.409,.047,'#ffe3af',tinyRim);
   const [x,y]=polar(.499,angle);
   box(x,y,-.08,.061,.35,.35,'#ad7950',.015,angle);
  }
  const orbit=polygon(8,.338,Math.PI/8).map(([x,y])=>[x,y*.69]);
  const gap=polygon(8,.269,Math.PI/8).map(([x,y])=>[x,y*.69]);
  form(rotateFace(orbit,-.48),.410,.048,'#e99143',{holes:[rotateFace(gap,-.48)],bevel:.009});
  form(polygon(8,.213,Math.PI/8),.445,.079,'edge');
  form(polygon(8,.143,Math.PI/8),.497,.049,'bright',tinyRim);
  form([[0,.099],[.087,.018],[.018,-.074],[-.07,-.014]],.533,.024,'glow',tinyRim);
 },
 'beacon-key'({box,form}){
  form(cornered(.99,.99,.11),0,.64,'deep',{bevel:.048});
  form(cornered(.92,.92,.086),.342,.10,'bright',{bevel:.018});
  form(cornered(.69,.68,.07),.396,.041,'dark',tinyRim);
  const keyHead=cornered(.38,.31,.05).map(([x,y])=>[x,y+.124]);
  form(keyHead,.416,.079,'edge',{holes:[rect(0,.124,.136,.108)],bevel:.012});
  form([[-.052,.034],[.064,.034],[.064,-.119],[.136,-.119],[.136,-.202],[.064,-.202],[.064,-.253],[-.052,-.253]],.429,.063,'edge',tinyRim);
  for(const x of [-.374,.374])for(const y of [-.376,.376])
   box(x,y,.414,.071,.068,.038,'#2f745f',.007);
 },
 'riveted-grin'({box,disc,form}){
  form(cornered(1.0,1.0,.083),0,.65,'#663b37',{bevel:.046});
  form(cornered(.968,.968,.084),.345,.106,'bright',{bevel:.019});
  form([[-.373,.259],[-.111,.217],[-.134,.053],[-.329,.066]],.408,.065,'dark',tinyRim);
  form([[.118,.208],[.362,.270],[.332,.067],[.151,.056]],.408,.065,'dark',tinyRim);
  box(-.235,.146,.453,.073,.06,.029,'edge',.006,-.10);
  box(.24,.147,.453,.074,.06,.029,'edge',.006,.10);
  const smile=[[-.365,-.126],[-.21,-.21],[-.055,-.208],[.10,-.164],[.365,-.093],[.273,-.329],[.112,-.363],[-.176,-.352],[-.309,-.281]];
  form(smile,.408,.066,'dark',tinyRim);
  for(const [x,y] of [[-.161,-.244],[-.039,-.238],[.09,-.215],[.221,-.18]])
   box(x,y,.45,.089,.072,.036,'edge',.01,.11);
  for(const x of [-.386,.386])for(const y of [-.379,.371])
   disc(x,y,.408,.036,.036,'#805046',8);
 },
 'prism-switch'({box,form}){
  form(cornered(1.02,1.02,.091),0,.67,'#483961',{bevel:.04});
  form(cornered(.92,.92,.086),.354,.10,'bright',{bevel:.022});
  form(cornered(.744,.744,.067),.415,.057,'dark',tinyRim);
  form([[-.216,-.261],[.139,-.261],[.238,-.147],[.238,.204],[.125,.254],[-.147,.254],[-.216,.156]],.441,.068,'#6459a1',tinyRim);
  form([[-.181,-.202],[-.181,.129],[.132,.208]],.496,.042,'#73f3dc',tinyRim);
  form([[-.115,-.225],[.141,.136],[.184,.157],[.184,-.127],[.112,-.225]],.489,.047,'edge',tinyRim);
  for(const y of [-.21,0,.21]){
   box(-.416,y,-.032,.067,.084,.42,'#7e67b9',.009);
   box(.416,y,-.032,.067,.084,.42,'#7e67b9',.009);
  }
  box(-.32,.32,.46,.059,.059,.032,'glow',.008);
  box(.32,-.32,.46,.059,.059,.032,'#73f3dc',.008);
 },
 'cinder-lock'({box,form}){
  form(cornered(1.04,1.04,.084),0,.686,'#493139',{bevel:.048});
  form(cornered(.976,.976,.069),.351,.087,'#8c4b47');
  form(cornered(.794,.794,.11),.402,.052,'#281d2c',tinyRim);
  form([[-.338,.379],[-.093,.379],[-.093,.283],[-.241,.283],[-.296,.222],[-.296,-.23],[-.243,-.29],[-.086,-.29],[-.086,-.38],[-.345,-.38],[-.428,-.279],[-.428,.28]],.412,.083,'bright',tinyRim);
  form([[.338,.379],[.093,.379],[.093,.283],[.241,.283],[.296,.222],[.296,-.23],[.243,-.29],[.086,-.29],[.086,-.38],[.345,-.38],[.428,-.279],[.428,.28]],.412,.083,'bright',tinyRim);
  const lock=[[-.19,.052],[0,.308],[.19,.052],[.096,-.088],[.102,-.275],[-.102,-.275],[-.096,-.088]];
  form(lock,.437,.091,'#f6a64e',tinyRim);
  form([[-.094,.057],[0,.181],[.091,.057],[.033,-.034],[.037,-.181],[-.037,-.181],[-.033,-.034]],.502,.038,'dark',tinyRim);
  box(0,.05,.53,.055,.10,.025,'glow',.006);
 },
 'aurora-gate'({box,form}){
  const portal=[[-.39,-.51],[-.52,-.36],[-.52,.34],[-.39,.51],[.39,.51],[.52,.34],[.52,-.36],[.39,-.51]];
  form(portal,0,.69,'#303253',{bevel:.047});
  const opening=[[-.333,-.29],[-.333,.174],[-.193,.324],[.201,.324],[.33,.184],[.33,-.29],[.21,-.37],[-.216,-.37]];
  form(cornered(.977,.952,.104),.359,.122,'bright',{holes:[opening],bevel:.016});
  form(opening,.368,.062,'dark',tinyRim);
  const current=[[-.3,.214],[-.197,.327],[.201,.327],[.298,.21],[.157,.217],[.063,.068],[-.043,-.028],[-.178,-.085],[-.303,-.099],[-.303,.008],[-.145,.081],[-.037,.184],[-.152,.213]];
  form(current,.435,.057,'#b2b6ff',tinyRim);
  form(rotateFace(current,Math.PI),.453,.053,'#53c8b7',tinyRim);
  const star=[[0,.126],[.048,.041],[.135,0],[.048,-.041],[0,-.126],[-.048,-.041],[-.135,0],[-.048,.041]];
  form(star,.503,.048,'glow',tinyRim);
  for(const x of [-.393,.393])for(const y of [-.392,.392])
   box(x,y,.437,.077,.063,.038,'edge',.009,x*y>0?-.38:.38);
 },
 // Void Maw
 '170'({form,box,ribbon}){
  const mask=[[-.51,-.48],[.51,-.48],[.48,.41],[.39,.535],[.185,.407],[0,.383],[-.185,.407],[-.39,.535],[-.48,.41]];
  form(mask,0,.70,'dark',{bevel:.048});
  form(mask,.361,.105,'deep');
  form([[-.43,.43],[.43,.43],[.40,.19],[.235,.085],[0,.051],[-.235,.085],[-.40,.19]],.421,.11,'bright');
  form([[-.414,.137],[-.306,.263],[0,.074],[.306,.263],[.414,.137],[.401,.046],[0,-.045],[-.401,.046]],.438,.090,'dark');
  for(const side of [-1,1]){
   form([[.155,.082],[.332,.174],[.345,.109],[.28,.071]].map(([x,y])=>[x*side,y]),.507,.042,'glow',tinyRim);
  }
  box(0,-.266,.426,.82,.325,.104,'#1a1227',.064,0);
  for(const x of [-.33,-.2,-.067,.067,.2,.33])
   form([[x-.047,-.156],[x+.047,-.156],[x+.015,-.29],[x-.011,-.317]],.493,.094,'mid',tinyRim);
  ribbon([[-.36,-.376],[-.20,-.402],[0,-.419],[.20,-.402],[.36,-.376]],.444,.023,'bright');
 },
 // Lunar Scarab
 '462'({box,form,orb,disc,ring}){
  orb(0,.173,0,.94,.79,.83,'mid');
  for(const x of [-.417,.417])box(x,-.06,0,.219,.646,.66,'deep',.058,-x*.42);
  orb(0,.22,.19,.861,.628,.47,'bright');
  const jaw=[[-.43,-.153],[-.32,-.16],[-.29,-.304],[-.13,-.337],[-.11,-.452],[.11,-.452],[.13,-.337],[.29,-.304],[.32,-.16],[.43,-.153],[.43,-.357],[.23,-.428],[.15,-.528],[-.15,-.528],[-.23,-.428],[-.43,-.357]];
  form(jaw,.369,.149,'bright');
  form([[-.342,.017],[-.075,-.026],[-.123,-.236],[-.316,-.196]],.404,.093,'dark');
  form([[.342,.017],[.075,-.026],[.123,-.236],[.316,-.196]],.404,.093,'dark');
  form([[-.147,.116],[.147,.116],[.129,-.107],[0,-.242],[-.129,-.107]],.427,.157,'trim');
  ring(0,.339,.425,.111,.073,.072,'deep',14);
  disc(0,.339,.477,.065,.035,'glow',12);
 },
 // Classic
 classic({box,form,orb,ribbon,ring,disc}){
  box(0,0,0,.91,.91,.63,'dark',.109,-.055);
  const sweep=[[-.50,.45],[-.12,.50],[.015,.306],[-.046,.091],[-.27,-.18],[-.477,-.343],[-.445,-.112],[-.343,.092],[-.19,.22],[-.31,.371]];
  for(const side of [-1,1]){
   const curve=sweep.map(([x,y])=>[x*side,y*side]);
   form(curve,0,.66,'deep',{bevel:.045});
   form(curve,.358,.12,'mid');
   const flourish=[[-.473,-.267],[-.34,-.068],[-.192,.025],[-.030,.157],[.064,.319],[-.018,.442],[-.155,.455],[-.305,.375],[-.435,.212]];
   ribbon(flourish.map(([x,y])=>[x*side,y*side]),.451,.03,'glow');
   const guard=[[.125,.477],[.464,.505],[.512,.408],[.402,.155],[.303,.052],[.337,.298]];
   form(guard.map(([x,y])=>[x*side,y*side]),.34,.105,'trim');
  }
  for(const [x,y,r] of [[-.157,.279,.127],[.124,-.284,.118],[.035,-.031,.085]]){
   ring(x,y,.472,r,r*.69,.064,'bright',16);
   orb(x,y,.491,r*1.21,r*1.21,r*.96,'dark');
   disc(x+.008,y+.013,.538,r*.39,.030,'glow',12);
  }
 }
};

function colorFace(material,cube,painted){
 let live=true;
 material.addEventListener('dispose',()=>{live=false});
 function apply(canvas){
  if(!live)return;
  material.map?.dispose();
  material.map=new THREE.CanvasTexture(canvas);
  material.map.colorSpace=THREE.SRGBColorSpace;
  material.color.set('#ffffff');
  material.needsUpdate=true;
 }
 if(painted)apply(painted);
 else cubeFaceCanvas(cube).then(apply).catch(()=>{
  if(!live||material.map)return;
  material.map=new THREE.TextureLoader().load(cube.icon);
  material.map.colorSpace=THREE.SRGBColorSpace;
  material.color.set('#ffffff');material.needsUpdate=true;
 });
}

function kitCube(cube,shape,painted){
 const group=new THREE.Group(),width=shape.width*1.16,height=shape.height*1.16,depth=.63;
 const centerY=height/2-.53;
 const points=loop=>loop.map(([u,v])=>[(u-.5)*width,(v-.5)*height+centerY]);
 const outlines=shape.paths.map(({outer,holes})=>{
  const outline=path(points(outer));
  for(const hole of holes)outline.holes.push(path(points(hole),THREE.Path));
  return outline;
 });
 const shell=new THREE.ExtrudeGeometry(outlines,{depth,bevelEnabled:true,bevelSegments:1,bevelThickness:.012,bevelSize:.009});
 shell.translate(0,0,-depth/2);
 // Keep the painted face on the cap triangles so the depth buffer and the
 // compatibility renderer both see the same surface and cutouts.
 const {position,uv}=shell.attributes;
 for(const {start,count,materialIndex} of shell.groups){
  if(materialIndex!==0)continue;
  for(let i=start;i<start+count;i++){
   const u=position.getX(i)/width+.5;
   uv.setXY(i,position.getZ(i)<0?1-u:u,(position.getY(i)-centerY)/height+.5);
  }
 }
 const palette=cube.palette||neutralCubeColors;
 const side=new THREE.Color(palette.primary).lerp(new THREE.Color(palette.secondary),.24).multiplyScalar(.39);
 side.lerp(new THREE.Color('#2c303a'),.10);
 const material=new THREE.MeshBasicMaterial({color:side,transparent:true,alphaTest:.10,toneMapped:false});
 material.userData.cpuTexture=true;
 const body=new THREE.Mesh(shell,[material,new THREE.MeshStandardMaterial({color:side,roughness:.77,metalness:.05})]);
 body.castShadow=true;body.receiveShadow=true;
 group.name=cube.name;group.add(body);
 colorFace(material,cube,painted);
 return group;
}

export function makeKingdomCube(cube,painted){
 const shape=iconKitShapes[cube.kit];
 if(shape)return kitCube(cube,shape,painted);
 const build=features(cube);
 (recipes[cube.id]||recipes['01'])(build);
 return build.finish();
}

function makeMapCube(cube){
 if(iconKitShapes[cube.kit])return makeKingdomCube(cube);
 const group=new THREE.Group(),loader=new THREE.TextureLoader();
 const body=new THREE.Mesh(new THREE.BoxGeometry(.99,.99,.99),new THREE.MeshStandardMaterial({color:cube.color}));
 const face=new THREE.Mesh(new THREE.PlaneGeometry(.96,.96),new THREE.MeshBasicMaterial({map:loader.load(cube.icon),transparent:true}));
 face.material.map.colorSpace=THREE.SRGBColorSpace;
 face.position.z=.5;face.material.side=THREE.FrontSide;face.material.userData.cpuTexture=true;group.add(body,face);
 if(cube.palette)colorFace(face.material,cube);
 return group;
}

export function makeResident(software=false){
 const resident=new THREE.Group(),body=new THREE.Group();
 resident.add(body);
 let active;
 function setCube(cube){
  const key=cubeAppearanceKey(cube);
  if(active?.userData.appearance===key)return;
  if(active){
   active.removeFromParent();
   const resources=new Set(active.children.flatMap(mesh=>[mesh.geometry,...[mesh.material].flat().flatMap(material=>[material,material.map])]));
   for(const resource of resources)resource?.dispose();
  }
  active=software?makeMapCube(cube):makeKingdomCube(cube);
  active.userData.appearance=key;
  // Measure the unposed icon before attaching it to a possibly rotated walker or chair.
  body.userData.restBounds=new THREE.Box3().setFromObject(active,true);
  body.add(active);
 }
 return {resident,body,setCube};
}
