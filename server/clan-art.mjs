import {reject} from './game-http.mjs';
import {clanIcons,iconGems,frames,frameGems,frameKeys,bannerGems} from '../web/clan-frames.js';

// Only accept the single baseline JPEG emitted by the cropper, without arbitrary
// metadata, external URLs, trailing frames or a user-supplied media type.
function jpeg(value){
 const invalid=()=>reject('Choose a static JPEG, PNG or WebP banner. GIFs are not supported.');
 if(typeof value!=='string'||value.length>220000||!/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value))invalid();
 let raw;
 try{raw=atob(value)}catch{invalid()}
 const b=Uint8Array.from(raw,c=>c.charCodeAt(0)),word=i=>b[i]*256+b[i+1];
 if(word(0)!==0xffd8||word(b.length-2)!==0xffd9)invalid();
 // Browsers may insert an ICC color profile or EXIF when encoding canvas
 // pixels. Strip all APP metadata rather than storing it with the banner.
 const out=new Uint8Array(b.length);
 out.set(b.subarray(0,2));
 let at=2,frame=false,quant=false,huffman=false;
 for(let i=2;i<b.length-2;){
  if(b[i++]!==255)invalid();
  const type=b[i++],length=word(i);
  if(!(length>=2&&i+length<b.length))invalid();
  if(type===0xc0){
   if(frame||length!==17||b[i+2]!==8||word(i+3)!==192||word(i+5)!==960||b[i+7]!==3)invalid();
   frame=true;
  }else if(type===0xdb)quant=true;
  else if(type===0xc4)huffman=true;
  else if(type===0xda){
   if(!frame||!quant||!huffman||i+length>=b.length-2)invalid();
   for(let j=i+length;j<b.length-2;j++)if(b[j]===255&&b[++j]!==0)invalid();
   out.set(b.subarray(i-2),at);
   return out.slice(0,at+b.length-i+2);
  }else if(type>=0xe0&&type<=0xef){
   i+=length;
   continue;
  }else invalid();
  out.set(b.subarray(i-2,i+length),at);
  at+=length+2;
  i+=length;
 }
 invalid();
}
export function designFor(sql,id,full){
 const row=sql.prepare('SELECT * FROM game_clan_designs WHERE clan=?').get(id);
 if(!row)return full?{revision:0,owned:[]}:{};
 const {owned,image,custom,...style}=JSON.parse(row.design);
 return {...style,...(custom?{image}:{}),...(full?{owned,saved:image,revision:row.revision}:{})};
}
export function customize(sql,clan,body,charge,now,owner){
 const row=sql.prepare('SELECT * FROM game_clan_designs WHERE clan=?').get(clan);
 if(body.revision!==(row?.revision??0))reject('Design changed. Refresh the clan before saving.',409);
 const config=row?JSON.parse(row.design):{owned:[]};
 const {frame,from,to,custom,upload,icon=config.icon||'shield'}=body;
 const changeIcon=icon!==(config.icon||'shield');
 if(changeIcon&&!owner)reject('Only the owner can change the clan icon.',403);
 if(!clanIcons.some(([key])=>key===icon))reject('Select a clan icon.');
 if((frame!==''&&!frames.some(([k])=>k===frame))||![from,to].every(v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)))
  reject('Choose a valid frame and gradient.');
 if(!changeIcon&&upload==null&&frame===config.frame&&config.from===from&&config.to===to&&!!custom===!!config.custom)
  reject('This style is already equipped.',409);
 const buy=!!frame&&!config.owned.includes(frame);
 if(upload!=null){
  if(!custom||body.rules!==true)reject('Confirm the clan banner rules.');
  const bytes=jpeg(upload);
  config.image=crypto.randomUUID();
  sql.prepare('INSERT INTO game_clan_images VALUES(?,?,?,?)').run(config.image,clan,bytes,now);
  sql.prepare('DELETE FROM game_clan_images WHERE clan=? AND id<>? AND id NOT IN (SELECT image FROM game_clan_reports)').run(clan,config.image);
 }
 if(custom&&!config.image)reject('Select an image first.');
 const gems=(changeIcon?iconGems:0)+(buy?frameGems:0)+(upload!=null?bannerGems:0),keys=buy?frameKeys:0;
 if(body.gems!==gems||body.keys!==keys)reject('Review the cost before saving.',409);
 if(gems||keys)charge(gems,keys);
 if(buy)config.owned.push(frame);
 Object.assign(config,{from,to,custom:!!custom,frame,icon});
 sql.prepare('INSERT OR REPLACE INTO game_clan_designs VALUES(?,?,?)').run(clan,JSON.stringify(config),body.revision+1);
 return changeIcon;
}
export function bannerResponse(sql,image,owner,admin){
 const row=sql.prepare(`SELECT i.clan,i.jpeg,c.settings,p.player_id player FROM game_clan_images i
  JOIN game_clans c ON c.id=i.clan JOIN game_profiles p ON p.owner=? WHERE i.id=?`).get(owner,image);
 if(!row)reject('Banner unavailable.',404);
 const member=sql.prepare('SELECT 1 FROM game_clan_members WHERE clan=? AND player=?').get(row.clan,row.player);
 if(!admin&&!member&&(designFor(sql,row.clan,false).image!==image||
  JSON.parse(row.settings).visibility==='private'&&!sql.prepare('SELECT 1 FROM game_clan_invites WHERE clan=? AND player=? AND expires>?').get(row.clan,row.player,Date.now())))
  reject('Banner unavailable.',404);
 return new Response(row.jpeg,{headers:{'Content-Type':'image/jpeg','Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'}});
}
export function reportBanner(sql,id,image,now){
 const row=sql.prepare('SELECT clan FROM game_clan_images WHERE id=?').get(image);
 if(!row||designFor(sql,row.clan,false).image!==image)reject('This image is no longer active.',409);
 sql.prepare('INSERT OR IGNORE INTO game_clan_reports VALUES(?,?,?)').run(image,id,now);
}
export function reports(sql){
 return sql.prepare(`SELECT i.id image,c.id clan,c.name,count(*) flags FROM game_clan_reports r
  JOIN game_clan_images i ON i.id=r.image JOIN game_clans c ON c.id=i.clan
  GROUP BY i.id ORDER BY min(r.sent) LIMIT 50`).all();
}
