import {stalls as boothSpots,lamps as plazaLights,trees as plazaTrees} from './plaza-map.js';
/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var ec=0,h0=1,tc=2;var u0=1,nc=2,hn=3,Sn=0,Rt=1,wt=2,An=0,jn=1,jr=2,d0=3,f0=4,ic=5,Bn=100,rc=101,sc=102,oc=103,ac=104,lc=200,cc=201,hc=202,uc=203,Hs=204,Gs=205,dc=206,fc=207,pc=208,mc=209,gc=210,yc=211,xc=212,_c=213,vc=214,xo=0,_o=1,vo=2,Qn=3,Mo=4,bo=5,So=6,wo=7,Eo=0,Mc=1,bc=2,Cn=0,Sc=1,wc=2,Ec=3,Tc=4,Ac=5,Cc=6,Rc=7;var p0=300,ci=301,hi=302,To=303,Ao=304,Qr=306,Ws=1e3,On=1001,Xs=1002,Lt=1003,Ic=1004;var es=1005;var Bt=1006,Co=1007;var un=1008;var tn=1009,m0=1010,g0=1011,Zi=1012,Ro=1013,Hn=1014,dn=1015,Ji=1016,Io=1017,Po=1018,$i=1020,y0=35902,x0=1021,_0=1022,Yt=1023,Fi=1026,Ki=1027,v0=1028,Lo=1029,M0=1030,Do=1031;var Uo=1033,ts=33776,ns=33777,is=33778,rs=33779,No=35840,Fo=35841,Oo=35842,Bo=35843,zo=36196,ko=37492,Vo=37496,Ho=37808,Go=37809,Wo=37810,Xo=37811,qo=37812,Yo=37813,Zo=37814,Jo=37815,$o=37816,Ko=37817,jo=37818,Qo=37819,ea=37820,ta=37821,ss=36492,na=36494,ia=36495,b0=36283,ra=36284,sa=36285,oa=36286;var yr=2300,qs=2301,Vs=2302,Qa=2400,e0=2401,t0=2402;var Pc=3200,Lc=3201;var aa=0,Dc=1,Rn="",vt="srgb",ei="srgb-linear",xr="linear",nt="srgb";var $n=7680;var n0=519,Uc=512,Nc=513,Fc=514,S0=515,Oc=516,Bc=517,zc=518,kc=519,Ys=35044;var w0="300 es",jt=2e3,_r=2001;var wn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let r=n.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,e);e.target=null}}},bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Tl=1234567,fr=Math.PI/180,Oi=180/Math.PI;function sn(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(bt[i&255]+bt[i>>8&255]+bt[i>>16&255]+bt[i>>24&255]+"-"+bt[e&255]+bt[e>>8&255]+"-"+bt[e>>16&15|64]+bt[e>>24&255]+"-"+bt[t&63|128]+bt[t>>8&255]+"-"+bt[t>>16&255]+bt[t>>24&255]+bt[n&255]+bt[n>>8&255]+bt[n>>16&255]+bt[n>>24&255]).toLowerCase()}function Je(i,e,t){return Math.max(e,Math.min(t,i))}function E0(i,e){return(i%e+e)%e}function mu(i,e,t,n,r){return n+(i-e)*(r-n)/(t-e)}function gu(i,e,t){return i!==e?(t-i)/(e-i):0}function pr(i,e,t){return(1-t)*i+t*e}function yu(i,e,t,n){return pr(i,e,1-Math.exp(-t*n))}function xu(i,e=1){return e-Math.abs(E0(i,e*2)-e)}function _u(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function vu(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Mu(i,e){return i+Math.floor(Math.random()*(e-i+1))}function bu(i,e){return i+Math.random()*(e-i)}function Su(i){return i*(.5-Math.random())}function wu(i){i!==void 0&&(Tl=i);let e=Tl+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Eu(i){return i*fr}function Tu(i){return i*Oi}function Au(i){return(i&i-1)===0&&i!==0}function Cu(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Ru(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Iu(i,e,t,n,r){let s=Math.cos,o=Math.sin,a=s(t/2),c=o(t/2),l=s((e+n)/2),h=o((e+n)/2),u=s((e-n)/2),p=o((e-n)/2),f=s((n-e)/2),x=o((n-e)/2);switch(r){case"XYX":i.set(a*h,c*u,c*p,a*l);break;case"YZY":i.set(c*p,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*p,a*h,a*l);break;case"XZX":i.set(a*h,c*x,c*f,a*l);break;case"YXY":i.set(c*f,a*h,c*x,a*l);break;case"ZYZ":i.set(c*x,c*f,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function Kt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function tt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var nn={DEG2RAD:fr,RAD2DEG:Oi,generateUUID:sn,clamp:Je,euclideanModulo:E0,mapLinear:mu,inverseLerp:gu,lerp:pr,damp:yu,pingpong:xu,smoothstep:_u,smootherstep:vu,randInt:Mu,randFloat:bu,randFloatSpread:Su,seededRandom:wu,degToRad:Eu,radToDeg:Tu,isPowerOfTwo:Au,ceilPowerOfTwo:Cu,floorPowerOfTwo:Ru,setQuaternionFromProperEuler:Iu,normalize:tt,denormalize:Kt},ue=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*n-o*r+e.x,this.y=s*r+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},En=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,s,o,a){let c=n[r+0],l=n[r+1],h=n[r+2],u=n[r+3],p=s[o+0],f=s[o+1],x=s[o+2],v=s[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=p,e[t+1]=f,e[t+2]=x,e[t+3]=v;return}if(u!==v||c!==p||l!==f||h!==x){let y=1-a,d=c*p+l*f+h*x+u*v,_=d>=0?1:-1,g=1-d*d;if(g>Number.EPSILON){let w=Math.sqrt(g),E=Math.atan2(w,d*_);y=Math.sin(y*E)/w,a=Math.sin(a*E)/w}let m=a*_;if(c=c*y+p*m,l=l*y+f*m,h=h*y+x*m,u=u*y+v*m,y===1-a){let w=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=w,l*=w,h*=w,u*=w}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,s,o){let a=n[r],c=n[r+1],l=n[r+2],h=n[r+3],u=s[o],p=s[o+1],f=s[o+2],x=s[o+3];return e[t]=a*x+h*u+c*f-l*p,e[t+1]=c*x+h*p+l*u-a*f,e[t+2]=l*x+h*f+a*p-c*u,e[t+3]=h*x-a*u-c*p-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,s=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(r/2),u=a(s/2),p=c(n/2),f=c(r/2),x=c(s/2);switch(o){case"XYZ":this._x=p*h*u+l*f*x,this._y=l*f*u-p*h*x,this._z=l*h*x+p*f*u,this._w=l*h*u-p*f*x;break;case"YXZ":this._x=p*h*u+l*f*x,this._y=l*f*u-p*h*x,this._z=l*h*x-p*f*u,this._w=l*h*u+p*f*x;break;case"ZXY":this._x=p*h*u-l*f*x,this._y=l*f*u+p*h*x,this._z=l*h*x+p*f*u,this._w=l*h*u-p*f*x;break;case"ZYX":this._x=p*h*u-l*f*x,this._y=l*f*u+p*h*x,this._z=l*h*x-p*f*u,this._w=l*h*u+p*f*x;break;case"YZX":this._x=p*h*u+l*f*x,this._y=l*f*u+p*h*x,this._z=l*h*x-p*f*u,this._w=l*h*u-p*f*x;break;case"XZY":this._x=p*h*u-l*f*x,this._y=l*f*u-p*h*x,this._z=l*h*x+p*f*u,this._w=l*h*u+p*f*x;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],s=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],p=n+a+u;if(p>0){let f=.5/Math.sqrt(p+1);this._w=.25/f,this._x=(h-c)*f,this._y=(s-l)*f,this._z=(o-r)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-c)/f,this._x=.25*f,this._y=(r+o)/f,this._z=(s+l)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(s-l)/f,this._x=(r+o)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-r)/f,this._x=(s+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Je(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,s=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+r*l-s*c,this._y=r*h+o*c+s*a-n*l,this._z=s*h+o*l+n*c-r*a,this._w=o*h-n*a-r*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,s=this._z,o=this._w,a=o*e._w+n*e._x+r*e._y+s*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=r,this._z=s,this;let c=1-a*a;if(c<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*r+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-t)*h)/l,p=Math.sin(t*h)/l;return this._w=o*u+this._w*p,this._x=n*u+this._x*p,this._y=r*u+this._y*p,this._z=s*u+this._z*p,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Al.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Al.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*r,this.y=s[1]*t+s[4]*n+s[7]*r,this.z=s[2]*t+s[5]*n+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=e.elements,o=1/(s[3]*t+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*r+s[12])*o,this.y=(s[1]*t+s[5]*n+s[9]*r+s[13])*o,this.z=(s[2]*t+s[6]*n+s[10]*r+s[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,s=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*r-a*n),h=2*(a*t-s*r),u=2*(s*n-o*t);return this.x=t+c*l+o*u-a*h,this.y=n+c*h+a*l-s*u,this.z=r+c*u+s*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*r,this.y=s[1]*t+s[5]*n+s[9]*r,this.z=s[2]*t+s[6]*n+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,s=e.z,o=t.x,a=t.y,c=t.z;return this.x=r*c-s*a,this.y=s*o-n*c,this.z=n*a-r*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Aa.copy(this).projectOnVector(e),this.sub(Aa)}reflect(e){return this.sub(Aa.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Aa=new L,Al=new En,We=class i{constructor(e,t,n,r,s,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,o,a,c,l)}set(e,t,n,r,s,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=r,h[2]=a,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],p=n[2],f=n[5],x=n[8],v=r[0],y=r[3],d=r[6],_=r[1],g=r[4],m=r[7],w=r[2],E=r[5],I=r[8];return s[0]=o*v+a*_+c*w,s[3]=o*y+a*g+c*E,s[6]=o*d+a*m+c*I,s[1]=l*v+h*_+u*w,s[4]=l*y+h*g+u*E,s[7]=l*d+h*m+u*I,s[2]=p*v+f*_+x*w,s[5]=p*y+f*g+x*E,s[8]=p*d+f*m+x*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*s*h+n*a*c+r*s*l-r*o*c}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*o-a*l,p=a*c-h*s,f=l*s-o*c,x=t*u+n*p+r*f;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/x;return e[0]=u*v,e[1]=(r*l-h*n)*v,e[2]=(a*n-r*o)*v,e[3]=p*v,e[4]=(h*t-r*c)*v,e[5]=(r*s-a*t)*v,e[6]=f*v,e[7]=(n*c-l*t)*v,e[8]=(o*t-n*s)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,s,o,a){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-r*l,r*c,-r*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Ca.makeScale(e,t)),this}rotate(e){return this.premultiply(Ca.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ca.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<9;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ca=new We;function T0(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function vr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Vc(){let i=vr("canvas");return i.style.display="block",i}var Cl={};function ti(i){i in Cl||(Cl[i]=!0,console.warn(i))}function Hc(i,e,t){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}var Rl=new We().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Il=new We().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Pu(){let i={enabled:!0,workingColorSpace:ei,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===nt&&(r.r=bn(r.r),r.g=bn(r.g),r.b=bn(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===nt&&(r.r=Ni(r.r),r.g=Ni(r.g),r.b=Ni(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Rn?xr:this.spaces[r].transfer},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return ti("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return ti("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(r,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ei]:{primaries:e,whitePoint:n,transfer:xr,toXYZ:Rl,fromXYZ:Il,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:vt},outputColorSpaceConfig:{drawingBufferColorSpace:vt}},[vt]:{primaries:e,whitePoint:n,transfer:nt,toXYZ:Rl,fromXYZ:Il,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:vt}}}),i}var Ke=Pu();function bn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ni(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var _i,Zs=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{_i===void 0&&(_i=vr("canvas")),_i.width=e.width,_i.height=e.height;let r=_i.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),n=_i}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=vr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=bn(s[o]/255)*255;return n.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(bn(t[n]/255)*255):t[n]=bn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Lu=0,Bi=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Lu++}),this.uuid=sn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(Ra(r[o].image)):s.push(Ra(r[o]))}else s=Ra(r);n.url=s}return t||(e.images[this.uuid]=n),n}};function Ra(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Zs.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Du=0,Ia=new L,Ct=class i extends wn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=On,r=On,s=Bt,o=un,a=Yt,c=tn,l=i.DEFAULT_ANISOTROPY,h=Rn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Du++}),this.uuid=sn(),this.name="",this.source=new Bi(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new ue(0,0),this.repeat=new ue(1,1),this.center=new ue(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new We,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ia).x}get height(){return this.source.getSize(Ia).y}get depth(){return this.source.getSize(Ia).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==p0)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ws:e.x=e.x-Math.floor(e.x);break;case On:e.x=e.x<0?0:1;break;case Xs:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ws:e.y=e.y-Math.floor(e.y);break;case On:e.y=e.y<0?0:1;break;case Xs:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ct.DEFAULT_IMAGE=null;Ct.DEFAULT_MAPPING=p0;Ct.DEFAULT_ANISOTROPY=1;var ot=class i{constructor(e=0,t=0,n=0,r=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*r+o[12]*s,this.y=o[1]*t+o[5]*n+o[9]*r+o[13]*s,this.z=o[2]*t+o[6]*n+o[10]*r+o[14]*s,this.w=o[3]*t+o[7]*n+o[11]*r+o[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,s,c=e.elements,l=c[0],h=c[4],u=c[8],p=c[1],f=c[5],x=c[9],v=c[2],y=c[6],d=c[10];if(Math.abs(h-p)<.01&&Math.abs(u-v)<.01&&Math.abs(x-y)<.01){if(Math.abs(h+p)<.1&&Math.abs(u+v)<.1&&Math.abs(x+y)<.1&&Math.abs(l+f+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let g=(l+1)/2,m=(f+1)/2,w=(d+1)/2,E=(h+p)/4,I=(u+v)/4,T=(x+y)/4;return g>m&&g>w?g<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(g),r=E/n,s=I/n):m>w?m<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(m),n=E/r,s=T/r):w<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(w),n=I/s,r=T/s),this.set(n,r,s,t),this}let _=Math.sqrt((y-x)*(y-x)+(u-v)*(u-v)+(p-h)*(p-h));return Math.abs(_)<.001&&(_=1),this.x=(y-x)/_,this.y=(u-v)/_,this.z=(p-h)/_,this.w=Math.acos((l+f+d-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Je(this.x,e.x,t.x),this.y=Je(this.y,e.y,t.y),this.z=Je(this.z,e.z,t.z),this.w=Je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Je(this.x,e,t),this.y=Je(this.y,e,t),this.z=Je(this.z,e,t),this.w=Je(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Js=class extends wn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Bt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ot(0,0,e,t),this.scissorTest=!1,this.viewport=new ot(0,0,e,t);let r={width:e,height:t,depth:n.depth},s=new Ct(r);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:Bt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let r=Object.assign({},e.textures[t].image);this.textures[t].source=new Bi(r)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},on=class extends Js{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Mr=class extends Ct{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Lt,this.minFilter=Lt,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var $s=class extends Ct{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Lt,this.minFilter=Lt,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Xt=class{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Zt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Zt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Zt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Zt):Zt.fromBufferAttribute(s,o),Zt.applyMatrix4(e.matrixWorld),this.expandByPoint(Zt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ys.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ys.copy(n.boundingBox)),ys.applyMatrix4(e.matrixWorld),this.union(ys)}let r=e.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Zt),Zt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(sr),xs.subVectors(this.max,sr),vi.subVectors(e.a,sr),Mi.subVectors(e.b,sr),bi.subVectors(e.c,sr),Pn.subVectors(Mi,vi),Ln.subVectors(bi,Mi),qn.subVectors(vi,bi);let t=[0,-Pn.z,Pn.y,0,-Ln.z,Ln.y,0,-qn.z,qn.y,Pn.z,0,-Pn.x,Ln.z,0,-Ln.x,qn.z,0,-qn.x,-Pn.y,Pn.x,0,-Ln.y,Ln.x,0,-qn.y,qn.x,0];return!Pa(t,vi,Mi,bi,xs)||(t=[1,0,0,0,1,0,0,0,1],!Pa(t,vi,Mi,bi,xs))?!1:(_s.crossVectors(Pn,Ln),t=[_s.x,_s.y,_s.z],Pa(t,vi,Mi,bi,xs))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Zt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Zt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(mn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),mn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),mn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),mn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),mn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),mn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),mn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),mn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(mn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},mn=[new L,new L,new L,new L,new L,new L,new L,new L],Zt=new L,ys=new Xt,vi=new L,Mi=new L,bi=new L,Pn=new L,Ln=new L,qn=new L,sr=new L,xs=new L,_s=new L,Yn=new L;function Pa(i,e,t,n,r){for(let s=0,o=i.length-3;s<=o;s+=3){Yn.fromArray(i,s);let a=r.x*Math.abs(Yn.x)+r.y*Math.abs(Yn.y)+r.z*Math.abs(Yn.z),c=e.dot(Yn),l=t.dot(Yn),h=n.dot(Yn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var Uu=new Xt,or=new L,La=new L,zi=class{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Uu.setFromPoints(e).getCenter(n);let r=0;for(let s=0,o=e.length;s<o;s++)r=Math.max(r,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;or.subVectors(e,this.center);let t=or.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),r=(n-this.radius)*.5;this.center.addScaledVector(or,r/n),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(La.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(or.copy(e.center).add(La)),this.expandByPoint(or.copy(e.center).sub(La))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},gn=new L,Da=new L,vs=new L,Dn=new L,Ua=new L,Ms=new L,Na=new L,br=class{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,gn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=gn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(gn.copy(this.origin).addScaledVector(this.direction,t),gn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Da.copy(e).add(t).multiplyScalar(.5),vs.copy(t).sub(e).normalize(),Dn.copy(this.origin).sub(Da);let s=e.distanceTo(t)*.5,o=-this.direction.dot(vs),a=Dn.dot(this.direction),c=-Dn.dot(vs),l=Dn.lengthSq(),h=Math.abs(1-o*o),u,p,f,x;if(h>0)if(u=o*c-a,p=o*a-c,x=s*h,u>=0)if(p>=-x)if(p<=x){let v=1/h;u*=v,p*=v,f=u*(u+o*p+2*a)+p*(o*u+p+2*c)+l}else p=s,u=Math.max(0,-(o*p+a)),f=-u*u+p*(p+2*c)+l;else p=-s,u=Math.max(0,-(o*p+a)),f=-u*u+p*(p+2*c)+l;else p<=-x?(u=Math.max(0,-(-o*s+a)),p=u>0?-s:Math.min(Math.max(-s,-c),s),f=-u*u+p*(p+2*c)+l):p<=x?(u=0,p=Math.min(Math.max(-s,-c),s),f=p*(p+2*c)+l):(u=Math.max(0,-(o*s+a)),p=u>0?s:Math.min(Math.max(-s,-c),s),f=-u*u+p*(p+2*c)+l);else p=o>0?-s:s,u=Math.max(0,-(o*p+a)),f=-u*u+p*(p+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Da).addScaledVector(vs,p),f}intersectSphere(e,t){gn.subVectors(e.center,this.origin);let n=gn.dot(this.direction),r=gn.dot(gn)-n*n,s=e.radius*e.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,s,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,p=this.origin;return l>=0?(n=(e.min.x-p.x)*l,r=(e.max.x-p.x)*l):(n=(e.max.x-p.x)*l,r=(e.min.x-p.x)*l),h>=0?(s=(e.min.y-p.y)*h,o=(e.max.y-p.y)*h):(s=(e.max.y-p.y)*h,o=(e.min.y-p.y)*h),n>o||s>r||((s>n||isNaN(n))&&(n=s),(o<r||isNaN(r))&&(r=o),u>=0?(a=(e.min.z-p.z)*u,c=(e.max.z-p.z)*u):(a=(e.max.z-p.z)*u,c=(e.min.z-p.z)*u),n>c||a>r)||((a>n||n!==n)&&(n=a),(c<r||r!==r)&&(r=c),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,gn)!==null}intersectTriangle(e,t,n,r,s){Ua.subVectors(t,e),Ms.subVectors(n,e),Na.crossVectors(Ua,Ms);let o=this.direction.dot(Na),a;if(o>0){if(r)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Dn.subVectors(this.origin,e);let c=a*this.direction.dot(Ms.crossVectors(Dn,Ms));if(c<0)return null;let l=a*this.direction.dot(Ua.cross(Dn));if(l<0||c+l>o)return null;let h=-a*Dn.dot(Na);return h<0?null:this.at(h/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},et=class i{constructor(e,t,n,r,s,o,a,c,l,h,u,p,f,x,v,y){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,o,a,c,l,h,u,p,f,x,v,y)}set(e,t,n,r,s,o,a,c,l,h,u,p,f,x,v,y){let d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=r,d[1]=s,d[5]=o,d[9]=a,d[13]=c,d[2]=l,d[6]=h,d[10]=u,d[14]=p,d[3]=f,d[7]=x,d[11]=v,d[15]=y,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/Si.setFromMatrixColumn(e,0).length(),s=1/Si.setFromMatrixColumn(e,1).length(),o=1/Si.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,s=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(r),l=Math.sin(r),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let p=o*h,f=o*u,x=a*h,v=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=f+x*l,t[5]=p-v*l,t[9]=-a*c,t[2]=v-p*l,t[6]=x+f*l,t[10]=o*c}else if(e.order==="YXZ"){let p=c*h,f=c*u,x=l*h,v=l*u;t[0]=p+v*a,t[4]=x*a-f,t[8]=o*l,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-x,t[6]=v+p*a,t[10]=o*c}else if(e.order==="ZXY"){let p=c*h,f=c*u,x=l*h,v=l*u;t[0]=p-v*a,t[4]=-o*u,t[8]=x+f*a,t[1]=f+x*a,t[5]=o*h,t[9]=v-p*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let p=o*h,f=o*u,x=a*h,v=a*u;t[0]=c*h,t[4]=x*l-f,t[8]=p*l+v,t[1]=c*u,t[5]=v*l+p,t[9]=f*l-x,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let p=o*c,f=o*l,x=a*c,v=a*l;t[0]=c*h,t[4]=v-p*u,t[8]=x*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=f*u+x,t[10]=p-v*u}else if(e.order==="XZY"){let p=o*c,f=o*l,x=a*c,v=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=p*u+v,t[5]=o*h,t[9]=f*u-x,t[2]=x*u-f,t[6]=a*h,t[10]=v*u+p}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Nu,e,Fu)}lookAt(e,t,n){let r=this.elements;return Ft.subVectors(e,t),Ft.lengthSq()===0&&(Ft.z=1),Ft.normalize(),Un.crossVectors(n,Ft),Un.lengthSq()===0&&(Math.abs(n.z)===1?Ft.x+=1e-4:Ft.z+=1e-4,Ft.normalize(),Un.crossVectors(n,Ft)),Un.normalize(),bs.crossVectors(Ft,Un),r[0]=Un.x,r[4]=bs.x,r[8]=Ft.x,r[1]=Un.y,r[5]=bs.y,r[9]=Ft.y,r[2]=Un.z,r[6]=bs.z,r[10]=Ft.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],p=n[9],f=n[13],x=n[2],v=n[6],y=n[10],d=n[14],_=n[3],g=n[7],m=n[11],w=n[15],E=r[0],I=r[4],T=r[8],M=r[12],S=r[1],C=r[5],D=r[9],N=r[13],z=r[2],q=r[6],G=r[10],se=r[14],Z=r[3],de=r[7],xe=r[11],Ae=r[15];return s[0]=o*E+a*S+c*z+l*Z,s[4]=o*I+a*C+c*q+l*de,s[8]=o*T+a*D+c*G+l*xe,s[12]=o*M+a*N+c*se+l*Ae,s[1]=h*E+u*S+p*z+f*Z,s[5]=h*I+u*C+p*q+f*de,s[9]=h*T+u*D+p*G+f*xe,s[13]=h*M+u*N+p*se+f*Ae,s[2]=x*E+v*S+y*z+d*Z,s[6]=x*I+v*C+y*q+d*de,s[10]=x*T+v*D+y*G+d*xe,s[14]=x*M+v*N+y*se+d*Ae,s[3]=_*E+g*S+m*z+w*Z,s[7]=_*I+g*C+m*q+w*de,s[11]=_*T+g*D+m*G+w*xe,s[15]=_*M+g*N+m*se+w*Ae,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],s=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],p=e[10],f=e[14],x=e[3],v=e[7],y=e[11],d=e[15];return x*(+s*c*u-r*l*u-s*a*p+n*l*p+r*a*f-n*c*f)+v*(+t*c*f-t*l*p+s*o*p-r*o*f+r*l*h-s*c*h)+y*(+t*l*u-t*a*f-s*o*u+n*o*f+s*a*h-n*l*h)+d*(-r*a*h-t*c*u+t*a*p+r*o*u-n*o*p+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],p=e[10],f=e[11],x=e[12],v=e[13],y=e[14],d=e[15],_=u*y*l-v*p*l+v*c*f-a*y*f-u*c*d+a*p*d,g=x*p*l-h*y*l-x*c*f+o*y*f+h*c*d-o*p*d,m=h*v*l-x*u*l+x*a*f-o*v*f-h*a*d+o*u*d,w=x*u*c-h*v*c-x*a*p+o*v*p+h*a*y-o*u*y,E=t*_+n*g+r*m+s*w;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let I=1/E;return e[0]=_*I,e[1]=(v*p*s-u*y*s-v*r*f+n*y*f+u*r*d-n*p*d)*I,e[2]=(a*y*s-v*c*s+v*r*l-n*y*l-a*r*d+n*c*d)*I,e[3]=(u*c*s-a*p*s-u*r*l+n*p*l+a*r*f-n*c*f)*I,e[4]=g*I,e[5]=(h*y*s-x*p*s+x*r*f-t*y*f-h*r*d+t*p*d)*I,e[6]=(x*c*s-o*y*s-x*r*l+t*y*l+o*r*d-t*c*d)*I,e[7]=(o*p*s-h*c*s+h*r*l-t*p*l-o*r*f+t*c*f)*I,e[8]=m*I,e[9]=(x*u*s-h*v*s-x*n*f+t*v*f+h*n*d-t*u*d)*I,e[10]=(o*v*s-x*a*s+x*n*l-t*v*l-o*n*d+t*a*d)*I,e[11]=(h*a*s-o*u*s-h*n*l+t*u*l+o*n*f-t*a*f)*I,e[12]=w*I,e[13]=(h*v*r-x*u*r+x*n*p-t*v*p-h*n*y+t*u*y)*I,e[14]=(x*a*r-o*v*r-x*n*c+t*v*c+o*n*y-t*a*y)*I,e[15]=(o*u*r-h*a*r+h*n*c-t*u*c-o*n*p+t*a*p)*I,this}scale(e){let t=this.elements,n=e.x,r=e.y,s=e.z;return t[0]*=n,t[4]*=r,t[8]*=s,t[1]*=n,t[5]*=r,t[9]*=s,t[2]*=n,t[6]*=r,t[10]*=s,t[3]*=n,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),s=1-n,o=e.x,a=e.y,c=e.z,l=s*o,h=s*a;return this.set(l*o+n,l*a-r*c,l*c+r*a,0,l*a+r*c,h*a+n,h*c-r*o,0,l*c-r*a,h*c+r*o,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,s,o){return this.set(1,n,s,0,e,1,o,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,s=t._x,o=t._y,a=t._z,c=t._w,l=s+s,h=o+o,u=a+a,p=s*l,f=s*h,x=s*u,v=o*h,y=o*u,d=a*u,_=c*l,g=c*h,m=c*u,w=n.x,E=n.y,I=n.z;return r[0]=(1-(v+d))*w,r[1]=(f+m)*w,r[2]=(x-g)*w,r[3]=0,r[4]=(f-m)*E,r[5]=(1-(p+d))*E,r[6]=(y+_)*E,r[7]=0,r[8]=(x+g)*I,r[9]=(y-_)*I,r[10]=(1-(p+v))*I,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,s=Si.set(r[0],r[1],r[2]).length(),o=Si.set(r[4],r[5],r[6]).length(),a=Si.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],Jt.copy(this);let l=1/s,h=1/o,u=1/a;return Jt.elements[0]*=l,Jt.elements[1]*=l,Jt.elements[2]*=l,Jt.elements[4]*=h,Jt.elements[5]*=h,Jt.elements[6]*=h,Jt.elements[8]*=u,Jt.elements[9]*=u,Jt.elements[10]*=u,t.setFromRotationMatrix(Jt),n.x=s,n.y=o,n.z=a,this}makePerspective(e,t,n,r,s,o,a=jt,c=!1){let l=this.elements,h=2*s/(t-e),u=2*s/(n-r),p=(t+e)/(t-e),f=(n+r)/(n-r),x,v;if(c)x=s/(o-s),v=o*s/(o-s);else if(a===jt)x=-(o+s)/(o-s),v=-2*o*s/(o-s);else if(a===_r)x=-o/(o-s),v=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=p,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=x,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,r,s,o,a=jt,c=!1){let l=this.elements,h=2/(t-e),u=2/(n-r),p=-(t+e)/(t-e),f=-(n+r)/(n-r),x,v;if(c)x=1/(o-s),v=o/(o-s);else if(a===jt)x=-2/(o-s),v=-(o+s)/(o-s);else if(a===_r)x=-1/(o-s),v=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=p,l[1]=0,l[5]=u,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=x,l[14]=v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<16;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Si=new L,Jt=new et,Nu=new L(0,0,0),Fu=new L(1,1,1),Un=new L,bs=new L,Ft=new L,Pl=new et,Ll=new En,qt=class i{constructor(e=0,t=0,n=0,r=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,s=r[0],o=r[4],a=r[8],c=r[1],l=r[5],h=r[9],u=r[2],p=r[6],f=r[10];switch(t){case"XYZ":this._y=Math.asin(Je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(p,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Je(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Je(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Je(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(p,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Je(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(p,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Pl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Pl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ll.setFromEuler(this),this.setFromQuaternion(Ll,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};qt.DEFAULT_ORDER="XYZ";var ki=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Ou=0,Dl=new L,wi=new En,yn=new et,Ss=new L,ar=new L,Bu=new L,zu=new En,Ul=new L(1,0,0),Nl=new L(0,1,0),Fl=new L(0,0,1),Ol={type:"added"},ku={type:"removed"},Ei={type:"childadded",child:null},Fa={type:"childremoved",child:null},Mt=class i extends wn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ou++}),this.uuid=sn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new L,t=new qt,n=new En,r=new L(1,1,1);function s(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new et},normalMatrix:{value:new We}}),this.matrix=new et,this.matrixWorld=new et,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ki,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return wi.setFromAxisAngle(e,t),this.quaternion.multiply(wi),this}rotateOnWorldAxis(e,t){return wi.setFromAxisAngle(e,t),this.quaternion.premultiply(wi),this}rotateX(e){return this.rotateOnAxis(Ul,e)}rotateY(e){return this.rotateOnAxis(Nl,e)}rotateZ(e){return this.rotateOnAxis(Fl,e)}translateOnAxis(e,t){return Dl.copy(e).applyQuaternion(this.quaternion),this.position.add(Dl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ul,e)}translateY(e){return this.translateOnAxis(Nl,e)}translateZ(e){return this.translateOnAxis(Fl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(yn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ss.copy(e):Ss.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ar.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yn.lookAt(ar,Ss,this.up):yn.lookAt(Ss,ar,this.up),this.quaternion.setFromRotationMatrix(yn),r&&(yn.extractRotation(r.matrixWorld),wi.setFromRotationMatrix(yn),this.quaternion.premultiply(wi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ol),Ei.child=e,this.dispatchEvent(Ei),Ei.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ku),Fa.child=e,this.dispatchEvent(Fa),Fa.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),yn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),yn.multiply(e.parent.matrixWorld)),e.applyMatrix4(yn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ol),Ei.child=e,this.dispatchEvent(Ei),Ei.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ar,e,Bu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ar,zu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(a=>({...a})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];s(e.shapes,u)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(e.materials,this.material[c]));r.material=a}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];r.animations.push(s(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),u=o(e.shapes),p=o(e.skeletons),f=o(e.animations),x=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),p.length>0&&(n.skeletons=p),f.length>0&&(n.animations=f),x.length>0&&(n.nodes=x)}return n.object=r,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let r=e.children[n];this.add(r.clone())}return this}};Mt.DEFAULT_UP=new L(0,1,0);Mt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var $t=new L,xn=new L,Oa=new L,_n=new L,Ti=new L,Ai=new L,Bl=new L,Ba=new L,za=new L,ka=new L,Va=new ot,Ha=new ot,Ga=new ot,vn=class i{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),$t.subVectors(e,t),r.cross($t);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,n,r,s){$t.subVectors(r,t),xn.subVectors(n,t),Oa.subVectors(e,t);let o=$t.dot($t),a=$t.dot(xn),c=$t.dot(Oa),l=xn.dot(xn),h=xn.dot(Oa),u=o*l-a*a;if(u===0)return s.set(0,0,0),null;let p=1/u,f=(l*c-a*h)*p,x=(o*h-a*c)*p;return s.set(1-f-x,x,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,_n)===null?!1:_n.x>=0&&_n.y>=0&&_n.x+_n.y<=1}static getInterpolation(e,t,n,r,s,o,a,c){return this.getBarycoord(e,t,n,r,_n)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,_n.x),c.addScaledVector(o,_n.y),c.addScaledVector(a,_n.z),c)}static getInterpolatedAttribute(e,t,n,r,s,o){return Va.setScalar(0),Ha.setScalar(0),Ga.setScalar(0),Va.fromBufferAttribute(e,t),Ha.fromBufferAttribute(e,n),Ga.fromBufferAttribute(e,r),o.setScalar(0),o.addScaledVector(Va,s.x),o.addScaledVector(Ha,s.y),o.addScaledVector(Ga,s.z),o}static isFrontFacing(e,t,n,r){return $t.subVectors(n,t),xn.subVectors(e,t),$t.cross(xn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return $t.subVectors(this.c,this.b),xn.subVectors(this.a,this.b),$t.cross(xn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,r,s){return i.getInterpolation(e,this.a,this.b,this.c,t,n,r,s)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,s=this.c,o,a;Ti.subVectors(r,n),Ai.subVectors(s,n),Ba.subVectors(e,n);let c=Ti.dot(Ba),l=Ai.dot(Ba);if(c<=0&&l<=0)return t.copy(n);za.subVectors(e,r);let h=Ti.dot(za),u=Ai.dot(za);if(h>=0&&u<=h)return t.copy(r);let p=c*u-h*l;if(p<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(Ti,o);ka.subVectors(e,s);let f=Ti.dot(ka),x=Ai.dot(ka);if(x>=0&&f<=x)return t.copy(s);let v=f*l-c*x;if(v<=0&&l>=0&&x<=0)return a=l/(l-x),t.copy(n).addScaledVector(Ai,a);let y=h*x-f*u;if(y<=0&&u-h>=0&&f-x>=0)return Bl.subVectors(s,r),a=(u-h)/(u-h+(f-x)),t.copy(r).addScaledVector(Bl,a);let d=1/(y+v+p);return o=v*d,a=p*d,t.copy(n).addScaledVector(Ti,o).addScaledVector(Ai,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Gc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Nn={h:0,s:0,l:0},ws={h:0,s:0,l:0};function Wa(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Fe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=vt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ke.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Ke.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ke.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Ke.workingColorSpace){if(e=E0(e,1),t=Je(t,0,1),n=Je(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,o=2*n-s;this.r=Wa(o,s,e+1/3),this.g=Wa(o,s,e),this.b=Wa(o,s,e-1/3)}return Ke.colorSpaceToWorking(this,r),this}setStyle(e,t=vt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=vt){let n=Gc[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=bn(e.r),this.g=bn(e.g),this.b=bn(e.b),this}copyLinearToSRGB(e){return this.r=Ni(e.r),this.g=Ni(e.g),this.b=Ni(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=vt){return Ke.workingToColorSpace(St.copy(this),e),Math.round(Je(St.r*255,0,255))*65536+Math.round(Je(St.g*255,0,255))*256+Math.round(Je(St.b*255,0,255))}getHexString(e=vt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ke.workingColorSpace){Ke.workingToColorSpace(St.copy(this),t);let n=St.r,r=St.g,s=St.b,o=Math.max(n,r,s),a=Math.min(n,r,s),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(r-s)/u+(r<s?6:0);break;case r:c=(s-n)/u+2;break;case s:c=(n-r)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Ke.workingColorSpace){return Ke.workingToColorSpace(St.copy(this),t),e.r=St.r,e.g=St.g,e.b=St.b,e}getStyle(e=vt){Ke.workingToColorSpace(St.copy(this),e);let t=St.r,n=St.g,r=St.b;return e!==vt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(e,t,n){return this.getHSL(Nn),this.setHSL(Nn.h+e,Nn.s+t,Nn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Nn),e.getHSL(ws);let n=pr(Nn.h,ws.h,t),r=pr(Nn.s,ws.s,t),s=pr(Nn.l,ws.l,t);return this.setHSL(n,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*r,this.g=s[1]*t+s[4]*n+s[7]*r,this.b=s[2]*t+s[5]*n+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},St=new Fe;Fe.NAMES=Gc;var Vu=0,an=class extends wn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Vu++}),this.uuid=sn(),this.name="",this.type="Material",this.blending=jn,this.side=Sn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Hs,this.blendDst=Gs,this.blendEquation=Bn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Fe(0,0,0),this.blendAlpha=0,this.depthFunc=Qn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=n0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=$n,this.stencilZFail=$n,this.stencilZPass=$n,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==jn&&(n.blending=this.blending),this.side!==Sn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Hs&&(n.blendSrc=this.blendSrc),this.blendDst!==Gs&&(n.blendDst=this.blendDst),this.blendEquation!==Bn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Qn&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==n0&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==$n&&(n.stencilFail=this.stencilFail),this.stencilZFail!==$n&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==$n&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){let o=[];for(let a in s){let c=s[a];delete c.metadata,o.push(c)}return o}if(t){let s=r(e.textures),o=r(e.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let r=t.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},ln=class extends an{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Fe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qt,this.combine=Eo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var gt=new L,Es=new ue,Hu=0,pt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Hu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ys,this.updateRanges=[],this.gpuType=dn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Es.fromBufferAttribute(this,t),Es.applyMatrix3(e),this.setXY(t,Es.x,Es.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix3(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix4(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyNormalMatrix(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.transformDirection(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Kt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=tt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Kt(t,this.array)),t}setX(e,t){return this.normalized&&(t=tt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Kt(t,this.array)),t}setY(e,t){return this.normalized&&(t=tt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Kt(t,this.array)),t}setZ(e,t){return this.normalized&&(t=tt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Kt(t,this.array)),t}setW(e,t){return this.normalized&&(t=tt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=tt(t,this.array),n=tt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=tt(t,this.array),n=tt(n,this.array),r=tt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e*=this.itemSize,this.normalized&&(t=tt(t,this.array),n=tt(n,this.array),r=tt(r,this.array),s=tt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ys&&(e.usage=this.usage),e}};var Sr=class extends pt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var wr=class extends pt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ze=class extends pt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Gu=0,Gt=new et,Xa=new Mt,Ci=new L,Ot=new Xt,lr=new Xt,_t=new L,ct=class i extends wn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Gu++}),this.uuid=sn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(T0(e)?wr:Sr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new We().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Gt.makeRotationFromQuaternion(e),this.applyMatrix4(Gt),this}rotateX(e){return Gt.makeRotationX(e),this.applyMatrix4(Gt),this}rotateY(e){return Gt.makeRotationY(e),this.applyMatrix4(Gt),this}rotateZ(e){return Gt.makeRotationZ(e),this.applyMatrix4(Gt),this}translate(e,t,n){return Gt.makeTranslation(e,t,n),this.applyMatrix4(Gt),this}scale(e,t,n){return Gt.makeScale(e,t,n),this.applyMatrix4(Gt),this}lookAt(e){return Xa.lookAt(e),Xa.updateMatrix(),this.applyMatrix4(Xa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ci).negate(),this.translate(Ci.x,Ci.y,Ci.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let r=0,s=e.length;r<s;r++){let o=e[r];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ze(n,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){let s=t[n];Ot.setFromBufferAttribute(s),this.morphTargetsRelative?(_t.addVectors(this.boundingBox.min,Ot.min),this.boundingBox.expandByPoint(_t),_t.addVectors(this.boundingBox.max,Ot.max),this.boundingBox.expandByPoint(_t)):(this.boundingBox.expandByPoint(Ot.min),this.boundingBox.expandByPoint(Ot.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new zi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(e){let n=this.boundingSphere.center;if(Ot.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){let a=t[s];lr.setFromBufferAttribute(a),this.morphTargetsRelative?(_t.addVectors(Ot.min,lr.min),Ot.expandByPoint(_t),_t.addVectors(Ot.max,lr.max),Ot.expandByPoint(_t)):(Ot.expandByPoint(lr.min),Ot.expandByPoint(lr.max))}Ot.getCenter(n);let r=0;for(let s=0,o=e.count;s<o;s++)_t.fromBufferAttribute(e,s),r=Math.max(r,n.distanceToSquared(_t));if(t)for(let s=0,o=t.length;s<o;s++){let a=t[s],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)_t.fromBufferAttribute(a,l),c&&(Ci.fromBufferAttribute(e,l),_t.add(Ci)),r=Math.max(r,n.distanceToSquared(_t))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new pt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let T=0;T<n.count;T++)a[T]=new L,c[T]=new L;let l=new L,h=new L,u=new L,p=new ue,f=new ue,x=new ue,v=new L,y=new L;function d(T,M,S){l.fromBufferAttribute(n,T),h.fromBufferAttribute(n,M),u.fromBufferAttribute(n,S),p.fromBufferAttribute(s,T),f.fromBufferAttribute(s,M),x.fromBufferAttribute(s,S),h.sub(l),u.sub(l),f.sub(p),x.sub(p);let C=1/(f.x*x.y-x.x*f.y);isFinite(C)&&(v.copy(h).multiplyScalar(x.y).addScaledVector(u,-f.y).multiplyScalar(C),y.copy(u).multiplyScalar(f.x).addScaledVector(h,-x.x).multiplyScalar(C),a[T].add(v),a[M].add(v),a[S].add(v),c[T].add(y),c[M].add(y),c[S].add(y))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let T=0,M=_.length;T<M;++T){let S=_[T],C=S.start,D=S.count;for(let N=C,z=C+D;N<z;N+=3)d(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let g=new L,m=new L,w=new L,E=new L;function I(T){w.fromBufferAttribute(r,T),E.copy(w);let M=a[T];g.copy(M),g.sub(w.multiplyScalar(w.dot(M))).normalize(),m.crossVectors(E,M);let C=m.dot(c[T])<0?-1:1;o.setXYZW(T,g.x,g.y,g.z,C)}for(let T=0,M=_.length;T<M;++T){let S=_[T],C=S.start,D=S.count;for(let N=C,z=C+D;N<z;N+=3)I(e.getX(N+0)),I(e.getX(N+1)),I(e.getX(N+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new pt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let p=0,f=n.count;p<f;p++)n.setXYZ(p,0,0,0);let r=new L,s=new L,o=new L,a=new L,c=new L,l=new L,h=new L,u=new L;if(e)for(let p=0,f=e.count;p<f;p+=3){let x=e.getX(p+0),v=e.getX(p+1),y=e.getX(p+2);r.fromBufferAttribute(t,x),s.fromBufferAttribute(t,v),o.fromBufferAttribute(t,y),h.subVectors(o,s),u.subVectors(r,s),h.cross(u),a.fromBufferAttribute(n,x),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,y),a.add(h),c.add(h),l.add(h),n.setXYZ(x,a.x,a.y,a.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(y,l.x,l.y,l.z)}else for(let p=0,f=t.count;p<f;p+=3)r.fromBufferAttribute(t,p+0),s.fromBufferAttribute(t,p+1),o.fromBufferAttribute(t,p+2),h.subVectors(o,s),u.subVectors(r,s),h.cross(u),n.setXYZ(p+0,h.x,h.y,h.z),n.setXYZ(p+1,h.x,h.y,h.z),n.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)_t.fromBufferAttribute(e,t),_t.normalize(),e.setXYZ(t,_t.x,_t.y,_t.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,u=a.normalized,p=new l.constructor(c.length*h),f=0,x=0;for(let v=0,y=c.length;v<y;v++){a.isInterleavedBufferAttribute?f=c[v]*a.data.stride+a.offset:f=c[v]*h;for(let d=0;d<h;d++)p[x++]=l[f++]}return new pt(p,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,r=this.attributes;for(let a in r){let c=r[a],l=e(c,n);t.setAttribute(a,l)}let s=this.morphAttributes;for(let a in s){let c=[],l=s[a];for(let h=0,u=l.length;h<u;h++){let p=l[h],f=e(p,n);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let r={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,p=l.length;u<p;u++){let f=l[u];h.push(f.toJSON(e.data))}h.length>0&&(r[c]=h,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let l in r){let h=r[l];this.setAttribute(l,h.clone(t))}let s=e.morphAttributes;for(let l in s){let h=[],u=s[l];for(let p=0,f=u.length;p<f;p++)h.push(u[p].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},zl=new et,Zn=new br,Ts=new zi,kl=new L,As=new L,Cs=new L,Rs=new L,qa=new L,Is=new L,Vl=new L,Ps=new L,mt=class extends Mt{constructor(e=new ct,t=new ln){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let a=this.morphTargetInfluences;if(s&&a){Is.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let h=a[c],u=s[c];h!==0&&(qa.fromBufferAttribute(u,e),o?Is.addScaledVector(qa,h):Is.addScaledVector(qa.sub(t),h))}t.add(Is)}return t}raycast(e,t){let n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ts.copy(n.boundingSphere),Ts.applyMatrix4(s),Zn.copy(e.ray).recast(e.near),!(Ts.containsPoint(Zn.origin)===!1&&(Zn.intersectSphere(Ts,kl)===null||Zn.origin.distanceToSquared(kl)>(e.far-e.near)**2))&&(zl.copy(s).invert(),Zn.copy(e.ray).applyMatrix4(zl),!(n.boundingBox!==null&&Zn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Zn)))}_computeIntersections(e,t,n){let r,s=this.geometry,o=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,p=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,v=p.length;x<v;x++){let y=p[x],d=o[y.materialIndex],_=Math.max(y.start,f.start),g=Math.min(a.count,Math.min(y.start+y.count,f.start+f.count));for(let m=_,w=g;m<w;m+=3){let E=a.getX(m),I=a.getX(m+1),T=a.getX(m+2);r=Ls(this,d,e,n,l,h,u,E,I,T),r&&(r.faceIndex=Math.floor(m/3),r.face.materialIndex=y.materialIndex,t.push(r))}}else{let x=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let y=x,d=v;y<d;y+=3){let _=a.getX(y),g=a.getX(y+1),m=a.getX(y+2);r=Ls(this,o,e,n,l,h,u,_,g,m),r&&(r.faceIndex=Math.floor(y/3),t.push(r))}}else if(c!==void 0)if(Array.isArray(o))for(let x=0,v=p.length;x<v;x++){let y=p[x],d=o[y.materialIndex],_=Math.max(y.start,f.start),g=Math.min(c.count,Math.min(y.start+y.count,f.start+f.count));for(let m=_,w=g;m<w;m+=3){let E=m,I=m+1,T=m+2;r=Ls(this,d,e,n,l,h,u,E,I,T),r&&(r.faceIndex=Math.floor(m/3),r.face.materialIndex=y.materialIndex,t.push(r))}}else{let x=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let y=x,d=v;y<d;y+=3){let _=y,g=y+1,m=y+2;r=Ls(this,o,e,n,l,h,u,_,g,m),r&&(r.faceIndex=Math.floor(y/3),t.push(r))}}}};function Wu(i,e,t,n,r,s,o,a){let c;if(e.side===Rt?c=n.intersectTriangle(o,s,r,!0,a):c=n.intersectTriangle(r,s,o,e.side===Sn,a),c===null)return null;Ps.copy(a),Ps.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Ps);return l<t.near||l>t.far?null:{distance:l,point:Ps.clone(),object:i}}function Ls(i,e,t,n,r,s,o,a,c,l){i.getVertexPosition(a,As),i.getVertexPosition(c,Cs),i.getVertexPosition(l,Rs);let h=Wu(i,e,t,n,As,Cs,Rs,Vl);if(h){let u=new L;vn.getBarycoord(Vl,As,Cs,Rs,u),r&&(h.uv=vn.getInterpolatedAttribute(r,a,c,l,u,new ue)),s&&(h.uv1=vn.getInterpolatedAttribute(s,a,c,l,u,new ue)),o&&(h.normal=vn.getInterpolatedAttribute(o,a,c,l,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let p={a,b:c,c:l,normal:new L,materialIndex:0};vn.getNormal(As,Cs,Rs,p.normal),h.face=p,h.barycoord=u}return h}var Qt=class i extends ct{constructor(e=1,t=1,n=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let c=[],l=[],h=[],u=[],p=0,f=0;x("z","y","x",-1,-1,n,t,e,o,s,0),x("z","y","x",1,-1,n,t,-e,o,s,1),x("x","z","y",1,1,e,n,t,r,o,2),x("x","z","y",1,-1,e,n,-t,r,o,3),x("x","y","z",1,-1,e,t,n,r,s,4),x("x","y","z",-1,-1,e,t,-n,r,s,5),this.setIndex(c),this.setAttribute("position",new Ze(l,3)),this.setAttribute("normal",new Ze(h,3)),this.setAttribute("uv",new Ze(u,2));function x(v,y,d,_,g,m,w,E,I,T,M){let S=m/I,C=w/T,D=m/2,N=w/2,z=E/2,q=I+1,G=T+1,se=0,Z=0,de=new L;for(let xe=0;xe<G;xe++){let Ae=xe*C-N;for(let Ne=0;Ne<q;Ne++){let Oe=Ne*S-D;de[v]=Oe*_,de[y]=Ae*g,de[d]=z,l.push(de.x,de.y,de.z),de[v]=0,de[y]=0,de[d]=E>0?1:-1,h.push(de.x,de.y,de.z),u.push(Ne/I),u.push(1-xe/T),se+=1}}for(let xe=0;xe<T;xe++)for(let Ae=0;Ae<I;Ae++){let Ne=p+Ae+q*xe,Oe=p+Ae+q*(xe+1),Xe=p+(Ae+1)+q*(xe+1),j=p+(Ae+1)+q*xe;c.push(Ne,Oe,j),c.push(Oe,Xe,j),Z+=6}a.addGroup(f,Z,M),f+=Z,p+=se}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function ui(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let r=i[t][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=r.clone():Array.isArray(r)?e[t][n]=r.slice():e[t][n]=r}}return e}function Et(i){let e={};for(let t=0;t<i.length;t++){let n=ui(i[t]);for(let r in n)e[r]=n[r]}return e}function Xu(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function A0(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ke.workingColorSpace}var Wc={clone:ui,merge:Et},qu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Yu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,en=class extends an{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=qu,this.fragmentShader=Yu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ui(e.uniforms),this.uniformsGroups=Xu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?t.uniforms[r]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[r]={type:"m4",value:o.toArray()}:t.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Er=class extends Mt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new et,this.projectionMatrix=new et,this.projectionMatrixInverse=new et,this.coordinateSystem=jt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Fn=new L,Hl=new ue,Gl=new ue,Pt=class extends Er{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Oi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(fr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Oi*2*Math.atan(Math.tan(fr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Fn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Fn.x,Fn.y).multiplyScalar(-e/Fn.z),Fn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Fn.x,Fn.y).multiplyScalar(-e/Fn.z)}getViewSize(e,t){return this.getViewBounds(e,Hl,Gl),t.subVectors(Gl,Hl)}setViewOffset(e,t,n,r,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(fr*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;s+=o.offsetX*r/c,t-=o.offsetY*n/l,r*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ri=-90,Ii=1,Ks=class extends Mt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Pt(Ri,Ii,e,t);r.layers=this.layers,this.add(r);let s=new Pt(Ri,Ii,e,t);s.layers=this.layers,this.add(s);let o=new Pt(Ri,Ii,e,t);o.layers=this.layers,this.add(o);let a=new Pt(Ri,Ii,e,t);a.layers=this.layers,this.add(a);let c=new Pt(Ri,Ii,e,t);c.layers=this.layers,this.add(c);let l=new Pt(Ri,Ii,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,s,o,a,c]=t;for(let l of t)this.remove(l);if(e===jt)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===_r)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,c,l,h]=this.children,u=e.getRenderTarget(),p=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,s),e.setRenderTarget(n,1,r),e.render(t,o),e.setRenderTarget(n,2,r),e.render(t,a),e.setRenderTarget(n,3,r),e.render(t,c),e.setRenderTarget(n,4,r),e.render(t,l),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,r),e.render(t,h),e.setRenderTarget(u,p,f),e.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},Tr=class extends Ct{constructor(e=[],t=ci,n,r,s,o,a,c,l,h){super(e,t,n,r,s,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},js=class extends on{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Tr(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Qt(5,5,5),s=new en({name:"CubemapFromEquirect",uniforms:ui(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Rt,blending:An});s.uniforms.tEquirect.value=t;let o=new mt(r,s),a=t.minFilter;return t.minFilter===un&&(t.minFilter=Bt),new Ks(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,r);e.setRenderTarget(s)}},Mn=class extends Mt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Zu={type:"move"},Vi=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Mn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Mn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Mn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,s=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let v of e.hand.values()){let y=t.getJointPose(v,n),d=this._getHandJoint(l,v);y!==null&&(d.matrix.fromArray(y.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=y.radius),d.visible=y!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],p=h.position.distanceTo(u.position),f=.02,x=.005;l.inputState.pinching&&p>f+x?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&p<=f-x&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Zu)))}return a!==null&&(a.visible=r!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Mn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}};var Ar=class extends Mt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new qt,this.environmentIntensity=1,this.environmentRotation=new qt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Cr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ys,this.updateRanges=[],this.version=0,this.uuid=sn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,s=this.stride;r<s;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=sn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=sn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},At=new L,Hi=class i{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)At.fromBufferAttribute(this,t),At.applyMatrix4(e),this.setXYZ(t,At.x,At.y,At.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)At.fromBufferAttribute(this,t),At.applyNormalMatrix(e),this.setXYZ(t,At.x,At.y,At.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)At.fromBufferAttribute(this,t),At.transformDirection(e),this.setXYZ(t,At.x,At.y,At.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Kt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=tt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=tt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=tt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=tt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=tt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Kt(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Kt(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Kt(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Kt(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=tt(t,this.array),n=tt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=tt(t,this.array),n=tt(n,this.array),r=tt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=tt(t,this.array),n=tt(n,this.array),r=tt(r,this.array),s=tt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return new pt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Gi=class extends an{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Fe(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Pi,cr=new L,Li=new L,Di=new L,Ui=new ue,hr=new ue,Xc=new et,Ds=new L,ur=new L,Us=new L,Wl=new ue,Ya=new ue,Xl=new ue,Rr=class extends Mt{constructor(e=new Gi){if(super(),this.isSprite=!0,this.type="Sprite",Pi===void 0){Pi=new ct;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Cr(t,5);Pi.setIndex([0,1,2,0,2,3]),Pi.setAttribute("position",new Hi(n,3,0,!1)),Pi.setAttribute("uv",new Hi(n,2,3,!1))}this.geometry=Pi,this.material=e,this.center=new ue(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Li.setFromMatrixScale(this.matrixWorld),Xc.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Di.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Li.multiplyScalar(-Di.z);let n=this.material.rotation,r,s;n!==0&&(s=Math.cos(n),r=Math.sin(n));let o=this.center;Ns(Ds.set(-.5,-.5,0),Di,o,Li,r,s),Ns(ur.set(.5,-.5,0),Di,o,Li,r,s),Ns(Us.set(.5,.5,0),Di,o,Li,r,s),Wl.set(0,0),Ya.set(1,0),Xl.set(1,1);let a=e.ray.intersectTriangle(Ds,ur,Us,!1,cr);if(a===null&&(Ns(ur.set(-.5,.5,0),Di,o,Li,r,s),Ya.set(0,1),a=e.ray.intersectTriangle(Ds,Us,ur,!1,cr),a===null))return;let c=e.ray.origin.distanceTo(cr);c<e.near||c>e.far||t.push({distance:c,point:cr.clone(),uv:vn.getInterpolation(cr,Ds,ur,Us,Wl,Ya,Xl,new ue),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Ns(i,e,t,n,r,s){Ui.subVectors(i,t).addScalar(.5).multiply(n),r!==void 0?(hr.x=s*Ui.x-r*Ui.y,hr.y=r*Ui.x+s*Ui.y):hr.copy(Ui),i.copy(e),i.x+=hr.x,i.y+=hr.y,i.applyMatrix4(Xc)}var Ir=class extends Ct{constructor(e=null,t=1,n=1,r,s,o,a,c,l=Lt,h=Lt,u,p){super(null,o,a,c,l,h,r,s,u,p),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Za=new L,Ju=new L,$u=new We,Wt=class{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Za.subVectors(n,t).cross(Ju.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Za),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||$u.getNormalMatrix(e),r=this.coplanarPoint(Za).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Jn=new zi,Ku=new ue(.5,.5),Fs=new L,zn=class{constructor(e=new Wt,t=new Wt,n=new Wt,r=new Wt,s=new Wt,o=new Wt){this.planes=[e,t,n,r,s,o]}set(e,t,n,r,s,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=jt,n=!1){let r=this.planes,s=e.elements,o=s[0],a=s[1],c=s[2],l=s[3],h=s[4],u=s[5],p=s[6],f=s[7],x=s[8],v=s[9],y=s[10],d=s[11],_=s[12],g=s[13],m=s[14],w=s[15];if(r[0].setComponents(l-o,f-h,d-x,w-_).normalize(),r[1].setComponents(l+o,f+h,d+x,w+_).normalize(),r[2].setComponents(l+a,f+u,d+v,w+g).normalize(),r[3].setComponents(l-a,f-u,d-v,w-g).normalize(),n)r[4].setComponents(c,p,y,m).normalize(),r[5].setComponents(l-c,f-p,d-y,w-m).normalize();else if(r[4].setComponents(l-c,f-p,d-y,w-m).normalize(),t===jt)r[5].setComponents(l+c,f+p,d+y,w+m).normalize();else if(t===_r)r[5].setComponents(c,p,y,m).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Jn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Jn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Jn)}intersectsSprite(e){Jn.center.set(0,0,0);let t=Ku.distanceTo(e.center);return Jn.radius=.7071067811865476+t,Jn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Jn)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Fs.x=r.normal.x>0?e.max.x:e.min.x,Fs.y=r.normal.y>0?e.max.y:e.min.y,Fs.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Fs)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ni=class extends Ct{constructor(e,t,n,r,s,o,a,c,l){super(e,t,n,r,s,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},Pr=class extends Ct{constructor(e,t,n=Hn,r,s,o,a=Lt,c=Lt,l,h=Fi,u=1){if(h!==Fi&&h!==Ki)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let p={width:e,height:t,depth:u};super(p,r,s,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Bi(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}};var Wi=class i extends ct{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let s=[],o=[],a=[],c=[],l=new L,h=new ue;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,p=3;u<=t;u++,p+=3){let f=n+u/t*r;l.x=e*Math.cos(f),l.y=e*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[p]/e+1)/2,h.y=(o[p+1]/e+1)/2,c.push(h.x,h.y)}for(let u=1;u<=t;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new Ze(o,3)),this.setAttribute("normal",new Ze(a,3)),this.setAttribute("uv",new Ze(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Lr=class i extends ct{constructor(e=1,t=1,n=1,r=32,s=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:c};let l=this;r=Math.floor(r),s=Math.floor(s);let h=[],u=[],p=[],f=[],x=0,v=[],y=n/2,d=0;_(),o===!1&&(e>0&&g(!0),t>0&&g(!1)),this.setIndex(h),this.setAttribute("position",new Ze(u,3)),this.setAttribute("normal",new Ze(p,3)),this.setAttribute("uv",new Ze(f,2));function _(){let m=new L,w=new L,E=0,I=(t-e)/n;for(let T=0;T<=s;T++){let M=[],S=T/s,C=S*(t-e)+e;for(let D=0;D<=r;D++){let N=D/r,z=N*c+a,q=Math.sin(z),G=Math.cos(z);w.x=C*q,w.y=-S*n+y,w.z=C*G,u.push(w.x,w.y,w.z),m.set(q,I,G).normalize(),p.push(m.x,m.y,m.z),f.push(N,1-S),M.push(x++)}v.push(M)}for(let T=0;T<r;T++)for(let M=0;M<s;M++){let S=v[M][T],C=v[M+1][T],D=v[M+1][T+1],N=v[M][T+1];(e>0||M!==0)&&(h.push(S,C,N),E+=3),(t>0||M!==s-1)&&(h.push(C,D,N),E+=3)}l.addGroup(d,E,0),d+=E}function g(m){let w=x,E=new ue,I=new L,T=0,M=m===!0?e:t,S=m===!0?1:-1;for(let D=1;D<=r;D++)u.push(0,y*S,0),p.push(0,S,0),f.push(.5,.5),x++;let C=x;for(let D=0;D<=r;D++){let z=D/r*c+a,q=Math.cos(z),G=Math.sin(z);I.x=M*G,I.y=y*S,I.z=M*q,u.push(I.x,I.y,I.z),p.push(0,S,0),E.x=q*.5+.5,E.y=G*.5*S+.5,f.push(E.x,E.y),x++}for(let D=0;D<r;D++){let N=w+D,z=C+D;m===!0?h.push(z,z+1,N):h.push(z+1,z,N),T+=3}l.addGroup(d,T,m===!0?1:2),d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Dr=class i extends ct{constructor(e=[],t=[],n=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:r};let s=[],o=[];a(r),l(n),h(),this.setAttribute("position",new Ze(s,3)),this.setAttribute("normal",new Ze(s.slice(),3)),this.setAttribute("uv",new Ze(o,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function a(_){let g=new L,m=new L,w=new L;for(let E=0;E<t.length;E+=3)f(t[E+0],g),f(t[E+1],m),f(t[E+2],w),c(g,m,w,_)}function c(_,g,m,w){let E=w+1,I=[];for(let T=0;T<=E;T++){I[T]=[];let M=_.clone().lerp(m,T/E),S=g.clone().lerp(m,T/E),C=E-T;for(let D=0;D<=C;D++)D===0&&T===E?I[T][D]=M:I[T][D]=M.clone().lerp(S,D/C)}for(let T=0;T<E;T++)for(let M=0;M<2*(E-T)-1;M++){let S=Math.floor(M/2);M%2===0?(p(I[T][S+1]),p(I[T+1][S]),p(I[T][S])):(p(I[T][S+1]),p(I[T+1][S+1]),p(I[T+1][S]))}}function l(_){let g=new L;for(let m=0;m<s.length;m+=3)g.x=s[m+0],g.y=s[m+1],g.z=s[m+2],g.normalize().multiplyScalar(_),s[m+0]=g.x,s[m+1]=g.y,s[m+2]=g.z}function h(){let _=new L;for(let g=0;g<s.length;g+=3){_.x=s[g+0],_.y=s[g+1],_.z=s[g+2];let m=y(_)/2/Math.PI+.5,w=d(_)/Math.PI+.5;o.push(m,1-w)}x(),u()}function u(){for(let _=0;_<o.length;_+=6){let g=o[_+0],m=o[_+2],w=o[_+4],E=Math.max(g,m,w),I=Math.min(g,m,w);E>.9&&I<.1&&(g<.2&&(o[_+0]+=1),m<.2&&(o[_+2]+=1),w<.2&&(o[_+4]+=1))}}function p(_){s.push(_.x,_.y,_.z)}function f(_,g){let m=_*3;g.x=e[m+0],g.y=e[m+1],g.z=e[m+2]}function x(){let _=new L,g=new L,m=new L,w=new L,E=new ue,I=new ue,T=new ue;for(let M=0,S=0;M<s.length;M+=9,S+=6){_.set(s[M+0],s[M+1],s[M+2]),g.set(s[M+3],s[M+4],s[M+5]),m.set(s[M+6],s[M+7],s[M+8]),E.set(o[S+0],o[S+1]),I.set(o[S+2],o[S+3]),T.set(o[S+4],o[S+5]),w.copy(_).add(g).add(m).divideScalar(3);let C=y(w);v(E,S+0,_,C),v(I,S+2,g,C),v(T,S+4,m,C)}}function v(_,g,m,w){w<0&&_.x===1&&(o[g]=_.x-1),m.x===0&&m.z===0&&(o[g]=w/2/Math.PI+.5)}function y(_){return Math.atan2(_.z,-_.x)}function d(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}},Ur=class i extends Dr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,s=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(s,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var zt=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),s=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),s+=n.distanceTo(r),t.push(s),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,s=n.length,o;t?o=t:o=e*n[s-1];let a=0,c=s-1,l;for(;a<=c;)if(r=Math.floor(a+(c-a)/2),l=n[r]-o,l<0)a=r+1;else if(l>0)c=r-1;else{c=r;break}if(r=c,n[r]===o)return r/(s-1);let h=n[r],p=n[r+1]-h,f=(o-h)/p;return(r+f)/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);let o=this.getPoint(r),a=this.getPoint(s),c=t||(o.isVector2?new ue:new L);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new L,r=[],s=[],o=[],a=new L,c=new et;for(let f=0;f<=e;f++){let x=f/e;r[f]=this.getTangentAt(x,new L)}s[0]=new L,o[0]=new L;let l=Number.MAX_VALUE,h=Math.abs(r[0].x),u=Math.abs(r[0].y),p=Math.abs(r[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),p<=l&&n.set(0,0,1),a.crossVectors(r[0],n).normalize(),s[0].crossVectors(r[0],a),o[0].crossVectors(r[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(r[f-1],r[f]),a.length()>Number.EPSILON){a.normalize();let x=Math.acos(Je(r[f-1].dot(r[f]),-1,1));s[f].applyMatrix4(c.makeRotationAxis(a,x))}o[f].crossVectors(r[f],s[f])}if(t===!0){let f=Math.acos(Je(s[0].dot(s[e]),-1,1));f/=e,r[0].dot(a.crossVectors(s[0],s[e]))>0&&(f=-f);for(let x=1;x<=e;x++)s[x].applyMatrix4(c.makeRotationAxis(r[x],f*x)),o[x].crossVectors(r[x],s[x])}return{tangents:r,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Xi=class extends zt{constructor(e=0,t=0,n=1,r=1,s=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new ue){let n=t,r=Math.PI*2,s=this.aEndAngle-this.aStartAngle,o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(o?s=0:s=r),this.aClockwise===!0&&!o&&(s===r?s=-r:s=s-r);let a=this.aStartAngle+e*s,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),p=c-this.aX,f=l-this.aY;c=p*h-f*u+this.aX,l=p*u+f*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Qs=class extends Xi{constructor(e,t,n,r,s,o){super(e,t,n,n,r,s,o),this.isArcCurve=!0,this.type="ArcCurve"}};function C0(){let i=0,e=0,t=0,n=0;function r(s,o,a,c){i=s,e=a,t=-3*s+3*o-2*a-c,n=2*s-2*o+a+c}return{initCatmullRom:function(s,o,a,c,l){r(o,a,l*(a-s),l*(c-o))},initNonuniformCatmullRom:function(s,o,a,c,l,h,u){let p=(o-s)/l-(a-s)/(l+h)+(a-o)/h,f=(a-o)/h-(c-o)/(h+u)+(c-a)/u;p*=h,f*=h,r(o,a,p,f)},calc:function(s){let o=s*s,a=o*s;return i+e*s+t*o+n*a}}}var Os=new L,Ja=new C0,$a=new C0,Ka=new C0,eo=class extends zt{constructor(e=[],t=!1,n="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new L){let n=t,r=this.points,s=r.length,o=(s-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:c===0&&a===s-1&&(a=s-2,c=1);let l,h;this.closed||a>0?l=r[(a-1)%s]:(Os.subVectors(r[0],r[1]).add(r[0]),l=Os);let u=r[a%s],p=r[(a+1)%s];if(this.closed||a+2<s?h=r[(a+2)%s]:(Os.subVectors(r[s-1],r[s-2]).add(r[s-1]),h=Os),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,x=Math.pow(l.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(p),f),y=Math.pow(p.distanceToSquared(h),f);v<1e-4&&(v=1),x<1e-4&&(x=v),y<1e-4&&(y=v),Ja.initNonuniformCatmullRom(l.x,u.x,p.x,h.x,x,v,y),$a.initNonuniformCatmullRom(l.y,u.y,p.y,h.y,x,v,y),Ka.initNonuniformCatmullRom(l.z,u.z,p.z,h.z,x,v,y)}else this.curveType==="catmullrom"&&(Ja.initCatmullRom(l.x,u.x,p.x,h.x,this.tension),$a.initCatmullRom(l.y,u.y,p.y,h.y,this.tension),Ka.initCatmullRom(l.z,u.z,p.z,h.z,this.tension));return n.set(Ja.calc(c),$a.calc(c),Ka.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(new L().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function ql(i,e,t,n,r){let s=(n-e)*.5,o=(r-t)*.5,a=i*i,c=i*a;return(2*t-2*n+s+o)*c+(-3*t+3*n-2*s-o)*a+s*i+t}function ju(i,e){let t=1-i;return t*t*e}function Qu(i,e){return 2*(1-i)*i*e}function ed(i,e){return i*i*e}function mr(i,e,t,n){return ju(i,e)+Qu(i,t)+ed(i,n)}function td(i,e){let t=1-i;return t*t*t*e}function nd(i,e){let t=1-i;return 3*t*t*i*e}function id(i,e){return 3*(1-i)*i*i*e}function rd(i,e){return i*i*i*e}function gr(i,e,t,n,r){return td(i,e)+nd(i,t)+id(i,n)+rd(i,r)}var Nr=class extends zt{constructor(e=new ue,t=new ue,n=new ue,r=new ue){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new ue){let n=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(gr(e,r.x,s.x,o.x,a.x),gr(e,r.y,s.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},to=class extends zt{constructor(e=new L,t=new L,n=new L,r=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new L){let n=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(gr(e,r.x,s.x,o.x,a.x),gr(e,r.y,s.y,o.y,a.y),gr(e,r.z,s.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Fr=class extends zt{constructor(e=new ue,t=new ue){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ue){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ue){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},no=class extends zt{constructor(e=new L,t=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new L){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new L){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Or=class extends zt{constructor(e=new ue,t=new ue,n=new ue){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ue){let n=t,r=this.v0,s=this.v1,o=this.v2;return n.set(mr(e,r.x,s.x,o.x),mr(e,r.y,s.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ii=class extends zt{constructor(e=new L,t=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new L){let n=t,r=this.v0,s=this.v1,o=this.v2;return n.set(mr(e,r.x,s.x,o.x),mr(e,r.y,s.y,o.y),mr(e,r.z,s.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Br=class extends zt{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ue){let n=t,r=this.points,s=(r.length-1)*e,o=Math.floor(s),a=s-o,c=r[o===0?o:o-1],l=r[o],h=r[o>r.length-2?r.length-1:o+1],u=r[o>r.length-3?r.length-1:o+2];return n.set(ql(a,c.x,l.x,h.x,u.x),ql(a,c.y,l.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(new ue().fromArray(r))}return this}},io=Object.freeze({__proto__:null,ArcCurve:Qs,CatmullRomCurve3:eo,CubicBezierCurve:Nr,CubicBezierCurve3:to,EllipseCurve:Xi,LineCurve:Fr,LineCurve3:no,QuadraticBezierCurve:Or,QuadraticBezierCurve3:ii,SplineCurve:Br}),ro=class extends zt{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new io[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),s=0;for(;s<r.length;){if(r[s]>=n){let o=r[s]-n,a=this.curves[s],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,s=this.curves;r<s.length;r++){let o=s[r],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let r=e.curves[t];this.curves.push(r.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let r=this.curves[t];e.curves.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let r=e.curves[t];this.curves.push(new io[r.type]().fromJSON(r))}return this}},ri=class extends ro{constructor(e){super(),this.type="Path",this.currentPoint=new ue,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Fr(this.currentPoint.clone(),new ue(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let s=new Or(this.currentPoint.clone(),new ue(e,t),new ue(n,r));return this.curves.push(s),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,s,o){let a=new Nr(this.currentPoint.clone(),new ue(e,t),new ue(n,r),new ue(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Br(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,s,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,r,s,o),this}absarc(e,t,n,r,s,o){return this.absellipse(e,t,n,n,r,s,o),this}ellipse(e,t,n,r,s,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,r,s,o,a,c),this}absellipse(e,t,n,r,s,o,a,c){let l=new Xi(e,t,n,r,s,o,a,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},qi=class extends ri{constructor(e){super(e),this.uuid=sn(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let r=e.holes[t];this.holes.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let r=this.holes[t];e.holes.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let r=e.holes[t];this.holes.push(new ri().fromJSON(r))}return this}};function sd(i,e,t=2){let n=e&&e.length,r=n?e[0]*t:i.length,s=qc(i,0,r,t,!0),o=[];if(!s||s.next===s.prev)return o;let a,c,l;if(n&&(s=hd(i,e,s,t)),i.length>80*t){a=1/0,c=1/0;let h=-1/0,u=-1/0;for(let p=t;p<r;p+=t){let f=i[p],x=i[p+1];f<a&&(a=f),x<c&&(c=x),f>h&&(h=f),x>u&&(u=x)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return zr(s,o,t,a,c,l,0),o}function qc(i,e,t,n,r){let s;if(r===Md(i,e,t,n)>0)for(let o=e;o<t;o+=n)s=Yl(o/n|0,i[o],i[o+1],s);else for(let o=t-n;o>=e;o-=n)s=Yl(o/n|0,i[o],i[o+1],s);return s&&Yi(s,s.next)&&(Vr(s),s=s.next),s}function si(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Yi(t,t.next)||dt(t.prev,t,t.next)===0)){if(Vr(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function zr(i,e,t,n,r,s,o){if(!i)return;!o&&s&&md(i,n,r,s);let a=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(s?ad(i,n,r,s):od(i)){e.push(c.i,i.i,l.i),Vr(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=ld(si(i),e),zr(i,e,t,n,r,s,2)):o===2&&cd(i,e,t,n,r,s):zr(si(i),e,t,n,r,s,1);break}}}function od(i){let e=i.prev,t=i,n=i.next;if(dt(e,t,n)>=0)return!1;let r=e.x,s=t.x,o=n.x,a=e.y,c=t.y,l=n.y,h=Math.min(r,s,o),u=Math.min(a,c,l),p=Math.max(r,s,o),f=Math.max(a,c,l),x=n.next;for(;x!==e;){if(x.x>=h&&x.x<=p&&x.y>=u&&x.y<=f&&dr(r,a,s,c,o,l,x.x,x.y)&&dt(x.prev,x,x.next)>=0)return!1;x=x.next}return!0}function ad(i,e,t,n){let r=i.prev,s=i,o=i.next;if(dt(r,s,o)>=0)return!1;let a=r.x,c=s.x,l=o.x,h=r.y,u=s.y,p=o.y,f=Math.min(a,c,l),x=Math.min(h,u,p),v=Math.max(a,c,l),y=Math.max(h,u,p),d=i0(f,x,e,t,n),_=i0(v,y,e,t,n),g=i.prevZ,m=i.nextZ;for(;g&&g.z>=d&&m&&m.z<=_;){if(g.x>=f&&g.x<=v&&g.y>=x&&g.y<=y&&g!==r&&g!==o&&dr(a,h,c,u,l,p,g.x,g.y)&&dt(g.prev,g,g.next)>=0||(g=g.prevZ,m.x>=f&&m.x<=v&&m.y>=x&&m.y<=y&&m!==r&&m!==o&&dr(a,h,c,u,l,p,m.x,m.y)&&dt(m.prev,m,m.next)>=0))return!1;m=m.nextZ}for(;g&&g.z>=d;){if(g.x>=f&&g.x<=v&&g.y>=x&&g.y<=y&&g!==r&&g!==o&&dr(a,h,c,u,l,p,g.x,g.y)&&dt(g.prev,g,g.next)>=0)return!1;g=g.prevZ}for(;m&&m.z<=_;){if(m.x>=f&&m.x<=v&&m.y>=x&&m.y<=y&&m!==r&&m!==o&&dr(a,h,c,u,l,p,m.x,m.y)&&dt(m.prev,m,m.next)>=0)return!1;m=m.nextZ}return!0}function ld(i,e){let t=i;do{let n=t.prev,r=t.next.next;!Yi(n,r)&&Zc(n,t,t.next,r)&&kr(n,r)&&kr(r,n)&&(e.push(n.i,t.i,r.i),Vr(t),Vr(t.next),t=i=r),t=t.next}while(t!==i);return si(t)}function cd(i,e,t,n,r,s){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&xd(o,a)){let c=Jc(o,a);o=si(o,o.next),c=si(c,c.next),zr(o,e,t,n,r,s,0),zr(c,e,t,n,r,s,0);return}a=a.next}o=o.next}while(o!==i)}function hd(i,e,t,n){let r=[];for(let s=0,o=e.length;s<o;s++){let a=e[s]*n,c=s<o-1?e[s+1]*n:i.length,l=qc(i,a,c,n,!1);l===l.next&&(l.steiner=!0),r.push(yd(l))}r.sort(ud);for(let s=0;s<r.length;s++)t=dd(r[s],t);return t}function ud(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),r=(e.next.y-e.y)/(e.next.x-e.x);t=n-r}return t}function dd(i,e){let t=fd(i,e);if(!t)return e;let n=Jc(t,i);return si(n,n.next),si(t,t.next)}function fd(i,e){let t=e,n=i.x,r=i.y,s=-1/0,o;if(Yi(i,t))return t;do{if(Yi(i,t.next))return t.next;if(r<=t.y&&r>=t.next.y&&t.next.y!==t.y){let u=t.x+(r-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>s&&(s=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,c=o.x,l=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=c&&n!==t.x&&Yc(r<l?n:s,r,c,l,r<l?s:n,r,t.x,t.y)){let u=Math.abs(r-t.y)/(n-t.x);kr(t,i)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&pd(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function pd(i,e){return dt(i.prev,i,e.prev)<0&&dt(e.next,i,i.next)<0}function md(i,e,t,n){let r=i;do r.z===0&&(r.z=i0(r.x,r.y,e,t,n)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==i);r.prevZ.nextZ=null,r.prevZ=null,gd(r)}function gd(i){let e,t=1;do{let n=i,r;i=null;let s=null;for(e=0;n;){e++;let o=n,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(r=n,n=n.nextZ,a--):(r=o,o=o.nextZ,c--),s?s.nextZ=r:i=r,r.prevZ=s,s=r;n=o}s.nextZ=null,t*=2}while(e>1);return i}function i0(i,e,t,n,r){return i=(i-t)*r|0,e=(e-n)*r|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function yd(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Yc(i,e,t,n,r,s,o,a){return(r-o)*(e-a)>=(i-o)*(s-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(s-a)>=(r-o)*(n-a)}function dr(i,e,t,n,r,s,o,a){return!(i===o&&e===a)&&Yc(i,e,t,n,r,s,o,a)}function xd(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!_d(i,e)&&(kr(i,e)&&kr(e,i)&&vd(i,e)&&(dt(i.prev,i,e.prev)||dt(i,e.prev,e))||Yi(i,e)&&dt(i.prev,i,i.next)>0&&dt(e.prev,e,e.next)>0)}function dt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Yi(i,e){return i.x===e.x&&i.y===e.y}function Zc(i,e,t,n){let r=zs(dt(i,e,t)),s=zs(dt(i,e,n)),o=zs(dt(t,n,i)),a=zs(dt(t,n,e));return!!(r!==s&&o!==a||r===0&&Bs(i,t,e)||s===0&&Bs(i,n,e)||o===0&&Bs(t,i,n)||a===0&&Bs(t,e,n))}function Bs(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function zs(i){return i>0?1:i<0?-1:0}function _d(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Zc(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function kr(i,e){return dt(i.prev,i,i.next)<0?dt(i,e,i.next)>=0&&dt(i,i.prev,e)>=0:dt(i,e,i.prev)<0||dt(i,i.next,e)<0}function vd(i,e){let t=i,n=!1,r=(i.x+e.x)/2,s=(i.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&r<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Jc(i,e){let t=r0(i.i,i.x,i.y),n=r0(e.i,e.x,e.y),r=i.next,s=e.prev;return i.next=e,e.prev=i,t.next=r,r.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function Yl(i,e,t,n){let r=r0(i,e,t);return n?(r.next=n.next,r.prev=n,n.next.prev=r,n.next=r):(r.prev=r,r.next=r),r}function Vr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function r0(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Md(i,e,t,n){let r=0;for(let s=e,o=t-n;s<t;s+=n)r+=(i[o]-i[s])*(i[s+1]+i[o+1]),o=s;return r}var s0=class{static triangulate(e,t,n=2){return sd(e,t,n)}},Kn=class i{static area(e){let t=e.length,n=0;for(let r=t-1,s=0;s<t;r=s++)n+=e[r].x*e[s].y-e[s].x*e[r].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],r=[],s=[];Zl(e),Jl(n,e);let o=e.length;t.forEach(Zl);for(let c=0;c<t.length;c++)r.push(o),o+=t[c].length,Jl(n,t[c]);let a=s0.triangulate(n,r);for(let c=0;c<a.length;c+=3)s.push(a.slice(c,c+3));return s}};function Zl(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Jl(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Hr=class i extends ct{constructor(e=new qi([new ue(.5,.5),new ue(-.5,.5),new ue(-.5,-.5),new ue(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],s=[];for(let a=0,c=e.length;a<c;a++){let l=e[a];o(l)}this.setAttribute("position",new Ze(r,3)),this.setAttribute("uv",new Ze(s,2)),this.computeVertexNormals();function o(a){let c=[],l=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,p=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,x=t.bevelSize!==void 0?t.bevelSize:f-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,y=t.bevelSegments!==void 0?t.bevelSegments:3,d=t.extrudePath,_=t.UVGenerator!==void 0?t.UVGenerator:bd,g,m=!1,w,E,I,T;d&&(g=d.getSpacedPoints(h),m=!0,p=!1,w=d.computeFrenetFrames(h,!1),E=new L,I=new L,T=new L),p||(y=0,f=0,x=0,v=0);let M=a.extractPoints(l),S=M.shape,C=M.holes;if(!Kn.isClockWise(S)){S=S.reverse();for(let H=0,O=C.length;H<O;H++){let K=C[H];Kn.isClockWise(K)&&(C[H]=K.reverse())}}function N(H){let K=10000000000000001e-36,W=H[0];for(let ne=1;ne<=H.length;ne++){let Y=ne%H.length,re=H[Y],_e=re.x-W.x,he=re.y-W.y,A=_e*_e+he*he,b=Math.max(Math.abs(re.x),Math.abs(re.y),Math.abs(W.x),Math.abs(W.y)),U=K*b*b;if(A<=U){H.splice(Y,1),ne--;continue}W=re}}N(S),C.forEach(N);let z=C.length,q=S;for(let H=0;H<z;H++){let O=C[H];S=S.concat(O)}function G(H,O,K){return O||console.error("THREE.ExtrudeGeometry: vec does not exist"),H.clone().addScaledVector(O,K)}let se=S.length;function Z(H,O,K){let W,ne,Y,re=H.x-O.x,_e=H.y-O.y,he=K.x-H.x,A=K.y-H.y,b=re*re+_e*_e,U=re*A-_e*he;if(Math.abs(U)>Number.EPSILON){let B=Math.sqrt(b),Q=Math.sqrt(he*he+A*A),X=O.x-_e/B,oe=O.y+re/B,te=K.x-A/Q,ie=K.y+he/Q,Se=((te-X)*A-(ie-oe)*he)/(re*A-_e*he);W=X+re*Se-H.x,ne=oe+_e*Se-H.y;let ae=W*W+ne*ne;if(ae<=2)return new ue(W,ne);Y=Math.sqrt(ae/2)}else{let B=!1;re>Number.EPSILON?he>Number.EPSILON&&(B=!0):re<-Number.EPSILON?he<-Number.EPSILON&&(B=!0):Math.sign(_e)===Math.sign(A)&&(B=!0),B?(W=-_e,ne=re,Y=Math.sqrt(b)):(W=re,ne=_e,Y=Math.sqrt(b/2))}return new ue(W/Y,ne/Y)}let de=[];for(let H=0,O=q.length,K=O-1,W=H+1;H<O;H++,K++,W++)K===O&&(K=0),W===O&&(W=0),de[H]=Z(q[H],q[K],q[W]);let xe=[],Ae,Ne=de.concat();for(let H=0,O=z;H<O;H++){let K=C[H];Ae=[];for(let W=0,ne=K.length,Y=ne-1,re=W+1;W<ne;W++,Y++,re++)Y===ne&&(Y=0),re===ne&&(re=0),Ae[W]=Z(K[W],K[Y],K[re]);xe.push(Ae),Ne=Ne.concat(Ae)}let Oe;if(y===0)Oe=Kn.triangulateShape(q,C);else{let H=[],O=[];for(let K=0;K<y;K++){let W=K/y,ne=f*Math.cos(W*Math.PI/2),Y=x*Math.sin(W*Math.PI/2)+v;for(let re=0,_e=q.length;re<_e;re++){let he=G(q[re],de[re],Y);ce(he.x,he.y,-ne),W===0&&H.push(he)}for(let re=0,_e=z;re<_e;re++){let he=C[re];Ae=xe[re];let A=[];for(let b=0,U=he.length;b<U;b++){let B=G(he[b],Ae[b],Y);ce(B.x,B.y,-ne),W===0&&A.push(B)}W===0&&O.push(A)}}Oe=Kn.triangulateShape(H,O)}let Xe=Oe.length,j=x+v;for(let H=0;H<se;H++){let O=p?G(S[H],Ne[H],j):S[H];m?(I.copy(w.normals[0]).multiplyScalar(O.x),E.copy(w.binormals[0]).multiplyScalar(O.y),T.copy(g[0]).add(I).add(E),ce(T.x,T.y,T.z)):ce(O.x,O.y,0)}for(let H=1;H<=h;H++)for(let O=0;O<se;O++){let K=p?G(S[O],Ne[O],j):S[O];m?(I.copy(w.normals[H]).multiplyScalar(K.x),E.copy(w.binormals[H]).multiplyScalar(K.y),T.copy(g[H]).add(I).add(E),ce(T.x,T.y,T.z)):ce(K.x,K.y,u/h*H)}for(let H=y-1;H>=0;H--){let O=H/y,K=f*Math.cos(O*Math.PI/2),W=x*Math.sin(O*Math.PI/2)+v;for(let ne=0,Y=q.length;ne<Y;ne++){let re=G(q[ne],de[ne],W);ce(re.x,re.y,u+K)}for(let ne=0,Y=C.length;ne<Y;ne++){let re=C[ne];Ae=xe[ne];for(let _e=0,he=re.length;_e<he;_e++){let A=G(re[_e],Ae[_e],W);m?ce(A.x,A.y+g[h-1].y,g[h-1].x+K):ce(A.x,A.y,u+K)}}}ge(),fe();function ge(){let H=r.length/3;if(p){let O=0,K=se*O;for(let W=0;W<Xe;W++){let ne=Oe[W];Me(ne[2]+K,ne[1]+K,ne[0]+K)}O=h+y*2,K=se*O;for(let W=0;W<Xe;W++){let ne=Oe[W];Me(ne[0]+K,ne[1]+K,ne[2]+K)}}else{for(let O=0;O<Xe;O++){let K=Oe[O];Me(K[2],K[1],K[0])}for(let O=0;O<Xe;O++){let K=Oe[O];Me(K[0]+se*h,K[1]+se*h,K[2]+se*h)}}n.addGroup(H,r.length/3-H,0)}function fe(){let H=r.length/3,O=0;ee(q,O),O+=q.length;for(let K=0,W=C.length;K<W;K++){let ne=C[K];ee(ne,O),O+=ne.length}n.addGroup(H,r.length/3-H,1)}function ee(H,O){let K=H.length;for(;--K>=0;){let W=K,ne=K-1;ne<0&&(ne=H.length-1);for(let Y=0,re=h+y*2;Y<re;Y++){let _e=se*Y,he=se*(Y+1),A=O+W+_e,b=O+ne+_e,U=O+ne+he,B=O+W+he;Re(A,b,U,B)}}}function ce(H,O,K){c.push(H),c.push(O),c.push(K)}function Me(H,O,K){be(H),be(O),be(K);let W=r.length/3,ne=_.generateTopUV(n,r,W-3,W-2,W-1);P(ne[0]),P(ne[1]),P(ne[2])}function Re(H,O,K,W){be(H),be(O),be(W),be(O),be(K),be(W);let ne=r.length/3,Y=_.generateSideWallUV(n,r,ne-6,ne-3,ne-2,ne-1);P(Y[0]),P(Y[1]),P(Y[3]),P(Y[1]),P(Y[2]),P(Y[3])}function be(H){r.push(c[H*3+0]),r.push(c[H*3+1]),r.push(c[H*3+2])}function P(H){s.push(H.x),s.push(H.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Sd(t,n,e)}static fromJSON(e,t){let n=[];for(let s=0,o=e.shapes.length;s<o;s++){let a=t[e.shapes[s]];n.push(a)}let r=e.options.extrudePath;return r!==void 0&&(e.options.extrudePath=new io[r.type]().fromJSON(r)),new i(n,e.options)}},bd={generateTopUV:function(i,e,t,n,r){let s=e[t*3],o=e[t*3+1],a=e[n*3],c=e[n*3+1],l=e[r*3],h=e[r*3+1];return[new ue(s,o),new ue(a,c),new ue(l,h)]},generateSideWallUV:function(i,e,t,n,r,s){let o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[n*3],h=e[n*3+1],u=e[n*3+2],p=e[r*3],f=e[r*3+1],x=e[r*3+2],v=e[s*3],y=e[s*3+1],d=e[s*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new ue(o,1-c),new ue(l,1-u),new ue(p,1-x),new ue(v,1-d)]:[new ue(a,1-c),new ue(h,1-u),new ue(f,1-x),new ue(y,1-d)]}};function Sd(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,r=i.length;n<r;n++){let s=i[n];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var cn=class i extends Dr{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],r=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,r,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},oi=class i extends ct{constructor(e=1,t=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let s=e/2,o=t/2,a=Math.floor(n),c=Math.floor(r),l=a+1,h=c+1,u=e/a,p=t/c,f=[],x=[],v=[],y=[];for(let d=0;d<h;d++){let _=d*p-o;for(let g=0;g<l;g++){let m=g*u-s;x.push(m,-_,0),v.push(0,0,1),y.push(g/a),y.push(1-d/c)}}for(let d=0;d<c;d++)for(let _=0;_<a;_++){let g=_+l*d,m=_+l*(d+1),w=_+1+l*(d+1),E=_+1+l*d;f.push(g,m,E),f.push(m,w,E)}this.setIndex(f),this.setAttribute("position",new Ze(x,3)),this.setAttribute("normal",new Ze(v,3)),this.setAttribute("uv",new Ze(y,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Gr=class i extends ct{constructor(e=.5,t=1,n=32,r=1,s=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:s,thetaLength:o},n=Math.max(3,n),r=Math.max(1,r);let a=[],c=[],l=[],h=[],u=e,p=(t-e)/r,f=new L,x=new ue;for(let v=0;v<=r;v++){for(let y=0;y<=n;y++){let d=s+y/n*o;f.x=u*Math.cos(d),f.y=u*Math.sin(d),c.push(f.x,f.y,f.z),l.push(0,0,1),x.x=(f.x/t+1)/2,x.y=(f.y/t+1)/2,h.push(x.x,x.y)}u+=p}for(let v=0;v<r;v++){let y=v*(n+1);for(let d=0;d<n;d++){let _=d+y,g=_,m=_+n+1,w=_+n+2,E=_+1;a.push(g,m,E),a.push(m,w,E)}}this.setIndex(a),this.setAttribute("position",new Ze(c,3)),this.setAttribute("normal",new Ze(l,3)),this.setAttribute("uv",new Ze(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Wr=class i extends ct{constructor(e=1,t=32,n=16,r=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:s,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new L,p=new L,f=[],x=[],v=[],y=[];for(let d=0;d<=n;d++){let _=[],g=d/n,m=0;d===0&&o===0?m=.5/t:d===n&&c===Math.PI&&(m=-.5/t);for(let w=0;w<=t;w++){let E=w/t;u.x=-e*Math.cos(r+E*s)*Math.sin(o+g*a),u.y=e*Math.cos(o+g*a),u.z=e*Math.sin(r+E*s)*Math.sin(o+g*a),x.push(u.x,u.y,u.z),p.copy(u).normalize(),v.push(p.x,p.y,p.z),y.push(E+m,1-g),_.push(l++)}h.push(_)}for(let d=0;d<n;d++)for(let _=0;_<t;_++){let g=h[d][_+1],m=h[d][_],w=h[d+1][_],E=h[d+1][_+1];(d!==0||o>0)&&f.push(g,m,E),(d!==n-1||c<Math.PI)&&f.push(m,w,E)}this.setIndex(f),this.setAttribute("position",new Ze(x,3)),this.setAttribute("normal",new Ze(v,3)),this.setAttribute("uv",new Ze(y,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Xr=class i extends ct{constructor(e=new ii(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),t=64,n=1,r=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:s};let o=e.computeFrenetFrames(t,s);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new L,c=new L,l=new ue,h=new L,u=[],p=[],f=[],x=[];v(),this.setIndex(x),this.setAttribute("position",new Ze(u,3)),this.setAttribute("normal",new Ze(p,3)),this.setAttribute("uv",new Ze(f,2));function v(){for(let g=0;g<t;g++)y(g);y(s===!1?t:0),_(),d()}function y(g){h=e.getPointAt(g/t,h);let m=o.normals[g],w=o.binormals[g];for(let E=0;E<=r;E++){let I=E/r*Math.PI*2,T=Math.sin(I),M=-Math.cos(I);c.x=M*m.x+T*w.x,c.y=M*m.y+T*w.y,c.z=M*m.z+T*w.z,c.normalize(),p.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,u.push(a.x,a.y,a.z)}}function d(){for(let g=1;g<=t;g++)for(let m=1;m<=r;m++){let w=(r+1)*(g-1)+(m-1),E=(r+1)*g+(m-1),I=(r+1)*g+m,T=(r+1)*(g-1)+m;x.push(w,E,T),x.push(E,I,T)}}function _(){for(let g=0;g<=t;g++)for(let m=0;m<=r;m++)l.x=g/t,l.y=m/r,f.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new io[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};var Tn=class extends an{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Fe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Fe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=aa,this.normalScale=new ue(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var qr=class extends an{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Fe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Fe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=aa,this.normalScale=new ue(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qt,this.combine=Eo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},so=class extends an{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Pc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},oo=class extends an{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ks(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function wd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var ai=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],s=t[n-1];n:{e:{let o;t:{i:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=r,r=t[++n],e<r)break e}o=t.length;break t}if(!(e>=s)){let a=t[1];e<a&&(n=2,s=a);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(r=s,s=t[--n-1],e>=s)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(r=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,r)}return this.interpolate_(n,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=e*r;for(let o=0;o!==r;++o)t[o]=n[s+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ao=class extends ai{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Qa,endingEnd:Qa}}intervalChanged_(e,t,n){let r=this.parameterPositions,s=e-2,o=e+1,a=r[s],c=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case e0:s=e,a=2*t-n;break;case t0:s=r.length-2,a=t+r[s]-r[s+1];break;default:s=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case e0:o=e,c=2*n-t;break;case t0:o=1,c=n+r[1]-r[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=o*h}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,p=this._weightPrev,f=this._weightNext,x=(n-t)/(r-t),v=x*x,y=v*x,d=-p*y+2*p*v-p*x,_=(1+p)*y+(-1.5-2*p)*v+(-.5+p)*x+1,g=(-1-f)*y+(1.5+f)*v+.5*x,m=f*y-f*v;for(let w=0;w!==a;++w)s[w]=d*o[h+w]+_*o[l+w]+g*o[c+w]+m*o[u+w];return s}},lo=class extends ai{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(r-t),u=1-h;for(let p=0;p!==a;++p)s[p]=o[l+p]*u+o[c+p]*h;return s}},co=class extends ai{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},kt=class{constructor(e,t,n,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ks(t,this.TimeBufferType),this.values=ks(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ks(e.times,Array),values:ks(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(n.interpolation=r)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new co(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new lo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ao(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case yr:t=this.InterpolantFactoryMethodDiscrete;break;case qs:t=this.InterpolantFactoryMethodLinear;break;case Vs:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return yr;case this.InterpolantFactoryMethodLinear:return qs;case this.InterpolantFactoryMethodSmooth:return Vs}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,s=0,o=r-1;for(;s!==r&&n[s]<e;)++s;for(;o!==-1&&n[o]>t;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,r=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(r!==void 0&&wd(r))for(let a=0,c=r.length;a!==c;++a){let l=r[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Vs,s=e.length-1,o=1;for(let a=1;a<s;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(r)c=!0;else{let u=a*n,p=u-n,f=u+n;for(let x=0;x!==n;++x){let v=t[u+x];if(v!==t[p+x]||v!==t[f+x]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let u=a*n,p=o*n;for(let f=0;f!==n;++f)t[p+f]=t[u+f]}++o}}if(s>0){e[o]=e[s];for(let a=s*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};kt.prototype.ValueTypeName="";kt.prototype.TimeBufferType=Float32Array;kt.prototype.ValueBufferType=Float32Array;kt.prototype.DefaultInterpolation=qs;var kn=class extends kt{constructor(e,t,n){super(e,t,n)}};kn.prototype.ValueTypeName="bool";kn.prototype.ValueBufferType=Array;kn.prototype.DefaultInterpolation=yr;kn.prototype.InterpolantFactoryMethodLinear=void 0;kn.prototype.InterpolantFactoryMethodSmooth=void 0;var ho=class extends kt{constructor(e,t,n,r){super(e,t,n,r)}};ho.prototype.ValueTypeName="color";var uo=class extends kt{constructor(e,t,n,r){super(e,t,n,r)}};uo.prototype.ValueTypeName="number";var fo=class extends ai{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(r-t),l=e*a;for(let h=l+a;l!==h;l+=4)En.slerpFlat(s,0,o,l-a,o,l,c);return s}},Yr=class extends kt{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new fo(this.times,this.values,this.getValueSize(),e)}};Yr.prototype.ValueTypeName="quaternion";Yr.prototype.InterpolantFactoryMethodSmooth=void 0;var Vn=class extends kt{constructor(e,t,n){super(e,t,n)}};Vn.prototype.ValueTypeName="string";Vn.prototype.ValueBufferType=Array;Vn.prototype.DefaultInterpolation=yr;Vn.prototype.InterpolantFactoryMethodLinear=void 0;Vn.prototype.InterpolantFactoryMethodSmooth=void 0;var po=class extends kt{constructor(e,t,n,r){super(e,t,n,r)}};po.prototype.ValueTypeName="vector";var mo=class{constructor(e,t,n){let r=this,s=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,s===!1&&r.onStart!==void 0&&r.onStart(h,o,a),s=!0},this.itemEnd=function(h){o++,r.onProgress!==void 0&&r.onProgress(h,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(h){r.onError!==void 0&&r.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,p=l.length;u<p;u+=2){let f=l[u],x=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},$c=new mo,go=class{constructor(e){this.manager=e!==void 0?e:$c,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,s){n.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};go.DEFAULT_MATERIAL_NAME="__DEFAULT";var Zr=class extends Mt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Fe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Jr=class extends Zr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Fe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},ja=new et,$l=new L,Kl=new L,o0=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ue(512,512),this.mapType=tn,this.map=null,this.mapPass=null,this.matrix=new et,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new zn,this._frameExtents=new ue(1,1),this._viewportCount=1,this._viewports=[new ot(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;$l.setFromMatrixPosition(e.matrixWorld),t.position.copy($l),Kl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Kl),t.updateMatrixWorld(),ja.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ja,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ja)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var li=class extends Er{constructor(e=-1,t=1,n=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=n-e,o=n+e,a=r+t,c=r-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,o=s+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},a0=class extends o0{constructor(){super(new li(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},$r=class extends Zr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.shadow=new a0}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var yo=class extends Pt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var R0="\\[\\]\\.:\\/",Ed=new RegExp("["+R0+"]","g"),I0="[^"+R0+"]",Td="[^"+R0.replace("\\.","")+"]",Ad=/((?:WC+[\/:])*)/.source.replace("WC",I0),Cd=/(WCOD+)?/.source.replace("WCOD",Td),Rd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",I0),Id=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",I0),Pd=new RegExp("^"+Ad+Cd+Rd+Id+"$"),Ld=["material","materials","bones","map"],l0=class{constructor(e,t,n){let r=n||lt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=n.length;r!==s;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},lt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ed,"")}static parseTrackName(e){let t=Pd.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=n.nodeName.substring(r+1);Ld.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[r];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+r+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};lt.Composite=l0;lt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};lt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};lt.prototype.GetterByBindingType=[lt.prototype._getValue_direct,lt.prototype._getValue_array,lt.prototype._getValue_arrayElement,lt.prototype._getValue_toArray];lt.prototype.SetterByBindingTypeAndVersioning=[[lt.prototype._setValue_direct,lt.prototype._setValue_direct_setNeedsUpdate,lt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_array,lt.prototype._setValue_array_setNeedsUpdate,lt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_arrayElement,lt.prototype._setValue_arrayElement_setNeedsUpdate,lt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_fromArray,lt.prototype._setValue_fromArray_setNeedsUpdate,lt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var i2=new Float32Array(1);var jl=new et,Kr=class{constructor(e,t,n=0,r=1/0){this.ray=new br(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new ki,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return jl.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(jl),this}intersectObject(e,t=!0,n=[]){return c0(e,this,n,t),n.sort(Ql),n}intersectObjects(e,t=!0,n=[]){for(let r=0,s=e.length;r<s;r++)c0(e[r],this,n,t);return n.sort(Ql),n}};function Ql(i,e){return i.distance-e.distance}function c0(i,e,t,n){let r=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(r=!1),r===!0&&n===!0){let s=i.children;for(let o=0,a=s.length;o<a;o++)c0(s[o],e,t,!0)}}function P0(i,e,t,n){let r=Dd(n);switch(t){case x0:return i*e;case v0:return i*e/r.components*r.byteLength;case Lo:return i*e/r.components*r.byteLength;case M0:return i*e*2/r.components*r.byteLength;case Do:return i*e*2/r.components*r.byteLength;case _0:return i*e*3/r.components*r.byteLength;case Yt:return i*e*4/r.components*r.byteLength;case Uo:return i*e*4/r.components*r.byteLength;case ts:case ns:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case is:case rs:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Fo:case Bo:return Math.max(i,16)*Math.max(e,8)/4;case No:case Oo:return Math.max(i,8)*Math.max(e,8)/2;case zo:case ko:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Vo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ho:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Go:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Wo:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Xo:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case qo:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Yo:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Zo:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Jo:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case $o:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ko:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case jo:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Qo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case ea:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case ta:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ss:case na:case ia:return Math.ceil(i/4)*Math.ceil(e/4)*16;case b0:case ra:return Math.ceil(i/4)*Math.ceil(e/4)*8;case sa:case oa:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Dd(i){switch(i){case tn:case m0:return{byteLength:1,components:1};case Zi:case g0:case Ji:return{byteLength:2,components:1};case Io:case Po:return{byteLength:2,components:4};case Hn:case Ro:case dn:return{byteLength:4,components:1};case y0:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"179"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="179");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function vh(){let i=null,e=!1,t=null,n=null;function r(s,o){t(s,o),n=i.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(r),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function zd(i){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,u=l.byteLength,p=i.createBuffer();i.bindBuffer(c,p),i.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:p,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((f,x)=>f.start-x.start);let p=0;for(let f=1;f<u.length;f++){let x=u[p],v=u[f];v.start<=x.start+x.count+1?x.count=Math.max(x.count,v.start+v.count-x.start):(++p,u[p]=v)}u.length=p+1;for(let f=0,x=u.length;f<x;f++){let v=u[f];i.bufferSubData(l,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}c.clearUpdateRanges()}c.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:r,remove:s,update:o}}var kd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Vd=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Hd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Gd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Wd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Xd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,qd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Yd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Zd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Jd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,$d=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Kd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,jd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Qd=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ef=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,tf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,nf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,sf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,of=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,af=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,lf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,cf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,hf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,uf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,df=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,ff=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,pf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,mf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,gf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,yf="gl_FragColor = linearToOutputTexel( gl_FragColor );",xf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,_f=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,vf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Mf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,bf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Sf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,wf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ef=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Tf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Af=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Cf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Rf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,If=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Pf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Lf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Df=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Uf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Nf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ff=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Of=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Bf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,zf=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,kf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Vf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Hf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Gf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Wf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Yf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Zf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Jf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,$f=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Kf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,jf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Qf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ep=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,tp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,np=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,ip=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,sp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,op=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ap=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,cp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,hp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,up=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,dp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,fp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,pp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,mp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,gp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,yp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,xp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,_p=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,vp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Mp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,bp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSEDEPTHBUF
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSEDEPTHBUF
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare , distribution.x );
		#endif
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Sp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,wp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ep=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Tp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ap=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Cp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Rp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ip=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Pp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Lp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Dp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Up=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Np=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Fp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Op=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Bp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,zp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,kp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Vp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Yp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSEDEPTHBUF
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Zp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Jp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,$p=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Kp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,em=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,tm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,im=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,sm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,om=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,am=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,lm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,um=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,mm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,gm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ym=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,xm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,_m=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ye={alphahash_fragment:kd,alphahash_pars_fragment:Vd,alphamap_fragment:Hd,alphamap_pars_fragment:Gd,alphatest_fragment:Wd,alphatest_pars_fragment:Xd,aomap_fragment:qd,aomap_pars_fragment:Yd,batching_pars_vertex:Zd,batching_vertex:Jd,begin_vertex:$d,beginnormal_vertex:Kd,bsdfs:jd,iridescence_fragment:Qd,bumpmap_pars_fragment:ef,clipping_planes_fragment:tf,clipping_planes_pars_fragment:nf,clipping_planes_pars_vertex:rf,clipping_planes_vertex:sf,color_fragment:of,color_pars_fragment:af,color_pars_vertex:lf,color_vertex:cf,common:hf,cube_uv_reflection_fragment:uf,defaultnormal_vertex:df,displacementmap_pars_vertex:ff,displacementmap_vertex:pf,emissivemap_fragment:mf,emissivemap_pars_fragment:gf,colorspace_fragment:yf,colorspace_pars_fragment:xf,envmap_fragment:_f,envmap_common_pars_fragment:vf,envmap_pars_fragment:Mf,envmap_pars_vertex:bf,envmap_physical_pars_fragment:Df,envmap_vertex:Sf,fog_vertex:wf,fog_pars_vertex:Ef,fog_fragment:Tf,fog_pars_fragment:Af,gradientmap_pars_fragment:Cf,lightmap_pars_fragment:Rf,lights_lambert_fragment:If,lights_lambert_pars_fragment:Pf,lights_pars_begin:Lf,lights_toon_fragment:Uf,lights_toon_pars_fragment:Nf,lights_phong_fragment:Ff,lights_phong_pars_fragment:Of,lights_physical_fragment:Bf,lights_physical_pars_fragment:zf,lights_fragment_begin:kf,lights_fragment_maps:Vf,lights_fragment_end:Hf,logdepthbuf_fragment:Gf,logdepthbuf_pars_fragment:Wf,logdepthbuf_pars_vertex:Xf,logdepthbuf_vertex:qf,map_fragment:Yf,map_pars_fragment:Zf,map_particle_fragment:Jf,map_particle_pars_fragment:$f,metalnessmap_fragment:Kf,metalnessmap_pars_fragment:jf,morphinstance_vertex:Qf,morphcolor_vertex:ep,morphnormal_vertex:tp,morphtarget_pars_vertex:np,morphtarget_vertex:ip,normal_fragment_begin:rp,normal_fragment_maps:sp,normal_pars_fragment:op,normal_pars_vertex:ap,normal_vertex:lp,normalmap_pars_fragment:cp,clearcoat_normal_fragment_begin:hp,clearcoat_normal_fragment_maps:up,clearcoat_pars_fragment:dp,iridescence_pars_fragment:fp,opaque_fragment:pp,packing:mp,premultiplied_alpha_fragment:gp,project_vertex:yp,dithering_fragment:xp,dithering_pars_fragment:_p,roughnessmap_fragment:vp,roughnessmap_pars_fragment:Mp,shadowmap_pars_fragment:bp,shadowmap_pars_vertex:Sp,shadowmap_vertex:wp,shadowmask_pars_fragment:Ep,skinbase_vertex:Tp,skinning_pars_vertex:Ap,skinning_vertex:Cp,skinnormal_vertex:Rp,specularmap_fragment:Ip,specularmap_pars_fragment:Pp,tonemapping_fragment:Lp,tonemapping_pars_fragment:Dp,transmission_fragment:Up,transmission_pars_fragment:Np,uv_pars_fragment:Fp,uv_pars_vertex:Op,uv_vertex:Bp,worldpos_vertex:zp,background_vert:kp,background_frag:Vp,backgroundCube_vert:Hp,backgroundCube_frag:Gp,cube_vert:Wp,cube_frag:Xp,depth_vert:qp,depth_frag:Yp,distanceRGBA_vert:Zp,distanceRGBA_frag:Jp,equirect_vert:$p,equirect_frag:Kp,linedashed_vert:jp,linedashed_frag:Qp,meshbasic_vert:em,meshbasic_frag:tm,meshlambert_vert:nm,meshlambert_frag:im,meshmatcap_vert:rm,meshmatcap_frag:sm,meshnormal_vert:om,meshnormal_frag:am,meshphong_vert:lm,meshphong_frag:cm,meshphysical_vert:hm,meshphysical_frag:um,meshtoon_vert:dm,meshtoon_frag:fm,points_vert:pm,points_frag:mm,shadow_vert:gm,shadow_frag:ym,sprite_vert:xm,sprite_frag:_m},Te={common:{diffuse:{value:new Fe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new We}},envmap:{envMap:{value:null},envMapRotation:{value:new We},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new We}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new We}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new We},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new We},normalScale:{value:new ue(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new We},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new We}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new We}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new We}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Fe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Fe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0},uvTransform:{value:new We}},sprite:{diffuse:{value:new Fe(16777215)},opacity:{value:1},center:{value:new ue(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}}},fn={basic:{uniforms:Et([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.fog]),vertexShader:Ye.meshbasic_vert,fragmentShader:Ye.meshbasic_frag},lambert:{uniforms:Et([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new Fe(0)}}]),vertexShader:Ye.meshlambert_vert,fragmentShader:Ye.meshlambert_frag},phong:{uniforms:Et([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new Fe(0)},specular:{value:new Fe(1118481)},shininess:{value:30}}]),vertexShader:Ye.meshphong_vert,fragmentShader:Ye.meshphong_frag},standard:{uniforms:Et([Te.common,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.roughnessmap,Te.metalnessmap,Te.fog,Te.lights,{emissive:{value:new Fe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag},toon:{uniforms:Et([Te.common,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.gradientmap,Te.fog,Te.lights,{emissive:{value:new Fe(0)}}]),vertexShader:Ye.meshtoon_vert,fragmentShader:Ye.meshtoon_frag},matcap:{uniforms:Et([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,{matcap:{value:null}}]),vertexShader:Ye.meshmatcap_vert,fragmentShader:Ye.meshmatcap_frag},points:{uniforms:Et([Te.points,Te.fog]),vertexShader:Ye.points_vert,fragmentShader:Ye.points_frag},dashed:{uniforms:Et([Te.common,Te.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ye.linedashed_vert,fragmentShader:Ye.linedashed_frag},depth:{uniforms:Et([Te.common,Te.displacementmap]),vertexShader:Ye.depth_vert,fragmentShader:Ye.depth_frag},normal:{uniforms:Et([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,{opacity:{value:1}}]),vertexShader:Ye.meshnormal_vert,fragmentShader:Ye.meshnormal_frag},sprite:{uniforms:Et([Te.sprite,Te.fog]),vertexShader:Ye.sprite_vert,fragmentShader:Ye.sprite_frag},background:{uniforms:{uvTransform:{value:new We},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ye.background_vert,fragmentShader:Ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new We}},vertexShader:Ye.backgroundCube_vert,fragmentShader:Ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ye.cube_vert,fragmentShader:Ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ye.equirect_vert,fragmentShader:Ye.equirect_frag},distanceRGBA:{uniforms:Et([Te.common,Te.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ye.distanceRGBA_vert,fragmentShader:Ye.distanceRGBA_frag},shadow:{uniforms:Et([Te.lights,Te.fog,{color:{value:new Fe(0)},opacity:{value:1}}]),vertexShader:Ye.shadow_vert,fragmentShader:Ye.shadow_frag}};fn.physical={uniforms:Et([fn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new We},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new We},clearcoatNormalScale:{value:new ue(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new We},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new We},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new We},sheen:{value:0},sheenColor:{value:new Fe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new We},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new We},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new We},transmissionSamplerSize:{value:new ue},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new We},attenuationDistance:{value:0},attenuationColor:{value:new Fe(0)},specularColor:{value:new Fe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new We},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new We},anisotropyVector:{value:new ue},anisotropyMap:{value:null},anisotropyMapTransform:{value:new We}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag};var la={r:0,b:0,g:0},di=new qt,vm=new et;function Mm(i,e,t,n,r,s,o){let a=new Fe(0),c=s===!0?0:1,l,h,u=null,p=0,f=null;function x(g){let m=g.isScene===!0?g.background:null;return m&&m.isTexture&&(m=(g.backgroundBlurriness>0?t:e).get(m)),m}function v(g){let m=!1,w=x(g);w===null?d(a,c):w&&w.isColor&&(d(w,1),m=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?n.buffers.color.setClear(0,0,0,1,o):E==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||m)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(g,m){let w=x(m);w&&(w.isCubeTexture||w.mapping===Qr)?(h===void 0&&(h=new mt(new Qt(1,1,1),new en({name:"BackgroundCubeMaterial",uniforms:ui(fn.backgroundCube.uniforms),vertexShader:fn.backgroundCube.vertexShader,fragmentShader:fn.backgroundCube.fragmentShader,side:Rt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(E,I,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),di.copy(m.backgroundRotation),di.x*=-1,di.y*=-1,di.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(di.y*=-1,di.z*=-1),h.material.uniforms.envMap.value=w,h.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(vm.makeRotationFromEuler(di)),h.material.toneMapped=Ke.getTransfer(w.colorSpace)!==nt,(u!==w||p!==w.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=w,p=w.version,f=i.toneMapping),h.layers.enableAll(),g.unshift(h,h.geometry,h.material,0,0,null)):w&&w.isTexture&&(l===void 0&&(l=new mt(new oi(2,2),new en({name:"BackgroundMaterial",uniforms:ui(fn.background.uniforms),vertexShader:fn.background.vertexShader,fragmentShader:fn.background.fragmentShader,side:Sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=w,l.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,l.material.toneMapped=Ke.getTransfer(w.colorSpace)!==nt,w.matrixAutoUpdate===!0&&w.updateMatrix(),l.material.uniforms.uvTransform.value.copy(w.matrix),(u!==w||p!==w.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=w,p=w.version,f=i.toneMapping),l.layers.enableAll(),g.unshift(l,l.geometry,l.material,0,0,null))}function d(g,m){g.getRGB(la,A0(i)),n.buffers.color.setClear(la.r,la.g,la.b,m,o)}function _(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(g,m=1){a.set(g),c=m,d(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(g){c=g,d(a,c)},render:v,addToRenderList:y,dispose:_}}function bm(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=p(null),s=r,o=!1;function a(S,C,D,N,z){let q=!1,G=u(N,D,C);s!==G&&(s=G,l(s.object)),q=f(S,N,D,z),q&&x(S,N,D,z),z!==null&&e.update(z,i.ELEMENT_ARRAY_BUFFER),(q||o)&&(o=!1,m(S,C,D,N),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function c(){return i.createVertexArray()}function l(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function u(S,C,D){let N=D.wireframe===!0,z=n[S.id];z===void 0&&(z={},n[S.id]=z);let q=z[C.id];q===void 0&&(q={},z[C.id]=q);let G=q[N];return G===void 0&&(G=p(c()),q[N]=G),G}function p(S){let C=[],D=[],N=[];for(let z=0;z<t;z++)C[z]=0,D[z]=0,N[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:D,attributeDivisors:N,object:S,attributes:{},index:null}}function f(S,C,D,N){let z=s.attributes,q=C.attributes,G=0,se=D.getAttributes();for(let Z in se)if(se[Z].location>=0){let xe=z[Z],Ae=q[Z];if(Ae===void 0&&(Z==="instanceMatrix"&&S.instanceMatrix&&(Ae=S.instanceMatrix),Z==="instanceColor"&&S.instanceColor&&(Ae=S.instanceColor)),xe===void 0||xe.attribute!==Ae||Ae&&xe.data!==Ae.data)return!0;G++}return s.attributesNum!==G||s.index!==N}function x(S,C,D,N){let z={},q=C.attributes,G=0,se=D.getAttributes();for(let Z in se)if(se[Z].location>=0){let xe=q[Z];xe===void 0&&(Z==="instanceMatrix"&&S.instanceMatrix&&(xe=S.instanceMatrix),Z==="instanceColor"&&S.instanceColor&&(xe=S.instanceColor));let Ae={};Ae.attribute=xe,xe&&xe.data&&(Ae.data=xe.data),z[Z]=Ae,G++}s.attributes=z,s.attributesNum=G,s.index=N}function v(){let S=s.newAttributes;for(let C=0,D=S.length;C<D;C++)S[C]=0}function y(S){d(S,0)}function d(S,C){let D=s.newAttributes,N=s.enabledAttributes,z=s.attributeDivisors;D[S]=1,N[S]===0&&(i.enableVertexAttribArray(S),N[S]=1),z[S]!==C&&(i.vertexAttribDivisor(S,C),z[S]=C)}function _(){let S=s.newAttributes,C=s.enabledAttributes;for(let D=0,N=C.length;D<N;D++)C[D]!==S[D]&&(i.disableVertexAttribArray(D),C[D]=0)}function g(S,C,D,N,z,q,G){G===!0?i.vertexAttribIPointer(S,C,D,z,q):i.vertexAttribPointer(S,C,D,N,z,q)}function m(S,C,D,N){v();let z=N.attributes,q=D.getAttributes(),G=C.defaultAttributeValues;for(let se in q){let Z=q[se];if(Z.location>=0){let de=z[se];if(de===void 0&&(se==="instanceMatrix"&&S.instanceMatrix&&(de=S.instanceMatrix),se==="instanceColor"&&S.instanceColor&&(de=S.instanceColor)),de!==void 0){let xe=de.normalized,Ae=de.itemSize,Ne=e.get(de);if(Ne===void 0)continue;let Oe=Ne.buffer,Xe=Ne.type,j=Ne.bytesPerElement,ge=Xe===i.INT||Xe===i.UNSIGNED_INT||de.gpuType===Ro;if(de.isInterleavedBufferAttribute){let fe=de.data,ee=fe.stride,ce=de.offset;if(fe.isInstancedInterleavedBuffer){for(let Me=0;Me<Z.locationSize;Me++)d(Z.location+Me,fe.meshPerAttribute);S.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=fe.meshPerAttribute*fe.count)}else for(let Me=0;Me<Z.locationSize;Me++)y(Z.location+Me);i.bindBuffer(i.ARRAY_BUFFER,Oe);for(let Me=0;Me<Z.locationSize;Me++)g(Z.location+Me,Ae/Z.locationSize,Xe,xe,ee*j,(ce+Ae/Z.locationSize*Me)*j,ge)}else{if(de.isInstancedBufferAttribute){for(let fe=0;fe<Z.locationSize;fe++)d(Z.location+fe,de.meshPerAttribute);S.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=de.meshPerAttribute*de.count)}else for(let fe=0;fe<Z.locationSize;fe++)y(Z.location+fe);i.bindBuffer(i.ARRAY_BUFFER,Oe);for(let fe=0;fe<Z.locationSize;fe++)g(Z.location+fe,Ae/Z.locationSize,Xe,xe,Ae*j,Ae/Z.locationSize*fe*j,ge)}}else if(G!==void 0){let xe=G[se];if(xe!==void 0)switch(xe.length){case 2:i.vertexAttrib2fv(Z.location,xe);break;case 3:i.vertexAttrib3fv(Z.location,xe);break;case 4:i.vertexAttrib4fv(Z.location,xe);break;default:i.vertexAttrib1fv(Z.location,xe)}}}}_()}function w(){T();for(let S in n){let C=n[S];for(let D in C){let N=C[D];for(let z in N)h(N[z].object),delete N[z];delete C[D]}delete n[S]}}function E(S){if(n[S.id]===void 0)return;let C=n[S.id];for(let D in C){let N=C[D];for(let z in N)h(N[z].object),delete N[z];delete C[D]}delete n[S.id]}function I(S){for(let C in n){let D=n[C];if(D[S.id]===void 0)continue;let N=D[S.id];for(let z in N)h(N[z].object),delete N[z];delete D[S.id]}}function T(){M(),o=!0,s!==r&&(s=r,l(s.object))}function M(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:T,resetDefaultState:M,dispose:w,releaseStatesOfGeometry:E,releaseStatesOfProgram:I,initAttributes:v,enableAttribute:y,disableUnusedAttributes:_}}function Sm(i,e,t){let n;function r(l){n=l}function s(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function a(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let x=0;x<u;x++)f+=h[x];t.update(f,n,1)}function c(l,h,u,p){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let x=0;x<l.length;x++)o(l[x],h[x],p[x]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,p,0,u);let x=0;for(let v=0;v<u;v++)x+=h[v]*p[v];t.update(x,n,1)}}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function wm(i,e,t,n){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){let I=e.get("EXT_texture_filter_anisotropic");r=i.getParameter(I.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(I){return!(I!==Yt&&n.convert(I)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(I){let T=I===Ji&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(I!==tn&&n.convert(I)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&I!==dn&&!T)}function c(I){if(I==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";I="mediump"}return I==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.logarithmicDepthBuffer===!0,p=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),y=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),g=i.getParameter(i.MAX_VARYING_VECTORS),m=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=x>0,E=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:p,maxTextures:f,maxVertexTextures:x,maxTextureSize:v,maxCubemapSize:y,maxAttributes:d,maxVertexUniforms:_,maxVaryings:g,maxFragmentUniforms:m,vertexTextures:w,maxSamples:E}}function Em(i){let e=this,t=null,n=0,r=!1,s=!1,o=new Wt,a=new We,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,p){let f=u.length!==0||p||n!==0||r;return r=p,n=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,p){t=h(u,p,0)},this.setState=function(u,p,f){let x=u.clippingPlanes,v=u.clipIntersection,y=u.clipShadows,d=i.get(u);if(!r||x===null||x.length===0||s&&!y)s?h(null):l();else{let _=s?0:n,g=_*4,m=d.clippingState||null;c.value=m,m=h(x,p,g,f);for(let w=0;w!==g;++w)m[w]=t[w];d.clippingState=m,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,p,f,x){let v=u!==null?u.length:0,y=null;if(v!==0){if(y=c.value,x!==!0||y===null){let d=f+v*4,_=p.matrixWorldInverse;a.getNormalMatrix(_),(y===null||y.length<d)&&(y=new Float32Array(d));for(let g=0,m=f;g!==v;++g,m+=4)o.copy(u[g]).applyMatrix4(_,a),o.normal.toArray(y,m),y[m+3]=o.constant}c.value=y,c.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,y}}function Tm(i){let e=new WeakMap;function t(o,a){return a===To?o.mapping=ci:a===Ao&&(o.mapping=hi),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===To||a===Ao)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new js(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",r),t(l.texture,o.mapping)}else return null}}return o}function r(o){let a=o.target;a.removeEventListener("dispose",r);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}var Qi=4,Kc=[.125,.215,.35,.446,.526,.582],mi=20,L0=new li,jc=new Fe,D0=null,U0=0,N0=0,F0=!1,pi=(1+Math.sqrt(5))/2,ji=1/pi,Qc=[new L(-pi,ji,0),new L(pi,ji,0),new L(-ji,0,pi),new L(ji,0,pi),new L(0,pi,-ji),new L(0,pi,ji),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],Am=new L,ua=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,s={}){let{size:o=256,position:a=Am}=s;D0=this._renderer.getRenderTarget(),U0=this._renderer.getActiveCubeFace(),N0=this._renderer.getActiveMipmapLevel(),F0=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,r,c,a),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=nh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=th(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(D0,U0,N0),this._renderer.xr.enabled=F0,e.scissorTest=!1,ca(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ci||e.mapping===hi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),D0=this._renderer.getRenderTarget(),U0=this._renderer.getActiveCubeFace(),N0=this._renderer.getActiveMipmapLevel(),F0=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Bt,minFilter:Bt,generateMipmaps:!1,type:Ji,format:Yt,colorSpace:ei,depthBuffer:!1},r=eh(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=eh(e,t,n);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Cm(s)),this._blurMaterial=Rm(s,e,t)}return r}_compileMaterial(e){let t=new mt(this._lodPlanes[0],e);this._renderer.compile(t,L0)}_sceneToCubeUV(e,t,n,r,s){let c=new Pt(90,1,t,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,p=u.autoClear,f=u.toneMapping;u.getClearColor(jc),u.toneMapping=Cn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(r),u.clearDepth(),u.setRenderTarget(null));let v=new ln({name:"PMREM.Background",side:Rt,depthWrite:!1,depthTest:!1}),y=new mt(new Qt,v),d=!1,_=e.background;_?_.isColor&&(v.color.copy(_),e.background=null,d=!0):(v.color.copy(jc),d=!0);for(let g=0;g<6;g++){let m=g%3;m===0?(c.up.set(0,l[g],0),c.position.set(s.x,s.y,s.z),c.lookAt(s.x+h[g],s.y,s.z)):m===1?(c.up.set(0,0,l[g]),c.position.set(s.x,s.y,s.z),c.lookAt(s.x,s.y+h[g],s.z)):(c.up.set(0,l[g],0),c.position.set(s.x,s.y,s.z),c.lookAt(s.x,s.y,s.z+h[g]));let w=this._cubeSize;ca(r,m*w,g>2?w:0,w,w),u.setRenderTarget(r),d&&u.render(y,c),u.render(e,c)}y.geometry.dispose(),y.material.dispose(),u.toneMapping=f,u.autoClear=p,e.background=_}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===ci||e.mapping===hi;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=nh()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=th());let s=r?this._cubemapMaterial:this._equirectMaterial,o=new mt(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=e;let c=this._cubeSize;ca(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,L0)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let s=1;s<r;s++){let o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Qc[(r-s-1)%Qc.length];this._blur(e,s-1,s,o,a)}t.autoClear=n}_blur(e,t,n,r,s){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,r,"latitudinal",s),this._halfBlur(o,e,n,n,r,"longitudinal",s)}_halfBlur(e,t,n,r,s,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new mt(this._lodPlanes[r],l),p=l.uniforms,f=this._sizeLods[n]-1,x=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*mi-1),v=s/x,y=isFinite(s)?1+Math.floor(h*v):mi;y>mi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${y} samples when the maximum is set to ${mi}`);let d=[],_=0;for(let I=0;I<mi;++I){let T=I/v,M=Math.exp(-T*T/2);d.push(M),I===0?_+=M:I<y&&(_+=2*M)}for(let I=0;I<d.length;I++)d[I]=d[I]/_;p.envMap.value=e.texture,p.samples.value=y,p.weights.value=d,p.latitudinal.value=o==="latitudinal",a&&(p.poleAxis.value=a);let{_lodMax:g}=this;p.dTheta.value=x,p.mipInt.value=g-n;let m=this._sizeLods[r],w=3*m*(r>g-Qi?r-g+Qi:0),E=4*(this._cubeSize-m);ca(t,w,E,3*m,2*m),c.setRenderTarget(t),c.render(u,L0)}};function Cm(i){let e=[],t=[],n=[],r=i,s=i-Qi+1+Kc.length;for(let o=0;o<s;o++){let a=Math.pow(2,r);t.push(a);let c=1/a;o>i-Qi?c=Kc[o-i+Qi-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,u=1+l,p=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,x=6,v=3,y=2,d=1,_=new Float32Array(v*x*f),g=new Float32Array(y*x*f),m=new Float32Array(d*x*f);for(let E=0;E<f;E++){let I=E%3*2/3-1,T=E>2?0:-1,M=[I,T,0,I+2/3,T,0,I+2/3,T+1,0,I,T,0,I+2/3,T+1,0,I,T+1,0];_.set(M,v*x*E),g.set(p,y*x*E);let S=[E,E,E,E,E,E];m.set(S,d*x*E)}let w=new ct;w.setAttribute("position",new pt(_,v)),w.setAttribute("uv",new pt(g,y)),w.setAttribute("faceIndex",new pt(m,d)),e.push(w),r>Qi&&r--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function eh(i,e,t){let n=new on(i,e,t);return n.texture.mapping=Qr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ca(i,e,t,n,r){i.viewport.set(e,t,n,r),i.scissor.set(e,t,n,r)}function Rm(i,e,t){let n=new Float32Array(mi),r=new L(0,1,0);return new en({name:"SphericalGaussianBlur",defines:{n:mi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:q0(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:An,depthTest:!1,depthWrite:!1})}function th(){return new en({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:q0(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:An,depthTest:!1,depthWrite:!1})}function nh(){return new en({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:q0(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:An,depthTest:!1,depthWrite:!1})}function q0(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Im(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===To||c===Ao,h=c===ci||c===hi;if(l||h){let u=e.get(a),p=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==p)return t===null&&(t=new ua(i)),u=l?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let f=a.image;return l&&f&&f.height>0||h&&f&&r(f)?(t===null&&(t=new ua(i)),u=l?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",s),u.texture):null}}}return a}function r(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function s(a){let c=a.target;c.removeEventListener("dispose",s);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function Pm(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return e[n]=r,r}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let r=t(n);return r===null&&ti("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function Lm(i,e,t,n){let r={},s=new WeakMap;function o(u){let p=u.target;p.index!==null&&e.remove(p.index);for(let x in p.attributes)e.remove(p.attributes[x]);p.removeEventListener("dispose",o),delete r[p.id];let f=s.get(p);f&&(e.remove(f),s.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function a(u,p){return r[p.id]===!0||(p.addEventListener("dispose",o),r[p.id]=!0,t.memory.geometries++),p}function c(u){let p=u.attributes;for(let f in p)e.update(p[f],i.ARRAY_BUFFER)}function l(u){let p=[],f=u.index,x=u.attributes.position,v=0;if(f!==null){let _=f.array;v=f.version;for(let g=0,m=_.length;g<m;g+=3){let w=_[g+0],E=_[g+1],I=_[g+2];p.push(w,E,E,I,I,w)}}else if(x!==void 0){let _=x.array;v=x.version;for(let g=0,m=_.length/3-1;g<m;g+=3){let w=g+0,E=g+1,I=g+2;p.push(w,E,E,I,I,w)}}else return;let y=new(T0(p)?wr:Sr)(p,1);y.version=v;let d=s.get(u);d&&e.remove(d),s.set(u,y)}function h(u){let p=s.get(u);if(p){let f=u.index;f!==null&&p.version<f.version&&l(u)}else l(u);return s.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function Dm(i,e,t){let n;function r(p){n=p}let s,o;function a(p){s=p.type,o=p.bytesPerElement}function c(p,f){i.drawElements(n,f,s,p*o),t.update(f,n,1)}function l(p,f,x){x!==0&&(i.drawElementsInstanced(n,f,s,p*o,x),t.update(f,n,x))}function h(p,f,x){if(x===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,s,p,0,x);let y=0;for(let d=0;d<x;d++)y+=f[d];t.update(y,n,1)}function u(p,f,x,v){if(x===0)return;let y=e.get("WEBGL_multi_draw");if(y===null)for(let d=0;d<p.length;d++)l(p[d]/o,f[d],v[d]);else{y.multiDrawElementsInstancedWEBGL(n,f,0,s,p,0,v,0,x);let d=0;for(let _=0;_<x;_++)d+=f[_]*v[_];t.update(d,n,1)}}this.setMode=r,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Um(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(s/3);break;case i.LINES:t.lines+=a*(s/2);break;case i.LINE_STRIP:t.lines+=a*(s-1);break;case i.LINE_LOOP:t.lines+=a*s;break;case i.POINTS:t.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:n}}function Nm(i,e,t){let n=new WeakMap,r=new ot;function s(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,p=n.get(a);if(p===void 0||p.count!==u){let M=function(){I.dispose(),n.delete(a),a.removeEventListener("dispose",M)};p!==void 0&&p.texture.dispose();let f=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,y=a.morphAttributes.position||[],d=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],g=0;f===!0&&(g=1),x===!0&&(g=2),v===!0&&(g=3);let m=a.attributes.position.count*g,w=1;m>e.maxTextureSize&&(w=Math.ceil(m/e.maxTextureSize),m=e.maxTextureSize);let E=new Float32Array(m*w*4*u),I=new Mr(E,m,w,u);I.type=dn,I.needsUpdate=!0;let T=g*4;for(let S=0;S<u;S++){let C=y[S],D=d[S],N=_[S],z=m*w*4*S;for(let q=0;q<C.count;q++){let G=q*T;f===!0&&(r.fromBufferAttribute(C,q),E[z+G+0]=r.x,E[z+G+1]=r.y,E[z+G+2]=r.z,E[z+G+3]=0),x===!0&&(r.fromBufferAttribute(D,q),E[z+G+4]=r.x,E[z+G+5]=r.y,E[z+G+6]=r.z,E[z+G+7]=0),v===!0&&(r.fromBufferAttribute(N,q),E[z+G+8]=r.x,E[z+G+9]=r.y,E[z+G+10]=r.z,E[z+G+11]=N.itemSize===4?r.w:1)}}p={count:u,texture:I,size:new ue(m,w)},n.set(a,p),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let v=0;v<l.length;v++)f+=l[v];let x=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",p.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",p.size)}return{update:s}}function Fm(i,e,t,n){let r=new WeakMap;function s(c){let l=n.render.frame,h=c.geometry,u=e.get(c,h);if(r.get(u)!==l&&(e.update(u),r.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),r.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,l))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==l&&(p.update(),r.set(p,l))}return u}function o(){r=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:o}}var Mh=new Ct,ih=new Pr(1,1),bh=new Mr,Sh=new $s,wh=new Tr,rh=[],sh=[],oh=new Float32Array(16),ah=new Float32Array(9),lh=new Float32Array(4);function tr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let r=e*t,s=rh[r];if(s===void 0&&(s=new Float32Array(r),rh[r]=s),e!==0){n.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(s,a)}return s}function yt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function xt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function pa(i,e){let t=sh[e];t===void 0&&(t=new Int32Array(e),sh[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Om(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Bm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2fv(this.addr,e),xt(t,e)}}function zm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(yt(t,e))return;i.uniform3fv(this.addr,e),xt(t,e)}}function km(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4fv(this.addr,e),xt(t,e)}}function Vm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),xt(t,e)}else{if(yt(t,n))return;lh.set(n),i.uniformMatrix2fv(this.addr,!1,lh),xt(t,n)}}function Hm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),xt(t,e)}else{if(yt(t,n))return;ah.set(n),i.uniformMatrix3fv(this.addr,!1,ah),xt(t,n)}}function Gm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),xt(t,e)}else{if(yt(t,n))return;oh.set(n),i.uniformMatrix4fv(this.addr,!1,oh),xt(t,n)}}function Wm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Xm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2iv(this.addr,e),xt(t,e)}}function qm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3iv(this.addr,e),xt(t,e)}}function Ym(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4iv(this.addr,e),xt(t,e)}}function Zm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Jm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;i.uniform2uiv(this.addr,e),xt(t,e)}}function $m(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;i.uniform3uiv(this.addr,e),xt(t,e)}}function Km(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;i.uniform4uiv(this.addr,e),xt(t,e)}}function jm(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?(ih.compareFunction=S0,s=ih):s=Mh,t.setTexture2D(e||s,r)}function Qm(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture3D(e||Sh,r)}function e1(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTextureCube(e||wh,r)}function t1(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture2DArray(e||bh,r)}function n1(i){switch(i){case 5126:return Om;case 35664:return Bm;case 35665:return zm;case 35666:return km;case 35674:return Vm;case 35675:return Hm;case 35676:return Gm;case 5124:case 35670:return Wm;case 35667:case 35671:return Xm;case 35668:case 35672:return qm;case 35669:case 35673:return Ym;case 5125:return Zm;case 36294:return Jm;case 36295:return $m;case 36296:return Km;case 35678:case 36198:case 36298:case 36306:case 35682:return jm;case 35679:case 36299:case 36307:return Qm;case 35680:case 36300:case 36308:case 36293:return e1;case 36289:case 36303:case 36311:case 36292:return t1}}function i1(i,e){i.uniform1fv(this.addr,e)}function r1(i,e){let t=tr(e,this.size,2);i.uniform2fv(this.addr,t)}function s1(i,e){let t=tr(e,this.size,3);i.uniform3fv(this.addr,t)}function o1(i,e){let t=tr(e,this.size,4);i.uniform4fv(this.addr,t)}function a1(i,e){let t=tr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function l1(i,e){let t=tr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function c1(i,e){let t=tr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function h1(i,e){i.uniform1iv(this.addr,e)}function u1(i,e){i.uniform2iv(this.addr,e)}function d1(i,e){i.uniform3iv(this.addr,e)}function f1(i,e){i.uniform4iv(this.addr,e)}function p1(i,e){i.uniform1uiv(this.addr,e)}function m1(i,e){i.uniform2uiv(this.addr,e)}function g1(i,e){i.uniform3uiv(this.addr,e)}function y1(i,e){i.uniform4uiv(this.addr,e)}function x1(i,e,t){let n=this.cache,r=e.length,s=pa(t,r);yt(n,s)||(i.uniform1iv(this.addr,s),xt(n,s));for(let o=0;o!==r;++o)t.setTexture2D(e[o]||Mh,s[o])}function _1(i,e,t){let n=this.cache,r=e.length,s=pa(t,r);yt(n,s)||(i.uniform1iv(this.addr,s),xt(n,s));for(let o=0;o!==r;++o)t.setTexture3D(e[o]||Sh,s[o])}function v1(i,e,t){let n=this.cache,r=e.length,s=pa(t,r);yt(n,s)||(i.uniform1iv(this.addr,s),xt(n,s));for(let o=0;o!==r;++o)t.setTextureCube(e[o]||wh,s[o])}function M1(i,e,t){let n=this.cache,r=e.length,s=pa(t,r);yt(n,s)||(i.uniform1iv(this.addr,s),xt(n,s));for(let o=0;o!==r;++o)t.setTexture2DArray(e[o]||bh,s[o])}function b1(i){switch(i){case 5126:return i1;case 35664:return r1;case 35665:return s1;case 35666:return o1;case 35674:return a1;case 35675:return l1;case 35676:return c1;case 5124:case 35670:return h1;case 35667:case 35671:return u1;case 35668:case 35672:return d1;case 35669:case 35673:return f1;case 5125:return p1;case 36294:return m1;case 36295:return g1;case 36296:return y1;case 35678:case 36198:case 36298:case 36306:case 35682:return x1;case 35679:case 36299:case 36307:return _1;case 35680:case 36300:case 36308:case 36293:return v1;case 36289:case 36303:case 36311:case 36292:return M1}}var B0=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=n1(t.type)}},z0=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=b1(t.type)}},k0=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(e,t[a.id],n)}}},O0=/(\w+)(\])?(\[|\.)?/g;function ch(i,e){i.seq.push(e),i.map[e.id]=e}function S1(i,e,t){let n=i.name,r=n.length;for(O0.lastIndex=0;;){let s=O0.exec(n),o=O0.lastIndex,a=s[1],c=s[2]==="]",l=s[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===r){ch(t,l===void 0?new B0(a,i,e):new z0(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new k0(a),ch(t,u)),t=u}}}var er=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let s=e.getActiveUniform(t,r),o=e.getUniformLocation(t,s.name);S1(s,o,this)}}setValue(e,t,n,r){let s=this.map[t];s!==void 0&&s.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let s=0,o=t.length;s!==o;++s){let a=t[s],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,s=e.length;r!==s;++r){let o=e[r];o.id in t&&n.push(o)}return n}};function hh(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var w1=37297,E1=0;function T1(i,e){let t=i.split(`
`),n=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=r;o<s;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var uh=new We;function A1(i){Ke._getMatrix(uh,Ke.workingColorSpace,i);let e=`mat3( ${uh.elements.map(t=>t.toFixed(4))} )`;switch(Ke.getTransfer(i)){case xr:return[e,"LinearTransferOETF"];case nt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function dh(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=(i.getShaderInfoLog(e)||"").trim();if(n&&s==="")return"";let o=/ERROR: 0:(\d+)/.exec(s);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+s+`

`+T1(i.getShaderSource(e),a)}else return s}function C1(i,e){let t=A1(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function R1(i,e){let t;switch(e){case Sc:t="Linear";break;case wc:t="Reinhard";break;case Ec:t="Cineon";break;case Tc:t="ACESFilmic";break;case Cc:t="AgX";break;case Rc:t="Neutral";break;case Ac:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ha=new L;function I1(){Ke.getLuminanceCoefficients(ha);let i=ha.x.toFixed(4),e=ha.y.toFixed(4),t=ha.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function P1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(os).join(`
`)}function L1(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function D1(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){let s=i.getActiveAttrib(e,r),o=s.name,a=1;s.type===i.FLOAT_MAT2&&(a=2),s.type===i.FLOAT_MAT3&&(a=3),s.type===i.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function os(i){return i!==""}function fh(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ph(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var U1=/^[ \t]*#include +<([\w\d./]+)>/gm;function V0(i){return i.replace(U1,F1)}var N1=new Map;function F1(i,e){let t=Ye[e];if(t===void 0){let n=N1.get(e);if(n!==void 0)t=Ye[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return V0(t)}var O1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function mh(i){return i.replace(O1,B1)}function B1(i,e,t,n){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function gh(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function z1(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===u0?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===nc?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===hn&&(e="SHADOWMAP_TYPE_VSM"),e}function k1(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ci:case hi:e="ENVMAP_TYPE_CUBE";break;case Qr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function V1(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case hi:e="ENVMAP_MODE_REFRACTION";break}return e}function H1(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Eo:e="ENVMAP_BLENDING_MULTIPLY";break;case Mc:e="ENVMAP_BLENDING_MIX";break;case bc:e="ENVMAP_BLENDING_ADD";break}return e}function G1(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function W1(i,e,t,n){let r=i.getContext(),s=t.defines,o=t.vertexShader,a=t.fragmentShader,c=z1(t),l=k1(t),h=V1(t),u=H1(t),p=G1(t),f=P1(t),x=L1(s),v=r.createProgram(),y,d,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(os).join(`
`),y.length>0&&(y+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(os).join(`
`),d.length>0&&(d+=`
`)):(y=[gh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reversedDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(os).join(`
`),d=[gh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reversedDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Cn?"#define TONE_MAPPING":"",t.toneMapping!==Cn?Ye.tonemapping_pars_fragment:"",t.toneMapping!==Cn?R1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ye.colorspace_pars_fragment,C1("linearToOutputTexel",t.outputColorSpace),I1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(os).join(`
`)),o=V0(o),o=fh(o,t),o=ph(o,t),a=V0(a),a=fh(a,t),a=ph(a,t),o=mh(o),a=mh(a),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,y=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,d=["#define varying in",t.glslVersion===w0?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===w0?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let g=_+y+o,m=_+d+a,w=hh(r,r.VERTEX_SHADER,g),E=hh(r,r.FRAGMENT_SHADER,m);r.attachShader(v,w),r.attachShader(v,E),t.index0AttributeName!==void 0?r.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(v,0,"position"),r.linkProgram(v);function I(C){if(i.debug.checkShaderErrors){let D=r.getProgramInfoLog(v)||"",N=r.getShaderInfoLog(w)||"",z=r.getShaderInfoLog(E)||"",q=D.trim(),G=N.trim(),se=z.trim(),Z=!0,de=!0;if(r.getProgramParameter(v,r.LINK_STATUS)===!1)if(Z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,v,w,E);else{let xe=dh(r,w,"vertex"),Ae=dh(r,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(v,r.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+q+`
`+xe+`
`+Ae)}else q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",q):(G===""||se==="")&&(de=!1);de&&(C.diagnostics={runnable:Z,programLog:q,vertexShader:{log:G,prefix:y},fragmentShader:{log:se,prefix:d}})}r.deleteShader(w),r.deleteShader(E),T=new er(r,v),M=D1(r,v)}let T;this.getUniforms=function(){return T===void 0&&I(this),T};let M;this.getAttributes=function(){return M===void 0&&I(this),M};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=r.getProgramParameter(v,w1)),S},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=E1++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=w,this.fragmentShader=E,this}var X1=0,H0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new G0(e),t.set(e,n)),n}},G0=class{constructor(e){this.id=X1++,this.code=e,this.usedTimes=0}};function q1(i,e,t,n,r,s,o){let a=new ki,c=new H0,l=new Set,h=[],u=r.logarithmicDepthBuffer,p=r.vertexTextures,f=r.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(M){return l.add(M),M===0?"uv":`uv${M}`}function y(M,S,C,D,N){let z=D.fog,q=N.geometry,G=M.isMeshStandardMaterial?D.environment:null,se=(M.isMeshStandardMaterial?t:e).get(M.envMap||G),Z=se&&se.mapping===Qr?se.image.height:null,de=x[M.type];M.precision!==null&&(f=r.getMaxPrecision(M.precision),f!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));let xe=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Ae=xe!==void 0?xe.length:0,Ne=0;q.morphAttributes.position!==void 0&&(Ne=1),q.morphAttributes.normal!==void 0&&(Ne=2),q.morphAttributes.color!==void 0&&(Ne=3);let Oe,Xe,j,ge;if(de){let Qe=fn[de];Oe=Qe.vertexShader,Xe=Qe.fragmentShader}else Oe=M.vertexShader,Xe=M.fragmentShader,c.update(M),j=c.getVertexShaderID(M),ge=c.getFragmentShaderID(M);let fe=i.getRenderTarget(),ee=i.state.buffers.depth.getReversed(),ce=N.isInstancedMesh===!0,Me=N.isBatchedMesh===!0,Re=!!M.map,be=!!M.matcap,P=!!se,H=!!M.aoMap,O=!!M.lightMap,K=!!M.bumpMap,W=!!M.normalMap,ne=!!M.displacementMap,Y=!!M.emissiveMap,re=!!M.metalnessMap,_e=!!M.roughnessMap,he=M.anisotropy>0,A=M.clearcoat>0,b=M.dispersion>0,U=M.iridescence>0,B=M.sheen>0,Q=M.transmission>0,X=he&&!!M.anisotropyMap,oe=A&&!!M.clearcoatMap,te=A&&!!M.clearcoatNormalMap,ie=A&&!!M.clearcoatRoughnessMap,Se=U&&!!M.iridescenceMap,ae=U&&!!M.iridescenceThicknessMap,ve=B&&!!M.sheenColorMap,ze=B&&!!M.sheenRoughnessMap,Le=!!M.specularMap,Ee=!!M.specularColorMap,Ge=!!M.specularIntensityMap,F=Q&&!!M.transmissionMap,pe=Q&&!!M.thicknessMap,we=!!M.gradientMap,Pe=!!M.alphaMap,me=M.alphaTest>0,le=!!M.alphaHash,Ue=!!M.extensions,qe=Cn;M.toneMapped&&(fe===null||fe.isXRRenderTarget===!0)&&(qe=i.toneMapping);let st={shaderID:de,shaderType:M.type,shaderName:M.name,vertexShader:Oe,fragmentShader:Xe,defines:M.defines,customVertexShaderID:j,customFragmentShaderID:ge,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:Me,batchingColor:Me&&N._colorsTexture!==null,instancing:ce,instancingColor:ce&&N.instanceColor!==null,instancingMorph:ce&&N.morphTexture!==null,supportsVertexTextures:p,outputColorSpace:fe===null?i.outputColorSpace:fe.isXRRenderTarget===!0?fe.texture.colorSpace:ei,alphaToCoverage:!!M.alphaToCoverage,map:Re,matcap:be,envMap:P,envMapMode:P&&se.mapping,envMapCubeUVHeight:Z,aoMap:H,lightMap:O,bumpMap:K,normalMap:W,displacementMap:p&&ne,emissiveMap:Y,normalMapObjectSpace:W&&M.normalMapType===Dc,normalMapTangentSpace:W&&M.normalMapType===aa,metalnessMap:re,roughnessMap:_e,anisotropy:he,anisotropyMap:X,clearcoat:A,clearcoatMap:oe,clearcoatNormalMap:te,clearcoatRoughnessMap:ie,dispersion:b,iridescence:U,iridescenceMap:Se,iridescenceThicknessMap:ae,sheen:B,sheenColorMap:ve,sheenRoughnessMap:ze,specularMap:Le,specularColorMap:Ee,specularIntensityMap:Ge,transmission:Q,transmissionMap:F,thicknessMap:pe,gradientMap:we,opaque:M.transparent===!1&&M.blending===jn&&M.alphaToCoverage===!1,alphaMap:Pe,alphaTest:me,alphaHash:le,combine:M.combine,mapUv:Re&&v(M.map.channel),aoMapUv:H&&v(M.aoMap.channel),lightMapUv:O&&v(M.lightMap.channel),bumpMapUv:K&&v(M.bumpMap.channel),normalMapUv:W&&v(M.normalMap.channel),displacementMapUv:ne&&v(M.displacementMap.channel),emissiveMapUv:Y&&v(M.emissiveMap.channel),metalnessMapUv:re&&v(M.metalnessMap.channel),roughnessMapUv:_e&&v(M.roughnessMap.channel),anisotropyMapUv:X&&v(M.anisotropyMap.channel),clearcoatMapUv:oe&&v(M.clearcoatMap.channel),clearcoatNormalMapUv:te&&v(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ie&&v(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Se&&v(M.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&v(M.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&v(M.sheenColorMap.channel),sheenRoughnessMapUv:ze&&v(M.sheenRoughnessMap.channel),specularMapUv:Le&&v(M.specularMap.channel),specularColorMapUv:Ee&&v(M.specularColorMap.channel),specularIntensityMapUv:Ge&&v(M.specularIntensityMap.channel),transmissionMapUv:F&&v(M.transmissionMap.channel),thicknessMapUv:pe&&v(M.thicknessMap.channel),alphaMapUv:Pe&&v(M.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(W||he),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!q.attributes.uv&&(Re||Pe),fog:!!z,useFog:M.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ee,skinning:N.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:Ae,morphTextureStride:Ne,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:qe,decodeVideoTexture:Re&&M.map.isVideoTexture===!0&&Ke.getTransfer(M.map.colorSpace)===nt,decodeVideoTextureEmissive:Y&&M.emissiveMap.isVideoTexture===!0&&Ke.getTransfer(M.emissiveMap.colorSpace)===nt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===wt,flipSided:M.side===Rt,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Ue&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ue&&M.extensions.multiDraw===!0||Me)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return st.vertexUv1s=l.has(1),st.vertexUv2s=l.has(2),st.vertexUv3s=l.has(3),l.clear(),st}function d(M){let S=[];if(M.shaderID?S.push(M.shaderID):(S.push(M.customVertexShaderID),S.push(M.customFragmentShaderID)),M.defines!==void 0)for(let C in M.defines)S.push(C),S.push(M.defines[C]);return M.isRawShaderMaterial===!1&&(_(S,M),g(S,M),S.push(i.outputColorSpace)),S.push(M.customProgramCacheKey),S.join()}function _(M,S){M.push(S.precision),M.push(S.outputColorSpace),M.push(S.envMapMode),M.push(S.envMapCubeUVHeight),M.push(S.mapUv),M.push(S.alphaMapUv),M.push(S.lightMapUv),M.push(S.aoMapUv),M.push(S.bumpMapUv),M.push(S.normalMapUv),M.push(S.displacementMapUv),M.push(S.emissiveMapUv),M.push(S.metalnessMapUv),M.push(S.roughnessMapUv),M.push(S.anisotropyMapUv),M.push(S.clearcoatMapUv),M.push(S.clearcoatNormalMapUv),M.push(S.clearcoatRoughnessMapUv),M.push(S.iridescenceMapUv),M.push(S.iridescenceThicknessMapUv),M.push(S.sheenColorMapUv),M.push(S.sheenRoughnessMapUv),M.push(S.specularMapUv),M.push(S.specularColorMapUv),M.push(S.specularIntensityMapUv),M.push(S.transmissionMapUv),M.push(S.thicknessMapUv),M.push(S.combine),M.push(S.fogExp2),M.push(S.sizeAttenuation),M.push(S.morphTargetsCount),M.push(S.morphAttributeCount),M.push(S.numDirLights),M.push(S.numPointLights),M.push(S.numSpotLights),M.push(S.numSpotLightMaps),M.push(S.numHemiLights),M.push(S.numRectAreaLights),M.push(S.numDirLightShadows),M.push(S.numPointLightShadows),M.push(S.numSpotLightShadows),M.push(S.numSpotLightShadowsWithMaps),M.push(S.numLightProbes),M.push(S.shadowMapType),M.push(S.toneMapping),M.push(S.numClippingPlanes),M.push(S.numClipIntersection),M.push(S.depthPacking)}function g(M,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),S.gradientMap&&a.enable(22),M.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),M.push(a.mask)}function m(M){let S=x[M.type],C;if(S){let D=fn[S];C=Wc.clone(D.uniforms)}else C=M.uniforms;return C}function w(M,S){let C;for(let D=0,N=h.length;D<N;D++){let z=h[D];if(z.cacheKey===S){C=z,++C.usedTimes;break}}return C===void 0&&(C=new W1(i,S,M,s),h.push(C)),C}function E(M){if(--M.usedTimes===0){let S=h.indexOf(M);h[S]=h[h.length-1],h.pop(),M.destroy()}}function I(M){c.remove(M)}function T(){c.dispose()}return{getParameters:y,getProgramCacheKey:d,getUniforms:m,acquireProgram:w,releaseProgram:E,releaseShaderCache:I,programs:h,dispose:T}}function Y1(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function r(o,a,c){i.get(o)[a]=c}function s(){i=new WeakMap}return{has:e,get:t,remove:n,update:r,dispose:s}}function Z1(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function yh(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function xh(){let i=[],e=0,t=[],n=[],r=[];function s(){e=0,t.length=0,n.length=0,r.length=0}function o(u,p,f,x,v,y){let d=i[e];return d===void 0?(d={id:u.id,object:u,geometry:p,material:f,groupOrder:x,renderOrder:u.renderOrder,z:v,group:y},i[e]=d):(d.id=u.id,d.object=u,d.geometry=p,d.material=f,d.groupOrder=x,d.renderOrder=u.renderOrder,d.z=v,d.group=y),e++,d}function a(u,p,f,x,v,y){let d=o(u,p,f,x,v,y);f.transmission>0?n.push(d):f.transparent===!0?r.push(d):t.push(d)}function c(u,p,f,x,v,y){let d=o(u,p,f,x,v,y);f.transmission>0?n.unshift(d):f.transparent===!0?r.unshift(d):t.unshift(d)}function l(u,p){t.length>1&&t.sort(u||Z1),n.length>1&&n.sort(p||yh),r.length>1&&r.sort(p||yh)}function h(){for(let u=e,p=i.length;u<p;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:r,init:s,push:a,unshift:c,finish:h,sort:l}}function J1(){let i=new WeakMap;function e(n,r){let s=i.get(n),o;return s===void 0?(o=new xh,i.set(n,[o])):r>=s.length?(o=new xh,s.push(o)):o=s[r],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function $1(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new L,color:new Fe};break;case"SpotLight":t={position:new L,direction:new L,color:new Fe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new L,color:new Fe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new L,skyColor:new Fe,groundColor:new Fe};break;case"RectAreaLight":t={color:new Fe,position:new L,halfWidth:new L,halfHeight:new L};break}return i[e.id]=t,t}}}function K1(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var j1=0;function Q1(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function e3(i){let e=new $1,t=K1(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);let r=new L,s=new et,o=new et;function a(l){let h=0,u=0,p=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let f=0,x=0,v=0,y=0,d=0,_=0,g=0,m=0,w=0,E=0,I=0;l.sort(Q1);for(let M=0,S=l.length;M<S;M++){let C=l[M],D=C.color,N=C.intensity,z=C.distance,q=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=D.r*N,u+=D.g*N,p+=D.b*N;else if(C.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(C.sh.coefficients[G],N);I++}else if(C.isDirectionalLight){let G=e.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let se=C.shadow,Z=t.get(C);Z.shadowIntensity=se.intensity,Z.shadowBias=se.bias,Z.shadowNormalBias=se.normalBias,Z.shadowRadius=se.radius,Z.shadowMapSize=se.mapSize,n.directionalShadow[f]=Z,n.directionalShadowMap[f]=q,n.directionalShadowMatrix[f]=C.shadow.matrix,_++}n.directional[f]=G,f++}else if(C.isSpotLight){let G=e.get(C);G.position.setFromMatrixPosition(C.matrixWorld),G.color.copy(D).multiplyScalar(N),G.distance=z,G.coneCos=Math.cos(C.angle),G.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),G.decay=C.decay,n.spot[v]=G;let se=C.shadow;if(C.map&&(n.spotLightMap[w]=C.map,w++,se.updateMatrices(C),C.castShadow&&E++),n.spotLightMatrix[v]=se.matrix,C.castShadow){let Z=t.get(C);Z.shadowIntensity=se.intensity,Z.shadowBias=se.bias,Z.shadowNormalBias=se.normalBias,Z.shadowRadius=se.radius,Z.shadowMapSize=se.mapSize,n.spotShadow[v]=Z,n.spotShadowMap[v]=q,m++}v++}else if(C.isRectAreaLight){let G=e.get(C);G.color.copy(D).multiplyScalar(N),G.halfWidth.set(C.width*.5,0,0),G.halfHeight.set(0,C.height*.5,0),n.rectArea[y]=G,y++}else if(C.isPointLight){let G=e.get(C);if(G.color.copy(C.color).multiplyScalar(C.intensity),G.distance=C.distance,G.decay=C.decay,C.castShadow){let se=C.shadow,Z=t.get(C);Z.shadowIntensity=se.intensity,Z.shadowBias=se.bias,Z.shadowNormalBias=se.normalBias,Z.shadowRadius=se.radius,Z.shadowMapSize=se.mapSize,Z.shadowCameraNear=se.camera.near,Z.shadowCameraFar=se.camera.far,n.pointShadow[x]=Z,n.pointShadowMap[x]=q,n.pointShadowMatrix[x]=C.shadow.matrix,g++}n.point[x]=G,x++}else if(C.isHemisphereLight){let G=e.get(C);G.skyColor.copy(C.color).multiplyScalar(N),G.groundColor.copy(C.groundColor).multiplyScalar(N),n.hemi[d]=G,d++}}y>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Te.LTC_FLOAT_1,n.rectAreaLTC2=Te.LTC_FLOAT_2):(n.rectAreaLTC1=Te.LTC_HALF_1,n.rectAreaLTC2=Te.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=p;let T=n.hash;(T.directionalLength!==f||T.pointLength!==x||T.spotLength!==v||T.rectAreaLength!==y||T.hemiLength!==d||T.numDirectionalShadows!==_||T.numPointShadows!==g||T.numSpotShadows!==m||T.numSpotMaps!==w||T.numLightProbes!==I)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=y,n.point.length=x,n.hemi.length=d,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=g,n.pointShadowMap.length=g,n.spotShadow.length=m,n.spotShadowMap.length=m,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=g,n.spotLightMatrix.length=m+w-E,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=I,T.directionalLength=f,T.pointLength=x,T.spotLength=v,T.rectAreaLength=y,T.hemiLength=d,T.numDirectionalShadows=_,T.numPointShadows=g,T.numSpotShadows=m,T.numSpotMaps=w,T.numLightProbes=I,n.version=j1++)}function c(l,h){let u=0,p=0,f=0,x=0,v=0,y=h.matrixWorldInverse;for(let d=0,_=l.length;d<_;d++){let g=l[d];if(g.isDirectionalLight){let m=n.directional[u];m.direction.setFromMatrixPosition(g.matrixWorld),r.setFromMatrixPosition(g.target.matrixWorld),m.direction.sub(r),m.direction.transformDirection(y),u++}else if(g.isSpotLight){let m=n.spot[f];m.position.setFromMatrixPosition(g.matrixWorld),m.position.applyMatrix4(y),m.direction.setFromMatrixPosition(g.matrixWorld),r.setFromMatrixPosition(g.target.matrixWorld),m.direction.sub(r),m.direction.transformDirection(y),f++}else if(g.isRectAreaLight){let m=n.rectArea[x];m.position.setFromMatrixPosition(g.matrixWorld),m.position.applyMatrix4(y),o.identity(),s.copy(g.matrixWorld),s.premultiply(y),o.extractRotation(s),m.halfWidth.set(g.width*.5,0,0),m.halfHeight.set(0,g.height*.5,0),m.halfWidth.applyMatrix4(o),m.halfHeight.applyMatrix4(o),x++}else if(g.isPointLight){let m=n.point[p];m.position.setFromMatrixPosition(g.matrixWorld),m.position.applyMatrix4(y),p++}else if(g.isHemisphereLight){let m=n.hemi[v];m.direction.setFromMatrixPosition(g.matrixWorld),m.direction.transformDirection(y),v++}}}return{setup:a,setupView:c,state:n}}function _h(i){let e=new e3(i),t=[],n=[];function r(h){l.camera=h,t.length=0,n.length=0}function s(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:l,setupLights:a,setupLightsView:c,pushLight:s,pushShadow:o}}function t3(i){let e=new WeakMap;function t(r,s=0){let o=e.get(r),a;return o===void 0?(a=new _h(i),e.set(r,[a])):s>=o.length?(a=new _h(i),o.push(a)):a=o[s],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var n3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,i3=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function r3(i,e,t){let n=new zn,r=new ue,s=new ue,o=new ot,a=new so({depthPacking:Lc}),c=new oo,l={},h=t.maxTextureSize,u={[Sn]:Rt,[Rt]:Sn,[wt]:wt},p=new en({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ue},radius:{value:4}},vertexShader:n3,fragmentShader:i3}),f=p.clone();f.defines.HORIZONTAL_PASS=1;let x=new ct;x.setAttribute("position",new pt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new mt(x,p),y=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=u0;let d=this.type;this.render=function(E,I,T){if(y.enabled===!1||y.autoUpdate===!1&&y.needsUpdate===!1||E.length===0)return;let M=i.getRenderTarget(),S=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),D=i.state;D.setBlending(An),D.buffers.depth.getReversed()?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let N=d!==hn&&this.type===hn,z=d===hn&&this.type!==hn;for(let q=0,G=E.length;q<G;q++){let se=E[q],Z=se.shadow;if(Z===void 0){console.warn("THREE.WebGLShadowMap:",se,"has no shadow.");continue}if(Z.autoUpdate===!1&&Z.needsUpdate===!1)continue;r.copy(Z.mapSize);let de=Z.getFrameExtents();if(r.multiply(de),s.copy(Z.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/de.x),r.x=s.x*de.x,Z.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/de.y),r.y=s.y*de.y,Z.mapSize.y=s.y)),Z.map===null||N===!0||z===!0){let Ae=this.type!==hn?{minFilter:Lt,magFilter:Lt}:{};Z.map!==null&&Z.map.dispose(),Z.map=new on(r.x,r.y,Ae),Z.map.texture.name=se.name+".shadowMap",Z.camera.updateProjectionMatrix()}i.setRenderTarget(Z.map),i.clear();let xe=Z.getViewportCount();for(let Ae=0;Ae<xe;Ae++){let Ne=Z.getViewport(Ae);o.set(s.x*Ne.x,s.y*Ne.y,s.x*Ne.z,s.y*Ne.w),D.viewport(o),Z.updateMatrices(se,Ae),n=Z.getFrustum(),m(I,T,Z.camera,se,this.type)}Z.isPointLightShadow!==!0&&this.type===hn&&_(Z,T),Z.needsUpdate=!1}d=this.type,y.needsUpdate=!1,i.setRenderTarget(M,S,C)};function _(E,I){let T=e.update(v);p.defines.VSM_SAMPLES!==E.blurSamples&&(p.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,p.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new on(r.x,r.y)),p.uniforms.shadow_pass.value=E.map.texture,p.uniforms.resolution.value=E.mapSize,p.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(I,null,T,p,v,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(I,null,T,f,v,null)}function g(E,I,T,M){let S=null,C=T.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(C!==void 0)S=C;else if(S=T.isPointLight===!0?c:a,i.localClippingEnabled&&I.clipShadows===!0&&Array.isArray(I.clippingPlanes)&&I.clippingPlanes.length!==0||I.displacementMap&&I.displacementScale!==0||I.alphaMap&&I.alphaTest>0||I.map&&I.alphaTest>0||I.alphaToCoverage===!0){let D=S.uuid,N=I.uuid,z=l[D];z===void 0&&(z={},l[D]=z);let q=z[N];q===void 0&&(q=S.clone(),z[N]=q,I.addEventListener("dispose",w)),S=q}if(S.visible=I.visible,S.wireframe=I.wireframe,M===hn?S.side=I.shadowSide!==null?I.shadowSide:I.side:S.side=I.shadowSide!==null?I.shadowSide:u[I.side],S.alphaMap=I.alphaMap,S.alphaTest=I.alphaToCoverage===!0?.5:I.alphaTest,S.map=I.map,S.clipShadows=I.clipShadows,S.clippingPlanes=I.clippingPlanes,S.clipIntersection=I.clipIntersection,S.displacementMap=I.displacementMap,S.displacementScale=I.displacementScale,S.displacementBias=I.displacementBias,S.wireframeLinewidth=I.wireframeLinewidth,S.linewidth=I.linewidth,T.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let D=i.properties.get(S);D.light=T}return S}function m(E,I,T,M,S){if(E.visible===!1)return;if(E.layers.test(I.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&S===hn)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,E.matrixWorld);let N=e.update(E),z=E.material;if(Array.isArray(z)){let q=N.groups;for(let G=0,se=q.length;G<se;G++){let Z=q[G],de=z[Z.materialIndex];if(de&&de.visible){let xe=g(E,de,M,S);E.onBeforeShadow(i,E,I,T,N,xe,Z),i.renderBufferDirect(T,null,N,xe,E,Z),E.onAfterShadow(i,E,I,T,N,xe,Z)}}}else if(z.visible){let q=g(E,z,M,S);E.onBeforeShadow(i,E,I,T,N,q,null),i.renderBufferDirect(T,null,N,q,E,null),E.onAfterShadow(i,E,I,T,N,q,null)}}let D=E.children;for(let N=0,z=D.length;N<z;N++)m(D[N],I,T,M,S)}function w(E){E.target.removeEventListener("dispose",w);for(let T in l){let M=l[T],S=E.target.uuid;S in M&&(M[S].dispose(),delete M[S])}}}var s3={[xo]:_o,[vo]:So,[Mo]:wo,[Qn]:bo,[_o]:xo,[So]:vo,[wo]:Mo,[bo]:Qn};function o3(i,e){function t(){let F=!1,pe=new ot,we=null,Pe=new ot(0,0,0,0);return{setMask:function(me){we!==me&&!F&&(i.colorMask(me,me,me,me),we=me)},setLocked:function(me){F=me},setClear:function(me,le,Ue,qe,st){st===!0&&(me*=qe,le*=qe,Ue*=qe),pe.set(me,le,Ue,qe),Pe.equals(pe)===!1&&(i.clearColor(me,le,Ue,qe),Pe.copy(pe))},reset:function(){F=!1,we=null,Pe.set(-1,0,0,0)}}}function n(){let F=!1,pe=!1,we=null,Pe=null,me=null;return{setReversed:function(le){if(pe!==le){let Ue=e.get("EXT_clip_control");le?Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.ZERO_TO_ONE_EXT):Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.NEGATIVE_ONE_TO_ONE_EXT),pe=le;let qe=me;me=null,this.setClear(qe)}},getReversed:function(){return pe},setTest:function(le){le?fe(i.DEPTH_TEST):ee(i.DEPTH_TEST)},setMask:function(le){we!==le&&!F&&(i.depthMask(le),we=le)},setFunc:function(le){if(pe&&(le=s3[le]),Pe!==le){switch(le){case xo:i.depthFunc(i.NEVER);break;case _o:i.depthFunc(i.ALWAYS);break;case vo:i.depthFunc(i.LESS);break;case Qn:i.depthFunc(i.LEQUAL);break;case Mo:i.depthFunc(i.EQUAL);break;case bo:i.depthFunc(i.GEQUAL);break;case So:i.depthFunc(i.GREATER);break;case wo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Pe=le}},setLocked:function(le){F=le},setClear:function(le){me!==le&&(pe&&(le=1-le),i.clearDepth(le),me=le)},reset:function(){F=!1,we=null,Pe=null,me=null,pe=!1}}}function r(){let F=!1,pe=null,we=null,Pe=null,me=null,le=null,Ue=null,qe=null,st=null;return{setTest:function(Qe){F||(Qe?fe(i.STENCIL_TEST):ee(i.STENCIL_TEST))},setMask:function(Qe){pe!==Qe&&!F&&(i.stencilMask(Qe),pe=Qe)},setFunc:function(Qe,pn,rn){(we!==Qe||Pe!==pn||me!==rn)&&(i.stencilFunc(Qe,pn,rn),we=Qe,Pe=pn,me=rn)},setOp:function(Qe,pn,rn){(le!==Qe||Ue!==pn||qe!==rn)&&(i.stencilOp(Qe,pn,rn),le=Qe,Ue=pn,qe=rn)},setLocked:function(Qe){F=Qe},setClear:function(Qe){st!==Qe&&(i.clearStencil(Qe),st=Qe)},reset:function(){F=!1,pe=null,we=null,Pe=null,me=null,le=null,Ue=null,qe=null,st=null}}}let s=new t,o=new n,a=new r,c=new WeakMap,l=new WeakMap,h={},u={},p=new WeakMap,f=[],x=null,v=!1,y=null,d=null,_=null,g=null,m=null,w=null,E=null,I=new Fe(0,0,0),T=0,M=!1,S=null,C=null,D=null,N=null,z=null,q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,se=0,Z=i.getParameter(i.VERSION);Z.indexOf("WebGL")!==-1?(se=parseFloat(/^WebGL (\d)/.exec(Z)[1]),G=se>=1):Z.indexOf("OpenGL ES")!==-1&&(se=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),G=se>=2);let de=null,xe={},Ae=i.getParameter(i.SCISSOR_BOX),Ne=i.getParameter(i.VIEWPORT),Oe=new ot().fromArray(Ae),Xe=new ot().fromArray(Ne);function j(F,pe,we,Pe){let me=new Uint8Array(4),le=i.createTexture();i.bindTexture(F,le),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ue=0;Ue<we;Ue++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(pe,0,i.RGBA,1,1,Pe,0,i.RGBA,i.UNSIGNED_BYTE,me):i.texImage2D(pe+Ue,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,me);return le}let ge={};ge[i.TEXTURE_2D]=j(i.TEXTURE_2D,i.TEXTURE_2D,1),ge[i.TEXTURE_CUBE_MAP]=j(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ge[i.TEXTURE_2D_ARRAY]=j(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ge[i.TEXTURE_3D]=j(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),fe(i.DEPTH_TEST),o.setFunc(Qn),K(!1),W(h0),fe(i.CULL_FACE),H(An);function fe(F){h[F]!==!0&&(i.enable(F),h[F]=!0)}function ee(F){h[F]!==!1&&(i.disable(F),h[F]=!1)}function ce(F,pe){return u[F]!==pe?(i.bindFramebuffer(F,pe),u[F]=pe,F===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=pe),F===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=pe),!0):!1}function Me(F,pe){let we=f,Pe=!1;if(F){we=p.get(pe),we===void 0&&(we=[],p.set(pe,we));let me=F.textures;if(we.length!==me.length||we[0]!==i.COLOR_ATTACHMENT0){for(let le=0,Ue=me.length;le<Ue;le++)we[le]=i.COLOR_ATTACHMENT0+le;we.length=me.length,Pe=!0}}else we[0]!==i.BACK&&(we[0]=i.BACK,Pe=!0);Pe&&i.drawBuffers(we)}function Re(F){return x!==F?(i.useProgram(F),x=F,!0):!1}let be={[Bn]:i.FUNC_ADD,[rc]:i.FUNC_SUBTRACT,[sc]:i.FUNC_REVERSE_SUBTRACT};be[oc]=i.MIN,be[ac]=i.MAX;let P={[lc]:i.ZERO,[cc]:i.ONE,[hc]:i.SRC_COLOR,[Hs]:i.SRC_ALPHA,[gc]:i.SRC_ALPHA_SATURATE,[pc]:i.DST_COLOR,[dc]:i.DST_ALPHA,[uc]:i.ONE_MINUS_SRC_COLOR,[Gs]:i.ONE_MINUS_SRC_ALPHA,[mc]:i.ONE_MINUS_DST_COLOR,[fc]:i.ONE_MINUS_DST_ALPHA,[yc]:i.CONSTANT_COLOR,[xc]:i.ONE_MINUS_CONSTANT_COLOR,[_c]:i.CONSTANT_ALPHA,[vc]:i.ONE_MINUS_CONSTANT_ALPHA};function H(F,pe,we,Pe,me,le,Ue,qe,st,Qe){if(F===An){v===!0&&(ee(i.BLEND),v=!1);return}if(v===!1&&(fe(i.BLEND),v=!0),F!==ic){if(F!==y||Qe!==M){if((d!==Bn||m!==Bn)&&(i.blendEquation(i.FUNC_ADD),d=Bn,m=Bn),Qe)switch(F){case jn:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case jr:i.blendFunc(i.ONE,i.ONE);break;case d0:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case f0:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case jn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case jr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case d0:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case f0:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}_=null,g=null,w=null,E=null,I.set(0,0,0),T=0,y=F,M=Qe}return}me=me||pe,le=le||we,Ue=Ue||Pe,(pe!==d||me!==m)&&(i.blendEquationSeparate(be[pe],be[me]),d=pe,m=me),(we!==_||Pe!==g||le!==w||Ue!==E)&&(i.blendFuncSeparate(P[we],P[Pe],P[le],P[Ue]),_=we,g=Pe,w=le,E=Ue),(qe.equals(I)===!1||st!==T)&&(i.blendColor(qe.r,qe.g,qe.b,st),I.copy(qe),T=st),y=F,M=!1}function O(F,pe){F.side===wt?ee(i.CULL_FACE):fe(i.CULL_FACE);let we=F.side===Rt;pe&&(we=!we),K(we),F.blending===jn&&F.transparent===!1?H(An):H(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),o.setFunc(F.depthFunc),o.setTest(F.depthTest),o.setMask(F.depthWrite),s.setMask(F.colorWrite);let Pe=F.stencilWrite;a.setTest(Pe),Pe&&(a.setMask(F.stencilWriteMask),a.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),a.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Y(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?fe(i.SAMPLE_ALPHA_TO_COVERAGE):ee(i.SAMPLE_ALPHA_TO_COVERAGE)}function K(F){S!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),S=F)}function W(F){F!==ec?(fe(i.CULL_FACE),F!==C&&(F===h0?i.cullFace(i.BACK):F===tc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ee(i.CULL_FACE),C=F}function ne(F){F!==D&&(G&&i.lineWidth(F),D=F)}function Y(F,pe,we){F?(fe(i.POLYGON_OFFSET_FILL),(N!==pe||z!==we)&&(i.polygonOffset(pe,we),N=pe,z=we)):ee(i.POLYGON_OFFSET_FILL)}function re(F){F?fe(i.SCISSOR_TEST):ee(i.SCISSOR_TEST)}function _e(F){F===void 0&&(F=i.TEXTURE0+q-1),de!==F&&(i.activeTexture(F),de=F)}function he(F,pe,we){we===void 0&&(de===null?we=i.TEXTURE0+q-1:we=de);let Pe=xe[we];Pe===void 0&&(Pe={type:void 0,texture:void 0},xe[we]=Pe),(Pe.type!==F||Pe.texture!==pe)&&(de!==we&&(i.activeTexture(we),de=we),i.bindTexture(F,pe||ge[F]),Pe.type=F,Pe.texture=pe)}function A(){let F=xe[de];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function b(){try{i.compressedTexImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function U(){try{i.compressedTexImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function B(){try{i.texSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Q(){try{i.texSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function X(){try{i.compressedTexSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function oe(){try{i.compressedTexSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function te(){try{i.texStorage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ie(){try{i.texStorage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Se(){try{i.texImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ae(){try{i.texImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ve(F){Oe.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),Oe.copy(F))}function ze(F){Xe.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),Xe.copy(F))}function Le(F,pe){let we=l.get(pe);we===void 0&&(we=new WeakMap,l.set(pe,we));let Pe=we.get(F);Pe===void 0&&(Pe=i.getUniformBlockIndex(pe,F.name),we.set(F,Pe))}function Ee(F,pe){let Pe=l.get(pe).get(F);c.get(pe)!==Pe&&(i.uniformBlockBinding(pe,Pe,F.__bindingPointIndex),c.set(pe,Pe))}function Ge(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},de=null,xe={},u={},p=new WeakMap,f=[],x=null,v=!1,y=null,d=null,_=null,g=null,m=null,w=null,E=null,I=new Fe(0,0,0),T=0,M=!1,S=null,C=null,D=null,N=null,z=null,Oe.set(0,0,i.canvas.width,i.canvas.height),Xe.set(0,0,i.canvas.width,i.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:fe,disable:ee,bindFramebuffer:ce,drawBuffers:Me,useProgram:Re,setBlending:H,setMaterial:O,setFlipSided:K,setCullFace:W,setLineWidth:ne,setPolygonOffset:Y,setScissorTest:re,activeTexture:_e,bindTexture:he,unbindTexture:A,compressedTexImage2D:b,compressedTexImage3D:U,texImage2D:Se,texImage3D:ae,updateUBOMapping:Le,uniformBlockBinding:Ee,texStorage2D:te,texStorage3D:ie,texSubImage2D:B,texSubImage3D:Q,compressedTexSubImage2D:X,compressedTexSubImage3D:oe,scissor:ve,viewport:ze,reset:Ge}}function a3(i,e,t,n,r,s,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new ue,h=new WeakMap,u,p=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(A,b){return f?new OffscreenCanvas(A,b):vr("canvas")}function v(A,b,U){let B=1,Q=he(A);if((Q.width>U||Q.height>U)&&(B=U/Math.max(Q.width,Q.height)),B<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let X=Math.floor(B*Q.width),oe=Math.floor(B*Q.height);u===void 0&&(u=x(X,oe));let te=b?x(X,oe):u;return te.width=X,te.height=oe,te.getContext("2d").drawImage(A,0,0,X,oe),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+X+"x"+oe+")."),te}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),A;return A}function y(A){return A.generateMipmaps}function d(A){i.generateMipmap(A)}function _(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function g(A,b,U,B,Q=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let X=b;if(b===i.RED&&(U===i.FLOAT&&(X=i.R32F),U===i.HALF_FLOAT&&(X=i.R16F),U===i.UNSIGNED_BYTE&&(X=i.R8)),b===i.RED_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.R8UI),U===i.UNSIGNED_SHORT&&(X=i.R16UI),U===i.UNSIGNED_INT&&(X=i.R32UI),U===i.BYTE&&(X=i.R8I),U===i.SHORT&&(X=i.R16I),U===i.INT&&(X=i.R32I)),b===i.RG&&(U===i.FLOAT&&(X=i.RG32F),U===i.HALF_FLOAT&&(X=i.RG16F),U===i.UNSIGNED_BYTE&&(X=i.RG8)),b===i.RG_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RG8UI),U===i.UNSIGNED_SHORT&&(X=i.RG16UI),U===i.UNSIGNED_INT&&(X=i.RG32UI),U===i.BYTE&&(X=i.RG8I),U===i.SHORT&&(X=i.RG16I),U===i.INT&&(X=i.RG32I)),b===i.RGB_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGB8UI),U===i.UNSIGNED_SHORT&&(X=i.RGB16UI),U===i.UNSIGNED_INT&&(X=i.RGB32UI),U===i.BYTE&&(X=i.RGB8I),U===i.SHORT&&(X=i.RGB16I),U===i.INT&&(X=i.RGB32I)),b===i.RGBA_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGBA8UI),U===i.UNSIGNED_SHORT&&(X=i.RGBA16UI),U===i.UNSIGNED_INT&&(X=i.RGBA32UI),U===i.BYTE&&(X=i.RGBA8I),U===i.SHORT&&(X=i.RGBA16I),U===i.INT&&(X=i.RGBA32I)),b===i.RGB&&U===i.UNSIGNED_INT_5_9_9_9_REV&&(X=i.RGB9_E5),b===i.RGBA){let oe=Q?xr:Ke.getTransfer(B);U===i.FLOAT&&(X=i.RGBA32F),U===i.HALF_FLOAT&&(X=i.RGBA16F),U===i.UNSIGNED_BYTE&&(X=oe===nt?i.SRGB8_ALPHA8:i.RGBA8),U===i.UNSIGNED_SHORT_4_4_4_4&&(X=i.RGBA4),U===i.UNSIGNED_SHORT_5_5_5_1&&(X=i.RGB5_A1)}return(X===i.R16F||X===i.R32F||X===i.RG16F||X===i.RG32F||X===i.RGBA16F||X===i.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function m(A,b){let U;return A?b===null||b===Hn||b===$i?U=i.DEPTH24_STENCIL8:b===dn?U=i.DEPTH32F_STENCIL8:b===Zi&&(U=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Hn||b===$i?U=i.DEPTH_COMPONENT24:b===dn?U=i.DEPTH_COMPONENT32F:b===Zi&&(U=i.DEPTH_COMPONENT16),U}function w(A,b){return y(A)===!0||A.isFramebufferTexture&&A.minFilter!==Lt&&A.minFilter!==Bt?Math.log2(Math.max(b.width,b.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?b.mipmaps.length:1}function E(A){let b=A.target;b.removeEventListener("dispose",E),T(b),b.isVideoTexture&&h.delete(b)}function I(A){let b=A.target;b.removeEventListener("dispose",I),S(b)}function T(A){let b=n.get(A);if(b.__webglInit===void 0)return;let U=A.source,B=p.get(U);if(B){let Q=B[b.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&M(A),Object.keys(B).length===0&&p.delete(U)}n.remove(A)}function M(A){let b=n.get(A);i.deleteTexture(b.__webglTexture);let U=A.source,B=p.get(U);delete B[b.__cacheKey],o.memory.textures--}function S(A){let b=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let B=0;B<6;B++){if(Array.isArray(b.__webglFramebuffer[B]))for(let Q=0;Q<b.__webglFramebuffer[B].length;Q++)i.deleteFramebuffer(b.__webglFramebuffer[B][Q]);else i.deleteFramebuffer(b.__webglFramebuffer[B]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[B])}else{if(Array.isArray(b.__webglFramebuffer))for(let B=0;B<b.__webglFramebuffer.length;B++)i.deleteFramebuffer(b.__webglFramebuffer[B]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let B=0;B<b.__webglColorRenderbuffer.length;B++)b.__webglColorRenderbuffer[B]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[B]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let U=A.textures;for(let B=0,Q=U.length;B<Q;B++){let X=n.get(U[B]);X.__webglTexture&&(i.deleteTexture(X.__webglTexture),o.memory.textures--),n.remove(U[B])}n.remove(A)}let C=0;function D(){C=0}function N(){let A=C;return A>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+r.maxTextures),C+=1,A}function z(A){let b=[];return b.push(A.wrapS),b.push(A.wrapT),b.push(A.wrapR||0),b.push(A.magFilter),b.push(A.minFilter),b.push(A.anisotropy),b.push(A.internalFormat),b.push(A.format),b.push(A.type),b.push(A.generateMipmaps),b.push(A.premultiplyAlpha),b.push(A.flipY),b.push(A.unpackAlignment),b.push(A.colorSpace),b.join()}function q(A,b){let U=n.get(A);if(A.isVideoTexture&&re(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&U.__version!==A.version){let B=A.image;if(B===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(B.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ge(U,A,b);return}}else A.isExternalTexture&&(U.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,U.__webglTexture,i.TEXTURE0+b)}function G(A,b){let U=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&U.__version!==A.version){ge(U,A,b);return}t.bindTexture(i.TEXTURE_2D_ARRAY,U.__webglTexture,i.TEXTURE0+b)}function se(A,b){let U=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&U.__version!==A.version){ge(U,A,b);return}t.bindTexture(i.TEXTURE_3D,U.__webglTexture,i.TEXTURE0+b)}function Z(A,b){let U=n.get(A);if(A.version>0&&U.__version!==A.version){fe(U,A,b);return}t.bindTexture(i.TEXTURE_CUBE_MAP,U.__webglTexture,i.TEXTURE0+b)}let de={[Ws]:i.REPEAT,[On]:i.CLAMP_TO_EDGE,[Xs]:i.MIRRORED_REPEAT},xe={[Lt]:i.NEAREST,[Ic]:i.NEAREST_MIPMAP_NEAREST,[es]:i.NEAREST_MIPMAP_LINEAR,[Bt]:i.LINEAR,[Co]:i.LINEAR_MIPMAP_NEAREST,[un]:i.LINEAR_MIPMAP_LINEAR},Ae={[Uc]:i.NEVER,[kc]:i.ALWAYS,[Nc]:i.LESS,[S0]:i.LEQUAL,[Fc]:i.EQUAL,[zc]:i.GEQUAL,[Oc]:i.GREATER,[Bc]:i.NOTEQUAL};function Ne(A,b){if(b.type===dn&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===Bt||b.magFilter===Co||b.magFilter===es||b.magFilter===un||b.minFilter===Bt||b.minFilter===Co||b.minFilter===es||b.minFilter===un)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,de[b.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,de[b.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,de[b.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,xe[b.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,xe[b.minFilter]),b.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Ae[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Lt||b.minFilter!==es&&b.minFilter!==un||b.type===dn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let U=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function Oe(A,b){let U=!1;A.__webglInit===void 0&&(A.__webglInit=!0,b.addEventListener("dispose",E));let B=b.source,Q=p.get(B);Q===void 0&&(Q={},p.set(B,Q));let X=z(b);if(X!==A.__cacheKey){Q[X]===void 0&&(Q[X]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,U=!0),Q[X].usedTimes++;let oe=Q[A.__cacheKey];oe!==void 0&&(Q[A.__cacheKey].usedTimes--,oe.usedTimes===0&&M(b)),A.__cacheKey=X,A.__webglTexture=Q[X].texture}return U}function Xe(A,b,U){return Math.floor(Math.floor(A/U)/b)}function j(A,b,U,B){let X=A.updateRanges;if(X.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,U,B,b.data);else{X.sort((ae,ve)=>ae.start-ve.start);let oe=0;for(let ae=1;ae<X.length;ae++){let ve=X[oe],ze=X[ae],Le=ve.start+ve.count,Ee=Xe(ze.start,b.width,4),Ge=Xe(ve.start,b.width,4);ze.start<=Le+1&&Ee===Ge&&Xe(ze.start+ze.count-1,b.width,4)===Ee?ve.count=Math.max(ve.count,ze.start+ze.count-ve.start):(++oe,X[oe]=ze)}X.length=oe+1;let te=i.getParameter(i.UNPACK_ROW_LENGTH),ie=i.getParameter(i.UNPACK_SKIP_PIXELS),Se=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let ae=0,ve=X.length;ae<ve;ae++){let ze=X[ae],Le=Math.floor(ze.start/4),Ee=Math.ceil(ze.count/4),Ge=Le%b.width,F=Math.floor(Le/b.width),pe=Ee,we=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ge),i.pixelStorei(i.UNPACK_SKIP_ROWS,F),t.texSubImage2D(i.TEXTURE_2D,0,Ge,F,pe,we,U,B,b.data)}A.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,te),i.pixelStorei(i.UNPACK_SKIP_PIXELS,ie),i.pixelStorei(i.UNPACK_SKIP_ROWS,Se)}}function ge(A,b,U){let B=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(B=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(B=i.TEXTURE_3D);let Q=Oe(A,b),X=b.source;t.bindTexture(B,A.__webglTexture,i.TEXTURE0+U);let oe=n.get(X);if(X.version!==oe.__version||Q===!0){t.activeTexture(i.TEXTURE0+U);let te=Ke.getPrimaries(Ke.workingColorSpace),ie=b.colorSpace===Rn?null:Ke.getPrimaries(b.colorSpace),Se=b.colorSpace===Rn||te===ie?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Se);let ae=v(b.image,!1,r.maxTextureSize);ae=_e(b,ae);let ve=s.convert(b.format,b.colorSpace),ze=s.convert(b.type),Le=g(b.internalFormat,ve,ze,b.colorSpace,b.isVideoTexture);Ne(B,b);let Ee,Ge=b.mipmaps,F=b.isVideoTexture!==!0,pe=oe.__version===void 0||Q===!0,we=X.dataReady,Pe=w(b,ae);if(b.isDepthTexture)Le=m(b.format===Ki,b.type),pe&&(F?t.texStorage2D(i.TEXTURE_2D,1,Le,ae.width,ae.height):t.texImage2D(i.TEXTURE_2D,0,Le,ae.width,ae.height,0,ve,ze,null));else if(b.isDataTexture)if(Ge.length>0){F&&pe&&t.texStorage2D(i.TEXTURE_2D,Pe,Le,Ge[0].width,Ge[0].height);for(let me=0,le=Ge.length;me<le;me++)Ee=Ge[me],F?we&&t.texSubImage2D(i.TEXTURE_2D,me,0,0,Ee.width,Ee.height,ve,ze,Ee.data):t.texImage2D(i.TEXTURE_2D,me,Le,Ee.width,Ee.height,0,ve,ze,Ee.data);b.generateMipmaps=!1}else F?(pe&&t.texStorage2D(i.TEXTURE_2D,Pe,Le,ae.width,ae.height),we&&j(b,ae,ve,ze)):t.texImage2D(i.TEXTURE_2D,0,Le,ae.width,ae.height,0,ve,ze,ae.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){F&&pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Pe,Le,Ge[0].width,Ge[0].height,ae.depth);for(let me=0,le=Ge.length;me<le;me++)if(Ee=Ge[me],b.format!==Yt)if(ve!==null)if(F){if(we)if(b.layerUpdates.size>0){let Ue=P0(Ee.width,Ee.height,b.format,b.type);for(let qe of b.layerUpdates){let st=Ee.data.subarray(qe*Ue/Ee.data.BYTES_PER_ELEMENT,(qe+1)*Ue/Ee.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,me,0,0,qe,Ee.width,Ee.height,1,ve,st)}b.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,me,0,0,0,Ee.width,Ee.height,ae.depth,ve,Ee.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,me,Le,Ee.width,Ee.height,ae.depth,0,Ee.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else F?we&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,me,0,0,0,Ee.width,Ee.height,ae.depth,ve,ze,Ee.data):t.texImage3D(i.TEXTURE_2D_ARRAY,me,Le,Ee.width,Ee.height,ae.depth,0,ve,ze,Ee.data)}else{F&&pe&&t.texStorage2D(i.TEXTURE_2D,Pe,Le,Ge[0].width,Ge[0].height);for(let me=0,le=Ge.length;me<le;me++)Ee=Ge[me],b.format!==Yt?ve!==null?F?we&&t.compressedTexSubImage2D(i.TEXTURE_2D,me,0,0,Ee.width,Ee.height,ve,Ee.data):t.compressedTexImage2D(i.TEXTURE_2D,me,Le,Ee.width,Ee.height,0,Ee.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):F?we&&t.texSubImage2D(i.TEXTURE_2D,me,0,0,Ee.width,Ee.height,ve,ze,Ee.data):t.texImage2D(i.TEXTURE_2D,me,Le,Ee.width,Ee.height,0,ve,ze,Ee.data)}else if(b.isDataArrayTexture)if(F){if(pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Pe,Le,ae.width,ae.height,ae.depth),we)if(b.layerUpdates.size>0){let me=P0(ae.width,ae.height,b.format,b.type);for(let le of b.layerUpdates){let Ue=ae.data.subarray(le*me/ae.data.BYTES_PER_ELEMENT,(le+1)*me/ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,le,ae.width,ae.height,1,ve,ze,Ue)}b.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ae.width,ae.height,ae.depth,ve,ze,ae.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Le,ae.width,ae.height,ae.depth,0,ve,ze,ae.data);else if(b.isData3DTexture)F?(pe&&t.texStorage3D(i.TEXTURE_3D,Pe,Le,ae.width,ae.height,ae.depth),we&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ae.width,ae.height,ae.depth,ve,ze,ae.data)):t.texImage3D(i.TEXTURE_3D,0,Le,ae.width,ae.height,ae.depth,0,ve,ze,ae.data);else if(b.isFramebufferTexture){if(pe)if(F)t.texStorage2D(i.TEXTURE_2D,Pe,Le,ae.width,ae.height);else{let me=ae.width,le=ae.height;for(let Ue=0;Ue<Pe;Ue++)t.texImage2D(i.TEXTURE_2D,Ue,Le,me,le,0,ve,ze,null),me>>=1,le>>=1}}else if(Ge.length>0){if(F&&pe){let me=he(Ge[0]);t.texStorage2D(i.TEXTURE_2D,Pe,Le,me.width,me.height)}for(let me=0,le=Ge.length;me<le;me++)Ee=Ge[me],F?we&&t.texSubImage2D(i.TEXTURE_2D,me,0,0,ve,ze,Ee):t.texImage2D(i.TEXTURE_2D,me,Le,ve,ze,Ee);b.generateMipmaps=!1}else if(F){if(pe){let me=he(ae);t.texStorage2D(i.TEXTURE_2D,Pe,Le,me.width,me.height)}we&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ve,ze,ae)}else t.texImage2D(i.TEXTURE_2D,0,Le,ve,ze,ae);y(b)&&d(B),oe.__version=X.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function fe(A,b,U){if(b.image.length!==6)return;let B=Oe(A,b),Q=b.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+U);let X=n.get(Q);if(Q.version!==X.__version||B===!0){t.activeTexture(i.TEXTURE0+U);let oe=Ke.getPrimaries(Ke.workingColorSpace),te=b.colorSpace===Rn?null:Ke.getPrimaries(b.colorSpace),ie=b.colorSpace===Rn||oe===te?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ie);let Se=b.isCompressedTexture||b.image[0].isCompressedTexture,ae=b.image[0]&&b.image[0].isDataTexture,ve=[];for(let le=0;le<6;le++)!Se&&!ae?ve[le]=v(b.image[le],!0,r.maxCubemapSize):ve[le]=ae?b.image[le].image:b.image[le],ve[le]=_e(b,ve[le]);let ze=ve[0],Le=s.convert(b.format,b.colorSpace),Ee=s.convert(b.type),Ge=g(b.internalFormat,Le,Ee,b.colorSpace),F=b.isVideoTexture!==!0,pe=X.__version===void 0||B===!0,we=Q.dataReady,Pe=w(b,ze);Ne(i.TEXTURE_CUBE_MAP,b);let me;if(Se){F&&pe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Pe,Ge,ze.width,ze.height);for(let le=0;le<6;le++){me=ve[le].mipmaps;for(let Ue=0;Ue<me.length;Ue++){let qe=me[Ue];b.format!==Yt?Le!==null?F?we&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Ue,0,0,qe.width,qe.height,Le,qe.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Ue,Ge,qe.width,qe.height,0,qe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?we&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Ue,0,0,qe.width,qe.height,Le,Ee,qe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Ue,Ge,qe.width,qe.height,0,Le,Ee,qe.data)}}}else{if(me=b.mipmaps,F&&pe){me.length>0&&Pe++;let le=he(ve[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Pe,Ge,le.width,le.height)}for(let le=0;le<6;le++)if(ae){F?we&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,ve[le].width,ve[le].height,Le,Ee,ve[le].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,Ge,ve[le].width,ve[le].height,0,Le,Ee,ve[le].data);for(let Ue=0;Ue<me.length;Ue++){let st=me[Ue].image[le].image;F?we&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Ue+1,0,0,st.width,st.height,Le,Ee,st.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Ue+1,Ge,st.width,st.height,0,Le,Ee,st.data)}}else{F?we&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,Le,Ee,ve[le]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,Ge,Le,Ee,ve[le]);for(let Ue=0;Ue<me.length;Ue++){let qe=me[Ue];F?we&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Ue+1,0,0,Le,Ee,qe.image[le]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+le,Ue+1,Ge,Le,Ee,qe.image[le])}}}y(b)&&d(i.TEXTURE_CUBE_MAP),X.__version=Q.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function ee(A,b,U,B,Q,X){let oe=s.convert(U.format,U.colorSpace),te=s.convert(U.type),ie=g(U.internalFormat,oe,te,U.colorSpace),Se=n.get(b),ae=n.get(U);if(ae.__renderTarget=b,!Se.__hasExternalTextures){let ve=Math.max(1,b.width>>X),ze=Math.max(1,b.height>>X);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,X,ie,ve,ze,b.depth,0,oe,te,null):t.texImage2D(Q,X,ie,ve,ze,0,oe,te,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),Y(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,B,Q,ae.__webglTexture,0,ne(b)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,B,Q,ae.__webglTexture,X),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ce(A,b,U){if(i.bindRenderbuffer(i.RENDERBUFFER,A),b.depthBuffer){let B=b.depthTexture,Q=B&&B.isDepthTexture?B.type:null,X=m(b.stencilBuffer,Q),oe=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,te=ne(b);Y(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,te,X,b.width,b.height):U?i.renderbufferStorageMultisample(i.RENDERBUFFER,te,X,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,X,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,oe,i.RENDERBUFFER,A)}else{let B=b.textures;for(let Q=0;Q<B.length;Q++){let X=B[Q],oe=s.convert(X.format,X.colorSpace),te=s.convert(X.type),ie=g(X.internalFormat,oe,te,X.colorSpace),Se=ne(b);U&&Y(b)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Se,ie,b.width,b.height):Y(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Se,ie,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,ie,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Me(A,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let B=n.get(b.depthTexture);B.__renderTarget=b,(!B.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),q(b.depthTexture,0);let Q=B.__webglTexture,X=ne(b);if(b.depthTexture.format===Fi)Y(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0);else if(b.depthTexture.format===Ki)Y(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Re(A){let b=n.get(A),U=A.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==A.depthTexture){let B=A.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),B){let Q=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,B.removeEventListener("dispose",Q)};B.addEventListener("dispose",Q),b.__depthDisposeCallback=Q}b.__boundDepthTexture=B}if(A.depthTexture&&!b.__autoAllocateDepthBuffer){if(U)throw new Error("target.depthTexture not supported in Cube render targets");let B=A.texture.mipmaps;B&&B.length>0?Me(b.__webglFramebuffer[0],A):Me(b.__webglFramebuffer,A)}else if(U){b.__webglDepthbuffer=[];for(let B=0;B<6;B++)if(t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[B]),b.__webglDepthbuffer[B]===void 0)b.__webglDepthbuffer[B]=i.createRenderbuffer(),ce(b.__webglDepthbuffer[B],A,!1);else{let Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=b.__webglDepthbuffer[B];i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,X)}}else{let B=A.texture.mipmaps;if(B&&B.length>0?t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),ce(b.__webglDepthbuffer,A,!1);else{let Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,X)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function be(A,b,U){let B=n.get(A);b!==void 0&&ee(B.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),U!==void 0&&Re(A)}function P(A){let b=A.texture,U=n.get(A),B=n.get(b);A.addEventListener("dispose",I);let Q=A.textures,X=A.isWebGLCubeRenderTarget===!0,oe=Q.length>1;if(oe||(B.__webglTexture===void 0&&(B.__webglTexture=i.createTexture()),B.__version=b.version,o.memory.textures++),X){U.__webglFramebuffer=[];for(let te=0;te<6;te++)if(b.mipmaps&&b.mipmaps.length>0){U.__webglFramebuffer[te]=[];for(let ie=0;ie<b.mipmaps.length;ie++)U.__webglFramebuffer[te][ie]=i.createFramebuffer()}else U.__webglFramebuffer[te]=i.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){U.__webglFramebuffer=[];for(let te=0;te<b.mipmaps.length;te++)U.__webglFramebuffer[te]=i.createFramebuffer()}else U.__webglFramebuffer=i.createFramebuffer();if(oe)for(let te=0,ie=Q.length;te<ie;te++){let Se=n.get(Q[te]);Se.__webglTexture===void 0&&(Se.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&Y(A)===!1){U.__webglMultisampledFramebuffer=i.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let te=0;te<Q.length;te++){let ie=Q[te];U.__webglColorRenderbuffer[te]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,U.__webglColorRenderbuffer[te]);let Se=s.convert(ie.format,ie.colorSpace),ae=s.convert(ie.type),ve=g(ie.internalFormat,Se,ae,ie.colorSpace,A.isXRRenderTarget===!0),ze=ne(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,ze,ve,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.RENDERBUFFER,U.__webglColorRenderbuffer[te])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(U.__webglDepthRenderbuffer=i.createRenderbuffer(),ce(U.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(X){t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture),Ne(i.TEXTURE_CUBE_MAP,b);for(let te=0;te<6;te++)if(b.mipmaps&&b.mipmaps.length>0)for(let ie=0;ie<b.mipmaps.length;ie++)ee(U.__webglFramebuffer[te][ie],A,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+te,ie);else ee(U.__webglFramebuffer[te],A,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0);y(b)&&d(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(oe){for(let te=0,ie=Q.length;te<ie;te++){let Se=Q[te],ae=n.get(Se),ve=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ve=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ve,ae.__webglTexture),Ne(ve,Se),ee(U.__webglFramebuffer,A,Se,i.COLOR_ATTACHMENT0+te,ve,0),y(Se)&&d(ve)}t.unbindTexture()}else{let te=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(te=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(te,B.__webglTexture),Ne(te,b),b.mipmaps&&b.mipmaps.length>0)for(let ie=0;ie<b.mipmaps.length;ie++)ee(U.__webglFramebuffer[ie],A,b,i.COLOR_ATTACHMENT0,te,ie);else ee(U.__webglFramebuffer,A,b,i.COLOR_ATTACHMENT0,te,0);y(b)&&d(te),t.unbindTexture()}A.depthBuffer&&Re(A)}function H(A){let b=A.textures;for(let U=0,B=b.length;U<B;U++){let Q=b[U];if(y(Q)){let X=_(A),oe=n.get(Q).__webglTexture;t.bindTexture(X,oe),d(X),t.unbindTexture()}}}let O=[],K=[];function W(A){if(A.samples>0){if(Y(A)===!1){let b=A.textures,U=A.width,B=A.height,Q=i.COLOR_BUFFER_BIT,X=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,oe=n.get(A),te=b.length>1;if(te)for(let Se=0;Se<b.length;Se++)t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,oe.__webglMultisampledFramebuffer);let ie=A.texture.mipmaps;ie&&ie.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,oe.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,oe.__webglFramebuffer);for(let Se=0;Se<b.length;Se++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),te){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,oe.__webglColorRenderbuffer[Se]);let ae=n.get(b[Se]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ae,0)}i.blitFramebuffer(0,0,U,B,0,0,U,B,Q,i.NEAREST),c===!0&&(O.length=0,K.length=0,O.push(i.COLOR_ATTACHMENT0+Se),A.depthBuffer&&A.resolveDepthBuffer===!1&&(O.push(X),K.push(X),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,K)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,O))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),te)for(let Se=0;Se<b.length;Se++){t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,oe.__webglColorRenderbuffer[Se]);let ae=n.get(b[Se]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,oe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,ae,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,oe.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&c){let b=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function ne(A){return Math.min(r.maxSamples,A.samples)}function Y(A){let b=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function re(A){let b=o.render.frame;h.get(A)!==b&&(h.set(A,b),A.update())}function _e(A,b){let U=A.colorSpace,B=A.format,Q=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||U!==ei&&U!==Rn&&(Ke.getTransfer(U)===nt?(B!==Yt||Q!==tn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",U)),b}function he(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(l.width=A.naturalWidth||A.width,l.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(l.width=A.displayWidth,l.height=A.displayHeight):(l.width=A.width,l.height=A.height),l}this.allocateTextureUnit=N,this.resetTextureUnits=D,this.setTexture2D=q,this.setTexture2DArray=G,this.setTexture3D=se,this.setTextureCube=Z,this.rebindTextures=be,this.setupRenderTarget=P,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=W,this.setupDepthRenderbuffer=Re,this.setupFrameBufferTexture=ee,this.useMultisampledRTT=Y}function l3(i,e){function t(n,r=Rn){let s,o=Ke.getTransfer(r);if(n===tn)return i.UNSIGNED_BYTE;if(n===Io)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Po)return i.UNSIGNED_SHORT_5_5_5_1;if(n===y0)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===m0)return i.BYTE;if(n===g0)return i.SHORT;if(n===Zi)return i.UNSIGNED_SHORT;if(n===Ro)return i.INT;if(n===Hn)return i.UNSIGNED_INT;if(n===dn)return i.FLOAT;if(n===Ji)return i.HALF_FLOAT;if(n===x0)return i.ALPHA;if(n===_0)return i.RGB;if(n===Yt)return i.RGBA;if(n===Fi)return i.DEPTH_COMPONENT;if(n===Ki)return i.DEPTH_STENCIL;if(n===v0)return i.RED;if(n===Lo)return i.RED_INTEGER;if(n===M0)return i.RG;if(n===Do)return i.RG_INTEGER;if(n===Uo)return i.RGBA_INTEGER;if(n===ts||n===ns||n===is||n===rs)if(o===nt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===ts)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ns)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===is)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===rs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===ts)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ns)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===is)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===rs)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===No||n===Fo||n===Oo||n===Bo)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===No)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Fo)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Oo)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Bo)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===zo||n===ko||n===Vo)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===zo||n===ko)return o===nt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===Vo)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ho||n===Go||n===Wo||n===Xo||n===qo||n===Yo||n===Zo||n===Jo||n===$o||n===Ko||n===jo||n===Qo||n===ea||n===ta)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Ho)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Go)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Wo)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Xo)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===qo)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Yo)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Zo)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Jo)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===$o)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ko)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===jo)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Qo)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ea)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ta)return o===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ss||n===na||n===ia)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===ss)return o===nt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===na)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ia)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===b0||n===ra||n===sa||n===oa)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===ss)return s.COMPRESSED_RED_RGTC1_EXT;if(n===ra)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===sa)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===oa)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===$i?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var da=class extends Ct{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}},c3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,h3=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,W0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new da(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new en({vertexShader:c3,fragmentShader:h3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new mt(new oi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},X0=class extends wn{constructor(e,t){super();let n=this,r=null,s=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,p=null,f=null,x=null,v=new W0,y={},d=t.getContextAttributes(),_=null,g=null,m=[],w=[],E=new ue,I=null,T=new Pt;T.viewport=new ot;let M=new Pt;M.viewport=new ot;let S=[T,M],C=new yo,D=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let ge=m[j];return ge===void 0&&(ge=new Vi,m[j]=ge),ge.getTargetRaySpace()},this.getControllerGrip=function(j){let ge=m[j];return ge===void 0&&(ge=new Vi,m[j]=ge),ge.getGripSpace()},this.getHand=function(j){let ge=m[j];return ge===void 0&&(ge=new Vi,m[j]=ge),ge.getHandSpace()};function z(j){let ge=w.indexOf(j.inputSource);if(ge===-1)return;let fe=m[ge];fe!==void 0&&(fe.update(j.inputSource,j.frame,l||o),fe.dispatchEvent({type:j.type,data:j.inputSource}))}function q(){r.removeEventListener("select",z),r.removeEventListener("selectstart",z),r.removeEventListener("selectend",z),r.removeEventListener("squeeze",z),r.removeEventListener("squeezestart",z),r.removeEventListener("squeezeend",z),r.removeEventListener("end",q),r.removeEventListener("inputsourceschange",G);for(let j=0;j<m.length;j++){let ge=w[j];ge!==null&&(w[j]=null,m[j].disconnect(ge))}D=null,N=null,v.reset();for(let j in y)delete y[j];e.setRenderTarget(_),f=null,p=null,u=null,r=null,g=null,Xe.stop(),n.isPresenting=!1,e.setPixelRatio(I),e.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){s=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){a=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(j){l=j},this.getBaseLayer=function(){return p!==null?p:f},this.getBinding=function(){return u},this.getFrame=function(){return x},this.getSession=function(){return r},this.setSession=async function(j){if(r=j,r!==null){if(_=e.getRenderTarget(),r.addEventListener("select",z),r.addEventListener("selectstart",z),r.addEventListener("selectend",z),r.addEventListener("squeeze",z),r.addEventListener("squeezestart",z),r.addEventListener("squeezeend",z),r.addEventListener("end",q),r.addEventListener("inputsourceschange",G),d.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(E),typeof XRWebGLBinding<"u"&&(u=new XRWebGLBinding(r,t)),u!==null&&"createProjectionLayer"in XRWebGLBinding.prototype){let fe=null,ee=null,ce=null;d.depth&&(ce=d.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,fe=d.stencil?Ki:Fi,ee=d.stencil?$i:Hn);let Me={colorFormat:t.RGBA8,depthFormat:ce,scaleFactor:s};p=u.createProjectionLayer(Me),r.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),g=new on(p.textureWidth,p.textureHeight,{format:Yt,type:tn,depthTexture:new Pr(p.textureWidth,p.textureHeight,ee,void 0,void 0,void 0,void 0,void 0,void 0,fe),stencilBuffer:d.stencil,colorSpace:e.outputColorSpace,samples:d.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}else{let fe={antialias:d.antialias,alpha:!0,depth:d.depth,stencil:d.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,t,fe),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),g=new on(f.framebufferWidth,f.framebufferHeight,{format:Yt,type:tn,colorSpace:e.outputColorSpace,stencilBuffer:d.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}g.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await r.requestReferenceSpace(a),Xe.setContext(r),Xe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function G(j){for(let ge=0;ge<j.removed.length;ge++){let fe=j.removed[ge],ee=w.indexOf(fe);ee>=0&&(w[ee]=null,m[ee].disconnect(fe))}for(let ge=0;ge<j.added.length;ge++){let fe=j.added[ge],ee=w.indexOf(fe);if(ee===-1){for(let Me=0;Me<m.length;Me++)if(Me>=w.length){w.push(fe),ee=Me;break}else if(w[Me]===null){w[Me]=fe,ee=Me;break}if(ee===-1)break}let ce=m[ee];ce&&ce.connect(fe)}}let se=new L,Z=new L;function de(j,ge,fe){se.setFromMatrixPosition(ge.matrixWorld),Z.setFromMatrixPosition(fe.matrixWorld);let ee=se.distanceTo(Z),ce=ge.projectionMatrix.elements,Me=fe.projectionMatrix.elements,Re=ce[14]/(ce[10]-1),be=ce[14]/(ce[10]+1),P=(ce[9]+1)/ce[5],H=(ce[9]-1)/ce[5],O=(ce[8]-1)/ce[0],K=(Me[8]+1)/Me[0],W=Re*O,ne=Re*K,Y=ee/(-O+K),re=Y*-O;if(ge.matrixWorld.decompose(j.position,j.quaternion,j.scale),j.translateX(re),j.translateZ(Y),j.matrixWorld.compose(j.position,j.quaternion,j.scale),j.matrixWorldInverse.copy(j.matrixWorld).invert(),ce[10]===-1)j.projectionMatrix.copy(ge.projectionMatrix),j.projectionMatrixInverse.copy(ge.projectionMatrixInverse);else{let _e=Re+Y,he=be+Y,A=W-re,b=ne+(ee-re),U=P*be/he*_e,B=H*be/he*_e;j.projectionMatrix.makePerspective(A,b,U,B,_e,he),j.projectionMatrixInverse.copy(j.projectionMatrix).invert()}}function xe(j,ge){ge===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(ge.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(r===null)return;let ge=j.near,fe=j.far;v.texture!==null&&(v.depthNear>0&&(ge=v.depthNear),v.depthFar>0&&(fe=v.depthFar)),C.near=M.near=T.near=ge,C.far=M.far=T.far=fe,(D!==C.near||N!==C.far)&&(r.updateRenderState({depthNear:C.near,depthFar:C.far}),D=C.near,N=C.far),C.layers.mask=j.layers.mask|6,T.layers.mask=C.layers.mask&3,M.layers.mask=C.layers.mask&5;let ee=j.parent,ce=C.cameras;xe(C,ee);for(let Me=0;Me<ce.length;Me++)xe(ce[Me],ee);ce.length===2?de(C,T,M):C.projectionMatrix.copy(T.projectionMatrix),Ae(j,C,ee)};function Ae(j,ge,fe){fe===null?j.matrix.copy(ge.matrixWorld):(j.matrix.copy(fe.matrixWorld),j.matrix.invert(),j.matrix.multiply(ge.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(ge.projectionMatrix),j.projectionMatrixInverse.copy(ge.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Oi*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(p===null&&f===null))return c},this.setFoveation=function(j){c=j,p!==null&&(p.fixedFoveation=j),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=j)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(C)},this.getCameraTexture=function(j){return y[j]};let Ne=null;function Oe(j,ge){if(h=ge.getViewerPose(l||o),x=ge,h!==null){let fe=h.views;f!==null&&(e.setRenderTargetFramebuffer(g,f.framebuffer),e.setRenderTarget(g));let ee=!1;fe.length!==C.cameras.length&&(C.cameras.length=0,ee=!0);for(let be=0;be<fe.length;be++){let P=fe[be],H=null;if(f!==null)H=f.getViewport(P);else{let K=u.getViewSubImage(p,P);H=K.viewport,be===0&&(e.setRenderTargetTextures(g,K.colorTexture,K.depthStencilTexture),e.setRenderTarget(g))}let O=S[be];O===void 0&&(O=new Pt,O.layers.enable(be),O.viewport=new ot,S[be]=O),O.matrix.fromArray(P.transform.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale),O.projectionMatrix.fromArray(P.projectionMatrix),O.projectionMatrixInverse.copy(O.projectionMatrix).invert(),O.viewport.set(H.x,H.y,H.width,H.height),be===0&&(C.matrix.copy(O.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),ee===!0&&C.cameras.push(O)}let ce=r.enabledFeatures;if(ce&&ce.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&u){let be=u.getDepthInformation(fe[0]);be&&be.isValid&&be.texture&&v.init(be,r.renderState)}if(ce&&ce.includes("camera-access")&&(e.state.unbindTexture(),u))for(let be=0;be<fe.length;be++){let P=fe[be].camera;if(P){let H=y[P];H||(H=new da,y[P]=H);let O=u.getCameraImage(P);H.sourceTexture=O}}}for(let fe=0;fe<m.length;fe++){let ee=w[fe],ce=m[fe];ee!==null&&ce!==void 0&&ce.update(ee,ge,l||o)}Ne&&Ne(j,ge),ge.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ge}),x=null}let Xe=new vh;Xe.setAnimationLoop(Oe),this.setAnimationLoop=function(j){Ne=j},this.dispose=function(){}}},fi=new qt,u3=new et;function d3(i,e){function t(y,d){y.matrixAutoUpdate===!0&&y.updateMatrix(),d.value.copy(y.matrix)}function n(y,d){d.color.getRGB(y.fogColor.value,A0(i)),d.isFog?(y.fogNear.value=d.near,y.fogFar.value=d.far):d.isFogExp2&&(y.fogDensity.value=d.density)}function r(y,d,_,g,m){d.isMeshBasicMaterial||d.isMeshLambertMaterial?s(y,d):d.isMeshToonMaterial?(s(y,d),u(y,d)):d.isMeshPhongMaterial?(s(y,d),h(y,d)):d.isMeshStandardMaterial?(s(y,d),p(y,d),d.isMeshPhysicalMaterial&&f(y,d,m)):d.isMeshMatcapMaterial?(s(y,d),x(y,d)):d.isMeshDepthMaterial?s(y,d):d.isMeshDistanceMaterial?(s(y,d),v(y,d)):d.isMeshNormalMaterial?s(y,d):d.isLineBasicMaterial?(o(y,d),d.isLineDashedMaterial&&a(y,d)):d.isPointsMaterial?c(y,d,_,g):d.isSpriteMaterial?l(y,d):d.isShadowMaterial?(y.color.value.copy(d.color),y.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function s(y,d){y.opacity.value=d.opacity,d.color&&y.diffuse.value.copy(d.color),d.emissive&&y.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(y.map.value=d.map,t(d.map,y.mapTransform)),d.alphaMap&&(y.alphaMap.value=d.alphaMap,t(d.alphaMap,y.alphaMapTransform)),d.bumpMap&&(y.bumpMap.value=d.bumpMap,t(d.bumpMap,y.bumpMapTransform),y.bumpScale.value=d.bumpScale,d.side===Rt&&(y.bumpScale.value*=-1)),d.normalMap&&(y.normalMap.value=d.normalMap,t(d.normalMap,y.normalMapTransform),y.normalScale.value.copy(d.normalScale),d.side===Rt&&y.normalScale.value.negate()),d.displacementMap&&(y.displacementMap.value=d.displacementMap,t(d.displacementMap,y.displacementMapTransform),y.displacementScale.value=d.displacementScale,y.displacementBias.value=d.displacementBias),d.emissiveMap&&(y.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,y.emissiveMapTransform)),d.specularMap&&(y.specularMap.value=d.specularMap,t(d.specularMap,y.specularMapTransform)),d.alphaTest>0&&(y.alphaTest.value=d.alphaTest);let _=e.get(d),g=_.envMap,m=_.envMapRotation;g&&(y.envMap.value=g,fi.copy(m),fi.x*=-1,fi.y*=-1,fi.z*=-1,g.isCubeTexture&&g.isRenderTargetTexture===!1&&(fi.y*=-1,fi.z*=-1),y.envMapRotation.value.setFromMatrix4(u3.makeRotationFromEuler(fi)),y.flipEnvMap.value=g.isCubeTexture&&g.isRenderTargetTexture===!1?-1:1,y.reflectivity.value=d.reflectivity,y.ior.value=d.ior,y.refractionRatio.value=d.refractionRatio),d.lightMap&&(y.lightMap.value=d.lightMap,y.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,y.lightMapTransform)),d.aoMap&&(y.aoMap.value=d.aoMap,y.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,y.aoMapTransform))}function o(y,d){y.diffuse.value.copy(d.color),y.opacity.value=d.opacity,d.map&&(y.map.value=d.map,t(d.map,y.mapTransform))}function a(y,d){y.dashSize.value=d.dashSize,y.totalSize.value=d.dashSize+d.gapSize,y.scale.value=d.scale}function c(y,d,_,g){y.diffuse.value.copy(d.color),y.opacity.value=d.opacity,y.size.value=d.size*_,y.scale.value=g*.5,d.map&&(y.map.value=d.map,t(d.map,y.uvTransform)),d.alphaMap&&(y.alphaMap.value=d.alphaMap,t(d.alphaMap,y.alphaMapTransform)),d.alphaTest>0&&(y.alphaTest.value=d.alphaTest)}function l(y,d){y.diffuse.value.copy(d.color),y.opacity.value=d.opacity,y.rotation.value=d.rotation,d.map&&(y.map.value=d.map,t(d.map,y.mapTransform)),d.alphaMap&&(y.alphaMap.value=d.alphaMap,t(d.alphaMap,y.alphaMapTransform)),d.alphaTest>0&&(y.alphaTest.value=d.alphaTest)}function h(y,d){y.specular.value.copy(d.specular),y.shininess.value=Math.max(d.shininess,1e-4)}function u(y,d){d.gradientMap&&(y.gradientMap.value=d.gradientMap)}function p(y,d){y.metalness.value=d.metalness,d.metalnessMap&&(y.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,y.metalnessMapTransform)),y.roughness.value=d.roughness,d.roughnessMap&&(y.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,y.roughnessMapTransform)),d.envMap&&(y.envMapIntensity.value=d.envMapIntensity)}function f(y,d,_){y.ior.value=d.ior,d.sheen>0&&(y.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),y.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(y.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,y.sheenColorMapTransform)),d.sheenRoughnessMap&&(y.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,y.sheenRoughnessMapTransform))),d.clearcoat>0&&(y.clearcoat.value=d.clearcoat,y.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(y.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,y.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(y.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,y.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(y.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,y.clearcoatNormalMapTransform),y.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Rt&&y.clearcoatNormalScale.value.negate())),d.dispersion>0&&(y.dispersion.value=d.dispersion),d.iridescence>0&&(y.iridescence.value=d.iridescence,y.iridescenceIOR.value=d.iridescenceIOR,y.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],y.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(y.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,y.iridescenceMapTransform)),d.iridescenceThicknessMap&&(y.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,y.iridescenceThicknessMapTransform))),d.transmission>0&&(y.transmission.value=d.transmission,y.transmissionSamplerMap.value=_.texture,y.transmissionSamplerSize.value.set(_.width,_.height),d.transmissionMap&&(y.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,y.transmissionMapTransform)),y.thickness.value=d.thickness,d.thicknessMap&&(y.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,y.thicknessMapTransform)),y.attenuationDistance.value=d.attenuationDistance,y.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(y.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(y.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,y.anisotropyMapTransform))),y.specularIntensity.value=d.specularIntensity,y.specularColor.value.copy(d.specularColor),d.specularColorMap&&(y.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,y.specularColorMapTransform)),d.specularIntensityMap&&(y.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,y.specularIntensityMapTransform))}function x(y,d){d.matcap&&(y.matcap.value=d.matcap)}function v(y,d){let _=e.get(d).light;y.referencePosition.value.setFromMatrixPosition(_.matrixWorld),y.nearDistance.value=_.shadow.camera.near,y.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function f3(i,e,t,n){let r={},s={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,g){let m=g.program;n.uniformBlockBinding(_,m)}function l(_,g){let m=r[_.id];m===void 0&&(x(_),m=h(_),r[_.id]=m,_.addEventListener("dispose",y));let w=g.program;n.updateUBOMapping(_,w);let E=e.render.frame;s[_.id]!==E&&(p(_),s[_.id]=E)}function h(_){let g=u();_.__bindingPointIndex=g;let m=i.createBuffer(),w=_.__size,E=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,m),i.bufferData(i.UNIFORM_BUFFER,w,E),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,g,m),m}function u(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(_){let g=r[_.id],m=_.uniforms,w=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,g);for(let E=0,I=m.length;E<I;E++){let T=Array.isArray(m[E])?m[E]:[m[E]];for(let M=0,S=T.length;M<S;M++){let C=T[M];if(f(C,E,M,w)===!0){let D=C.__offset,N=Array.isArray(C.value)?C.value:[C.value],z=0;for(let q=0;q<N.length;q++){let G=N[q],se=v(G);typeof G=="number"||typeof G=="boolean"?(C.__data[0]=G,i.bufferSubData(i.UNIFORM_BUFFER,D+z,C.__data)):G.isMatrix3?(C.__data[0]=G.elements[0],C.__data[1]=G.elements[1],C.__data[2]=G.elements[2],C.__data[3]=0,C.__data[4]=G.elements[3],C.__data[5]=G.elements[4],C.__data[6]=G.elements[5],C.__data[7]=0,C.__data[8]=G.elements[6],C.__data[9]=G.elements[7],C.__data[10]=G.elements[8],C.__data[11]=0):(G.toArray(C.__data,z),z+=se.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,D,C.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(_,g,m,w){let E=_.value,I=g+"_"+m;if(w[I]===void 0)return typeof E=="number"||typeof E=="boolean"?w[I]=E:w[I]=E.clone(),!0;{let T=w[I];if(typeof E=="number"||typeof E=="boolean"){if(T!==E)return w[I]=E,!0}else if(T.equals(E)===!1)return T.copy(E),!0}return!1}function x(_){let g=_.uniforms,m=0,w=16;for(let I=0,T=g.length;I<T;I++){let M=Array.isArray(g[I])?g[I]:[g[I]];for(let S=0,C=M.length;S<C;S++){let D=M[S],N=Array.isArray(D.value)?D.value:[D.value];for(let z=0,q=N.length;z<q;z++){let G=N[z],se=v(G),Z=m%w,de=Z%se.boundary,xe=Z+de;m+=de,xe!==0&&w-xe<se.storage&&(m+=w-xe),D.__data=new Float32Array(se.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=m,m+=se.storage}}}let E=m%w;return E>0&&(m+=w-E),_.__size=m,_.__cache={},this}function v(_){let g={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(g.boundary=4,g.storage=4):_.isVector2?(g.boundary=8,g.storage=8):_.isVector3||_.isColor?(g.boundary=16,g.storage=12):_.isVector4?(g.boundary=16,g.storage=16):_.isMatrix3?(g.boundary=48,g.storage=48):_.isMatrix4?(g.boundary=64,g.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),g}function y(_){let g=_.target;g.removeEventListener("dispose",y);let m=o.indexOf(g.__bindingPointIndex);o.splice(m,1),i.deleteBuffer(r[g.id]),delete r[g.id],delete s[g.id]}function d(){for(let _ in r)i.deleteBuffer(r[_]);o=[],r={},s={}}return{bind:c,update:l,dispose:d}}var fa=class{constructor(e={}){let{canvas:t=Vc(),context:n=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:p=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let x=new Uint32Array(4),v=new Int32Array(4),y=null,d=null,_=[],g=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Cn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let m=this,w=!1;this._outputColorSpace=vt;let E=0,I=0,T=null,M=-1,S=null,C=new ot,D=new ot,N=null,z=new Fe(0),q=0,G=t.width,se=t.height,Z=1,de=null,xe=null,Ae=new ot(0,0,G,se),Ne=new ot(0,0,G,se),Oe=!1,Xe=new zn,j=!1,ge=!1,fe=new et,ee=new L,ce=new ot,Me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Re=!1;function be(){return T===null?Z:1}let P=n;function H(R,k){return t.getContext(R,k)}try{let R={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"179"}`),t.addEventListener("webglcontextlost",we,!1),t.addEventListener("webglcontextrestored",Pe,!1),t.addEventListener("webglcontextcreationerror",me,!1),P===null){let k="webgl2";if(P=H(k,R),P===null)throw H(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let O,K,W,ne,Y,re,_e,he,A,b,U,B,Q,X,oe,te,ie,Se,ae,ve,ze,Le,Ee,Ge;function F(){O=new Pm(P),O.init(),Le=new l3(P,O),K=new wm(P,O,e,Le),W=new o3(P,O),K.reversedDepthBuffer&&p&&W.buffers.depth.setReversed(!0),ne=new Um(P),Y=new Y1,re=new a3(P,O,W,Y,K,Le,ne),_e=new Tm(m),he=new Im(m),A=new zd(P),Ee=new bm(P,A),b=new Lm(P,A,ne,Ee),U=new Fm(P,b,A,ne),ae=new Nm(P,K,re),te=new Em(Y),B=new q1(m,_e,he,O,K,Ee,te),Q=new d3(m,Y),X=new J1,oe=new t3(O),Se=new Mm(m,_e,he,W,U,f,c),ie=new r3(m,U,K),Ge=new f3(P,ne,K,W),ve=new Sm(P,O,ne),ze=new Dm(P,O,ne),ne.programs=B.programs,m.capabilities=K,m.extensions=O,m.properties=Y,m.renderLists=X,m.shadowMap=ie,m.state=W,m.info=ne}F();let pe=new X0(m,P);this.xr=pe,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let R=O.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=O.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return Z},this.setPixelRatio=function(R){R!==void 0&&(Z=R,this.setSize(G,se,!1))},this.getSize=function(R){return R.set(G,se)},this.setSize=function(R,k,J=!0){if(pe.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=R,se=k,t.width=Math.floor(R*Z),t.height=Math.floor(k*Z),J===!0&&(t.style.width=R+"px",t.style.height=k+"px"),this.setViewport(0,0,R,k)},this.getDrawingBufferSize=function(R){return R.set(G*Z,se*Z).floor()},this.setDrawingBufferSize=function(R,k,J){G=R,se=k,Z=J,t.width=Math.floor(R*J),t.height=Math.floor(k*J),this.setViewport(0,0,R,k)},this.getCurrentViewport=function(R){return R.copy(C)},this.getViewport=function(R){return R.copy(Ae)},this.setViewport=function(R,k,J,$){R.isVector4?Ae.set(R.x,R.y,R.z,R.w):Ae.set(R,k,J,$),W.viewport(C.copy(Ae).multiplyScalar(Z).round())},this.getScissor=function(R){return R.copy(Ne)},this.setScissor=function(R,k,J,$){R.isVector4?Ne.set(R.x,R.y,R.z,R.w):Ne.set(R,k,J,$),W.scissor(D.copy(Ne).multiplyScalar(Z).round())},this.getScissorTest=function(){return Oe},this.setScissorTest=function(R){W.setScissorTest(Oe=R)},this.setOpaqueSort=function(R){de=R},this.setTransparentSort=function(R){xe=R},this.getClearColor=function(R){return R.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor(...arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha(...arguments)},this.clear=function(R=!0,k=!0,J=!0){let $=0;if(R){let V=!1;if(T!==null){let ye=T.texture.format;V=ye===Uo||ye===Do||ye===Lo}if(V){let ye=T.texture.type,Ce=ye===tn||ye===Hn||ye===Zi||ye===$i||ye===Io||ye===Po,De=Se.getClearColor(),Ie=Se.getClearAlpha(),Ve=De.r,He=De.g,Be=De.b;Ce?(x[0]=Ve,x[1]=He,x[2]=Be,x[3]=Ie,P.clearBufferuiv(P.COLOR,0,x)):(v[0]=Ve,v[1]=He,v[2]=Be,v[3]=Ie,P.clearBufferiv(P.COLOR,0,v))}else $|=P.COLOR_BUFFER_BIT}k&&($|=P.DEPTH_BUFFER_BIT),J&&($|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",we,!1),t.removeEventListener("webglcontextrestored",Pe,!1),t.removeEventListener("webglcontextcreationerror",me,!1),Se.dispose(),X.dispose(),oe.dispose(),Y.dispose(),_e.dispose(),he.dispose(),U.dispose(),Ee.dispose(),Ge.dispose(),B.dispose(),pe.dispose(),pe.removeEventListener("sessionstart",rn),pe.removeEventListener("sessionend",vl),Wn.stop()};function we(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function Pe(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;let R=ne.autoReset,k=ie.enabled,J=ie.autoUpdate,$=ie.needsUpdate,V=ie.type;F(),ne.autoReset=R,ie.enabled=k,ie.autoUpdate=J,ie.needsUpdate=$,ie.type=V}function me(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function le(R){let k=R.target;k.removeEventListener("dispose",le),Ue(k)}function Ue(R){qe(R),Y.remove(R)}function qe(R){let k=Y.get(R).programs;k!==void 0&&(k.forEach(function(J){B.releaseProgram(J)}),R.isShaderMaterial&&B.releaseShaderCache(R))}this.renderBufferDirect=function(R,k,J,$,V,ye){k===null&&(k=Me);let Ce=V.isMesh&&V.matrixWorld.determinant()<0,De=cu(R,k,J,$,V);W.setMaterial($,Ce);let Ie=J.index,Ve=1;if($.wireframe===!0){if(Ie=b.getWireframeAttribute(J),Ie===void 0)return;Ve=2}let He=J.drawRange,Be=J.attributes.position,$e=He.start*Ve,it=(He.start+He.count)*Ve;ye!==null&&($e=Math.max($e,ye.start*Ve),it=Math.min(it,(ye.start+ye.count)*Ve)),Ie!==null?($e=Math.max($e,0),it=Math.min(it,Ie.count)):Be!=null&&($e=Math.max($e,0),it=Math.min(it,Be.count));let ft=it-$e;if(ft<0||ft===1/0)return;Ee.setup(V,$,De,J,Ie);let at,rt=ve;if(Ie!==null&&(at=A.get(Ie),rt=ze,rt.setIndex(at)),V.isMesh)$.wireframe===!0?(W.setLineWidth($.wireframeLinewidth*be()),rt.setMode(P.LINES)):rt.setMode(P.TRIANGLES);else if(V.isLine){let ke=$.linewidth;ke===void 0&&(ke=1),W.setLineWidth(ke*be()),V.isLineSegments?rt.setMode(P.LINES):V.isLineLoop?rt.setMode(P.LINE_LOOP):rt.setMode(P.LINE_STRIP)}else V.isPoints?rt.setMode(P.POINTS):V.isSprite&&rt.setMode(P.TRIANGLES);if(V.isBatchedMesh)if(V._multiDrawInstances!==null)ti("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),rt.renderMultiDrawInstances(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount,V._multiDrawInstances);else if(O.get("WEBGL_multi_draw"))rt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let ke=V._multiDrawStarts,ht=V._multiDrawCounts,je=V._multiDrawCount,Ut=Ie?A.get(Ie).bytesPerElement:1,xi=Y.get($).currentProgram.getUniforms();for(let Nt=0;Nt<je;Nt++)xi.setValue(P,"_gl_DrawID",Nt),rt.render(ke[Nt]/Ut,ht[Nt])}else if(V.isInstancedMesh)rt.renderInstances($e,ft,V.count);else if(J.isInstancedBufferGeometry){let ke=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,ht=Math.min(J.instanceCount,ke);rt.renderInstances($e,ft,ht)}else rt.render($e,ft)};function st(R,k,J){R.transparent===!0&&R.side===wt&&R.forceSinglePass===!1?(R.side=Rt,R.needsUpdate=!0,gs(R,k,J),R.side=Sn,R.needsUpdate=!0,gs(R,k,J),R.side=wt):gs(R,k,J)}this.compile=function(R,k,J=null){J===null&&(J=R),d=oe.get(J),d.init(k),g.push(d),J.traverseVisible(function(V){V.isLight&&V.layers.test(k.layers)&&(d.pushLight(V),V.castShadow&&d.pushShadow(V))}),R!==J&&R.traverseVisible(function(V){V.isLight&&V.layers.test(k.layers)&&(d.pushLight(V),V.castShadow&&d.pushShadow(V))}),d.setupLights();let $=new Set;return R.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let ye=V.material;if(ye)if(Array.isArray(ye))for(let Ce=0;Ce<ye.length;Ce++){let De=ye[Ce];st(De,J,V),$.add(De)}else st(ye,J,V),$.add(ye)}),d=g.pop(),$},this.compileAsync=function(R,k,J=null){let $=this.compile(R,k,J);return new Promise(V=>{function ye(){if($.forEach(function(Ce){Y.get(Ce).currentProgram.isReady()&&$.delete(Ce)}),$.size===0){V(R);return}setTimeout(ye,10)}O.get("KHR_parallel_shader_compile")!==null?ye():setTimeout(ye,10)})};let Qe=null;function pn(R){Qe&&Qe(R)}function rn(){Wn.stop()}function vl(){Wn.start()}let Wn=new vh;Wn.setAnimationLoop(pn),typeof self<"u"&&Wn.setContext(self),this.setAnimationLoop=function(R){Qe=R,pe.setAnimationLoop(R),R===null?Wn.stop():Wn.start()},pe.addEventListener("sessionstart",rn),pe.addEventListener("sessionend",vl),this.render=function(R,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),pe.enabled===!0&&pe.isPresenting===!0&&(pe.cameraAutoUpdate===!0&&pe.updateCamera(k),k=pe.getCamera()),R.isScene===!0&&R.onBeforeRender(m,R,k,T),d=oe.get(R,g.length),d.init(k),g.push(d),fe.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),Xe.setFromProjectionMatrix(fe,jt,k.reversedDepth),ge=this.localClippingEnabled,j=te.init(this.clippingPlanes,ge),y=X.get(R,_.length),y.init(),_.push(y),pe.enabled===!0&&pe.isPresenting===!0){let ye=m.xr.getDepthSensingMesh();ye!==null&&Ea(ye,k,-1/0,m.sortObjects)}Ea(R,k,0,m.sortObjects),y.finish(),m.sortObjects===!0&&y.sort(de,xe),Re=pe.enabled===!1||pe.isPresenting===!1||pe.hasDepthSensing()===!1,Re&&Se.addToRenderList(y,R),this.info.render.frame++,j===!0&&te.beginShadows();let J=d.state.shadowsArray;ie.render(J,R,k),j===!0&&te.endShadows(),this.info.autoReset===!0&&this.info.reset();let $=y.opaque,V=y.transmissive;if(d.setupLights(),k.isArrayCamera){let ye=k.cameras;if(V.length>0)for(let Ce=0,De=ye.length;Ce<De;Ce++){let Ie=ye[Ce];bl($,V,R,Ie)}Re&&Se.render(R);for(let Ce=0,De=ye.length;Ce<De;Ce++){let Ie=ye[Ce];Ml(y,R,Ie,Ie.viewport)}}else V.length>0&&bl($,V,R,k),Re&&Se.render(R),Ml(y,R,k);T!==null&&I===0&&(re.updateMultisampleRenderTarget(T),re.updateRenderTargetMipmap(T)),R.isScene===!0&&R.onAfterRender(m,R,k),Ee.resetDefaultState(),M=-1,S=null,g.pop(),g.length>0?(d=g[g.length-1],j===!0&&te.setGlobalState(m.clippingPlanes,d.state.camera)):d=null,_.pop(),_.length>0?y=_[_.length-1]:y=null};function Ea(R,k,J,$){if(R.visible===!1)return;if(R.layers.test(k.layers)){if(R.isGroup)J=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(k);else if(R.isLight)d.pushLight(R),R.castShadow&&d.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||Xe.intersectsSprite(R)){$&&ce.setFromMatrixPosition(R.matrixWorld).applyMatrix4(fe);let Ce=U.update(R),De=R.material;De.visible&&y.push(R,Ce,De,J,ce.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||Xe.intersectsObject(R))){let Ce=U.update(R),De=R.material;if($&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),ce.copy(R.boundingSphere.center)):(Ce.boundingSphere===null&&Ce.computeBoundingSphere(),ce.copy(Ce.boundingSphere.center)),ce.applyMatrix4(R.matrixWorld).applyMatrix4(fe)),Array.isArray(De)){let Ie=Ce.groups;for(let Ve=0,He=Ie.length;Ve<He;Ve++){let Be=Ie[Ve],$e=De[Be.materialIndex];$e&&$e.visible&&y.push(R,Ce,$e,J,ce.z,Be)}}else De.visible&&y.push(R,Ce,De,J,ce.z,null)}}let ye=R.children;for(let Ce=0,De=ye.length;Ce<De;Ce++)Ea(ye[Ce],k,J,$)}function Ml(R,k,J,$){let V=R.opaque,ye=R.transmissive,Ce=R.transparent;d.setupLightsView(J),j===!0&&te.setGlobalState(m.clippingPlanes,J),$&&W.viewport(C.copy($)),V.length>0&&ms(V,k,J),ye.length>0&&ms(ye,k,J),Ce.length>0&&ms(Ce,k,J),W.buffers.depth.setTest(!0),W.buffers.depth.setMask(!0),W.buffers.color.setMask(!0),W.setPolygonOffset(!1)}function bl(R,k,J,$){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[$.id]===void 0&&(d.state.transmissionRenderTarget[$.id]=new on(1,1,{generateMipmaps:!0,type:O.has("EXT_color_buffer_half_float")||O.has("EXT_color_buffer_float")?Ji:tn,minFilter:un,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ke.workingColorSpace}));let ye=d.state.transmissionRenderTarget[$.id],Ce=$.viewport||C;ye.setSize(Ce.z*m.transmissionResolutionScale,Ce.w*m.transmissionResolutionScale);let De=m.getRenderTarget(),Ie=m.getActiveCubeFace(),Ve=m.getActiveMipmapLevel();m.setRenderTarget(ye),m.getClearColor(z),q=m.getClearAlpha(),q<1&&m.setClearColor(16777215,.5),m.clear(),Re&&Se.render(J);let He=m.toneMapping;m.toneMapping=Cn;let Be=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),d.setupLightsView($),j===!0&&te.setGlobalState(m.clippingPlanes,$),ms(R,J,$),re.updateMultisampleRenderTarget(ye),re.updateRenderTargetMipmap(ye),O.has("WEBGL_multisampled_render_to_texture")===!1){let $e=!1;for(let it=0,ft=k.length;it<ft;it++){let at=k[it],rt=at.object,ke=at.geometry,ht=at.material,je=at.group;if(ht.side===wt&&rt.layers.test($.layers)){let Ut=ht.side;ht.side=Rt,ht.needsUpdate=!0,Sl(rt,J,$,ke,ht,je),ht.side=Ut,ht.needsUpdate=!0,$e=!0}}$e===!0&&(re.updateMultisampleRenderTarget(ye),re.updateRenderTargetMipmap(ye))}m.setRenderTarget(De,Ie,Ve),m.setClearColor(z,q),Be!==void 0&&($.viewport=Be),m.toneMapping=He}function ms(R,k,J){let $=k.isScene===!0?k.overrideMaterial:null;for(let V=0,ye=R.length;V<ye;V++){let Ce=R[V],De=Ce.object,Ie=Ce.geometry,Ve=Ce.group,He=Ce.material;He.allowOverride===!0&&$!==null&&(He=$),De.layers.test(J.layers)&&Sl(De,k,J,Ie,He,Ve)}}function Sl(R,k,J,$,V,ye){R.onBeforeRender(m,k,J,$,V,ye),R.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),V.onBeforeRender(m,k,J,$,R,ye),V.transparent===!0&&V.side===wt&&V.forceSinglePass===!1?(V.side=Rt,V.needsUpdate=!0,m.renderBufferDirect(J,k,$,V,R,ye),V.side=Sn,V.needsUpdate=!0,m.renderBufferDirect(J,k,$,V,R,ye),V.side=wt):m.renderBufferDirect(J,k,$,V,R,ye),R.onAfterRender(m,k,J,$,V,ye)}function gs(R,k,J){k.isScene!==!0&&(k=Me);let $=Y.get(R),V=d.state.lights,ye=d.state.shadowsArray,Ce=V.state.version,De=B.getParameters(R,V.state,ye,k,J),Ie=B.getProgramCacheKey(De),Ve=$.programs;$.environment=R.isMeshStandardMaterial?k.environment:null,$.fog=k.fog,$.envMap=(R.isMeshStandardMaterial?he:_e).get(R.envMap||$.environment),$.envMapRotation=$.environment!==null&&R.envMap===null?k.environmentRotation:R.envMapRotation,Ve===void 0&&(R.addEventListener("dispose",le),Ve=new Map,$.programs=Ve);let He=Ve.get(Ie);if(He!==void 0){if($.currentProgram===He&&$.lightsStateVersion===Ce)return El(R,De),He}else De.uniforms=B.getUniforms(R),R.onBeforeCompile(De,m),He=B.acquireProgram(De,Ie),Ve.set(Ie,He),$.uniforms=De.uniforms;let Be=$.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Be.clippingPlanes=te.uniform),El(R,De),$.needsLights=uu(R),$.lightsStateVersion=Ce,$.needsLights&&(Be.ambientLightColor.value=V.state.ambient,Be.lightProbe.value=V.state.probe,Be.directionalLights.value=V.state.directional,Be.directionalLightShadows.value=V.state.directionalShadow,Be.spotLights.value=V.state.spot,Be.spotLightShadows.value=V.state.spotShadow,Be.rectAreaLights.value=V.state.rectArea,Be.ltc_1.value=V.state.rectAreaLTC1,Be.ltc_2.value=V.state.rectAreaLTC2,Be.pointLights.value=V.state.point,Be.pointLightShadows.value=V.state.pointShadow,Be.hemisphereLights.value=V.state.hemi,Be.directionalShadowMap.value=V.state.directionalShadowMap,Be.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Be.spotShadowMap.value=V.state.spotShadowMap,Be.spotLightMatrix.value=V.state.spotLightMatrix,Be.spotLightMap.value=V.state.spotLightMap,Be.pointShadowMap.value=V.state.pointShadowMap,Be.pointShadowMatrix.value=V.state.pointShadowMatrix),$.currentProgram=He,$.uniformsList=null,He}function wl(R){if(R.uniformsList===null){let k=R.currentProgram.getUniforms();R.uniformsList=er.seqWithValue(k.seq,R.uniforms)}return R.uniformsList}function El(R,k){let J=Y.get(R);J.outputColorSpace=k.outputColorSpace,J.batching=k.batching,J.batchingColor=k.batchingColor,J.instancing=k.instancing,J.instancingColor=k.instancingColor,J.instancingMorph=k.instancingMorph,J.skinning=k.skinning,J.morphTargets=k.morphTargets,J.morphNormals=k.morphNormals,J.morphColors=k.morphColors,J.morphTargetsCount=k.morphTargetsCount,J.numClippingPlanes=k.numClippingPlanes,J.numIntersection=k.numClipIntersection,J.vertexAlphas=k.vertexAlphas,J.vertexTangents=k.vertexTangents,J.toneMapping=k.toneMapping}function cu(R,k,J,$,V){k.isScene!==!0&&(k=Me),re.resetTextureUnits();let ye=k.fog,Ce=$.isMeshStandardMaterial?k.environment:null,De=T===null?m.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:ei,Ie=($.isMeshStandardMaterial?he:_e).get($.envMap||Ce),Ve=$.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,He=!!J.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),Be=!!J.morphAttributes.position,$e=!!J.morphAttributes.normal,it=!!J.morphAttributes.color,ft=Cn;$.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(ft=m.toneMapping);let at=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,rt=at!==void 0?at.length:0,ke=Y.get($),ht=d.state.lights;if(j===!0&&(ge===!0||R!==S)){let Tt=R===S&&$.id===M;te.setState($,R,Tt)}let je=!1;$.version===ke.__version?(ke.needsLights&&ke.lightsStateVersion!==ht.state.version||ke.outputColorSpace!==De||V.isBatchedMesh&&ke.batching===!1||!V.isBatchedMesh&&ke.batching===!0||V.isBatchedMesh&&ke.batchingColor===!0&&V.colorTexture===null||V.isBatchedMesh&&ke.batchingColor===!1&&V.colorTexture!==null||V.isInstancedMesh&&ke.instancing===!1||!V.isInstancedMesh&&ke.instancing===!0||V.isSkinnedMesh&&ke.skinning===!1||!V.isSkinnedMesh&&ke.skinning===!0||V.isInstancedMesh&&ke.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&ke.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&ke.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&ke.instancingMorph===!1&&V.morphTexture!==null||ke.envMap!==Ie||$.fog===!0&&ke.fog!==ye||ke.numClippingPlanes!==void 0&&(ke.numClippingPlanes!==te.numPlanes||ke.numIntersection!==te.numIntersection)||ke.vertexAlphas!==Ve||ke.vertexTangents!==He||ke.morphTargets!==Be||ke.morphNormals!==$e||ke.morphColors!==it||ke.toneMapping!==ft||ke.morphTargetsCount!==rt)&&(je=!0):(je=!0,ke.__version=$.version);let Ut=ke.currentProgram;je===!0&&(Ut=gs($,k,V));let xi=!1,Nt=!1,rr=!1,ut=Ut.getUniforms(),Vt=ke.uniforms;if(W.useProgram(Ut.program)&&(xi=!0,Nt=!0,rr=!0),$.id!==M&&(M=$.id,Nt=!0),xi||S!==R){W.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),ut.setValue(P,"projectionMatrix",R.projectionMatrix),ut.setValue(P,"viewMatrix",R.matrixWorldInverse);let It=ut.map.cameraPosition;It!==void 0&&It.setValue(P,ee.setFromMatrixPosition(R.matrixWorld)),K.logarithmicDepthBuffer&&ut.setValue(P,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&ut.setValue(P,"isOrthographic",R.isOrthographicCamera===!0),S!==R&&(S=R,Nt=!0,rr=!0)}if(V.isSkinnedMesh){ut.setOptional(P,V,"bindMatrix"),ut.setOptional(P,V,"bindMatrixInverse");let Tt=V.skeleton;Tt&&(Tt.boneTexture===null&&Tt.computeBoneTexture(),ut.setValue(P,"boneTexture",Tt.boneTexture,re))}V.isBatchedMesh&&(ut.setOptional(P,V,"batchingTexture"),ut.setValue(P,"batchingTexture",V._matricesTexture,re),ut.setOptional(P,V,"batchingIdTexture"),ut.setValue(P,"batchingIdTexture",V._indirectTexture,re),ut.setOptional(P,V,"batchingColorTexture"),V._colorsTexture!==null&&ut.setValue(P,"batchingColorTexture",V._colorsTexture,re));let Ht=J.morphAttributes;if((Ht.position!==void 0||Ht.normal!==void 0||Ht.color!==void 0)&&ae.update(V,J,Ut),(Nt||ke.receiveShadow!==V.receiveShadow)&&(ke.receiveShadow=V.receiveShadow,ut.setValue(P,"receiveShadow",V.receiveShadow)),$.isMeshGouraudMaterial&&$.envMap!==null&&(Vt.envMap.value=Ie,Vt.flipEnvMap.value=Ie.isCubeTexture&&Ie.isRenderTargetTexture===!1?-1:1),$.isMeshStandardMaterial&&$.envMap===null&&k.environment!==null&&(Vt.envMapIntensity.value=k.environmentIntensity),Nt&&(ut.setValue(P,"toneMappingExposure",m.toneMappingExposure),ke.needsLights&&hu(Vt,rr),ye&&$.fog===!0&&Q.refreshFogUniforms(Vt,ye),Q.refreshMaterialUniforms(Vt,$,Z,se,d.state.transmissionRenderTarget[R.id]),er.upload(P,wl(ke),Vt,re)),$.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(er.upload(P,wl(ke),Vt,re),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&ut.setValue(P,"center",V.center),ut.setValue(P,"modelViewMatrix",V.modelViewMatrix),ut.setValue(P,"normalMatrix",V.normalMatrix),ut.setValue(P,"modelMatrix",V.matrixWorld),$.isShaderMaterial||$.isRawShaderMaterial){let Tt=$.uniformsGroups;for(let It=0,Ta=Tt.length;It<Ta;It++){let Xn=Tt[It];Ge.update(Xn,Ut),Ge.bind(Xn,Ut)}}return Ut}function hu(R,k){R.ambientLightColor.needsUpdate=k,R.lightProbe.needsUpdate=k,R.directionalLights.needsUpdate=k,R.directionalLightShadows.needsUpdate=k,R.pointLights.needsUpdate=k,R.pointLightShadows.needsUpdate=k,R.spotLights.needsUpdate=k,R.spotLightShadows.needsUpdate=k,R.rectAreaLights.needsUpdate=k,R.hemisphereLights.needsUpdate=k}function uu(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return I},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(R,k,J){let $=Y.get(R);$.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,$.__autoAllocateDepthBuffer===!1&&($.__useRenderToTexture=!1),Y.get(R.texture).__webglTexture=k,Y.get(R.depthTexture).__webglTexture=$.__autoAllocateDepthBuffer?void 0:J,$.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,k){let J=Y.get(R);J.__webglFramebuffer=k,J.__useDefaultFramebuffer=k===void 0};let du=P.createFramebuffer();this.setRenderTarget=function(R,k=0,J=0){T=R,E=k,I=J;let $=!0,V=null,ye=!1,Ce=!1;if(R){let Ie=Y.get(R);if(Ie.__useDefaultFramebuffer!==void 0)W.bindFramebuffer(P.FRAMEBUFFER,null),$=!1;else if(Ie.__webglFramebuffer===void 0)re.setupRenderTarget(R);else if(Ie.__hasExternalTextures)re.rebindTextures(R,Y.get(R.texture).__webglTexture,Y.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Be=R.depthTexture;if(Ie.__boundDepthTexture!==Be){if(Be!==null&&Y.has(Be)&&(R.width!==Be.image.width||R.height!==Be.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");re.setupDepthRenderbuffer(R)}}let Ve=R.texture;(Ve.isData3DTexture||Ve.isDataArrayTexture||Ve.isCompressedArrayTexture)&&(Ce=!0);let He=Y.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(He[k])?V=He[k][J]:V=He[k],ye=!0):R.samples>0&&re.useMultisampledRTT(R)===!1?V=Y.get(R).__webglMultisampledFramebuffer:Array.isArray(He)?V=He[J]:V=He,C.copy(R.viewport),D.copy(R.scissor),N=R.scissorTest}else C.copy(Ae).multiplyScalar(Z).floor(),D.copy(Ne).multiplyScalar(Z).floor(),N=Oe;if(J!==0&&(V=du),W.bindFramebuffer(P.FRAMEBUFFER,V)&&$&&W.drawBuffers(R,V),W.viewport(C),W.scissor(D),W.setScissorTest(N),ye){let Ie=Y.get(R.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+k,Ie.__webglTexture,J)}else if(Ce){let Ie=k;for(let Ve=0;Ve<R.textures.length;Ve++){let He=Y.get(R.textures[Ve]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+Ve,He.__webglTexture,J,Ie)}}else if(R!==null&&J!==0){let Ie=Y.get(R.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Ie.__webglTexture,J)}M=-1},this.readRenderTargetPixels=function(R,k,J,$,V,ye,Ce,De=0){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ie=Y.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ce!==void 0&&(Ie=Ie[Ce]),Ie){W.bindFramebuffer(P.FRAMEBUFFER,Ie);try{let Ve=R.textures[De],He=Ve.format,Be=Ve.type;if(!K.textureFormatReadable(He)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!K.textureTypeReadable(Be)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=R.width-$&&J>=0&&J<=R.height-V&&(R.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+De),P.readPixels(k,J,$,V,Le.convert(He),Le.convert(Be),ye))}finally{let Ve=T!==null?Y.get(T).__webglFramebuffer:null;W.bindFramebuffer(P.FRAMEBUFFER,Ve)}}},this.readRenderTargetPixelsAsync=async function(R,k,J,$,V,ye,Ce,De=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ie=Y.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ce!==void 0&&(Ie=Ie[Ce]),Ie)if(k>=0&&k<=R.width-$&&J>=0&&J<=R.height-V){W.bindFramebuffer(P.FRAMEBUFFER,Ie);let Ve=R.textures[De],He=Ve.format,Be=Ve.type;if(!K.textureFormatReadable(He))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!K.textureTypeReadable(Be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let $e=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,$e),P.bufferData(P.PIXEL_PACK_BUFFER,ye.byteLength,P.STREAM_READ),R.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+De),P.readPixels(k,J,$,V,Le.convert(He),Le.convert(Be),0);let it=T!==null?Y.get(T).__webglFramebuffer:null;W.bindFramebuffer(P.FRAMEBUFFER,it);let ft=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await Hc(P,ft,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,$e),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,ye),P.deleteBuffer($e),P.deleteSync(ft),ye}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,k=null,J=0){let $=Math.pow(2,-J),V=Math.floor(R.image.width*$),ye=Math.floor(R.image.height*$),Ce=k!==null?k.x:0,De=k!==null?k.y:0;re.setTexture2D(R,0),P.copyTexSubImage2D(P.TEXTURE_2D,J,0,0,Ce,De,V,ye),W.unbindTexture()};let fu=P.createFramebuffer(),pu=P.createFramebuffer();this.copyTextureToTexture=function(R,k,J=null,$=null,V=0,ye=null){ye===null&&(V!==0?(ti("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ye=V,V=0):ye=0);let Ce,De,Ie,Ve,He,Be,$e,it,ft,at=R.isCompressedTexture?R.mipmaps[ye]:R.image;if(J!==null)Ce=J.max.x-J.min.x,De=J.max.y-J.min.y,Ie=J.isBox3?J.max.z-J.min.z:1,Ve=J.min.x,He=J.min.y,Be=J.isBox3?J.min.z:0;else{let Ht=Math.pow(2,-V);Ce=Math.floor(at.width*Ht),De=Math.floor(at.height*Ht),R.isDataArrayTexture?Ie=at.depth:R.isData3DTexture?Ie=Math.floor(at.depth*Ht):Ie=1,Ve=0,He=0,Be=0}$!==null?($e=$.x,it=$.y,ft=$.z):($e=0,it=0,ft=0);let rt=Le.convert(k.format),ke=Le.convert(k.type),ht;k.isData3DTexture?(re.setTexture3D(k,0),ht=P.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(re.setTexture2DArray(k,0),ht=P.TEXTURE_2D_ARRAY):(re.setTexture2D(k,0),ht=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,k.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,k.unpackAlignment);let je=P.getParameter(P.UNPACK_ROW_LENGTH),Ut=P.getParameter(P.UNPACK_IMAGE_HEIGHT),xi=P.getParameter(P.UNPACK_SKIP_PIXELS),Nt=P.getParameter(P.UNPACK_SKIP_ROWS),rr=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,at.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,at.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Ve),P.pixelStorei(P.UNPACK_SKIP_ROWS,He),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Be);let ut=R.isDataArrayTexture||R.isData3DTexture,Vt=k.isDataArrayTexture||k.isData3DTexture;if(R.isDepthTexture){let Ht=Y.get(R),Tt=Y.get(k),It=Y.get(Ht.__renderTarget),Ta=Y.get(Tt.__renderTarget);W.bindFramebuffer(P.READ_FRAMEBUFFER,It.__webglFramebuffer),W.bindFramebuffer(P.DRAW_FRAMEBUFFER,Ta.__webglFramebuffer);for(let Xn=0;Xn<Ie;Xn++)ut&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Y.get(R).__webglTexture,V,Be+Xn),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Y.get(k).__webglTexture,ye,ft+Xn)),P.blitFramebuffer(Ve,He,Ce,De,$e,it,Ce,De,P.DEPTH_BUFFER_BIT,P.NEAREST);W.bindFramebuffer(P.READ_FRAMEBUFFER,null),W.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(V!==0||R.isRenderTargetTexture||Y.has(R)){let Ht=Y.get(R),Tt=Y.get(k);W.bindFramebuffer(P.READ_FRAMEBUFFER,fu),W.bindFramebuffer(P.DRAW_FRAMEBUFFER,pu);for(let It=0;It<Ie;It++)ut?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Ht.__webglTexture,V,Be+It):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Ht.__webglTexture,V),Vt?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Tt.__webglTexture,ye,ft+It):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,Tt.__webglTexture,ye),V!==0?P.blitFramebuffer(Ve,He,Ce,De,$e,it,Ce,De,P.COLOR_BUFFER_BIT,P.NEAREST):Vt?P.copyTexSubImage3D(ht,ye,$e,it,ft+It,Ve,He,Ce,De):P.copyTexSubImage2D(ht,ye,$e,it,Ve,He,Ce,De);W.bindFramebuffer(P.READ_FRAMEBUFFER,null),W.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else Vt?R.isDataTexture||R.isData3DTexture?P.texSubImage3D(ht,ye,$e,it,ft,Ce,De,Ie,rt,ke,at.data):k.isCompressedArrayTexture?P.compressedTexSubImage3D(ht,ye,$e,it,ft,Ce,De,Ie,rt,at.data):P.texSubImage3D(ht,ye,$e,it,ft,Ce,De,Ie,rt,ke,at):R.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,ye,$e,it,Ce,De,rt,ke,at.data):R.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,ye,$e,it,at.width,at.height,rt,at.data):P.texSubImage2D(P.TEXTURE_2D,ye,$e,it,Ce,De,rt,ke,at);P.pixelStorei(P.UNPACK_ROW_LENGTH,je),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,Ut),P.pixelStorei(P.UNPACK_SKIP_PIXELS,xi),P.pixelStorei(P.UNPACK_SKIP_ROWS,Nt),P.pixelStorei(P.UNPACK_SKIP_IMAGES,rr),ye===0&&k.generateMipmaps&&P.generateMipmap(ht),W.unbindTexture()},this.copyTextureToTexture3D=function(R,k,J=null,$=null,V=0){return ti('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,k,J,$,V)},this.initRenderTarget=function(R){Y.get(R).__webglFramebuffer===void 0&&re.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?re.setTextureCube(R,0):R.isData3DTexture?re.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?re.setTexture2DArray(R,0):re.setTexture2D(R,0),W.unbindTexture()},this.resetState=function(){E=0,I=0,T=null,W.reset(),Ee.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return jt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ke._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ke._getUnpackColorSpace()}};var Eh="gdlb.visuals.quality",p3=i=>i==="low"||i==="ultra"?i:"high",ga=globalThis.document?.documentElement;function Th(){try{return p3(localStorage.getItem(Eh))}catch{return"high"}}function Ah(i){ga&&(ga.dataset.quality=i);let e=globalThis.document?.getElementById("renderQuality");e&&(e.value=i)}ga?.dataset?.quality||Ah(Th());var Ch=()=>ga?.dataset?.quality||"high",as=()=>Ch()!=="high",Rh=()=>Ch()==="ultra";globalThis.window?.addEventListener("storage",i=>{(i.key===Eh||i.key===null)&&Ah(Th())});function Ih(i,e,t,n,r,s){let o=1/(i[3]*n+i[7]*r+i[11]*s+i[15]);return o<0||o>5.55?null:[(1+(i[0]*n+i[4]*r+i[8]*s+i[12])*o)*e*.5,(1-(i[1]*n+i[5]*r+i[9]*s+i[13])*o)*t*.5,(i[2]*n+i[6]*r+i[10]*s+i[14])*o,o]}var Ph=i=>(i[0][2]+i[1][2]+i[2][2])/3,Lh=(i,e,t)=>Math.min(i,e,t),Dh=(i,e,t)=>Math.max(i,e,t);function Y0(i){let e=i,t=e.getContext("2d");if(t||(e=i.cloneNode(!1),t=e.getContext("2d")),!t)return null;e.dataset.renderer="software";let n=new WeakMap,r=new Map,s=document.createElement("canvas"),o=s.getContext("2d",{willReadFrequently:!0}),a=!1,c=null,l=null,h=null,u=null;function p(d,{repeat:_=!1}={}){let g=typeof d?.getContext=="function";if(!o||(g?!d.width||!d.height:!d?.complete||!d.naturalWidth))return null;let m=g?"":d.currentSrc||d.src,w=g?d:(_?"repeat:":"")+m;if(r.has(w))return r.get(w);if(!g&&new URL(m,location.href).origin!==location.origin)return null;let E=g?d.width:d.naturalWidth,I=g?d.height:d.naturalHeight,T=Math.min(1,320/Math.max(E,I)),M=Math.max(1,Math.round(E*T)),S=Math.max(1,Math.round(I*T)),C=null;try{s.width=M,s.height=S,o.drawImage(d,0,0,M,S),C={width:M,height:S,repeat:_,source:o.getImageData(0,0,M,S).data}}catch{}return r.size>=64&&r.delete(r.keys().next().value),r.set(w,C),C}function f(d,_,g){let m=d[_],w=n.get(m);if(w?.view===g&&w.revision===d.revision)return w.faces;let{matrix:E,width:I,height:T}=g,M=m.data,S=[];for(let C=0;C<M.length;C+=27){let D=[C,C+9,C+18].map(N=>Ih(E,I,T,M[N],M[N+1],M[N+2]));D.some(N=>!N)||[0,1].some(N=>D.every(z=>z[N]<0)||D.every(z=>z[N]>(N?T:I)))||S.push({p:D,r:M[C+3]*255,g:M[C+4]*255,b:M[C+5]*255,alpha:M[C+6],depth:Ph(D)})}return n.set(m,{view:g,revision:d.revision,faces:S}),S}function x(d,_,g){let{matrix:m,width:w,height:E}=_,{projection:I,points:T,color:M,uv:S}=d,C=T.map(N=>Ih(m,w,E,...N));if(C.some(N=>!N))return;let D=C.length===3?[[0,1,2]]:[[0,1,2],[0,2,3]];for(let N of D){let z=N.map(G=>C[G]),q=N.map(G=>S[G].map(se=>se*C[G][3]));g.push({p:z,uv:q,texture:I,r:M[0],g:M[1],b:M[2],alpha:M[3],depth:Ph(z)})}}function v(d,_){let[g,m,w]=d.p,E=l.width,I=l.height,T=g[0],M=g[1],S=m[0],C=m[1],D=w[0],N=w[1],z=(C-N)*(T-D)+(D-S)*(M-N);if(Math.abs(z)<.07)return;let q=Math.max(0,Math.ceil(Lh(T,S,D)-.5)),G=Math.min(E-1,Math.floor(Dh(T,S,D)-.5)),se=Math.max(0,Math.ceil(Lh(M,C,N)-.5)),Z=Math.min(I-1,Math.floor(Dh(M,C,N)-.5)),de=(C-N)/z,xe=(D-S)/z,Ae=(N-M)/z,Ne=(T-D)/z,Oe=l.data,Xe=h,j=d.texture,ge=d.uv,fe=d.alpha,ee=d.r,ce=d.g,Me=d.b,Re=g[2]-w[2],be=m[2]-w[2],P=w[2];for(let H=se;H<=Z;H++){let O=H+.5-N,K=q+.5-D,W=de*K+xe*O,ne=Ae*K+Ne*O,Y=H*E+q;for(let re=q;re<=G;re++,Y++,W+=de,ne+=Ae){let _e=1-W-ne;if(W<-1e-5||ne<-1e-5||_e<-1e-5)continue;let he=P+Re*W+be*ne;if(he>Xe[Y]+2e-6)continue;let A=ee,b=ce,U=Me,B=fe;if(j){let X=g[3]*W+m[3]*ne+w[3]*_e,oe=(ge[0][0]*W+ge[1][0]*ne+ge[2][0]*_e)/X,te=(ge[0][1]*W+ge[1][1]*ne+ge[2][1]*_e)/X;j.repeat&&(oe-=Math.floor(oe),te-=Math.floor(te));let ie=Math.min(j.width-1,Math.max(0,oe*j.width|0)),Se=Math.min(j.height-1,Math.max(0,te*j.height|0)),ae=4*(Se*j.width+ie),ve=j.source;A*=ve[ae],b*=ve[ae+1],U*=ve[ae+2],B*=ve[ae+3]/255}if(B<.008)continue;let Q=Y*4;if(_&&B>=.997)Xe[Y]=he,Oe[Q]=A,Oe[Q+1]=b,Oe[Q+2]=U,Oe[Q+3]=255;else{let X=Oe[Q+3]/255*(1-B),oe=B+X;Oe[Q]=(A*B+Oe[Q]*X)/oe,Oe[Q+1]=(b*B+Oe[Q+1]*X)/oe,Oe[Q+2]=(U*B+Oe[Q+2]*X)/oe,Oe[Q+3]=oe*255}}}}function y(d,_,g=[0,0,0,0],m){if(a)return!1;let w=e.width,E=e.height,I=c,T=I&&I.width===w&&I.height===E&&d.every((D,N)=>I.matrix[N]===D)?I:{width:w,height:E,matrix:d.slice()};c=T,(!l||l.width!==w||l.height!==E)&&(l=t.createImageData(w,E),h=new Float32Array(w*E));let M=new Uint32Array(l.data.buffer);if(m&&u?.view===T&&u.floor===m&&u.revision===m.revision)M.set(u.pixels),h.set(u.depth);else{h.fill(1/0);let[D,N,z,q]=g.map(G=>Math.round(G*255));if(M.fill(q<<24|z<<16|N<<8|D),m){for(let G of f(m,"opaque",T))v(G,!0);u={view:T,floor:m,revision:m.revision,pixels:M.slice(),depth:h.slice()}}else u=null}let S=[],C=[];for(let D of _)if(D!==m){S.push(...f(D,"opaque",T)),C.push(...f(D,"translucent",T));for(let N of D.pictures)x(N,T,N.color[3]>=.995?S:C)}for(let D of S)v(D,!0);C.sort((D,N)=>N.depth-D.depth);for(let D of C)v(D,!1);return t.putImageData(l,0,0),!0}return{canvas:e,kind:"software",render:y,imageTexture:p,dispose(){a=!0,r.clear(),u=null}}}function Z0(i){let e=i.ownerDocument.createElement("canvas"),t=i.style.opacity;return e.className=i.className,e.setAttribute("aria-hidden","true"),Object.assign(e.style,{position:"absolute",pointerEvents:"none",margin:"0",right:"auto",bottom:"auto"}),{canvas:e,show(){e.parentElement!==i.parentElement&&i.before(e);let{offsetLeft:n,offsetTop:r,clientWidth:s,clientHeight:o}=i;(e.style.width!==s+"px"||e.style.height!==o+"px"||e.style.left!==n+"px"||e.style.top!==r+"px")&&Object.assign(e.style,{left:n+"px",top:r+"px",width:s+"px",height:o+"px"}),i.style.opacity!=="0"&&(i.style.opacity="0")},hide(){e.remove(),i.style.opacity=t}}}var m3=2*Math.PI,g3=9,nr=(i,e=0,t=1)=>Math.min(t,Math.max(e,i)),J0=([i,e,t],[n,r,s])=>[e*s-t*r,t*n-i*s,i*r-e*n],$0=(i,e)=>i.map((t,n)=>t-e[n]),Uh=(i,e)=>i.reduce((t,n,r)=>t+n*e[r],0),In=(i,e)=>i.map((t,n)=>t+e[n]),gi=(i,e)=>i.map(t=>t*e),cs=i=>gi(i,1/(Math.hypot(...i)||1)),y3=cs([-.45,-.65,1]),ls=new Map,x3=[[0,0],[1,0],[1,1],[0,1]];function Nh(i){if(Array.isArray(i))return[i[0],i[1],i[2],i[3]??1];if(ls.has(i))return ls.get(i);let e;if(i[0]==="#"){let t=i.slice(1);(t.length===3||t.length===4)&&(t=[...t].map(n=>n+n).join("")),e=[0,2,4,6].map(n=>t[n]?parseInt(t.slice(n,n+2),16)/255:1)}else{let t=i.match(/[+-]?(?:\d*\.)?\d+/g)?.map(Number)||[];if(i.startsWith("hsl")){let[n,r,s,o]=t,a=(n%360+360)%360/30,c=nr(r/100),l=nr(s/100),h=c*Math.min(l,1-l),u=p=>l-h*Math.max(-1,Math.min((p+a)%12-3,9-(p+a)%12,1));e=[u(0),u(8),u(4),o??1]}else e=[(t[0]??255)/255,(t[1]??255)/255,(t[2]??255)/255,t[3]??1]}return ls.size>625&&ls.clear(),ls.set(i,e),e}function _3([i,e,t],{yaw:n=0,pitch:r=0,roll:s=0}){if(n){let o=Math.cos(n),a=Math.sin(n);[i,e]=[i*o-e*a,i*a+e*o]}if(r){let o=Math.cos(r),a=Math.sin(r);[e,t]=[e*o-t*a,e*a+t*o]}if(s){let o=Math.cos(s),a=Math.sin(s);[i,t]=[i*o+t*a,t*o-i*a]}return[i,e,t]}var K0=(i,e,t,n)=>r=>In([i,e,t],_3(r,n));function ya(){let i=new Float32Array(8192),e=0;return{get data(){return i.subarray(0,e)},clear(){e=0},vertex(t,n,r=0,s=0){if(e+g3>i.length){let o=new Float32Array(i.length*2);o.set(i),i=o}i[e++]=t[0],i[e++]=t[1],i[e++]=t[2],i[e++]=n[0],i[e++]=n[1],i[e++]=n[2],i[e++]=n[3],i[e++]=r,i[e++]=s}}}function j0(){let i=ya(),e=ya(),t=[],n=0,r,s;function o(){i.clear(),e.clear(),r?.clear(),s?.clear(),t.length=0,n++}function a(v,y,d={}){if(v.length<3)return;let _=Nh(y),g=nr((d.alpha??1)*_[3]);if(g<.005)return;let m=d.light??.53+.45*Math.abs(Uh(cs(J0($0(v[1],v[0]),$0(v[2],v[0]))),y3)),w=[nr(_[0]*m),nr(_[1]*m),nr(_[2]*m),g],E=g>.995?i:e;for(let I=1;I<v.length-1;I++)E.vertex(v[0],w),E.vertex(v[I],w),E.vertex(v[I+1],w)}function c(v,y,d){for(let _ of[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])a(_.map(g=>v[g]),y,d)}function l(v,y,d,_,g,m,w,E={}){let I=_/2,T=g/2,M=m/2,S=[[-I,-T,-M],[I,-T,-M],[I,T,-M],[-I,T,-M],[-I,-T,M],[I,-T,M],[I,T,M],[-I,T,M]].map(K0(v,y,d,E));c(S,w,E)}function h(v,y,d,_,g,m,w,E={}){let I=_/2,T=g/2,M=m/2,S=[[-I,-T,-M],[I,-T,-M],[I,T,-M],[-I,T,-M],[0,0,M]].map(K0(v,y,d,E));a(S.slice(0,4),w,E);for(let C=0;C<4;C++)a([S[C],S[(C+1)%4],S[4]],w,E)}function u(v,y,d,_,g,m,w,E={}){if(_<=0||m<=0)return;let I=Math.max(6,Math.min(48,E.segments||16)),T=K0(v,y,d,E),M=[],S=[];for(let C=0;C<=I;C++){let D=C*m3/I,N=Math.cos(D),z=Math.sin(D),q=_*(E.teeth&&C%2?.74:1),G=m/2;M.push([T([N*q,z*q,G]),T([N*g,z*g,G])]),S.push([T([N*q,z*q,-G]),T([N*g,z*g,-G])])}for(let C=0;C<I;C++){let[D,N]=M[C],[z,q]=M[C+1],[G,se]=S[C],[Z,de]=S[C+1];a([D,z,q,N],w,E),a([G,Z,z,D],w,E),g>0&&a([N,q,de,se],w,E),a([G,se,de,Z],w,E)}}function p(v,y,d,_,g={}){if(d<=0)return;let m=cs($0(y,v));if(Uh(m,m)<.7)return;let w=gi(cs(J0(m,Math.abs(m[2])>.91?[0,1,0]:[0,0,1])),d/2),E=gi(cs(J0(w,m)),d/2),I=T=>[In(In(T,w),E),In(In(T,gi(w,-1)),E),In(In(T,gi(w,-1)),gi(E,-1)),In(In(T,w),gi(E,-1))];c([...I(v),...I(y)],_,g)}function f(v,y,d="#ffffff",_=x3){v&&t.push({projection:v,points:y,color:Nh(d),uv:_})}function x(v,y,d=!1){let _=d?r??=ya():s??=ya(),g=[1,1,1,1];for(let m=0;m<3;m++)_.vertex(v[m],g,y[m][0],y[m][1])}return{reset:o,box:l,pyramid:h,ring:u,beam:p,surface:a,picture:f,textureTriangle:x,opaque:i,translucent:e,pictures:t,get face(){return s},get glow(){return r},get revision(){return n}}}function Fh(i){let e=Y0(i),t=j0(),n=j0(),r=new et,s=new L,o=new L,a=new Fe,c=new L(-6,11,6).normalize(),l=!1,h=1;function u(p,f){let x=p.geometry,v=p.material,{position:y,color:d,uv:_,normal:g}=x.attributes,m=v.map,w=m?.isDataTexture?{...m.image,source:m.image.data}:m?e.imageTexture(m.image):null,E=x.index?.count??y.count;for(let I=0;I<E;I+=3){let T=[],M=[],S=x.index?.getX(I)??I;if(d?a.fromBufferAttribute(d,S):a.copy(v.color),!v.isMeshBasicMaterial&&g){let D=o.fromBufferAttribute(g,S).transformDirection(p.matrixWorld).dot(c);a.multiplyScalar(.62+.58*Math.max(0,D))}let C=a.convertLinearToSRGB().toArray();C.push(v.opacity);for(let D=I;D<I+3;D++){let N=x.index?.getX(D)??D;T.push(s.fromBufferAttribute(y,N).applyMatrix4(p.matrixWorld).toArray()),w&&M.push([_.getX(N),1-_.getY(N)])}w?f.picture(w,T,C,M):f.surface(T,C,{light:1})}}return{setPixelRatio(p){h=Math.min(p,1)},setSize(p,f){let x=Math.min(h,900/Math.max(p,f));i.width=Math.max(1,Math.round(p*x)),i.height=Math.max(1,Math.round(f*x))},render(p,f){p.updateMatrixWorld(),f.updateMatrixWorld(),r.multiplyMatrices(f.projectionMatrix,f.matrixWorldInverse),n.reset(),p.traverseVisible(x=>{x.isMesh&&(x.userData.stationary?l||u(x,t):u(x,n))}),l=!0,e.render(r.elements,[n],[.47,.84,.99,1],t)},dispose(){e.dispose()}}}function xa(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),r=new Set(Object.keys(i[0].morphAttributes)),s={},o={},a=i[0].morphTargetsRelative,c=new ct,l=0;for(let h=0;h<i.length;++h){let u=i[h],p=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;s[f]===void 0&&(s[f]=[]),s[f].push(u.attributes[f]),p++}if(p!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!r.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,f,h),l+=f}}if(t){let h=0,u=[];for(let p=0;p<i.length;++p){let f=i[p].index;for(let x=0;x<f.count;++x)u.push(f.getX(x)+h);h+=i[p].attributes.position.count}c.setIndex(u)}for(let h in s){let u=Oh(s[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let p=0;p<u;++p){let f=[];for(let v=0;v<o[h].length;++v)f.push(o[h][v][p]);let x=Oh(f);if(!x)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(x)}}return c}function Oh(i){let e,t,n,r=-1,s=0;for(let l=0;l<i.length;++l){let h=i[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=h.gpuType),r!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=h.count*t}let o=new e(s),a=new pt(o,t,n),c=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute){let u=c/t;for(let p=0,f=h.count;p<f;p++)for(let x=0;x<t;x++){let v=h.getComponent(p,x);a.setComponent(p+u,x,v)}}else o.set(h.array,c);c+=h.count*t}return r!==void 0&&(a.gpuType=r),a}var Q0=class{constructor(){this.id=0,this.object=null,this.z=0,this.renderOrder=0}},el=class{constructor(){this.id=0,this.v1=new Gn,this.v2=new Gn,this.v3=new Gn,this.normalModel=new L,this.vertexNormalsModel=[new L,new L,new L],this.vertexNormalsLength=0,this.color=new Fe,this.material=null,this.uvs=[new ue,new ue,new ue],this.z=0,this.renderOrder=0}},Gn=class{constructor(){this.position=new L,this.positionWorld=new L,this.positionScreen=new ot,this.visible=!0}copy(e){this.positionWorld.copy(e.positionWorld),this.positionScreen.copy(e.positionScreen)}},tl=class{constructor(){this.id=0,this.v1=new Gn,this.v2=new Gn,this.vertexColors=[new Fe,new Fe],this.material=null,this.z=0,this.renderOrder=0}},nl=class{constructor(){this.id=0,this.object=null,this.x=0,this.y=0,this.z=0,this.rotation=0,this.scale=new ue,this.material=null,this.renderOrder=0}},_a=class{constructor(){let e,t,n=0,r,s,o=0,a,c,l=0,h,u,p=0,f,x,v=0,y,d={objects:[],lights:[],elements:[]},_=new L,g=new ot,m=new Xt(new L(-1,-1,-1),new L(1,1,1)),w=new Xt,E=new Array(3),I=new et,T=new et,M=new et,S=new zn,C=[],D=[],N=[],z=[],q=[];function G(){let ee=[],ce=[],Me=[],Re=null,be=new We;function P(A){Re=A,be.getNormalMatrix(Re.matrixWorld),ee.length=0,ce.length=0,Me.length=0}function H(A){let b=A.position,U=A.positionWorld,B=A.positionScreen;U.copy(b).applyMatrix4(y),B.copy(U).applyMatrix4(T);let Q=1/B.w;B.x*=Q,B.y*=Q,B.z*=Q,A.visible=B.x>=-1&&B.x<=1&&B.y>=-1&&B.y<=1&&B.z>=-1&&B.z<=1}function O(A,b,U){r=Ne(),r.position.set(A,b,U),H(r)}function K(A,b,U){ee.push(A,b,U)}function W(A,b,U){ce.push(A,b,U)}function ne(A,b){Me.push(A,b)}function Y(A,b,U){return A.visible===!0||b.visible===!0||U.visible===!0?!0:(E[0]=A.positionScreen,E[1]=b.positionScreen,E[2]=U.positionScreen,m.intersectsBox(w.setFromPoints(E)))}function re(A,b,U){return(U.positionScreen.x-A.positionScreen.x)*(b.positionScreen.y-A.positionScreen.y)-(U.positionScreen.y-A.positionScreen.y)*(b.positionScreen.x-A.positionScreen.x)<0}function _e(A,b){let U=D[A],B=D[b];U.positionScreen.copy(U.position).applyMatrix4(M),B.positionScreen.copy(B.position).applyMatrix4(M),fe(U.positionScreen,B.positionScreen)===!0&&(U.positionScreen.multiplyScalar(1/U.positionScreen.w),B.positionScreen.multiplyScalar(1/B.positionScreen.w),h=Xe(),h.id=Re.id,h.v1.copy(U),h.v2.copy(B),h.z=Math.max(U.positionScreen.z,B.positionScreen.z),h.renderOrder=Re.renderOrder,h.material=Re.material,Re.material.vertexColors&&(h.vertexColors[0].fromArray(ce,A*3),h.vertexColors[1].fromArray(ce,b*3)),d.elements.push(h))}function he(A,b,U,B){let Q=D[A],X=D[b],oe=D[U];if(Y(Q,X,oe)!==!1&&(B.side===wt||re(Q,X,oe)===!0)){a=Oe(),a.id=Re.id,a.v1.copy(Q),a.v2.copy(X),a.v3.copy(oe),a.z=(Q.positionScreen.z+X.positionScreen.z+oe.positionScreen.z)/3,a.renderOrder=Re.renderOrder,_.subVectors(oe.position,X.position),g.subVectors(Q.position,X.position),_.cross(g),a.normalModel.copy(_),a.normalModel.applyMatrix3(be).normalize();for(let te=0;te<3;te++){let ie=a.vertexNormalsModel[te];ie.fromArray(ee,arguments[te]*3),ie.applyMatrix3(be).normalize(),a.uvs[te].fromArray(Me,arguments[te]*2)}a.vertexNormalsLength=3,a.material=B,B.vertexColors&&a.color.fromArray(ce,A*3),d.elements.push(a)}}return{setObject:P,projectVertex:H,checkTriangleVisibility:Y,checkBackfaceCulling:re,pushVertex:O,pushNormal:K,pushColor:W,pushUv:ne,pushLine:_e,pushTriangle:he}}let se=new G;function Z(ee){if(ee.visible===!1)return;if(ee.isLight)d.lights.push(ee);else if(ee.isMesh||ee.isLine||ee.isPoints){if(ee.material.visible===!1||ee.frustumCulled===!0&&S.intersectsObject(ee)===!1)return;de(ee)}else if(ee.isSprite){if(ee.material.visible===!1||ee.frustumCulled===!0&&S.intersectsSprite(ee)===!1)return;de(ee)}let ce=ee.children;for(let Me=0,Re=ce.length;Me<Re;Me++)Z(ce[Me])}function de(ee){e=Ae(),e.id=ee.id,e.object=ee,_.setFromMatrixPosition(ee.matrixWorld),_.applyMatrix4(T),e.z=_.z,e.renderOrder=ee.renderOrder,d.objects.push(e)}this.projectScene=function(ee,ce,Me,Re){c=0,u=0,x=0,d.elements.length=0,ee.matrixWorldAutoUpdate===!0&&ee.updateMatrixWorld(),ce.parent===null&&ce.matrixWorldAutoUpdate===!0&&ce.updateMatrixWorld(),I.copy(ce.matrixWorldInverse),T.multiplyMatrices(ce.projectionMatrix,I),S.setFromProjectionMatrix(T),t=0,d.objects.length=0,d.lights.length=0,Z(ee),Me===!0&&d.objects.sort(ge);let be=d.objects;for(let P=0,H=be.length;P<H;P++){let O=be[P].object,K=O.geometry;if(se.setObject(O),y=O.matrixWorld,s=0,O.isMesh){let W=O.material,ne=Array.isArray(W),Y=K.attributes,re=K.groups;if(Y.position===void 0)continue;let _e=Y.position.array;for(let he=0,A=_e.length;he<A;he+=3){let b=_e[he],U=_e[he+1],B=_e[he+2],Q=K.morphAttributes.position;if(Q!==void 0){let X=K.morphTargetsRelative,oe=O.morphTargetInfluences;for(let te=0,ie=Q.length;te<ie;te++){let Se=oe[te];if(Se===0)continue;let ae=Q[te];X?(b+=ae.getX(he/3)*Se,U+=ae.getY(he/3)*Se,B+=ae.getZ(he/3)*Se):(b+=(ae.getX(he/3)-_e[he])*Se,U+=(ae.getY(he/3)-_e[he+1])*Se,B+=(ae.getZ(he/3)-_e[he+2])*Se)}}se.pushVertex(b,U,B)}if(Y.normal!==void 0){let he=Y.normal.array;for(let A=0,b=he.length;A<b;A+=3)se.pushNormal(he[A],he[A+1],he[A+2])}if(Y.color!==void 0){let he=Y.color.array;for(let A=0,b=he.length;A<b;A+=3)se.pushColor(he[A],he[A+1],he[A+2])}if(Y.uv!==void 0){let he=Y.uv.array;for(let A=0,b=he.length;A<b;A+=2)se.pushUv(he[A],he[A+1])}if(K.index!==null){let he=K.index.array;if(re.length>0)for(let A=0;A<re.length;A++){let b=re[A];if(W=ne===!0?O.material[b.materialIndex]:O.material,W!==void 0)for(let U=b.start,B=b.start+b.count;U<B;U+=3)se.pushTriangle(he[U],he[U+1],he[U+2],W)}else for(let A=0,b=he.length;A<b;A+=3)se.pushTriangle(he[A],he[A+1],he[A+2],W)}else if(re.length>0)for(let he=0;he<re.length;he++){let A=re[he];if(W=ne===!0?O.material[A.materialIndex]:O.material,W!==void 0)for(let b=A.start,U=A.start+A.count;b<U;b+=3)se.pushTriangle(b,b+1,b+2,W)}else for(let he=0,A=_e.length/3;he<A;he+=3)se.pushTriangle(he,he+1,he+2,W)}else if(O.isLine){M.multiplyMatrices(T,y);let W=K.attributes;if(W.position!==void 0){let ne=W.position.array;for(let Y=0,re=ne.length;Y<re;Y+=3)se.pushVertex(ne[Y],ne[Y+1],ne[Y+2]);if(W.color!==void 0){let Y=W.color.array;for(let re=0,_e=Y.length;re<_e;re+=3)se.pushColor(Y[re],Y[re+1],Y[re+2])}if(K.index!==null){let Y=K.index.array;for(let re=0,_e=Y.length;re<_e;re+=2)se.pushLine(Y[re],Y[re+1])}else{let Y=O.isLineSegments?2:1;for(let re=0,_e=ne.length/3-1;re<_e;re+=Y)se.pushLine(re,re+1)}}}else if(O.isPoints){M.multiplyMatrices(T,y);let W=K.attributes;if(W.position!==void 0){let ne=W.position.array;for(let Y=0,re=ne.length;Y<re;Y+=3)g.set(ne[Y],ne[Y+1],ne[Y+2],1),g.applyMatrix4(M),xe(g,O,ce)}}else O.isSprite&&(O.modelViewMatrix.multiplyMatrices(ce.matrixWorldInverse,O.matrixWorld),g.set(y.elements[12],y.elements[13],y.elements[14],1),g.applyMatrix4(T),xe(g,O,ce))}return Re===!0&&d.elements.sort(ge),d};function xe(ee,ce,Me){let Re=1/ee.w;ee.z*=Re,ee.z>=-1&&ee.z<=1&&(f=j(),f.id=ce.id,f.x=ee.x*Re,f.y=ee.y*Re,f.z=ee.z,f.renderOrder=ce.renderOrder,f.object=ce,f.rotation=ce.rotation,f.scale.x=ce.scale.x*Math.abs(f.x-(ee.x+Me.projectionMatrix.elements[0])/(ee.w+Me.projectionMatrix.elements[12])),f.scale.y=ce.scale.y*Math.abs(f.y-(ee.y+Me.projectionMatrix.elements[5])/(ee.w+Me.projectionMatrix.elements[13])),f.material=ce.material,d.elements.push(f))}function Ae(){if(t===n){let ee=new Q0;return C.push(ee),n++,t++,ee}return C[t++]}function Ne(){if(s===o){let ee=new Gn;return D.push(ee),o++,s++,ee}return D[s++]}function Oe(){if(c===l){let ee=new el;return N.push(ee),l++,c++,ee}return N[c++]}function Xe(){if(u===p){let ee=new tl;return z.push(ee),p++,u++,ee}return z[u++]}function j(){if(x===v){let ee=new nl;return q.push(ee),v++,x++,ee}return q[x++]}function ge(ee,ce){return ee.renderOrder!==ce.renderOrder?ee.renderOrder-ce.renderOrder:ee.z!==ce.z?ce.z-ee.z:ee.id!==ce.id?ee.id-ce.id:0}function fe(ee,ce){let Me=0,Re=1,be=ee.z+ee.w,P=ce.z+ce.w,H=-ee.z+ee.w,O=-ce.z+ce.w;return be>=0&&P>=0&&H>=0&&O>=0?!0:be<0&&P<0||H<0&&O<0?!1:(be<0?Me=Math.max(Me,be/(be-P)):P<0&&(Re=Math.min(Re,be/(be-P))),H<0?Me=Math.max(Me,H/(H-O)):O<0&&(Re=Math.min(Re,H/(H-O))),Re<Me?!1:(ee.lerp(ce,Me),ce.lerp(ee,1-Re),!0))}}};function zh(i,e={}){let t={alpha:!!e.alpha,antialias:!as(),depth:!0,stencil:!1,powerPreference:"low-power"},n=null,r=null,s=null,o=null,a="",c=!1,l=i.width,h=i.height,u=1,p,f,x=0,v=0,y={domElement:i,shadowMap:{},get software(){return a!=="webgl"},setPixelRatio(T){u=T,n?.setPixelRatio(T),s?.setPixelRatio(T)},setSize(T,M,S=!1){l=T,h=M,n?.setSize(T,M,S),s?.setSize(T,M)},render:m,dispose:I};function d(T){a!==T&&(a=T,i.dataset.renderer=T==="webgl"?"webgl":"software",e.onGraphicsChange?.(T))}function _(){if(r=Bh(i,"webgl2",t),!r||r.isContextLost())return!1;try{n=new fa({canvas:i,context:r,...t});for(let T of["outputColorSpace","toneMapping","toneMappingExposure"])y[T]!==void 0&&(n[T]=y[T]);return Object.assign(n.shadowMap,y.shadowMap),n.setPixelRatio(u),n.setSize(l,h,!1),!0}catch{return!1}}function g(T){if(!s){o=Z0(i);let M=Bh(o.canvas,"2d",{alpha:t.alpha});if(!M)throw Error("This browser could not create a Kingdom drawing surface.");s=(e.softwareRenderer||M3)(o.canvas,M),s.setPixelRatio(u),s.setSize(l,h)}x=performance.now()+Math.min(6e4,4e3*2**Math.min(v++,4)),d(T)}function m(T,M){if(!c){if(p=T,f=M,!n&&performance.now()>=x&&!_()&&g("software"),n&&!r.isContextLost()){if(a!=="webgl"||n.toneMapping!==y.toneMapping){for(let S of["outputColorSpace","toneMapping","toneMappingExposure"])y[S]!==void 0&&(n[S]=y[S]);Object.assign(n.shadowMap,y.shadowMap)}if(n.render(T,M),!r.isContextLost()){o&&(o.hide(),o=null,s.dispose(),s=null),v=0,d("webgl");return}}s||g("recovering"),s.render(T,M),o.show()}}function w(T){T.preventDefault(),!c&&(g("recovering"),p&&!i.ownerDocument.hidden&&i.clientWidth&&i.clientHeight&&(s.render(p,f),o.show()))}function E(){c||p&&!i.ownerDocument.hidden&&i.clientWidth&&i.clientHeight&&m(p,f)}function I(){c||(c=!0,p=f=null,i.removeEventListener("webglcontextlost",w),i.removeEventListener("webglcontextrestored",E),o?.hide(),s?.dispose(),n?.dispose(),r&&!r.isContextLost()&&r.getExtension("WEBGL_lose_context")?.loseContext())}return _()?d("webgl"):g("software"),i.addEventListener("webglcontextlost",w),i.addEventListener("webglcontextrestored",E),y}function Bh(i,e,t){try{return i.getContext(e,t)}catch{return null}}function v3(i,e,t,n,r,s,o){if(!e?.width||!e.height||e.complete===!1)return;let a=t[0].x*e.width,c=(1-t[0].y)*e.height,l=t[1].x*e.width-a,h=(1-t[1].y)*e.height-c,u=t[2].x*e.width-a,p=(1-t[2].y)*e.height-c,f=l*p-u*h;if(Math.abs(f)<.001)return;let x=r.x-n.x,v=r.y-n.y,y=s.x-n.x,d=s.y-n.y,_=(x*p-y*h)/f,g=(v*p-d*h)/f,m=(y*l-x*u)/f,w=(d*l-v*u)/f;if(o){let E=Math.sign(x*d-v*y)*.65,I=E/(Math.hypot(x,v)||1),T=E/(Math.hypot(y-x,d-v)||1),M=E/(Math.hypot(y,d)||1),S=v*I,C=-x*I,D=(d-v)*T,N=(x-y)*T,z=-d*M,q=y*M;i.beginPath(),i.moveTo(n.x+S,n.y+C),i.lineTo(r.x+S,r.y+C),i.lineTo(r.x+D,r.y+N),i.lineTo(s.x+D,s.y+N),i.lineTo(s.x+z,s.y+q),i.lineTo(n.x+z,n.y+q),i.closePath()}i.save(),i.clip(),i.transform(_,g,m,w,n.x-_*a-m*c,n.y-g*a-w*c),i.drawImage(e,0,0),i.restore()}function M3(i,e){let t=new _a,n=new Fe,r=new L(-.46,.82,.54).normalize(),s=new Fe(16777215),o={},a={},c={},l=document.createElement("canvas");l.width=128,l.height=86;let h,u=1;function p(v){let{clock:y,playing:d,colorDisplay:_,outcome:g}=v.uniforms,m=d.value>0,w=_.value>0,E=m?Math.floor(y.value*12):0,I=[w,E,Math.round(g.value*2)].join("/");if(I===h)return l;h=I;let T=l.getContext("2d"),M=67;T.fillStyle=w?"#25416a":"#172f26",T.fillRect(0,0,128,86),T.strokeStyle=w?"#8ec2dd":"#82bd79",T.lineWidth=2,T.beginPath(),T.moveTo(0,M),T.lineTo(128,M),T.stroke(),T.fillStyle=w?"#f6be5c":"#9ad985";for(let S=0;S<3;S++){let C=(151+S*50-E*2%150)%150-8;T.beginPath(),T.moveTo(C,M),T.lineTo(C+5,M-11),T.lineTo(C+10,M),T.fill()}return T.fillStyle=w?"#59edce":"#cfffb0",T.fillRect(29,M-9-Math.abs(Math.sin(E*.145))*22,9,9),l}function f(v,y){return y.x=(v.positionScreen.x+1)*i.width/2,y.y=(1-v.positionScreen.y)*i.height/2,y}function x(v,y){let d=i.width,_=i.height;if(!d||!_)return;e.globalAlpha=1,v.background?.isColor||v.fog?(e.fillStyle=(v.background||v.fog.color).getStyle(),e.fillRect(0,0,d,_)):e.clearRect(0,0,d,_),v.traverseVisible(m=>{m.material?.uniforms?.colorDisplay&&m.material.onBeforeRender(null,v,y,m.geometry,m)});let{elements:g}=t.projectScene(v,y,!0,!0);for(let m of g){let w=m.material;if(!w?.visible||w.opacity<=.01)continue;if(!m.v1){let I=w.map?.image;if(I?.width&&I.complete!==!1){let T=Math.abs(m.scale.x)*d/2,M=Math.abs(m.scale.y)*_/2;e.globalAlpha=w.opacity,e.drawImage(I,(m.x+1)*d/2-T/2,(1-m.y)*_/2-M/2,T,M)}continue}if(f(m.v1,o),f(m.v2,a),e.globalAlpha=w.opacity,e.beginPath(),e.moveTo(o.x,o.y),e.lineTo(a.x,a.y),!m.v3){e.strokeStyle=(w.color||s).getStyle(),e.lineWidth=Math.max(1,u),e.stroke();continue}if(w.isShaderMaterial&&!w.uniforms?.colorDisplay)continue;f(m.v3,c),e.lineTo(c.x,c.y),e.closePath(),n.copy(w.color||s),w.userData.cpuColor?n.multiply(w.userData.cpuColor):w.vertexColors&&n.multiply(m.color),w.isMeshBasicMaterial||n.multiplyScalar(.61+.55*Math.max(0,m.normalModel.dot(r)));let E=w.uniforms?.colorDisplay?p(w):w.userData.cpuTexture?w.userData.cpuCanvas||w.map?.image:null;(!E||!w.transparent)&&(e.fillStyle=n.getStyle(),e.fill()),E&&v3(e,E,m.uvs,o,a,c,w.userData.cubeFace)}e.globalAlpha=1}return{software:!0,shadowMap:{},render:x,setPixelRatio(v){u=Math.min(v,1)},setSize(v,y){let d=Math.min(u,1e3/Math.max(1,v,y)),_=Math.max(1,Math.round(v*d)),g=Math.max(1,Math.round(y*d));i.width!==_&&(i.width=_),i.height!==g&&(i.height=g)},dispose(){l.width=l.height=0}}}var y7=new Intl.NumberFormat("en-US",{maximumFractionDigits:2}),x7=new Intl.NumberFormat("en-US",{maximumFractionDigits:6}),_7=new Intl.NumberFormat("en-US",{maximumFractionDigits:0}),v7=new Intl.NumberFormat("en-US",{maximumFractionDigits:1}),M7=new Intl.NumberFormat("en-US",{maximumFractionDigits:3}),b7=new Intl.NumberFormat("en-US",{maximumFractionDigits:2});var S7=new Intl.NumberFormat("en-US",{maximumFractionDigits:20});var kh={common:"Common",uncommon:"Uncommon",rare:"Rare","super-rare":"Epic",epic:"Legendary",legendary:"Mythic",mythic:"Ancient",godly:"Godly"};var Vh=i=>"/assets/packs/"+i+".png";var T7=100/1e5;var il=Object.freeze(["Auto","Easy","Normal","Hard","Harder","Insane","Easy Demon","Medium Demon","Hard Demon","Insane Demon","Extreme Demon"]),I7=new Map(il.map((i,e)=>[i,e])),P7=Object.freeze([{level:0,tier:4,rarity:1,name:"Harder"},{level:3,tier:6,rarity:2,name:"Easy Demon"},{level:6,tier:7,rarity:3,name:"Medium Demon"},{level:8,tier:8,rarity:3,name:"Hard Demon"},{level:10,tier:9,rarity:4,name:"Insane Demon"},{level:13,tier:10,rarity:7,name:"Extreme Demon",rankFloor:151},{level:15,tier:11,rarity:12,name:"Extreme Demon",fullList:!0}].map(Object.freeze)),L7=Object.freeze([{level:0,tier:4,rarity:1,name:"Harder",label:"Common and Uncommon"},{level:3,tier:9,rarity:4,name:"Insane Demon",label:"Legendary"},{level:5,tier:10,rarity:5,name:"Extreme Demon",rankFloor:800,label:"Mythic"},{level:7,tier:10,rarity:6,name:"Extreme Demon",rankFloor:400,label:"Ancient"},{level:9,tier:10,rarity:11,name:"Extreme Demon",label:"Exotic through Apex"},{level:15,tier:11,rarity:12,name:"Impossible",label:"Impossible",fullList:!0}].map(Object.freeze)),b3=Object.freeze([{level:0,tier:4,rarity:1,name:"Harder",label:"Common and Uncommon"},{level:1,tier:5,rarity:2,name:"Insane",label:"Rare \xB7 Insane"},{level:2,tier:6,rarity:2,name:"Easy Demon",label:"Rare \xB7 Easy Demon"},{level:3,tier:7,rarity:3,name:"Medium Demon",label:"Epic \xB7 Medium Demon"},{level:4,tier:8,rarity:3,name:"Hard Demon",label:"Epic \xB7 Hard Demon"},{level:5,tier:9,rarity:4,name:"Insane Demon",label:"Legendary \xB7 Insane Demon"},{level:6,tier:10,rarity:4,name:"Extreme Demon",rankFloor:1500,label:"Legendary \xB7 Extreme Demon"},{level:7,tier:10,rarity:5,name:"Extreme Demon",rankFloor:800,label:"Mythic"},{level:8,tier:10,rarity:6,name:"Extreme Demon",rankFloor:400,label:"Ancient"},{level:9,tier:10,rarity:7,name:"Extreme Demon",rankFloor:151,label:"Exotic"},{level:10,tier:10,rarity:8,name:"Extreme Demon",rankFloor:76,label:"Celestial"},{level:11,tier:10,rarity:9,name:"Extreme Demon",rankFloor:30,label:"Secret"},{level:12,tier:10,rarity:11,name:"Extreme Demon",label:"Divine and Apex"},{level:15,tier:11,rarity:12,name:"Impossible",label:"Impossible",fullList:!0}].map(Object.freeze));var va=Object.freeze(b3.map((i,e)=>Object.freeze({...i,level:i.level+e}))),Hh=va.slice(1),S3=[.1,.22,.42,.68,1],D7=S3.length-1,U7=il.map((i,e)=>va.find(t=>t.tier>=e).level),N7=Array.from({length:va.at(-1).rarity+1},(i,e)=>va.find(t=>t.rarity>=e).level);function Gh(i){return i.label||i.name}var w3=[["Common","#bdc9db"],["Uncommon","#8de1b2"],["Rare","#85ceff"],["Epic","#cbaaff"],["Legendary","#ffd47a"],["Mythic","#ff96ad"],["Ancient","#f1b185"],["Exotic","#76e9cf"],["Celestial","#bbbaff"],["Secret","#f2a0f3"],["Divine","#ffebae"],["Apex","#e6d2ff"],["Impossible","#aeffcf"]],B7=Object.freeze(w3.map(([i,e],t)=>Object.freeze({id:i.toLowerCase(),label:i,color:e,index:t})));var E3=[{from:1,to:3,tier:11},{from:4,to:29,tier:10},{from:30,to:75,tier:9},{from:76,to:150,tier:8},{from:151,to:399,tier:7},{from:400,to:799,tier:6},{from:800,to:1499,tier:5}];function Wh(i,e){if(e!=="Extreme Demon")return e;let t=E3.find(n=>n.tier===i);return t?"Extreme Demon #"+t.from+"\u2013"+t.to:"Extreme Demon \xB7 unranked or #1500+"}var hs={shop:{level:2,name:"Coin packs",href:"#gacha/packs",art:"/assets/packs/coin.png",detail:"Spend coins on Common, Uncommon and Rare packs."},soon:{level:35,name:"Coming soon",href:"#economy/soon",icon:"clock",detail:"Coming soon"},mine:{level:3,name:"Coin mine",href:"#economy/mine",icon:"mine",art:"/assets/ui/coin-mine.webp",detail:"Tap for coins and build machines for steady income."},training:{level:3,name:"Upgrades",href:"#battle/training",icon:"buildTools",art:"/assets/ui/build-tools.webp",detail:"Run drills and strengthen your cards."},arcade:{level:4,name:"Games",href:"#battle/arcade",icon:"minigames",art:"/assets/ui/mini-games.webp",detail:"Play Geometry Dash courses to earn Demon Keys."},puzzle:{level:5,name:"Puzzle Games",href:"#battle/arcade",art:"/arcade-art/category-puzzle.webp",detail:"Play Ghess!, Minesweeper, Nonogram and Geometry Wordle."},fun:{level:8,name:"Fun Games",href:"#battle/arcade",art:"/arcade-art/category-fun.png",detail:"Play GDKrillion, Orb Roulette and Harder or Easier."},merge:{level:5,name:"Merge station",href:"#gacha/merge",icon:"grid",art:"/assets/ui/merge-cards.png",detail:"Fuse duplicate cards and claim gems."},demonSpecial:{level:5,name:"Special Demon banner",href:"#gacha/demon",icon:"demon",art:"/assets/faces/demon-hard.webp",detail:"Choose a level to focus with Demon Keys."},bulk:{level:7,name:"Custom draws & Open Max",href:"#gacha/demon",art:"/assets/ui/bulk-like.png",detail:"Draw up to 200 chests at once or use Open Max."},kingdom:{level:8,name:"Kingdom",href:"#kingdom",icon:"kingdom",art:"/interface-art/branding/winter-castle.webp",detail:"Build a village and discover visiting creators."},arena:{level:8,name:"Arena",href:"#battle/arena",icon:"arena",detail:"Fight opposing squads for coins and XP."},pvp:{level:8,name:"PVP Arena",href:"#battle/pvp",icon:"pvp",detail:"Build a squad and battle players for Elo."},army:{level:8,name:"Army mode",href:"#battle/army",icon:"battle",detail:"Deploy a squad in real-time battles."},cubes:{level:8,name:"Cube shop",href:"#economy/cubes",icon:"box",art:"/assets/ui/cube-shop-bag.webp",detail:"Buy cubes with Mana Orbs earned in your Kingdom."},upgrades:{level:10,name:"Upgrades",href:"#economy/upgrades",icon:"spark",art:"/assets/ui/gem-upgrades.png",detail:"Spend gems on draws and Stars on card health and attack."},clans:{level:10,name:"Clans",href:"#economy/mine",art:"/community-art/shield.webp",detail:"Join or create a clan in Economy."},trading:{level:15,name:"Trading",href:"#trading",icon:"trade",detail:"Find players and exchange cards at Level 15."},towerExpansion:{level:15,name:"Tower Level 3",href:"#kingdom",icon:"tower",detail:"Complete the Tower Level 2 buildings and upgrade your three-lot Kingdom."},demonPro:{level:7,name:"Pro Demon banner",href:"#gacha/demon",icon:"demon",art:"/assets/faces/demon-hard.webp",detail:"Spend five Demon Keys per draw for higher premium rarity odds."}},Xh={common:hs.shop.level,uncommon:hs.shop.level,rare:hs.shop.level,"super-rare":5,epic:8,legendary:14,mythic:20,godly:30},G7=[...Hh.map(i=>({level:i.level,name:Gh(i),href:"#gacha",difficulty:i.name,detail:i.fullList?"Eligible in Demon banners and Godly packs.":i.rarity===11?"Divine at #4\u201329 and Apex at #1\u20133 on the Extreme Demon list.":i.rankFloor?Wh(i.rarity,i.name)+".":"Available in eligible pack and banner draws."})),...Object.values(hs),...Object.entries(kh).filter(([i])=>Xh[i]>hs.shop.level).map(([i,e])=>({level:Xh[i],name:e+" pack",href:"#gacha/"+i,art:Vh(i),detail:"Available in the Pack shop."}))].sort((i,e)=>i.level-e.level);var X7=3600*1e3;var T3=i=>Math.ceil((120*i+17*i*(i-1)+i*(i-1)*(2*i-1)/3)*5/6);function us(i){let e=T3(i);return e<=100?e:100+Math.ceil((e-100)*13/10)}function qh(i){let e=Number.isSafeInteger(i)&&i>0?i:0,t=0,n=1;for(;us(n)<=e;)n*=2;for(;n-t>1;){let o=Math.floor((t+n)/2);us(o)<=e?t=o:n=o}let r=e-us(t),s=us(t+1)-us(t);return{level:t,xp:r,goal:s,total:e,ratio:r/s}}var q7=qh(Number.MAX_SAFE_INTEGER).level;var ds=Object.freeze({primary:"#ffffff",secondary:"#b0b0b0",glow:"#a88bff",glowEnabled:!1}),A3=Object.freeze({primary:"#beb5ff",secondary:"#3c3c3c",glow:"#beb5ff",glowEnabled:!0}),C3=Object.freeze({...ds,secondary:"#e0e0e0"}),Yh=i=>i.kit==="133"?A3:i.kit==="308"?C3:ds,R3=[["01","1","Common",null,"#65f6e1"],["02","107","Common",100,"#ffe683"],["06","6","Common","card-auto:discovery:1","#b1ff86"],["13","13","Common",160,"#cfebff"],["27","83","Uncommon","card-hard:discovery:1","#64ffc4"],["39","39","Uncommon",240,"#ffbb80"],["beacon-key","89","Uncommon","limbo:1","#8fffc4"],["90","90","Uncommon","holo-binder:1","#f993ef"],["22","25","Rare",400,"#bdb5ff"],["31","31","Rare",600,"#69ddff"],["56","56","Rare","card-harder:discovery:2","#ddff6e"],["riveted-grin","95","Rare","card-insane:discovery:2","#ff9d7c"],["75","49","Rare","mana-collection:2","#ffd397"],["199","199","Epic",1200,"#70b5ff"],["217","151","Epic","antimatter-binder:2","#ff9774"],["prism-switch","132","Epic","foil-fusion:2","#b4a3ff"],["134","109","Epic","spike-focus","#d3a2ff"],["321","159","Epic","endurance-focus","#81ffe3"],["305","289","Legendary","card-demon-hard:discovery:3","#ffde76"],["cinder-lock","467","Legendary","card-demon-insane:discovery:3","#ff8258"],["402","296","Legendary","demon-arena","#ffbc5b"],["170","240","Mythic","extreme-campaign-clear","#ff779c"],["aurora-gate","394","Mythic","extreme-elite-index","#78ffe6"],["462","115","Mythic","extreme-campaign-medals","#b9a3ff"],["classic","268","Mythic","extreme-arcade-tidal","#58edf6"]],I3=[["0","Common","battle-first"],["3","Common","mine-tap-count:1"],["4","Common","card-easy:discovery:1"],["5","Common","card-normal:discovery:1"],["12","Common","house-first"],["11","Common","opened-packs:1"],["16","Uncommon","mine-100"],["30","Uncommon","campaign-clears:2"],["46","Uncommon","training-25:2"],["62","Uncommon","arcade-clears:1"],["84","Uncommon","building-variety:1"],["35","Rare","machine-count:2"],["98","Rare","kingdom-visits:2"],["111","Rare","card-demon-easy:discovery:2"],["121","Rare","land-first:2"],["123","Rare","tree-removal"],["127","Rare","saw-focus:2"],["100","Rare","full-squad-wins:2"],["133","Epic","card-demon-medium:discovery:3"],["139","Epic","tower-3"],["181","Epic","trade-first:2"],["232","Epic","trained-roster:2"],["291","Epic","mine-1m"],["371","Legendary","gem-upgrade-pair:2"],["376","Legendary",8e3],["409","Legendary","three-drill-levels:2"],["458","Legendary","arena-knockouts"],["459","Legendary","army-trilogy:30"],["483","Mythic","extreme-apex-index"],["308","Mythic","no-lifer"]],P3=i=>"/cube-faces/kit-"+i+".webp";var rl=[...R3,...I3.map(([i,e,t])=>[i,i,e,t])].map(([i,e,t,n,r=ds.primary])=>{let s=typeof n=="number"?n:0,o=typeof n=="string"?n:null;return{id:i,number:e,kit:e,name:"Cube #"+e,rarity:t,price:s,achievementId:o,unlock:s?"mana":o?"achievement":"starter",color:r,icon:P3(e),purchaseXp:s?6+Math.floor(4*Math.log10(s*10)):0}}),Q7=new Map(rl.map(i=>[i.id,i])),e6=new Map(rl.filter(i=>i.achievementId).map(i=>[i.achievementId,i]));var t6=rl[0];var L3="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!";var i6=Math.ceil(L3.length/8);var r6=new Set(".,:\xB7\u2026-\u2013\u2014\u2212_?@=/~+");var sl=14,D3=new Map,U3=new Map;var N3=new Map;var ps=i=>[1,3,5].map(e=>parseInt(i.slice(e,e+2),16)),Ma=i=>i.palette||Yh(i),F3=i=>[i.kit,Ma(i).primary,Ma(i).secondary].join(":");function ol(i,e,t,n=96){let r=i.get(e);i.delete(e),!r&&i.size>=n&&i.delete(i.keys().next().value);let s=r||Promise.resolve().then(t);return i.set(e,s),r||s.catch(()=>{i.get(e)===s&&i.delete(e)}),s}function fs(i,e){let t=document.createElement("canvas");return t.width=i,t.height=e,t}function al(i){for(let e=3;e<i.length;e+=4)if(i[e]>=64)return!0;return!1}function Zh(i,e){let t=ps(e||"#ffffff");for(let n=0;n<i.length;n+=4){let r=i[n+3]/255;if(r!==1){for(let s=0;s<3;s++)i[n+s]=i[n+s]*r+t[s]*(1-r);i[n+3]=255}}}function Jh(i){return ol(D3,i,async()=>{let e=new Image;e.src=i,await e.decode();let t=fs(e.naturalWidth,e.naturalHeight).getContext("2d",{willReadFrequently:!0});t.drawImage(e,0,0);let n=t.getImageData(0,0,e.naturalWidth,e.naturalHeight);if(!al(n.data))throw Error("Cube artwork unavailable.");return n})}function O3(i,e){let t=new Uint8ClampedArray(i.length),n=ps(e.primary),r=ps(e.secondary);for(let s=0;s<i.length;s+=4){let o=i[s]/255,a=i[s+1]/255,c=i[s+2];for(let l=0;l<3;l++)t[s+l]=o*n[l]+a*r[l]+c;t[s+3]=i[s+3]}return t}function B3(i,e){let t=new Uint8ClampedArray(i),n=ps(e.primary),r=ps(e.secondary);for(let s=0;s<t.length;s+=4){let o=i[s];if(o<12||!t[s+3])continue;let a=o<90?r:n,c=o<90?176:255;for(let l=0;l<3;l++)t[s+l]=i[s+l]*a[l]/c}return t}function z3(i){return ol(U3,F3(i),async()=>{let e=await Jh(i.kit==="376"?i.icon:"/icon-kit/"+i.kit+".png"),t=(i.kit==="376"?B3:O3)(e.data,Ma(i));return new ImageData(t,e.width,e.height)})}async function ll(i){let e=await z3(i),t=fs(e.width,e.height),n=t.getContext("2d",{willReadFrequently:!0});if(!n||n.isContextLost?.())throw Error("Cube surface unavailable.");return n.putImageData(e,0,0),t}function $h(i){let{glow:e,glowEnabled:t}=Ma(i);return t?ol(N3,i.kit+":"+e,async()=>{let n=await ll(i),r=sl;if(i.kit==="133"){let l=await Jh("/icon-kit/133-outline.png"),h=fs(l.width,l.height),u=h.getContext("2d");return u.putImageData(l,0,0),u.globalCompositeOperation="source-in",u.fillStyle=e,u.fillRect(0,0,h.width,h.height),u.globalCompositeOperation="destination-out",u.drawImage(n,r,r),h}let s=fs(n.width,n.height),o=s.getContext("2d");o.drawImage(n,0,0),o.globalCompositeOperation="source-in",o.fillStyle=e,o.fillRect(0,0,n.width,n.height);let a=fs(n.width+2*r,n.height+2*r),c=a.getContext("2d");c.shadowBlur=r*.8,c.shadowColor=e,c.drawImage(s,r,r),c.shadowBlur=0;for(let[l,h]of[[2,0],[-2,0],[0,2],[0,-2]])c.drawImage(s,r+l,r+h);return c.globalCompositeOperation="destination-out",c.drawImage(n,r,r),a}):Promise.resolve(null)}var cl={depth:.43,bevel:.031,forms:[[.5,.34,.62,.44,.045],[.15,.8,.19,.25,.015],[.85,.8,.19,.25,.015]]},Kh={376:{depth:.65,bevel:.042,forms:[[.5,.61,.39,.3,-.027],[.5,.59,.32,.24,.043],[.83,.24,.05,.05,.014],[.65,.24,.05,.05,.014]]},4:{depth:.46,bevel:.038,forms:[[.5,.51,.66,.62,.041]]},5:{depth:.45,bevel:.034,forms:[[.5,.59,.66,.51,.035]]},11:{depth:.45,bevel:.033,forms:[[.5,.55,.6,.54,.038]]},12:{depth:.46,bevel:.038,forms:[[.5,.51,.66,.61,.046],[.5,.28,.34,.2,-.019]]},13:{depth:.45,bevel:.033,forms:[[.5,.66,.62,.42,.037]]},39:{depth:.45,bevel:.033,forms:[[.5,.52,.62,.59,.046],[.5,.3,.35,.21,-.021]]},46:{depth:.46,bevel:.035,forms:[[.5,.53,.64,.56,.046]]},56:{depth:.46,bevel:.037,forms:[[.5,.51,.64,.61,.046],[.28,.53,.23,.24,-.015],[.72,.53,.23,.24,-.015]]},62:{depth:.46,bevel:.039,forms:[[.5,.51,.66,.63,.048]]},90:{depth:.44,bevel:.034,forms:[[.5,.53,.64,.58,.041],[.26,.86,.17,.21,.042],[.74,.86,.17,.21,.042],[.5,.46,.39,.34,-.042],[.51,.24,.31,.2,.026]]},95:{depth:.43,bevel:.033,forms:[[.5,.52,.62,.58,.044],[.5,.39,.37,.24,-.031]]},98:{depth:.44,bevel:.03,forms:[[.5,.52,.68,.61,.049],[.29,.33,.22,.17,.011],[.71,.33,.22,.17,.011],[.5,.14,.47,.24,.014]]},100:{depth:.46,bevel:.041,forms:[[.5,.52,.66,.62,.043],[.25,.69,.17,.19,.027],[.75,.69,.17,.19,.027],[.5,.34,.3,.29,-.04],[.5,.28,.23,.15,.017]]},107:{depth:.44,bevel:.036,forms:[[.5,.51,.68,.65,.039]]},109:{depth:.43,bevel:.03,forms:[[.49,.76,.53,.32,.061],[.61,.35,.48,.4,.054]]},115:{depth:.4,bevel:.03,forms:[[.67,.55,.36,.38,.076],[.27,.34,.29,.33,.043],[.15,.67,.15,.29,.017],[.5,.54,.13,.17,-.019],[.86,.54,.12,.16,-.016]]},121:{depth:.43,bevel:.033,forms:[[.5,.48,.57,.52,.056],[.5,.76,.51,.3,.036],[.31,.48,.19,.16,-.018],[.69,.48,.19,.16,-.018]]},123:{depth:.43,bevel:.032,forms:[[.26,.52,.32,.56,.043],[.76,.52,.32,.56,.043]]},127:{depth:.44,bevel:.034,forms:[[.5,.51,.6,.55,.04],[.185,.565,.23,.24,.056],[.805,.565,.23,.24,.056],[.5,.36,.35,.24,.022]]},132:{depth:.43,bevel:.034,forms:[[.5,.51,.53,.46,.059],[.5,.81,.43,.2,.026],[.5,.19,.43,.2,.026]]},133:{depth:.3,bevel:.014,forms:[[.5,.5,.39,.39,.036]]},151:{depth:.47,bevel:.036,forms:[[.5,.44,.59,.58,.039],[.5,.48,.41,.3,-.024],[.5,.48,.33,.23,.029]]},159:{depth:.46,bevel:.056,forms:[[.5,.5,.67,.64,.071],[.26,.515,.22,.17,-.024],[.75,.52,.22,.17,-.024],[.5,.34,.25,.18,.023]]},181:{depth:.39,bevel:.029,forms:[[.5,.63,.29,.36,.055],[.5,.29,.29,.3,.034],[.21,.58,.23,.4,.02],[.79,.58,.23,.4,.02]]},232:{depth:.41,bevel:.031,forms:[[.43,.49,.55,.58,.045],[.68,.48,.26,.35,.051]]},240:{depth:.42,bevel:.032,forms:[[.49,.65,.6,.43,.066],[.34,.48,.23,.22,-.024],[.86,.46,.15,.18,-.018],[.65,.42,.16,.2,.028],[.32,.13,.18,.16,.023],[.62,.12,.16,.16,.02],[.86,.11,.12,.15,.018]]},268:{depth:.44,bevel:.035,forms:[[.5,.51,.63,.64,.029],[.31,.51,.23,.25,.056],[.69,.51,.23,.25,.056]]},291:{depth:.45,bevel:.035,forms:[[.5,.51,.65,.62,.03],[.205,.557,.219,.25,.077],[.795,.557,.219,.25,.077],[.5,.24,.18,.17,.02]]},296:{depth:.45,bevel:.038,forms:[[.5,.51,.65,.63,.032],[.254,.546,.229,.244,.071],[.744,.546,.229,.244,.071]]},308:{depth:.34,bevel:.014,forms:[[.41,.78,.33,.24,.052],[.59,.2,.33,.24,.052],[.5,.5,.14,.14,.032]]},371:{depth:.44,bevel:.036,forms:[[.5,.51,.64,.63,.03],[.258,.528,.28,.235,.057],[.752,.528,.28,.235,.057]]},394:{depth:.4,bevel:.028,forms:[[.43,.48,.56,.54,.048],[.77,.43,.25,.21,.037]]},458:{depth:.43,bevel:.037,forms:[[.5,.52,.64,.6,.042],[.305,.51,.188,.3,.062],[.697,.51,.188,.3,.062],[.114,.23,.18,.22,.023],[.886,.23,.18,.22,.023]]},459:cl,"459-bgram":cl,"459-sunix":cl,467:{depth:.45,bevel:.037,forms:[[.5,.51,.65,.61,.034],[.2,.54,.24,.27,.041],[.8,.54,.24,.27,.041]]},483:{depth:.43,bevel:.034,forms:[[.45,.42,.6,.54,.051],[.9,.82,.12,.12,.036]]}};var hl=i=>Kh[i];function k3(i,e,t){let n=0;for(let[r,s,o,a,c]of i){let l=((e-r)/o)**2+((t-s)/a)**2;l<1&&(n+=c*(1-l)**2)}return n}function jh(i,{width:e,height:t,centerY:n,depth:r,forms:s,paths:o}){let a=r/2,c=i.getAttribute("position"),l=[],h=[],u=[],p=[],f=new L,x=(T,M)=>Math.round(T*1e5)+","+Math.round(M*1e5),v=(T,M)=>T<M?T+";"+M:M+";"+T,y=new Set;for(let{outer:T,holes:M}of o)for(let S of[T,...M]){let C=S.map(([D,N])=>x((D-.5)*e,(N-.5)*t+n));C.forEach((D,N)=>y.add(v(D,C[(N+1)%C.length])))}let d=(T,M,S)=>{let C=T/e+.5,D=(M-n)/t+.5,N=a*.14*nn.smoothstep(D,.71,1);return S*(a-N+k3(s,C,D))};function _(T,M,S,C){let D=d(T,M,1),N=.001;f.set((D-d(T+N,M,1))/N,(D-d(T,M+N,1))/N,1).normalize(),l.push(T,M,C*(S??D)),h.push(f.x,f.y,C*f.z),u.push(T/e+.5,(M-n)/t+.5)}function g(T,M,S){let C=c.getX(T),D=c.getY(T),N=c.getX(T+1),z=c.getY(T+1),q=c.getX(T+2),G=c.getY(T+2),se=(N-C)/M,Z=(z-D)/M,de=(q-C)/M,xe=(G-D)/M,Ae=x(C,D),Ne=x(N,z),Oe=x(q,G),Xe=y.has(v(Ae,Ne)),j=y.has(v(Ae,Oe)),ge=y.has(v(Ne,Oe)),fe=d(C,D,1),ee=d(N,z,1),ce=d(q,G,1),Me=(Re,be)=>{let P=be===0&&Xe?nn.lerp(fe,ee,Re/M):Re===0&&j?nn.lerp(fe,ce,be/M):Re+be===M&&ge?nn.lerp(ee,ce,be/M):void 0;_(C+Re*se+be*de,D+Re*Z+be*xe,P,S)};for(let Re=0;Re<M;Re++)for(let be=0;be<M-Re;be++)Me(Re,be),Me(Re+1,be),Me(Re,be+1),Re+be<M-1&&(Me(Re+1,be),Me(Re+1,be+1),Me(Re,be+1))}let m=i.groups.filter(T=>T.materialIndex===0).reduce((T,M)=>T+M.count/3,0),w=m>90?2:m>30?3:4;for(let{start:T,count:M,materialIndex:S}of i.groups)for(let C=T;C<T+M;C+=3){if(S===0){g(C,w,Math.sign(c.getZ(C)));continue}for(let D=C;D<C+3;D++){let N=c.getX(D),z=c.getY(D),q=c.getZ(D),G=Math.abs(q)/a;p.push(N,z,q+(d(N,z,Math.sign(q))-Math.sign(q)*a)*G**2)}}let E=new ct().setAttribute("position",new Ze(p,3));E.computeVertexNormals();let I=new ct().setAttribute("position",new Ze(l,3)).setAttribute("normal",new Ze(h,3)).setAttribute("uv",new Ze(u,2));return{body:E,face:I}}var Qh={376:{width:1,height:1,paths:[{outer:[[.03,1],[.97,1],[1,.97],[1,.1],[.9,0],[.1,0],[0,.1],[0,.97]],holes:[]}]},308:{width:1,height:1,paths:[{outer:[[.04375,.99583],[.36823,.99583],[.2375,.93182],[.14375,.8625],[.07535,.77083],[.00417,.62333],[0,.9625],[.0125,.98409]],holes:[]},{outer:[[.67344,.99583],[.94583,1],[.97917,.98409],[.99167,.95417],[.92436,.72083],[.84722,.57083],[.7875,.50076],[.72917,.45365],[.6625,.41042],[.5875,.37564],[.58292,.37917],[.64722,.4875],[.6747,.5875],[.68229,.64583],[.67969,.7375],[.64015,.94583],[.64271,.97083]],holes:[]},{outer:[[.41458,.97083],[.4875,.97348],[.52917,.96389],[.57083,.94042],[.60556,.90417],[.62348,.87083],[.63333,.82083],[.63056,.77917],[.60769,.72083],[.57083,.67576],[.52917,.65208],[.3375,.62135],[.22083,.56458],[.14722,.50417],[.09271,.44583],[.0125,.32031],[.00682,.32917],[.01042,.4125],[.03485,.54583],[.07604,.67083],[.12708,.77083],[.18409,.84583],[.25417,.90758],[.3125,.94103]],holes:[]},{outer:[[.99271,.6875],[.99583,.69219],[1,.67917],[.98182,.5375],[.94792,.39583],[.89635,.27083],[.81742,.15417],[.72857,.07917],[.62083,.03397],[.50417,.025],[.45417,.04231],[.42083,.06591],[.38438,.1125],[.36696,.17083],[.37564,.24583],[.40985,.30417],[.47917,.35],[.6375,.36771],[.6875,.38438],[.77917,.43485],[.89583,.53906]],holes:[]},{outer:[[.39236,.6125],[.4125,.62],[.41562,.6125],[.35278,.5125],[.32652,.42083],[.31818,.35417],[.32652,.20417],[.35804,.0625],[.35625,.02917],[.32083,0],[.0375,.00278],[.01818,.02083],[.00863,.04583],[.02604,.12083],[.07652,.27917],[.14318,.4125],[.1875,.46944],[.24583,.52396],[.32917,.58269]],holes:[]},{outer:[[.47708,.60417],[.52083,.60804],[.54583,.59896],[.58958,.5625],[.60625,.52917],[.60769,.47917],[.59583,.44643],[.57083,.41632],[.52917,.39231],[.47083,.39231],[.4375,.40868],[.41042,.4375],[.39231,.47917],[.39271,.52083],[.40682,.55417],[.42917,.58125]],holes:[]},{outer:[[.99444,.37083],[1,.0375],[.98889,.0125],[.9625,0],[.63571,.00417],[.75417,.06042],[.85625,.1375],[.93182,.2375]],holes:[]}]},1:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.025],[.03306,0],[.98347,.00833],[1,.03333],[.99174,.98333],[.96694,1],[.03306,1]],holes:[[[.71901,.71667],[.71901,.28333],[.28099,.28333],[.28099,.70833],[.29752,.71667]]]},{outer:[[.36364,.60833],[.3719,.375],[.39669,.35833],[.61157,.35833],[.64463,.39167],[.63636,.61667],[.60331,.64167],[.39669,.64167]],holes:[]}]},3:{width:1,height:.991736,paths:[{outer:[[.57025,.95833],[.57851,.65833],[.46281,.65833],[.42149,.65],[.39669,.625],[.39669,.36667],[.44628,.33333],[.57851,.33333],[.57025,.05],[.60331,0],[.96694,0],[1,.03333],[1,.96667],[.96694,1],[.60331,1]],holes:[]},{outer:[[.00826,.975],[.00826,.025],[.03306,0],[.50413,0],[.52893,.03333],[.52893,.25],[.50413,.275],[.35537,.275],[.35537,.725],[.50413,.725],[.52893,.75],[.52893,.975],[.50413,1],[.03306,1]],holes:[]}]},4:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.025],[.03306,0],[.98347,.00833],[1,.03333],[.99174,.98333],[.96694,1],[.03306,1]],holes:[]}]},5:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.01653,.3],[.04959,.28333],[.2314,.28333],[.27273,.3],[.28099,.46667],[.36364,.46667],[.35537,.325],[.40496,.28333],[.59504,.28333],[.63636,.3],[.64463,.46667],[.72727,.46667],[.71901,.33333],[.7438,.29167],[.95868,.28333],[.99174,.30833],[1,.96667],[.98347,.99167],[.03306,1]],holes:[]},{outer:[[.00826,.2],[.00826,.025],[.03306,0],[.96694,0],[1,.03333],[1,.19167],[.96694,.225],[.03306,.225]],holes:[]}]},12:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.025],[.03306,0],[.98347,.00833],[1,.03333],[.99174,.98333],[.96694,1],[.03306,1]],holes:[]}]},13:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.38333],[.04132,.35833],[.36364,.35833],[.36364,.275],[.02479,.275],[.00826,.25],[.00826,.025],[.03306,0],[.98347,.00833],[1,.03333],[1,.24167],[.98347,.275],[.64463,.275],[.63636,.35],[.96694,.35833],[.99174,.375],[.99174,.98333],[.96694,1],[.03306,1]],holes:[]}]},16:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.725],[.12397,.6],[.03306,.6],[.00826,.575],[.00826,.425],[.03306,.4],[.12397,.4],[.12397,.38333],[.00826,.275],[.00826,.025],[.03306,0],[.28099,0],[.38843,.11667],[.40496,.11667],[.39669,.05],[.41322,.00833],[.57851,0],[.60331,.025],[.61157,.11667],[.72727,0],[.98347,.00833],[1,.03333],[1,.26667],[.87603,.4],[.97521,.4],[.99174,.41667],[1,.56667],[.97521,.6],[.87603,.60833],[1,.73333],[.99174,.98333],[.96694,1],[.72727,1],[.60331,.875],[.60331,.96667],[.57851,1],[.41322,.99167],[.39669,.95833],[.40496,.89167],[.38843,.88333],[.28099,1],[.03306,1]],holes:[]}]},30:{width:1,height:.991736,paths:[{outer:[[.19835,.79167],[.08264,.48333],[.21488,.19167],[.47934,.08333],[.53719,.08333],[.80165,.2],[.91736,.475],[.91736,.51667],[.79339,.80833],[.68595,.84167],[.55372,.90833],[.47934,.91667]],holes:[]},{outer:[[.59504,.95],[.61157,.90833],[.82645,.825],[.90083,.625],[.92562,.6],[.97521,.6],[1,.63333],[.99174,.98333],[.96694,1],[.6281,1]],holes:[]},{outer:[[.00826,.975],[.00826,.625],[.02479,.6],[.08264,.6],[.17355,.81667],[.39669,.90833],[.40496,.975],[.38017,1],[.03306,1]],holes:[]},{outer:[[.82645,.175],[.61983,.09167],[.60331,.03333],[.61983,.00833],[.96694,0],[.99174,.01667],[1,.35833],[.97521,.39167],[.91736,.39167]],holes:[]},{outer:[[.00826,.375],[.00826,.025],[.03306,0],[.38017,0],[.40496,.03333],[.39669,.08333],[.17355,.175],[.09917,.375],[.04959,.4]],holes:[]}]},31:{width:1,height:.991736,paths:[{outer:[[.31405,.725],[.24793,.64167],[.21488,.54167],[.22314,.41667],[.28099,.30833],[.36364,.24167],[.47107,.20833],[.54545,.20833],[.66942,.25833],[.73554,.325],[.78512,.43333],[.78512,.55833],[.75207,.65],[.66942,.74167],[.57025,.78333],[.42975,.78333]],holes:[]},{outer:[[.53719,.975],[.54545,.825],[.67769,.775],[.72727,.73333],[.78512,.65833],[.82645,.54167],[.98347,.54167],[1,.56667],[.99174,.98333],[.96694,1],[.56198,1]],holes:[]},{outer:[[.81818,.45],[.78512,.34167],[.71074,.25],[.61157,.19167],[.54545,.175],[.53719,.025],[.56198,0],[.96694,0],[.99174,.01667],[1,.43333],[.96694,.46667],[.84298,.46667]],holes:[]},{outer:[[.00826,.975],[.00826,.55833],[.03306,.53333],[.16529,.53333],[.19008,.55833],[.22314,.66667],[.30579,.75833],[.46281,.83333],[.47107,.96667],[.43802,1],[.03306,1]],holes:[]},{outer:[[.00826,.44167],[.00826,.025],[.03306,0],[.45455,.00833],[.47107,.03333],[.46281,.16667],[.33884,.21667],[.23967,.30833],[.19835,.38333],[.19008,.44167],[.16529,.46667],[.03306,.46667]],holes:[]}]},35:{width:1,height:.991736,paths:[{outer:[[.00826,.96667],[.00826,.69167],[.04132,.65833],[.21488,.65],[.04959,.60833],[.00826,.58333],[.01653,.30833],[.08264,.3],[.19008,.40833],[.00826,.06667],[.01653,.01667],[.04132,0],[.31405,0],[.34711,.05],[.33884,.2],[.35537,.2],[.39669,.03333],[.42975,0],[.67769,0],[.70248,.025],[.70248,.075],[.59504,.18333],[.91736,.00833],[.97521,.00833],[1,.04167],[.99174,.31667],[.96694,.34167],[.79339,.35],[.95868,.39167],[1,.43333],[1,.66667],[.97521,.7],[.91736,.7],[.81818,.59167],[.96694,.89167],[.98347,.9],[.99174,.975],[.96694,1],[.67769,.99167],[.66116,.96667],[.65289,.78333],[.60331,.975],[.57851,1],[.31405,.99167],[.29752,.95833],[.30579,.925],[.40496,.825],[.39669,.81667],[.21488,.925],[.04959,1]],holes:[]}]},46:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.24167],[.04132,.21667],[.22314,.21667],[.22314,.025],[.24793,0],[.7686,.00833],[.78512,.03333],[.78512,.21667],[.96694,.21667],[1,.25],[.99174,.98333],[.96694,1],[.03306,1]],holes:[]}]},62:{width:1,height:.991736,paths:[{outer:[[0,.96667],[0,.025],[.03306,0],[.96694,0],[.99174,.025],[.98347,.98333],[.96694,1],[.03306,1]],holes:[]}]},84:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.025],[.025,0],[.975,0],[1,.025],[.99167,.98333],[.975,1],[.03333,1]],holes:[]}]},90:{width:.97561,height:1,paths:[{outer:[[.19167,.98374],[.175,.95935],[.15,.97561],[.05833,.97561],[0,.9187],[0,.82927],[.025,.78862],[.03333,.69919],[.03333,.27642],[.025,.17886],[0,.13821],[.00833,.03252],[.05,0],[.15,0],[.175,.02439],[.825,.02439],[.85,0],[.95833,0],[1,.04878],[1,.14634],[.975,.17886],[.96667,.27642],[.96667,.70732],[.975,.78862],[1,.82927],[1,.93496],[.95,.97561],[.85,.97561],[.825,.95935],[.79167,.99187],[.70833,1],[.65,.97561],[.63333,.93496],[.36667,.93496],[.33333,.98374],[.3,1],[.23333,1]],holes:[]}]},111:{width:.992126,height:1,paths:[{outer:[[.34127,.91339],[.29365,.91339],[.07143,.97638],[.03175,.9685],[.09524,.66929],[.00794,.51969],[.00794,.48031],[.09524,.33858],[.09524,.30709],[.03175,.03937],[.07937,.0315],[.34127,.09449],[.48413,.00787],[.52381,.00787],[.66667,.09449],[.70635,.09449],[.92857,.0315],[.97619,.0315],[.98413,.07087],[.9127,.33071],[1,.47244],[1,.52756],[.9127,.68504],[.98413,.96063],[.96825,.97638],[.93651,.97638],[.71429,.91339],[.66667,.91339],[.51587,1],[.49206,1]],holes:[]}]},121:{width:1,height:.91791,paths:[{outer:[[.26119,.96748],[.1194,.9187],[.06716,.86179],[.02985,.78862],[.00746,.69919],[.00746,.58537],[.06716,.42276],[.06716,.30081],[.05224,.23577],[.07463,.21951],[.06716,.01626],[.08209,0],[.91791,0],[.93284,.02439],[.92537,.21951],[.94776,.23577],[.93284,.30081],[.93284,.42276],[.99254,.57724],[.99254,.69919],[.94776,.8374],[.8806,.9187],[.82836,.94309],[.60448,.99187],[.40299,.99187]],holes:[]}]},123:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.025],[.03333,0],[.59167,0],[.40833,.25],[.375,.275],[.40833,.325],[.425,.325],[.58333,.46667],[.58333,.49167],[.36667,.7],[.60833,1],[.03333,1]],holes:[]},{outer:[[.44167,.7],[.44167,.68333],[.65,.48333],[.65,.46667],[.45,.30833],[.44167,.28333],[.66667,0],[.975,0],[1,.03333],[1,.96667],[.975,1],[.675,1]],holes:[]}]},127:{width:1,height:.952381,paths:[{outer:[[.03175,.99167],[.03175,.65],[0,.575],[.00794,.48333],[.02381,.46667],[.02381,.01667],[.04762,0],[.96825,.00833],[.97619,.46667],[.99206,.48333],[1,.575],[.96825,.65],[.96825,.99167],[.92857,.99167],[.80952,.875],[.61905,.95833],[.43651,.96667],[.30159,.93333],[.21429,.875],[.19048,.875],[.04762,1]],holes:[]}]},133:{width:1,height:1,paths:[{outer:[[.0082,.96721],[.09016,.80328],[.01639,.79508],[.0082,.7623],[.09836,.61475],[.01639,.59836],[.06557,.48361],[.01639,.40164],[.10656,.36885],[.0082,.22951],[.0082,.19672],[.07377,.19672],[.08197,.17213],[.0082,.01639],[.05738,.01639],[.19672,.09016],[.20492,.0082],[.2377,.0082],[.38525,.09836],[.40164,.01639],[.5082,.06557],[.59836,.01639],[.61475,.09836],[.63934,.09836],[.78689,0],[.81148,.08197],[.98361,.0082],[.9918,.03279],[.90984,.19672],[.9918,.20492],[.9918,.2377],[.90164,.37705],[.98361,.40164],[.93443,.51639],[.98361,.59836],[.90164,.61475],[.90164,.63934],[.9918,.77049],[.98361,.80328],[.91803,.80328],[.91803,.81967],[.9918,.98361],[.95082,.98361],[.80328,.90984],[.79508,.9918],[.77049,.9918],[.62295,.90164],[.59836,.98361],[.48361,.93443],[.40164,.98361],[.36885,.89344],[.22951,.9918],[.19672,.9918],[.19672,.91803],[.17213,.91803],[.02459,.9918]],holes:[]}]},139:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.59167],[.025,.56667],[.1,.56667],[.1,.43333],[.03333,.43333],[0,.4],[0,.025],[.025,0],[.40833,0],[.43333,.025],[.43333,.1],[.56667,.1],[.56667,.025],[.59167,0],[.975,0],[1,.025],[1,.4],[.975,.43333],[.9,.43333],[.9,.56667],[.975,.56667],[1,.59167],[.99167,.98333],[.975,1],[.6,1],[.56667,.96667],[.56667,.9],[.43333,.9],[.43333,.96667],[.40833,1],[.03333,1]],holes:[[[.43333,.56667],[.31667,.56667],[.31667,.58333],[.4,.58333],[.41667,.6],[.425,.68333]],[[.58333,.6],[.6,.58333],[.68333,.58333],[.68333,.56667],[.56667,.56667],[.575,.68333]],[[.43333,.43333],[.43333,.31667],[.41667,.31667],[.41667,.4],[.4,.41667],[.31667,.41667],[.325,.43333]],[[.68333,.43333],[.68333,.41667],[.6,.41667],[.58333,.4],[.58333,.31667],[.56667,.31667],[.575,.43333]]]}]},181:{width:1,height:.983871,paths:[{outer:[[.37097,.96721],[.32258,.90164],[.29032,.95082],[.19355,.98361],[.07258,.9918],[.00806,.95902],[.07258,.7623],[.16935,.71311],[.19355,.66393],[.25806,.65574],[.25806,.61475],[.10484,.59836],[.00806,.5082],[.01613,.46721],[.1129,.41803],[.12903,.36885],[.21774,.35246],[.21774,.30328],[.16129,.33607],[.09677,.33607],[.03226,.27869],[.00806,.11475],[.03226,.04918],[.09677,0],[.35484,.0082],[.3871,.03279],[.42742,.0082],[.58065,.0082],[.6129,.03279],[.64516,.0082],[.78226,0],[.94355,.01639],[1,.13934],[.97581,.27049],[.90323,.33607],[.78226,.30328],[.78226,.33607],[.79839,.36066],[.8629,.36066],[.89516,.41803],[.96774,.44262],[.99194,.51639],[.87903,.60656],[.74194,.61475],[.74194,.65574],[.81452,.66393],[.83871,.71311],[.92742,.7541],[.93548,.83607],[.99194,.90984],[.99194,.96721],[.91935,.9918],[.77419,.97541],[.67742,.90164],[.59677,.9918],[.44355,1]],holes:[]}]},232:{width:1,height:1,paths:[{outer:[[.00833,.98333],[0,.95833],[0,.76667],[.04167,.74167],[.09167,.76667],[.09167,.73333],[.01667,.5],[0,.275],[.01667,.16667],[.125,.00833],[.63333,0],[.64167,.025],[.625,.075],[.65,.08333],[.65,.025],[.675,0],[.91667,0],[1,.16667],[.99167,.80833],[.8,1],[.04167,1]],holes:[]}]},371:{width:1,height:.896296,paths:[{outer:[[.05926,.97521],[.05926,.75207],[.01481,.73554],[0,.70248],[0,.52893],[.05926,.38017],[.05926,.02479],[.11852,0],[.8963,0],[.93333,.01653],[.94074,.39669],[.99259,.50413],[.99259,.72727],[.94074,.75207],[.93333,.98347],[.87407,1],[.11111,1]],holes:[]}]},409:{width:1,height:1,paths:[{outer:[[0,.875],[0,.825],[.05,.76667],[0,.725],[0,.68333],[.10833,.56667],[.16667,.55833],[.13333,.525],[.15833,.45],[.125,.45],[0,.325],[.05,.225],[.00833,.19167],[0,.13333],[.14167,0],[.21667,.05],[.26667,.00833],[.325,.00833],[.43333,.10833],[.44167,.15833],[.525,.13333],[.55,.15833],[.55833,.11667],[.68333,0],[.76667,.05],[.81667,.00833],[.875,.00833],[1,.14167],[.95,.21667],[1,.28333],[.99167,.33333],[.88333,.44167],[.84167,.45],[.86667,.525],[.84167,.55],[.89167,.56667],[1,.68333],[1,.725],[.95,.76667],[1,.83333],[.99167,.88333],[.875,1],[.81667,1],[.76667,.95],[.725,1],[.68333,1],[.55833,.88333],[.55,.84167],[.475,.86667],[.45,.84167],[.44167,.88333],[.325,1],[.275,1],[.21667,.95],[.19167,.99167],[.125,1]],holes:[]}]},458:{width:1,height:.833333,paths:[{outer:[[.08333,.96667],[.08333,.43333],[.00694,.26667],[.01389,.15833],[.05556,.1],[.08333,.09167],[.08333,.025],[.10417,0],[.89583,0],[.91667,.03333],[.91667,.09167],[.9375,.09167],[.97222,.125],[1,.19167],[.99306,.28333],[.91667,.43333],[.90972,.98333],[.89583,1],[.11111,1]],holes:[]}]},459:{width:1,height:1,paths:[{outer:[[.00833,.975],[.00833,.025],[.025,.00833],[.975,.00833],[.99167,.025],[.99167,.975],[.975,.99167],[.68333,.99167],[.68333,.65],[.31667,.65],[.31667,.99167],[.025,.99167]],holes:[]}]},483:{width:.937063,height:1,paths:[{outer:[[.4403,.83916],[.02985,.83916],[.00746,.82517],[0,.02797],[.02239,0],[.87313,0],[.88806,.01399],[.89552,.70629],[.9403,.71329],[.98507,.74825],[1,.77622],[1,.86014],[.9403,.91608],[.82836,.91608],[.76866,.99301],[.73881,.99301]],holes:[[[.75373,.94406],[.79851,.8951],[.77612,.83916],[.53731,.83916],[.73881,.94406]]]}]},"459-bgram":{width:1,height:1,paths:[{outer:[[.00833,.975],[.00833,.025],[.025,.00833],[.975,.00833],[.99167,.025],[.99167,.975],[.975,.99167],[.68333,.99167],[.68333,.65],[.31667,.65],[.31667,.99167],[.025,.99167]],holes:[]}]},"459-sunix":{width:1,height:1,paths:[{outer:[[.00833,.975],[.00833,.025],[.025,.00833],[.975,.00833],[.99167,.025],[.99167,.975],[.975,.99167],[.68333,.99167],[.68333,.65],[.31667,.65],[.31667,.99167],[.025,.99167]],holes:[]}]},0:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.025],[.03306,0],[.98347,.00833],[1,.03333],[.99174,.98333],[.96694,1],[.03306,1]],holes:[]}]},6:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.74167],[.04959,.71667],[.18182,.725],[.18182,.64167],[.04959,.64167],[.00826,.61667],[.00826,.38333],[.04132,.35833],[.18182,.35833],[.18182,.28333],[.06612,.28333],[.00826,.25833],[.00826,.025],[.03306,0],[.2562,0],[.28099,.025],[.28099,.175],[.35537,.18333],[.36364,.025],[.38843,0],[.61157,0],[.64463,.04167],[.63636,.175],[.71074,.18333],[.71901,.03333],[.73554,.00833],[.98347,.00833],[1,.03333],[1,.24167],[.97521,.275],[.94215,.28333],[.82645,.275],[.81818,.35833],[.96694,.35833],[.99174,.375],[1,.60833],[.95868,.64167],[.81818,.64167],[.81818,.71667],[.94215,.71667],[.99174,.74167],[.99174,.98333],[.96694,1],[.75207,1],[.71901,.96667],[.71901,.825],[.64463,.825],[.64463,.95],[.6281,.99167],[.39669,1],[.36364,.975],[.36364,.825],[.28099,.825],[.27273,.99167],[.03306,1]],holes:[]}]},11:{width:1,height:.991736,paths:[{outer:[[.1157,.96667],[.10744,.88333],[.05785,.89167],[.00826,.86667],[.01653,.225],[.17355,.21667],[.17355,.04167],[.20661,0],[.42975,0],[.45455,.025],[.45455,.16667],[.54545,.16667],[.54545,.03333],[.57851,0],[.80165,0],[.82645,.025],[.82645,.21667],[.97521,.21667],[1,.25],[.99174,.86667],[.94215,.89167],[.8843,.89167],[.8843,.975],[.8595,1],[.14876,1]],holes:[]}]},25:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.64167],[.03306,.61667],[.07438,.61667],[.1157,.65],[.1157,.625],[.00826,.525],[.00826,.05833],[.04959,.03333],[.06612,0],[.52066,0],[.6281,.10833],[.65289,.10833],[.61983,.075],[.61983,.025],[.64463,0],[.98347,.00833],[1,.03333],[1,.35],[.96694,.38333],[.92562,.38333],[.89256,.35],[.89256,.375],[1,.48333],[1,.93333],[.95868,.96667],[.95868,.98333],[.93388,1],[.47934,1],[.38017,.89167],[.35537,.89167],[.38843,.93333],[.38843,.96667],[.35537,1],[.03306,1]],holes:[[[.68595,.7],[.70248,.68333],[.70248,.64167],[.64463,.69167],[.65289,.7]],[[.31405,.34167],[.36364,.3],[.30579,.30833],[.31405,.35833]]]}]},39:{width:1,height:.991736,paths:[{outer:[[.00826,.975],[.00826,.93333],[.06612,.75],[.00826,.7],[.01653,.06667],[.09091,0],[.91736,0],[1,.09167],[1,.69167],[.93388,.75833],[1,.94167],[.99174,.98333],[.96694,1],[.7686,1],[.4876,.93333],[.2314,1],[.03306,1]],holes:[]}]},49:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.28333],[.04167,.25],[.10833,.25833],[.11667,.075],[.15,.05833],[.18333,.06667],[.21667,0],[.78333,0],[.80833,.025],[.80833,.06667],[.84167,.05833],[.88333,.075],[.89167,.25833],[.95833,.25],[1,.28333],[.99167,.98333],[.96667,1],[.03333,1]],holes:[]}]},56:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.025],[.025,0],[.975,0],[1,.025],[.99167,.98333],[.975,1],[.03333,1]],holes:[]}]},83:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.775],[.025,.75],[.075,.75],[.075,.68333],[.03333,.68333],[0,.65],[0,.34167],[.025,.31667],[.075,.31667],[.075,.25],[.03333,.25],[0,.21667],[0,.025],[.025,0],[.225,0],[.25,.025],[.25,.075],[.31667,.075],[.31667,.025],[.34167,0],[.65833,0],[.68333,.025],[.68333,.075],[.75,.075],[.75,.025],[.775,0],[.975,0],[1,.025],[1,.21667],[.975,.25],[.925,.25],[.925,.31667],[.975,.31667],[1,.34167],[1,.65],[.975,.68333],[.925,.68333],[.925,.75],[.975,.75],[1,.775],[.99167,.98333],[.975,1],[.78333,1],[.75,.96667],[.75,.925],[.68333,.925],[.68333,.96667],[.65833,1],[.35,1],[.31667,.96667],[.31667,.925],[.25,.925],[.25,.96667],[.225,1],[.03333,1]],holes:[]}]},89:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.025],[.025,0],[.425,0],[.45,.03333],[.44167,.23333],[.425,.25],[.25,.25],[.25,.75],[.75,.75],[.75,.25],[.58333,.25],[.55833,.23333],[.55,.03333],[.575,0],[.975,0],[1,.025],[.99167,.98333],[.975,1],[.03333,1]],holes:[]},{outer:[[.325,.65833],[.325,.34167],[.34167,.325],[.66667,.325],[.66667,.675],[.34167,.675]],holes:[]}]},95:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.725],[.04167,.675],[0,.64167],[0,.60833],[.04167,.55833],[.00833,.53333],[0,.48333],[.04167,.43333],[.00833,.40833],[0,.35833],[.04167,.30833],[0,.275],[0,.025],[.025,0],[.275,0],[.325,.03333],[.35833,0],[.39167,0],[.44167,.04167],[.46667,.00833],[.51667,0],[.56667,.04167],[.60833,0],[.64167,0],[.69167,.03333],[.725,0],[.975,0],[1,.025],[1,.275],[.95833,.31667],[.99167,.34167],[1,.39167],[.95833,.44167],[.99167,.46667],[1,.51667],[.95833,.56667],[.99167,.59167],[1,.64167],[.95833,.68333],[1,.725],[.99167,.98333],[.975,1],[.725,1],[.675,.95833],[.65833,.99167],[.61667,1],[.55833,.95833],[.53333,.99167],[.49167,1],[.43333,.95833],[.40833,.99167],[.36667,1],[.30833,.95833],[.275,1],[.03333,1]],holes:[]}]},98:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.025],[.025,0],[.975,0],[1,.025],[.99167,.98333],[.93333,1],[.75833,.875],[.59167,.91667],[.40833,.91667],[.25833,.86667],[.075,1],[.03333,1]],holes:[]}]},100:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.025],[.025,0],[.975,0],[1,.025],[.99167,.98333],[.975,1],[.03333,1]],holes:[]}]},107:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.025],[.025,0],[.975,0],[1,.025],[.99167,.98333],[.975,1],[.03333,1]],holes:[]}]},109:{width:1,height:.991736,paths:[{outer:[[.00826,.99167],[.00826,.95],[.12397,.65833],[.12397,.6],[0,.13333],[0,.09167],[.05785,.01667],[.07438,0],[.96694,.00833],[1,.13333],[1,.39167],[.86777,.63333],[.97521,.74167],[1,.79167],[.8843,.98333],[.86777,1],[.02479,1]],holes:[]}]},115:{width:1,height:.975806,paths:[{outer:[[.35484,.94215],[.31452,.83471],[.30645,.70248],[.33065,.65289],[.25806,.64463],[.22581,.61983],[.19355,.63636],[.17742,.67769],[.18548,.72727],[.22581,.80165],[.20968,.90083],[.16129,.95041],[.09677,.97521],[.03226,.98347],[.01613,.96694],[.02419,.93388],[.07258,.90083],[.08065,.80165],[.00806,.63636],[.00806,.47934],[.06452,.36364],[.08871,.22314],[.00806,.04959],[.00806,.00826],[.46774,0],[.48387,.01653],[.47581,.05785],[.6129,.05785],[.62097,.09091],[.59677,.15702],[.70968,.16529],[.72581,.1405],[.67742,.10744],[.66935,.02479],[.68548,0],[.96774,0],[.97581,.04132],[.93548,.16529],[.96774,.23967],[.95161,.36364],[.98387,.36364],[.99194,.38017],[1,.56198],[.96774,.66116],[.97581,.73554],[.95968,.80992],[.90323,.95041],[.87097,.99174],[.83871,.98347],[.83065,.86777],[.79032,.79339],[.5,.78512],[.45161,.87603],[.45161,.96694],[.43548,.99174],[.41129,.99174]],holes:[]}]},132:{width:1,height:1,paths:[{outer:[[0,.96667],[.05,.875],[.075,.75833],[.00833,.61667],[0,.43333],[.03333,.3],[.075,.24167],[.075,.2],[0,.03333],[.00833,0],[.04167,0],[.20833,.075],[.24167,.075],[.28333,.04167],[.41667,0],[.58333,0],[.71667,.04167],[.75833,.075],[.79167,.075],[.95833,0],[.99167,0],[1,.03333],[.95,.125],[.925,.23333],[.96667,.3],[.99167,.38333],[1,.56667],[.975,.675],[.925,.75833],[.925,.8],[1,.98333],[.95833,1],[.85,.94167],[.75833,.925],[.71667,.95833],[.61667,.99167],[.43333,1],[.325,.975],[.24167,.925],[.2,.925],[.01667,1]],holes:[]}]},151:{width:.902256,height:1,paths:[{outer:[[.34167,.96992],[.35,.93985],[.40833,.93233],[.425,.90226],[.03333,.90226],[0,.87218],[0,.02256],[.03333,0],[.975,0],[1,.03008],[.99167,.88722],[.975,.90226],[.575,.90226],[.59167,.93233],[.65,.93985],[.65833,.96992],[.64167,.99248],[.59167,.99248],[.53333,.90226],[.46667,.90226],[.40833,.99248],[.35833,.99248]],holes:[]}]},159:{width:.976,height:1,paths:[{outer:[[.10656,.96],[.04098,.904],[0,.784],[.01639,.328],[0,.208],[.01639,.128],[.04918,.072],[.12295,.024],[.21311,.008],[.80328,.008],[.87705,.024],[.93443,.056],[.96721,.088],[1,.168],[.98361,.592],[1,.672],[1,.808],[.95082,.92],[.87705,.968],[.80328,.984],[.45902,.968],[.36066,.984],[.18852,.984]],holes:[]}]},199:{width:1,height:1,paths:[{outer:[[0,.96667],[0,.85833],[.05833,.8],[.01667,.79167],[0,.76667],[0,.025],[.025,0],[.14167,0],[.2,.05833],[.20833,.01667],[.23333,0],[.975,0],[1,.025],[1,.13333],[.94167,.2],[1,.225],[.99167,.98333],[.96667,1],[.875,1],[.8,.94167],[.8,.96667],[.76667,1],[.03333,1]],holes:[]}]},240:{width:1,height:.98374,paths:[{outer:[[.73984,.95041],[.54472,.97521],[.34959,.97521],[.26829,.95868],[.11382,.99174],[.03252,.99174],[.01626,.94215],[.05691,.73554],[.02439,.71074],[.00813,.66942],[.00813,.44628],[.02439,.34711],[.0813,.29752],[.17886,.26446],[.42276,.28099],[.5122,.22314],[.62602,.2562],[.6748,.2562],[.73984,.21488],[.77236,.21488],[.84553,.2562],[.92683,.2314],[.99187,.34711],[1,.46281],[.97561,.54545],[.99187,.57025],[.98374,.66116],[.94309,.75207],[.99187,.91736],[.99187,.96694],[.95935,1],[.9187,1]],holes:[]},{outer:[[.19512,.21488],[.20325,.04132],[.28455,.00826],[.47154,.01653],[.50407,.13223],[.50407,.17355],[.4878,.19008],[.41463,.23967],[.22764,.23967]],holes:[]},{outer:[[.52846,.18182],[.5122,.02479],[.52846,.00826],[.73984,.00826],[.7561,.02479],[.76423,.09917],[.7561,.18182],[.63415,.2314]],holes:[]},{outer:[[.78049,.14876],[.78049,.03306],[.80488,.00826],[.94309,.01653],[.95935,.05785],[.94309,.19008],[.84553,.21488]],holes:[]}]},268:{width:1,height:.774194,paths:[{outer:[[.10968,.96667],[.10968,.70833],[.00645,.725],[.00645,.68333],[.10968,.53333],[.10968,.025],[.13548,0],[.86452,0],[.88387,.025],[.88387,.55],[1,.7],[.9871,.73333],[.88387,.70833],[.87742,.98333],[.86452,1],[.13548,1]],holes:[]}]},289:{width:1,height:1,paths:[{outer:[[0,.975],[0,.64167],[.14167,.49167],[0,.35833],[0,.025],[.025,0],[.35833,0],[.49167,.13333],[.50833,.13333],[.64167,0],[.975,0],[1,.025],[1,.35833],[.85833,.5],[.98333,.61667],[1,.65],[1,.975],[.975,1],[.64167,1],[.50833,.85833],[.49167,.85833],[.35833,1],[.025,1]],holes:[]}]},291:{width:1,height:.909091,paths:[{outer:[[.04545,.975],[.04545,.71667],[.01515,.675],[0,.61667],[.00758,.49167],[.04545,.43333],[.04545,.025],[.06818,0],[.93939,.00833],[.95455,.025],[.95455,.43333],[.98485,.475],[1,.53333],[.99242,.65],[.95455,.71667],[.95455,.975],[.93182,1],[.06818,1]],holes:[]}]},296:{width:1,height:.967742,paths:[{outer:[[.01613,.96667],[.01613,.63333],[0,.6],[0,.50833],[.01613,.475],[.01613,.025],[.04839,0],[.95968,0],[.98387,.025],[.98387,.46667],[1,.50833],[1,.58333],[.98387,.625],[.98387,.975],[.95968,1],[.04032,1]],holes:[]}]},394:{width:1,height:1,paths:[{outer:[[.06667,.84167],[0,.63333],[.00833,.01667],[.025,0],[.84167,.00833],[.85833,.025],[.85833,.125],[.79167,.18333],[1,.31667],[.99167,.59167],[.95,.61667],[.81667,.61667],[.74167,.78333],[.70833,.975],[.68333,1],[.55,1],[.51667,.95833],[.49167,.85833],[.4,.85833],[.33333,1],[.2,1]],holes:[]}]},467:{width:1,height:.916031,paths:[{outer:[[.03817,.96667],[.03817,.69167],[0,.65833],[.00763,.60833],[.03817,.58333],[.03817,.51667],[0,.48333],[0,.45],[.03817,.40833],[.03817,.025],[.0687,0],[.9313,0],[.9542,.03333],[.9542,.40833],[.99237,.44167],[.99237,.48333],[.9542,.51667],[.9542,.58333],[.99237,.61667],[.99237,.65833],[.9542,.69167],[.94656,.98333],[.9313,1],[.0687,1]],holes:[]}]}};var eu={0:[{material:"primary",strength:1,outer:[[.0868,.075],[.9256,.0792],[.9215,.925],[.0826,.9208]],holes:[[[.7231,.75],[.7521,.7292],[.7521,.2708],[.7314,.25],[.2769,.25],[.2562,.2625],[.2562,.7292],[.2769,.75]]]},{material:"secondary",strength:1,outer:[[.3347,.325],[.6777,.3292],[.6736,.675],[.3306,.6708]],holes:[]}],1:[{material:"primary",strength:1,outer:[[.062,.05],[.9504,.0542],[.9463,.95],[.0579,.9458]],holes:[[[.7686,.7625],[.7645,.2333],[.2397,.2375],[.2438,.7667]]]},{material:"secondary",strength:1,outer:[[.4174,.4083],[.5826,.4083],[.595,.4208],[.5909,.5917],[.4132,.5875]],holes:[]}],3:[{material:"primary",strength:1,outer:[[.0579,.0542],[.4752,.05],[.4793,.2208],[.3058,.2292],[.3058,.7708],[.4793,.7792],[.4793,.9458],[.0579,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.6198,.6125],[.4463,.6042],[.4463,.3875],[.6198,.3792],[.624,.05],[.9463,.05],[.9504,.9458],[.6198,.9458]],holes:[]}],4:[{material:"primary",strength:1,outer:[[.062,.05],[.9504,.0542],[.9463,.95],[.0579,.9458]],holes:[[[.8223,.5167],[.8347,.5042],[.8347,.3125],[.1777,.3083],[.1777,.5167]],[[.4463,.8042],[.4421,.5917],[.2314,.5958],[.2355,.8083]],[[.7769,.8042],[.7769,.6042],[.7645,.5917],[.562,.5958],[.5661,.8083]]]},{material:"secondary",strength:1,outer:[[.2769,.6333],[.405,.6375],[.4008,.7667],[.2727,.7625]],holes:[]},{material:"secondary",strength:1,outer:[[.6033,.6375],[.7231,.6333],[.7273,.7625],[.6033,.7625]],holes:[]},{material:"secondary",strength:1,outer:[[.2273,.3583],[.7851,.3625],[.781,.4667],[.2231,.4625]],holes:[]}],5:[{material:"primary",strength:1,outer:[[.062,.3333],[.2314,.3375],[.2355,.5167],[.405,.5125],[.405,.3458],[.4174,.3333],[.595,.3375],[.5992,.5167],[.7686,.5125],[.7686,.3458],[.781,.3333],[.9504,.3375],[.9463,.95],[.0579,.9458]],holes:[[[.4215,.8375],[.4174,.625],[.2066,.6292],[.2107,.8417]],[[.7934,.8375],[.7893,.625],[.5785,.6292],[.5826,.8417]]]},{material:"primary",strength:1,outer:[[.062,.05],[.9504,.0542],[.9463,.175],[.0579,.1708]],holes:[]},{material:"secondary",strength:1,outer:[[.2521,.6667],[.3802,.6708],[.376,.8],[.2479,.7958]],holes:[]},{material:"secondary",strength:1,outer:[[.6198,.6792],[.6322,.6667],[.7521,.6708],[.7479,.8],[.6198,.7958]],holes:[]}],6:[{material:"primary",strength:1,outer:[[.4091,.775],[.2314,.7708],[.2273,.5917],[.0579,.5875],[.0579,.4125],[.2314,.4042],[.2355,.225],[.4132,.2208],[.4174,.05],[.5909,.05],[.5992,.225],[.7769,.2292],[.7686,.2375],[.7727,.4083],[.9504,.4125],[.9504,.5875],[.7686,.5958],[.7686,.7625],[.7769,.7708],[.5992,.775],[.5909,.95],[.4132,.9458]],holes:[[[.6116,.6042],[.6074,.3917],[.3967,.3958],[.4008,.6083]]]},{material:"secondary",strength:1,outer:[[.0579,.7708],[.2273,.7667],[.2314,.9458],[.0579,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.7686,.7792],[.781,.7667],[.9504,.7708],[.9463,.95],[.7686,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.4421,.4333],[.5702,.4375],[.5661,.5667],[.438,.5625]],holes:[]},{material:"secondary",strength:1,outer:[[.0579,.0542],[.2273,.05],[.2314,.2292],[.0579,.2292]],holes:[]},{material:"secondary",strength:1,outer:[[.7686,.2208],[.7686,.0542],[.9463,.05],[.9504,.2292],[.7769,.2292]],holes:[]}],11:[{material:"primary",strength:1,outer:[[.1612,.8417],[.0579,.8375],[.0579,.2708],[.2231,.2625],[.2273,.05],[.4008,.05],[.4091,.2167],[.5909,.2167],[.5992,.05],[.7727,.05],[.7769,.2625],[.9504,.2708],[.9504,.8375],[.8388,.8417],[.8306,.95],[.1653,.9458]],holes:[[[.3926,.6417],[.3967,.4625],[.186,.4583],[.186,.6417]],[[.8182,.7042],[.814,.4583],[.6033,.4625],[.6074,.7083]]]},{material:"secondary",strength:1,outer:[[.6446,.5042],[.7727,.5],[.7769,.6625],[.6446,.6625]],holes:[]},{material:"secondary",strength:1,outer:[[.2273,.5],[.3554,.5042],[.3512,.6],[.2231,.5958]],holes:[]}],12:[{material:"primary",strength:1,outer:[[.062,.05],[.9504,.0542],[.9463,.95],[.0579,.9458]],holes:[[[.438,.5542],[.4091,.5167],[.1322,.5208],[.1322,.7875],[.1694,.825]],[[.8678,.7958],[.8678,.5208],[.5909,.5167],[.562,.5458],[.8388,.825]],[[.2438,.4333],[.3017,.35],[.3471,.4208],[.376,.4417],[.6157,.4417],[.6405,.4333],[.6694,.4042],[.6942,.3542],[.7066,.35],[.7355,.4042],[.7645,.4333],[.8471,.4417],[.8843,.4125],[.8843,.1708],[.8554,.1417],[.5826,.1417],[.5,.2167],[.4256,.1417],[.1529,.1417],[.1157,.1792],[.1157,.3958],[.1612,.4417]]]},{material:"secondary",strength:1,outer:[[.186,.5583],[.3554,.5625],[.1942,.7333],[.1818,.7292]],holes:[]},{material:"secondary",strength:1,outer:[[.6488,.5583],[.814,.5583],[.8264,.5708],[.8264,.7292],[.8099,.7292]],holes:[]},{material:"secondary",strength:1,outer:[[.1694,.1917],[.4174,.1917],[.5,.275],[.5909,.1917],[.843,.1958],[.8388,.3917],[.7893,.3917],[.7066,.2667],[.6157,.3917],[.3843,.3917],[.3017,.2667],[.219,.3917],[.1653,.3875]],holes:[]}],13:[{material:"primary",strength:1,outer:[[.0579,.4125],[.4132,.4042],[.4091,.2333],[.0579,.2292],[.062,.05],[.9504,.0542],[.9463,.2333],[.595,.2375],[.5992,.4083],[.9504,.4125],[.9463,.95],[.0579,.9458]],holes:[[[.4298,.7875],[.4256,.575],[.2149,.5792],[.219,.7917]],[[.7851,.7875],[.781,.575],[.5702,.5792],[.5702,.7792],[.5826,.7917]]]},{material:"secondary",strength:1,outer:[[.2603,.6167],[.3884,.6208],[.3843,.75],[.2562,.7458]],holes:[]},{material:"secondary",strength:1,outer:[[.6116,.7375],[.6116,.6208],[.7397,.6167],[.7438,.7458],[.6198,.7458]],holes:[]}],16:[{material:"primary",strength:1,outer:[[.0579,.7458],[.2397,.5542],[.062,.55],[.0579,.4542],[.2479,.4458],[.0579,.2542],[.062,.05],[.2603,.05],[.4421,.2333],[.4463,.0542],[.5496,.05],[.5579,.2417],[.7479,.05],[.9504,.0542],[.9504,.2542],[.7603,.4458],[.9504,.4542],[.9463,.55],[.7603,.5542],[.9504,.7458],[.9463,.95],[.7479,.95],[.5579,.7583],[.5496,.95],[.4463,.9458],[.4421,.7667],[.2603,.95],[.0579,.9458]],holes:[[[.2438,.875],[.5,.6167],[.7562,.875],[.8719,.875],[.876,.7625],[.6198,.4958],[.876,.2375],[.876,.1292],[.7562,.125],[.5,.3833],[.2438,.125],[.1281,.125],[.124,.2292],[.1322,.2458],[.3802,.5042],[.124,.7625],[.1281,.875]]]},{material:"secondary",strength:1,outer:[[.1736,.7792],[.4298,.5208],[.4298,.4792],[.1736,.2208],[.1736,.1708],[.219,.1667],[.4752,.425],[.5248,.425],[.781,.1667],[.8223,.1667],[.8264,.2208],[.5785,.4708],[.5702,.5125],[.8264,.7792],[.8264,.8292],[.781,.8333],[.5248,.575],[.4917,.5667],[.219,.8333],[.1736,.8292]],holes:[]}],25:[{material:"primary",strength:1,outer:[[.0579,.6708],[.1653,.7625],[.1653,.6125],[.0579,.5042],[.062,.0833],[.2645,.2875],[.2562,.2958],[.2562,.6458],[.3595,.75],[.6983,.75],[.7149,.7417],[.9174,.9458],[.5,.95],[.3926,.8417],[.2438,.8417],[.3347,.95],[.0579,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.314,.5542],[.314,.4458],[.3595,.3667],[.4504,.3083],[.5496,.3083],[.6198,.3458],[.3471,.6125]],holes:[]},{material:"secondary",strength:1,outer:[[.7438,.7042],[.7521,.6958],[.7521,.3542],[.6488,.25],[.2934,.25],[.095,.05],[.5083,.05],[.6157,.1583],[.7686,.1542],[.6736,.05],[.9504,.0542],[.9504,.3292],[.843,.2375],[.843,.3875],[.9504,.4958],[.9504,.9042],[.9339,.9042]],holes:[]},{material:"secondary",strength:1,outer:[[.4008,.6667],[.3884,.6458],[.657,.3833],[.6942,.4625],[.6942,.5375],[.6612,.6125],[.5744,.6833],[.5496,.6917],[.4545,.6875]],holes:[]}],30:[{material:"primary",strength:1,outer:[[.062,.6583],[.1322,.8375],[.1529,.8667],[.3554,.9458],[.0579,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.8471,.8667],[.876,.8292],[.9339,.6708],[.9504,.6625],[.9463,.95],[.6529,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.3595,.6917],[.3223,.6625],[.2562,.4958],[.3264,.325],[.5083,.25],[.6777,.3292],[.7355,.4625],[.7438,.5125],[.6942,.6375],[.6653,.6833],[.5661,.7167],[.5248,.7417],[.4793,.7375]],holes:[[[.5413,.65],[.6157,.6167],[.6612,.5125],[.6612,.4792],[.6198,.3875],[.5248,.3417],[.4835,.3417],[.4008,.375],[.3802,.3958],[.3388,.4958],[.3802,.6042],[.4917,.6583]]]},{material:"primary",strength:1,outer:[[.8678,.1458],[.8223,.1167],[.6653,.0583],[.6653,.05],[.9504,.0542],[.9504,.3375],[.9421,.3375]],holes:[]},{material:"primary",strength:1,outer:[[.062,.05],[.3471,.0542],[.1446,.1333],[.0744,.3125],[.0579,.3292]],holes:[]},{material:"secondary",strength:1,outer:[[.2397,.7625],[.1322,.4958],[.2438,.2333],[.5083,.125],[.6901,.2083],[.7479,.225],[.7686,.2458],[.8595,.4625],[.8678,.5125],[.7769,.7375],[.7562,.7667],[.5248,.8667],[.4793,.8625]],holes:[[[.5413,.775],[.6983,.7083],[.719,.6792],[.7851,.5125],[.7851,.4792],[.7107,.3042],[.6901,.2833],[.5083,.2083],[.3099,.2917],[.281,.3292],[.2149,.4958],[.2975,.6958],[.343,.725],[.4917,.7833]]]},{material:"secondary",strength:1,outer:[[.4132,.5875],[.3802,.5125],[.3802,.4875],[.4174,.4083],[.4669,.3833],[.5165,.375],[.595,.4125],[.6281,.5042],[.5826,.5917],[.5083,.625],[.4876,.6208]],holes:[]}],31:[{material:"primary",strength:1,outer:[[.062,.5833],[.1446,.5833],[.1818,.6875],[.2521,.775],[.3182,.825],[.4215,.8625],[.4174,.95],[.0579,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.5868,.8625],[.6983,.8167],[.7934,.7292],[.843,.6458],[.8636,.5833],[.9504,.5875],[.9463,.95],[.5868,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.4132,.5208],[.4215,.4542],[.4587,.4167],[.5248,.4083],[.5661,.4333],[.5868,.4625],[.5868,.5375],[.5413,.5833],[.4545,.5792]],holes:[]},{material:"primary",strength:1,outer:[[.062,.05],[.4215,.0542],[.4215,.1375],[.3182,.175],[.2231,.2542],[.157,.3625],[.1446,.4167],[.0579,.4125]],holes:[]},{material:"primary",strength:1,outer:[[.8182,.3042],[.7231,.2],[.657,.1583],[.5868,.1375],[.5909,.05],[.9504,.0542],[.9504,.4125],[.8595,.4125]],holes:[]},{material:"secondary",strength:1,outer:[[.3595,.7],[.2893,.6208],[.2645,.5625],[.2645,.4375],[.3058,.3542],[.3843,.2833],[.4421,.2583],[.5579,.2583],[.6322,.2917],[.7107,.3708],[.7438,.4625],[.7438,.5458],[.7025,.6375],[.6322,.7083],[.5496,.7417],[.4463,.7375]],holes:[[[.5579,.6083],[.5868,.5875],[.6198,.5292],[.6116,.4458],[.5909,.4167],[.5413,.3833],[.4669,.3833],[.4339,.4],[.3884,.4542],[.3802,.5125],[.3884,.5375],[.4339,.6],[.4669,.6167]]]}],35:[{material:"primary",strength:1,outer:[[.062,.7083],[.4876,.7125],[.0579,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.7149,.5167],[.9421,.9458],[.7107,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.5248,.5167],[.6446,.5208],[.6198,.5458],[.6157,.6167],[.5496,.6167],[.5207,.6375]],holes:[]},{material:"primary",strength:1,outer:[[.1074,.1542],[.062,.05],[.2975,.0542],[.2975,.4792],[.2893,.4792]],holes:[]},{material:"primary",strength:1,outer:[[.3884,.4458],[.3884,.3875],[.4504,.3833],[.4752,.3583],[.4793,.4792],[.3636,.4792]],holes:[]},{material:"primary",strength:1,outer:[[.5579,.2583],[.8802,.0833],[.9298,.0583],[.9504,.0625],[.9463,.2917],[.5207,.2875]],holes:[]},{material:"secondary",strength:1,outer:[[.6446,.6625],[.5579,.95],[.3554,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.6653,.3583],[.9504,.4458],[.9504,.6458],[.9421,.6458]],holes:[]},{material:"secondary",strength:1,outer:[[.0579,.5542],[.062,.35],[.3388,.6292],[.3347,.6417],[.3223,.6375]],holes:[]},{material:"secondary",strength:1,outer:[[.4504,.6167],[.3884,.6125],[.3884,.5542],[.3636,.5292],[.3678,.5167],[.4793,.5208],[.4793,.6375],[.4711,.6375]],holes:[]},{material:"secondary",strength:1,outer:[[.5248,.3583],[.5496,.3833],[.6198,.3875],[.6198,.4542],[.6405,.4833],[.5207,.4792]],holes:[]},{material:"secondary",strength:1,outer:[[.4132,.1458],[.4504,.05],[.6529,.0542],[.376,.3333],[.3636,.3292]],holes:[]}],39:[{material:"primary",strength:1,outer:[[.1322,.7625],[.0579,.6792],[.0579,.0958],[.1033,.05],[.8967,.05],[.9504,.1042],[.9504,.6792],[.876,.7542],[.876,.7792],[.9421,.9208],[.9463,.95],[.7727,.95],[.5165,.8833],[.3099,.925],[.2355,.95],[.0579,.9458]],holes:[[[.3017,.4417],[.3099,.3583],[.3843,.3583],[.3926,.4417],[.6074,.4417],[.6157,.3583],[.6901,.3583],[.6983,.4417],[.8471,.4417],[.8512,.1458],[.6653,.1417],[.657,.2],[.5826,.2],[.5785,.1542],[.5661,.1417],[.4339,.1417],[.4256,.2],[.3512,.2],[.3471,.1542],[.3347,.1417],[.1529,.1417],[.1529,.4417]],[[.4215,.7292],[.4174,.5167],[.2066,.5208],[.2066,.7208],[.219,.7333]],[[.7934,.7292],[.7893,.5167],[.5785,.5208],[.5826,.7333]]]},{material:"secondary",strength:1,outer:[[.2479,.6792],[.2479,.5625],[.376,.5583],[.3802,.6792],[.3678,.6917],[.2562,.6875]],holes:[]},{material:"secondary",strength:1,outer:[[.624,.5583],[.7397,.5583],[.7521,.5708],[.7438,.5958],[.7521,.6042],[.7521,.6542],[.7438,.6625],[.7521,.6792],[.7397,.6917],[.6198,.6875]],holes:[]},{material:"secondary",strength:1,outer:[[.2025,.1917],[.3017,.1917],[.3099,.2417],[.4669,.2417],[.4752,.1917],[.5331,.1917],[.5413,.2417],[.6983,.2417],[.7066,.1917],[.8099,.1958],[.8058,.3917],[.7355,.3875],[.7314,.3167],[.5744,.3167],[.5661,.3917],[.4339,.3917],[.4256,.3167],[.2686,.3167],[.2603,.3917],[.1983,.3875]],holes:[]}],46:[{material:"primary",strength:1,outer:[[.0579,.2708],[.2686,.2667],[.2727,.0542],[.4752,.05],[.4793,.9458],[.0579,.9458]],holes:[[[.2934,.775],[.3264,.7583],[.3719,.7042],[.3802,.6708],[.3802,.6458],[.3554,.5875],[.2851,.5417],[.2355,.5417],[.1942,.5583],[.157,.5958],[.1405,.6458],[.157,.7208],[.2025,.7667],[.2273,.775]]]},{material:"primary",strength:1,outer:[[.6281,.7292],[.6116,.6958],[.6116,.6208],[.657,.5583],[.6901,.5417],[.7645,.5417],[.8264,.5875],[.843,.6208],[.843,.6958],[.8264,.7292],[.7727,.775],[.6777,.7708]],holes:[]},{material:"secondary",strength:1,outer:[[.5289,.0542],[.7314,.05],[.7397,.2667],[.9504,.2708],[.9504,.9458],[.5289,.9458]],holes:[[[.7727,.8167],[.8058,.8],[.8678,.7375],[.8843,.6958],[.8843,.6208],[.8678,.5792],[.814,.525],[.7645,.5],[.6653,.5083],[.6033,.5542],[.5702,.6208],[.5702,.6958],[.5868,.7375],[.6322,.7917],[.6818,.8167]]]},{material:"secondary",strength:1,outer:[[.1983,.7125],[.1818,.6792],[.1901,.6208],[.2355,.5833],[.3017,.5917],[.3388,.6375],[.3306,.6958],[.2934,.7333],[.2231,.7292]],holes:[]}],49:[{material:"primary",strength:1,outer:[[.05,.7375],[.1292,.7417],[.1417,.7292],[.1333,.6958],[.1542,.675],[.1875,.6833],[.2,.6708],[.2,.5375],[.1917,.5292],[.2,.4958],[.1542,.4917],[.1292,.4333],[.05,.4375],[.0542,.3],[.1792,.3],[.1875,.3583],[.3792,.3583],[.3833,.4042],[.3708,.4167],[.325,.4208],[.325,.6125],[.3708,.6083],[.4042,.6667],[.5125,.6667],[.5208,.675],[.6125,.6667],[.6208,.6167],[.6833,.6042],[.675,.4208],[.6292,.4167],[.6167,.4042],[.6125,.3583],[.8125,.3583],[.8208,.3],[.95,.3042],[.95,.4292],[.8792,.425],[.8667,.4375],[.875,.4625],[.8542,.4917],[.8083,.4958],[.8083,.6292],[.8,.6375],[.8,.6708],[.8125,.6833],[.8542,.6833],[.8667,.6958],[.8708,.7417],[.95,.7458],[.9458,.95],[.8583,.9458],[.8667,.8375],[.8208,.8333],[.8,.8125],[.8,.7792],[.7875,.7667],[.6208,.7667],[.6083,.7792],[.6083,.8125],[.5875,.8333],[.55,.8375],[.55,.9458],[.4542,.95],[.4583,.8875],[.45,.8625],[.4583,.8375],[.4125,.8333],[.3708,.7667],[.2208,.7667],[.1792,.8333],[.1417,.8375],[.1417,.9458],[.05,.9458]],holes:[]},{material:"secondary",strength:.84,outer:[[.1417,.8375],[.1792,.8333],[.2208,.7667],[.3708,.7667],[.4125,.8333],[.4583,.8375],[.45,.8792],[.4583,.9042],[.4458,.95],[.1417,.9458]],holes:[]},{material:"secondary",strength:.84,outer:[[.55,.8375],[.5875,.8333],[.6083,.8125],[.6083,.7792],[.6208,.7667],[.7875,.7667],[.8,.7792],[.8,.8125],[.8208,.8333],[.8667,.8375],[.8583,.8792],[.8667,.9042],[.8542,.95],[.55,.9458]],holes:[]},{material:"secondary",strength:.84,outer:[[.05,.7292],[.05,.4458],[.0625,.4333],[.1292,.4333],[.1542,.4917],[.2,.4958],[.1917,.5292],[.2,.5375],[.2,.6708],[.1875,.6833],[.1542,.675],[.1333,.6958],[.1417,.7292],[.1292,.7417],[.0583,.7375]],holes:[]},{material:"secondary",strength:.84,outer:[[.8667,.6958],[.8542,.6833],[.8125,.6833],[.8,.6708],[.8083,.4958],[.8542,.4917],[.875,.4625],[.8667,.4375],[.8792,.425],[.9125,.425],[.95,.4375],[.95,.7375],[.8667,.7375]],holes:[]},{material:"secondary",strength:.84,outer:[[.4042,.6667],[.3708,.6083],[.325,.6125],[.325,.4208],[.3708,.4167],[.3833,.4042],[.3875,.3583],[.6042,.3583],[.6292,.4167],[.675,.4208],[.6833,.6042],[.6208,.6167],[.6125,.6667],[.5167,.6708]],holes:[]},{material:"secondary",strength:1,outer:[[.2375,.25],[.1583,.2458],[.1583,.1125],[.2375,.1083],[.2458,.05],[.7542,.05],[.7625,.1083],[.8417,.1125],[.8417,.2458],[.7625,.25],[.7542,.3083],[.6292,.3083],[.6208,.1917],[.5583,.1958],[.5542,.3083],[.4417,.3042],[.4375,.1917],[.375,.1958],[.375,.2958],[.3625,.3083],[.2417,.3042]],holes:[]}],56:[{material:"primary",strength:1,outer:[[.05,.0542],[.4958,.05],[.5,.9458],[.05,.9458]],holes:[[[.425,.6375],[.4667,.4875],[.4667,.4708],[.4458,.45],[.2292,.2917],[.2083,.3042],[.0917,.5042],[.0917,.5292],[.2042,.7917]]]},{material:"secondary",strength:1,outer:[[.5,.0542],[.9458,.05],[.95,.9458],[.5,.9458]],holes:[[[.9083,.5292],[.9083,.5042],[.7917,.3042],[.7708,.2917],[.5542,.45],[.5333,.4708],[.5333,.4875],[.575,.6375],[.7958,.7917]]]},{material:"secondary",strength:.95,outer:[[.2625,.4667],[.2875,.4667],[.3917,.5125],[.2292,.575],[.1917,.5792]],holes:[]},{material:"secondary",strength:.95,outer:[[.6083,.5125],[.7125,.4667],[.7375,.4667],[.8083,.5708],[.8042,.5833],[.7917,.5792]],holes:[]}],62:[{material:"primary",strength:1,outer:[[.0537,.6333],[.095,.675],[.1529,.7],[.2851,.7083],[.376,.675],[.4298,.6208],[.3926,.6167],[.3512,.6583],[.3099,.675],[.2438,.675],[.2893,.6208],[.2893,.5542],[.2438,.5],[.219,.4917],[.1612,.5],[.124,.5292],[.1074,.5625],[.1074,.6125],[.1446,.6667],[.095,.6417],[.0785,.6167],[.0496,.6125],[.0537,.05],[.9421,.0542],[.9421,.6375],[.8719,.675],[.8058,.675],[.8512,.6292],[.8595,.5625],[.8306,.5167],[.7893,.4917],[.7231,.5],[.6777,.5458],[.6694,.5958],[.6983,.6583],[.6736,.65],[.6405,.6167],[.6116,.6208],[.6736,.6833],[.7479,.7083],[.8554,.7083],[.9298,.675],[.9421,.6792],[.938,.95],[.0496,.9458]],holes:[[[.5289,.6875],[.5289,.5958],[.595,.5625],[.6281,.5042],[.6364,.4625],[.6281,.3875],[.6116,.3542],[.5744,.3167],[.5248,.3],[.4587,.3083],[.4298,.3292],[.4339,.3667],[.4752,.3417],[.5331,.3417],[.5785,.3792],[.5868,.4042],[.5868,.4875],[.5702,.5208],[.5413,.55],[.4876,.5542],[.4917,.6917]],[[.3017,.3],[.3512,.25],[.4008,.2333],[.5496,.2333],[.6074,.2583],[.6488,.3],[.686,.2958],[.6488,.25],[.5496,.2],[.4008,.2],[.3099,.2417],[.2645,.2875],[.2686,.3]]]},{material:"secondary",strength:1,outer:[[.157,.6292],[.1405,.5958],[.1488,.5542],[.186,.525],[.2107,.525],[.2562,.5625],[.2562,.6042],[.2273,.6417],[.1736,.6375]],holes:[]},{material:"secondary",strength:1,outer:[[.7107,.6042],[.7107,.5625],[.7479,.525],[.7975,.5333],[.8182,.5625],[.8099,.6292],[.7893,.6417],[.7355,.6375]],holes:[]}],83:[{material:"primary",strength:1,outer:[[.0542,.8],[.2,.8042],[.1958,.95],[.05,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.3667,.6375],[.0542,.6333],[.05,.3708],[.3625,.3667],[.3667,.0542],[.6292,.05],[.6333,.3625],[.9458,.3667],[.95,.6292],[.6375,.6333],[.6333,.9458],[.3667,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.8042,.8],[.95,.8042],[.9458,.95],[.8,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.0542,.05],[.2,.0542],[.1958,.2],[.05,.1958]],holes:[]},{material:"primary",strength:1,outer:[[.8042,.05],[.95,.0542],[.9458,.2],[.8,.1958]],holes:[]},{material:"secondary",strength:1,outer:[[.2417,.7875],[.2125,.7583],[.125,.7542],[.1292,.675],[.325,.6792],[.325,.8708],[.2417,.8708]],holes:[]},{material:"secondary",strength:1,outer:[[.6792,.675],[.875,.6792],[.8708,.7583],[.7875,.7583],[.7583,.7875],[.7542,.875],[.675,.8708]],holes:[]},{material:"secondary",strength:1,outer:[[.1292,.2417],[.2125,.2417],[.2417,.2125],[.2458,.125],[.325,.1292],[.3208,.325],[.125,.3208]],holes:[]},{material:"secondary",strength:1,outer:[[.6792,.125],[.7583,.1292],[.7583,.2125],[.7875,.2417],[.875,.2458],[.8708,.325],[.675,.3208]],holes:[]}],84:[{material:"primary",strength:1,outer:[[.2083,.2375],[.2208,.225],[.2375,.2333],[.3667,.3625],[.3708,.8],[.7792,.8],[.7917,.7875],[.7917,.0542],[.9458,.05],[.95,.9458],[.2083,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.3708,.7833],[.3792,.7917],[.7833,.7958],[.3667,.7958]],holes:[]},{material:"primary",strength:.73,outer:[[.05,.0542],[.7875,.05],[.7917,.7875],[.775,.7875],[.7833,.7708],[.7667,.7458],[.6542,.6333],[.6333,.6292],[.6333,.3625],[.65,.3292],[.6417,.3208],[.65,.2875],[.6417,.2792],[.6417,.2042],[.5708,.1917],[.5625,.2],[.4708,.2],[.4625,.1917],[.4542,.2],[.2958,.2],[.2875,.1917],[.2792,.2],[.2208,.2],[.2083,.2375],[.2083,.9458],[.05,.9458]],holes:[]},{material:"primary",strength:.53,outer:[[.7625,.7833],[.7667,.7708],[.6375,.6333],[.6542,.6333],[.7833,.7708],[.7708,.7917],[.375,.7875]],holes:[]},{material:"primary",strength:.67,outer:[[.625,.2542],[.6333,.2458],[.6208,.2167],[.5958,.2083],[.5875,.2167],[.4125,.2167],[.3958,.2083],[.3875,.2167],[.2375,.2167],[.2292,.2333],[.2167,.2042],[.2875,.1917],[.2958,.2],[.4542,.2],[.4625,.1917],[.4708,.2],[.5625,.2],[.5708,.1917],[.5792,.2],[.6375,.2],[.6417,.2792],[.65,.2875],[.6417,.3208],[.65,.3292],[.6417,.3542],[.625,.3625]],holes:[]},{material:"primary",strength:.53,outer:[[.3667,.6458],[.3792,.6333],[.6292,.6333],[.7667,.7708],[.7625,.7833],[.3667,.7792]],holes:[]},{material:"primary",strength:.53,outer:[[.2333,.2292],[.2375,.2167],[.3875,.2167],[.4042,.2083],[.4125,.2167],[.5875,.2167],[.5958,.2083],[.625,.2208],[.6333,.2458],[.625,.2542],[.6208,.3667],[.3667,.3625]],holes:[]},{material:"secondary",strength:1,outer:[[.4208,.4167],[.5833,.4208],[.5792,.5833],[.4167,.5792]],holes:[]}],89:[{material:"primary",strength:.98,outer:[[.05,.0542],[.3958,.05],[.3958,.2],[.2,.2042],[.2,.7958],[.7375,.8],[.7333,.9458],[.05,.9458]],holes:[]},{material:"primary",strength:.89,outer:[[.7417,.8042],[.8,.7958],[.8,.2042],[.6042,.2],[.6,.0542],[.9458,.05],[.95,.9458],[.7333,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.375,.6125],[.375,.3875],[.3875,.375],[.6125,.375],[.625,.3875],[.625,.6125],[.6125,.625],[.3833,.6208]],holes:[]}],90:[{material:"primary",strength:1,outer:[[.05,.9146],[.05,.8415],[.0667,.8171],[.0667,.7439],[.075,.7358],[.075,.2317],[.0667,.2236],[.0667,.1585],[.05,.1341],[.05,.061],[.0625,.0488],[.1375,.0488],[.1625,.065],[.4292,.065],[.4292,.0894],[.3292,.1057],[.2958,.122],[.2583,.1504],[.2292,.1951],[.125,.1992],[.125,.7195],[.1375,.7317],[.2375,.6423],[.3,.7195],[.3083,.752],[.2042,.7642],[.1417,.8252],[.1333,.8821],[.1417,.9146],[.1292,.9268],[.0583,.9228]],holes:[]},{material:"primary",strength:1,outer:[[.8583,.9065],[.8667,.8984],[.8667,.8496],[.8417,.8008],[.7792,.7561],[.6958,.7561],[.6833,.7358],[.7625,.6585],[.7958,.6748],[.8542,.7317],[.875,.7195],[.8667,.687],[.8583,.2073],[.8458,.1951],[.7625,.2033],[.7458,.187],[.6208,.1301],[.4958,.0976],[.4458,.0976],[.4333,.0854],[.4375,.065],[.8375,.065],[.8625,.0488],[.95,.0528],[.95,.126],[.925,.1911],[.925,.7764],[.95,.8415],[.95,.9228],[.8667,.9228]],holes:[]},{material:"primary",strength:1,outer:[[.3917,.8659],[.3833,.8333],[.3542,.7886],[.3083,.7602],[.3083,.7358],[.3292,.7317],[.3958,.6829],[.4875,.7561],[.5792,.6829],[.6125,.6911],[.6917,.7439],[.6875,.7642],[.6625,.7724],[.6333,.8008],[.6083,.8659],[.6125,.8943],[.3833,.8902]],holes:[]},{material:"primary",strength:.47,outer:[[.4042,.6504],[.3875,.6504],[.3208,.6992],[.2458,.6098],[.2292,.6098],[.1583,.6626],[.1583,.2236],[.2042,.2195],[.2208,.2276],[.2667,.3049],[.3458,.3577],[.4208,.3577],[.4542,.3415],[.5208,.374],[.6292,.374],[.6708,.3577],[.7667,.2724],[.7958,.2276],[.8208,.2276],[.8333,.2642],[.8417,.6707],[.7625,.6179],[.6792,.6992],[.5958,.6504],[.5708,.6504],[.4958,.7154],[.4833,.7114]],holes:[]},{material:"primary",strength:.44,outer:[[.3458,.3171],[.3792,.3171],[.3833,.3211],[.3792,.3252],[.3458,.3252],[.3417,.3211]],holes:[]},{material:"secondary",strength:1,outer:[[.175,.9228],[.1667,.8496],[.1833,.8171],[.2208,.7886],[.2875,.7805],[.3417,.8171],[.3583,.8496],[.35,.9228],[.2958,.9675],[.225,.9634]],holes:[[[.3167,.8659],[.3167,.8415],[.3042,.8293],[.2875,.8293],[.275,.8415],[.275,.8659],[.2875,.878]]]},{material:"secondary",strength:1,outer:[[.6875,.9593],[.6583,.9309],[.6417,.8984],[.6417,.8496],[.6583,.8171],[.6958,.7886],[.7625,.7805],[.8167,.8171],[.8333,.8496],[.8333,.8984],[.7875,.9593],[.7708,.9675],[.7083,.9634]],holes:[[[.725,.8659],[.725,.8415],[.7125,.8293],[.6958,.8293],[.6833,.8415],[.6833,.8577],[.7042,.878]]]},{material:"secondary",strength:1,outer:[[.4792,.3252],[.4042,.2602],[.3833,.2805],[.4125,.3252],[.3208,.3089],[.2833,.2724],[.2583,.2236],[.2667,.1911],[.3125,.1463],[.3542,.1301],[.5125,.1301],[.6458,.1707],[.75,.2317],[.7333,.2642],[.6625,.3252],[.6042,.3496],[.5333,.3455]],holes:[]}],95:[{material:"primary",strength:1,outer:[[.05,.7458],[.1083,.6875],[.05,.6208],[.1083,.5625],[.05,.4958],[.1083,.4375],[.05,.3792],[.1083,.3125],[.05,.2542],[.0542,.05],[.2542,.05],[.3125,.1083],[.3792,.05],[.4375,.1083],[.4958,.05],[.5625,.1083],[.6208,.05],[.6792,.1083],[.7458,.05],[.95,.0542],[.95,.2542],[.8917,.3125],[.95,.3792],[.8917,.4375],[.95,.4958],[.8917,.5542],[.95,.6208],[.8917,.6792],[.95,.7458],[.9458,.95],[.7458,.95],[.6875,.8917],[.6208,.95],[.5625,.8917],[.5042,.9417],[.4375,.8917],[.3792,.95],[.3125,.8917],[.2542,.95],[.05,.9458]],holes:[[[.2958,.7667],[.3417,.7208],[.35,.6792],[.3417,.6458],[.2958,.6083],[.2292,.6083],[.1833,.6625],[.1917,.7292],[.2375,.7667]],[[.7542,.7583],[.7917,.7125],[.7917,.6542],[.7458,.6083],[.6792,.6083],[.6333,.6542],[.6333,.7125],[.6875,.7667]],[[.3625,.5583],[.4208,.5],[.4875,.5583],[.5125,.5583],[.5792,.5],[.6375,.5583],[.6708,.5583],[.7292,.5],[.7875,.55],[.8208,.55],[.8333,.5375],[.8333,.4542],[.7208,.25],[.6875,.25],[.6625,.275],[.6458,.275],[.5875,.225],[.5625,.225],[.4958,.275],[.4542,.2333],[.4125,.225],[.3542,.275],[.3375,.275],[.3125,.25],[.2792,.25],[.1667,.4542],[.1667,.5375],[.1792,.55],[.2125,.55],[.2708,.5],[.3292,.5583]]]},{material:"secondary",strength:1,outer:[[.2167,.7125],[.2167,.6625],[.2458,.6333],[.2958,.6417],[.3167,.6708],[.3167,.7042],[.3,.7292],[.2333,.7292]],holes:[]},{material:"secondary",strength:1,outer:[[.6583,.6958],[.6667,.6542],[.6958,.6333],[.7292,.6333],[.7542,.65],[.7667,.6792],[.7583,.7125],[.7375,.7333],[.6833,.7292]],holes:[]},{material:"secondary",strength:1,outer:[[.2792,.4667],[.2625,.4667],[.1958,.5167],[.1917,.4708],[.2958,.275],[.3458,.3167],[.4208,.2583],[.4375,.2583],[.4875,.3083],[.5125,.3083],[.5625,.2583],[.5792,.2583],[.6542,.3167],[.7042,.275],[.8083,.4708],[.8042,.5167],[.7375,.4667],[.7208,.4667],[.6542,.525],[.5792,.4583],[.4958,.525],[.4208,.4583],[.3625,.5167],[.3417,.5208]],holes:[]}],98:[{material:"primary",strength:1,outer:[[.05,.7458],[.0625,.7333],[.1125,.7333],[.1417,.7125],[.1042,.6667],[.0625,.6583],[.05,.6458],[.0625,.625],[.1042,.6167],[.1167,.6042],[.1167,.5708],[.05,.5292],[.05,.0625],[.0625,.05],[.1792,.05],[.225,.1458],[.2958,.2167],[.3792,.2667],[.4458,.2833],[.5958,.2833],[.6792,.2583],[.7542,.2083],[.8,.1625],[.8625,.05],[.9375,.05],[.95,.0625],[.95,.5125],[.9292,.5333],[.8875,.5417],[.875,.5542],[.875,.5875],[.8875,.6],[.9375,.6],[.95,.6125],[.95,.6375],[.9375,.65],[.8792,.65],[.85,.6708],[.8542,.7083],[.9375,.7167],[.95,.7292],[.9458,.95],[.7542,.8167],[.6958,.8417],[.6875,.8333],[.6708,.8417],[.65,.8208],[.6417,.7708],[.6208,.7417],[.6042,.7417],[.5833,.7625],[.5833,.8542],[.5458,.8667],[.5333,.8542],[.5333,.7375],[.5208,.725],[.4958,.725],[.475,.7458],[.4667,.8542],[.4542,.8667],[.4167,.8458],[.425,.7625],[.4042,.7417],[.3875,.7417],[.3583,.7792],[.35,.8292],[.3375,.8417],[.2458,.8167],[.05,.9458]],holes:[[[.2625,.625],[.3,.5875],[.3,.5375],[.2625,.5],[.2042,.5],[.1667,.5375],[.1667,.5875],[.2042,.625]],[[.5292,.625],[.5625,.5833],[.6375,.55],[.675,.5125],[.675,.4208],[.6625,.4083],[.5792,.375],[.4292,.375],[.3792,.4],[.35,.4292],[.3417,.5125],[.3625,.5333],[.4125,.55],[.4792,.625]],[[.7958,.625],[.8417,.5792],[.8333,.5292],[.7958,.5],[.7375,.5],[.7,.5458],[.7,.5792],[.7375,.625]]]},{material:"secondary",strength:.84,outer:[[.4583,.8625],[.4667,.8542],[.4667,.8042],[.475,.7958],[.475,.7458],[.4958,.725],[.5208,.725],[.5333,.7375],[.5333,.8542],[.5417,.8708],[.5333,.8708]],holes:[]},{material:"secondary",strength:.84,outer:[[.3333,.8458],[.35,.8292],[.35,.8042],[.3667,.7625],[.3875,.7417],[.4042,.7417],[.425,.7625],[.4167,.8458],[.45,.8625],[.4083,.8625]],holes:[]},{material:"secondary",strength:.84,outer:[[.5833,.8542],[.5833,.7625],[.6042,.7417],[.6208,.7417],[.6417,.7708],[.65,.8208],[.675,.8458],[.5958,.8583],[.5875,.8667],[.5583,.8625]],holes:[]},{material:"secondary",strength:.84,outer:[[.0542,.65],[.1042,.6667],[.1417,.7042],[.1125,.7333],[.05,.7375]],holes:[]},{material:"secondary",strength:.84,outer:[[.8542,.7083],[.85,.6708],[.8792,.65],[.9375,.65],[.9458,.6417],[.95,.7208],[.9417,.7208]],holes:[]},{material:"secondary",strength:.84,outer:[[.0542,.5333],[.0792,.55],[.0958,.55],[.1167,.5708],[.1167,.6042],[.1042,.6167],[.05,.6292]],holes:[]},{material:"secondary",strength:.98,outer:[[.4125,.55],[.3625,.5333],[.3417,.5125],[.35,.4292],[.3792,.4],[.4292,.375],[.5792,.375],[.6625,.4083],[.675,.4208],[.675,.5125],[.6375,.55],[.5625,.5833],[.5292,.625],[.475,.6208]],holes:[[[.6167,.5042],[.6167,.4708],[.5958,.45],[.5625,.45],[.5125,.4667],[.4708,.4417],[.4292,.4417],[.4083,.4625],[.4,.4875],[.4042,.5],[.4292,.5],[.4458,.4667],[.4625,.4667],[.5042,.4917],[.5458,.475],[.5875,.475],[.6042,.5083]]]},{material:"secondary",strength:.84,outer:[[.8875,.6],[.875,.5875],[.875,.5542],[.8875,.5417],[.9292,.5333],[.9458,.5167],[.95,.6042],[.9417,.6042]],holes:[]},{material:"secondary",strength:1,outer:[[.3792,.2667],[.2958,.2167],[.225,.1458],[.1833,.0542],[.8583,.0542],[.8,.1625],[.6958,.25],[.5958,.2833],[.4417,.2792]],holes:[]}],100:[{material:"primary",strength:1,outer:[[.0542,.5333],[.0792,.5333],[.1042,.5667],[.1458,.575],[.2208,.5667],[.2417,.5458],[.2417,.5208],[.2625,.5083],[.2792,.525],[.7208,.525],[.7292,.5167],[.7375,.525],[.7542,.5167],[.7583,.5458],[.8042,.575],[.8792,.575],[.9208,.5333],[.95,.5375],[.9458,.95],[.05,.9458]],holes:[[[.3125,.7833],[.3417,.7625],[.3667,.7208],[.3583,.6458],[.3125,.6],[.2875,.5917],[.2375,.6],[.2292,.5917],[.2208,.6083],[.2042,.6083],[.1667,.6875],[.1833,.7458],[.2125,.775],[.2542,.7917]],[[.7625,.7917],[.7958,.775],[.8417,.7125],[.8417,.6708],[.825,.6375],[.7792,.5917],[.7708,.6],[.7625,.5917],[.7208,.5917],[.6958,.6],[.65,.6458],[.6417,.6708],[.65,.7375],[.6708,.7667],[.7208,.7917]]]},{material:"primary",strength:1,outer:[[.0542,.05],[.95,.0542],[.9458,.5333],[.9208,.5333],[.9125,.5167],[.8708,.5],[.8042,.5],[.7625,.525],[.75,.5125],[.7417,.4708],[.75,.4625],[.75,.3208],[.7333,.2875],[.7333,.2625],[.7167,.2292],[.6792,.1917],[.5958,.15],[.4375,.15],[.3458,.1917],[.3,.2375],[.2583,.3208],[.25,.4625],[.2583,.4708],[.2583,.5125],[.2292,.5167],[.1958,.5],[.1292,.5],[.1042,.5083],[.0792,.5333],[.05,.5292]],holes:[]},{material:"primary",strength:1,outer:[[.2083,.7458],[.2083,.7125],[.2292,.6917],[.2542,.6917],[.275,.7125],[.275,.7458],[.2625,.7583],[.2167,.7542]],holes:[]},{material:"primary",strength:1,outer:[[.675,.7375],[.6833,.7042],[.7042,.6917],[.7375,.7],[.75,.7208],[.7417,.7542],[.6917,.7542]],holes:[]},{material:"primary",strength:.96,outer:[[.7625,.65],[.6958,.65],[.7,.6208],[.7208,.6083],[.7708,.6083],[.7875,.6167],[.8167,.6708],[.8083,.6958],[.8,.6958]],holes:[]},{material:"primary",strength:.96,outer:[[.2875,.65],[.2208,.65],[.2167,.6375],[.2458,.6083],[.2958,.6083],[.3333,.6375],[.3417,.6875],[.325,.6875]],holes:[]},{material:"secondary",strength:.99,outer:[[.1042,.5667],[.0833,.5458],[.0833,.5292],[.1042,.5083],[.1292,.5],[.1958,.5],[.2417,.5208],[.2417,.5458],[.2208,.5667],[.1958,.575],[.1417,.5708]],holes:[]},{material:"secondary",strength:.99,outer:[[.7792,.5667],[.7583,.5458],[.7583,.5292],[.7792,.5083],[.8708,.5],[.9167,.5208],[.9167,.5458],[.8792,.575],[.8,.5708]],holes:[]},{material:"secondary",strength:1,outer:[[.3625,.35],[.3,.2958],[.3167,.2542],[.3542,.2167],[.4125,.1833],[.4375,.175],[.5875,.175],[.6458,.2],[.7083,.2708],[.7083,.2958],[.6792,.325],[.6042,.3667],[.5792,.375],[.4333,.3708]],holes:[]},{material:"secondary",strength:.68,outer:[[.275,.3708],[.2958,.2917],[.3625,.35],[.4375,.375],[.5792,.375],[.6542,.3417],[.6958,.3],[.7167,.3042],[.725,.3292],[.725,.4458],[.7167,.4875],[.7042,.5],[.2833,.4958]],holes:[]}],107:[{material:"primary",strength:1,outer:[[.0542,.5],[.95,.5042],[.9458,.95],[.05,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.0542,.05],[.95,.0542],[.9458,.5],[.05,.4958]],holes:[[[.2458,.4583],[.3,.4042],[.2917,.3375],[.2458,.3],[.1875,.3],[.1417,.3458],[.1333,.3875],[.1417,.4125],[.1875,.4583]],[[.8125,.4583],[.8583,.4125],[.8667,.3792],[.8583,.3458],[.8125,.3],[.7458,.3],[.7,.3542],[.7083,.4208],[.7542,.4583]],[[.7625,.2167],[.775,.2042],[.775,.1792],[.7625,.1667],[.2375,.1667],[.225,.1792],[.225,.2042],[.2458,.2167]]]}],109:[{material:"primary",strength:1,outer:[[.1736,.6542],[.1736,.6042],[.2479,.5208],[.2355,.4917],[.1612,.4667],[.124,.4375],[.1157,.3875],[.2273,.2417],[.3099,.3],[.3306,.2875],[.3306,.2625],[.2562,.1875],[.2562,.1458],[.2397,.0958],[.2851,.0417],[.5579,.0417],[.5868,.0875],[.5868,.1208],[.562,.1875],[.5537,.2458],[.5,.3083],[.4587,.3167],[.4463,.3375],[.4793,.4708],[.5248,.5083],[.657,.575],[.7479,.6],[.814,.6],[.8099,.6375],[.9091,.7458],[.8719,.75],[.7975,.725],[.7231,.7167],[.4256,.625],[.4132,.6375],[.4256,.6583],[.5496,.6917],[.5868,.7125],[.5744,.7417],[.5661,.7333],[.5248,.7333],[.4917,.75],[.4545,.7958],[.4628,.8708],[.4835,.9],[.5455,.9208],[.5413,.95],[.0661,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.5496,.9167],[.5909,.9083],[.6364,.8542],[.6364,.8042],[.6198,.7708],[.5785,.7375],[.5909,.7083],[.9421,.7958],[.8388,.95],[.5455,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.0661,.2125],[.0496,.1125],[.1033,.05],[.2149,.0542],[.1901,.0875],[.2231,.2458],[.2025,.2667],[.1818,.2625]],holes:[]},{material:"primary",strength:.88,outer:[[.157,.5458],[.1405,.5042],[.1446,.475],[.2231,.5125],[.1694,.575],[.157,.5708]],holes:[]},{material:"primary",strength:.88,outer:[[.0826,.2792],[.0868,.2417],[.1653,.2792],[.124,.3458],[.1074,.3542]],holes:[]},{material:"secondary",strength:1,outer:[[.4876,.8542],[.4876,.7958],[.5165,.7667],[.5826,.775],[.6033,.8042],[.6033,.8542],[.5744,.8833],[.5124,.8792]],holes:[]},{material:"secondary",strength:1,outer:[[.6157,.5333],[.5248,.4833],[.4959,.4542],[.4711,.3375],[.5331,.3417],[.5868,.2875],[.6198,.1458],[.6364,.1125],[.624,.05],[.9215,.05],[.9339,.0625],[.9587,.1625],[.9504,.3875],[.8388,.575],[.7355,.5708]],holes:[]}],111:[{material:"primary",strength:1,outer:[[.496,.5276],[.5119,.5276],[.8889,.9016],[.8849,.9134],[.869,.9134],[.5357,.8346],[.4722,.8346],[.1389,.9134],[.119,.9094]],holes:[]},{material:"primary",strength:1,outer:[[.123,.0945],[.2976,.126],[.4802,.1732],[.5278,.1732],[.8532,.0945],[.8889,.0984],[.5,.4764]],holes:[]},{material:"secondary",strength:1,outer:[[.5238,.5],[.9167,.1181],[.9048,.2165],[.8413,.4764],[.8492,.5709],[.9206,.8622],[.9206,.8858],[.9127,.8858]],holes:[]},{material:"secondary",strength:1,outer:[[.1746,.5157],[.0873,.122],[.0992,.1181],[.4841,.5],[.0992,.8819],[.0873,.878]],holes:[]},{material:"neutral",strength:.88,outer:[[.3849,.9055],[.381,.8937],[.5119,.8661],[.6349,.8937],[.631,.9055],[.5,.9646]],holes:[]},{material:"neutral",strength:.88,outer:[[.0397,.5079],[.0397,.4921],[.1071,.378],[.1349,.4685],[.1349,.5394],[.119,.5787],[.119,.6102],[.1032,.626]],holes:[]},{material:"neutral",strength:.88,outer:[[.873,.5236],[.873,.4843],[.8889,.3976],[.9087,.378],[.9762,.5],[.9206,.6102],[.8968,.626]],holes:[]},{material:"neutral",strength:.88,outer:[[.373,.1063],[.496,.0394],[.5119,.0394],[.6349,.1063],[.5437,.1339],[.4603,.1299]],holes:[]}],115:[{material:"primary",strength:.95,outer:[[.3629,.8636],[.3468,.7893],[.3468,.7066],[.371,.657],[.3548,.6074],[.3548,.5],[.379,.376],[.504,.3636],[.5161,.3512],[.5363,.2727],[.6089,.2727],[.6089,.3884],[.621,.3843],[.629,.3512],[.621,.3264],[.6331,.281],[.7097,.2851],[.7016,.3926],[.7137,.3967],[.7258,.3595],[.7177,.3512],[.7258,.343],[.7258,.2851],[.7944,.281],[.8024,.3884],[.8145,.376],[.8145,.2934],[.8266,.281],[.8508,.281],[.8629,.2934],[.8629,.376],[.8871,.4008],[.8589,.4132],[.8145,.4669],[.8306,.4917],[.8226,.5661],[.8306,.5909],[.8589,.6198],[.8992,.6198],[.9274,.5826],[.9315,.5537],[.9597,.5579],[.9274,.6653],[.9355,.7397],[.8871,.8884],[.871,.8967],[.871,.8719],[.8387,.7893],[.7944,.7521],[.4879,.7438],[.4274,.8223],[.4113,.8802],[.4113,.9298],[.4032,.9298]],holes:[[[.5524,.6364],[.5806,.6157],[.6048,.5744],[.6048,.5331],[.629,.5083],[.629,.4835],[.6129,.4504],[.5685,.405],[.4798,.3967],[.4476,.4132],[.4113,.4504],[.3952,.4835],[.3871,.5331],[.3952,.5661],[.4153,.5702],[.4355,.6074],[.4718,.6364]]]},{material:"primary",strength:.89,outer:[[.3871,.5165],[.3952,.5083],[.3952,.4835],[.4113,.4504],[.4476,.4132],[.4798,.3967],[.5444,.3967],[.5685,.405],[.5968,.4339],[.5847,.438],[.5605,.4132],[.5363,.405],[.496,.405],[.4556,.4215],[.4194,.4587],[.4274,.5083],[.4194,.5165],[.4194,.5661],[.3952,.5661]],holes:[]},{material:"primary",strength:.74,outer:[[.5887,.4835],[.5444,.4463],[.4798,.4463],[.4315,.4876],[.4194,.4752],[.4194,.4587],[.4556,.4215],[.496,.405],[.5605,.4132],[.5847,.438],[.6008,.438],[.6129,.4504],[.629,.4835],[.621,.5248],[.6048,.5248]],holes:[]},{material:"primary",strength:.73,outer:[[.9274,.5],[.8911,.4628],[.8589,.4628],[.8347,.4959],[.8145,.4752],[.8226,.4504],[.8589,.4132],[.875,.4132],[.8911,.3884],[.9516,.4008],[.9597,.5496],[.9274,.5496]],holes:[]},{material:"primary",strength:.95,outer:[[.0484,.6405],[.0484,.5992],[.0403,.5909],[.0484,.5744],[.0484,.4835],[.0766,.4298],[.0968,.5248],[.1855,.5909],[.1452,.657],[.1452,.7231],[.0887,.7314]],holes:[]},{material:"primary",strength:.89,outer:[[.121,.8802],[.121,.8058],[.0968,.7314],[.1492,.7273],[.1855,.814],[.1855,.8554],[.1331,.9174],[.0968,.9215]],holes:[]},{material:"primary",strength:1,outer:[[.5,.5661],[.5202,.5372],[.5524,.5372],[.5726,.5579],[.5726,.5909],[.5605,.6033],[.5081,.5992]],holes:[]},{material:"primary",strength:1,outer:[[.8629,.5744],[.875,.5537],[.9073,.5537],[.9194,.5661],[.9073,.595],[.871,.5909]],holes:[]},{material:"primary",strength:.63,outer:[[.4032,.1529],[.4435,.1446],[.4556,.0909],[.5806,.095],[.5524,.1653],[.4395,.1901],[.4113,.186]],holes:[]},{material:"secondary",strength:.97,outer:[[.1895,.562],[.121,.5],[.0968,.3678],[.129,.2273],[.0524,.0413],[.2097,.0455],[.2177,.1612],[.2661,.2603],[.2581,.2851],[.2621,.405],[.2823,.4008],[.2903,.3678],[.2903,.2521],[.2419,.1446],[.2339,.0455],[.2903,.0455],[.2903,.1364],[.3105,.1405],[.3105,.0413],[.3589,.0413],[.3669,.0909],[.379,.0868],[.3831,.0413],[.4355,.0455],[.4274,.1116],[.371,.1364],[.379,.1942],[.4355,.2355],[.4435,.2769],[.4556,.2893],[.4879,.281],[.5,.3017],[.4798,.3388],[.3911,.3388],[.3831,.3471],[.375,.3388],[.3548,.3512],[.3226,.5083],[.3226,.5909],[.3306,.6074],[.2903,.6074]],holes:[]},{material:"secondary",strength:.95,outer:[[.4677,.2769],[.4516,.2273],[.4798,.2066],[.5766,.1901],[.7419,.219],[.7298,.2562],[.7137,.2479],[.7056,.2562],[.6976,.2479],[.5121,.2479],[.5,.2851],[.4919,.2851]],holes:[]},{material:"secondary",strength:.95,outer:[[.8871,.3512],[.8871,.2686],[.875,.2562],[.7339,.2521],[.746,.2231],[.7661,.219],[.7621,.1983],[.7339,.1942],[.7742,.1529],[.7742,.1281],[.7177,.0868],[.7137,.0413],[.8024,.0413],[.8145,.0537],[.8185,.1405],[.8306,.1364],[.8266,.0413],[.879,.0455],[.875,.0909],[.8871,.0868],[.8992,.0413],[.9355,.0455],[.8952,.1446],[.8952,.1694],[.9274,.2521],[.9274,.2851],[.9113,.3595],[.8952,.3595]],holes:[]}],121:[{material:"primary",strength:1,outer:[[.4664,.878],[.5373,.8821],[.541,.9431],[.4552,.939]],holes:[]},{material:"primary",strength:1,outer:[[.2052,.9024],[.2015,.8821],[.2985,.687],[.3545,.6911],[.3657,.7195],[.3209,.8659],[.3209,.8902],[.3022,.9268],[.291,.9228]],holes:[]},{material:"primary",strength:1,outer:[[.6343,.7195],[.6455,.6911],[.6828,.6829],[.7015,.687],[.7985,.8821],[.7948,.9024],[.694,.9228]],holes:[]},{material:"primary",strength:1,outer:[[.4254,.8252],[.4254,.8008],[.4925,.6707],[.5037,.6667],[.5746,.8008],[.5746,.8252],[.5634,.8455],[.4403,.8415]],holes:[]},{material:"primary",strength:1,outer:[[.0522,.6951],[.056,.6179],[.153,.6179],[.2015,.6463],[.0858,.748],[.0672,.752]],holes:[]},{material:"primary",strength:1,outer:[[.8246,.6748],[.806,.6463],[.847,.6179],[.944,.6179],[.9478,.6951],[.9403,.7358],[.9254,.752]],holes:[]},{material:"primary",strength:.6,outer:[[.3619,.6585],[.2873,.6423],[.2052,.6098],[.1791,.5732],[.2201,.5447],[.25,.5691],[.3769,.5691],[.3843,.561],[.3918,.5691],[.4291,.5691],[.444,.561],[.4627,.5325],[.4627,.4837],[.4851,.4593],[.4776,.435],[.4925,.4106],[.4925,.3862],[.4813,.3902],[.459,.374],[.444,.3902],[.4328,.3699],[.4366,.3333],[.5037,.3252],[.5112,.3333],[.5784,.3333],[.6679,.3577],[.7201,.3577],[.7313,.3699],[.7201,.3902],[.6679,.374],[.6604,.3821],[.653,.374],[.6157,.3821],[.5709,.4146],[.5448,.4512],[.5373,.5244],[.5448,.5488],[.5709,.5691],[.5821,.565],[.5821,.6057],[.5672,.6301],[.5709,.6585],[.541,.6667],[.5224,.6301],[.4963,.6098],[.459,.6667],[.4478,.6626]],holes:[]},{material:"primary",strength:.6,outer:[[.5672,.6301],[.5821,.6057],[.5821,.5732],[.6007,.561],[.6082,.5691],[.6381,.561],[.653,.5691],[.6604,.561],[.6978,.5691],[.7052,.561],[.7127,.5691],[.75,.5691],[.7761,.5488],[.7836,.4756],[.7761,.4512],[.7239,.3943],[.7239,.378],[.7351,.3659],[.7873,.374],[.7985,.4593],[.8209,.5163],[.8134,.5976],[.6828,.6504],[.6455,.6585],[.5746,.6545]],holes:[]},{material:"primary",strength:.6,outer:[[.1791,.5244],[.209,.4187],[.209,.3618],[.2201,.3496],[.2948,.3333],[.4291,.3333],[.444,.3902],[.459,.374],[.4813,.3902],[.4925,.3862],[.4925,.4106],[.4776,.435],[.4851,.4593],[.4739,.4797],[.4552,.4756],[.4552,.4593],[.4291,.4146],[.3843,.3821],[.3545,.374],[.3396,.3821],[.3321,.374],[.2799,.3902],[.2239,.4512],[.2164,.5325],[.2239,.5407],[.1903,.5691],[.1791,.565]],holes:[]},{material:"primary",strength:.55,outer:[[.1381,.5285],[.1418,.5732],[.1343,.5732]],holes:[]},{material:"primary",strength:.55,outer:[[.8619,.5285],[.8657,.5732],[.8582,.5732]],holes:[]},{material:"primary",strength:.95,outer:[[.2761,.5244],[.2761,.4919],[.3022,.4553],[.3619,.4472],[.403,.4919],[.403,.5244],[.4254,.5325],[.2537,.5325]],holes:[]},{material:"primary",strength:.95,outer:[[.597,.5244],[.597,.4919],[.6157,.4634],[.6381,.4472],[.6903,.4472],[.7239,.4919],[.7239,.5244],[.7463,.5325],[.5746,.5325]],holes:[]},{material:"primary",strength:.44,outer:[[.4291,.4878],[.4328,.5244],[.4254,.5244]],holes:[]},{material:"primary",strength:.6,outer:[[.25,.4797],[.2537,.5163],[.2463,.5163]],holes:[]},{material:"primary",strength:1,outer:[[.1045,.4593],[.1157,.3496],[.1455,.3496],[.1716,.3618],[.1642,.4593],[.153,.4715],[.1343,.4675]],holes:[]},{material:"primary",strength:1,outer:[[.8284,.4187],[.8284,.3618],[.8545,.3496],[.8843,.3496],[.8955,.4593],[.8619,.4715],[.8433,.4675]],holes:[]},{material:"primary",strength:1,outer:[[.709,.3293],[.709,.3049],[.7015,.2967],[.7052,.2764],[.7425,.3008],[.7649,.3252],[.791,.3374],[.7537,.3374]],holes:[]},{material:"primary",strength:.81,outer:[[.3993,.252],[.347,.252],[.291,.2317],[.444,.2276],[.4515,.2358],[.597,.2398],[.5261,.2602],[.4963,.2602],[.4888,.2683],[.4328,.2642]],holes:[]},{material:"primary",strength:.75,outer:[[.6455,.2602],[.653,.252],[.6903,.252],[.6978,.2439],[.7313,.248],[.7052,.2683],[.6119,.2642]],holes:[]},{material:"primary",strength:.97,outer:[[.1754,.2033],[.1679,.1951],[.1306,.1951],[.1194,.1667],[.5037,.1463],[.5112,.1382],[.5187,.1463],[.5261,.1382],[.6381,.1382],[.6455,.1463],[.7052,.1463],[.7127,.1545],[.8806,.1748],[.8769,.1951],[.8097,.2033],[.7873,.2195],[.5522,.2154]],holes:[]},{material:"primary",strength:.95,outer:[[.1194,.0528],[.8843,.0488],[.8806,.1423],[.8657,.1504]],holes:[]},{material:"primary",strength:.78,outer:[[.1231,.0813],[.4552,.1179],[.444,.1301],[.1194,.1423]],holes:[]},{material:"secondary",strength:1,outer:[[.3321,.935],[.3284,.9146],[.3881,.7033],[.4216,.6992],[.4403,.7195],[.3955,.8008],[.3955,.8171],[.4104,.8577],[.4403,.874],[.4403,.9309],[.4291,.9431],[.3806,.939]],holes:[]},{material:"secondary",strength:1,outer:[[.5597,.9309],[.5597,.874],[.597,.8496],[.6045,.8008],[.5597,.7114],[.5784,.6992],[.6082,.6992],[.6716,.9309],[.6157,.9431],[.5672,.939]],holes:[]},{material:"secondary",strength:1,outer:[[.1045,.8333],[.0821,.7764],[.2201,.6585],[.2724,.6748],[.2761,.6951],[.1866,.874],[.1754,.8862],[.1567,.8821]],holes:[]},{material:"secondary",strength:1,outer:[[.7239,.6951],[.7276,.6748],[.7649,.6585],[.7799,.6585],[.9179,.7764],[.8955,.8333],[.847,.8862],[.8209,.8821]],holes:[]},{material:"secondary",strength:.5,outer:[[.3918,.6585],[.444,.6585],[.4478,.6626],[.444,.6667],[.3918,.6667],[.3881,.6626]],holes:[]},{material:"secondary",strength:.5,outer:[[.556,.6585],[.6082,.6585],[.6119,.6626],[.6082,.6667],[.556,.6667],[.5522,.6626]],holes:[]},{material:"secondary",strength:1,outer:[[.1007,.4878],[.1231,.4878],[.1418,.5],[.1418,.5244],[.1343,.5325],[.1381,.5935],[.0522,.5894]],holes:[]},{material:"secondary",strength:1,outer:[[.8657,.5325],[.8582,.5244],[.8582,.5],[.8769,.4878],[.8993,.4878],[.9478,.5894],[.8582,.5894]],holes:[]},{material:"secondary",strength:1,outer:[[.2537,.5163],[.2537,.4756],[.2687,.4431],[.3097,.4146],[.3694,.4146],[.4179,.4512],[.4254,.4756],[.4254,.5244],[.4067,.5285],[.403,.4919],[.3843,.4634],[.3619,.4472],[.3172,.4472],[.2836,.4756],[.2724,.5285],[.2463,.5244]],holes:[]},{material:"secondary",strength:1,outer:[[.5746,.5],[.5672,.4919],[.5821,.4593],[.6157,.4228],[.6381,.4146],[.6903,.4146],[.7276,.439],[.7463,.4675],[.7463,.4919],[.7537,.5],[.7425,.5285],[.7276,.5285],[.7164,.4756],[.6903,.4472],[.6381,.4472],[.597,.4919],[.597,.5244],[.5746,.5244]],holes:[]},{material:"secondary",strength:1,outer:[[.1119,.3211],[.1045,.2967],[.1082,.2439],[.1381,.2439],[.1716,.2724],[.1716,.3293],[.1418,.3293]],holes:[]},{material:"secondary",strength:.68,outer:[[.3918,.3171],[.3993,.3089],[.4515,.3089],[.4925,.3211],[.4888,.3333],[.3209,.3293]],holes:[]},{material:"secondary",strength:.62,outer:[[.5112,.3252],[.541,.3252],[.5448,.3293],[.541,.3333],[.5112,.3333],[.5075,.3293]],holes:[]},{material:"secondary",strength:1,outer:[[.5112,.3008],[.4925,.2886],[.5784,.2683],[.7052,.2683],[.7351,.2439],[.7985,.248],[.7873,.3333],[.7052,.2764],[.709,.3293],[.7015,.3293]],holes:[]},{material:"secondary",strength:1,outer:[[.8284,.2724],[.8545,.2439],[.8918,.2439],[.8955,.2967],[.8881,.3211],[.8545,.3333],[.8284,.3293]],holes:[]},{material:"secondary",strength:1,outer:[[.209,.2724],[.1866,.2317],[.1903,.2195],[.2351,.2195],[.2425,.2276],[.25,.2195],[.347,.252],[.3993,.252],[.4552,.2724],[.2276,.3252],[.209,.3211]],holes:[]},{material:"secondary",strength:1,outer:[[.7873,.2195],[.8097,.2033],[.8396,.2033],[.847,.1951],[.8806,.1992],[.8396,.2114],[.8172,.2276],[.7687,.2236]],holes:[]}],123:[{material:"primary",strength:1,outer:[[.1833,.8208],[.2125,.825],[.3458,.7167],[.525,.9458],[.1833,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.3375,.5833],[.3042,.5667],[.2208,.5667],[.1958,.5833],[.1833,.5792],[.175,.4542],[.2,.4042],[.2625,.3333],[.3208,.3083],[.3625,.3167],[.5417,.4708],[.4208,.6],[.3875,.625],[.375,.6208]],holes:[]},{material:"primary",strength:1,outer:[[.1875,.225],[.1833,.1708],[.4042,.1667],[.4167,.1792],[.3458,.2667],[.3292,.275],[.2917,.2708]],holes:[]},{material:"primary",strength:.8,outer:[[.0542,.925],[.1458,.925],[.15,.8292],[.1833,.8208],[.1792,.95],[.05,.9458]],holes:[]},{material:"primary",strength:.8,outer:[[.15,.5708],[.15,.4792],[.1708,.4667],[.1833,.4792],[.1833,.5792],[.175,.5792]],holes:[]},{material:"primary",strength:.8,outer:[[.15,.2042],[.1583,.1958],[.15,.1708],[.1542,.1417],[.4208,.1417],[.4333,.1542],[.4208,.175],[.4042,.1667],[.1875,.1667],[.1833,.2125],[.1667,.2125]],holes:[]},{material:"primary",strength:.8,outer:[[.0542,.05],[.45,.0542],[.4458,.075],[.05,.0708]],holes:[]},{material:"primary",strength:.8,outer:[[.05,.0792],[.4458,.075],[.4542,.05],[.5042,.05],[.5083,.0625],[.4375,.15],[.4208,.1417],[.1542,.1417],[.1583,.1958],[.1167,.2042],[.1583,.3792],[.1583,.4125],[.1333,.4542],[.15,.4792],[.15,.5708],[.1833,.5875],[.1333,.6458],[.125,.7292],[.1583,.7958],[.1833,.8125],[.15,.8292],[.1458,.925],[.05,.9208]],holes:[]},{material:"primary",strength:1,outer:[[.6958,.7833],[.6583,.7375],[.6583,.6625],[.6958,.6167],[.7292,.6],[.7708,.6],[.8042,.6167],[.8417,.6542],[.85,.7292],[.7958,.7917],[.7708,.8],[.725,.7958]],holes:[]},{material:"secondary",strength:1,outer:[[.7917,.9125],[.75,.8625],[.75,.8375],[.7958,.8333],[.8292,.8167],[.8667,.7792],[.8917,.7292],[.8917,.6792],[.8667,.6208],[.8292,.5833],[.7833,.5625],[.7917,.5292],[.825,.4958],[.8333,.4708],[.6625,.3333],[.65,.3042],[.6792,.3],[.7375,.3167],[.8292,.375],[.85,.3625],[.85,.3458],[.7625,.2833],[.6625,.2583],[.6583,.2375],[.7667,.0792],[.7708,.05],[.9458,.05],[.95,.9458],[.8,.9458]],holes:[]},{material:"secondary",strength:.8,outer:[[.7125,.925],[.75,.9208],[.7083,.8708],[.725,.8542],[.7292,.8333],[.7458,.8333],[.75,.8625],[.7917,.9125],[.8,.9458],[.7083,.9458]],holes:[]},{material:"secondary",strength:.8,outer:[[.7667,.5458],[.7417,.5292],[.7833,.4792],[.6208,.35],[.5917,.3208],[.5958,.3],[.6458,.3],[.6625,.3333],[.8333,.4708],[.825,.4958],[.7917,.5292],[.7833,.5625],[.7667,.5625]],holes:[]},{material:"secondary",strength:.8,outer:[[.5792,.2333],[.6125,.2333],[.6333,.2125],[.7083,.0958],[.7167,.0792],[.6917,.0708],[.6917,.0542],[.7625,.05],[.7667,.0792],[.6667,.2208],[.6583,.2542],[.575,.2542]],holes:[]},{material:"secondary",strength:.8,outer:[[.4833,.7042],[.4833,.6875],[.6917,.4875],[.6917,.4708],[.5042,.3],[.5875,.3],[.5917,.3208],[.6208,.35],[.7833,.4792],[.7417,.5292],[.7667,.5458],[.7667,.5625],[.6875,.575],[.6333,.6292],[.6167,.6625],[.625,.7625],[.6625,.8083],[.725,.8375],[.725,.8542],[.7083,.8708],[.75,.9208],[.7125,.925],[.7042,.95],[.675,.9458]],holes:[]},{material:"secondary",strength:.8,outer:[[.6708,.05],[.6875,.05],[.6958,.075],[.7167,.0792],[.6125,.2333],[.5792,.2333],[.5708,.2583],[.5083,.2542]],holes:[]},{material:"secondary",strength:1,outer:[[.1667,.7292],[.1667,.6708],[.1833,.6375],[.2375,.6],[.3042,.6083],[.35,.6542],[.2125,.775],[.1917,.7708]],holes:[]},{material:"secondary",strength:1,outer:[[.1583,.2708],[.1625,.2417],[.25,.2875],[.1833,.3542]],holes:[]}],127:[{material:"primary",strength:1,outer:[[.2738,.8833],[.2302,.8458],[.3214,.7833],[.3611,.825],[.4167,.825],[.4524,.7958],[.4603,.7625],[.4802,.7417],[.5198,.7417],[.5397,.7625],[.5476,.7958],[.5833,.825],[.6389,.825],[.6786,.7833],[.7698,.8458],[.7421,.875],[.6706,.9083],[.6548,.8917],[.4484,.9],[.3611,.8917],[.3452,.9083],[.3254,.9042]],holes:[]},{material:"primary",strength:.8,outer:[[.3532,.9167],[.3492,.9042],[.3611,.8917],[.6587,.8958],[.6468,.9167],[.5595,.9333],[.4365,.9292]],holes:[]},{material:"primary",strength:.7,outer:[[.2817,.7333],[.3016,.7458],[.2976,.7583],[.2817,.7667],[.2698,.7625]],holes:[]},{material:"primary",strength:1,outer:[[.0992,.675],[.0556,.6208],[.0397,.5708],[.0397,.5208],[.0675,.5167],[.1151,.4667],[.1627,.4417],[.2579,.4417],[.2659,.425],[.3254,.5042],[.3175,.6125],[.2659,.5333],[.2183,.525],[.2302,.5458],[.2302,.5875],[.2103,.6083],[.1706,.6083],[.1548,.5917],[.1508,.6208],[.1865,.675],[.2381,.6875],[.2183,.7],[.1429,.6958]],holes:[]},{material:"primary",strength:.8,outer:[[.0714,.4542],[.1468,.4],[.2183,.4],[.2619,.4292],[.2579,.4417],[.1627,.4417],[.1151,.4667],[.0675,.5167],[.0476,.5125]],holes:[]},{material:"primary",strength:1,outer:[[.7619,.6875],[.8135,.675],[.8413,.6458],[.8492,.5958],[.8413,.5708],[.8056,.5333],[.7937,.5375],[.8016,.5625],[.7817,.5917],[.7341,.5917],[.7103,.5583],[.6865,.6167],[.6746,.5875],[.6746,.5125],[.6905,.4708],[.7341,.425],[.75,.4417],[.8532,.4417],[.9087,.475],[.9325,.4667],[.9603,.5208],[.9603,.5792],[.9286,.6458],[.8532,.7],[.7778,.6958]],holes:[]},{material:"primary",strength:.8,outer:[[.8532,.4417],[.75,.4417],[.7381,.4292],[.7817,.4],[.8532,.4],[.9286,.4542],[.9246,.475],[.9048,.4708]],holes:[]},{material:"primary",strength:1,outer:[[.0635,.2375],[.0992,.2333],[.2341,.175],[.2738,.175],[.254,.3208],[.1944,.3583],[.1071,.375],[.0635,.4042]],holes:[]},{material:"primary",strength:1,outer:[[.8929,.375],[.8056,.3583],[.746,.3208],[.7262,.175],[.7659,.175],[.9365,.2375],[.9365,.4042],[.9286,.4042]],holes:[]},{material:"primary",strength:1,outer:[[.3254,.1708],[.3294,.1583],[.5833,.15],[.6746,.1625],[.5913,.2833],[.4048,.2792]],holes:[]},{material:"primary",strength:.8,outer:[[.123,.2],[.1389,.2],[.1627,.1833],[.1865,.1833],[.25,.1583],[.2778,.1625],[.2738,.175],[.2341,.175],[.2024,.1917],[.1786,.1917],[.0992,.2333],[.0635,.2292]],holes:[]},{material:"primary",strength:.8,outer:[[.7659,.175],[.7262,.175],[.7222,.1625],[.75,.1583],[.7579,.1667],[.7817,.1667],[.9365,.2292],[.9048,.2292]],holes:[]},{material:"primary",strength:.8,outer:[[.3611,.1417],[.5278,.1333],[.5357,.1417],[.6468,.1417],[.6667,.1542],[.3413,.1542]],holes:[]},{material:"primary",strength:.8,outer:[[.0675,.175],[.0913,.175],[.1865,.125],[.2579,.0417],[.2659,.05],[.2817,.0417],[.7183,.0417],[.7341,.05],[.7421,.0417],[.75,.05],[.7579,.0417],[.8532,.15],[.9365,.1708],[.9365,.2208],[.9167,.225],[.7817,.1667],[.7262,.1583],[.7103,.1333],[.6944,.1333],[.6786,.1583],[.6468,.1417],[.4802,.1333],[.3611,.1417],[.3214,.1583],[.3056,.1333],[.2897,.1333],[.2738,.1583],[.1627,.1833],[.0833,.225],[.0635,.2208]],holes:[]},{material:"primary",strength:.68,outer:[[.25,.3583],[.2698,.3542],[.2659,.375],[.246,.3708]],holes:[]},{material:"primary",strength:.63,outer:[[.7341,.35],[.754,.3625],[.75,.375],[.7302,.3708]],holes:[]},{material:"primary",strength:1,outer:[[.2937,.1958],[.3056,.175],[.373,.2708],[.373,.2875],[.2778,.3125]],holes:[]},{material:"primary",strength:1,outer:[[.627,.2875],[.627,.2708],[.6944,.175],[.7222,.2875],[.7222,.3125],[.7143,.3125]],holes:[]},{material:"secondary",strength:1,outer:[[.0754,.7667],[.1389,.7833],[.2183,.7833],[.2302,.7958],[.0714,.9208]],holes:[]},{material:"secondary",strength:1,outer:[[.7897,.8167],[.7778,.7958],[.7897,.7833],[.8611,.7833],[.9246,.7667],[.9286,.9208],[.9206,.9208]],holes:[]},{material:"secondary",strength:1,outer:[[.3571,.6958],[.3889,.6542],[.4048,.6042],[.4048,.5208],[.4484,.5167],[.4603,.5042],[.4246,.4833],[.3929,.4917],[.377,.475],[.3532,.475],[.3532,.4583],[.4246,.45],[.4286,.4375],[.4087,.425],[.3294,.4333],[.2619,.3792],[.2738,.35],[.4008,.3083],[.5913,.3083],[.6706,.325],[.7302,.3542],[.7381,.3792],[.6706,.4333],[.5992,.425],[.5794,.4375],[.5833,.45],[.6468,.4583],[.6508,.4792],[.6389,.4917],[.5516,.4917],[.5397,.5042],[.5516,.5167],[.5952,.5208],[.5952,.6042],[.6429,.6958],[.631,.7167],[.5278,.6917],[.3651,.7125]],holes:[]},{material:"secondary",strength:.8,outer:[[.1389,.7833],[.0754,.7667],[.0714,.7208],[.0992,.7167],[.1468,.7417],[.2103,.7417],[.2579,.725],[.2698,.7625],[.2421,.7917],[.2222,.7875]],holes:[]},{material:"secondary",strength:.8,outer:[[.754,.7875],[.7659,.7667],[.877,.7667],[.9008,.75],[.9286,.7542],[.9246,.7667],[.8611,.7833],[.7897,.7833],[.7698,.7958]],holes:[]},{material:"secondary",strength:.8,outer:[[.3333,.7042],[.3651,.6708],[.3889,.6208],[.4008,.525],[.4048,.6042],[.3889,.6542],[.3571,.6958],[.3651,.7208],[.3452,.7333],[.3333,.7292]],holes:[]},{material:"secondary",strength:.8,outer:[[.6349,.7208],[.6429,.6958],[.5952,.6042],[.5992,.525],[.619,.6375],[.6349,.6708],[.6746,.7125],[.6706,.7333],[.6508,.7292]],holes:[]},{material:"secondary",strength:.8,outer:[[.6905,.7458],[.7103,.7083],[.7897,.7417],[.8532,.7417],[.9008,.7167],[.9286,.7208],[.9246,.75],[.9008,.75],[.877,.7667],[.7659,.7667],[.746,.7792]],holes:[]},{material:"secondary",strength:.8,outer:[[.2619,.7208],[.2897,.7083],[.3254,.6708],[.3571,.6125],[.3651,.5292],[.3929,.525],[.3889,.6208],[.3651,.6708],[.3333,.7042],[.3333,.7375],[.3056,.75],[.2817,.7333],[.2698,.7458]],holes:[]},{material:"secondary",strength:.8,outer:[[.3611,.475],[.377,.475],[.3889,.4875],[.3571,.4875]],holes:[]},{material:"secondary",strength:.8,outer:[[.6746,.7125],[.6349,.6708],[.6111,.6125],[.6071,.525],[.6349,.5292],[.6429,.6125],[.6746,.6708],[.7063,.7042],[.7063,.7208],[.6865,.7417],[.6667,.7375]],holes:[]},{material:"secondary",strength:1,outer:[[.3492,.7792],[.3532,.7667],[.4167,.7417],[.4365,.7458],[.4246,.7917],[.4087,.8],[.3651,.7958]],holes:[]},{material:"secondary",strength:1,outer:[[.5635,.7708],[.5675,.7417],[.6508,.7708],[.631,.8],[.5873,.7958]],holes:[]},{material:"secondary",strength:.51,outer:[[.4643,.7333],[.5397,.7375],[.5357,.7583],[.5198,.7417],[.4802,.7417],[.4643,.7583],[.4603,.7542]],holes:[]},{material:"neutral",strength:.8,outer:[[.0675,.1167],[.0913,.1167],[.1786,.075],[.2302,.0792],[.1627,.1417],[.0913,.175],[.0635,.1708]],holes:[]},{material:"neutral",strength:.6,outer:[[.0675,.05],[.0913,.0417],[.0992,.05],[.131,.0417],[.1389,.05],[.246,.0458],[.2341,.075],[.1786,.075],[.0913,.1167],[.0635,.1125]],holes:[]},{material:"neutral",strength:.8,outer:[[.8532,.15],[.7937,.0792],[.8214,.075],[.8849,.1083],[.9365,.1208],[.9325,.1667],[.8889,.1625]],holes:[]},{material:"neutral",strength:.6,outer:[[.8214,.075],[.7897,.075],[.7778,.0542],[.8135,.0417],[.8214,.05],[.869,.0417],[.9087,.05],[.9167,.0417],[.9365,.0542],[.9365,.1125],[.9048,.1125]],holes:[]}],132:[{material:"primary",strength:1,outer:[[.3958,.9083],[.3917,.8875],[.5292,.875],[.5375,.8833],[.6083,.8875],[.6042,.9083],[.5792,.9083],[.5708,.9167],[.425,.9125]],holes:[]},{material:"primary",strength:.8,outer:[[.3375,.925],[.3333,.9042],[.3458,.8917],[.3875,.8833],[.3958,.9083],[.4292,.9167],[.5708,.9167],[.6042,.9083],[.6125,.8833],[.6292,.8833],[.7083,.9042],[.6125,.9417],[.5708,.9417],[.5625,.95],[.4333,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.6208,.65],[.4292,.65],[.425,.6125],[.4583,.4875],[.4583,.4542],[.4792,.4333],[.5167,.4292],[.5875,.3167],[.6417,.4042],[.6625,.425],[.6833,.4208],[.675,.3875],[.5917,.2708],[.5958,.2333],[.7292,.2167],[.8792,.1667],[.8833,.1875],[.8667,.2208],[.8333,.3792],[.8333,.6125],[.85,.7042],[.825,.7042]],holes:[[[.7292,.6167],[.7667,.5792],[.775,.5375],[.7667,.5125],[.7208,.4667],[.6708,.4667],[.625,.5042],[.6167,.5625],[.6417,.6042],[.6625,.6167]]]},{material:"primary",strength:1,outer:[[.4417,.2958],[.4583,.2458],[.5875,.2333],[.5917,.2625],[.5667,.2792],[.5167,.3708],[.5042,.3833],[.4917,.3792]],holes:[]},{material:"primary",strength:.8,outer:[[.4167,.5875],[.4417,.4958],[.4417,.4625],[.45,.4375],[.4792,.4167],[.4833,.4292],[.4583,.4542],[.425,.6458],[.4167,.6458]],holes:[]},{material:"primary",strength:.8,outer:[[.1667,.6208],[.1667,.3792],[.1167,.1708],[.1292,.1667],[.1792,.1917],[.2708,.2167],[.4542,.2417],[.45,.2875],[.4375,.2917],[.4125,.2667],[.3833,.2958],[.3167,.4042],[.3208,.425],[.3458,.425],[.4125,.3167],[.475,.4042],[.4417,.4625],[.4167,.5875],[.4167,.6458],[.2875,.6667],[.1958,.7],[.15,.7042]],holes:[[[.3375,.6167],[.3667,.5958],[.3833,.5625],[.375,.5042],[.3375,.4667],[.2625,.475],[.225,.5292],[.2333,.5792],[.2708,.6167]]]},{material:"primary",strength:.68,outer:[[.0833,.6792],[.1042,.6667],[.1083,.6792],[.0958,.7],[.0917,.6958]],holes:[]},{material:"primary",strength:.67,outer:[[.0833,.3125],[.0958,.3],[.1083,.3208],[.1042,.3333],[.1,.3292]],holes:[]},{material:"primary",strength:.87,outer:[[.3542,.1083],[.3208,.1],[.3167,.0875],[.4208,.05],[.5708,.05],[.6833,.0875],[.6708,.1],[.6292,.1083],[.4667,.1125]],holes:[]},{material:"secondary",strength:1,outer:[[.8542,.8917],[.6792,.8417],[.4042,.8333],[.4083,.7042],[.6292,.7],[.8458,.7583],[.875,.7792],[.8833,.8292],[.9167,.9042],[.9125,.9167],[.8917,.9125]],holes:[]},{material:"secondary",strength:.8,outer:[[.1375,.7667],[.2792,.7167],[.3625,.7],[.4083,.7042],[.3958,.8333],[.2458,.8583],[.1458,.8917],[.1042,.9167],[.0833,.9125]],holes:[]},{material:"secondary",strength:.85,outer:[[.2917,.9042],[.3125,.8917],[.3417,.8958],[.3292,.9167],[.3083,.9125]],holes:[]},{material:"secondary",strength:1,outer:[[.875,.4375],[.8833,.4292],[.8833,.3875],[.9042,.3833],[.9167,.4292],[.9167,.5708],[.9083,.5792],[.9083,.6125],[.8833,.6125]],holes:[]},{material:"secondary",strength:.8,outer:[[.8833,.6208],[.9083,.6125],[.9167,.5708],[.9167,.4292],[.9083,.3875],[.8833,.3792],[.8833,.3625],[.9042,.3],[.9333,.3542],[.95,.4292],[.95,.5708],[.925,.6625],[.9,.6958]],holes:[]},{material:"secondary",strength:1,outer:[[.0917,.5792],[.0833,.5708],[.0833,.4292],[.0917,.4208],[.0917,.3875],[.1125,.3833],[.1167,.4458],[.125,.4542],[.125,.5458],[.1167,.5542],[.1167,.6042],[.0917,.6042]],holes:[]},{material:"secondary",strength:.8,outer:[[.05,.5708],[.05,.4292],[.0667,.3542],[.0875,.3167],[.1083,.3375],[.1167,.3792],[.0917,.3875],[.0833,.4292],[.0833,.5708],[.0917,.6042],[.1167,.6125],[.1167,.6375],[.1042,.6667],[.0833,.6708]],holes:[]},{material:"secondary",strength:1,outer:[[.2583,.5542],[.2667,.5125],[.2875,.5],[.3292,.5],[.35,.5208],[.3417,.5792],[.3208,.5917],[.2833,.5875]],holes:[]},{material:"secondary",strength:1,outer:[[.65,.5625],[.65,.5208],[.6708,.5],[.7292,.5083],[.7417,.5292],[.7333,.5708],[.7125,.5917],[.675,.5875]],holes:[]},{material:"secondary",strength:.8,outer:[[.3375,.2],[.1958,.1667],[.1542,.1417],[.0958,.125],[.075,.0792],[.0875,.075],[.1625,.1083],[.3125,.15],[.4375,.1583],[.4458,.1667],[.5458,.1667],[.5542,.1583],[.6292,.1583],[.7625,.1333],[.9125,.075],[.925,.0792],[.9042,.125],[.7375,.1833],[.6542,.2],[.5875,.2],[.5792,.2083],[.4,.2042]],holes:[]}],133:[{material:"primary",strength:1,outer:[[.3975,.6148],[.4959,.7049],[.5861,.623],[.6066,.6352],[.5656,.7582],[.5041,.8197],[.4385,.7541],[.0943,.9262],[.082,.9221]],holes:[]},{material:"primary",strength:.8,outer:[[.5656,.7582],[.6025,.6393],[.6311,.668],[.6475,.7582],[.6557,.7664],[.6516,.7951],[.6311,.791]],holes:[]},{material:"primary",strength:.7,outer:[[.1885,.668],[.2008,.6557],[.2992,.6393],[.3811,.5902],[.3852,.6025],[.082,.8975]],holes:[]},{material:"primary",strength:1,outer:[[.0574,.5779],[.1066,.4959],[.0574,.4221],[.0861,.4098],[.127,.4098],[.1639,.4549],[.1639,.4713],[.1393,.5041],[.1639,.5287],[.1189,.5902],[.0984,.5861]],holes:[]},{material:"primary",strength:1,outer:[[.8361,.5369],[.8607,.5041],[.8443,.4549],[.873,.4098],[.9385,.418],[.9016,.4877],[.9016,.5123],[.9426,.5779],[.8975,.5902],[.8689,.5861]],holes:[]},{material:"primary",strength:1,outer:[[.4262,.5533],[.4262,.4467],[.4467,.4262],[.5533,.4262],[.5738,.4467],[.5738,.5123],[.5328,.5533],[.5328,.5697],[.4426,.5697]],holes:[]},{material:"primary",strength:.7,outer:[[.9139,.0984],[.918,.1107],[.8115,.332],[.668,.3689],[.6148,.4057]],holes:[]},{material:"primary",strength:1,outer:[[.5041,.2951],[.4139,.377],[.3934,.3648],[.418,.3156],[.4344,.2418],[.4959,.1803],[.5533,.2377],[.5697,.2377],[.832,.1066],[.9057,.0738],[.918,.0779],[.6025,.3852],[.5902,.3811]],holes:[]},{material:"primary",strength:.8,outer:[[.3689,.3238],[.3607,.2664],[.3443,.2254],[.3484,.1967],[.4344,.2418],[.418,.3156],[.3975,.3525],[.3852,.3484]],holes:[]},{material:"secondary",strength:1,outer:[[.4098,.873],[.4713,.8279],[.4959,.8607],[.5369,.8361],[.5902,.873],[.5779,.9426],[.5041,.8934],[.418,.9385]],holes:[]},{material:"secondary",strength:.91,outer:[[.6475,.7992],[.6557,.7664],[.6393,.6926],[.5943,.6148],[.6107,.6148],[.9016,.9139],[.8852,.9139]],holes:[]},{material:"secondary",strength:1,outer:[[.6148,.6025],[.7049,.5041],[.623,.4139],[.6434,.3852],[.6762,.4098],[.7582,.4262],[.8197,.4959],[.7623,.5451],[.7623,.5779],[.918,.8811],[.918,.8975],[.9098,.8975]],holes:[]},{material:"secondary",strength:.8,outer:[[.6598,.4016],[.6475,.3811],[.7172,.3525],[.75,.3525],[.7992,.3361],[.8033,.3484],[.7705,.4139],[.7582,.4262],[.7213,.4221]],holes:[]},{material:"secondary",strength:1,outer:[[.3238,.582],[.2418,.5656],[.1803,.5041],[.2377,.4467],[.2377,.4221],[.0738,.0943],[.0779,.082],[.3934,.3975],[.2951,.4959],[.377,.5861],[.3525,.6025]],holes:[]},{material:"secondary",strength:.8,outer:[[.2418,.5656],[.2746,.5656],[.3238,.582],[.3525,.6025],[.3484,.6148],[.2992,.6393],[.2746,.6393],[.2336,.6557],[.1967,.6516]],holes:[]},{material:"secondary",strength:1,outer:[[.4508,.5779],[.5328,.5697],[.5328,.5533],[.5738,.5123],[.5779,.4508],[.623,.4959],[.623,.5123],[.5041,.623],[.4918,.6189]],holes:[]},{material:"secondary",strength:1,outer:[[.377,.5041],[.377,.4959],[.4221,.4508],[.4262,.5451],[.418,.5451]],holes:[]},{material:"secondary",strength:1,outer:[[.4959,.377],[.5041,.377],[.5492,.4221],[.4508,.4221]],holes:[]},{material:"secondary",strength:.91,outer:[[.1025,.082],[.1189,.082],[.3443,.2008],[.3689,.3238],[.4098,.3811],[.3934,.3811]],holes:[]},{material:"secondary",strength:1,outer:[[.4098,.1189],[.4221,.0574],[.4877,.0984],[.5123,.0984],[.582,.0615],[.5902,.127],[.5779,.1393],[.5369,.1639],[.5041,.1393],[.4672,.1598]],holes:[]}],139:[{material:"primary",strength:1,outer:[[.6208,.6167],[.95,.6208],[.9458,.95],[.6167,.9458]],holes:[[[.9167,.9125],[.9125,.65],[.65,.6542],[.6542,.9167]]]},{material:"primary",strength:1,outer:[[.7042,.7],[.8667,.7042],[.8625,.8667],[.7,.8625]],holes:[]},{material:"primary",strength:.8,outer:[[.6542,.65],[.9167,.6542],[.9125,.9167],[.65,.9125]],holes:[[[.8667,.8625],[.8625,.7],[.7,.7042],[.7042,.8667]]]},{material:"primary",strength:1,outer:[[.425,.7208],[.4667,.7125],[.4667,.2875],[.4167,.2792],[.4167,.1375],[.5708,.1333],[.575,.2792],[.5333,.2875],[.5333,.7125],[.5833,.7208],[.5833,.8625],[.425,.8625]],holes:[]},{material:"primary",strength:.7,outer:[[.3667,.4875],[.375,.4792],[.3667,.4708],[.4292,.4667],[.4333,.5292],[.375,.5292]],holes:[]},{material:"primary",strength:.7,outer:[[.5667,.4708],[.6208,.4667],[.6333,.4875],[.6333,.5125],[.625,.5208],[.6333,.5292],[.5667,.5292]],holes:[]},{material:"primary",strength:1,outer:[[.0542,.05],[.3833,.0542],[.3792,.3833],[.05,.3792]],holes:[[[.35,.3458],[.3458,.0833],[.0833,.0875],[.0875,.35]]]},{material:"primary",strength:1,outer:[[.1375,.1333],[.3,.1375],[.2958,.3],[.1333,.2958]],holes:[]},{material:"primary",strength:.8,outer:[[.0875,.0833],[.35,.0875],[.3458,.35],[.0833,.3458]],holes:[[[.3,.2958],[.2958,.1333],[.1333,.1375],[.1375,.3]]]},{material:"secondary",strength:1,outer:[[.0542,.6167],[.3833,.6208],[.3792,.95],[.05,.9458]],holes:[[[.35,.9125],[.3458,.65],[.0833,.6542],[.0875,.9167]]]},{material:"secondary",strength:1,outer:[[.1375,.7],[.3,.7042],[.2958,.8667],[.1333,.8625]],holes:[]},{material:"secondary",strength:.8,outer:[[.0875,.65],[.35,.6542],[.3458,.9167],[.0833,.9125]],holes:[[[.3,.8625],[.2958,.7],[.1333,.7042],[.1375,.8667]]]},{material:"secondary",strength:1,outer:[[.1375,.425],[.2792,.425],[.2875,.4667],[.3625,.4667],[.375,.4792],[.3667,.5125],[.375,.5292],[.2875,.5333],[.2792,.5833],[.1333,.5792]],holes:[]},{material:"secondary",strength:1,outer:[[.7125,.5333],[.6375,.5333],[.625,.5208],[.6333,.4875],[.625,.4708],[.7125,.4667],[.7208,.4167],[.8625,.4167],[.8667,.5708],[.7167,.5708]],holes:[]},{material:"secondary",strength:1,outer:[[.6208,.05],[.95,.0542],[.9458,.3833],[.6167,.3792]],holes:[[[.9167,.3458],[.9125,.0833],[.65,.0875],[.6542,.35]]]},{material:"secondary",strength:1,outer:[[.7042,.1333],[.8667,.1375],[.8625,.3],[.7,.2958]],holes:[]},{material:"secondary",strength:.8,outer:[[.6542,.0833],[.9167,.0875],[.9125,.35],[.65,.3458]],holes:[[[.8667,.2958],[.8625,.1333],[.7,.1375],[.7042,.3]]]}],151:[{material:"primary",strength:1,outer:[[.0542,.0451],[.2167,.0489],[.2125,.0752],[.1375,.0752],[.125,.094],[.125,.2143],[.1458,.2331],[.2208,.2331],[.225,.2594],[.1125,.2632],[.1,.2744],[.1,.7707],[.1208,.782],[.8792,.782],[.8958,.7744],[.9,.2744],[.8875,.2632],[.7917,.2594],[.7958,.2331],[.8625,.2331],[.875,.2143],[.875,.094],[.8625,.0752],[.7875,.0752],[.7833,.0489],[.95,.0489],[.9458,.8571],[.05,.8534]],holes:[]},{material:"primary",strength:1,outer:[[.2292,.2331],[.2958,.2331],[.3083,.2143],[.3083,.094],[.2958,.0752],[.2208,.0752],[.2208,.0451],[.7833,.0489],[.7792,.0752],[.7042,.0752],[.6917,.094],[.6917,.2143],[.7125,.2331],[.7875,.2331],[.7875,.2632],[.225,.2594]],holes:[[[.4667,.2068],[.4667,.1241],[.4542,.1128],[.3792,.1128],[.3583,.1316],[.3583,.1917],[.3708,.2105]],[[.6333,.2068],[.6417,.1316],[.6208,.1128],[.5458,.1128],[.5333,.1241],[.5375,.2105]]]},{material:"primary",strength:1,outer:[[.2083,.5677],[.2083,.5226],[.2375,.4962],[.2792,.4887],[.3167,.5075],[.325,.5677],[.2875,.6015],[.25,.5977]],holes:[]},{material:"primary",strength:1,outer:[[.675,.5677],[.675,.5226],[.7125,.4887],[.7458,.4887],[.7917,.5226],[.7917,.5677],[.7458,.6015],[.7083,.5977]],holes:[]},{material:"secondary",strength:1,outer:[[.1375,.3008],[.8667,.3045],[.8625,.7444],[.1333,.7406]],holes:[[[.2958,.6316],[.3292,.6165],[.3583,.5827],[.3667,.5526],[.3583,.5075],[.3125,.4662],[.2875,.4586],[.2458,.4586],[.2125,.4737],[.175,.515],[.1833,.5902],[.2208,.6241],[.2458,.6316]],[[.5833,.4774],[.5833,.4323],[.5375,.3985],[.4792,.4135],[.4542,.3985],[.4208,.3985],[.3833,.4398],[.3833,.4699],[.4042,.4812],[.4167,.4398],[.4292,.4286],[.4542,.4286],[.4667,.4398],[.4667,.4624],[.4792,.4737],[.5125,.4286],[.5375,.4286],[.5583,.4474],[.5583,.4774],[.5708,.4887]],[[.7792,.6241],[.825,.5752],[.8167,.5],[.7542,.4586],[.6875,.4662],[.6417,.5075],[.6333,.5526],[.6417,.5827],[.6708,.6165],[.7042,.6316]]]},{material:"secondary",strength:1,outer:[[.1625,.1053],[.275,.109],[.2708,.203],[.1583,.1992]],holes:[]},{material:"secondary",strength:1,outer:[[.7292,.1053],[.8417,.109],[.8375,.203],[.725,.1992]],holes:[]},{material:"secondary",strength:1,outer:[[.3958,.1429],[.4417,.1466],[.4375,.188],[.3917,.1842]],holes:[]},{material:"secondary",strength:1,outer:[[.5625,.1429],[.6083,.1466],[.6042,.188],[.5583,.1842]],holes:[]}],159:[{material:"primary",strength:.93,outer:[[.1762,.888],[.1352,.864],[.0902,.796],[.0902,.652],[.1107,.624],[.1762,.632],[.1844,.624],[.2746,.624],[.2787,.644],[.2951,.652],[.2172,.656],[.209,.664],[.1926,.656],[.1475,.676],[.1475,.764],[.1721,.804],[.1475,.812],[.1844,.848],[.2008,.832],[.2131,.86],[.2377,.876],[.2336,.896],[.2049,.892]],holes:[]},{material:"primary",strength:.93,outer:[[.0984,.572],[.1107,.568],[.1148,.588],[.0984,.588]],holes:[]},{material:"primary",strength:.93,outer:[[.75,.712],[.6721,.684],[.6926,.664],[.7172,.664],[.7254,.672],[.8074,.68],[.8156,.688],[.918,.692],[.9057,.712],[.8525,.724]],holes:[]},{material:"primary",strength:.92,outer:[[.4221,.664],[.3033,.652],[.3402,.648],[.3484,.624],[.4385,.624],[.459,.644],[.4672,.676],[.4549,.712],[.4344,.708]],holes:[]},{material:"primary",strength:.95,outer:[[.4385,.6],[.4262,.588],[.4262,.556],[.4016,.5],[.3566,.456],[.291,.432],[.2172,.44],[.1762,.464],[.1393,.5],[.1148,.564],[.0984,.564],[.0984,.244],[.0902,.236],[.0902,.196],[.1107,.16],[.127,.152],[.5451,.16],[.5533,.152],[.7664,.152],[.7992,.168],[.8361,.204],[.8525,.236],[.8443,.46],[.832,.472],[.7828,.44],[.7418,.432],[.6598,.448],[.5984,.508],[.582,.54],[.5779,.6],[.5205,.592],[.4959,.608],[.4672,.604]],holes:[[[.6025,.408],[.6352,.392],[.6557,.364],[.6639,.276],[.7172,.28],[.7213,.252],[.7008,.232],[.6516,.232],[.6311,.26],[.623,.348],[.5943,.376],[.5123,.384],[.5082,.396],[.5205,.408]],[[.4385,.408],[.4508,.388],[.3484,.368],[.3279,.316],[.3361,.308],[.3279,.3],[.3279,.26],[.2992,.232],[.2582,.232],[.2377,.252],[.2377,.276],[.2828,.272],[.2951,.284],[.2951,.324],[.3115,.38],[.3648,.408]],[[.5041,.304],[.5246,.292],[.5123,.28],[.4467,.288],[.4426,.3],[.4549,.312]]]},{material:"primary",strength:.89,outer:[[.2377,.876],[.2131,.86],[.2008,.832],[.1844,.848],[.1475,.812],[.168,.808],[.1721,.796],[.1475,.764],[.1475,.676],[.1926,.656],[.209,.664],[.2172,.656],[.291,.656],[.2787,.644],[.2828,.624],[.3443,.628],[.3402,.648],[.3074,.648],[.3074,.656],[.4221,.664],[.4344,.708],[.4672,.724],[.4672,.756],[.4795,.768],[.5,.684],[.5,.644],[.4836,.612],[.5205,.592],[.5615,.592],[.5738,.604],[.5492,.62],[.5492,.676],[.5697,.736],[.5861,.64],[.6844,.656],[.6885,.676],[.6721,.684],[.7172,.704],[.8525,.724],[.8525,.844],[.8238,.888],[.7992,.896],[.7008,.896],[.6926,.888],[.2377,.892]],holes:[]},{material:"primary",strength:1,outer:[[.6762,.616],[.6721,.564],[.6516,.544],[.6066,.54],[.6516,.48],[.7172,.456],[.7582,.456],[.8074,.48],[.8361,.508],[.8607,.572],[.8525,.628],[.8402,.64],[.7541,.636]],holes:[]},{material:"primary",strength:1,outer:[[.2131,.564],[.1639,.524],[.1926,.48],[.2582,.456],[.2992,.456],[.3402,.472],[.3852,.516],[.4016,.556],[.3975,.592],[.2213,.588]],holes:[]},{material:"secondary",strength:.85,outer:[[.8607,.5],[.8361,.476],[.8525,.412],[.8525,.236],[.8361,.204],[.7992,.168],[.7664,.152],[.332,.16],[.3238,.152],[.1516,.152],[.1475,.132],[.2008,.104],[.6434,.112],[.6516,.104],[.791,.096],[.8566,.12],[.8852,.14],[.9098,.196],[.9098,.308],[.9016,.316],[.8934,.468],[.8852,.476],[.8934,.524],[.8689,.524]],holes:[]},{material:"secondary",strength:.78,outer:[[.8525,.732],[.8648,.72],[.9057,.712],[.9098,.796],[.9016,.82],[.8811,.848],[.8525,.844]],holes:[]},{material:"secondary",strength:.72,outer:[[.877,.532],[.8934,.524],[.8852,.476],[.9016,.396],[.9016,.316],[.9098,.308],[.9098,.196],[.8852,.14],[.8566,.12],[.791,.096],[.6516,.104],[.6434,.112],[.2008,.104],[.1598,.12],[.1434,.152],[.123,.148],[.123,.124],[.1926,.088],[.2418,.088],[.25,.08],[.2582,.088],[.2746,.08],[.2828,.088],[.3238,.088],[.332,.08],[.373,.096],[.3811,.088],[.4303,.096],[.4467,.088],[.4549,.096],[.4631,.056],[.4713,.088],[.5779,.096],[.5943,.08],[.6025,.096],[.668,.096],[.7418,.08],[.7828,.088],[.7992,.072],[.8074,.088],[.8811,.112],[.8893,.128],[.9098,.132],[.9016,.148],[.9262,.204],[.9098,.452],[.9016,.46],[.9098,.532],[.8975,.56],[.8852,.556]],holes:[]},{material:"secondary",strength:.61,outer:[[.127,.928],[.0574,.86],[.041,.788],[.0533,.616],[.1066,.62],[.0902,.652],[.0902,.796],[.1148,.844],[.1598,.88],[.209,.896],[.6926,.888],[.7008,.896],[.7992,.896],[.8443,.868],[.8484,.848],[.8811,.848],[.9016,.82],[.918,.692],[.8852,.684],[.9057,.68],[.9303,.656],[.959,.668],[.9508,.828],[.9262,.876],[.8648,.928],[.8074,.944],[.6516,.944],[.6434,.936],[.2131,.94]],holes:[]},{material:"secondary",strength:.66,outer:[[.8811,.648],[.877,.62],[.8852,.612],[.8852,.564],[.9016,.556],[.9098,.532],[.9016,.46],[.9098,.452],[.9098,.364],[.918,.356],[.918,.236],[.9262,.228],[.918,.172],[.9016,.14],[.9303,.12],[.959,.18],[.9508,.46],[.9426,.468],[.9508,.476],[.9426,.508],[.9508,.516],[.9508,.652],[.918,.652]],holes:[]},{material:"secondary",strength:.69,outer:[[.0574,.42],[.0492,.412],[.0492,.308],[.041,.3],[.0492,.292],[.041,.284],[.041,.196],[.0656,.132],[.1025,.088],[.1762,.048],[.4549,.056],[.4549,.096],[.4467,.088],[.3975,.096],[.3811,.088],[.373,.096],[.332,.08],[.3238,.088],[.2828,.088],[.2664,.08],[.2582,.088],[.25,.08],[.2418,.088],[.1926,.088],[.123,.124],[.123,.156],[.0984,.172],[.0902,.196],[.0902,.236],[.0984,.244],[.0984,.588],[.1148,.588],[.1189,.552],[.123,.596],[.0943,.6],[.0861,.616],[.0574,.612]],holes:[]},{material:"secondary",strength:.69,outer:[[.8811,.112],[.8484,.096],[.8074,.088],[.7992,.072],[.7828,.088],[.7418,.08],[.668,.096],[.6025,.096],[.5943,.08],[.5779,.096],[.5533,.096],[.5451,.088],[.4713,.088],[.4672,.06],[.6025,.056],[.6107,.048],[.8156,.048],[.8648,.064],[.9262,.116],[.9139,.128],[.8852,.124]],holes:[]},{material:"secondary",strength:.9,outer:[[.1598,.52],[.1803,.54],[.1475,.54]],holes:[]}],181:[{material:"primary",strength:1,outer:[[.4153,.9426],[.371,.8975],[.3306,.832],[.3508,.8197],[.379,.8648],[.4113,.8893],[.371,.8074],[.4073,.7459],[.4274,.75],[.4194,.7828],[.4476,.8525],[.4435,.75],[.4879,.7295],[.5444,.7377],[.5645,.7746],[.5524,.8607],[.5806,.8074],[.5806,.75],[.625,.7459],[.6371,.7582],[.6371,.791],[.5927,.8934],[.6129,.8811],[.6452,.832],[.6613,.791],[.6613,.7582],[.6935,.7746],[.6774,.832],[.6008,.9344],[.5685,.9508],[.4355,.9467]],holes:[]},{material:"primary",strength:1,outer:[[.3065,.7418],[.2984,.5533],[.2581,.4713],[.2661,.1844],[.25,.1434],[.2298,.123],[.1653,.1148],[.1492,.123],[.129,.1434],[.129,.1844],[.1492,.2049],[.1653,.2131],[.2016,.209],[.1653,.1967],[.1452,.168],[.1734,.1311],[.1976,.1311],[.2419,.168],[.2419,.2172],[.2056,.2623],[.1573,.2869],[.0927,.2787],[.0565,.2172],[.0565,.1107],[.0726,.0697],[.0927,.0492],[.1895,.041],[.1976,.0492],[.3347,.0492],[.3952,.1107],[.4032,.2418],[.3952,.25],[.3952,.3402],[.3629,.5287],[.3468,.5697],[.3468,.6844],[.3629,.7336],[.3468,.75],[.3548,.8156],[.3306,.8238]],holes:[]},{material:"primary",strength:1,outer:[[.371,.7582],[.3831,.7459],[.3992,.7459],[.4032,.75],[.3952,.7582],[.3871,.791],[.371,.791]],holes:[]},{material:"primary",strength:1,outer:[[.6452,.7336],[.6613,.6762],[.6613,.5861],[.6129,.373],[.6048,.1352],[.6129,.1025],[.6411,.0656],[.6734,.0492],[.8831,.041],[.9073,.0492],[.9435,.0943],[.9516,.2008],[.9435,.2336],[.8992,.2869],[.8508,.2869],[.8024,.2623],[.7661,.2254],[.7661,.168],[.7863,.1393],[.8347,.1311],[.8548,.1516],[.8548,.1762],[.8266,.2049],[.7984,.209],[.8427,.2131],[.879,.1762],[.871,.1352],[.8427,.1148],[.7863,.1148],[.75,.1516],[.7339,.2992],[.75,.373],[.75,.4631],[.7177,.5205],[.7016,.5779],[.6935,.7664],[.6774,.7664]],holes:[]},{material:"primary",strength:.93,outer:[[.0726,.8811],[.1169,.8443],[.2298,.8361],[.2379,.8279],[.2742,.8484],[.2742,.8975],[.2218,.9344],[.0484,.9385]],holes:[]},{material:"primary",strength:.93,outer:[[.2137,.8197],[.1169,.8197],[.1048,.791],[.1492,.7541],[.2702,.7623],[.2379,.7377],[.2218,.7377],[.2097,.709],[.2218,.6967],[.2782,.7049],[.2903,.7172],[.2903,.791],[.2742,.8074],[.2702,.8361],[.2419,.832]],holes:[]},{material:"primary",strength:.93,outer:[[.7621,.9262],[.7339,.9057],[.7339,.8156],[.7097,.7828],[.7218,.7049],[.7863,.6967],[.7984,.709],[.7863,.7377],[.746,.7459],[.7379,.7623],[.754,.7541],[.8508,.7541],[.8831,.7705],[.9032,.791],[.8911,.8197],[.7944,.8197],[.7742,.832],[.8911,.8443],[.9435,.8975],[.9597,.9385],[.8226,.9385]],holes:[]},{material:"primary",strength:.93,outer:[[.1089,.5492],[.0565,.5041],[.0565,.4877],[.0927,.459],[.1573,.459],[.2218,.5],[.2258,.4877],[.1895,.4508],[.1734,.4508],[.1532,.4303],[.1573,.4016],[.2056,.3934],[.2339,.4057],[.2339,.4713],[.2661,.5287],[.2661,.5533],[.2379,.582],[.1935,.5779]],holes:[]},{material:"primary",strength:.93,outer:[[.7339,.5451],[.7742,.4549],[.7782,.4016],[.8427,.4016],[.8548,.4221],[.7782,.5],[.8427,.459],[.9073,.459],[.9516,.4877],[.9073,.541],[.8669,.5656],[.8024,.582],[.7661,.5779]],holes:[]},{material:"primary",strength:.97,outer:[[.4435,.4631],[.4758,.4303],[.4839,.3975],[.4677,.3566],[.4113,.3156],[.4194,.3074],[.4194,.1844],[.4395,.1721],[.5685,.1721],[.5806,.1844],[.5887,.3156],[.5403,.3484],[.5242,.3811],[.5242,.4139],[.5403,.4467],[.5726,.4713],[.4516,.4713]],holes:[]},{material:"secondary",strength:1,outer:[[.3629,.6516],[.3629,.5861],[.379,.5451],[.4153,.5082],[.4798,.4836],[.5202,.4836],[.5766,.5],[.6371,.5615],[.6371,.6926],[.625,.7213],[.379,.7172]],holes:[[[.4556,.6803],[.4677,.6598],[.4476,.6557],[.4395,.6639],[.4234,.6639],[.3911,.6393],[.3871,.6598],[.4153,.6803]],[[.5927,.6803],[.621,.6516],[.621,.6434],[.6089,.6393],[.5847,.6639],[.5605,.6639],[.5444,.6557],[.5403,.6598],[.5605,.6803]],[[.4718,.5574],[.5363,.5574],[.5685,.582],[.5726,.5615],[.5282,.5328],[.4798,.5328],[.4556,.541],[.4355,.5615],[.4395,.582]]]},{material:"secondary",strength:.9,outer:[[.4073,.4754],[.4234,.4754],[.4315,.4672],[.4516,.4713],[.3992,.5],[.3952,.4959]],holes:[]},{material:"secondary",strength:.84,outer:[[.5645,.4795],[.5766,.4672],[.6048,.4877],[.5887,.4877]],holes:[]},{material:"secondary",strength:1,outer:[[.3952,.4467],[.4113,.3893],[.4113,.3484],[.4315,.3443],[.4597,.3811],[.4597,.4139],[.4234,.4508],[.4032,.4549]],holes:[]},{material:"secondary",strength:1,outer:[[.5484,.4221],[.5484,.3811],[.5766,.3443],[.5968,.3566],[.6048,.4549],[.5968,.4549]],holes:[]},{material:"secondary",strength:1,outer:[[.4032,.0697],[.4234,.0574],[.4798,.0656],[.4919,.0943],[.4919,.1352],[.4798,.1475],[.4194,.1516]],holes:[]},{material:"secondary",strength:1,outer:[[.5161,.1434],[.5161,.0861],[.5363,.0574],[.5847,.0574],[.6048,.0779],[.5887,.1189],[.5887,.1516],[.5565,.1516]],holes:[]}],199:[{material:"primary",strength:1,outer:[[.1542,.225],[.1417,.2292],[.1417,.4958],[.1542,.5],[.2708,.3833],[.3417,.4625],[.05,.7375],[.0542,.05],[.1208,.05],[.8542,.775],[.8583,.4958],[.7292,.6167],[.6583,.5375],[.95,.2542],[.95,.9458],[.875,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.05,.8792],[.4125,.525],[.475,.5958],[.225,.8542],[.5042,.8583],[.3917,.7375],[.3917,.7208],[.4625,.6583],[.75,.9458],[.05,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.525,.4042],[.775,.1458],[.5042,.1417],[.5,.1542],[.6167,.2708],[.5458,.3417],[.2583,.0542],[.9458,.05],[.95,.1208],[.5958,.475],[.5833,.4708]],holes:[]}],232:[{material:"primary",strength:1,outer:[[.6375,.7083],[.6208,.7083],[.6167,.6958],[.6667,.6458],[.675,.6042],[.6958,.5917],[.6917,.7375],[.6667,.7375]],holes:[]},{material:"primary",strength:.88,outer:[[.5,.5458],[.475,.4958],[.475,.4708],[.5042,.4417],[.5625,.45],[.5917,.5208],[.5833,.5542],[.5625,.575],[.5333,.5792]],holes:[]},{material:"primary",strength:.88,outer:[[.7833,.5042],[.7833,.4875],[.7958,.475],[.8167,.5042],[.8167,.5375],[.8,.5375]],holes:[]},{material:"primary",strength:1,outer:[[.6583,.4042],[.6125,.3583],[.5792,.3417],[.5542,.3333],[.4292,.3333],[.4208,.3417],[.3917,.2958],[.3833,.2042],[.5458,.1333],[.6542,.1333],[.675,.1542],[.675,.2208],[.6833,.2292],[.6917,.4292],[.6833,.4375],[.7,.4625],[.6833,.4625]],holes:[]},{material:"secondary",strength:.91,outer:[[.0958,.9167],[.1833,.8708],[.2083,.6375],[.2417,.5542],[.2792,.5167],[.3375,.5],[.4042,.5333],[.4375,.5333],[.5083,.6458],[.5958,.75],[.6792,.8083],[.6958,.8083],[.7792,.8583],[.7917,.8125],[.85,.7542],[.8833,.6875],[.9083,.5958],[.9083,.5042],[.9292,.4917],[.95,.4958],[.95,.7542],[.9417,.7792],[.7875,.95],[.0667,.9458]],holes:[]},{material:"secondary",strength:.91,outer:[[.925,.4375],[.925,.3958],[.9,.3125],[.825,.1542],[.7833,.0958],[.8042,.05],[.8792,.05],[.95,.1792],[.95,.4708],[.9417,.4708]],holes:[]},{material:"secondary",strength:.56,outer:[[.05,.8125],[.0708,.8167],[.0958,.8417],[.1292,.8417],[.1417,.8208],[.1417,.7375],[.0667,.4958],[.0583,.3292],[.05,.3208],[.0583,.1958],[.1625,.05],[.5708,.05],[.5667,.0708],[.5458,.0917],[.3708,.15],[.3333,.1792],[.3333,.2375],[.3583,.3458],[.4333,.5292],[.4042,.5333],[.3625,.5083],[.3208,.5],[.2792,.5167],[.2417,.5542],[.2083,.6375],[.1833,.8708],[.0583,.9458]],holes:[]},{material:"secondary",strength:.56,outer:[[.8583,.3125],[.8083,.2125],[.7083,.0625],[.7125,.05],[.8,.0542],[.7833,.0958],[.875,.2542],[.9167,.3625],[.925,.4375],[.95,.4792],[.9458,.4917],[.9083,.4958]],holes:[]},{material:"secondary",strength:.91,outer:[[.7083,.7792],[.7292,.4917],[.7417,.4958],[.7667,.5875],[.8417,.6708],[.8083,.7458],[.7417,.8042]],holes:[]},{material:"secondary",strength:.91,outer:[[.6958,.1333],[.725,.1542],[.7583,.2042],[.8333,.3542],[.8042,.3583],[.7583,.3875],[.7417,.4292],[.7417,.4875],[.725,.4875]],holes:[]},{material:"secondary",strength:1,outer:[[.6167,.7125],[.6375,.7083],[.6708,.7417],[.6875,.7417],[.6917,.7625],[.6833,.7625]],holes:[]},{material:"secondary",strength:1,outer:[[.6958,.6333],[.7,.7208],[.6917,.7208]],holes:[]},{material:"secondary",strength:1,outer:[[.6,.6875],[.6583,.6375],[.6708,.6],[.675,.6292],[.6667,.6458],[.6167,.6958],[.6125,.7083],[.6083,.7042]],holes:[]},{material:"secondary",strength:1,outer:[[.675,.5708],[.6833,.5625],[.6792,.4583],[.7,.4708],[.7083,.5875],[.675,.5958]],holes:[]},{material:"secondary",strength:1,outer:[[.5083,.5792],[.5,.5625],[.5042,.55],[.5375,.5833],[.55,.5875],[.525,.5875]],holes:[]},{material:"secondary",strength:1,outer:[[.5792,.5583],[.5833,.5625],[.5708,.5833],[.55,.5792]],holes:[]},{material:"secondary",strength:1,outer:[[.7917,.5375],[.8167,.5375],[.8208,.5],[.825,.5542],[.8125,.575],[.8,.5708]],holes:[]},{material:"secondary",strength:1,outer:[[.4583,.4792],[.4875,.4417],[.4958,.4417],[.5,.4458],[.475,.4708],[.475,.4958],[.5,.5375],[.4958,.55],[.4917,.5458]],holes:[]},{material:"secondary",strength:1,outer:[[.5833,.4958],[.5667,.4708],[.5708,.45],[.5917,.4875],[.5917,.5125],[.5833,.5125]],holes:[]},{material:"secondary",strength:1,outer:[[.775,.4458],[.7875,.4417],[.8083,.4625],[.8167,.4958],[.8083,.4958],[.7958,.475],[.7833,.4875],[.7833,.5042],[.775,.5042]],holes:[]},{material:"secondary",strength:.88,outer:[[.5,.4375],[.5458,.4333],[.5667,.4458],[.5417,.4458]],holes:[]},{material:"secondary",strength:1,outer:[[.6833,.4375],[.6917,.4292],[.6958,.3417],[.7,.4458],[.6917,.4458]],holes:[]},{material:"secondary",strength:1,outer:[[.65,.4125],[.5833,.3542],[.5875,.35],[.6125,.3583],[.6583,.4042],[.6667,.4375],[.6583,.4375]],holes:[]},{material:"secondary",strength:.91,outer:[[.4,.3458],[.4042,.325],[.4208,.3417],[.4292,.3333],[.5583,.3375],[.4375,.3417],[.4125,.3583],[.4083,.3542]],holes:[]},{material:"secondary",strength:.88,outer:[[.6875,.2417],[.6917,.3208],[.6833,.3208]],holes:[]},{material:"secondary",strength:1,outer:[[.375,.1958],[.3875,.1917],[.3833,.2542],[.375,.2542]],holes:[]},{material:"secondary",strength:.99,outer:[[.6792,.1667],[.6833,.2208],[.675,.2208]],holes:[]},{material:"secondary",strength:1,outer:[[.4542,.1583],[.475,.1625],[.4542,.175],[.4375,.175],[.4125,.1917],[.3917,.1875]],holes:[]},{material:"secondary",strength:1,outer:[[.5208,.1333],[.5417,.1375],[.5208,.15],[.5,.1458]],holes:[]},{material:"secondary",strength:.73,outer:[[.6542,.1333],[.55,.1292],[.6708,.125],[.675,.1458],[.6667,.1458]],holes:[]}],240:[{material:"primary",strength:1,outer:[[.3008,.9215],[.3008,.781],[.2805,.7603],[.1992,.7355],[.1016,.7273],[.0569,.6736],[.0488,.4587],[.065,.376],[.1341,.3223],[.187,.3182],[.1707,.4091],[.1707,.4421],[.187,.4587],[.1789,.5661],[.1951,.6074],[.2033,.6818],[.2154,.6942],[.2886,.686],[.5163,.6281],[.5569,.6364],[.5813,.6612],[.6138,.6612],[.626,.6322],[.5691,.5909],[.561,.5331],[.5366,.4835],[.5528,.4339],[.5285,.3512],[.4959,.2851],[.5081,.2727],[.5488,.2727],[.6463,.3058],[.6789,.3058],[.7439,.2645],[.7683,.2645],[.7805,.2851],[.7724,.2934],[.7642,.3926],[.7805,.4091],[.7805,.4339],[.7642,.4752],[.7642,.5744],[.7236,.6157],[.7236,.6405],[.752,.6529],[.8008,.6033],[.939,.6033],[.9472,.595],[.9431,.6405],[.9024,.7479],[.8171,.843],[.687,.9091],[.6057,.9256],[.4065,.9298]],holes:[[[.6951,.5372],[.7154,.5],[.7236,.3678],[.7114,.3554],[.6382,.3554],[.626,.3678],[.6423,.4835],[.6707,.5372]]]},{material:"primary",strength:1,outer:[[.9268,.5248],[.935,.5165],[.935,.4835],[.9553,.4793],[.9593,.5165],[.9512,.5248],[.9512,.5413],[.9268,.5413]],holes:[]},{material:"primary",strength:.67,outer:[[.5122,.4339],[.4593,.3802],[.4268,.3636],[.3618,.3554],[.3659,.3264],[.435,.3223],[.4919,.2893],[.5285,.3512],[.5528,.4339],[.5447,.4669],[.5285,.4669]],holes:[]},{material:"primary",strength:.67,outer:[[.1707,.4421],[.1707,.4091],[.1911,.314],[.2561,.3058],[.2642,.314],[.3374,.314],[.3659,.3264],[.3537,.3554],[.2642,.3802],[.187,.4587]],holes:[]},{material:"primary",strength:.67,outer:[[.9268,.4008],[.9106,.3678],[.8821,.3471],[.8252,.3554],[.7846,.4132],[.7642,.3926],[.7724,.2934],[.7846,.2727],[.8333,.2975],[.8984,.281],[.9187,.2934],[.9512,.3512],[.9593,.3926],[.9593,.4752],[.935,.4752]],holes:[]},{material:"secondary",strength:1,outer:[[.7642,.9132],[.8171,.8843],[.8984,.8182],[.9512,.938],[.935,.9545]],holes:[]},{material:"secondary",strength:1,outer:[[.1341,.8926],[.2154,.8347],[.2561,.7851],[.2683,.7975],[.2683,.9132],[.2561,.9256],[.2073,.9256],[.1504,.9421],[.0976,.938]],holes:[]},{material:"secondary",strength:.67,outer:[[.0894,.7975],[.1098,.7603],[.252,.7893],[.2154,.8347],[.1057,.9215],[.0935,.9504],[.065,.9463]],holes:[]},{material:"secondary",strength:1,outer:[[.2195,.5579],[.2195,.5165],[.2317,.4959],[.2561,.4959],[.2805,.4711],[.3618,.438],[.4268,.4463],[.4512,.4298],[.4715,.4504],[.5122,.5248],[.5244,.5868],[.2439,.6488]],holes:[]},{material:"secondary",strength:.67,outer:[[.2358,.4669],[.2724,.4298],[.3293,.405],[.378,.3967],[.4268,.4132],[.4472,.4339],[.4268,.4463],[.4106,.438],[.3618,.438],[.2805,.4711],[.2561,.4959],[.2276,.4917]],holes:[]},{material:"secondary",strength:1,outer:[[.8049,.5],[.8211,.4339],[.8415,.3967],[.8659,.3884],[.8943,.4504],[.8862,.5579],[.8049,.5579]],holes:[]},{material:"secondary",strength:1,outer:[[.6667,.4339],[.6585,.4256],[.6585,.3843],[.6951,.3802],[.6992,.4339],[.6911,.4421],[.6911,.4835],[.6748,.4917]],holes:[]},{material:"secondary",strength:1,outer:[[.3333,.186],[.3333,.1446],[.3089,.0537],[.4268,.0496],[.439,.062],[.4634,.1446],[.4024,.1983],[.3252,.1942]],holes:[]},{material:"secondary",strength:.67,outer:[[.2358,.0868],[.2642,.0661],[.3049,.0579],[.3333,.1446],[.3333,.186],[.2358,.186]],holes:[]},{material:"secondary",strength:1,outer:[[.6341,.062],[.7114,.0579],[.7154,.1529],[.6545,.1818],[.6423,.1777]],holes:[]},{material:"secondary",strength:.67,outer:[[.5691,.1529],[.5691,.1198],[.561,.1116],[.565,.0496],[.5732,.0579],[.6341,.062],[.6423,.1777],[.626,.1777]],holes:[]},{material:"secondary",strength:1,outer:[[.8293,.1364],[.8293,.062],[.9065,.0579],[.9106,.1364],[.8902,.1653],[.8618,.1694]],holes:[]}],268:[{material:"dark",strength:1,outer:[[.1123,.5433],[.1484,.4317],[.2684,.2892],[.2968,.2767],[.4955,.4058],[.4955,.5833],[.129,.6742],[.0097,.7125]],holes:[]},{material:"dark",strength:1,outer:[[.4955,.4058],[.6484,.2708],[.68,.285],[.8406,.435],[.8774,.5492],[.9819,.715],[.871,.675],[.4955,.5833]],holes:[]},{material:"primary",strength:.98,outer:[[.1484,.6958],[.1581,.6833],[.2161,.675],[.5,.5833],[.6419,.6333],[.8355,.6833],[.8452,.6958],[.8419,.95],[.1484,.9458]],holes:[]},{material:"primary",strength:.92,outer:[[.7806,.3542],[.7903,.3333],[.8032,.3417],[.8097,.3333],[.8161,.3417],[.8226,.3333],[.8452,.3375],[.8452,.3958],[.8258,.3958]],holes:[]},{material:"primary",strength:.89,outer:[[.6677,.2583],[.6419,.2667],[.5903,.3167],[.5452,.3],[.5387,.3083],[.4226,.3083],[.4097,.325],[.3968,.325],[.3129,.2667],[.2871,.2667],[.1516,.4667],[.1484,.1042],[.8419,.1],[.8452,.3292],[.8161,.3417],[.7903,.3333],[.7806,.3458],[.7968,.375],[.8452,.4042],[.8452,.4875],[.8387,.4875]],holes:[]},{material:"primary",strength:.64,outer:[[.1516,.0917],[.8419,.0917],[.8452,.0958],[.8419,.1],[.1516,.1],[.1484,.0958]],holes:[]},{material:"primary",strength:.69,outer:[[.4065,.3292],[.4226,.3083],[.5387,.3083],[.5452,.3],[.5581,.3],[.5806,.3208],[.5,.3917],[.4839,.3875]],holes:[]},{material:"primary",strength:.64,outer:[[.1516,.05],[.8452,.0542],[.8419,.0917],[.1484,.0875]],holes:[]},{material:"secondary",strength:.99,outer:[[.6677,.5917],[.6581,.5792],[.5935,.3708],[.6097,.35],[.6677,.3167],[.7871,.4792],[.8258,.6125],[.8226,.6333],[.8,.6292]],holes:[]},{material:"secondary",strength:.99,outer:[[.1806,.4958],[.2484,.4],[.2645,.4292],[.3097,.5875],[.3,.6],[.2484,.6167],[.2194,.6125]],holes:[]},{material:"secondary",strength:.99,outer:[[.3484,.4708],[.2968,.3375],[.3,.3167],[.3387,.3333],[.3806,.3708],[.4323,.5208],[.4355,.5583],[.3742,.5708]],holes:[]}],289:[{material:"primary",strength:1,outer:[[.0542,.7583],[.2708,.7583],[.4958,.5333],[.6333,.6542],[.3458,.95],[.05,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.3667,.3375],[.6542,.05],[.95,.0542],[.9458,.2417],[.7292,.2417],[.5042,.4667],[.4917,.4625]],holes:[]},{material:"secondary",strength:.97,outer:[[.7583,.7292],[.5333,.5042],[.6542,.3667],[.95,.6542],[.95,.9458],[.7583,.9458]],holes:[]},{material:"secondary",strength:.97,outer:[[.05,.3458],[.0542,.05],[.2417,.0542],[.2417,.2625],[.25,.2792],[.4667,.4958],[.3542,.625],[.3333,.6292]],holes:[]},{material:"neutral",strength:.47,outer:[[.5333,.8125],[.6625,.6917],[.7167,.7458],[.7167,.9458],[.6583,.9458]],holes:[]},{material:"neutral",strength:.53,outer:[[.05,.6542],[.1708,.5333],[.1875,.5333],[.3083,.6542],[.2542,.7167],[.05,.7125]],holes:[]},{material:"neutral",strength:.53,outer:[[.6917,.3375],[.7458,.2833],[.9458,.2833],[.95,.3375],[.8208,.4667],[.8083,.4625]],holes:[]},{material:"neutral",strength:.47,outer:[[.2833,.2542],[.2875,.05],[.3458,.05],[.4667,.1708],[.4583,.1958],[.3458,.3083],[.3333,.3042]],holes:[]}],291:[{material:"primary",strength:.95,outer:[[.4432,.675],[.4394,.6542],[.4242,.6458],[.4318,.5458],[.4242,.5042],[.3788,.4208],[.3409,.3875],[.3485,.3542],[.6477,.35],[.6591,.3875],[.6136,.4292],[.5758,.5042],[.5682,.6042],[.5758,.6458],[.5606,.6625],[.5606,.6792],[.4773,.6792]],holes:[]},{material:"primary",strength:.98,outer:[[.0947,.05],[.447,.0542],[.4167,.0958],[.4242,.1292],[.3864,.2042],[.3826,.3],[.3144,.3083],[.2765,.2833],[.2008,.275],[.1477,.2917],[.1098,.3167],[.0909,.3125]],holes:[]},{material:"primary",strength:.98,outer:[[.8598,.2917],[.8068,.275],[.7311,.2833],[.6856,.3083],[.6174,.3],[.6136,.2042],[.5833,.1375],[.5909,.1042],[.553,.0542],[.9053,.05],[.9091,.3125],[.8864,.3125]],holes:[]},{material:"primary",strength:.89,outer:[[.0947,.7667],[.125,.7917],[.1705,.8083],[.2689,.8083],[.3371,.775],[.3939,.7125],[.4205,.65],[.4394,.6542],[.4432,.675],[.4811,.6833],[.4886,.675],[.5492,.675],[.5568,.6833],[.5606,.6625],[.5795,.65],[.6061,.7125],[.6629,.775],[.7386,.8083],[.8295,.8083],[.9091,.7708],[.9053,.95],[.0909,.9458]],holes:[]},{material:"primary",strength:.71,outer:[[.0947,.3167],[.2008,.275],[.2765,.2833],[.322,.3083],[.3258,.3375],[.3485,.3542],[.3371,.3833],[.2614,.3417],[.178,.3417],[.1174,.3667],[.1023,.3833],[.0909,.3792]],holes:[]},{material:"primary",strength:.71,outer:[[.6515,.3542],[.6742,.3375],[.678,.3083],[.7614,.275],[.8371,.2833],[.9091,.3208],[.9053,.3833],[.822,.3417],[.7462,.3417],[.6591,.3792]],holes:[]},{material:"primary",strength:.73,outer:[[.5265,.1],[.4735,.1],[.428,.125],[.4167,.1125],[.4167,.0958],[.4508,.05],[.5492,.05],[.5909,.1042],[.5909,.1208],[.5758,.1292]],holes:[]},{material:"secondary",strength:1,outer:[[.0985,.7208],[.0455,.6208],[.0455,.5292],[.0606,.4875],[.1098,.425],[.1629,.3917],[.1932,.4167],[.2614,.425],[.3144,.4667],[.3485,.5125],[.3636,.5458],[.3636,.5792],[.3864,.6125],[.3712,.6708],[.322,.7333],[.2538,.7667],[.1742,.7625]],holes:[[[.1402,.65],[.1667,.6042],[.1667,.5542],[.1326,.5083],[.0985,.5375],[.0909,.5625],[.0909,.6042],[.1174,.65]]]},{material:"secondary",strength:.73,outer:[[.3636,.5792],[.3636,.5458],[.3485,.5125],[.3144,.4667],[.2614,.425],[.1932,.4167],[.1742,.3958],[.1932,.3833],[.2462,.3833],[.3144,.4167],[.3636,.4708],[.3864,.5208],[.3939,.5958],[.3788,.6042]],holes:[]},{material:"secondary",strength:1,outer:[[.7008,.75],[.6439,.6958],[.6212,.6542],[.6136,.6125],[.6288,.6042],[.6439,.5708],[.6439,.5458],[.6667,.4958],[.7159,.4417],[.7614,.4167],[.8068,.4167],[.8371,.3917],[.8902,.425],[.9394,.4875],[.9545,.5375],[.9545,.6208],[.9318,.6792],[.875,.7417],[.822,.7667],[.7424,.7625]],holes:[[[.8826,.65],[.9091,.6042],[.9091,.5542],[.875,.5083],[.8409,.5375],[.8333,.5625],[.8333,.6042],[.8598,.65]]]},{material:"secondary",strength:.73,outer:[[.6061,.5625],[.6212,.4958],[.6856,.4167],[.7538,.3833],[.8068,.3833],[.8258,.3958],[.8068,.4167],[.7614,.4167],[.7159,.4417],[.6667,.4958],[.6288,.6042],[.6136,.6042]],holes:[]},{material:"secondary",strength:1,outer:[[.4242,.1958],[.4318,.1792],[.4659,.1417],[.5341,.1417],[.5758,.1958],[.5758,.3042],[.4242,.3042]],holes:[]}],296:[{material:"dark",strength:1,outer:[[.4664,.6342],[.4166,.7091],[.342,.7591],[.254,.7767],[.1661,.7591],[.0915,.7091],[.0417,.6342],[.0242,.5458],[.0417,.4575],[.0915,.3826],[.1661,.3326],[.254,.315],[.342,.3326],[.4166,.3826],[.4664,.4575],[.4839,.5458]],holes:[]},{material:"dark",strength:1,outer:[[.9544,.6342],[.9049,.7091],[.8309,.7591],[.7435,.7767],[.6562,.7591],[.5822,.7091],[.5327,.6342],[.5153,.5458],[.5327,.4575],[.5822,.3826],[.6562,.3326],[.7435,.315],[.8309,.3326],[.9049,.3826],[.9544,.4575],[.9718,.5458]],holes:[]},{material:"primary",strength:.89,outer:[[.0685,.7],[.1169,.75],[.1815,.7833],[.2621,.7917],[.2702,.7833],[.2782,.7917],[.3185,.7833],[.3831,.75],[.4355,.6958],[.4677,.6458],[.4879,.5667],[.5161,.5708],[.5242,.6208],[.5565,.6875],[.6169,.75],[.6815,.7833],[.8427,.775],[.9355,.7042],[.9315,.95],[.0645,.9458]],holes:[]},{material:"primary",strength:.96,outer:[[.4597,.4375],[.379,.3375],[.4274,.3042],[.4355,.2708],[.4718,.2333],[.5202,.2333],[.5645,.2708],[.5726,.3042],[.6008,.3167],[.621,.3458],[.5887,.3708],[.5403,.4375],[.5161,.5292],[.4839,.5292]],holes:[]},{material:"primary",strength:.98,outer:[[.0685,.0917],[.9355,.0958],[.9315,.4],[.8871,.3542],[.8871,.3208],[.8669,.3],[.7782,.2667],[.6895,.275],[.6492,.2917],[.625,.3417],[.5968,.3125],[.6048,.2708],[.5887,.2375],[.5605,.2083],[.5202,.1917],[.5121,.2],[.496,.1917],[.4556,.2],[.4113,.2375],[.3952,.2708],[.4032,.3125],[.3831,.3333],[.3347,.2833],[.2379,.2667],[.1573,.2917],[.1371,.3125],[.1371,.3375],[.0645,.3958]],holes:[]},{material:"primary",strength:.73,outer:[[.0685,.0833],[.9315,.0833],[.9355,.0875],[.9315,.0917],[.0685,.0917],[.0645,.0875]],holes:[]},{material:"primary",strength:.71,outer:[[.7863,.3083],[.7137,.3083],[.6331,.3417],[.629,.3208],[.6492,.2917],[.6895,.275],[.7782,.2667],[.8669,.3],[.8871,.3208],[.8871,.3458],[.871,.3458]],holes:[]},{material:"primary",strength:.71,outer:[[.2782,.3083],[.2137,.3083],[.1411,.3333],[.1371,.3125],[.1573,.2917],[.1976,.275],[.2702,.2667],[.3508,.2917],[.379,.3375],[.3629,.3375]],holes:[]},{material:"primary",strength:.73,outer:[[.0685,.05],[.9355,.0542],[.9315,.0833],[.0645,.0792]],holes:[]},{material:"secondary",strength:1,outer:[[.0806,.4542],[.0887,.4208],[.1331,.375],[.1573,.375],[.4274,.6542],[.375,.7167],[.3468,.7208]],holes:[]},{material:"secondary",strength:1,outer:[[.5806,.4542],[.5887,.4208],[.6331,.375],[.6492,.3667],[.9194,.6458],[.9113,.6792],[.875,.7167],[.8387,.7208]],holes:[]}],371:[{material:"dark",strength:1,outer:[[.017,.481],[.0474,.3992],[.0919,.3413],[.163,.314],[.2526,.2975],[.363,.3149],[.4926,.362],[.4926,.6678],[.1378,.7174],[.017,.7207]],holes:[]},{material:"dark",strength:1,outer:[[.4926,.362],[.6459,.3182],[.7407,.3058],[.8296,.3198],[.8963,.3438],[.9481,.3901],[.98,.481],[.98,.7273],[.8556,.7207],[.4926,.6678]],holes:[]},{material:"primary",strength:1,outer:[[.0963,.938],[.1,.7273],[.2704,.719],[.4556,.6777],[.537,.6777],[.6704,.7107],[.8963,.7314],[.8926,.9504],[.1037,.9463]],holes:[]},{material:"secondary",strength:1,outer:[[.1,.0579],[.8963,.062],[.8926,.3636],[.8333,.314],[.7963,.2975],[.6556,.2975],[.5963,.314],[.5889,.2975],[.5481,.2934],[.5519,.2645],[.6185,.2562],[.6852,.2231],[.6963,.2107],[.6926,.1901],[.663,.1901],[.6259,.2149],[.5741,.2314],[.4185,.2314],[.3667,.2149],[.3148,.1818],[.2963,.2025],[.3296,.2314],[.4037,.2645],[.4481,.2645],[.4593,.2769],[.4407,.2975],[.4185,.2975],[.4037,.314],[.337,.2975],[.2111,.2975],[.1815,.3058],[.0963,.3595]],holes:[]},{material:"secondary",strength:.8,outer:[[.4185,.2975],[.4407,.2975],[.463,.2727],[.5444,.2727],[.5519,.2975],[.5926,.3017],[.5889,.3223],[.5741,.3223],[.5667,.3058],[.4407,.3058],[.4259,.3223],[.4074,.3182]],holes:[]},{material:"secondary",strength:.73,outer:[[.4333,.3306],[.4296,.3182],[.4407,.3058],[.5704,.3099],[.5704,.3264],[.5519,.3388],[.5074,.3554],[.4889,.3512]],holes:[]},{material:"neutral",strength:1,outer:[[.5926,.3926],[.5778,.3595],[.5889,.3471],[.663,.3388],[.6741,.3512],[.8444,.6736],[.8259,.6942],[.763,.6901]],holes:[]},{material:"neutral",strength:1,outer:[[.1481,.376],[.1667,.3471],[.2259,.3388],[.2519,.3678],[.3926,.6405],[.3889,.6612],[.3296,.6777],[.3111,.6736]],holes:[]},{material:"neutral",strength:.27,outer:[[.7852,.4504],[.7556,.4091],[.7519,.3802],[.8296,.4421],[.8815,.5413],[.9111,.6157],[.8815,.6405]],holes:[]},{material:"neutral",strength:.27,outer:[[.3259,.4008],[.3296,.3884],[.3852,.4256],[.4519,.5744],[.4222,.6074]],holes:[]}],394:[{material:"primary",strength:.98,outer:[[.125,.8292],[.1292,.8167],[.2917,.9375],[.2875,.95],[.225,.9458]],holes:[]},{material:"primary",strength:.96,outer:[[.575,.9375],[.575,.8958],[.5917,.8375],[.6,.7375],[.6167,.7208],[.5917,.7125],[.5833,.6708],[.5167,.5792],[.5083,.5458],[.4583,.4625],[.4417,.4542],[.425,.4042],[.3875,.35],[.35,.4042],[.35,.4208],[.3,.5125],[.3,.5375],[.275,.5625],[.2667,.5958],[.225,.6625],[.2417,.6875],[.2292,.7],[.2208,.6833],[.2042,.6833],[.1125,.775],[.0917,.7625],[.05,.6042],[.05,.3625],[.0583,.3375],[.05,.3292],[.05,.0625],[.0625,.05],[.7958,.0583],[.8083,.0708],[.8083,.0958],[.7208,.1667],[.7083,.1875],[.7875,.25],[.9208,.325],[.9333,.3458],[.7333,.4375],[.7333,.4625],[.775,.5458],[.775,.5792],[.7,.7625],[.6833,.7792],[.6583,.9375],[.6458,.95],[.5833,.9458]],holes:[[[.6458,.6167],[.6583,.6042],[.675,.5542],[.6667,.5458],[.6583,.4375],[.6458,.425],[.6083,.4625],[.5833,.5292],[.5917,.5958],[.6125,.6167]]]},{material:"primary",strength:.96,outer:[[.3625,.8],[.2625,.7167],[.2333,.7042],[.2417,.6792],[.2792,.675],[.2875,.6833],[.2958,.675],[.3042,.6833],[.3125,.675],[.3208,.6833],[.3292,.675],[.3375,.6833],[.3458,.675],[.4208,.6917],[.5208,.6917],[.5917,.7042],[.5917,.7292],[.5292,.8083],[.45,.8042]],holes:[]},{material:"secondary",strength:.97,outer:[[.2875,.9333],[.1292,.8167],[.1208,.8333],[.0917,.7792],[.0958,.7667],[.1125,.775],[.2042,.6833],[.2208,.6833],[.2375,.7083],[.2625,.7167],[.3625,.8],[.45,.8042],[.3708,.8083],[.3167,.9375],[.3042,.95],[.2917,.9458]],holes:[]},{material:"secondary",strength:.98,outer:[[.525,.8125],[.5917,.7208],[.6125,.7167],[.6,.7375],[.5917,.8375],[.575,.8958],[.575,.9375],[.5833,.9458],[.5667,.9458]],holes:[]},{material:"secondary",strength:.89,outer:[[.6625,.9167],[.6667,.9458],[.65,.9458]],holes:[]},{material:"secondary",strength:.79,outer:[[.6708,.8667],[.675,.9042],[.6667,.9042]],holes:[]},{material:"secondary",strength:.69,outer:[[.6833,.7792],[.6958,.7667],[.7,.7792],[.6917,.7875],[.6917,.8125],[.6833,.8125]],holes:[]},{material:"secondary",strength:.97,outer:[[.4208,.6917],[.3458,.675],[.3042,.6833],[.2958,.675],[.2875,.6833],[.225,.6708],[.275,.5625],[.3,.5375],[.3,.5125],[.35,.4208],[.35,.4042],[.3875,.35],[.425,.4042],[.4417,.4542],[.4583,.4625],[.5083,.5458],[.5167,.5792],[.5917,.6875],[.5875,.7],[.525,.6958]],holes:[[[.3958,.5833],[.4333,.5125],[.4,.4125],[.3875,.4],[.3667,.4042],[.3583,.4292],[.3542,.5833]]]},{material:"secondary",strength:.51,outer:[[.6125,.6083],[.6458,.6083],[.65,.6125],[.6458,.6167],[.6125,.6167],[.6083,.6125]],holes:[]},{material:"secondary",strength:.83,outer:[[.6625,.4833],[.6667,.5458],[.675,.5542],[.6667,.5625],[.6667,.5875],[.6583,.5875]],holes:[]},{material:"secondary",strength:.98,outer:[[.775,.5458],[.7333,.4625],[.7333,.4375],[.8625,.375],[.9208,.3583],[.9458,.3333],[.95,.5625],[.7875,.5667],[.775,.5792]],holes:[]},{material:"secondary",strength:.85,outer:[[.5875,.525],[.5917,.5625],[.5833,.5625]],holes:[]},{material:"secondary",strength:.83,outer:[[.3833,.0542],[.8042,.05],[.8083,.0625],[.8,.0625]],holes:[]}],409:[{material:"primary",strength:1,outer:[[.05,.8542],[.0958,.8],[.2,.8958],[.1542,.95],[.1417,.9458]],holes:[]},{material:"primary",strength:1,outer:[[.6125,.7167],[.4958,.8167],[.3958,.7167],[.3458,.75],[.25,.6542],[.2833,.6042],[.1833,.4958],[.2833,.3875],[.05,.1542],[.1542,.05],[.3875,.2833],[.5042,.1833],[.6042,.2833],[.6542,.25],[.75,.3458],[.7167,.3958],[.8167,.5042],[.7167,.6125],[.95,.8458],[.8417,.9458]],holes:[[[.5125,.6333],[.6417,.5042],[.575,.4208],[.5042,.3583],[.4792,.3667],[.3583,.4958],[.4875,.6333]]]},{material:"primary",strength:1,outer:[[.4083,.4958],[.5042,.4083],[.5917,.5042],[.5042,.5917],[.4917,.5875]],holes:[]},{material:"primary",strength:1,outer:[[.8,.1042],[.8458,.05],[.95,.1542],[.9042,.2],[.8917,.1958]],holes:[]},{material:"secondary",strength:1,outer:[[.05,.7042],[.1458,.6083],[.4,.8542],[.3042,.95],[.2917,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.6,.8542],[.6458,.8083],[.75,.9042],[.7042,.95],[.6917,.9458]],holes:[]},{material:"secondary",strength:1,outer:[[.8,.6542],[.8458,.6083],[.95,.6958],[.9042,.75],[.8917,.7458]],holes:[]},{material:"secondary",strength:1,outer:[[.05,.3042],[.0958,.2583],[.1917,.3458],[.1417,.3958]],holes:[]},{material:"secondary",strength:1,outer:[[.6,.1542],[.6958,.05],[.95,.2958],[.8417,.3958]],holes:[]},{material:"secondary",strength:1,outer:[[.25,.1042],[.2958,.05],[.3917,.1458],[.3708,.1833],[.3417,.1958]],holes:[]}],458:[{material:"primary",strength:.98,outer:[[.1285,.5333],[.1736,.5458],[.1806,.6208],[.2083,.6958],[.2604,.75],[.309,.75],[.3542,.7125],[.3889,.6292],[.4028,.5125],[.4271,.4833],[.4444,.4875],[.4479,.5083],[.4549,.4917],[.4618,.5083],[.4688,.4917],[.4757,.5083],[.4826,.4917],[.4896,.5083],[.4965,.4917],[.5035,.5083],[.5104,.4833],[.5174,.5083],[.5243,.4917],[.5382,.5083],[.559,.5],[.5938,.5083],[.6042,.5208],[.6042,.5708],[.625,.6542],[.6528,.7125],[.691,.75],[.7465,.75],[.7743,.725],[.8125,.6625],[.8333,.5458],[.8576,.5333],[.875,.5375],[.8819,.5792],[.875,.6042],[.8819,.6125],[.875,.6292],[.8819,.6375],[.875,.6458],[.8715,.95],[.125,.9458]],holes:[]},{material:"primary",strength:.64,outer:[[.2604,.7083],[.2292,.6625],[.2083,.5958],[.2118,.55],[.2361,.5458],[.2361,.5875],[.2708,.6792],[.3056,.7125],[.2847,.7125]],holes:[]},{material:"primary",strength:.64,outer:[[.7431,.6625],[.7569,.6292],[.7569,.6042],[.7708,.5708],[.7639,.5542],[.7951,.55],[.7986,.5875],[.7708,.6708],[.7257,.7167],[.7014,.7125]],holes:[]},{material:"primary",strength:.93,outer:[[.2917,.5458],[.309,.525],[.316,.525],[.3333,.5458],[.3299,.5583],[.2917,.5542]],holes:[]},{material:"primary",strength:.92,outer:[[.625,.5458],[.625,.5125],[.6354,.5],[.6632,.5],[.7083,.5458],[.7049,.5583],[.6667,.5542]],holes:[]},{material:"primary",strength:.9,outer:[[.3333,.4542],[.3576,.425],[.3681,.4458],[.375,.5042],[.3333,.5042]],holes:[]},{material:"primary",strength:.94,outer:[[.566,.4833],[.5729,.4833],[.5833,.4958],[.5625,.4958]],holes:[]},{material:"primary",strength:.89,outer:[[.6701,.4583],[.7083,.4625],[.7049,.475],[.6979,.475],[.6771,.5],[.6667,.4958]],holes:[]},{material:"primary",strength:1,outer:[[.4306,.2375],[.441,.2333],[.4861,.3125],[.4688,.325],[.4236,.3292]],holes:[]},{material:"secondary",strength:.98,outer:[[.2986,.5792],[.2986,.5625],[.3333,.5542],[.3194,.5208],[.3299,.5083],[.3715,.5083],[.375,.5458],[.3611,.5875],[.3438,.6083],[.3194,.6042]],holes:[]},{material:"secondary",strength:.98,outer:[[.6319,.5708],[.6354,.55],[.7014,.5625],[.7014,.5792],[.6771,.6083],[.6528,.6042]],holes:[]},{material:"secondary",strength:1,outer:[[.441,.4833],[.4236,.4792],[.4236,.4125],[.4167,.4042],[.4167,.3875],[.434,.375],[.4549,.3667],[.5521,.3667],[.6111,.4042],[.6111,.4292],[.559,.5],[.5486,.4875],[.5521,.475],[.5312,.5],[.5243,.4917],[.5174,.5083],[.5104,.4833],[.5035,.5083],[.4896,.4833],[.4757,.5083],[.4618,.4833],[.4444,.5042]],holes:[]},{material:"secondary",strength:.97,outer:[[.2917,.4708],[.2986,.4375],[.3229,.4083],[.3438,.4083],[.3542,.4292],[.3333,.4542],[.3333,.4958],[.3194,.4958]],holes:[]},{material:"secondary",strength:.99,outer:[[.625,.4708],[.6389,.4292],[.6562,.4083],[.6771,.4083],[.7014,.4375],[.7014,.4542],[.6667,.4625],[.6632,.5],[.6319,.4958]],holes:[]},{material:"secondary",strength:.98,outer:[[.8403,.4292],[.8472,.4208],[.8472,.3708],[.8194,.3375],[.8264,.3042],[.7778,.2625],[.7604,.225],[.7118,.2167],[.6771,.225],[.6562,.2667],[.6354,.275],[.6111,.3042],[.6076,.35],[.566,.325],[.5243,.3167],[.5069,.2958],[.4375,.1708],[.4444,.1375],[.5868,.125],[.6111,.1042],[.6215,.05],[.8715,.05],[.875,.0958],[.8194,.1542],[.8056,.2042],[.8576,.15],[.9201,.1417],[.9375,.1542],[.9583,.1958],[.9583,.2458],[.9236,.3458],[.875,.4375],[.8542,.4375]],holes:[]},{material:"secondary",strength:.98,outer:[[.125,.4125],[.1042,.3875],[.0486,.2625],[.0486,.1875],[.0799,.1417],[.1215,.1417],[.1771,.175],[.1979,.2083],[.2014,.1958],[.1806,.1458],[.1493,.1083],[.125,.0958],[.125,.0542],[.3785,.05],[.3819,.0958],[.3993,.1167],[.4444,.1292],[.4375,.1625],[.4167,.1708],[.4028,.2792],[.3924,.2917],[.3368,.2667],[.3264,.2375],[.3021,.2167],[.2465,.225],[.2257,.275],[.2049,.275],[.1806,.3042],[.1806,.3375],[.1597,.3625],[.1528,.3875],[.1597,.4292],[.125,.4375]],holes:[]},{material:"neutral",strength:.64,outer:[[.2014,.5375],[.2014,.4792],[.2083,.4708],[.2083,.4292],[.2222,.3792],[.2674,.3167],[.2882,.3167],[.2431,.4208],[.2361,.5375],[.2257,.55],[.2083,.5458]],holes:[]},{material:"neutral",strength:.64,outer:[[.7639,.4125],[.7431,.3542],[.7188,.3167],[.7396,.3167],[.7708,.3542],[.7917,.4125],[.8056,.5375],[.7951,.55],[.7708,.5458]],holes:[]},{material:"neutral",strength:.69,outer:[[.125,.5292],[.125,.4458],[.1597,.4292],[.1528,.3875],[.1597,.3625],[.1806,.3375],[.1806,.3042],[.2049,.275],[.2292,.2708],[.2292,.2542],[.2465,.225],[.3021,.2167],[.3264,.2375],[.3368,.2667],[.3958,.2958],[.3889,.3458],[.3715,.3583],[.3611,.3292],[.309,.275],[.2674,.275],[.2396,.2917],[.2014,.3458],[.1806,.4042],[.1736,.5375],[.1528,.5375]],holes:[]},{material:"neutral",strength:.69,outer:[[.8264,.4208],[.7986,.3375],[.7674,.2917],[.7396,.275],[.6979,.275],[.6285,.3583],[.6111,.3458],[.6111,.3042],[.6667,.2542],[.6771,.225],[.7396,.2167],[.7604,.225],[.7812,.2667],[.8021,.275],[.8264,.3042],[.8194,.3375],[.8472,.3708],[.8472,.4208],[.8403,.4292],[.875,.4458],[.875,.5292],[.8507,.5417],[.8333,.5375]],holes:[]},{material:"neutral",strength:.71,outer:[[.5764,.4875],[.5764,.4708],[.6076,.4333],[.6111,.4542],[.6042,.4625],[.6042,.5125],[.5972,.5125]],holes:[]},{material:"neutral",strength:.71,outer:[[.3889,.4042],[.4132,.3917],[.4236,.4125],[.4236,.4875],[.4028,.5042]],holes:[]},{material:"neutral",strength:.74,outer:[[.4132,.125],[.3819,.0958],[.3854,.05],[.6181,.0542],[.6111,.1042],[.5868,.125],[.559,.1333],[.4444,.1292]],holes:[]}],459:[{material:"primary",strength:1,outer:[[.05,.9375],[.05,.2042],[.0792,.2],[.0917,.2208],[.125,.3792],[.1458,.3917],[.1583,.3792],[.125,.2458],[.1292,.225],[.15,.2625],[.1583,.3208],[.1833,.3458],[.1917,.3792],[.225,.3958],[.1917,.4542],[.2,.5208],[.2292,.55],[.2875,.5667],[.2917,.5958],[.275,.6125],[.275,.9375],[.2625,.95],[.0583,.9458]],holes:[[[.2208,.9083],[.2333,.8958],[.2417,.8708],[.2417,.6792],[.2125,.6417],[.1125,.6417],[.0917,.6542],[.0917,.8875],[.1042,.9083]]]},{material:"primary",strength:1,outer:[[.725,.9375],[.725,.6125],[.7125,.6],[.2958,.6],[.2917,.5708],[.3208,.5583],[.3667,.5042],[.3667,.4458],[.3208,.3917],[.2708,.3833],[.2292,.4],[.2167,.3875],[.2167,.3458],[.2292,.3333],[.2708,.3417],[.7042,.3417],[.7167,.3292],[.7167,.3125],[.6667,.2542],[.5417,.1125],[.4917,.0708],[.4958,.05],[.9375,.05],[.95,.0625],[.95,.9375],[.9375,.95],[.7333,.9458]],holes:[[[.8958,.9083],[.9083,.8875],[.9083,.6625],[.8875,.6417],[.7792,.6417],[.7583,.6625],[.7583,.8792],[.7792,.9083]],[[.7625,.55],[.7833,.5292],[.8,.4875],[.7833,.4208],[.7375,.3917],[.6625,.4],[.625,.4375],[.6167,.4708],[.6333,.5292],[.6542,.55],[.6958,.5667]],[[.8417,.3792],[.825,.3292],[.825,.2958],[.8,.2208],[.8,.1958],[.7875,.1833],[.7708,.1833],[.7667,.2208],[.7917,.2958],[.7917,.3292],[.8,.3375],[.8,.3625],[.8208,.3917]],[[.9,.3792],[.9,.3375],[.8583,.1792],[.8292,.175],[.825,.1958],[.8667,.3375],[.8667,.3625],[.8792,.3833]]]},{material:"primary",strength:1,outer:[[.1708,.175],[.1542,.175],[.1417,.1958],[.175,.3042],[.1708,.3333],[.1583,.3208],[.15,.2625],[.1167,.1875],[.0875,.1833],[.0792,.2],[.05,.1958],[.05,.0625],[.0625,.05],[.4875,.05],[.4917,.0708],[.275,.2875],[.25,.3292],[.2167,.3375]],holes:[]},{material:"secondary",strength:1,outer:[[.1167,.8708],[.1167,.6792],[.1292,.6667],[.1958,.6667],[.2083,.6792],[.2083,.8708],[.1958,.8833],[.1333,.8792]],holes:[]},{material:"secondary",strength:1,outer:[[.7917,.8708],[.7917,.6792],[.8042,.6667],[.8708,.6667],[.8833,.6792],[.8833,.8625],[.8625,.8833],[.8,.8792]],holes:[]},{material:"secondary",strength:1,outer:[[.4958,.1083],[.6667,.3042],[.3083,.3042]],holes:[]},{material:"neutral",strength:.6,outer:[[.1167,.3542],[.1083,.2875],[.0833,.2125],[.0875,.1833],[.1125,.1833],[.125,.2125],[.1417,.3208],[.1583,.3625],[.1583,.3792],[.1458,.3917],[.1333,.3875]],holes:[]},{material:"neutral",strength:.6,outer:[[.8,.3625],[.7917,.2958],[.7667,.2208],[.7708,.1833],[.7875,.1833],[.8,.1958],[.8083,.2542],[.825,.2958],[.825,.3292],[.8417,.3792],[.8292,.3917],[.8167,.3875]],holes:[]},{material:"neutral",strength:.6,outer:[[.1417,.1958],[.1542,.175],[.1708,.175],[.1833,.1958],[.1917,.2625],[.2167,.3375],[.2167,.3792],[.1917,.3792]],holes:[]},{material:"neutral",strength:.6,outer:[[.825,.1958],[.8292,.175],[.8583,.1792],[.9,.3375],[.9,.3792],[.875,.3792]],holes:[]}],"459-bgram":[{material:"primary",strength:1,outer:[[.05,.9375],[.05,.0625],[.0625,.05],[.9375,.05],[.95,.0625],[.95,.9375],[.9375,.95],[.7375,.95],[.725,.9375],[.725,.6125],[.7125,.6],[.2875,.6],[.275,.6125],[.275,.9375],[.2625,.95],[.0583,.9458]],holes:[[[.2208,.9083],[.2333,.8958],[.2417,.8708],[.2417,.6792],[.2125,.6417],[.1125,.6417],[.0917,.6542],[.0917,.8875],[.1042,.9083]],[[.3208,.525],[.3417,.4958],[.3417,.4625],[.3125,.4333],[.2625,.4417],[.2417,.4708],[.25,.5125],[.2792,.5333]],[[.5458,.4083],[.55,.3958],[.5375,.3833],[.4542,.3833],[.4417,.3958],[.4458,.4083]],[[.7292,.525],[.75,.4958],[.75,.4625],[.7208,.4333],[.6708,.4417],[.65,.4708],[.6583,.5125],[.6875,.5333]],[[.8958,.9083],[.9083,.8875],[.9083,.6625],[.8875,.6417],[.7792,.6417],[.7583,.6625],[.7583,.8792],[.7792,.9083]]]},{material:"secondary",strength:1,outer:[[.1167,.8708],[.1167,.6792],[.1292,.6667],[.1958,.6667],[.2083,.6792],[.2083,.8708],[.1958,.8833],[.1333,.8792]],holes:[]},{material:"secondary",strength:1,outer:[[.7917,.8708],[.7917,.6792],[.8042,.6667],[.8708,.6667],[.8833,.6792],[.8833,.8625],[.8625,.8833],[.8,.8792]],holes:[]}],"459-sunix":[{material:"primary",strength:1,outer:[[.05,.9375],[.05,.2042],[.0792,.2],[.0917,.2125],[.1167,.3542],[.1375,.3917],[.1583,.3792],[.1583,.3625],[.1333,.2875],[.1292,.225],[.15,.2542],[.1583,.3208],[.1833,.3458],[.1958,.3833],[.2167,.3792],[.2167,.3458],[.2292,.3333],[.2708,.3417],[.7042,.3417],[.7167,.3125],[.5417,.1125],[.4917,.0708],[.4917,.0542],[.9375,.05],[.95,.0625],[.95,.9375],[.9375,.95],[.7375,.95],[.725,.9375],[.725,.6125],[.7125,.6],[.2875,.6],[.275,.6125],[.275,.9375],[.2625,.95],[.0583,.9458]],holes:[[[.2208,.9083],[.2333,.8958],[.2417,.8708],[.2417,.6792],[.2125,.6417],[.1125,.6417],[.0917,.6542],[.0917,.8875],[.1042,.9083]],[[.7792,.5083],[.8,.4875],[.7875,.475],[.6292,.475],[.6167,.4875],[.6375,.5083]],[[.8958,.9083],[.9083,.8875],[.9083,.6625],[.8875,.6417],[.7792,.6417],[.7583,.6625],[.7583,.8792],[.7792,.9083]],[[.3542,.5083],[.375,.4875],[.3625,.475],[.2042,.475],[.1917,.4875],[.2125,.5083]],[[.8375,.3833],[.8417,.3708],[.8167,.2958],[.8,.1958],[.7875,.1833],[.7708,.1833],[.775,.2542],[.8,.3292],[.8,.3625],[.8125,.3833]],[[.9,.3792],[.9,.3458],[.8583,.2042],[.8583,.1792],[.8375,.175],[.825,.1958],[.8667,.3375],[.8667,.3625],[.8792,.3833]]]},{material:"primary",strength:1,outer:[[.1708,.175],[.1417,.1875],[.175,.2958],[.1708,.3333],[.1583,.3208],[.15,.2542],[.1167,.2125],[.1167,.1875],[.0958,.1833],[.0792,.2],[.05,.1958],[.05,.0625],[.0625,.05],[.4875,.05],[.4917,.0708],[.275,.2875],[.25,.3292],[.2167,.3375]],holes:[]},{material:"secondary",strength:1,outer:[[.1167,.8708],[.1167,.6792],[.1292,.6667],[.1958,.6667],[.2083,.6792],[.2083,.8708],[.1958,.8833],[.1333,.8792]],holes:[]},{material:"secondary",strength:1,outer:[[.7917,.8708],[.7917,.6792],[.8042,.6667],[.8708,.6667],[.8833,.6792],[.8833,.8625],[.8625,.8833],[.8,.8792]],holes:[]},{material:"secondary",strength:1,outer:[[.4958,.1083],[.6667,.3042],[.3083,.3042]],holes:[]}],467:[{material:"primary",strength:.98,outer:[[.3893,.6125],[.3359,.5542],[.3969,.4708],[.3893,.4458],[.4122,.4208],[.4046,.3958],[.3168,.3],[.2481,.3],[.2099,.3417],[.1947,.3417],[.1336,.2833],[.0878,.2833],[.084,.0542],[.3931,.05],[.3969,.1375],[.3702,.1417],[.3435,.1625],[.3359,.2042],[.3435,.2458],[.3817,.3125],[.4237,.35],[.4771,.3667],[.5,.3583],[.5153,.3667],[.5687,.35],[.6183,.3042],[.6412,.2708],[.6565,.2208],[.6565,.1792],[.6298,.1417],[.4924,.1417],[.4924,.05],[.9046,.05],[.9084,.2792],[.8588,.2833],[.7977,.3417],[.729,.2833],[.6985,.2833],[.5878,.4125],[.6031,.4375],[.5954,.4708],[.6031,.4875],[.6565,.5458],[.5954,.6208],[.5954,.6542],[.5687,.6833],[.5611,.675],[.5534,.6833],[.5458,.675],[.5382,.6833],[.5305,.675],[.5229,.6833],[.5153,.675],[.5076,.6833],[.5,.675],[.4924,.6833],[.4847,.675],[.4771,.6833],[.4695,.675],[.4618,.6833],[.4542,.675],[.4466,.6833],[.4389,.675],[.4313,.6833],[.4122,.6792]],holes:[]},{material:"primary",strength:.89,outer:[[.084,.8208],[.0763,.8125],[.084,.8042],[.084,.7458],[.1107,.7667],[.1336,.7667],[.2023,.6917],[.2634,.7583],[.2863,.7667],[.3931,.6583],[.4122,.6625],[.416,.6833],[.4237,.675],[.4618,.6833],[.4695,.675],[.4771,.6833],[.4847,.675],[.4924,.6833],[.5,.675],[.5076,.6833],[.5153,.675],[.5229,.6833],[.5305,.675],[.5382,.6833],[.5458,.675],[.5534,.6833],[.5611,.675],[.5687,.6833],[.5992,.6583],[.7061,.7667],[.7366,.7583],[.7901,.7],[.8664,.7667],[.9084,.7542],[.9046,.95],[.084,.9458]],holes:[]},{material:"primary",strength:.73,outer:[[.2863,.3333],[.2481,.35],[.2023,.4],[.1412,.3417],[.1031,.3417],[.0878,.3583],[.084,.2875],[.1336,.2833],[.1947,.3417],[.2099,.3417],[.2481,.3],[.3168,.3],[.4046,.3958],[.4122,.4208],[.3893,.4375]],holes:[]},{material:"primary",strength:.73,outer:[[.5878,.4125],[.5954,.3958],[.6985,.2833],[.729,.2833],[.7901,.3417],[.813,.3333],[.8588,.2833],[.9084,.2875],[.9046,.3583],[.8817,.3333],[.8588,.3333],[.7901,.4],[.7443,.35],[.7061,.3333],[.6069,.4333],[.5954,.4292]],holes:[]},{material:"secondary",strength:1,outer:[[.0305,.6375],[.0992,.5625],[.0992,.5375],[.0305,.4625],[.1183,.3667],[.1947,.4417],[.2099,.4417],[.2786,.3667],[.2939,.375],[.3664,.4542],[.3664,.4708],[.2977,.5542],[.3664,.6292],[.3664,.6458],[.2863,.7333],[.2099,.6583],[.1947,.6583],[.126,.7333],[.1069,.7292]],holes:[]},{material:"secondary",strength:1,outer:[[.626,.6458],[.626,.6292],[.6947,.5458],[.626,.4708],[.626,.4542],[.7137,.3667],[.7824,.4417],[.7977,.4417],[.874,.3667],[.9618,.4542],[.8931,.5375],[.8931,.5625],[.9618,.6458],[.8817,.7333],[.8664,.7333],[.7977,.6583],[.7824,.6583],[.7214,.7333],[.7023,.7292]],holes:[]},{material:"secondary",strength:1,outer:[[.4389,.325],[.3969,.2875],[.3664,.2208],[.3702,.175],[.4275,.1708],[.4313,.05],[.4656,.0542],[.4695,.175],[.626,.1792],[.626,.2292],[.5763,.3083],[.5305,.3333],[.458,.3292]],holes:[]}],483:[{material:"primary",strength:1,outer:[[.0485,.042],[.8507,.0455],[.8507,.7098],[.791,.7587],[.7724,.7972],[.0448,.7937]],holes:[[[.2649,.6084],[.3172,.5874],[.3433,.5629],[.3657,.514],[.3657,.472],[.3507,.4371],[.3022,.3916],[.2799,.3846],[.2052,.3846],[.1754,.3986],[.1343,.4371],[.1194,.486],[.1269,.535],[.1493,.5699],[.1679,.5874],[.2201,.6084]],[[.6828,.6014],[.7201,.5874],[.7537,.5559],[.7687,.528],[.7761,.479],[.7537,.4231],[.7052,.3846],[.6828,.3776],[.6007,.3846],[.5373,.4441],[.5299,.514],[.5373,.535],[.5858,.5874],[.6157,.6014]],[[.2873,.3217],[.3619,.2867],[.3993,.2797],[.5112,.2797],[.5634,.2937],[.6082,.3217],[.6381,.3217],[.6493,.2972],[.5336,.2448],[.4067,.2378],[.3022,.2657],[.2575,.2867],[.2463,.3112],[.2575,.3217]]]},{material:"secondary",strength:1,outer:[[.8209,.8427],[.8209,.7937],[.8545,.7552],[.9142,.7483],[.9552,.7797],[.9627,.8357],[.9142,.8811],[.8582,.8776]],holes:[]},{material:"secondary",strength:1,outer:[[.1791,.542],[.1642,.514],[.1642,.472],[.2052,.4266],[.2575,.4196],[.2799,.4266],[.3209,.472],[.3209,.521],[.2724,.5664],[.2164,.5629]],holes:[]},{material:"secondary",strength:1,outer:[[.5746,.514],[.5746,.465],[.6231,.4196],[.6828,.4196],[.7164,.4441],[.7313,.472],[.7313,.507],[.7164,.535],[.6828,.5594],[.6119,.5559]],holes:[]}]};var V3={frame:{ids:"0 1 3 5 6 13 16 25 49 83 84 89 139 151 199 409",depth:.63,rim:.039,bevel:.036,roughness:.54,metalness:.1},rings:{ids:"30 31",depth:.48,rim:.053,bevel:.042,roughness:.43,metalness:.17},blades:{ids:"35 111 133 289 308",depth:.42,rim:.033,bevel:.03,roughness:.45,metalness:.14},face:{ids:"4 11 12 39 46 56 62 100 107 159 291 376 467 483",depth:.56,rim:.035,bevel:.054,roughness:.66,metalness:.02},creature:{ids:"90 95 98 109 115 121 123 127 132 181 232 240 394 458 459 459-bgram 459-sunix",depth:.49,rim:.033,bevel:.046,roughness:.64,metalness:.02},shades:{ids:"268 296 371",depth:.53,rim:.036,bevel:.059,roughness:.46,metalness:.06}},H3=new Map(Object.entries(V3).flatMap(([i,e])=>e.ids.split(" ").map(t=>[t,{kind:i,...e}]))),ul=new Map,tu=nn.clamp,G3={material:"ink",strength:1},nu={material:"shell",strength:1},W3={material:"rim",strength:1},X3={material:"trim",strength:1};function dl({outer:i,holes:e},t,n,r){let s=a=>a.map(([c,l])=>new ue((c-.5)*t,(l-.5)*n+r)),o=new qi(s(i));for(let a of e)o.holes.push(new ri(s(a)));return o}function ba(i,e,t,n,r=1,s=-n){let o=new Hr(i,{depth:t-2*n,bevelEnabled:n>0,bevelSize:n,bevelOffset:s,bevelThickness:n,bevelSegments:r,curveSegments:1});return o.translate(0,0,e+n),o}function q3({outer:i,holes:e}){let t=i.map(v=>v[0]),n=i.map(v=>v[1]),r=Math.min(...t),s=Math.max(...t),o=Math.min(...n),a=Math.max(...n),c=(r+s)/2,l=(o+a)/2,h=s-r,u=a-o,p=v=>Math.abs(v.reduce((y,[d,_],g)=>{let[m,w]=v[(g+1)%v.length];return y+d*w-_*m},0))/2,f=Math.max(1e-4,p(i)-e.reduce((v,y)=>v+p(y),0)),x=!e.length&&i.length>=7&&h/u>.7&&h/u<1.42&&f/(h*u)>.63&&f/(h*u)<.9;return{x:c,y:l,w:h,h:u,filled:f,round:x}}function Y3(i,e,t,n){let{x:r,y:s,w:o,h:a,filled:c,round:l}=n,h=c<.064,u=Math.hypot(r-.5,s-.5)<.13,p=t.strength<.5,f=h?.119:.089,x=0,v=0,y=!1;if(e==="frame")f=u?t.holes.length?.128:h?.047:.072:p?.057:h?.139:.105,i==="139"&&h&&(f=t.material==="secondary"?.163:.108),i==="84"&&!u&&(x=(r-.5)*.88,v=(s-.5)*.88,f=.087),i==="151"&&u&&(f=p?.055:.101);else if(e==="rings")f=u?.218-Math.max(o,a)*.16:h?.131:.092,y=u&&l;else if(e==="blades"){if(f=u?.18:.15,!u||o>.15||a>.15){let d=Math.atan2(s-.5,r-.5);x=-Math.sin(d)*.32,v=Math.cos(d)*.32,i==="111"&&(x=(.5-r)*.98,v=(.5-s)*.98)}}else f=h?s>.45?.092:.073:p?.031:.066,y=h&&l,i==="90"&&(f=s>.7?.121:s<.4&&h?.091:p?.035:f),i.startsWith("459")&&s>.7&&(f=h?.095:.075),i==="121"&&o>.22&&a<.14&&(f=.089,x=.075);return{lift:f,slopeX:x,slopeY:v,dome:y}}function Z3(i,e,t,n,r,s,o,a){let{lift:c,slopeX:l,slopeY:h,dome:u}=t,p=o-.025,f=(e.x-.5)*n,x=(e.y-.5)*r+s;if(u){let _=new Wr(1,12,5,0,Math.PI*2,0,Math.PI/2);_.rotateX(Math.PI/2).scale(e.w*n*.49,e.h*r*.49,c+.024).translate(f,x,p);let g=_.toNonIndexed();return _.dispose(),g}let v=c+.025,y=Math.min(a?.033:.017,e.filled/(e.w+e.h)*.23,v*.32),d=ba(dl(i,n,r,s),p,v,y,a&&e.filled>.04?2:1);if(l||h){let _=d.getAttribute("position");for(let g=0;g<_.count;g++){let m=_.getZ(g),w=tu((m-p)/v,0,1),E=(_.getX(g)-f)*l+(_.getY(g)-x)*h;_.setZ(g,m+w*tu(E,-c*.55,c*.67))}d.computeVertexNormals()}return d}function J3(i,e){let t=i.clone(),n=t.getAttribute("position");for(let r=0;r<n.count;r+=3){let s=n.getX(r+1),o=n.getY(r+1),a=n.getZ(r+1);n.setXYZ(r,n.getX(r),n.getY(r),-e-(n.getZ(r)-e)*.63),n.setXYZ(r+1,n.getX(r+2),n.getY(r+2),-e-(n.getZ(r+2)-e)*.63),n.setXYZ(r+2,s,o,-e-(a-e)*.63)}return t.computeVertexNormals(),t}function $3(i){let e=ul.get(i);if(e)return e;let t=Qh[i],n=hl(i),r={...H3.get(i),...n},{depth:s,kind:o}=r,a=t.width*1.16,c=t.height*1.16,l=c/2-.53,h=s/2,u=t.paths.map(w=>dl(w,a,c,l));if(n){let w=ba(u,-h,s,r.bevel,2,0),{body:E,face:I}=jh(w,{width:a,height:c,centerY:l,depth:s,forms:n.forms,paths:t.paths}),T=E.getAttribute("position").array,M=E.getAttribute("normal").array,S={positions:T,normals:M,finishes:[{start:0,count:T.length/3,paint:nu}],width:a,height:c,centerY:l,style:r,face:I};return w.dispose(),E.dispose(),ul.set(i,S),S}let p=[],f=[],x=0;function v(w,E,I=E){w.deleteAttribute("uv");let T=w.getAttribute("position").count;if(w.groups.length)for(let{start:M,count:S,materialIndex:C}of w.groups)f.push({start:x+M,count:S,paint:C===0?E:I});else f.push({start:x,count:T,paint:E});p.push(w),x+=T}v(ba(u,-h,s,r.bevel,o==="face"||o==="creature"?2:1),G3,nu);let y=t.paths.map(w=>dl(w,a*1.017,c*1.017,l)),d=o==="rings"?[-.075,.075]:[o==="frame"?h*.36:0];for(let w=0;w<d.length;w++){let E=ba(y,d[w]-r.rim/2,r.rim,r.rim*.23),I=E.getAttribute("position"),T=E.getAttribute("normal"),M=[],S=[];for(let{start:D,count:N,materialIndex:z}of E.groups)z===1&&(M.push(...I.array.subarray(D*3,(D+N)*3)),S.push(...T.array.subarray(D*3,(D+N)*3)));E.dispose();let C=new ct().setAttribute("position",new Ze(M,3)).setAttribute("normal",new Ze(S,3));v(C,w===d.length-1?X3:W3)}let _=o==="face"||o==="creature"||o==="rings";for(let w of eu[i]){let E=q3(w),I=Y3(i,o,w,E),T=Z3(w,E,I,a,c,l,h,_);if(E.filled>.006){let M={...w,strength:w.strength*.86};v(J3(T,h),M,{...M,strength:M.strength*.82})}v(T,w,{...w,strength:w.strength*.77})}let g=xa(p);p.forEach(w=>w.dispose());let m={positions:g.getAttribute("position").array,normals:g.getAttribute("normal").array,finishes:f,width:a,height:c,centerY:l,style:r};return g.dispose(),ul.set(i,m),m}function iu(i){let e=$3(i.kit),t=i.palette||ds,n=new Fe(t.primary),r=new Fe(t.secondary),s={primary:n,secondary:r,ink:new Fe("#14161d"),dark:new Fe("#262a36"),shell:n.clone().lerp(r,.33).lerp(new Fe("#2d3140"),.53),rim:r.clone().lerp(new Fe("#323748"),.53),trim:t.glowEnabled?new Fe(t.glow):r.clone().lerp(n,.18).multiplyScalar(.74)},o=new Float32Array(e.positions.length),a=new Fe;for(let{start:h,count:u,paint:{material:p,strength:f}}of e.finishes){p==="neutral"?a.setRGB(f,f,f,vt):a.copy(s[p]).multiplyScalar(f**1.32);for(let x=h;x<h+u;x++)a.toArray(o,x*3)}let c=new ct().setAttribute("position",new pt(e.positions,3)).setAttribute("normal",new pt(e.normals,3)).setAttribute("color",new pt(o,3)),l=new Tn({vertexColors:!0,roughness:e.style.roughness,metalness:e.style.metalness,emissive:n.clone().lerp(r,.33),emissiveIntensity:.025});return{geometry:c,material:l,faceGeometry:e.face?.clone(),width:e.width,height:e.height,centerY:e.centerY,depth:e.style.depth}}function fl(i,e){if(i.userData.cubeFace&&e.getContext){let{width:t,height:n}=e;try{let r=e.getContext("2d",{willReadFrequently:!0}),{data:s}=r.getImageData(0,0,t,n);if(!al(s))return;Zh(s,"#"+i.color.getHexString());let o=new Ir(new Uint8Array(s.buffer),t,n);o.flipY=!0,o.generateMipmaps=!0,o.magFilter=Bt,o.minFilter=un,o.needsUpdate=!0,i.map=o,i.userData.cpuCanvas=e}catch{return}}else i.map=new ni(e);i.map.colorSpace=vt,i.color.set("#ffffff"),i.needsUpdate=!0}async function K3(i){try{return await ll(i)}catch{let e=new Image;e.src=i.icon,await e.decode();let t=document.createElement("canvas");return t.width=e.naturalWidth,t.height=e.naturalHeight,t.getContext("2d").drawImage(e,0,0),t}}function ru(i,e,t,n,r,s){let o=2*sl,a=t*e.width/(e.width-o),c=n*e.height/(e.height-o),l=new ln({transparent:!0,alphaTest:.01,toneMapped:!1,depthWrite:!1});l.userData.cpuTexture=!0,l.userData.cubeGlow=!0,fl(l,e);let h=new oi(a,c),u=h.toNonIndexed(),p=h.toNonIndexed();h.dispose(),u.translate(0,r,s/2+.015);let f=p.getAttribute("uv");for(let x=0;x<f.count;x++)f.setX(x,1-f.getX(x));p.rotateY(Math.PI).translate(0,r,-s/2-.015),i.add(new mt(u,l),new mt(p,l))}function su(i,{glowCanvas:e,faceCanvas:t}={}){let n=new Mn,{geometry:r,material:s,faceGeometry:o,width:a,height:c,centerY:l,depth:h}=iu(i),u=new mt(r,s);if(u.castShadow=!0,u.receiveShadow=!0,n.name=i.name,n.add(u),o){let p=new Tn({color:i.color,roughness:.75,metalness:.01,side:wt});p.userData.cpuTexture=!0,p.userData.cubeFace=!0;let f=new mt(o,p);f.castShadow=!0,n.add(f);let x=!0;p.addEventListener("dispose",()=>{x=!1}),t?fl(p,t):K3(i).then(v=>{x&&fl(p,v)}).catch(()=>{})}if(i.palette?.glowEnabled){let p=!0;s.addEventListener("dispose",()=>{p=!1}),e?ru(n,e,a,c,l,h):$h(i).then(f=>{p&&f&&ru(n,f,a,c,l,h)}).catch(()=>{})}return n}function ou(i){let e=new Set;for(let t of i.children)e.add(t.geometry),e.add(t.material),t.material.map&&e.add(t.material.map);for(let t of e)t.dispose()}var au={x:29,z:20},Sa=boothSpots,wa=plazaTrees,yi=plazaLights;var ml=[[-23,0],[-7,-14],[21,-8],[19,15],[-7,16]];var gl=[[-24,-6,0],[-14,-10,1],[-9,10,2],[14,-10,3],[24,-6,4],[9,10,5]],yl=[[-25,13,5,1.55],[-11,13,6.8,1.55],[10.5,13,6.3,1.55],[25,13,5,1.55]],lu=[-18.5,0,18.5],xl=[[-24,5],[-22,8],[-27,4],[23,-15],[21,-17],[25,-12]],j3=[[0,0,2.12],...[-11,-6.7,6.7,11].flatMap(i=>[-.52,.52].map(e=>[i+e,3.46,.61])),...wa.map(([i,e])=>[i,e,.54]),...yi.map(([i,e])=>[i,e,.24]),...xl.map(([i,e])=>[i,e,.91])],Q3=[...Sa.map(([i,e])=>[i,e,1.91,.89]),...gl.map(([i,e])=>[i,e,2.2,1.62]),...yl],pl=new Map;for(let[i,e,t,n]of[...Q3,...j3]){let r=t+.48,s=(n??t)+.48,o={x:i,z:e,a:r,b:s,round:!n};for(let a=Math.floor((i-r)/4);a<=Math.floor((i+r)/4);a++)for(let c=Math.floor((e-s)/4);c<=Math.floor((e+s)/4);c++){let l=a+64*c;pl.has(l)||pl.set(l,[]),pl.get(l).push(o)}}var e2=4*au.x+1,t2=4*au.z+1,D6=e2*t2;var Dt=Math.PI,_l=2*Dt,ir=nn.clamp;function n2(i,e){let t=[[],[]],n=733,r=()=>(n=Math.imul(1664525,n)+1013904223>>>0)/4294967296,s=["#ffe5b5","#f7d7aa","#fbe0bb","#f3cfa5"],o=new Fe,a=_=>_?new qr({vertexColors:!0,flatShading:!0}):new ln({vertexColors:!0});function c(_,g,m,w,E,I=0,T=!0){if(_.index){let S=_;_=_.toNonIndexed(),S.dispose()}_.rotateY(I),_.translate(m,w,E),_.deleteAttribute("uv"),o.set(g);let M=new Float32Array(_.attributes.position.count*3);for(let S=0;S<M.length;S+=3)o.toArray(M,S);_.setAttribute("color",new pt(M,3)),t[+T].push(_)}let l=(_,g,m,w,E,I,T,M,S)=>c(new Qt(E,I,T),_,g,m,w,M,S),h=(_,g,m,w,E,I,T,M=12,S)=>c(new Lr(E,I,T,M),_,g,m,w,0,S),u=(_,g,m,w,E,I=E,T=E)=>c(new Ur(1).scale(E,I,T),_,g,m,w,r()*Dt),p=(_,g,m,w=m)=>c(new Wi(1,12).rotateX(-Dt/2).scale(m,1,w),"#609b55",_,.017,g),f="#ffb42c",x="#635fa0",v="#fff0df",y="#6443ae";l("#654d68",0,-2,0,62,3.84,46),l("#7cc052",0,-.1,0,62.25,.2,46.2);for(let _ of[-1,1]){for(let g=-15;g<=15;g++)u("#58739a",g*2,-1.72,_*23,1.7,1.82,1.48),u("#66ab4e",g*2,-.15,_*22.8,1.42,.56,1.2);for(let g=-10;g<=10;g++)u("#577495",_*31,-1.7,g*2.2,1.4,1.85,1.85),u("#6ab744",_*30.7,-.2,g*2.2,1,.64,1.62)}for(let _=0;_<(e?64:320);_++){let g=r()*59-29.5,m=r()*40-20;Math.abs(g)<2.42||Math.abs(m)<2.34||Math.hypot(g,m)<5||Math.abs(m-13)<2||Math.abs(Math.abs(g)-18.5)<1.2||Math.abs(Math.abs(m)-16)<1||(h(_%3?"#75b74a":"#a1df65",g,.006,m,.23,.29,.01,6),_%3===0&&!e&&(l("#369542",g,.13,m,.06,.25,.06),u(_%2?"#fff69a":"#ff6787",g,.32,m,.13,.14,.12)))}l("#b48e71",0,.03,0,59,.06,4.42),l("#b48e71",0,.03,0,4.42,.06,41);for(let _=-29;_<=29;_++)for(let g=-2;g<=2;g++){let m=g*.875;l(s[Math.floor(r()*4)],_,.072,m,.966,.06,.839),Math.abs(_)<=20&&Math.abs(_)>2&&l(s[Math.floor(r()*4)],m,.071,_,.837,.061,.961)}for(let _ of[-1,1]){l("#ffeac0",0,.08,_*2.21,59,.14,.16),l("#ffeac0",_*2.21,.08,0,.16,.14,41);for(let g of[-1,1]){l("#e6b480",_*10.4,.057,16*g,16.3,.08,1.95),l("#e6b480",_*18.5,.057,g*9.6,2,.08,14.8);for(let m=3;m<=16;m++)l("#fad298",_*18.5,.105,g*m,1.9,.022,.95),l("#fad298",_*m,.105,g*16,.95,.022,1.88)}}l("#238cbc",0,.11,13,61,.11,3.12),l("#37dbe1",0,.18,13,61,.035,2.7);for(let _=0;_<72;_++)l(_%3?"#72f6fa":"#bcffff",r()*60-30,.204,12+r()*2,.19+r()*.64,.015,.065);for(let[_,g,m]of yl)for(let w of[-1,1])l("#84729b",_,.19,g+w*1.57,m*2,.42,.26),l("#f4cfac",_,.45,g+w*1.57,m*2,.12,.32);for(let _ of lu){let g=_?2.96:8.45;for(let m=-4;m<=4;m++)l(m%2?"#c27a41":"#de9853",_,.18,13+m*.45,g,.16,.421);for(let m of[-1,1]){let w=_+m*(g/2-.06);l("#733c39",w,.93,13,.18,.18,4.25);for(let E=-1;E<=1;E++)l("#88442d",w,.55,13+E*2,.24,1.12,.24),l(f,w,1.15,13+E*2,.29,.15,.3)}}for(let[_,g,m]of gl){let w=["#d84668","#1261bd","#bd4bb9","#187b8e","#7445d0","#bb5353"][m];p(_,g,3.2,2.22),l("#fde0b2",_,1.55,g,4.4,3.1,3.24),l("#9c6253",_,.44,g,4.6,.6,3.4),l("#583649",_,1.16,g+1.65,1.16,2.32,.14),l("#ae6546",_,1.08,g+1.76,.92,2.11,.1),u(f,_+.26,1.1,g+1.84,.105);for(let E of[-1,1]){l("#94453e",_+2*E,1.68,g+1.62,.22,3.3,.18),l("#533b60",_+1.31*E,1.86,g+1.68,.88,1.13,.1);for(let I of[-1,1])l("#fff59c",_+1.31*E+I*.18,1.86,g+1.77,.29,.87,.12,0,!1);l("#c04752",_+1.31*E,1.22,g+1.79,1,.18,.41)}for(let E=0;E<4;E++)l(E===0?"#5b3857":w,_,3.11+E*.42,g,5.2-.56*E,.5,4.33-.81*E);l(f,_,4.65,g,3.59,.14,1.54),l("#8e4851",_-1.2,4.6,g-.51,.52,1.44,.51),l("#ffd7ae",_-1.2,5.3,g-.51,.74,.24,.68)}for(let[_,g]of xl){h("#68469c",_,.25,g,1.18,1.37,.48,7);for(let m=-1;m<=1;m++)c(new cn(.75).scale(.85,m?1.35:2.6,.76).rotateZ(-m*.34),m===0?"#38eafb":m<0?"#9851ff":"#5473ec",_+m*.57,m?1:1.83,g+.1,0,!1)}h("#95768e",0,.094,0,4.96,5,.15,32),h("#f9d599",0,.176,0,4.77,4.9,.08,32),h("#d99f72",0,.22,0,4.55,4.62,.08,32),h("#f7d6b0",0,.26,0,4.34,4.39,.05,32);for(let _=0;_<32;_++){let g=_l*_/32;l(_%2?"#fff2d2":"#ecba90",Math.sin(g)*3.83,.29,Math.cos(g)*3.83,.62,.045,.63,g)}l("#9385b6",0,1.1,-22.38,60,2.2,1.15),l("#f1d5c4",0,2.27,-22.32,60.2,.28,1.3);for(let _=-21;_<=21;_++)l("#dfc5cb",_*1.4,2.62,-22.3,.78,.65,1.05);for(let _ of[-1,1])for(let g of[3.9,13.2,25.6]){let m=_*g,w=-21.9;h("#b4a3d6",m,2,w,1.18,1.38,4,8),h(x,m,.52,w,1.37,1.54,1,8),h("#fbe9cd",m,4,w,1.46,1.23,.64,8),h(y,m,4.46,w,1.6,1.6,.29,8),h("#2366bf",m,5.73,w,.11,1.75,2.42,8),h(f,m,7.23,w,.065,.07,1,7),l("#fa426b",m+.55,7.48,w,1.06,.52,.09),l("#233463",m,2.7,w+1.23,.36,1,.12),l("#fff17b",m,2.7,w+1.31,.18,.76,.08,0,!1)}l("#6f4681",0,1.87,-21.91,5.9,3.8,1.04),l("#f5d49e",0,3.94,-21.91,6.4,.4,1.3);for(let _=-4;_<=4;_++)l("#633749",_*.56,1.67,-21.31,.52,3.35,.3);for(let _ of[.5,2.5])l("#3b3856",0,_,-21.02,5.1,.23,.3);c(new cn(.75),"#00dcff",0,3.88,-20.85);for(let[_,[g,m]]of Sa.entries()){let w=_===2?"#ffb31a":_?"#ff4a78":"#693cee";p(g,m,2.74,1.72),l("#854331",g,.58,m,3.93,1.16,1.48);for(let E=-3;E<=3;E++)l(E%2?"#d28248":"#b7653c",g+E*.525,.59,m+.78,.47,.94,.05);l("#673554",g,.18,m+.86,4,.22,.16),l("#ffca56",g,.99,m+.89,4,.1,.06),l("#ffc363",g,1.17,m,4.2,.18,1.84);for(let E of[-1,1])l("#663b42",g+E*1.81,1.56,m,.16,3.04,.15);for(let E=-4;E<=4;E++){let I=E%2?"#fff2bc":w;c(new Qt(.5,.2,2.1).rotateX(.19),I,g+E*.494,2.96,m-.14),l(I,g+E*.494,2.62,m+.83,.5,.31,.18)}}// Props are merged with the existing courtyard for both renderers.
function bandstand(box,bake,Box){
 const ink='#23203e',chrome='#919ec3',bright='#fff7c8',gold='#ffb339';
 const colors=['#ff668e','#39eeff','#ffce3b','#89fb6b'];
 for(const dir of [-1,1]){
  const center=dir*9,z=-3.05,accent=dir<0?'#ffc143':'#38e4ff';
  // Piano crossing in front of each arcade.
  for(let i=0;i<14;i++){
   const x=center+(i-6.5)*.43;
   box(ink,x,.122,-.22,.432,.038,2.02);
   box(i%7===0?'#fcdfaf':bright,x,.15,-.22,.399,.04,1.92);
   if([0,1,3,4,5].includes(i%7))box(ink,x+.216,.205,-.61,.22,.113,1.12);
  }
  for(const side of [-1,1]){
   const x=center+side*2.43;
   box(ink,x,1.17,z,.93,2.33,1.11);
   box(accent,x,2.38,z,.97,.1,1.16);
   box('#413860',x,1.26,z+.55,.78,1.98,.089);
   for(const y of [.85,1.78]){
    for(const [k,c] of [chrome,ink,accent].entries()){
     bake(new cn((.5-k*.126)*(y<1?.91:.7)).scale(1,1,.32),c,x,y,z+.6+k*.07,0,false);
    }
   }
   for(let i=0;i<3;i++)box(i===1?bright:accent,x-.25+.25*i,.332,z+.63,.16,.06,.06,0,false);
  }
  box(ink,center,.617,z+.87,3.64,.74,.15);
  if(dir<0){
   for(let j=0;j<3;j++){
    const x=center+(j-1)*1.05;
    box('#be5b2c',x,1.38,z+.69,.94,.18,.53);
    box(chrome,x,1.63,z+.69,.044,.48,.04);
    box('#fff4cf',x,1.842,z+.69,.21,.069,.13);
    bake(new Box(.105,.74,.105).rotateZ(-.91),'#e68a34',x-.27,2.04,z+.52);
    bake(new Box(.24,.48,.21).rotateZ(-.91),ink,x+.027,2.25,z+.52);
   }
  }else{
   // Two training gloves with cuffs and a faceted crystal on the striking pad.
   for(const side of [-1,1]){
    const x=center+side*1.18;
    box('#581633',x,1.44,z+.42,.53,.27,.54);
    box('#ff3136',x,1.48,z+.59,.49,.18,.23);
    bake(new cn(.51).scale(.88,1,.93),'#de0b29',x,1.94,z+.41);
    bake(new cn(.27),'#ff4850',x-side*.29,1.8,z+.63);
    box('#ff9785',x-.08,2.16,z+.67,.26,.067,.09);
   }
   box(ink,center,1.39,z+.4,.92,.26,.77);
   box(accent,center,1.55,z+.4,.96,.07,.8);
   bake(new cn(.48).scale(.92,1.15,.78),'#0df9ff',center,2.03,z+.45);
   bake(new cn(.25),'#ffffff',center-.12,2.14,z+.69);
  }
  // Path markers between the fountain and the booth.
  for(let j=0;j<3;j++)for(const side of [-1,1])bake(new Box(.14,.04,.52).rotateY(side*dir*.72),accent,dir*(3.77+j*.65),.141,.225*side,0,false);
 }
 // Two over-sized eighth notes beside the fountain.
 for(const side of [-1,1]){
  const x=side*2.63,z=-2.5,c=side<0?'#fa4d9c':'#4d65e9';
  box(ink,x,.21,z,1.1,.29,.69);
  box(gold,x,.38,z,1.16,.09,.72);
  for(const off of [-.4,.4]){
   box(c,x+off+.18,1.15+off*.2,z,.12,1.45,.1);
   bake(new cn(.36).scale(1,.8,.7),c,x+off,.69+off*.2,z,0,false);
  }
  bake(new Box(.94,.27,.11).rotateZ(.19),c,x+.18,1.88,z);
 }
}
bandstand(l,c,Qt);
// Three bottles on a walnut display stand and a musical token over the till.
{
 const [x,z]=Sa[2],dark='#45223c';
 l(dark,x,1.36,z+.48,3.35,.18,.67);
 l('#ffca4d',x,1.38,z+.835,3.36,.052,.045);
 for(const [j,color] of ['#77f142','#15dafa','#da6aff'].entries()){
  const dx=x+(j-1)*.94;
  c(new cn(.42).scale(.86,.98,.86),color,dx,1.72,z+.53);
  l(color,dx,2.01,z+.53,.27,.27,.24);
  l('#ffc857',dx,2.16,z+.53,.37,.1,.34);
  l('#fffce0',dx-.09,1.84,z+.795,.105,.105,.065);
 }
 for(const side of [-1,1]){
  const dx=x+side*1.81;
  c(new Wi(.46,12),dark,dx,2,z+.84);
  c(new Wi(.397,12),'#ffb313',dx,2,z+.86);
  c(new Wi(.33,12),'#ffeb36',dx,2,z+.88);
  l(dark,dx+.05,2.024,z+.924,.071,.34,.06);
  l(dark,dx+.13,2.16,z+.924,.21,.084,.06);
  c(new cn(.118).scale(1,.8,.47),dark,dx-.025,1.87,z+.93);
 }
}


for(let[_,g]of wa){let m=1.2+r()*.66;p(_+.25,g+.07,1.45,1.09),h("#78473b",_,.75,g,.22,.38,1.5,7),u(_<-13?"#ae427b":"#158447",_,m+.45,g,1.44,m*.82,1.23),u(_<-13?"#ff8ca9":"#39b84a",_-.19,m+.96,g+.1,1.12,1.26,1.05),e||u(_<-13?"#ffcdb8":"#7cd346",_-.51,m+1.28,g+.38,.81,.95,.8)}for(let[_,g]of yi)p(_,g,.53),h("#464573",_,1.02,g,.09,.15,2.07,8),h("#464573",_,.25,g,.25,.34,.48,8),h(f,_,1.72,g,.17,.13,.21,8),h("#ffef8f",_,2.04,g,.28,.19,.49,6,!1),h("#545491",_,2.46,g,.01,.43,.39,6),u(f,_,2.7,g,.091);if(!e)for(let _ of[-1,1]){for(let g=0;g<14;g++){let m=_*(4.85+g*.55);u(g%2?"#37a458":"#59bd4a",m,.36,-5.55,.58,.46,.57),g%2&&u(g%3?"#ff7981":"#ffed6c",m,.71,-5.5,.16,.18,.16)}for(let g of[5.8,8.8,11.8]){let m=_*g;l("#c38e62",m,.124,1.74,.38,.035,.38,Dt/4),l("#ffebad",m,.15,1.74,.24,.026,.24,Dt/4),l("#c38e62",m,.124,-1.74,.38,.035,.38,Dt/4),l("#ffebad",m,.15,-1.74,.24,.026,.24,Dt/4)}for(let g=0;g<2;g++){let m=_*(6.7+g*4.3),w=3.46;l("#965044",m,.29,w,1.84,.58,.85),l("#f3b56f",m,.59,w,1.94,.14,.96);for(let E=0;E<5;E++){let I=m+(E-2)*.345;u("#228c46",I,.78,w,.41,.3,.4),u(["#fa3d72","#fff59b","#ff8243"][E%3],I,.98+r()*.11,w+.12,.17,.16,.18)}}}for(let[_,g,m,w,E]of[[x,.44,2.33,2.43,.32],[v,.63,2.22,2.27,.22],["#438ccb",.81,2.15,2.12,.32],[f,.92,2.2,2.2,.07],[v,1.03,2.28,2.25,.18],["#24beda",1.13,1.99,1.99,.07],["#adfaff",1.167,1.81,1.81,.025],["#20cfec",1.185,1.72,1.72,.02],[x,1.65,.34,.6,1],[v,2.1,1.05,.48,.46],[f,2.37,1.14,1.14,.13],["#38eaff",2.47,1.01,1.01,.09]])h(_,0,g,0,m,w,E,20);for(let _=0;_<16;_++){let g=_*_l/16;l("#ffe877",Math.sin(g)*2.18,.82,Math.cos(g)*2.18,.16,.16,.09,g)}let d=[];for(let _=0;_<8;_++){let g=Math.cos(_*Dt/4),m=Math.sin(_*Dt/4),w=new ii(new L(.69*g,2.49,.69*m),new L(1.6*g,3.52,1.6*m),new L(1.67*g,1.21,1.67*m));d.push(w),c(new Xr(w,10,.047,5,!1),"#9ef7ff",0,0,0,0,!1),u("#d6ffff",1.67*g,1.21,1.67*m,.16,.085,.16)}for(let[_,g]of t.entries()){let m=xa(g);for(let E of g)E.dispose();let w=new mt(m,a(_));w.userData.stationary=!0,i.add(w)}return d}function V6(i,e,t){let n=zh(i,{softwareRenderer:Fh}),r=new Ar,s=new li(-10,10,7,-7,.1,120),o=as()||n.software;r.background=new Fe("#80d8fc"),r.add(new Jr(16775663,10729727,1.89));let a=new $r("#ffe5b4",2.13);a.position.set(-6,11,6),r.add(a);let c=n2(r,o),l=new Map,h=new L,u=new L(0,1,0),p=new ue,f=new Kr,x=new Wt(new L(0,1,0),0);function v(P,H,O=1){let K=new mt(P,new ln({color:H,transparent:O<1,opacity:O,depthWrite:O===1,side:wt}));return r.add(K),K}function y(P,H,O=1){let K=v(new Gr(P*.89,P,32),H,O);return K.rotation.x=-Dt/2,K}function d(P,H){let O=new mt(new cn(P),new Tn({color:H,flatShading:!0,emissive:H,emissiveIntensity:.28}));return r.add(O),O}let _=[],g;if(!o){let K=function(W,ne,Y,re,_e){let he=new Rr(new Gi({map:g,color:re,transparent:!0,depthWrite:!1,blending:jr}));he.position.set(W,ne,Y),he.scale.setScalar(_e),r.add(he),_.push(he)},P=document.createElement("canvas");P.width=P.height=96;let H=P.getContext("2d"),O=H.createRadialGradient(48,48,2,48,48,48);O.addColorStop(0,"#ffffffea"),O.addColorStop(.35,"#ffffff66"),O.addColorStop(1,"#ffffff00"),H.fillStyle=O,H.fillRect(0,0,96,96),g=new ni(P),K(0,3.55,.08,"#46ecff",3.55);for(let[W,ne]of yi)K(W,2.04,ne+.2,"#ffbd48",1.45);for(let[W,ne]of ml)K(W,.79,ne,"#66efff",1.75)}let m=c.flatMap((P,H)=>Array.from({length:o?2:4},(O,K)=>({curve:P,m:v(new cn(.079),K%2?"#3bdcff":"#fff"),phase:K/(o?2:4)+H*.083}))),w=d(.63,47871);w.scale.y=1.3;let E=y(.83,"#ffda5a"),I=y(.93,"#aaffff",.76),T=ml.map(([P,H],O)=>{let K=d(.36,498938);K.position.set(P,.72,H),K.scale.y=1.36;let W=y(.53,"#e5ffff");return W.position.set(P,.14,H),{m:K,halo:W,phase:2*O}}),M=Array.from({length:14},(P,H)=>v(new Qt(.13,.13,.13),["#fff8ba","#ffb500","#00e8fb"][H%3])),S=-100,C={x:0,z:0},D=y(.56,"#fff"),N=y(.77,"#ffce31",.85),z=Array.from({length:o?9:22},()=>v(new cn(.105),"#fff985")),q=(P,H)=>Math.abs(H-13)<2.2?.28:.32-.205*nn.smoothstep(Math.hypot(P,H),4.78,5.12),G=new L(0,19,21),se=Rh()?.68:o?1:1.55,Z,de,xe=0,Ae=0,Ne=Math.min(se,devicePixelRatio||1),Oe=0;function Xe(){Z=Math.max(1,i.clientWidth),de=Math.max(1,i.clientHeight);let P=Z/de,H=ir(Math.max(12.8/P,29/Math.max(1.1,P)),13,26),O=ir(H*P,12.8,34);s.left=-O/2,s.right=O/2,s.top=O/P/2,s.bottom=-s.top,s.updateProjectionMatrix(),n.setPixelRatio(Math.min(Ne,window.devicePixelRatio||1,Math.sqrt(225e4/(Z*de)))),n.setSize(Z,de,!1)}let j=new ResizeObserver(Xe);j.observe(i),Xe();function ge(P,H,O,K){h.set(H,O,K).project(s);let W=Math.round(Z*(h.x+1)),ne=Math.round(de*(1-h.y));P._x===W&&P._y===ne||(P._x=W,P._y=ne,P.style.transform="translate(-50%,-100%) translate3d("+W/2+"px,"+ne/2+"px,0)")}function fe(P,H){let O=su(P.cube),K=v(new Wi(.66,18),"#240e4d",.32);K.rotation.x=-Dt/2;let W=y(.76,H?"#faff8a":"#afffff");r.add(O);let ne=document.createElement("div"),Y=document.createElement("b"),re=document.createElement("span");ne.className="pz-name"+(H?" pz-self":""),re.textContent=P.name+(H?" \xB7 You":""),ne.append(Y,re),e.append(ne);let _e={cube:O,shadow:K,trim:W,label:ne,bubble:Y,x:P.x,z:P.z,turn:0,tilt:0};return l.set(P.seat,_e),_e}function ee(P){ou(P.cube),P.cube.removeFromParent();for(let H of[P.shadow,P.trim])H.geometry.dispose(),H.material.dispose(),H.removeFromParent();P.label.remove()}const meters=[];
for(const [booth,[sx,sz]] of Sa.entries()){
 const count=o?6:12;
 for(let i=0;i<count;i++){
  const height=v(new Qt(3.18/count,1,.08),['#fe6897','#fcd657','#61ffaf','#65eaff'][Math.floor(i*4/count)]);
  height.position.set(sx+3.44*((i+.5)/count-.5),.41,sz+.99);
  meters.push(height);
 }
}
const pulseBars=time=>{
 for(let j=0;j<meters.length;j++){
  const b=meters[j],s=.15+.36*Math.pow(.5+.5*Math.sin(time*Math.PI*4+j*.95),2)+.105*Math.cos(time*5+j);
  b.scale.y=s;b.position.y=.332+s*.5;
 }
};
let ce=[...e.querySelectorAll("[data-stall]")];function Me(P,H,O,K,W,ne){let Y=W.at(-1),re=1-Math.exp(-8*H),_e=t?0:P;pulseBars(_e);if(H>0&&H<.095&&!n.software&&(Ae+=H,++xe>=48)){let oe=Ae/xe,te=Ne;Oe=oe<.0185?Oe+1:0,oe>.026?Ne=Math.max(.65,Ne*.82):Oe>=4&&(Ne=Math.min(se,devicePixelRatio||1,Ne+.11),Oe=0),Math.abs(te-Ne)>.02&&Xe(),xe=Ae=0}_.forEach((oe,te)=>{oe.material.opacity=.73+.18*Math.sin(3*_e+te),oe.visible=te<=yi.length||!ne.has(te-yi.length-1)});let he=Math.max(0,32-s.right*.64),A=Math.max(0,23-s.top*.92),b=(oe,te)=>Math.abs(oe-te)<.008?te:oe+re*(te-oe);u.x=b(u.x,ir(O.x,-he-.75,he+.75)),u.z=b(u.z,ir(O.z-1.85,-A-1,A+1)),s.position.copy(u).add(G),s.lookAt(u),s.updateMatrixWorld();for(let[oe,te]of l)oe!==O.seat&&!K.some(ie=>ie.seat===oe)&&(ee(te),l.delete(oe));for(let oe of[O,...K]){let te=oe===O,ie=l.get(oe.seat)||fe(oe,te),Se=ie.x,ae=ie.z,ve=te?1:1-Math.exp(-9*H);ie.x+=(oe.x-ie.x)*ve,ie.z+=(oe.z-ie.z)*ve;let ze=Math.min(1,Math.hypot(ie.x-Se,ie.z-ae)/Math.max(1e-4,H*3.1)),Le=ir((P-(oe.lift??-1))/.56,0,1),Ee=4*Le*(1-Le),Ge=q(ie.x,ie.z);ie.turn+=re*(ir((ie.x-Se)*.058/Math.max(.001,H),-.52,.52)-ie.turn),ie.tilt+=re*(t?0:ze*Math.sin(P*15)*.18-ie.tilt);let F=Ge+.65+Ee*1.56+ze*Math.abs(Math.sin(_e*8))*.13;ie.cube.position.set(ie.x,F,ie.z),ie.cube.scale.setScalar(1.16),ie.cube.rotation.set(-.18,ie.turn,ie.tilt+(t?0:Le*_l)),ie.shadow.position.set(ie.x,Ge+.018,ie.z),ie.shadow.scale.set(1-Ee*.28,.75-Ee*.22,1),ie.trim.position.set(ie.x,Ge+.03,ie.z);let pe=oe.chat||"";ie.bubble.textContent!==pe&&(ie.bubble.textContent=pe),ge(ie.label,ie.x,F+1.15,ie.z)}for(let[oe,[te,ie]]of Sa.entries())ge(ce[oe],oe===2?te:te-Math.sign(te)*.62,oe===2?2.75:2.64,ie);D.visible=N.visible=!!Y,Y&&(D.position.set(Y.x,q(Y.x,Y.z)+.05,Y.z),N.position.copy(D.position),N.scale.setScalar(1+.14*Math.sin(_e*5)));let U=O,B=0,Q=.77;for(let oe of z)for(oe.visible=!1;B<W.length;){let te=W[B],ie=Math.hypot(te.x-U.x,te.z-U.z);if(ie<=Q){Q-=ie,U=te,B++;continue}let Se=Q/ie,ae=U.x+(te.x-U.x)*Se,ve=U.z+(te.z-U.z)*Se;oe.position.set(ae,q(ae,ve)+.095,ve),oe.visible=B+1<W.length||ie-Q>.6,Q+=.68;break}for(let{curve:oe,m:te,phase:ie}of m)oe.getPoint((ie+_e*1.15)%1,te.position);w.position.y=3.54+.12*Math.sin(_e*2.8),w.rotation.y=_e*1.6,E.position.copy(w.position),I.position.copy(w.position),E.rotation.set(Dt*.42,.3+_e*.5,0),I.rotation.set(Dt*.53,-_e*.64,.3),T.forEach(({m:oe,halo:te,phase:ie},Se)=>{oe.visible=te.visible=!ne.has(Se),oe.rotation.y=_e*2+ie,oe.position.y=.85+.13*Math.cos(_e*3+ie),te.scale.setScalar(.93+.07*Math.cos(_e*4+ie))});let X=(P-S)/.62;M.forEach((oe,te)=>{if(oe.visible=!t&&X<1,!oe.visible)return;let ie=te*2.4;oe.position.set(C.x+Math.cos(ie)*X*1.6,.65+Math.sin(X*Dt)*(1+te%4*.39),C.z+Math.sin(ie)*X*1.6),oe.rotation.set(ie+X*5,X*4,ie),oe.scale.setScalar(1-X*.85)}),n.render(r,s)}function Re(P){let H=i.getBoundingClientRect();return p.set(2*(P.clientX-H.left)/H.width-1,1-2*(P.clientY-H.top)/H.height),f.setFromCamera(p,s),f.ray.intersectPlane(x,new L)}function be(){j.disconnect();for(let P of l.values())ee(P);r.traverse(P=>{P.geometry?.dispose(),P.material?.dispose()}),g?.dispose(),n.dispose()}return{draw:Me,pick:Re,dispose:be,software:n.software,burst(P,H,O){S=O,C={x:P,z:H}}}}export{V6 as createScene};
