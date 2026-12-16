import {listings,positionLimit,marketSamples} from '../web/invest-rules.js';

// All listings share one market factor. Local momentum decays over several
// ticks. Occasional news spreads across a run of quotes instead of one jump.
export function advanceMarket(quotes,firstTick,steps,held,random){
 if(!random){
  const words=crypto.getRandomValues(new Uint32Array(steps*(1+3*listings.length)));
  let i=0;random=()=>words[i++]/2**32;
 }
 const noise=()=>random()*2-1;
 for(let t=0;t<steps;t++){
  const tick=firstTick+t,market=noise();
  for(const {symbol,base,volatility:v} of listings){
   const q=quotes[symbol]??={prices:[base],momentum:0};
   const prev=q.prices.at(-1);
   q.held=held[symbol]||0;
   const anchor=base*(1+.04*Math.tanh(q.held/(positionLimit*4)));
   const distance=Math.log(prev/anchor);
   const push=q.event,active=push&&tick>push.start&&tick<=push.end;
   const wild=active&&push.direction==='wild';
   const factor=wild?[1.25,1.65,2.15][push.strength]:1;
   const drift=active&&!wild?(push.direction==='up'?1:-1)*[.14,.36,.65][push.strength]/(push.end-push.start):0;
   const surprise=noise();
   const shock=Math.abs(surprise)>.993?Math.sign(surprise)*(.015+v*1.55):0;
   q.momentum=.78*q.momentum+v*.26*noise()+shock;
   // A soft return towards fair value with stronger brakes at the edges.
   const pull=.006*distance+.085*Math.sign(distance)*Math.max(0,Math.abs(distance)-.78);
   const shift=drift-pull+factor*(q.momentum+v*(.52*market+1.05*noise()));
   const limit=.045+v*2;
   const price=prev*(1+Math.max(-limit,Math.min(limit,shift)));
   q.prices.push(Math.round(Math.max(base*.30,Math.min(base*3,price))));
   if(push&&tick>=push.end)delete q.event;
  }
 }
 for(const {symbol} of listings)quotes[symbol].prices=quotes[symbol].prices.slice(-marketSamples);
}
