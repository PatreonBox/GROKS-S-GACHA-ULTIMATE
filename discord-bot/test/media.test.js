import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { ChannelType, Collection } from 'discord.js';
import { parseFeed, parseWatch, webSub, channelId, since, topic, readPlaylist } from '../youtube.js';
import { mediaQueue, destination } from '../media-posts.js';

const after = since+90_000;
const item = { channel:channelId, id:'abc_ZYX-123', title:'GDK & Ghess @everyone', published:after };
const atom = (e=item) => '<feed><entry><yt:videoId>'+e.id+'</yt:videoId><yt:channelId>'+e.channel+
  '</yt:channelId><title>GDK &amp; Ghess @everyone</title><link rel="alternate" href="https://www.youtube.com/shorts/'+e.id+'"/>'+
  '<published>'+new Date(e.published).toISOString()+'</published><updated>2030-01-01T00:00:00Z</updated></entry></feed>';

function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const s = {db, now:after+1000, calls:[], edits:[], meta:null, history:new Collection()};
  const channel = {id:'1584438338096730214', name:'media-content', type:ChannelType.GuildText,
    permissionsFor:()=>({has:()=>true}),
    messages:{ fetch:async()=>s.history,edit:async (id,payload)=>s.edits.push([id,JSON.parse(JSON.stringify(payload))]) },
    async send(data) {
      const msg = {id:'msg', author:{id:'bot'}, ...JSON.parse(JSON.stringify(data))};
      s.calls.push(msg);
      s.history.set('msg',msg);
      if (s.lost) throw Error('Timeout');
      return msg;
    }
  };
  s.guild = {members:{me:{id:'bot'}},channels:{cache:new Collection([[channel.id,channel]])},iconURL:()=>null};
  s.start=()=>mediaQueue(db,s.guild,async()=>s.meta,()=>s.now);
  s.q=s.start();
  return s;
}

test('Atom accepts only this channel, decodes entities, rejects DTDs and uses publication time',()=>{
  assert.deepEqual(parseFeed(atom()),[{...item,short:true}]);
  assert.deepEqual(parseFeed(atom({...item,channel:'somebody else'})),[]);
  assert.deepEqual(parseFeed(atom({...item,id:'bad?query'})),[]);
  assert.throws(()=>parseFeed('<!DOCTYPE feed>'+atom()));
  assert.throws(()=>parseFeed('<feed><entry>'));
});

function uploadsPage(ids,owner=channelId) {
  const playlistId='UU'+channelId.slice(2);
  const cards=ids.map(videoId=>({lockupViewModel:{
    contentType:'LOCKUP_CONTENT_TYPE_VIDEO',contentId:videoId,
    rendererContext:{commandContext:{onTap:{innertubeCommand:{watchEndpoint:{videoId,playlistId}}}}}
  }}));
  const sections=[{itemSectionRenderer:{contents:cards}}];
  const tabs=[{tabRenderer:{content:{sectionListRenderer:{contents:sections}}}}];
  const runs=[{navigationEndpoint:{browseEndpoint:{browseId:owner}}}];
  const data={header:{playlistHeaderRenderer:{playlistId,ownerText:{runs}}},contents:{twoColumnBrowseResultsRenderer:{tabs}}};
  return '<script>var ytInitialData = '+JSON.stringify(data)+';</script>';
}

test('playlist backup validates the owner, skips old IDs and never guesses publication time',async t=>{
  const s=setup(t);
  await assert.rejects(readPlaylist(s.q.known,async()=>uploadsPage([item.id],'other')),/Unverified/);
  const ids=['mSZB6dtDcH4',item.id,'abcdefghi12','abcdefghi13','abcdefghi14'];
  const checked=[];
  const result=await readPlaylist(s.q.known,async()=>uploadsPage(ids),async id=>{
    checked.push(id);
    if(id===ids[1]) return {...item,published:since};
    if(id===ids[2]) return {hidden:true};
    if(id===ids[3]) return {title:'missing date'};
    throw Error('Unavailable');
  });
  assert.deepEqual(checked,ids.slice(1));
  assert.deepEqual(result,{entries:[],total:5,pending:2});
});

test('playlist, signed push and feed overlap without sending twice',async t=>{
  const s=setup(t);
  const page=async()=>uploadsPage(['mSZB6dtDcH4',item.id,item.id]);
  const first=await readPlaylist(s.q.known,page,async()=>({...item,state:'short'}));
  assert.deepEqual(first.entries,[{...item,short:true}]);
  s.q.ingest(first.entries);
  s.q.ingest(parseFeed(atom()));
  const second=await readPlaylist(s.q.known,page,async()=>item);
  assert.deepEqual(second,{entries:[],total:2,pending:0});
  await s.q.flush();
  assert.equal(s.calls.length,1);
});

test('never backfill, even for a title edit or an old premiere whose date is changed',async t=>{
  const s=setup(t);
  for (const published of [since-1,since]) s.q.ingest(parseFeed(atom({...item,published})));
  for (const id of ['mSZB6dtDcH4','ySFlZAxTQSA','56WgLjfjq2k','jaf08gMKcKg','g2MZRZFywVE']) {
    s.q.ingest([{...item,id}]);
  }
  s.q.ingest([{...item,channel:'wrong'}]);
  await s.q.flush();
  assert.equal(s.calls.length,0);
  assert.equal(s.db.prepare('SELECT count(*) AS n FROM posts').get().n,0);
});

