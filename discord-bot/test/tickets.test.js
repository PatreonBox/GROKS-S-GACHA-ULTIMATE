import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { ChannelType, Collection, Embed, MessageType, PermissionFlagsBits as P, PermissionsBitField, RESTJSONErrorCodes } from 'discord.js';
import { gdkModCommand, runGdkModCommand } from '../commands.js';
import { cancelCloseId, confirmCloseId, openTicketId, roomTopic } from '../ticket-panel.js';
import { TicketStore, ticketLifetime } from '../ticket-store.js';
import { SupportTickets, ticketButton } from '../tickets.js';

function server(t) {
  let time = 1800000000000;
  let sequence = 1000;
  const db = new DatabaseSync(':memory:');
  const store = new TicketStore(db);
  const guild = { id: '100', ownerId: 'owner', available: true, client: { user: { id: 'bot' }, isReady: () => true } };
  const roles = new Collection();
  for (const [id, name] of [['100', '@everyone'], ['mod', 'Moderator'], ['head', 'Head-Admin'], ['boost', 'GDK Booster']]) {
    roles.set(id, { id, name, guild, managed: false, permissions: new PermissionsBitField() });
  }
  guild.roles = { cache: roles, fetch: async () => roles };
  const members = new Map();
  for (const [id, role] of [['alice', 'boost'], ['bob', '100'], ['staff', 'mod'], ['head', 'head'], ['owner', '100']]) {
    members.set(id, { id, guild, permissions: new PermissionsBitField(), roles: { cache: new Collection([[role, roles.get(role)]]) } });
  }
  guild.members = { me: { id: 'bot', permissions: new PermissionsBitField(PermissionsBitField.All) }, fetch: async ({ user }) => members.get(user) };
  const channels = new Collection();
  function makeChannel(options) {
    const id = String(++sequence);
    const history = new Collection();
    const c = {
      ...options, id, guild, guildId: guild.id, parentId: options.parent, history, canRead: true,
      permissionOverwrites: { cache: new Collection((options.permissionOverwrites ?? []).map((o) =>
        [o.id, { ...o, allow: new PermissionsBitField(o.allow), deny: new PermissionsBitField(o.deny) }])) },
      permissionsFor: () => new PermissionsBitField(c.canRead ? PermissionsBitField.All : P.ViewChannel),
      delete: async () => { channels.delete(id); },
    };
    function message(data = {}, author = { id: 'bot', bot: true }, createdTimestamp = time) {
      const mid = String(++sequence);
      const m = {
        id: mid, url: 'https://discord.com/channels/100/' + id + '/' + mid,
        author, createdTimestamp, channelId: id, guildId: guild.id, type: MessageType.Default, client: guild.client,
        attachments: new Collection(), pinnable: true, pinned: false,
        pin: async () => { m.pinned = true; },
        edit: async (payload) => {
          m.embeds = (payload.embeds ?? []).map((e) => new Embed(e.toJSON()));
          m.components = payload.components ?? [];
          return m;
        },
      };
      m.edit(data);
      history.set(mid, m);
      return m;
    }
    c.send = async (data) => message(data);
    c.human = (id, extras) => Object.assign(message({}, { id, bot: false }), extras);
    c.messages = {
      fetch: async ({ before, limit }) => new Collection([...history].reverse().filter(([key]) => !before || Number(key) < Number(before)).slice(0, limit)),
      edit: async (mid, data) => {
        if (!history.has(mid)) throw Object.assign(Error(), { code: RESTJSONErrorCodes.UnknownMessage });
        return history.get(mid).edit(data);
      },
    };
    channels.set(id, c);
    return c;
  }
  guild.channels = { cache: channels, create: async (options) => makeChannel(options), fetch: async (id) => {
    if (!id) return channels;
    if (channels.has(id)) return channels.get(id);
    throw Object.assign(Error(), { code: RESTJSONErrorCodes.UnknownChannel });
  } };
  const support = makeChannel({ type: ChannelType.GuildCategory, name: 'support 🎟' });
  const entrance = makeChannel({ type: ChannelType.GuildText, name: 'tickets', parent: support.id });
  const service = new SupportTickets(store, () => time);
  service.guild = guild;
  t.after(() => db.close());
  function interaction(person, channel = entrance, customId = openTicketId) {
    const i = { guild, channel, channelId: channel.id, user: { id: person }, member: members.get(person),
      message: { id: store.panel.get(guild.id)?.message_id }, customId,
      options: { getSubcommand: () => 'close-ticket' },
      reply: async (v) => { i.result = v; }, editReply: async (v) => { i.result = v; },
      deferUpdate: async () => {}, deferReply: async (options) => { i.flags = options.flags; },
    };
    return i;
  }
  async function open(person = 'alice') {
    const i = interaction(person);
    await ticketButton(i, service);
    const ticket = store.byOwner.get(guild.id, person);
    return { i, ticket, room: ticket && channels.get(ticket.channel_id) };
  }
  return { service, guild, members, channels, entrance, interaction, open, store, advance: (ms) => { time += ms; }, now: () => time };
}

