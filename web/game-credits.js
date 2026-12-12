const source=(url,name)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+'</a>';

export function gameCredits(){
 return `<div class="game-credits-copy">
 <p>GD Kingdom is an unofficial Geometry Dash fan project by <strong>Groksy</strong>.</p>
 <section><h3>Geometry Dash</h3><p>Thank you to ${source('https://www.robtopgames.com/','RobTop Games and Robert Topala')} for creating Geometry Dash and the original icons, sprites, sounds, and visual style that give GD Kingdom its look.</p></section>
 <section><h3>Levels and artwork</h3><p>Thanks to the Geometry Dash level creators and players whose levels and gameplay appear throughout the site. Level creators are named on their cards. Thanks to Krintop for the Demons in Between faces, ${source('https://levelthumbs.prevter.me/','Prevter’s Level Thumbnails')} for level captures, ${source('https://github.com/jozsefsallai/GDBrowser','GD Browser contributors')} for making game imagery available, and Bagel &amp; Co. for the Pusab typeface.</p></section>
 <section><h3>Music and sound</h3><p>Featured artists include Waterflame, Dimrain47, Rukkus, NightHawk22, LemKuuja, Schtiffles, Tanger, Step, and Detious. Track credits and source links appear in the Arcade and rare reveals. Pack and reveal effects also use sounds from ${source('https://mixkit.co/','Mixkit')} and ${source('https://pixabay.com/sound-effects/','Pixabay creators')}.</p></section>
 <section><h3>Community data and models</h3><p>Level data and difficulty rankings draw on ${source('https://history.geometrydash.eu/','GDHistory')}, ${source('https://aredl.net/','AREDL')}, and ${source('https://gdladder.com/','GD Demon Ladder')}. Training art adapts ${source('https://sketchfab.com/3d-models/geometry-dash-spike-cc3c302fe62248bf9084045f930c4e9e','Bloxitoo’s Geometry Dash Spike')} and ${source('https://sketchfab.com/3d-models/geometry-dash-blocks-0102c61cf0314663a8f3b76cae3eafa0','Khalfanel’s Geometry Dash Blocks')} under ${source('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}.</p></section>
 <aside class="creator-contact"><h3>Creator requests</h3><p><em>Are you a creator who wants your music, level, or assets removed? Reach out via ${source('https://discord.gg/j8wr2JjGQb','Discord')}(Groksy) or email(<a href="mailto:hongjinmog4@gmail.com">hongjinmog4@gmail.com</a>) and I will take them down right away!</em></p></aside>
 </div>`;
}

export function publicCreditsPage(){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><title>Credits · GD Kingdom</title>
 <style>body{margin:0;background:#14111c;color:#fff4dd;font:1rem/1.55 system-ui,sans-serif;padding:24px 12px}main{max-width:40rem;margin:auto;background:#754323;border:5px solid #95d638;border-radius:12px;padding:clamp(14px,4vw,34px)}h1,h3{line-height:1.14;margin:.8em 0 .3em}p{margin:.4em 0 .85em}a{color:#bff9ff;overflow-wrap:anywhere}a:focus-visible{outline:2px solid white;outline-offset:3px}.creator-contact{background:#38251d;padding:12px;border-radius:6px}.creator-contact h3{margin-top:0}.home{display:inline-block;margin-bottom:8px}</style></head>
 <body><main><a class="home" href="/">Back to GD Kingdom</a><h1>GD Kingdom Credits</h1>${gameCredits()}</main></body></html>`;
}
