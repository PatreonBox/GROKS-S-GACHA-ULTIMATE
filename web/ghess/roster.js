// Ratings are design targets. Each profile has its own search horizon,
// error frequency, clock budget and small positional preferences.
export const creators={
 doggie:{level:'Doggie',rating:400,depth:1,slip:.34,noise:105,time:70,favorite:'p'},
 trick:{level:'TrickGMD',rating:800,depth:2,slip:.205,noise:75,time:150,favorite:'b'},
 conix:{level:'Conix',rating:850,depth:2,slip:.17,noise:61,time:185,favorite:'r'},
 zoink:{level:'Zoink',rating:900,depth:3,slip:.145,noise:50,time:220,favorite:'n'},
 colon:{level:'GD Colon',rating:1100,depth:3,slip:.09,noise:30,time:310,favorite:'b'},
 creatorgoal:{level:'xCreatorGoal',rating:1500,depth:5,slip:.04,noise:12,time:705,favorite:'n'},
 groks:{level:'Groks',rating:2500,depth:20,slip:0,noise:0,time:1800,favorite:'n'}
};
export const isCreator=id=>typeof id==='string'&&Object.hasOwn(creators,id);
export function lineup(standard){
 return {...standard,...creators};
}
export function portrait(id,bot){
 if(id==='groks')return '/ghess/grades/groks.webp';
 return isCreator(id)?id==='trick'?'/cube-faces/kit-232.webp':'/ghess/play/'+id+'.webp':'/assets/faces/'+bot.art+'.webp';
}

// Put the trim on its own layer so switching a cube palette leaves it in color.
export function portraitIcon(id,bot,url){
 const image='<img alt="" '+(id==='trick'?'data-trick ':'')+'src="'+(url||portrait(id,bot))+'">';
 return isCreator(id)?'<i class="gh-coach-portrait">'+image+'</i>':image;
}

export function opponentGrid(all,active,shelf,icon=portraitIcon){
 const coach=isCreator(active);
 const list=Object.entries(all).filter(([id])=>isCreator(id)===coach);
 return '<div class="'+(shelf?'arcade-difficulties':'gh-switch')+' gh-bots '+(coach?'gh-coaches':'gh-tiers')+'" role="group" aria-label="'+(coach?'Choose a coach':'Choose a bot')+'">'+list.map(([id,b])=>{
  const rating=coach?b.rating+' Elo':b.range.join('–');
  const choose=shelf?'class="outline" data-arcade-difficulty="'+id+'"':'data-setting="difficulty" data-choice="'+id+'"';
  return '<button type="button" '+choose+' aria-pressed="'+(active===id)+'" aria-label="'+b.level+' '+rating+'">'+
   icon(id,b)+'<span><strong>'+b.level+'</strong><small>'+rating+'</small></span></button>';
 }).join('')+'</div>';
}
