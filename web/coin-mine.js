import {boost} from './plaza/rates.js';
import {lowDetail} from './render-quality.js';
import {openInvest} from './invest-app.js';
import {compactStat} from './display-numbers.js';
import {gdText,setGdText} from './gd-text.js';
import {ico} from './icons.js';
import {stat} from './card-economy.js';
import {mineCoin,purchaseMineMachine,purchaseMineSkill} from './pack-engine.js';
import {rewardOrigin} from './reward-flight.js';
import {formatCoins,roundCoins} from './coin-economy.js';
import {
 mineIncomeRatio,maxMineRate,mineDiscovery,mineMachines,mineSkills,mineMilestone,mineLevelCap,mineAwayLimit,mineTapBatch,mineWalletRate,mineTapPower,machineOwned,skillOwned,
 mineMachineRate,mineMachineLock,mineSkill,mineMilestoneProgress,mineUnlockProgress,mineTapBonus,
 mineEarnings,mineWorkLabel,quoteMachine,quoteMineSkill
} from './mine-economy.js';

const coin='<img class="gd-coin" src="/assets/packs/coin.png" alt="">';
const gem='<img class="gd-gem" src="/assets/packs/gem.png" alt="">';
const ratePrecision=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const balancePrecision=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
const balanceLabel=value=>value<100_000?balancePrecision.format(value):formatCoins(value);
const rateLabel=value=>compactStat(value,ratePrecision,ratePrecision);
const cursor=mineMachines[0].art;
const number=compactStat;
const modes=[1,10,'max'];
const modeTitle=mode=>mode==='max'?'Max':'×'+mode;
const text=(element,value)=>{if(element.textContent!==value)element.textContent=value};
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const reducedMotion=()=>(lowDetail()||matchMedia('(prefers-reduced-motion: reduce)').matches);

function machineCard(machine){
 return '<article class="mine-machine" hidden data-machine="'+machine.id+'" style="--machine:'+machine.color+'">'+
  '<div class="mine-machine-head"><i><img src="'+machine.art+'" alt=""></i><b data-owned>0</b>'+
  '<button type="button" class="machine-info" data-machine-info="'+machine.id+'" aria-label="About '+machine.name+'" aria-haspopup="dialog">'+ico('info')+'</button></div>'+
  '<div class="mine-secret"><strong>'+gdText('???')+'</strong><small></small></div><h3>'+gdText(machine.name)+'</h3><strong data-output></strong>'+
  '<div class="mine-machine-milestone"><small data-milestone></small><progress max="1" value="0" aria-label="'+machine.name+' output milestone"></progress></div>'+
  '<button type="button" class="primary sheet-control gd-sprite-button" data-buy-machine="'+machine.id+'" disabled></button></article>';
}
function nodeArt(skill){
 return '<img src="'+skill.art+'" alt="">';
}
function skillNode(skill,unknown){
 const color=unknown?'#7b8296':skill.color;
 return '<button type="button" class="mine-node" data-select-skill="'+skill.id+'" style="--node:'+color+';--node-x:'+skill.x+'%;--node-row:'+skill.row+';--wide-x:'+skill.wideX+'%;--wide-row:'+skill.wideRow+'"'+
  (unknown?' data-state="unknown" aria-label="Hidden upgrade"':'')+'><span class="mine-node-icon">'+(unknown?gdText('???'):nodeArt(skill))+'</span>'+
  (!unknown&&skill.gemCost?'<span class="mine-node-gem" aria-hidden="true">'+gem+'</span>':'')+
  (unknown?'':'<span class="mine-node-lock" aria-hidden="true">'+ico('lock')+'</span><span class="mine-node-label">'+skill.name+'</span>')+'</button>';
}
function drawBranches(canvas,nodes,mine,selection,upgrade){
 const width=canvas.clientWidth,height=canvas.clientHeight;
 if(!width||!height)return;
 const dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(1_600_000/(width*height)));
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const graph=canvas.getContext('2d');graph.setTransform(dpr,0,0,dpr,0,0);
 graph.clearRect(0,0,width,height);graph.lineJoin=graph.lineCap='round';
 const positions=new Map(nodes.map(({skill,button})=>[skill.id,[button.offsetLeft,button.offsetTop]]));
 for(const {skill,unknown} of nodes){
  const [endX,endY]=positions.get(skill.id);
  for(const parentId of skill.parents){
   if(!positions.has(parentId))continue;
   const powered=skillOwned(mine,parentId),reached=skillOwned(mine,skill.id);
   const [x,y]=positions.get(parentId);
   graph.beginPath();graph.moveTo(x,y);
   graph.lineTo(endX,endY);
   graph.lineWidth=reached?9:6;graph.strokeStyle=reached?skill.color+'54':'#1a1c2b';graph.stroke();
   graph.lineWidth=reached||selection===skill.id?2.5:1.5;
   graph.strokeStyle=unknown?'#6f7889':reached?skill.color:powered?skill.color+'a0':selection===skill.id?skill.color+'c2':skill.color+'80';
   graph.stroke();
   if(upgrade&&(parentId===upgrade.id||skill.id===upgrade.id)){
    const alpha=1-upgrade.progress;
    graph.save();graph.globalAlpha=alpha;
    graph.strokeStyle='#fff8dc';graph.lineWidth=3.7;graph.setLineDash([18,19]);graph.lineDashOffset=-upgrade.progress*116;
    graph.shadowColor=skill.color;graph.shadowBlur=10;graph.stroke();graph.restore();
   }
  }
 }
}
function cursors(count){
 const shown=Math.min(24,count);
 return Array.from({length:shown},(_,i)=>{
  const ring=i>=12?1:0,angle=(i%12)*30-92+ring*15,duration=3.2+ring*.5;
  const delay=-((i*17)%24)/24*duration;
  return '<i data-cursor-angle="'+angle+'" style="--angle:'+angle+'deg;--ring:'+ring+';--swing:'+duration+'s;--delay:'+delay.toFixed(3)+'s"><b><img src="'+cursor+'" alt=""></b></i>';
 }).join('');
}
function contribution(mine,id,rate){
 const base=mineMachines.reduce((total,m)=>total+mineMachineRate(mine,m.id),0);
 return base?rate*mineMachineRate(mine,id)/base:0;
}
function setPrice(button,label,disabled,price,title,gemCost=0){
 const key=[label,price,title,gemCost].join('|');
 button.disabled=disabled;
 if(button.dataset.price===key)return;
 button.dataset.price=key;
 const coins=price?'<span>'+coin+gdText(stat(price),'gold')+'</span>':'';
 const gems=gemCost?'<span>'+gem+gdText(stat(gemCost))+'</span>':'';
 button.innerHTML=coins||gems?'<span>'+gdText(label)+'</span><b class="mine-costs">'+coins+gems+'</b>':gdText(label);
 button.setAttribute('aria-label',title||label);
}