test('existing support entrance, reusable panel, private category and private rooms', async (t) => {
  const s = server(t);
  await s.service.tick();
  s.service.entranceReady = false;
  s.advance(60_000);
  await s.service.tick();
  assert.equal(s.entrance.history.size, 1);
  assert.equal(s.channels.filter((c) => c.name === 'Tickets').size, 1);
  const panel = s.store.panel.get(s.guild.id);
  assert.equal(panel.channel_id, s.entrance.id);
  assert.ok(s.channels.get(panel.category_id).permissionOverwrites.cache.get('100').deny.has(P.ViewChannel));
  const attempts = await Promise.all([s.open(), s.open(), s.open('bob')]);
  const { ticket, room } = attempts[0];
  assert.equal(s.channels.filter((c) => c.parentId === panel.category_id).size, 2);
  assert.equal(room.permissionOverwrites.cache.get('alice').allow.has(P.ViewChannel | P.SendMessages), true);
  assert.equal(room.permissionOverwrites.cache.get('100').deny.has(P.ViewChannel), true);
  for (const role of ['head', 'mod', 'bot']) assert.ok(room.permissionOverwrites.cache.get(role).allow.has(P.ViewChannel));
  for (const role of ['bob', 'boost']) assert.equal(room.permissionOverwrites.cache.has(role), false);
  assert.ok(room.history.get(ticket.message_id).pinned);
  assert.equal(room.history.get(ticket.message_id).components.length, 0);
  assert.match((await s.open()).i.result, new RegExp(room.id));
  assert.equal(s.store.byOwner.get(s.guild.id, 'alice').id, ticket.id);
});

test('member and staff replies update the visible deadline, automated messages do not extend it', async (t) => {
  const s = server(t);
  await s.service.tick();
  const { ticket, room } = await s.open();
  s.advance(ticketLifetime - 1000);
  s.service.onMessage(room.human('alice'));
  s.advance(2000);
  s.service.onMessage(room.human('staff'));
  const latest = s.now();
  s.advance(1000);
  s.service.onMessage(room.human('hook', { webhookId: 'w' }));
  s.service.onMessage(await room.send({}));
  await s.service.tick();
  const updated = s.store.byId.get(ticket.id);
  assert.equal(updated.last_activity, latest);
  assert.equal(updated.displayed_activity, latest);
  assert.match(room.history.get(updated.message_id).embeds[0].fields[0].value,
    new RegExp('<t:' + Math.floor((latest + ticketLifetime) / 1000) + ':R>'));
  s.advance(ticketLifetime - 1001);
  await s.service.tick();
  assert.ok(s.channels.has(room.id));
  s.advance(1);
  await s.service.tick();
  assert.equal(s.channels.has(room.id), false);
  assert.equal(s.store.byId.get(ticket.id), undefined);
  assert.notEqual((await s.open()).room.id, room.id);
});

