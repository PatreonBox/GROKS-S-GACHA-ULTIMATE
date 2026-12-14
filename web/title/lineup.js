// One ordered event mix for the landing page, asset gate and music library.
export const releaseMusic=[
 ['boss','Dominating Boss','/title/dominating-boss.mp3'],
 ['music/gdk-menu','GDK Menu'],
 ['music/release-universal-collapse','Universal Collapse'],
 ['music/creo-red-haze','Creo — Red Haze'],
 ['music/release-thinking-space-ii','Thinking Space II'],
 ['music/release-grief','GRIÐ_F'],
 ['music/release-network','Network'],
 ['music/isolation','NightHawk22 — Isolation'],
 ['music/release-andromeda','Andromeda'],
 ['music/release-reverie','EspiDev — Reverie'],
 ['music/release-epilogue','Creo — Epilogue'],
 ['music/release-news','News'],
 ['music/release-something-different','Derpcat — Something Different ft. Talurre'],
 ['music/release-kocmoc','Kocmoc']
].map(([id,title,src])=>({id,title,src:src||'/arcade-audio/'+id+'.mp3'}));
