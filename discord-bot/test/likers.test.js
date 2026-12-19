import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {ChannelType,Collection,MessageFlags,PermissionFlagsBits} from 'discord.js';
import {PNG} from 'pngjs';
import {gdkCommand} from '../commands.js';
import {games,roleStore,syncLikers,pickGames,pickerId,oldPickerId,showPickerId} from '../liker-roles.js';

import {announceLikers} from '../liker-announcement.js';

function fixture() {
  const cache=new Collection(), writes=[], held=new Collection([['v',{name:'verified'}],['staff',{name:'Owner'}]]);
  const db=new DatabaseSync(':memory:');
  const store=roleStore(db);
  const guild={id:'official',features:['ROLE_ICONS'],channels:{cache:new Collection()},roles:{
    cache, fetch:async()=>cache,create:async options=>{
      assert.deepEqual(options.permissions,[]);
      assert.equal(options.mentionable,false);
      if(guild.features.length){
        const img=PNG.sync.read(options.icon);
        assert.deepEqual([img.width,img.height,img.data[3]],[64,64,0]);
        assert.ok(options.icon.length<=256*1024);
      } else assert.equal(options.icon,undefined);
      const role={name:options.name,id:String(cache.size+1),editable:true,permissions:{bitfield:0n},icon:options.icon?'hash':null};
      cache.set(role.id,role);
      return role;
    }
  },members:{fetch:async()=>({user:{bot:false},roles:{cache:held,
    add:async id=>{writes.push('+'+id);held.set(id,cache.get(id))},
    remove:async id=>{writes.push('-'+id);held.delete(id)}
  }})}};
  const replies=[];
  const run=(values,customId=values?pickerId:showPickerId,privatePanel=false)=>pickGames({
    guild, values, customId, user:{id:'member'}, isStringSelectMenu:()=>!!values,
    message:{flags:{has:f=>privatePanel&&f===MessageFlags.Ephemeral}},
    deferUpdate:async()=>{assert.equal(privatePanel,true);replies.push('update')},
    deferReply:async opts=>{assert.equal(opts.flags,MessageFlags.Ephemeral);replies.push('private')},
    editReply:async payload=>payload,
  },'https://geodashkingdom.com/#gacha/mine');
  return {db,guild,store,run,writes,held,cache,replies};
}
const menu=panel=>panel.components[0].toJSON().components[0];

test('single choice, switch, repeat, private defaults and retained role IDs after restart',async()=>{
  const {db,guild,store,cache,run,writes,held,replies}=fixture();
  assert.ok(gdkCommand.options.some(x=>x.name==='roles'));
  await syncLikers(guild,store);
  await syncLikers(guild,roleStore(db));
  assert.equal(cache.size,12);
  const panel=await run();
  const select=menu(panel);
  assert.equal(select.custom_id,pickerId);
  assert.equal(select.min_values,1);
  assert.equal(select.max_values,1);
  assert.equal(select.options.length,12);
  assert.equal(panel.components[1].toJSON().components[0].url,'https://geodashkingdom.com/#battle/arcade');
  await run(['chess']);
  const switched=await run(['wordle'],pickerId,true);
  assert.match(switched.content,/Wordle Liker.*\nReplaced: Chess Liker/);
  await run(['wordle']);
  assert.deepEqual(replies,['private','private','update','private']);
  assert.deepEqual(writes,['+2','+3','-2']);
  assert.deepEqual([...held.keys()],['v','staff','3']);
  const reopened=await run();
  assert.deepEqual(menu(reopened).options.filter(o=>o.default).map(o=>o.value),['wordle']);
  db.close();
});
test('old multi-picks are visible before choosing one, old menus no longer write',async()=>{
  const {db,guild,store,cache,run,writes,held}=fixture();
  await syncLikers(guild,store);
  for(const id of ['1','2','12'])held.set(id,cache.get(id));
  const panel=await run();
  assert.match(panel.content,/Minesweeper Liker.*Chess Liker.*Rhythm Liker/);
  assert.equal(menu(panel).options.filter(o=>o.default).length,0);
  assert.equal(menu(await run(['chess','army'],oldPickerId,true)).max_values,1);
  for(const values of [[],['chess','wordle'],['admin']])await assert.rejects(run(values),/exactly one/);
  assert.deepEqual(writes,[]);
  await run(['chess']);
  assert.deepEqual(writes,['-1','-12']);
  assert.deepEqual([...held.keys()],['v','staff','2']);
  db.close();
});
test('rejects impostor, privileged and overwritten roles, and unverified members',async()=>{
  const {db,guild,store,cache,run,writes,held}=fixture();
  guild.features=[];
  cache.set('other',{name:'Chess Liker',editable:true,permissions:{bitfield:0n}});
  await syncLikers(guild,store);
  await assert.rejects(run(['chess']),/unavailable/);
  cache.delete('other');
  await syncLikers(guild,store);
  const wordle=cache.get(store.get(guild.id,'wordle'));
  wordle.permissions.bitfield=8n;
  await assert.rejects(run(['wordle']),/unavailable/);
  wordle.permissions.bitfield=0n;
  guild.channels.cache.set('private',{permissionOverwrites:{cache:new Map([[wordle.id,{}]])}});
  await assert.rejects(run(['wordle']),/unavailable/);
  held.set('u',{name:'unverified'});
  assert.match((await run(['army'])).content,/Verify/);
  assert.deepEqual(writes,[]);
  db.close();
});
test('failed removal rolls back the new badge and reports actual roles',async()=>{
  const {db,guild,store,cache,run,held}=fixture();
  await syncLikers(guild,store);
  held.set('2',cache.get('2'));
  const member=await guild.members.fetch();
  guild.members.fetch=async()=>member;
  const remove=member.roles.remove;
  member.roles.remove=async id=>{if(id==='2')throw Error('failed');await remove(id)};
  const result=await run(['wordle']);
  assert.match(result.content,/Chess Liker.*\n.*retry/);
  assert.deepEqual([...held.keys()],['v','staff','2']);
  db.close();
});

