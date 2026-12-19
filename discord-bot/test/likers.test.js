import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {Collection} from 'discord.js';
import {PNG} from 'pngjs';
import {gdkCommand} from '../commands.js';
import {games,roleStore,syncLikers,pickGames,pickerId} from '../liker-roles.js';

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
  const run=values=>pickGames({guild,values,user:{id:'member'},isStringSelectMenu:()=>!!values,
    deferUpdate:async()=>{},deferReply:async()=>{},editReply:async payload=>payload},'https://geodashkingdom.com/#gacha/mine');
  return {db,guild,store,run,writes,held,cache};
}
test('guild restart preserves IDs, command renders the game list and updates only chosen roles',async()=>{
  const {db,guild,store,cache,run,writes,held}=fixture();
  assert.ok(gdkCommand.options.some(x=>x.name==='roles'));
  await syncLikers(guild,store);
  assert.equal(cache.size,12);
  await syncLikers(guild,roleStore(db));
  assert.equal(cache.size,12);
  const panel=await run();
  const select=panel.components[0].toJSON().components[0];
  assert.equal(select.custom_id,pickerId);
  assert.equal(select.min_values,0);
  assert.equal(select.max_values,games.length);
  assert.equal(panel.components[1].toJSON().components[0].url,'https://geodashkingdom.com/#battle/arcade');
  await run(['chess','wordle']);
  await run(['wordle']);
  await run(['wordle']);
  assert.deepEqual(writes,['+2','+3','-2']);
  const reopened=await run();
  assert.equal(reopened.components[0].toJSON().components[0].options[2].default,true);
  await run([]);
  assert.deepEqual([...held.keys()],['v','staff']);
  db.close();
});
test('rejects impostor, privileged, overwritten and unknown roles, and unverified members',async()=>{
  const {db,guild,store,cache,run,writes,held}=fixture();
  guild.features=[];
  cache.set('other',{name:'Chess Liker',editable:true,permissions:{bitfield:0n}});
  await syncLikers(guild,store);
  cache.get('2').permissions.bitfield=8n;
  guild.channels.cache.set('private',{permissionOverwrites:{cache:new Map([['3',{}]])}});
  for(const id of ['chess','wordle','minesweeper','admin']){
    await assert.rejects(run(['army',id]),/list has changed/);
  }
  held.set('u',{name:'unverified'});
  assert.match((await run(['army'])).content,/Verify/);
  assert.deepEqual(writes,[]);
  db.close();
});
