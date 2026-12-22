import { SaxesParser } from 'saxes';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const channelId = 'UCa9F94sQuezXsQdbeaI20kQ';
export const channelURL = 'https://www.youtube.com/@GDKINGDOMs';
export const watchURL = id => 'https://www.youtube.com/watch?v=' + id;
export const topic = 'https://www.youtube.com/xml/feeds/videos.xml?channel_id=' + channelId;
const playlistId = 'UU' + channelId.slice(2);
const uploads = 'https://www.youtube.com/feeds/videos.xml?playlist_id=' + playlistId;
const hub = 'https://pubsubhubbub.appspot.com/subscribe';
const videoId = /^[\w-]{11}$/;
export const since = Date.parse('2026-12-22T06:20:30Z');
// Public before the request, including the scheduled SOCIETY premiere. YouTube can
// change the publication time when a premiere begins. Never announce these IDs.
const baseline = new Set(['mSZB6dtDcH4','ySFlZAxTQSA','56WgLjfjq2k','jaf08gMKcKg','g2MZRZFywVE']);

export function eligible(entry, now) {
  return entry.channel === channelId && videoId.test(entry.id) && !baseline.has(entry.id) &&
    entry.published > since && entry.published <= now + 60_000 && Boolean(entry.title);
}

export function parseFeed(xml) {
  const parser = new SaxesParser();
  const keys = new Set(['yt:videoId', 'yt:channelId', 'title', 'published']);
  const entries = [], stack = [];
  let current, channel = '';
  parser.on('doctype', () => { throw Error('Unexpected DTD'); });
  parser.on('opentag', ({name, attributes}) => {
    stack.push(name);
    if (stack.length === 1 && name !== 'feed') throw Error('Invalid Atom feed');
    if (stack.length === 2 && name === 'entry') current = {};
    if (stack.length === 3 && current && name === 'link' && attributes.rel === 'alternate') {
      current.short = attributes.href?.startsWith('https://www.youtube.com/shorts/') ?? false;
    }
  });
  const read = value => {
    const name = stack.at(-1);
    if (stack.length === 2 && name === 'yt:channelId') channel += value;
    if (stack.length === 3 && current && keys.has(name)) current[name] = (current[name] || '') + value;
  };
  parser.on('text', read);
  parser.on('cdata', read);
  parser.on('closetag', () => {
    if (stack.length === 2 && current) {
      const entry = {
        id: current['yt:videoId']?.trim(), channel: current['yt:channelId']?.trim(),
        title: current.title?.trim(), published: Date.parse(current.published), short: !!current.short,
      };
      if (entry.channel === channelId && videoId.test(entry.id) && entry.title &&
          Number.isFinite(entry.published)) entries.push(entry);
      current = undefined;
    }
    stack.pop();
  });
  parser.write(xml).close();
  if (channel && channel.trim() !== channelId) throw Error('Unexpected feed owner');
  return entries.sort((a,b) => a.published - b.published);
}

async function readBody(stream, max) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > max) throw Error('Body too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function get(url, limit) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(9000), redirect: 'error',
    headers: { 'Accept-Language': 'en-US,en;q=0.8' },
  });
  if (!response.ok) throw Error('HTTP ' + response.status);
  return (await readBody(response.body,limit)).toString('utf8');
}

export async function readUploads() {
  const failures = [];
  for (const url of [uploads, topic.replace('/xml/', '/')]) {
    try {
      const entries = parseFeed(await get(url, 1_500_000));
      if (!entries.length) throw Error('No channel entries');
      return entries;
    } catch (e) { failures.push(e.message); }
  }
  throw Error(failures.join(' / '));
}

// During an Atom outage, use only items from the official public uploads list.
// Relative times and list order cannot establish when a video went public.
export function parsePlaylist(html) {
  const raw = html.match(/ytInitialData\s*=\s*(\{.*?\})\s*;\s*<\/script>/s)?.[1];
  if (!raw) throw Error('Uploads playlist unavailable');
  const data = JSON.parse(raw);
  const header = data.header?.playlistHeaderRenderer;
  if (header?.playlistId !== playlistId ||
      !header.ownerText?.runs?.some(r=>r.navigationEndpoint?.browseEndpoint?.browseId === channelId)) {
    throw Error('Unverified playlist');
  }
  const ids = new Set();
  const tabs = data.contents?.twoColumnBrowseResultsRenderer?.tabs || [];
  for (const tab of tabs) {
    const sections = tab.tabRenderer?.content?.sectionListRenderer?.contents || [];
    for (const section of sections) {
      for (const card of section.itemSectionRenderer?.contents || []) {
        const model = card.lockupViewModel;
        const watch = model?.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint;
        if (model?.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO' && watch?.playlistId === playlistId &&
            watch.videoId === model.contentId && videoId.test(model.contentId)) ids.add(model.contentId);
        for (const video of card.playlistVideoListRenderer?.contents || []) {
          const row = video.playlistVideoRenderer;
          if (row?.navigationEndpoint?.watchEndpoint?.playlistId === playlistId &&
              videoId.test(row.videoId)) ids.add(row.videoId);
        }
      }
      if (ids.size >= 15) break;
    }
    if (ids.size) break;
  }
  if (!ids.size) throw Error('Empty uploads playlist');
  return [...ids].slice(0,15);
}

