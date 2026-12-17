import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import {
  ChannelType, Collection, Embed, MessageFlags, MessageType, ModalSubmitFields, ModalSubmitInteraction,
  PermissionFlagsBits as P, PermissionsBitField, RESTJSONErrorCodes,
} from 'discord.js';
import { gdkModCommand, runGdkModCommand } from '../commands.js';
import { cancelCloseId, confirmCloseId, openTicketId, roomTopic } from '../ticket-panel.js';
import { TicketStore, ticketLifetime } from '../ticket-store.js';
import { SupportTickets, ticketInteraction } from '../tickets.js';

const sample = { topic: 'rewards', title: 'Missing weekly keys', description: 'I claimed my weekly quest and my key balance stayed at 20.' };
const png = readFileSync(new URL('../assets/rank-digits/0.png', import.meta.url));
function screenshot(id = '123') {
  return { id, filename: 'private-name.png', content_type: 'image/png', size: png.length,
    url: 'https://cdn.discordapp.com/ephemeral-attachments/100/' + id + '/screen.png?ex=123', ephemeral: true };
}

// Run the same component and attachment deserialization as the Discord gateway.
function formFields({ topic, title, description, images = [] }) {
  const resolved = { attachments: Object.fromEntries(images.map((file) => [file.id, file])) };
  const fields = [
    { type: 3, custom_id: 'topic', values: topic ? [topic] : [] },
    { type: 4, custom_id: 'title', value: title },
    { type: 4, custom_id: 'description', value: description },
    { type: 19, custom_id: 'images', values: images.map((file) => file.id) },
  ];
  return new ModalSubmitFields(fields.map((component, i) =>
    ModalSubmitInteraction.transformComponent({ type: 18, id: i, component }, resolved)));
}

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
          m.allowedMentions = payload.allowedMentions;
          if (payload.attachments) m.attachments.clear();
          for (const file of payload.files ?? []) m.attachments.set(file.name, file);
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
    const i = { id: String(++sequence), guild, channel, channelId: channel.id, user: { id: person }, member: members.get(person),
      message: { id: store.panel.get(guild.id)?.message_id }, customId,
      options: { getSubcommand: () => 'close-ticket' },
      isModalSubmit: () => Boolean(i.fields),
      showModal: async (form) => { assert.equal(i.flags, undefined); i.modal = form.toJSON(); },
      reply: async (v) => { i.result = v.content; i.flags = v.flags; }, editReply: async (v) => { i.result = v; },
      deferUpdate: async () => {}, deferReply: async (options) => { i.flags = options.flags; },
    };
    return i;
  }
  async function click(person = 'alice', customId = openTicketId) {
    const i = interaction(person, entrance, customId);
    await ticketInteraction(i, service);
    return i;
  }
  async function submit(person, modal, changes = {}) {
    const i = interaction(person, entrance, modal.custom_id);
    i.fields = formFields({ ...sample, ...changes });
    await ticketInteraction(i, service);
    return i;
  }
  async function open(person = 'alice', changes) {
    const first = await click(person);
    const i = first.modal ? await submit(person, first.modal, changes) : first;
    const ticket = store.byOwner.get(guild.id, person);
    return { i, ticket, room: ticket && channels.get(ticket.channel_id) };
  }
  return { service, guild, members, channels, entrance, interaction, open, click, submit, store, advance: (ms) => { time += ms; }, now: () => time };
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
  assert.match(room.history.get(updated.message_id).embeds[0].fields.at(-1).value,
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
    await ticketInteraction(denied, s.service);
    assert.ok(s.channels.has(room.id) && s.channels.has(other.id));
  }
  await ticketInteraction(s.interaction('staff', room, buttons[1].custom_id), s.service);
  assert.ok(s.channels.has(room.id));
  s.members.get('staff').roles.cache.clear();
  await ticketInteraction(s.interaction('staff', room, confirm), s.service);
  assert.ok(s.channels.has(room.id));
  const head = s.interaction('head', room);
  await runGdkModCommand(head, s.service);
  const expired = head.result.components[0].toJSON().components[0].custom_id;
  s.advance(61_000);
  await ticketInteraction(s.interaction('head', room, expired), s.service);
  assert.ok(s.channels.has(room.id));
  await runGdkModCommand(head, s.service);
  await ticketInteraction(s.interaction('head', room, head.result.components[0].toJSON().components[0].custom_id), s.service);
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
  assert.equal(room.history.get(recovered.message_id).embeds[0].description, sample.description);
  s.channels.delete(room.id);
  assert.notEqual((await s.open()).room.id, room.id);
  assert.ok(s.channels.has(fake.id));
});