test('restart discovers offline replies past a page of bot messages and never expires unreadable history', async (t) => {
  const s = server(t);
  await s.service.tick();
  const { ticket, room } = await s.open();
  s.advance(ticketLifetime - 2000);
  room.human('staff');
  for (let n = 0; n < 110; n++) await room.send({});
  s.advance(3000);
  const restarted = new SupportTickets(s.store, s.now);
  restarted.guild = s.guild;
  restarted.fullSync = true;
  await restarted.tick();
  assert.equal(s.store.byId.get(ticket.id).last_activity, s.now() - 3000);
  s.advance(ticketLifetime);
  room.canRead = false;
  await restarted.tick();
  assert.ok(s.channels.has(room.id));
  room.canRead = true;
  await restarted.tick();
  assert.equal(s.channels.has(room.id), false);
});

test('only current staff can confirm, only in the target ticket, and cancellation or expiry keeps it open', async (t) => {
  const s = server(t);
  await s.service.tick();
  const { room } = await s.open();
  const other = (await s.open('bob')).room;
  const user = s.interaction('alice', room);
  await runGdkModCommand(user, s.service);
  assert.match(user.result, /Only moderators/);
  assert.ok(gdkModCommand.options.some((c) => c.name === 'close-ticket'));
  const staff = s.interaction('staff', room);
  await runGdkModCommand(staff, s.service);
  const buttons = staff.result.components[0].toJSON().components;
  const confirm = buttons[0].custom_id;
  assert.ok(confirm.startsWith(confirmCloseId));
  assert.ok(buttons[1].custom_id.startsWith(cancelCloseId));
  for (const denied of [s.interaction('alice', room, confirm), s.interaction('staff', other, confirm)]) {
    await ticketButton(denied, s.service);
    assert.ok(s.channels.has(room.id) && s.channels.has(other.id));
  }
  await ticketButton(s.interaction('staff', room, buttons[1].custom_id), s.service);
  assert.ok(s.channels.has(room.id));
  s.members.get('staff').roles.cache.clear();
  await ticketButton(s.interaction('staff', room, confirm), s.service);
  assert.ok(s.channels.has(room.id));
  const head = s.interaction('head', room);
  await runGdkModCommand(head, s.service);
  const expired = head.result.components[0].toJSON().components[0].custom_id;
  s.advance(61_000);
  await ticketButton(s.interaction('head', room, expired), s.service);
  assert.ok(s.channels.has(room.id));
  await runGdkModCommand(head, s.service);
  await ticketButton(s.interaction('head', room, head.result.components[0].toJSON().components[0].custom_id), s.service);
  assert.equal(s.channels.has(room.id), false);
  assert.ok(s.channels.has(other.id));
});

test('a failed create is recoverable, and an uncertain create is adopted only with matching private overwrites', async (t) => {
  const s = server(t);
  await s.service.tick();
  const original = s.guild.channels.create;
  s.guild.channels.create = async () => { throw Object.assign(Error('denied'), { status: 403 }); };
  await assert.rejects(s.open(), /denied/);
  assert.equal(s.store.byOwner.get(s.guild.id, 'alice'), undefined);
  s.guild.channels.create = async (options) => { await original(options); throw Error('connection lost'); };
  await assert.rejects(s.open(), /connection lost/);
  const reserved = s.store.byOwner.get(s.guild.id, 'alice');
  assert.equal(reserved.channel_id, null);
  const fake = await original({ name: 'unrelated', type: ChannelType.GuildText, topic: roomTopic(reserved), parent: reserved.category_id });
  s.advance(121_000);
  s.guild.channels.create = original;
  await s.service.tick();
  await s.service.tick();
  const recovered = s.store.byOwner.get(s.guild.id, 'alice');
  assert.ok(recovered.message_id);
  assert.notEqual(recovered.channel_id, fake.id);
  const room = s.channels.get(recovered.channel_id);
  s.channels.delete(room.id);
  assert.notEqual((await s.open()).room.id, room.id);
  assert.ok(s.channels.has(fake.id));
});
