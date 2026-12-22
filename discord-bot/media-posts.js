import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, PermissionFlagsBits as P, escapeMarkdown } from 'discord.js';
import { findTextChannel } from './server-setup.js';
import { channelURL, watchURL, eligible, readUploads, readPlaylist, readWatch, since, webSub } from './youtube.js';

const officialGuild = '1575128305231859732';
const mediaChannelId = '1584438338096730214';
const name = 'media-content';
const minute = 60_000;
const noPing = { parse: [], users: [], roles: [], repliedUser: false };

export function announcement(guild, entry, details) {
  const state = details?.state ?? (entry.short ? 'short' : 'video');
  const live = state === 'live', upcoming = state === 'upcoming', stream = details?.kind === 'stream';
  const when = upcoming && details.start;
  const [label, color, action] = upcoming
    ? [stream ? 'Upcoming stream' : 'YouTube Premiere', 0xbc77ff, stream ? 'Open stream' : 'Open premiere']
    : live ? [stream ? 'Live now' : 'Premiering now', 0xff475a, 'Watch live']
    : state === 'short' ? ['New Short', 0x39dbcb, 'Watch Short']
    : ['New video', 0x32b6ff, 'Watch on YouTube'];
  const url = watchURL(entry.id);
  const title = escapeMarkdown((details?.title || entry.title).replace(/\s+/g,' ').trim());
  const embed = new EmbedBuilder().setAuthor({ name: 'GD Kingdom  •  ' + label, url: channelURL,
      iconURL: guild.iconURL({size:128}) ?? undefined })
    .setColor(color).setTitle([...title].slice(0,225).join('')).setURL(url)
    .setImage('https://i.ytimg.com/vi/' + entry.id + '/hqdefault.jpg')
    .setFooter({ text: '@GDKINGDOMs  •  YouTube' }).setTimestamp(entry.published);
  if (when) embed.setDescription('Starts <t:' + when + ':R>  •  <t:' + when + ':F>');
  const button = new ButtonBuilder().setStyle(ButtonStyle.Link).setURL(url).setLabel(action);
  return { embeds:[embed], components:[new ActionRowBuilder().addComponents(button)], allowedMentions:noPing };
}

export function destination(guild) {
  const channel = findTextChannel(guild.channels.cache, name);
  if (channel.id !== mediaChannelId) throw Error('The original #media-content channel was replaced.');
  if (!channel.permissionsFor(guild.members.me)?.has([P.ViewChannel,P.SendMessages,P.EmbedLinks,P.ReadMessageHistory])) {
    throw Error('Check View Channel, Send Messages, Embed Links and Read Message History in #media-content.');
  }
  return channel;
}

// A write-ahead record survives a lost Discord response. A retry first looks for
// the sent embed; Discord also enforces the same nonce on short-window retries.
async function recover(channel, botId, row) {
  let before;
  for (;;) {
    const batch = await channel.messages.fetch({ limit:100, before, cache:false });
    for (const message of batch.values()) {
      if (message.author.id === botId && message.embeds.some(e=>e.url === watchURL(row.id))) return message;
    }
    if (batch.size < 100 || batch.last().createdTimestamp < row.attempted - minute) return null;
    before = batch.last().id;
  }
}