test('the button shows a private form and reserves nothing until a valid submission', async (t) => {
  const s = server(t);
  await s.service.tick();
  const before = s.channels.size;
  const { modal } = await s.click();
  assert.equal(modal.title, 'GDKingdom • Private support');
  const inputs = modal.components.map((field) => field.component);
  assert.deepEqual(inputs.map((f) => [f.custom_id, f.type, f.required]), [
    ['topic', 3, true], ['title', 4, true], ['description', 4, true], ['images', 19, false],
  ]);
  assert.equal(inputs[0].options.length, 6);
  assert.equal(inputs[1].min_length, 5);
  assert.equal(inputs[2].min_length, 20);
  assert.deepEqual([inputs[3].min_values, inputs[3].max_values], [0, 3]);
  assert.equal(s.store.byOwner.get('100', 'alice'), undefined);
  assert.equal(s.channels.size, before);
  for (const invalid of [
    { topic: '' }, { topic: 'nope' }, { title: '     ' }, { title: 'help!' }, { title: 'a'.repeat(97) },
    { description: '' }, { description: 'too short' }, { description: '\u200b '.repeat(30) },
    { description: 'lol '.repeat(10) }, { description: 'help me '.repeat(5) }, { description: '🎮'.repeat(35) },
    { description: 'My chest is not opening'.repeat(100) },
  ]) {
    const i = await s.submit('alice', modal, invalid);
    assert.equal(i.flags, MessageFlags.Ephemeral);
    assert.match(i.result.content, /Ticket not opened/);
    assert.equal(s.store.byOwner.get('100', 'alice'), undefined);
    assert.equal(s.channels.size, before);
  }
  const i = await s.submit('alice', modal);
  assert.equal(i.flags, MessageFlags.Ephemeral);
  const row = s.store.byOwner.get('100', 'alice');
  assert.deepEqual(JSON.parse(row.report), sample);
  assert.equal(s.channels.size, before + 1);
  const msg = s.channels.get(row.channel_id).history.get(row.message_id);
  assert.equal(msg.embeds[0].title, sample.title);
  assert.equal(msg.embeds[0].description, sample.description);
  assert.match(msg.embeds[0].fields[0].value, /Missing items or rewards/);
  assert.equal(msg.embeds[0].fields[1].value, '<@alice>');
  assert.equal(msg.attachments.size, 0);
  assert.deepEqual(msg.allowedMentions, { parse: [] });
  assert.equal(s.entrance.history.size, 1);
  assert.ok(!JSON.stringify(s.entrance.history.first().embeds).includes(sample.title));
});

test('edit retries are private, expire and restore text and selection without resubmitting', async (t) => {
  const s = server(t);
  await s.service.tick();
  const { modal } = await s.click();
  const invalid = await s.submit('alice', modal, { description: 'Too short' });
  const edit = invalid.result.components[0].toJSON().components[0].custom_id;
  assert.match((await s.click('bob', edit)).result, /expired/);
  const retry = (await s.click('alice', edit)).modal;
  const [topic, title, description] = retry.components.map((label) => label.component);
  assert.equal(topic.options.find((option) => option.default).value, sample.topic);
  assert.equal(title.value, sample.title);
  assert.equal(description.value, 'Too short');
  assert.equal(s.store.byOwner.get('100', 'alice'), undefined);
  s.advance(601_000);
  assert.match((await s.click('alice', edit)).result, /expired/);
  const otherUser = await s.submit('bob', modal);
  assert.match(otherUser.result, /current/);
  s.store.savePanel.run('100', '1234', s.entrance.id, '9999');
  assert.match((await s.submit('alice', modal)).result, /current/);
  assert.equal(s.store.pending.all('100', 1, s.now()).length, 0);
});

