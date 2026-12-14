import {gdText} from './gd-text.js';
import {portfolioMarkup} from './invest-app.js';

// Reuse the same sections for the account dialog and the public player board.
// Only build a category if the server supplied it.
export function statTabs(container,info){
 container.querySelectorAll('.gi-stat-nav,.gi-portfolio').forEach(n=>n.remove());
 const entries=Array.from(container.children);
 if(info.invest){
  const report=document.createElement('div');
  report.className='gi-portfolio';report.dataset.group='GDInvest';
  report.innerHTML='<dt>'+gdText('Investment portfolio','gold')+'</dt><dd>'+portfolioMarkup(info.invest)+'</dd>';
  container.append(report);entries.push(report);
 }
 const groups=['Overview','Economy','GDInvest','Mini Games','Army'].filter(name=>entries.some(n=>(n.dataset.group||'Overview')===name));
 if(groups.length<2)return;
 const nav=document.createElement('div');
 nav.className='gi-stat-nav profile-showcase-nav';nav.setAttribute('role','group');nav.setAttribute('aria-label','Player statistics');
 nav.innerHTML=groups.map(name=>`<button type="button" class="outline" data-group="${name}">${gdText(name)}</button>`).join('');
 function show(name){
  for(const e of entries)e.hidden=(e.dataset.group||'Overview')!==name;
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.group===name));
 }
 nav.onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.group)};
 container.prepend(nav);show('Overview');
}
