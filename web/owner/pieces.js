import {cubeCatalog} from '../cube-catalog.js';
const faces=new Map(cubeCatalog.map(({kit,icon})=>[kit,icon]));
export function pieceArt(piece,side,kit='1'){
 const custom=piece==='p'&&kit!=='1'&&faces.has(kit);
 const source=custom?faces.get(kit):'/owner/art/'+side+piece+'.webp';
 const crown=piece==='k'?'<img class="gh-crown" src="/assets/ui/crown.webp" alt="">':'';
 return '<span class="gh-sprite gh-'+side+' gh-'+((piece==='b')?'bishop':piece)+(custom?' gh-custom':'')+'">'+crown+
  '<img class="gh-body" draggable="false" alt="" src="'+(piece==='k'?'/owner/art/'+side+'p.webp':source)+'"></span>';
}
// Keep the supplied badge for a win. The smaller horse and loss mark share a silhouette.
const horse=`<g fill="#ffdd18" stroke="#090919" stroke-linejoin="round" stroke-width="3.5">
 <path d="M6 32v-6L25 7V1h11v5h6v6h6v7h5v10h-4v10h-5v12H15L29 28l-10 4-4 5h-4Z"/>
 <path fill="#ffa704" stroke="none" d="M30 3h4v5h6v6h6v7h5v6h-4v10h-5v12h-6V21L30 14Z"/>
 <path d="M12 51h35v7H12zM8 59h43v10H8z"/>
 <path fill="#ffa704" stroke="none" d="M30 53h15v3H30zm0 8h19v6H30z"/>
 <path fill="#090919" stroke="none" d="M24 17h4v4h-4z"/></g>`;
export function geloIcon(delta=0){
 if(delta>0)return '<span aria-hidden="true" class="gh-rating gh-up"></span>';
 if(!delta)return `<span class="gh-gelo" aria-hidden="true"><svg viewBox="0 -2 60 75">${horse}</svg></span>`;
 return `<span class="gh-rating gh-down" aria-hidden="true"><svg viewBox="0 0 124 124">
  <circle cx="62" cy="62" r="59" fill="#ec3537" stroke="white" stroke-width="5"/>
  <path fill="#ff7165" d="M5 62a57 57 0 0 1 114 0Z"/>
  <circle cx="62" cy="62" r="58" fill="none" stroke="#080817" stroke-width="4"/>
  <g transform="translate(18 27)">${horse}</g>
  <path fill="#ffe1cc" stroke="#090919" stroke-width="3.3" stroke-linejoin="round" d="M81 44h14v15h9L88 78 72 59h9z"/>
 </svg></span>`;
}