export async function readPlaylist(known, download = get, lookup = readWatch) {
  const html = await download('https://www.youtube.com/playlist?list=' + playlistId, 6_000_000);
  const ids = parsePlaylist(html);
  const entries = [];
  let pending = 0;
  for (const id of ids) {
    if (baseline.has(id) || known(id)) continue;
    const meta = await lookup(id).catch(()=>null);
    if (meta?.hidden) continue;
    if (!meta?.title || !Number.isFinite(meta.published)) { pending++; continue; }
    const entry = { id, channel:channelId, published:meta.published, title:meta.title, short:meta.state === 'short' };
    if (eligible(entry,Date.now())) entries.push(entry);
  }
  return { entries, total:ids.length, pending };
}

// Only enrich public, feed-listed videos. Missing optional page metadata must
// never keep the feed offline or make us report a premiere has begun.
export function parseWatch(html, id) {
  const raw = html.match(/(?:var\s+)?ytInitialPlayerResponse\s*=\s*(\{.*?\})\s*;\s*<\/script>/s)?.[1];
  if (!raw) return null;
  const player = JSON.parse(raw);
  const video = player.videoDetails, meta = player.microformat?.playerMicroformatRenderer;
  if (video?.videoId !== id || video.channelId !== channelId || !meta) return null;
  if (video.isPrivate || meta.isUnlisted) return { hidden: true };
  const details = meta.liveBroadcastDetails;
  const start = Date.parse(details?.startTimestamp);
  const kind = video.isLiveContent ? 'stream' : 'premiere';
  const state = details?.endTimestamp ? 'video' : details?.isLiveNow || video.isLive ? 'live' :
    video.isUpcoming || (details && Number.isFinite(start) && start > Date.now()) ? 'upcoming' :
    meta.isShortsEligible ? 'short' : 'video';
  return { state, kind, start: Number.isFinite(start) ? Math.floor(start/1000) : null,
    published: Date.parse(meta.publishDate), title: video.title };
}

export async function readWatch(id) {
  if (!videoId.test(id)) throw Error('Bad video ID');
  return parseWatch(await get(watchURL(id), 5_000_000), id);
}

function signed(body, signature, secret) {
  const match = /^(sha1|sha256|sha384|sha512)=([0-9a-f]+)$/i.exec(signature || '');
  if (!match) return false;
  const digest = createHmac(match[1], secret).update(body).digest();
  return match[2].length === digest.length * 2 && timingSafeEqual(digest, Buffer.from(match[2], 'hex'));
}

// Keep the WebSub secret and lease across restarts on the bot's own volume.
export function webSub(db, domain, ingest, post = fetch) {
  db.exec('CREATE TABLE IF NOT EXISTS websub (topic TEXT PRIMARY KEY, secret TEXT NOT NULL, renew INTEGER NOT NULL)');
  db.prepare('INSERT OR IGNORE INTO websub VALUES (?, ?, 0)').run(topic, randomBytes(32).toString('hex'));
  const row = db.prepare('SELECT * FROM websub WHERE topic = ?').get(topic);
  if (row.renew > Date.now()) console.log('[media] Resumed verified WebSub lease. Renewal at',new Date(row.renew).toISOString());
  const path = '/youtube/' + createHmac('sha256',row.secret).update('callback').digest('hex').slice(0,32);
  let retryAt = 0;
  async function renew() {
    const now = Date.now();
    if (!domain || now < row.renew || now < retryAt) return;
    retryAt = now + 180_000;
    const body = new URLSearchParams({
      'hub.callback': 'https://' + domain + path, 'hub.mode': 'subscribe', 'hub.topic': topic,
      'hub.verify': 'async', 'hub.secret': row.secret, 'hub.lease_seconds': '432000',
    });
    const response = await post(hub, { method:'POST', body, redirect:'error', signal:AbortSignal.timeout(12000) });
    await response.body?.cancel();
    if (!response.ok) throw Error('Subscription HTTP ' + response.status);
    console.log('[media] YouTube subscription requested.');
  }
  async function handle(req,res) {
    const reply = (status,body='') => res.writeHead(status, {
      'Content-Type':'text/plain', 'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    }).end(body);
    try {
      const url = new URL(req.url,'http://localhost');
      if (url.pathname !== path) return reply(404);
      if (req.method === 'GET') {
        const p = url.searchParams, challenge = p.get('hub.challenge');
        if (p.get('hub.mode') !== 'subscribe' || p.get('hub.topic') !== topic ||
            !challenge || challenge.length > 2048) return reply(404);
        const lease = Math.max(300,Math.min(432000,Number(p.get('hub.lease_seconds')) || 86400));
        row.renew = Date.now() + Math.floor(lease*800);
        db.prepare('UPDATE websub SET renew=? WHERE topic=?').run(row.renew,topic);
        console.log('[media] WebSub verified. Renewal at',new Date(row.renew).toISOString());
        return reply(200,challenge);
      }
      if (req.method !== 'POST') return reply(405);
      const body = await readBody(req,512*1024);
      if (!signed(body,req.headers['x-hub-signature'],row.secret)) return reply(403);
      const entries = parseFeed(body.toString('utf8'));
      if (entries.length) ingest(entries);
      return reply(204);
    } catch {
      if (!res.headersSent) reply(400);
    }
  }
  return { renew, handle };
}
