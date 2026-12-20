import { readFile, appendFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';

const badges = ['gdk_blunder', 'gdk_brilliant'];
const additions = ['therooook','freegelo','pityreset','luckdiff','justmissed','badtide','stonks','definitelyfair','wrongkey','firstclick'];

export async function refreshReactions(guild, volume) {
  if (guild.id !== '1575128305231859732' || !volume) return;
  const journal = join(volume, 'reaction-refresh-v2.txt');
  const records = await readFile(journal, 'utf8').catch(err => {
    if (err.code === 'ENOENT') return '';
    throw err;
  });
  if (records.includes('complete\n')) return;
  const owned = e => e.author?.id === guild.client.user.id && !e.managed && !e.animated;
  const initial = await guild.emojis.fetch();
  const current = new Map();
  for (const name of [...badges, ...additions]) {
    const saved = records.split('\n').find(row => row.startsWith(name + ' '))?.split(' ')[1];
    const found = initial.filter(e => e.name === name);
    if (saved) {
      if (found.has(saved)) current.set(name,saved);
      continue;
    }
    if (found.size && (!badges.includes(name) || found.size !== 1 || !owned(found.first()))) {
      console.log('[Reactions2] skipped existing',name);
      continue;
    }
    try {
      const bytes = await readFile(new URL('./assets/reactions/' + name + '.png', import.meta.url));
      const created = await guild.emojis.create({
        name, attachment: 'data:image/png;base64,' + bytes.toString('base64'), reason: 'GD Kingdom server reactions'
      });
      await appendFile(journal, name + ' ' + created.id + '\n');
      current.set(name, created.id);
      console.log('[Reactions2] added', name);
      await pause(1150);
    } catch (error) {
      console.warn('[Reactions2] could not add', name, error.code || error.name);
      if ([30008,50013,50001].includes(error.code)) break;
    }
  }
  // Keep the previous badges until the new artwork is available in this guild.
  const live = await guild.emojis.fetch();
  for (const name of badges) {
    const fresh = live.get(current.get(name));
    if (!fresh || fresh.name !== name || !owned(fresh) || fresh.available === false) continue;
    const prior = live.filter(e => e.name === name && e.id !== fresh.id && owned(e) && e.createdTimestamp < fresh.createdTimestamp);
    if (prior.size === 1) {
      await prior.first().delete('Replace covered ' + name + ' with the unobstructed badge');
      console.log('[Reactions2] replaced',name);
      await pause(1100);
    }
  }
  const check = await guild.emojis.fetch();
  const missing = [...badges,...additions].filter(name => {
    const v = check.filter(e => e.name === name && e.available !== false && !e.animated && !e.managed);
    return v.size !== 1 || !v.has(current.get(name));
  });
  console.log('[Reactions2] verified',12-missing.length,'static. Missing',missing.join(',')||'none');
  if (!missing.length) await appendFile(journal, 'complete\n');
}
