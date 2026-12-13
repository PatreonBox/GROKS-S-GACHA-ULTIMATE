// One half per row. Even boards mirror between the two centre columns.
function mirror(n,half,palette){
 return half.split(' ').map(halfRow=>{
  const row=halfRow.replace(/[1-9]/g,i=>palette[i-1]);
  if(row.length!==Math.ceil(n/2))throw Error('Invalid pixel row '+row);
  return row+[...row.slice(0,Math.floor(n/2))].reverse().join('');
 }).join('');
}
const portraits=[
 ['NA','AHK','.11 121 111 111 .22',
  '...KK .KK11 K1111 K1WK1 K1KK1 K1111 K1111 K2222 .K222 ...KK',
  '.....KKK ...KK111 ..K11111 .K111111 .K1KKK11 K11WKK11 K11KKK11 K1111111 K1111111 K1111111 .K211111 .K222222 ..K22222 ...KK222 .....KKK'],
 ['Easy','CBP','.11 1K1 111 1KK .23',
  '...KK .KK11 .K111 K1WK1 K1KK1 K1111 KKKKK .KK33 .K222 ...KK',
  '.....KKK ...KK111 ..KK1111 .K111111 .K1KKK11 K11WKK11 K11KKK11 K1111111 K1KKKKKK K2KKKKKK .K2KKKKK .K22KK33 ..K222KK ...KK222 .....KKK'],
 ['Normal','LGK','.11 1K1 111 1K1 .2K',
  '...KK .KK11 K1111 K1WK1 K1KK1 K1111 K1K11 .K2KK .KK22 ...KK',
  '.....KKK ...KK111 ..K11111 .K1KK111 .K111111 K11WKK11 K11KKK11 K1111111 K1111111 K1K11111 .K2KK111 .K222KKK ..K22222 ...KK222 .....KKK'],
 ['Hard','YOK','.11 1K1 111 11K .22',
  '...KK .KK11 .KK11 K1WK1 K1KK1 K1111 K221K .K222 .KK22 ...KK',
  '.....KKK ...KK111 ..K11K11 .K1KK111 .K111111 K11WKK11 K11KKK11 K1111111 K2111111 K22111KK .K221111 .K222222 ..K22222 ...KK222 .....KKK'],
 ['Harder','ORK','.11 K11 1K1 11K .2K',
  '...KK .KK11 .KK11 K11KK K1WK1 K1KK1 K2211 .K2KK .KK22 ...KK',
  '.....KKK ...KK111 ..K11111 .KK11111 .K1KK111 K1111KK1 K11WKK11 K11KKK11 K2111111 K2211KKK .K22K111 .K222222 ..K22222 ...KK222 .....KKK'],
 ['Insane','PMK','.11 1K1 11K 1KK .K2',
  '...KK .KK11 .KK11 K11KK K1KK1 K111K K21KK .KKKK .KK22 ...KK',
  '.....KKK ...KK111 ..KK1111 .K11K111 .K111KK1 K11WKK11 K11KKK11 K11111KK K1111KKK K211KKKK .K22KKKK .K2KKK22 ..K22222 ...KK222 .....KKK']
];
const demons=[
 ['Easy Demon','VUCD'],['Medium Demon','PMCD'],['Hard Demon','RQGD'],['Insane Demon','RQVY'],['Extreme Demon','JQOY']
];
function demon(n,index){
 const [title,pal]=demons[index],small=index<2,big=index>=3;
 const mini=small?'W.1 111 3KK 1KW .22':big?'W.1 311 W4K KWW .K2':'W.1 111 3KK WWW .K2';
 const medium=[
  index===4?'K..KK':'...KK','WKK11','KW111','K1KK1',
  big?'K344K':'K33WK','WK1KK',
  small?'K1WKK':index===2?'KWWWW':'KWWKW',
  small?'.K2W2':index===2?'.KWWW':'.KKKK',
  big?'.K2WW':'.KK22','...KK'
 ];
 const large=[
  index===4?'K....KKK':'.....KKK',index===4?'WK.KK111':'K..KK111',
  'KWK11111','KWWK1111','.KWK1111','.K1KKK11','.K33WKKK','.K33333K',
  big?'WK1KKKKK':'K11KKKKK',small?'KW1WWKKK':'.K1KWWKW',small?'.K1KWKKK':'.K1KKKKK',
  small?'.K222222':'.K2KWWKW','..K22222','...KK222','.....KKK'
 ];
 if(index===0){large[9]='KW1WW111';large[10]='.K11WKKK'}
 if(index===2){large[9]='.KWWWWWW';large[10]='.KWKWWKW';large[11]='.KWWWWWW'}
 if(big){
  large[6]='.K34WKKK';large[7]='.K34444K';large[8]='WK1KKKKK';
  large[9]='KWKWWWWW';large[10]='.K1KWKKW';large[11]='.K2KKKKK';large[12]='..KWWKWK';
 }
 if(index===4){large[3]='KWWK1111';large[4]='KWWK1111';large[11]='.K2KWKKW';large[12]='..KWWWWW'}
 return {title,art:mirror(n,n===5?mini:(n===10?medium:large).join(' '),pal)};
}
export function facePixels(n,index){
 if(index>=portraits.length)return demon(n,index-portraits.length);
 const [title,pal,easy,normal,hard]=portraits[index];
 return {title,art:mirror(n,n===5?easy:n===10?normal:hard,pal)};
}

