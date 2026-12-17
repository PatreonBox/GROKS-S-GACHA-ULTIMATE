// 64-unit game pieces. Broad exterior contours keep the teams legible at phone size.
export function pieceSVG(type,side){
 const light=side==='w';
 const fill=light?'#fff':'#171922',edge=light?'#12141e':'#fbfbff',shade=light?'#b6c0ce':'#04050a',glint=light?'#fff':'#555c6c';
 const face=(d,c=fill,w=3.7)=>'<path d="'+d+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
 const paint=(d,c=shade)=>'<path d="'+d+'" fill="'+c+'"/>';
 const dot=(x,y,r,c,s=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+s+'"/>';
 const eyes=(x,y)=>paint('M'+x+' '+y+'h6v7h-6z M'+(58-x)+' '+y+'h6v7h-6z',edge);
 const base=()=>face('M15 48H49L55 54V58H9V54Z')+paint('M13 54H51V56H13Z');
 const cube=()=>face('M14 16H50V51H14Z')+paint('M16 43L21 47H44L48 42V49H16Z')+paint('M18 20H46L42 23H21Z',glint)+eyes(21,26)+paint('M21 38H43V42H21Z',edge);
 let art;
 switch(type){
  case 'p':art='<g transform="translate(6 5) scale(.81)">'+cube()+'</g>';break;
  case 'k':art=face('M11 22H53V55H11Z')+paint('M13 46L18 50H46L51 46V53H13Z')+eyes(20,31)+paint('M21 43H43V47H21Z',edge)+
   face('M12 24L7 6L22 14L32 3L42 14L57 6L52 24Z')+paint('M12 13L21 19H43L52 13L50 22H14Z')+
   paint('M32 10L37 15L32 20L27 15Z',edge)+face('M12 54H52L55 59H9Z',fill,3);break;
  case 'n':art=face('M19 51L22 36L11 26L8 13L23 7L43 11L57 29L45 37L31 34L42 49L39 55Z')+
   paint('M14 17L23 12L40 15L49 26L31 24L25 17Z',glint)+paint('M29 12L42 14L52 27L39 24Z')+
   paint('M21 18L29 17L36 24L29 25Z',edge)+paint('M35 29L51 29L45 33Z',edge)+
   face('M22 48L27 38L36 43L42 49Z',shade,2.7)+dot(22,34,8,fill,3.5)+dot(22,34,3,edge)+
   face('M14 48H40L51 54V58H11Z')+paint('M15 54H44L47 56H15Z');break;
  case 'b':art=face('M6 16L24 24L18 6L59 32L18 58L24 40L6 48L14 32Z')+
   paint('M12 22L27 28L29 36L12 42L18 32Z')+paint('M22 51L31 32L52 32Z')+
   paint('M23 14L53 32L23 50L30 32Z',edge)+paint('M31 23L45 32L31 41L35 32Z',fill)+paint('M31 41L35 32H45Z');break;
  case 'r':art=face('M11 8H21V16H27V8H37V16H43V8H53V25L47 31V49H17V31L11 25Z')+
   paint('M13 21H51V24L46 28H18L13 24Z')+paint('M40 30H45V47H40Z')+paint('M19 28H45V31H19ZM27 48V39L32 35L37 39V48Z',edge)+base();break;
  case 'q':art=face('M13 31L6 24L7 40L17 42ZM51 31L58 24L57 40L47 42Z',shade,3.2)+
   dot(32,33,21,fill,3.6)+paint('M14 36Q35 49 50 26Q54 46 33 52Q17 52 14 36Z')+
   face('M17 18L14 6L25 11L32 4L39 11L50 6L47 18Z',fill,3)+paint('M20 14H44V16H20Z',edge)+
   face('M12 36L33 29L50 27',fill,2.6)+dot(39,31,10,shade,3)+dot(39,31,6.4,edge)+dot(37,29,2.5,fill)+dot(19,33,2,edge)+
   face('M22 51H42L49 58H15Z',fill,3);break;
  default:throw Error('Unknown piece.');
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+art+'</svg>';
}
