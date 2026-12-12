const source=(url,name)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+'</a>';

export function gameCreditsAndTerms(){
 return `<div class="game-credits-copy">
 <p>GD Kingdom is an unofficial Geometry Dash fan project by <strong>Groksy</strong>.</p>
 <section><h3>Geometry Dash</h3><p>Thank you to ${source('https://www.robtopgames.com/','RobTop Games and Robert Topala')} for creating Geometry Dash and the original icons, sprites, sounds, and visual style that give GD Kingdom its look.</p></section>
 <section><h3>Levels and artwork</h3><p>Thanks to the Geometry Dash level creators and players whose levels and gameplay appear throughout the site. Level creators are named on their cards. Thanks to Krintop for the Demons in Between faces, ${source('https://levelthumbs.prevter.me/','Prevter’s Level Thumbnails')} for level captures, ${source('https://github.com/jozsefsallai/GDBrowser','GD Browser contributors')} for making game imagery available, and Bagel &amp; Co. for the Pusab typeface.</p></section>
 <section><h3>Music and sound</h3><p>Featured artists include Waterflame, Dimrain47, Rukkus, NightHawk22, LemKuuja, Schtiffles, Tanger, Step, Detious, and ${source('https://www.newgrounds.com/audio/listen/574484','F-777 (Sonic Blaster)')}. Saw Run features Sonic Blaster. Both puzzles use Sunlit Café and Minesweeper uses the Placeflag effect. Pack and reveal effects also use sounds from ${source('https://mixkit.co/','Mixkit')} and ${source('https://pixabay.com/sound-effects/','Pixabay creators')}.</p></section>
 <section><h3>GDKrillion</h3><p>Jump effects from the supplied Ninja Jump, Retro Game Jump, Game Jump Pad, Cartoon Boing and Cartoon Jump recordings. The trivia catalog uses the same level data as the cards.</p></section>
 <section><h3>Community data and models</h3><p>Level data and difficulty rankings draw on ${source('https://history.geometrydash.eu/','GDHistory')}, ${source('https://aredl.net/','AREDL')}, and ${source('https://gdladder.com/','GD Demon Ladder')}. Training art adapts ${source('https://sketchfab.com/3d-models/geometry-dash-spike-cc3c302fe62248bf9084045f930c4e9e','Bloxitoo’s Geometry Dash Spike')} and ${source('https://sketchfab.com/3d-models/geometry-dash-blocks-0102c61cf0314663a8f3b76cae3eafa0','Khalfanel’s Geometry Dash Blocks')} under ${source('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}.</p></section>
 <aside class="creator-contact"><h3>Creator requests</h3><p><em>Are you a creator who wants your music, level, or assets removed? Reach out via ${source('https://discord.gg/j8wr2JjGQb','Discord')}(Groksy) or email(<a href="mailto:hongjinmog4@gmail.com">hongjinmog4@gmail.com</a>) and I will take them down right away!</em></p></aside>
 <section class="game-terms-copy">
 <h3>Terms of Play</h3>
 <section><h4>One account per person</h4><p>Play on your own account. Alternate accounts and account sharing are prohibited. Opening another account to claim extra rewards, move items, or bypass a ban or cooldown also breaks this rule.</p></section>
 <section><h4>Trade only in GD Kingdom</h4><p>Use only the in-game Trading feature and GDKrillion’s optional card matches to exchange cards. Wagered cards have no cash value. Everyone must agree before play. On a win the winner keeps every wagered card. Leaving the page does not cancel a match. During a wager, other players can see your focus changes and can void it after four losses of focus. Buying or selling accounts, cards, currencies, or other game items for money, gift cards, crypto, or anything of value outside the game is prohibited. Do not use third-party marketplaces, bots, brokers, or middlemen to arrange or carry out trades. Game items cannot be redeemed for cash.</p></section>
 <section><h4>Play fair</h4><p>Do not cheat, use bots or macros for an unfair advantage, exploit bugs, duplicate items, farm rewards through arranged trades, or manipulate matches or rankings. Report bugs you find to Groksy through the ${source('https://discord.gg/j8wr2JjGQb','GD Kingdom Discord')}.</p></section>
 <section><h4>Respect other players</h4><p>Scamming, impersonation, harassment, and spam are prohibited. Never ask other players for passwords, login codes, or account access.</p></section>
 <section><h4>Moderation</h4><p>Breaking these rules may lead to the removal of unfairly obtained items or rewards, or to an account restriction or suspension.</p></section>
 </section>
 </div>`;
}

export function publicCreditsPage(){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><title>Credits &amp; Terms · GD Kingdom</title>
 <style>body{margin:0;background:#14111c;color:#fff4dd;font:1rem/1.55 system-ui,sans-serif;padding:24px 12px}main{max-width:40rem;margin:auto;background:#754323;border:5px solid #95d638;border-radius:12px;padding:clamp(14px,4vw,34px)}h1,h3,h4{line-height:1.14;margin:.8em 0 .3em}p{margin:.4em 0 .85em}a{color:#bff9ff;overflow-wrap:anywhere}a:focus-visible{outline:2px solid white;outline-offset:3px}.creator-contact{background:#38251d;padding:12px;border-radius:6px}.creator-contact h3{margin-top:0}.game-terms-copy{margin-top:1.25rem;border-top:1px solid #ffd78988}.game-terms-copy h3{font-size:1.4rem}.game-terms-copy h4{color:#ffe3a2}.home{display:inline-block;margin-bottom:8px}</style></head>
 <body><main><a class="home" href="/">Back to GD Kingdom</a><h1>GD Kingdom Credits &amp; Terms</h1>${gameCreditsAndTerms()}</main></body></html>`;
}