// IDs in the provided icon pack, with primary and secondary player colors.
const cubes=[
 [4,'LC','111 1K1 111 122 111'],[0,'YC','111 1KK 1K2 1KK 111'],
 [1,'CP','111 122 12K 122 111'],[5,'PO','111 1K1 111 1K1 1.1'],
 [6,'CY','1.1 111 21K 111 1.1'],[11,'VL','.11 111 1K1 111 .2.'],
 [12,'RC','111 K11 1KK 121 2.1'],[13,'YO','111 1K1 111 ..2 222'],
 [16,'PV','1.1 212 .21 212 1.1'],[31,'BG','11. 1.2 .21 1.2 11.'],
 [39,'LC','1.1 1K1 111 2K2 1.1'],[46,'OY','111 1K1 111 .21 .21'],
 [56,'VP','111 K11 2K1 K11 111'],[83,'CB','1.2 ..2 222 ..2 1.2'],
 [89,'RC','111 1K1 1K2 1KK ..1']
];
export function cubePixels(n,index){
 const [id,palette,small]=cubes[index],title='Cube '+id;
 if(n===5)return {title,art:mirror(n,small,palette)};
 const pixels=[];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const a=Math.min(x,n-1-x),b=Math.min(y,n-1-y);
  const u=Math.round(a*14/(n-1)),v=Math.round(b*14/(n-1)),t=Math.round(y*14/(n-1));
  const edge=Math.min(a,b),d=Math.hypot(7-u,7-v);
  let p=edge?'1':'K';
  switch(id){
   case 4:
    if(n===10){
     if(u===3&&t===5||u>=3&&t===9)p='2';
     else if(u>=2&&u<=5&&t>=3&&t<=6||u>=2&&t>=8&&t<=11)p='K';break;
    }
    if(u>=3&&u<=5&&t>=3&&t<=5||u>=3&&t>=9&&t<=11)p='2';
    else if(u>=2&&u<=6&&t>=2&&t<=6||u>=2&&t>=8&&t<=12)p='K';break;
   case 0:if(u>=4&&v>=4)p=u===4||v===4?'K':'2';break;
   case 1:if(u>=3&&v>=3)p=u>=6&&v>=6?'1':u===3||v===3?'K':'2';break;
   case 5:case 11:case 13:case 39:case 46:
    if(t>=3&&t<=5&&u>=3&&u<=5)p=id!==39&&id!==46?'2':'K';
    else if(n===15&&t>=2&&t<=6&&u>=2&&u<=6)p='K';
    if(id===11&&u<=1&&(t<=1||t>=10)||id===11&&t>=12&&(u<4||u===6))p='.';
    if(id===5&&t>=9)p=u>=3&&u<=5?'.':t===14?'K':'1';
    if(id===39&&t<=2&&u>=5)p=t===2?'K':'.';
    if(id===39&&t>=8&&t<=11)p=(t===8||t===11)?(u>=2&&u<=4?'K':'1'):(u>=2?'K':'1');
    if(id===13&&t>=8)p=t===8||t===12||t===14?'K':t===13||u>=6?'2':u===5?'K':'.';
    if(id===46&&u===7)p='K';
    if(id===46&&t>=9)p=u<3?(t===9?'K':'.'):u===3||u===7||t===14?'K':'2';
    if(id===11&&t===10&&u>=3)p='2';break;
   case 6:if(u<3&&v>=3&&v<=5||v<3&&u>=3&&u<=5)p='.';
    else if(u>=5&&v>=5)p=u===5||v===5?'K':'2';break;
   case 12:if(t>=2&&t<=6&&u>=2&&u<=t)p='K';
    if(t>=8&&t<=12&&u>=2){
     const tooth=u<=3?0:u<=5?2:0;
     if(t>=8+tooth&&t<=10+tooth)p=t===9+tooth?'2':'K';
    }break;
   case 16:{
    const arm=Math.min(Math.abs(u-v),7-u,7-v);
    p=u<2&&v<2||arm>2?'.':arm===2||u===0||v===0?'K':arm===0?'2':'1';break;
   }
   case 31:p=d<=2?'2':d<=3?'K':d<=5?'1':u>=6||v>=6?'.':p;break;
   case 56:if(Math.abs(v-7)+Math.abs(u-3)<=3)p=v===7&&u>=3?'2':'K';break;
   case 83:p=u<=2&&v<=2?'1':u>=5||v>=5?edge===0?'K':'2':u===4||v===4?'K':'.';break;
   case 89:if(u>=3&&v>=3)p=u>=5&&v>=5?'2':'K';
    if(t>=11&&u>=3&&u<=5)p='.';break;
  }
  pixels.push(p==='1'?palette[0]:p==='2'?palette[1]:p);
 }
 return {title,art:pixels.join('')};
}