test('three screenshots stay private and survive timer edits and restart recovery', async (t) => {
  const s = server(t);
  await s.service.tick();
  const getImage = t.mock.method(globalThis, 'fetch', async () => new Response(png));
  const { room, ticket } = await s.open('alice', {
    images: ['121', '122', '123'].map(screenshot), description: 'I lost keys while playing **campaign**. @everyone <@123>',
  });
  assert.equal(getImage.mock.callCount(), 3);
  const msg = room.history.get(ticket.message_id);
  assert.equal(msg.attachments.size, 3);
  assert.deepEqual(msg.attachments.get('screenshot-2.png').attachment, png);
  assert.deepEqual(msg.allowedMentions, { parse: [] });
  assert.doesNotMatch(msg.embeds[0].description, /@everyone|<@123>/);
  assert.doesNotMatch(ticket.report, /cdn\.discordapp|private-name/);
  assert.ok(room.permissionOverwrites.cache.get('bot').allow.has(P.AttachFiles));
  assert.ok(room.permissionOverwrites.cache.get('alice').allow.has(P.AttachFiles));
  s.advance(30_000);
  s.service.onMessage(room.human('staff'));
  await s.service.tick();
  assert.equal(msg.attachments.size, 3);
  s.store.displayed.run(null, null, ticket.id);
  const restarted = new SupportTickets(s.store, s.now);
  restarted.guild = s.guild;
  restarted.fullSync = true;
  await restarted.tick();
  assert.equal(s.store.byId.get(ticket.id).message_id, msg.id);
  assert.equal(msg.attachments.size, 3);
  assert.equal(msg.embeds[0].title, sample.title);
  assert.equal(s.entrance.history.first().attachments.size, 0);
});

test('bad uploads, external URLs and oversized files never create a ticket, and a retry can omit images', async (t) => {
  const s = server(t);
  await s.service.tick();
  const getImage = t.mock.method(globalThis, 'fetch', async () => new Response(Buffer.alloc(png.length)));
  const { modal } = await s.click();
  for (const images of [
    ['1','2','3','4'].map(screenshot), [{ ...screenshot(), size: 9 * 1024 * 1024 }],
    [{ ...screenshot(), url: 'https://example.com/screen.png' }], [{ ...screenshot(), filename: 'wrong.txt' }],
    [screenshot()],
  ]) {
    const i = await s.submit('alice', modal, { images });
    assert.match(i.result.content, /Ticket not opened/);
    assert.equal(s.store.byOwner.get('100', 'alice'), undefined);
  }
  assert.equal(getImage.mock.callCount(), 1);
  s.guild.members.me.permissions.remove(P.Administrator, P.AttachFiles);
  const failed = await s.submit('alice', modal, { images: [screenshot()] });
  assert.match(failed.result.content, /Attach Files/);
  const edit = failed.result.components[0].toJSON().components[0].custom_id;
  const retry = await s.click('alice', edit);
  assert.equal(retry.modal.components[2].component.value, sample.description);
  assert.match((await s.submit('alice', retry.modal)).result, /Continue in/);
  assert.equal(s.service.drafts.size, 0);
});

test('a rejected Discord upload falls back to a text report and tells the member', async (t) => {
  const s = server(t);
  await s.service.tick();
  t.mock.method(globalThis, 'fetch', async () => new Response(png));
  const original = s.guild.channels.create;
  s.guild.channels.create = async (data) => {
    const room = await original(data);
    const send = room.send;
    room.send = async (payload) => {
      if (payload.files) throw Object.assign(Error('upload failed'), { status: 413 });
      return send(payload);
    };
    return room;
  };
  const { ticket, i, room } = await s.open('alice', { images: [screenshot()] });
  assert.match(i.result, /missing screenshots/);
  assert.equal(room.history.get(ticket.message_id).embeds[0].description, sample.description);
  assert.equal(room.history.size, 1);
});

test('upgrading the store keeps pre-form tickets and their deadlines intact', (t) => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`CREATE TABLE support_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT NOT NULL, owner_id TEXT NOT NULL, category_id TEXT NOT NULL,
    channel_id TEXT UNIQUE, message_id TEXT, last_activity INTEGER NOT NULL, displayed_activity INTEGER,
    close_reason TEXT, UNIQUE (guild_id, owner_id)) STRICT;
    INSERT INTO support_tickets VALUES (1, '100', 'alice', '123', '124', '125', 987654, 987654, NULL);`);
  for (let i = 0; i < 2; i++) {
    const row = new TicketStore(db).byOwner.get('100', 'alice');
    assert.equal(row.report, null);
    assert.equal(row.last_activity, 987654);
    assert.equal(row.message_id, '125');
  }
});