export function createCoinMine({sound,rewards,applyWallet,announce,onCode}){
 let root,wallet,coins=0,mode=1,buying=false,view,selected=mineSkills[0].id,resize;
 let gainTimer=0,tapTotal=0,balancePulse,coinFrame=0,lastFrame=0,tapSequence=0,cursorJab;
 let branchFrame=0,treeMark='',studio;
 let balanceShown,balanceFrom,balanceTarget,balanceAt=0,balanceFrame=0,balanceTimer=0,project=false,purchased=false;
 const motion=['x','y','turn','squash'].map(()=>({offset:0,speed:0}));
 const pendingTaps=[];
 let tapTimer=0,sendingTaps=false;
 const active=()=>root?.isConnected;
 function paintUnlock(){
  const unlock=mineUnlockProgress(wallet.mine);
  const unknown=unlock&&(!unlock.ready||unlock.machine.id!=='furry'&&coins<unlock.cost);
  view.nextArt.classList.toggle('mine-silhouette',!!unknown);
  if(view.nextArt.dataset.machine!==(unlock?.machine.id||'')){
   view.nextArt.dataset.machine=unlock?.machine.id||'';
   view.nextArt.innerHTML=unlock?'<img src="'+unlock.machine.art+'" alt="">':ico('check');
  }
  setGdText(view.nextName,unknown?'???':unlock?.machine.name||'All machines unlocked');
  const goal=unlock?.ready?unlock.cost:unlock?.need||1;
  const value=unlock?(unlock.ready?Math.min(goal,coins):Math.min(goal,unlock.owned)):1;
  view.nextProgress.max=goal;
  view.nextProgress.value=value;
  text(view.nextDetail,unlock?(unlock.ready?(value>=goal?'Ready to buy · ':'Save ')+formatCoins(goal)+' coins':
   unlock.owned+' / '+unlock.need+' '+(unlock.need===1?unlock.required.name:unlock.required.plural||unlock.required.name+'s')):'Keep upgrading machines for output bonuses');
 }
 function paintPurchases(){
  if(!active()||!wallet)return;
  const mine=wallet.mine,estimated={...wallet,coins};
  const states=mineDiscovery(estimated);
  for(const [i,{machine,button,element}] of view.machines.entries()){
   const {known,visible,cost:firstPrice,near}=states[i];
   if(element.hidden===visible)element.hidden=!visible;
   if(!visible)continue;
   element.classList.toggle('undiscovered',!known);
   element.classList.toggle('mine-tease',near);
   if(!known){
    const lock=mineMachineLock(mine,machine.id);
    const hint=lock&&!states[i-1]?.known?'Unlock the previous machine':lock;
    text(element.querySelector('.mine-secret small'),hint||(near?'Almost there':'Save to reveal'));
    setPrice(button,'Locked',true,firstPrice,'Mystery machine · '+number(firstPrice)+' coins');
    continue;
   }
   const level=machineOwned(mine,machine.id),lock=mineMachineLock(mine,machine.id);
   const {count,cost,affordable}=quoteMachine(estimated,machine.id,mode);
   if(lock||level>=mineLevelCap){setPrice(button,lock||'Max owned',true);continue}
   const label=mode==='max'&&!count?'Buy max':count>1?'Buy ×'+count:'Buy';
   const price=cost||quoteMachine(estimated,machine.id).cost;
   setPrice(button,label,buying||!affordable,price,label+' '+machine.name+' for '+number(price)+' coins');
  }
  for(const {skill,button,unknown} of view.nodes){
   if(unknown)continue;
   const quote=quoteMineSkill(wallet,skill.id,coins);
   if(skill.id===selected)paintSkillPurchase(quote);
   const status=quote.owned?'owned':quote.affordable?'available':'locked';
   if(status===button.dataset.state)continue;
   button.dataset.state=status;
   button.setAttribute('aria-label',skill.name+' · '+(quote.owned?'unlocked':status)+(quote.gemCost?' · '+quote.gemCost+' gems':''));
  }
 }
 function paintSkillPurchase({skill,owned,requirements,gemCost,coinsShort,gemsShort,affordable}){
  const details=[...requirements];
  if(!owned&&coinsShort)details.push('Need '+formatCoins(coinsShort)+' more coins');
  if(!owned&&gemsShort)details.push('Need '+gemsShort+' more '+(gemsShort===1?'gem':'gems'));
  const key=owned?'owned':details.join('|');
  if(view.requirement.dataset.key!==key){
   view.requirement.dataset.key=key;
   view.requirement.dataset.locked=String(!owned&&!affordable);
   view.requirement.innerHTML=details.length?details.map(label=>'<li>'+ico('lock')+gdText(label)+'</li>').join(''):
    '<li>'+gdText(owned?'Permanent boost active':'Ready to unlock')+'</li>';
  }
  const cost=number(skill.price)+' coins'+(gemCost?' and '+gemCost+' gems':'');
  setPrice(view.skillBuy,owned?'Unlocked':affordable?'Unlock':'Locked',!affordable||buying,owned?0:skill.price,
   owned?skill.name+' unlocked':(affordable?'Unlock ':'Locked: ')+skill.name+' for '+cost,owned?0:gemCost);
 }
 function paintTree(){
  if(!active())return;
  const mine=wallet?.mine,owned=mineSkills.filter(skill=>skillOwned(mine,skill.id));
  const mark=owned.map(skill=>skill.id).join('|'),changed=treeMark!==mark;
  if(changed){
   treeMark=mark;
   const revealed=new Set(mineSkills.filter(skill=>skillOwned(mine,skill.id)||skill.parents.every(id=>skillOwned(mine,id))).map(skill=>skill.id));
   const visible=mineSkills.filter(skill=>revealed.has(skill.id)||skill.parents.some(id=>revealed.has(id)));
   const focused=view.map.contains(document.activeElement)&&document.activeElement.dataset.selectSkill;
   view.nodeLayer.innerHTML=visible.map(skill=>skillNode(skill,!revealed.has(skill.id))).join('');
   view.nodes=visible.map((skill,i)=>({skill,button:view.nodeLayer.children[i],unknown:!revealed.has(skill.id)}));
   view.map.style.setProperty('--mine-last-row',Math.max(...visible.map(skill=>skill.row)));
   view.map.style.setProperty('--mine-wide-last',Math.max(...visible.map(skill=>skill.wideRow)));
   if(focused)view.nodes.find(({skill})=>skill.id===focused)?.button.focus({preventScroll:true});
  }
  const chosen=view.nodes.find(({skill})=>skill.id===selected)||view.nodes[0];
  const {skill,unknown}=chosen;
  selected=skill.id;
  setGdText(view.workTime,mineWorkLabel(mine?.workMs||0)+' machine time');
  setGdText(view.progress,owned.length+' / '+mineSkills.length+' unlocked');
  const inspectorKey=unknown?'unknown':selected;
  if(view.skillArt.dataset.skill!==inspectorKey){
   view.skillArt.dataset.skill=inspectorKey;
   view.skillBuy.dataset.buySkill=unknown?'':selected;
   view.skillBuy.hidden=view.requirement.hidden=unknown;
   view.inspector.toggleAttribute('data-unknown',unknown);
   view.inspector.style.setProperty('--node',unknown?'#aab1c4':skill.color);
   view.skillArt.innerHTML=unknown?gdText('?'):nodeArt(skill);
   setGdText(view.skillName,unknown?'???':skill.name);
   const description=skill.tap?skill.description.replace(/\+[\d,.]+ coins/, '+'+ratePrecision.format(skill.tap*mineIncomeRatio)+' coins'):skill.description;
   setGdText(view.skillEffect,unknown?'Unlock the connected upgrades to reveal this skill.':description);
  }
  if(changed||view.selected!==selected){
   view.selected=selected;
   for(const {skill,button} of view.nodes)button.setAttribute('aria-pressed',String(skill.id===selected));
   if(!branchFrame)drawBranches(view.branches,view.nodes,mine,selected);
  }
 }
 function animateUnlock(id){
  if(!active()||(lowDetail()||matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  const node=view.nodes.find(item=>item.skill.id===id)?.button;
  node?.animate([{transform:'translate(-50%,-50%) scale(.87)'},{transform:'translate(-50%,-50%) scale(1.14)'},{transform:'translate(-50%,-50%) scale(1)'}],{duration:580,easing:'ease-out'});
  if(node){
   node.classList.remove('mine-node-unlock');
   requestAnimationFrame(()=>node.classList.add('mine-node-unlock'));
  }
  cancelAnimationFrame(branchFrame);
  const start=performance.now();
  const frame=now=>{
   if(!active()){branchFrame=0;return}
   const progress=Math.min(1,(now-start)/710);
   drawBranches(view.branches,view.nodes,wallet?.mine,selected,{id,progress});
   branchFrame=progress<1?requestAnimationFrame(frame):0;
  };
  branchFrame=requestAnimationFrame(frame);
 }
 function animateBalance(now){
  const progress=clamp((now-balanceAt)/165,0,1);
  balanceShown=balanceFrom+(balanceTarget-balanceFrom)*(1-(1-progress)**2);
  text(view.balance,balanceLabel(balanceShown));
  balanceFrame=progress<1?requestAnimationFrame(animateBalance):0;
 }
 function showBalance(value,allowDecrease=false){
  if(!allowDecrease&&balanceTarget!==undefined)value=Math.max(value,balanceTarget);
  if(value===balanceTarget&&balanceShown!==undefined)return;
  balanceTarget=value;
  if(balanceShown===undefined||reducedMotion()||document.hidden){
   cancelAnimationFrame(balanceFrame);balanceFrame=0;
   balanceShown=value;text(view.balance,balanceLabel(value));return;
  }
  balanceFrom=balanceShown;balanceAt=performance.now();
  if(!balanceFrame)balanceFrame=requestAnimationFrame(animateBalance);
 }
 function sampleBalance(){
  balanceTimer=0;
  if(!active()||!project||!wallet?.mine?.collectedAt)return;
  if(!document.hidden)showBalance(Math.max(coins,roundCoins(wallet.coins+mineEarnings(wallet).coins)));
  balanceTimer=setTimeout(sampleBalance,100);
 }
 function setCoins(value,increment=0,accruing=false){
  const rate=accruing?mineWalletRate(wallet):0,gained=value>coins;
  // Live estimates can tick back a fraction on a bank checkpoint. A real debit still counts down.
  const allowDecrease=purchased||coins-value>Math.max(.1,rate*.25);
  coins=value;project=rate>0;
  if(!active())return;
  showBalance(coins,allowDecrease);
  if(project&&!balanceTimer)sampleBalance();
  if(gained&&!reducedMotion()&&!balancePulse){
   balancePulse=view.balance.animate([{color:'#fff6c9'},{color:'#eff3ff'}],{duration:250,easing:'ease-out'});
   balancePulse.onfinish=()=>{balancePulse=null};
  }
  if(increment>0){
   view.income.hidden=false;
   text(view.income,'+'+number(increment)+' mined');
  }
  paintPurchases();
  if(wallet)paintUnlock();
 }
 function setWallet(next){
  wallet=next;
  if(!active())return;
  const mine=next.mine,rate=mineWalletRate(next),tap=boost(next,"tap")*mineTapPower(mine)*(1+(next.clanBonus?.coins||0)/100),bonus=mineTapBonus(mine)+tap-mineTapPower(mine);
  text(view.rate,rateLabel(rate));
  view.rate.title=number(rate)+' coins per second';
  text(view.tap,'+'+rateLabel(tap)+' per tap');
  text(view.tapBonus,bonus?'+'+rateLabel(bonus)+' tap bonus from crew and skills':'');
  view.hit.setAttribute('aria-label','Mine '+rateLabel(tap)+' '+(tap===1?'coin':'coins'));
  const count=machineOwned(mine,'cursor');
  if(view.cursors.dataset.count!==String(count)){
   view.cursors.dataset.count=count;view.cursors.innerHTML=cursors(count);
  }
  text(view.workers,count?number(count)+' '+(count===1?'cursor':'cursors')+' tapping':'');
  view.workers.hidden=!count;
  view.scene.classList.toggle('mine-powered',rate>0);
  for(const {machine,element,owned,output,milestone,progress} of view.machines){
   const level=machineOwned(mine,machine.id);
   element.classList.toggle('machine-locked',!!mineMachineLock(mine,machine.id));
   text(owned,number(level)+' owned');
   text(output,rateLabel(level?contribution(mine,machine.id,rate):machine.rate)+' coins/s'+(level?'':' each'));
   const next=mineMilestoneProgress(level);
   text(milestone,next?(next.bonus===2?'2× base output':'+'+rateLabel((next.bonus-1)*100)+'% base output')+' at '+next.target:'Max owned');
   progress.max=next?.target||1;
   progress.value=next?.count??1;
  }
  const unlocked=skillOwned(mine,'gdInvest');
  const nextSkill=id=>{
   const missing=mineSkill(id).parents.find(parent=>!skillOwned(mine,parent));
   return missing?nextSkill(missing):id;
  };
  const target=unlocked?'open':nextSkill('gdInvest');
  if(view.trade.dataset.active!==target){
   view.trade.dataset.active=target;
   view.trade.innerHTML=unlocked?'<p>Global market · 2 companies and 4 crypto assets</p><button class="primary" data-invest>'+gdText('Open invest app')+'</button>':
    '<p>'+ico('lock')+gdText('Locked','gold')+' · Unlock GDInvest upgrade!</p><p>Requires Scratch Cycle and 150M coins</p><button class="outline" data-invest-skill>'+gdText(target==='gdInvest'?'Find upgrade':'Find '+mineSkill(target).name)+'</button>';
  }
  paintUnlock();
  paintTree();
  paintPurchases();
 }
 function rollGain(amount,origin){
  tapTotal+=amount;
  setGdText(view.gain,'+'+rateLabel(tapTotal));
  const scene=view.scene.getBoundingClientRect();
  view.gain.style.setProperty('--gain-x',clamp(origin.x-scene.left,57,scene.width-57)+'px');
  view.gain.style.setProperty('--gain-y',clamp(origin.y-scene.top-30,30,scene.height-68)+'px');
  view.gain.classList.add('counting');
  clearTimeout(gainTimer);
  gainTimer=setTimeout(()=>{tapTotal=0;view?.gain.classList.remove('counting')},760);
 }
 function moveCoin(now){
  const dt=Math.min(.026,(now-lastFrame)/1000);
  lastFrame=now;
  for(const axis of motion){
   axis.speed+=(axis.offset*-305-axis.speed*17)*dt;
   axis.offset+=axis.speed*dt;
  }
  const [x,y,spin,squash]=motion.map(axis=>axis.offset);
  view.token.style.transform='translate('+x+'px,'+y+'px) rotate('+spin+'deg) scale('+(1-squash*.40)+','+(1+squash)+')';
  view.cursors.style.translate=x+'px '+y+'px';
  if(motion.some(axis=>Math.abs(axis.offset)+Math.abs(axis.speed)*.05>.008))coinFrame=requestAnimationFrame(moveCoin);
  else{coinFrame=0;view.token.style.transform='';view.cursors.style.translate=''}
 }
 function tapFeedback(origin,x,y){
  if(reducedMotion())return;
  const impulse=[-x*230,-y*90-112,x*125+28,-3.5];
  for(const [i,axis] of motion.entries()){
   const limit=i===3?4.9:i===2?165:290;
   axis.speed=clamp(axis.speed+impulse[i],-limit,limit);
  }
  if(!coinFrame){lastFrame=performance.now();coinFrame=requestAnimationFrame(moveCoin)}
  // The hired cursor nearest the hit strikes inward. Use a different cursor for a centered keyboard tap.
  const cursors=view.cursors.children;
  if(cursors.length){
   const angle=Math.atan2(y,x)*180/Math.PI;
   let nearest=tapSequence%cursors.length;
   if(Math.abs(x)+Math.abs(y)>.18){
    let best=Infinity;
    for(let i=0;i<cursors.length;i++){
     const difference=Math.abs(((Number(cursors[i].dataset.cursorAngle)-angle+540)%360)-180);
     if(difference<best){best=difference;nearest=i}
    }
   }
   cursorJab?.cancel();
   const arm=cursors[nearest].firstElementChild;
   const start=getComputedStyle(arm).transform;
   cursorJab=arm.animate([
    {transform:start},{transform:'translateX(var(--cursor-contact))',offset:.29},
    {transform:'translateX(var(--cursor-contact))',offset:.43},{transform:'translateX(var(--cursor-rest))'}
   ],{duration:300,easing:'ease-out'});
  }
  tapSequence++;
  const layer=view.effects,bounds=layer.getBoundingClientRect(),impact=document.createElement('span');
  impact.className='mine-impact';
  impact.style.left=origin.x-bounds.left+'px';impact.style.top=origin.y-bounds.top+'px';
  impact.style.setProperty('--impact-turn',(tapSequence*37%180)+'deg');
  layer.append(impact);
  if(layer.children.length>10)layer.firstElementChild.remove();
  impact.addEventListener('animationend',event=>{if(event.target===impact&&!event.pseudoElement)impact.remove()});
 }
 function scheduleTaps(delay=28){
  if(tapTimer||sendingTaps)return;
  tapTimer=setTimeout(flushTaps,delay);
 }
 async function flushTaps(){
  tapTimer=0;
  if(!pendingTaps.length)return;
  sendingTaps=true;
  let delay=0;
  try{
   const count=Math.min(pendingTaps.length,mineTapBatch);
   const result=await mineCoin(count);
   const confirmed=pendingTaps.splice(0,result.accepted??count);
   const latest=confirmed.at(-1),visible=latest&&latest.button===view?.hit;
   const ticket=visible&&result.gain?rewards.reserve('coins',result.gain):null;
   applyWallet(result.wallet);
   if(ticket){rollGain(result.gain,latest.origin);rewards.streamCoins(ticket,latest.origin)}
   delay=result.retryAfter||0;
  }catch(e){pendingTaps.length=0;announce(e.message)}
  finally{
   sendingTaps=false;
   if(pendingTaps.length)scheduleTaps(delay);
  }
 }
 function tapCoin(event,button){
  if(!wallet)return;
  const bounds=button.getBoundingClientRect(),center=rewardOrigin(button);
  const origin=event.detail?{x:event.clientX,y:event.clientY}:center;
  const x=clamp((origin.x-center.x)*2/bounds.width,-1,1),y=clamp((origin.y-center.y)*2/bounds.height,-1,1);
  studio?.tap(x,y);tapFeedback(origin,x,y);
  sound.playGameReady('mineChime',{level:.68,pan:x*.64},()=>button.isConnected);
  pendingTaps.push({origin,button});
  scheduleTaps();
 }
 async function buy(button){
  if(buying||!wallet)return;
  const id=button.dataset.buyMachine,skill=button.dataset.buySkill;
  buying=true;paintPurchases();
  try{
   if(id){
    const {wallet:next,count}=await purchaseMineMachine(id,mode);
    purchased=true;
    applyWallet(next);purchased=false;
    announce('Purchased '+count+' × '+mineMachines.find(machine=>machine.id===id).name);
   }else{
    const next=await purchaseMineSkill(skill);
    purchased=true;
    applyWallet(next);purchased=false;
    announce(mineSkill(skill).name+' unlocked');
    animateUnlock(skill);
   }
   sound.playGameReady('gdUpgrade',{level:.78});
   if(button.isConnected&&!(lowDetail()||matchMedia('(prefers-reduced-motion: reduce)').matches)){
    button.closest(id?'article':'.mine-inspector').animate?.([{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:320});
   }
  }catch(error){announce(error.message)}
  finally{purchased=false;buying=false;paintPurchases()}
 }
 function showMachine(machine){
  if(!machine||!wallet||view.stats?.open)return;
  const {mine}=wallet,count=machineOwned(mine,machine.id);
  const next=mineMilestoneProgress(count),rate=contribution(mine,machine.id,mineWalletRate(wallet));
  const panel=view.stats=document.createElement('dialog');
  panel.className='training-store mine-stats machine-sheet';
  panel.setAttribute('aria-label',machine.name);
  panel.innerHTML='<section class="gd-list-board"><header><h2>'+gdText(machine.name,'gold')+'</h2>'+
   '<button type="button" class="outline" aria-label="Close">'+ico('exit')+'</button></header>'+
   '<div class="machine-summary"><img src="'+machine.art+'" alt=""><p>'+machine.action+'</p></div>'+
   '<dl><div><dt>Base per machine</dt><dd>'+rateLabel(machine.rate)+' coins/s</dd></div>'+
   '<div><dt>'+count+' owned</dt><dd>'+rateLabel(rate)+' coins/s</dd></div>'+
   (next?'<div><dt>At '+next.target+' owned</dt><dd>+'+ratePrecision.format((next.bonus-1)*100)+'% base output</dd></div>':'')+
   '</dl></section>';
  document.body.append(panel);
  panel.querySelector('button').onclick=()=>panel.close();
  panel.onclose=()=>panel.remove();panel.showModal();
 }
 function showStats(){
  if(!wallet||view.stats?.open)return;
  const panel=view.stats=document.createElement('dialog');
  panel.className='training-store mine-stats';
  panel.setAttribute('aria-label','Coin mine stats');
  const mine=wallet.mine,rate=mineWalletRate(wallet);
  const crew=mineMachines.filter(m=>machineOwned(mine,m.id));
  const cells=[
   ['coin','Balance',balanceLabel(coins)],
   ['coinMine','Per tap',rateLabel(boost(wallet,"tap")*mineTapPower(mine)*(1+(wallet.clanBonus?.coins||0)/100))],
   ['chart','Per second',rateLabel(rate)],
   ['clock','Per hour',rateLabel(rate*3600)],
   ['buildTools','Machines',number(crew.reduce((n,m)=>n+machineOwned(mine,m.id),0))],
   ['skillTree','Skills',mineSkills.filter(s=>skillOwned(mine,s.id)).length+' / '+mineSkills.length],
   ['clock','Time online with machines',mineWorkLabel(mine?.workMs||0)],
   ['house','Away limit',mineAwayLimit/3600000+' hours']
  ];
  panel.innerHTML=`<section class="gd-list-board"><header><h2>${gdText('Coin mine stats')}</h2>
   <button class="outline" data-dismiss aria-label="Close">${ico('exit')}</button></header>
   <dl>${cells.map(([icon,label,value])=>`<div><dt>${ico(icon)}${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
   <h3>${gdText('Machine output','gold')}</h3>
   ${crew.length?`<dl>${crew.map(m=>`<div><dt><img src="${m.art}" alt="">${m.name} ×${machineOwned(mine,m.id)}</dt><dd>${rateLabel(contribution(mine,m.id,rate))} / s</dd></div>`).join('')}</dl>
   <p>Includes shared bonuses and late-game scaling. Total machine income caps at ${ratePrecision.format(maxMineRate/1e9)}B coins/s.</p>`:'<p>Buy your first machine to earn while you play.</p>'}</section>`;
  document.body.append(panel);
  panel.querySelector('button').onclick=()=>panel.close();
  panel.onclose=()=>panel.remove();panel.showModal();
 }
 function show(body,next){
  root=body;
  treeMark=null;
  sound.prepareGame('gdUpgrade');
  sound.prepareGame('coinCollect');
  root.innerHTML='<div class="mine-dashboard"><section class="mine-panel mine-foundry" aria-labelledby="coinMineTitle"><div class="mine-copy">'+
   '<h2 id="coinMineTitle">'+gdText('Coin mine')+'</h2>'+
   '<div class="mine-readout">'+coin+'<strong id="mineBalance">…</strong><span>coins</span></div>'+
   '<div class="mine-income"><b data-rate>0</b><span>coins per second</span><b class="mine-passive" data-mine-income hidden></b></div>'+
   '<p>Tap to earn coins. Your machines can store up to '+mineAwayLimit/3_600_000+' hours of earnings while you’re away.</p><p class="mine-tap-bonus" data-tap-bonus></p>'+
   '<div class="mine-links"><button type="button" class="outline" data-mine-stats>'+ico('chart')+gdText('Stats')+'</button><button type="button" class="outline" id="codeEntry">'+gdText('Enter code')+'</button>'+
   '<button type="button" class="primary" data-tree-jump>'+ico('skillTree')+' '+gdText('Skill tree')+'</button></div>'+
   '<a class="mine-codes-invite" href="https://discord.gg/j8wr2JjGQb" target="_blank" rel="noopener noreferrer">Join our discord server for codes!</a>'+
   '</div><div class="mine-scene"><canvas class="mine-model" aria-hidden="true"></canvas><div class="mine-rings"></div><div class="mine-platform"></div><div class="mine-cursors" data-cursors aria-hidden="true"></div>'+
   '<button type="button" class="mine-hit" id="mineHit" aria-label="Mine one coin"><span class="mine-token">'+coin+'</span><i class="mine-aim" aria-hidden="true" hidden></i></button>'+
   '<div class="mine-tap-effects" aria-hidden="true"></div><div class="mine-increment" data-mine-gain aria-hidden="true"></div>'+
   '<div class="mine-stage-label"><b data-tap></b><span data-workers hidden></span></div></div></section>'+
   '<div class="mine-goals"><section class="mine-unlock" aria-labelledby="mineUnlockTitle"><h2 id="mineUnlockTitle">'+gdText('Next machine')+'</h2>'+
   '<div class="mine-unlock-heading"><span class="mine-inspector-art" data-mine-next-art></span><strong data-mine-next-name></strong></div>'+
   '<p data-mine-next-detail></p><progress max="1" value="0" aria-label="Next machine unlock"></progress></section>'+
   '<section class="mine-goal"><h2><img src="/interface-art/invest/user.png" alt="">'+gdText('GDInvest')+'</h2><div data-mine-invest></div></section></div>'+
   '<section class="mine-machinery"><div class="mine-section-head"><div><h2>'+gdText('Machines')+'</h2><p>Boost output every '+mineMilestone+' machines of a kind.</p></div>'+
   '<div class="mine-quantity" role="group" aria-label="Machine purchase quantity">'+modes.map(value=>'<button type="button" data-mine-mode="'+value+'" aria-pressed="'+(value===mode)+'">'+gdText(modeTitle(value))+'</button>').join('')+'</div></div>'+
   '<div class="mine-machine-grid">'+mineMachines.map(machineCard).join('')+'</div></section>'+
   '<section class="mine-tree" tabindex="-1"><div class="mine-section-head"><div><h2>'+gdText('Mine skill tree')+'</h2><p>'+gdText('Choose a skill to see its requirements.')+'</p></div>'+
   '<div class="mine-tree-stats"><strong data-mine-skills></strong><span data-mine-work></span></div></div>'+
   '<div class="mine-tree-layout"><div class="mine-map" role="group" aria-label="Mine skill branches"><div class="mine-map-cube" aria-hidden="true"></div><canvas aria-hidden="true"></canvas>'+
   '<div class="mine-nodes"></div></div><div class="mine-inspector"><span class="mine-inspector-art"></span>'+
   '<h3></h3><b data-skill-effect></b><ul class="mine-requirements" data-requirement></ul><button class="primary sheet-control gd-sprite-button" type="button" data-buy-skill disabled></button></div></div></section>'+
   '</div>';
  const by=selector=>body.querySelector(selector);
  view={
   rate:by('[data-rate]'),balance:by('#mineBalance'),income:by('[data-mine-income]'),gain:by('[data-mine-gain]'),tap:by('[data-tap]'),
   tapBonus:by('[data-tap-bonus]'),hit:by('#mineHit'),
   cursors:by('[data-cursors]'),workers:by('[data-workers]'),scene:by('.mine-scene'),tree:by('.mine-tree'),
   token:by('.mine-token'),effects:by('.mine-tap-effects'),
   trade:by('[data-mine-invest]'),
   nextArt:by('[data-mine-next-art]'),nextName:by('[data-mine-next-name]'),nextDetail:by('[data-mine-next-detail]'),nextProgress:by('.mine-unlock progress'),
   machines:mineMachines.map(machine=>{
    const element=by('[data-machine="'+machine.id+'"]'),item=selector=>element.querySelector(selector);
    return {machine,element,button:item('[data-buy-machine]'),owned:item('[data-owned]'),output:item('[data-output]'),milestone:item('[data-milestone]'),progress:item('progress')};
   }),
   map:by('.mine-map'),nodeLayer:by('.mine-nodes'),branches:by('.mine-map canvas'),
   inspector:by('.mine-inspector'),skillArt:by('.mine-inspector .mine-inspector-art'),skillName:by('.mine-inspector h3'),
   progress:by('[data-mine-skills]'),workTime:by('[data-mine-work]'),
   skillBuy:by('[data-buy-skill]'),skillEffect:by('[data-skill-effect]'),requirement:by('[data-requirement]'),
   nodes:[]
  };
  const scene=view.scene,token=view.token;
  import('/coin-mine-world.js').then(({coinMineStudio})=>{
   if(view?.scene===scene&&scene.isConnected)studio=coinMineStudio(scene.querySelector('.mine-model'),token);
  }).catch(()=>{});
  resize=new ResizeObserver(()=>{
   if(active())drawBranches(view.branches,view.nodes,wallet?.mine,selected);
  });
  resize.observe(view.map);
  const aim=view.hit.querySelector('.mine-aim');
  view.hit.onpointermove=event=>{
   if(event.pointerType!=='mouse'||reducedMotion())return;
   const bounds=view.hit.getBoundingClientRect();
   aim.style.setProperty('--aim-x',(event.clientX-bounds.left)+'px');
   aim.style.setProperty('--aim-y',(event.clientY-bounds.top)+'px');
   aim.hidden=false;
  };
  view.hit.onpointerleave=()=>{aim.hidden=true};
  body.onclick=event=>{
   const button=event.target.closest('button');
   if(!button)return;
   if(button.id==='mineHit'){tapCoin(event,button);return}
   if(button.id==='codeEntry'){onCode();return}
   const data=button.dataset;
   if(data.machineInfo){showMachine(mineMachines.find(m=>m.id===data.machineInfo));return}
   if('mineStats'in data){showStats();return}
   if('invest'in data){view.market=openInvest(applyWallet,sound);return}
   if('investSkill'in data){
    selected=view.trade.dataset.active;paintTree();paintPurchases();
    view.nodes.find(n=>n.skill.id===selected)?.button.scrollIntoView({block:'center',inline:'center'});
    return;
   }
   if(data.buyMachine||data.buySkill){buy(button);return}
   if(data.selectSkill){
    selected=data.selectSkill;sound.play('select',{level:.63});paintTree();paintPurchases();return;
   }
   if(data.mineMode){
    mode=data.mineMode==='max'?'max':Number(data.mineMode);
    for(const item of body.querySelectorAll('[data-mine-mode]'))item.setAttribute('aria-pressed',String(item===button));
    sound.play('select',{level:.55});paintPurchases();return;
   }
   if('treeJump'in data){view.tree.focus({preventScroll:true});view.tree.scrollIntoView({block:'start'});return}
  };
  if(next)setWallet(next);else paintTree();
 }
 function leave(){
  view?.stats?.close();view?.market?.close();
  clearTimeout(gainTimer);tapTotal=0;balancePulse?.cancel();balancePulse=null;
  clearTimeout(balanceTimer);cancelAnimationFrame(balanceFrame);
  balanceTimer=balanceFrame=0;balanceShown=balanceTarget=undefined;project=false;
  studio?.dispose();studio=null;
  cursorJab?.cancel();cursorJab=null;tapSequence=0;
  cancelAnimationFrame(coinFrame);coinFrame=0;
  for(const axis of motion)axis.offset=axis.speed=0;
  cancelAnimationFrame(branchFrame);branchFrame=0;
  resize?.disconnect();root=null;view=null;
 }
 return {show,leave,setWallet,setCoins};
}
