const topics={
 groks:{rhythm:/rhythm|hammer|cube break|tidal wave/i,reference:/groks|gdk|kingdom|plaza/i},
 zoink:{tidal:/tidal|\btw\b|wave/i,avernus:/avernus/i,reference:/helio/i},
 doggie:{greafer:/greafer|65.?75/i,grief:/grief|icedcave|97%/i,reference:/queen/i},
 trick:{firework:/firework|cherryteam/i,tidal:/tidal|first victor|\btw\b/i},
 conix:{cold:/cold ?sweat/i,rock:/rock ?bottom/i,webs:/cobwebs/i,reference:/ship|plush|fly/i},
 colon:{coins:/coin/i,retro:/generation retro/i,reference:/sightread|dash spider/i},
 creatorgoal:{updates:/1\.0|2\.2|every update|all (?:gd )?updates/i,speed:/5\s*[x×]|speed/i,reference:/editor|group|trigger|layout/i}
};
function eventFor(g,event,m){
 if(event==='chat'&&m?.text){
  for(const [topic,pattern] of Object.entries(topics[g.difficulty]||{}))if(pattern.test(m.text))return topic;
  if(/^(?:hi|hey|hello|yo|gg|ggs|glhf)\b|👋|🤝/i.test(m.text))return 'salute';
 }
 if(event==='end')return !g.end.winner?'draw':g.end.winner===g.side?'loss':'win';
 if(event==='grade'){
  const mine=m.color!==g.side;
  if(m.label==='Blunder')return mine?'oops':'blunder';
  if(!mine&&['Mistake','Miss'].includes(m.label))return 'mistake';
  if(!mine&&['Brilliant','Great','Tricky'].includes(m.label))return 'praise';
  return null;
 }
 if(event!=='move'&&event!=='botMove')return event;
 if(m.promotion)return event==='botMove'?'myPromotion':m.promotion==='q'?'promote':'under';
 if(m.flags?.includes('e'))return 'ep';
 if(event==='botMove'){
  if(m.captured==='q')return 'myQueenTake';
  if(m.check)return 'myCheck';
  return null;
 }
 if(m.captured==='q')return 'queen';
 if(m.captured==='r')return 'rook';
 if(m.fork)return 'fork';
 if(m.check)return 'check';
 if(m.piece==='k'&&Math.abs(m.to.charCodeAt(0)-m.from.charCodeAt(0))===2)return 'castle';
 if(m.captured)return 'take';
 if(m.time<10000)return 'clock';
 if(m.premove)return 'premove';
 if(m.piece==='n')return 'knight';
 if(m.piece==='b')return 'wave';
 return g.moves.length<4?'opening':'quiet';
}
export function narrator(dialogue,random=Math.random){
 const remaining=new Map();let previous,previousMove=-3;
 return (g,event,m)=>{
  const key=eventFor(g,event,m),id=g.difficulty,tag=id+'/'+key;
  if(!Array.isArray(dialogue[id]?.[key]))return event==='hello'?'Good luck!':event==='chat'?'GG!':'';
  if(key==='salute'&&/^(?:gg|ggs)\b/i.test(m.text))return dialogue[id].salute[2];
  if(previous!==g.id){previous=g.id;previousMove=-3}
  const chance={quiet:.08,opening:.31,knight:.17,wave:.16,take:.22,clock:.35,premove:.33,myCheck:.34,mistake:.42,castle:.56};
  if(Object.hasOwn(chance,key)&&(g.moves.length-previousMove<3||random()>=chance[key]))return '';
  if(event==='move'||event==='botMove'||event==='grade')previousMove=g.moves.length;
  const first=!remaining.has(tag);
  if(!remaining.get(tag)?.length)remaining.set(tag,dialogue[id][key].filter((_,i)=>key!=='salute'||i!==2));
  const lines=remaining.get(tag);
  const signature=(id==='doggie'&&key==='queen')||(id==='conix'&&key==='rook')||(id==='zoink'&&key==='check');
  const line=lines.splice(first&&signature?0:Math.floor(random()*lines.length),1)[0];
  return line.replaceAll('{san}',m?.san||'that move').replaceAll('{to}',m?.to||'there')
   .replaceAll('{piece}',({q:'queen',n:'knight',r:'rook',b:'bishop'})[m?.promotion]||'piece');
 };
}
