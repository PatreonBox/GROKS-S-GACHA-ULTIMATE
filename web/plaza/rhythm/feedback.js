// Local analysis never participates in scoring or token settlement.
export const signedMs=n=>(n>0?'+':'')+n+' ms';
export function inputTime(clock,stamp,now,origin,slack){
 // WebKit versions that still report Unix timestamps need the same origin as rAF.
 const at=stamp>1e12?stamp-origin:stamp,age=(now-at)/1000;
 return clock-(at>0&&age>0&&age<1?Math.min(age,slack):0);
}
export function timingLog(){
 const bins=Array(15).fill(0),recent=[],parts=new Map();
 let early=0,center=0,late=0,holds=0,releases=0,count=0;
 function record(t,error,{hold=false,release=false,miss=false}={}){
  const index=Math.floor(Math.max(0,t)/10);
  if(!parts.has(index))parts.set(index,{index,total:0,miss:0,wide:0});
  const p=parts.get(index);
  p.total++;
  if(hold)holds++;
  if(release)releases++;
  if(miss){p.miss++;return}
  const ms=Math.round(error*1000);
  count++;
  if(ms<-24)early++;else if(ms>24)late++;else center++;
  if(Math.round(Math.abs(error)*1e6)>=80000)p.wide++;
  bins[Math.min(14,Math.max(0,Math.round(ms/20)+7))]++;
  // For calibration use clean tap starts, never the tail of a held note.
  if(!hold){recent.push(ms);if(recent.length>96)recent.shift()}
 }
 function summary(offset){
  const samples=[...recent].sort((a,b)=>a-b);
  const mid=samples[Math.floor(samples.length/2)]||0;
  const spread=(samples[Math.floor(samples.length*.75)]||0)-(samples[Math.floor(samples.length*.25)]||0);
  const shift=samples.length>=12&&spread<=52&&Math.abs(mid)>=12?Math.max(-40,Math.min(40,5*Math.round(mid/5))):0;
  const suggested=Math.min(160,Math.max(-160,offset+shift));
  const partsSorted=[...parts.values()].sort((a,b)=>a.index-b.index);
  const weight=p=>(p.miss*3+p.wide)/Math.max(4,p.total);
  const weakest=partsSorted.reduce((a,b)=>!a||weight(b)>weight(a)?b:a,null);
  return {early,center,late,holds,releases,count,taps:samples.length,mid,bin:[...bins],suggested,parts:partsSorted,weakest};
 }
 return {record,summary};
}
export function practiceRange(notes,index,end){
 const begin=index*10;
 const chosen=notes.filter(n=>n.t>=begin&&n.t<begin+10);
 if(!chosen.length)return null;
 const start=Math.max(0,Math.min(...chosen.map(n=>n.t-(n.hold||0)))-1.35);
 return {begin,index,start,end:Math.min(end+.4,Math.max(...chosen.map(n=>n.t))+.62),targets:chosen.length};
}
export function reportMarkup(log,offset,allowLoop,displayTime){
 const {early,center,late,taps,mid,holds,releases,bin,suggested,weakest,parts}=log.summary(offset);
 const max=Math.max(1,...bin);
 const bars=bin.map((n,i)=>`<i class="${i<6?'fast':i>8?'slow':'center'}" style="height:${Math.round(n/max*94)+5}%" title="${signedMs((i-7)*20)} · ${n}"></i>`).join('');
 const sectors=parts.map(p=>`<div style="--pct:${Math.round(100*(p.total-p.miss-p.wide)/p.total)}%" title="${displayTime(10*p.index)} · ${p.miss} missed"></div>`).join('');
 return `<section class="hs-report" aria-label="Timing report">
  <div class="timing-head"><b>Tap timing</b><span>${taps?'Tap median '+signedMs(mid):'No single taps'}</span></div>
  <div class="timing-bars" aria-hidden="true">${bars}</div>
  <div class="timing-count"><span>${early} early</span><b>${center} within 24 ms</b><span>${late} late</span></div>
  ${holds?' <small>'+holds+' holds · '+releases+' late or early releases</small>':''}
  ${allowLoop&&weakest?`<div class="timing-history" aria-label="Perfect hits per ten seconds">${sectors}</div>
    <button data-act="focus-loop" data-index="${weakest.index}">Practice ${displayTime(weakest.index*10)} · ${weakest.miss} missed</button>`:''}
  ${offset!==suggested?`<button data-act="apply-offset">Try offset ${signedMs(suggested)} instead of ${signedMs(offset)}</button>`:''}
 </section>`;
}
