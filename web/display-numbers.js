const oddsNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const nearOneNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:6});
const wholeNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const fullNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
const shortNumber=new Intl.NumberFormat('en-US',{maximumSignificantDigits:3});
const units=['','K','M','B','T','Q'];
const exactNumber=new Intl.NumberFormat('en-US',{maximumFractionDigits:20});
export const exactAmount=value=>exactNumber.format(value);

export function formatDrawOdds(percent){
 if(!Number.isFinite(percent)||percent<=0||percent>100)return 'Unavailable';
 if(percent===100)return '1 in 1';
 const denominator=100/percent;
 const formatter=denominator<1.01?nearOneNumber:denominator<10?oddsNumber:wholeNumber;
 const label=denominator>=1000?compactStat(denominator):formatter.format(denominator);
 const rounded=denominator>=1000?Number(denominator.toPrecision(3)):Number(label.replaceAll(',',''));
 if(rounded===1)return '≈ 1 in 1';
 return (Math.abs(rounded-denominator)<1e-9?'1 in ':'≈ 1 in ')+label;
}

export function compactStat(value){
 if(!Number.isFinite(value))return '—';
 if(Math.abs(value)<1_000)return fullNumber.format(value);
 let unit=Math.min(Math.floor(Math.log10(Math.abs(value))/3),units.length-1);
 let amount=value/1000**unit;
 if(Math.abs(Number(amount.toPrecision(3)))>=1000&&unit<units.length-1){
  amount/=1000;
  unit++;
 }
 return shortNumber.format(amount)+units[unit];
}
