// Amounts are whole game coins. Prices and fills always come from the exchange.
export const marketInterval=10_000,positionLimit=10_000_000;
export const marketSamples=1+2*3600000/marketInterval;
export const eventMinutes=[2,5,10],eventDirections={up:'Rally',down:'Selloff',wild:'Volatility'};
export const eventStrengths=['Light','Strong','Major'];
export const marketRanges=[5,15,60,120].map(m=>[1+m*60000/marketInterval,m<60?m+' min':m/60+' hr']);
export const listings=[
 ['GDK','GDK','/interface-art/branding/winter-icon.png',52_000,.009],
 ['RBY','Robby Games','robby',31_000,.012],
 ['MANA','The MANA','mana',12_000,.019],
 ['GRAY','GRAY NICKEL','nickel',3_400,.015],
 ['SLV','Silvery Coin','silver',8_500,.017],
 ['POB','POBLOX Coin','poblox',1_800,.026]
].map(([symbol,name,icon,base,volatility],i)=>({symbol,name,icon:icon.startsWith('/')?icon:'/interface-art/invest/'+icon+'.png',base,volatility,type:i<2?'Company':'Crypto'}));
export function orderTotal(side,price,units){
 const gross=price*units,fee=Math.ceil(gross/400);
 return {fee,total:gross+(side==='buy'?fee:-fee)};
}
export function portfolio(book,quotes){
 let value=0,cost=0;
 const positions=[];
 for(const {symbol} of listings){
  const lot=book?.positions?.[symbol];
  if(!lot?.units)continue;
  const price=quotes[symbol].prices.at(-1),worth=lot.units*price;
  value+=worth;cost+=lot.cost;
  positions.push({symbol,units:lot.units,cost:lot.cost,price,worth,gain:worth-lot.cost});
 }
 const realized=book?.realized||0;
 return {positions,value,cost,unrealized:value-cost,realized,profit:value-cost+realized,orders:book?.orders||0};
}