test('new Short posted once without pings, even on retry, title change and restart',async t=>{
  const s=setup(t);
  const news=parseFeed(atom());
  s.q.ingest(news);
  await Promise.all([s.q.flush(),s.q.flush()]);
  const q2=s.start();
  q2.ingest([{...item,title:'new title'}]);
  await q2.flush();
  assert.equal(s.calls.length,1);
  const sent=s.calls[0];
  assert.match(sent.embeds[0].author.name,/Short/);
  assert.deepEqual(sent.allowedMentions.parse,[]);
  assert.equal(sent.components[0].components[0].url,'https://www.youtube.com/watch?v='+item.id);
  assert.equal(sent.enforceNonce,true);
  assert.equal(sent.nonce,'gdk-yt-'+item.id);
});

test('premiere schedule, live and replay use one existing post, not three notifications',async t=>{
  const s=setup(t);
  const start=Math.floor(s.now/1000)+3600;
  s.meta={state:'upcoming',kind:'premiere',start};
  s.q.ingest([item]);
  await s.q.flush();
  assert.match(s.calls[0].embeds[0].description,new RegExp('<t:'+start+':R>'));
  const restart=s.start();
  s.now+=3600_000;
  s.meta={state:'live',kind:'premiere'};
  await restart.flush();
  assert.match(s.edits[0][1].embeds[0].author.name,/Premiering/);
  s.now+=61_000;
  s.meta={state:'video'};
  await restart.flush();
  assert.equal(s.calls.length,1);
  assert.deepEqual(s.edits.map(e=>e[0]),['msg','msg']);
  assert.equal(s.edits[1][1].embeds[0].description,undefined);
});

test('lost Discord acknowledgement reconciles against bot history on restart',async t=>{
  const s=setup(t);
  s.lost=true;
  s.q.ingest([item]);
  await s.q.flush();
  s.now+=20_000;
  await s.start().flush();
  assert.equal(s.db.prepare('SELECT message FROM posts').get().message,'msg');
  assert.equal(s.calls.length,1);
});

test('missing, ambiguous or unauthorized channel cannot send elsewhere',async t=>{
  const s=setup(t);
  const cache=s.guild.channels.cache;
  cache.set('124',{...cache.first(),id:'124'});
  assert.throws(()=>destination(s.guild));
  cache.delete('124');
  const original = cache.first().id;
  cache.first().id='999';
  assert.throws(()=>destination(s.guild),/replaced/);
  cache.first().id=original;
  cache.first().permissionsFor=()=>({has:()=>false});
  assert.throws(()=>destination(s.guild));
  s.q.ingest([item]); await s.q.flush();
  assert.equal(s.calls.length,0);
  cache.clear();
  assert.throws(()=>destination(s.guild));
});

test('watch page distinguishes a future premiere, hidden video, or wrong uploader',async t=>{
  const s=setup(t);
  const meta={publishDate:new Date(after).toISOString(),liveBroadcastDetails:{startTimestamp:'2027-02-01T12:00:00Z'}};
  const videoDetails={channelId,videoId:item.id,isUpcoming:true,title:item.title};
  const page=()=>'<script>var ytInitialPlayerResponse = '+JSON.stringify({videoDetails,microformat:{playerMicroformatRenderer:meta}})+';</script>';
  assert.equal(parseWatch(page(),item.id).state,'upcoming');
  assert.equal(parseWatch(page(),item.id).kind,'premiere');
  assert.equal(parseWatch(page(),'unrelated'),null);
  meta.isUnlisted=true;
  s.meta=parseWatch(page(),item.id);
  s.q.ingest([item]); await s.q.flush();
  assert.equal(s.calls.length,0);
});

test('WebSub checks callback path, channel, HMAC and lease, and stores the event before acknowledging',async t=>{
  const s=setup(t);
  let form;
  const post=async(_url,config)=>{form=config.body;return new Response(null,{status:202});};
  const hub=webSub(s.db,'unit.test',s.q.ingest,post);
  await hub.renew();
  const server=createServer(hub.handle);
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>server.close());
  const uri='http://127.0.0.1:'+server.address().port+new URL(form.get('hub.callback')).pathname;
  const params=new URLSearchParams({'hub.mode':'subscribe','hub.topic':topic,'hub.challenge':'expected','hub.lease_seconds':'86400'});
  assert.equal(await (await fetch(uri+'?'+params)).text(),'expected');
  params.set('hub.topic','other');
  assert.equal((await fetch(uri+'?'+params)).status,404);
  const body=atom();
  const send=signature=>fetch(uri,{method:'POST',body,headers:{'x-hub-signature':signature}});
  assert.equal((await send('sha1=01')).status,403);
  await s.q.flush();assert.equal(s.calls.length,0);
  for (const method of ['sha1','sha256']) {
    const digest=createHmac(method,form.get('hub.secret')).update(body).digest('hex');
    assert.equal((await send(method+'='+digest)).status,204);
  }
  await s.q.flush();assert.equal(s.calls.length,1);
  form=null;
  await webSub(s.db,'unit.test',s.q.ingest,post).renew();
  assert.equal(form,null);
});
