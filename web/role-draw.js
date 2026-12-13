import {gdText} from './gd-text.js';
import {esc} from './krillion-ui.js';
import {applyCubeFace} from './cube-appearance.js';

const colors=['#ffbb24','#38d6ff','#ffa1fc','#99f636'];
// The server chooses once. Seek into the same draw when a client reconnects.
export function roleDraw(dialog,sound){
 let key='',overlay,timer,chime;
 const scroll=dialog.querySelector('.kr-scroll');
 function clear(){
  clearTimeout(timer);clearTimeout(chime);
  if(overlay){overlay.remove();overlay=null;scroll.inert=false}
 }
 dialog.addEventListener('close',clear,{once:true});
 return (room,now)=>{
  const draw=room?.draw,left=draw?.until-now;
  if(!draw||left<=0||room.phase==='finished'){clear();return}
  const marker=room.code+'-'+draw.at;
  if(key===marker)return;
  clear();key=marker;
  const players=room.players,winner=players.findIndex(p=>p.id===draw.id);
  if(winner<0)return;
  const flip=players.length===2,arc=360/players.length;
  const faces=players.map((p,i)=>`<div class="role-side" style="--angle:${arc*i}deg;--tone:${colors[i]}">
   <img src="${esc(p.cube?.icon||'/assets/player-cube.png')}" alt=""><b>${esc(p.name)}</b></div>`).join('');
  const slices=players.map((p,i)=>`${colors[i]} ${i*arc}deg ${(i+1)*arc-1.5}deg,#081533 0 ${(i+1)*arc}deg`);
  overlay=document.createElement('div');
  overlay.className='role-draw '+(flip?'role-flip':'role-wheel');
  overlay.setAttribute('role','status');
  overlay.style.cssText=`--land:${(flip?1800:1440)-arc*winner}deg;--lag:${left-(draw.until-draw.at)}ms;--slices:conic-gradient(from ${-arc/2}deg,${slices});--picked:${colors[winner]}`;
  const role=draw.role==='Haver'?'Haver':'First turn';
  overlay.innerHTML=`<strong>${gdText(role==='Haver'?'Who is the Haver?':'Who goes first?','gold')}</strong>
   <div class="role-stage"><div class="role-spin">${faces}</div></div>
   <div class="role-picked">${esc(players[winner].name)} · ${role}</div>`;
  scroll.inert=true;dialog.append(overlay);
  overlay.querySelectorAll('img').forEach((el,i)=>{if(players[i].cube)applyCubeFace(el,players[i].cube)});
  if(left>1200)sound.playGameReady?.('gdCoinCollect',{level:.5},()=>!!overlay);
  chime=setTimeout(()=>sound.playGameReady?.('magicDing',{level:.7},()=>!!overlay),Math.max(0,left-1130));
  timer=setTimeout(clear,left);
 };
}
