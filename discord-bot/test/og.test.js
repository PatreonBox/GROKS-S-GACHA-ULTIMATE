import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { Collection } from 'discord.js';
import { ogStore, syncOG } from '../og.js';
import { games } from '../liker-roles.js';
import { guidePages } from '../role-requirements.js';

function fixture() {
  const role = { id: 'original', name: 'OG', editable: true, permissions: {bitfield:0n}, comparePositionTo:()=>0 };
  const guild = {id:'kingdom', roles:{cache:new Collection([[role.id,role]])}, channels:{cache:new Collection()}};
  const db = new DatabaseSync(':memory:');
  const store = ogStore(db);
  const votes = [];
  function create(i) {
    const cache = new Set();
    return {id:String(i), user:{bot:false}, joinedTimestamp:i, roles:{cache, add: async id=>{votes.push(i);cache.add(id);}}};
  }
  return {role,guild,db,store,votes,create};
}

test('oldest 200 people, including unverified, never take two slots or release one',async()=>{
  const {role,guild,db,store,votes,create} = fixture();
  const people = Array.from({length:201},(_,i)=>create(i+1));
  const bot = create(0); bot.user.bot = true;
  people[0].roles.cache.add(role.id);
  people[1].pending = true;
  const r = await syncOG(guild,store,[bot,...people.slice().reverse()]);
  assert.deepEqual([r.slots,r.pending,r.held,r.added],[200,1,1,198]);
  assert(!votes.includes(201) && !votes.includes(0));
  const restart = ogStore(db);
  people[1].pending = false;
  const next = await syncOG(guild,restart,people.slice(1));
  assert.equal(next.added,1);
  assert.equal(votes.at(-1),2);
  assert.equal((await syncOG(guild,restart,[create(1),create(202)])).added,1);
  assert.equal(votes.at(-1),1);
  assert.match(guidePages(guild,store).join(''), /Closed/);
});
test('retry failed role grants, preserve other roles and block unsafe role changes',async()=>{
  const {guild,role,store,create} = fixture();
  const m = create(1);
  const add = m.roles.add;
  m.roles.cache.add('other');
  m.roles.add = async()=>{throw Error('temporary');};
  assert.equal((await syncOG(guild,store,[m])).failed,1);
  m.roles.add = add;
  assert.equal((await syncOG(guild,store,[m])).added,1);
  assert(m.roles.cache.has('other'));
  role.permissions.bitfield=8n;
  await assert.rejects(syncOG(guild,store,[create(2)]),/cosmetic/);
});
test('guide lists live badges, automatic OG and chat XP',()=>{
  const {role,guild,store} = fixture();
  for (const name of [...games.map(g=>g.name),'verified','Level 5']) guild.roles.cache.set(name,{...role,id:name,name});
  const body = guidePages(guild,store).join('');
  for (const g of games) assert(body.includes('<@&'+g.name+'>'));
  assert.match(body,/first \*\*200/);assert.match(body,/verify/);assert.match(body,/XP/);
});


test('include the boost role, official profile roles, and only members’ visible badges',()=>{
  const {role,guild,store} = fixture();
  const labels = ['✨ Head Admin', 'Trial Mod', 'CC1 Winner','Community Figure','VIP+', 'Bug Hunter', 'Developer', 'Level 70 (MAX)'];
  for(const name of labels) guild.roles.cache.set(name,{...role,id:name,name});
  const boost = {...role,managed:true,id:'premium',name:'Custom boost'};
  guild.roles.premiumSubscriberRole = boost;
  guild.roles.cache.set(boost.id, boost);
  guild.roles.cache.set('bot',{...role,managed:true,id:'bot',name:'Admin'});
  const body=guidePages(guild,store).join('');
  for(const id of [...labels,boost.id])assert(body.includes('<@&'+id+'>'),id);
  assert(!body.includes('<@&bot>'));
});