export function mediaQueue(db, guild, lookup = readWatch, clock = Date.now) {
  db.exec('CREATE TABLE IF NOT EXISTS posts (' +
    'id TEXT PRIMARY KEY, entry TEXT NOT NULL, published INTEGER NOT NULL, attempted INTEGER, ' +
    'message TEXT, channel TEXT, snapshot TEXT, due INTEGER, attempts INTEGER DEFAULT 0)');
  const insert = db.prepare('INSERT OR IGNORE INTO posts (id,entry,published,due) VALUES (?,?,?,0)');
  const exists = db.prepare('SELECT 1 FROM posts WHERE id=?');
  const due = db.prepare('SELECT * FROM posts WHERE due <= ? ORDER BY published');
  const reserve = db.prepare('UPDATE posts SET attempted=?,channel=? WHERE id=?');
  const done = db.prepare('UPDATE posts SET message=?,snapshot=?,due=?,attempts=0 WHERE id=?');
  const retry = db.prepare('UPDATE posts SET due=?,attempts=attempts+1 WHERE id=?');
  const stop = db.prepare('UPDATE posts SET due=NULL WHERE id=?');
  let active;
  function ingest(entries) {
    for (const entry of entries) {
      if (eligible(entry,clock())) insert.run(entry.id,JSON.stringify(entry),entry.published);
    }
  }
  async function processEntry(row) {
    const entry = JSON.parse(row.entry);
    if (!eligible(entry,clock())) return stop.run(row.id);
    const channel = destination(guild);
    if (row.channel && channel.id !== row.channel) throw Error('Destination changed');
    const meta = await lookup(row.id).catch(()=>null);
    if (meta?.hidden || meta?.published <= since) return stop.run(row.id);
    if (!meta && row.message) {
      // Temporary metadata failure must not overwrite a valid countdown.
      if (clock() > row.published + 31*86400_000) return stop.run(row.id);
      return retry.run(clock()+Math.min(15,1+row.attempts)*minute,row.id);
    }
    const payload = announcement(guild,entry,meta);
    const snapshot = JSON.stringify(payload);
    let message = row.message;
    if (!message) {
      const found = row.attempted ? await recover(channel,guild.members.me.id,row) : null;
      if (!found) {
        reserve.run(row.attempted || clock(),channel.id,row.id);
        const posted = await channel.send({...payload,nonce:'gdk-yt-'+row.id,enforceNonce:true});
        message = posted.id;
        console.log('[media] Posted',row.id,'in #media-content.');
      } else {
        message = found.id;
        console.log('[media] Recovered existing post for',row.id);
      }
    } else if (row.snapshot !== snapshot) {
      try { await channel.messages.edit(message,payload); }
      catch (e) {
        if (e.code === 10008) return stop.run(row.id); // Respect manual deletion.
        throw e;
      }
      console.log('[media] Updated existing announcement for',row.id);
    }
    let next = null;
    if (!meta) next = clock()+minute;
    if (meta?.state === 'upcoming') {
      const wait = meta.start ? meta.start*1000-clock() : minute;
      next = clock()+Math.max(15_000,Math.min(5*minute,wait));
    } else if (meta?.state === 'live') next = clock()+minute;
    // Recheck a newly published item after YouTube's caches settle.
    else if (meta && !row.message) next = clock()+3*minute;
    done.run(message,snapshot,next,row.id);
  }
  async function drain() {
    for (const row of due.all(clock())) {
      try { await processEntry(row); }
      catch(e) {
        retry.run(clock()+Math.min(30*minute,15_000*2**Math.min(7,row.attempts)),row.id);
        console.warn('[media] Delivery retry queued for', row.id, e.code ?? e.name);
      }
    }
  }
  function flush() {
    if (!active) active = drain().finally(()=>{ active = null; });
    return active;
  }
  return { ingest, flush, known:id=>Boolean(exists.get(id)) };
}

let callbacks;
export function handleMedia(req,res) {
  if (callbacks) return callbacks.handle(req,res);
  res.writeHead(404).end();
}

export function startMedia(guild) {
  const mount = process.env.RAILWAY_VOLUME_MOUNT_PATH;
  if (guild.id !== officialGuild || !mount || callbacks) return;
  const db = new DatabaseSync(join(mount,'gdk-youtube.sqlite'), {timeout:2000});
  const queue = mediaQueue(db,guild);
  function flush() {
    queue.flush().catch(e=>console.warn('[media] Queue unavailable:', e.code ?? e.name));
  }
  callbacks = webSub(db,process.env.RAILWAY_PUBLIC_DOMAIN,entries=>{
    queue.ingest(entries);
    setImmediate(flush);
  });
  let lastChannel, failures = 0, source = '';
  function checkDiscord() {
    try {
      const channel = destination(guild);
      if (lastChannel !== channel.id) console.log('[media] Ready to embed in #media-content:',channel.id);
      lastChannel = channel.id;
    } catch (e) {
      if (lastChannel !== null) console.warn('[media] Destination unavailable:',e.message);
      lastChannel = null;
    }
  }
  function subscribe() {
    callbacks.renew().catch(e=>console.warn('[media] Push subscription retry pending:',e.message));
  }
  async function poll() {
    try {
      const entries = await readUploads();
      queue.ingest(entries);
      if (source !== 'feed') console.log('[media] @GDKINGDOMs feed online:', entries.length,
        'listed,',entries.filter(e=>!eligible(e,Date.now())).length,'excluded by cutoff.');
      source = 'feed';
      failures = 0;
      flush();
    } catch(e) {
      failures++;
      try {
        const { entries, total, pending } = await readPlaylist(queue.known);
        queue.ingest(entries);
        if (source !== 'playlist' || entries.length || pending) console.log(
          '[media] @GDKINGDOMs uploads playlist online:',total,'listed,',entries.length,
          'new,',pending,'awaiting metadata. Feed retry pending:',e.message);
        source = 'playlist';
        flush();
      } catch (backup) {
        source = '';
        if (failures <= 2 || failures%10 === 0) console.warn('[media] Feed retry pending:',e.message,backup.message);
      }
    } finally {
      const backoff = source === 'playlist' ? 120_000 : 300_000;
      setTimeout(poll,Math.min(backoff,45_000*2**Math.min(failures,3))).unref();
    }
  }
  checkDiscord();
  setInterval(checkDiscord,5*minute).unref();
  setInterval(flush,5000).unref();
  setInterval(subscribe,minute).unref();
  // Railway may still be switching traffic while the Discord client logs in.
  setTimeout(subscribe,12_000).unref();
  flush();
  poll();
}