function announcements(guild){
  const posts=[], history=new Collection();
  guild.members.me={id:'bot'};
  guild.roles.cache.set('ping',{id:'ping',name:'Announcement Ping',mentionable:false});
  guild.roles.cache.set('other',{id:'other',name:'Sub-Announcement Ping'});
  const channel={name:'announcements',type:ChannelType.GuildAnnouncement,
    permissionsFor:()=>({has:()=>true}),messages:{fetch:async()=>history},
    send:async body=>{
      posts.push(body);
      const msg={id:'post',author:guild.members.me,components:body.components.map(r=>({components:r.components.map(c=>({customId:c.data.custom_id}))})),
        mentions:{roles:new Map([['ping',true]])},url:'mock'};
      history.set(msg.id,msg);
      return msg;
    }};
  guild.channels.cache.set('main',channel);
  return {channel,posts,history};
}
test('one announcement across concurrent starts and restarts, one scoped ping and a full public menu',async()=>{
  const {db,guild,store}=fixture();
  await syncLikers(guild,store);
  const {posts,history}=announcements(guild);
  guild.roles.cache.get('ping').name='📢・Announcement Pings';
  await Promise.all([announceLikers(guild,store),announceLikers(guild,roleStore(db))]);
  history.clear();
  await announceLikers(guild,roleStore(db));
  assert.equal(posts.length,1);
  const [body]=posts;
  assert.equal(body.content,'<@&ping>');
  assert.deepEqual(body.allowedMentions,{parse:[],roles:['ping']});
  assert.equal(body.enforceNonce,true);
  assert.equal(body.embeds[0].toJSON().image.url,'attachment://'+body.files[0].name);
  assert.equal(PNG.sync.read(body.files[0].attachment).width,1200);
  const select=menu(body);
  assert.deepEqual(select.options.map(o=>o.label),games.map(g=>g.name));
  assert.deepEqual([select.min_values,select.max_values],[1,1]);
  assert.equal(select.options.some(o=>o.default),false);
  assert.equal(body.components[1].toJSON().components[0].custom_id,showPickerId);
  db.close();
});
test('no send when ping permission missing, no re-ping if Discord lost the response',async()=>{
  const {guild,store,db}=fixture();
  await syncLikers(guild,store);
  const {channel,posts}=announcements(guild);
  channel.permissionsFor=()=>({has:p=>p!==PermissionFlagsBits.MentionEveryone});
  await assert.rejects(announceLikers(guild,store),/Announcement Ping/);
  assert.equal(posts.length,0);
  assert.equal(store.announcement(guild.id),undefined);
  channel.permissionsFor=()=>({has:()=>true});
  const send=channel.send;
  channel.send=async body=>{await send(body);throw Error('lost response')};
  await assert.rejects(announceLikers(guild,store),/lost response/);
  await announceLikers(guild,roleStore(db));
  assert.equal(posts.length,1);
  assert.equal(store.announcement(guild.id).message,'post');
  db.close();
});

test('never substitute sub-announcement or guess between two announcement ping roles',async()=>{
  const {guild,store,db,cache}=fixture();
  await syncLikers(guild,store);
  const {posts}=announcements(guild);
  cache.set('another',{id:'another',name:'Announcement Ping 🔔'});
  await assert.rejects(announceLikers(guild,store),/exactly one/);
  cache.delete('another');
  cache.delete('ping');
  await assert.rejects(announceLikers(guild,store),/exactly one/);
  assert.equal(posts.length,0);
  db.close();
});
