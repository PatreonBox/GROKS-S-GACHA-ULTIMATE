import { readFile, appendFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const files = [
  'gdk_logo.png',
  'gdk_one_more.gif',
  'gdk_pity.png',
  'gdk_dupe.png',
  'gdk_rigged.gif',
  'gdk_40k.png',
  'gdk_no_keys.png',
  'gdk_clover.gif',
  'gdk_krillion.png',
  'gdk_bonk.gif',
  'gdk_splus.gif',
  'gdk_offbeat.png',
  'gdk_98.png',
  'gdk_blunder.png',
  'gdk_tricky.png',
  'gdk_brilliant.png',
  'gdk_1hp.png',
  'gdk_doggie.png',
  'gdk_misclick.png',
  'gdk_67.png'
];

async function loadImage(guild, file) {
  if (file === 'gdk_logo.png') {
    const icon = guild.iconURL({ extension: 'png', size: 128, forceStatic: true });
    if (icon) {
      try {
        const response = await fetch(icon, { signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error('Icon unavailable');
        const png = Buffer.from(await response.arrayBuffer());
        if (png.length < 262144 && png.subarray(1, 4).toString() === 'PNG') {
          console.log('[GDK pack] using server icon');
          return png;
        }
      } catch {
        console.warn('[GDK pack] could not load guild icon');
      }
    }
    console.log('[GDK pack] using winter castle');
  }
  return readFile(new URL('./assets/reactions/' + file, import.meta.url));
}

export async function installReactions(guild, volume) {
  if (guild.id !== '1575128305231859732' || !volume) return;
  const receipt = join(volume, 'gdk-reactions-v1.txt');
  const log = await readFile(receipt, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return '';
  });
  const seen = new Set(log.split('\n'));
  const names = files.map(file => file.split('.')[0]);
  if (names.every(name => seen.has(name))) return;

  const existing = await guild.emojis.fetch();
  const full = new Set();
  let created = 0;
  for (const file of files) {
    const [name, extension] = file.split('.');
    if (seen.has(name)) continue;
    if (!existing.some(emoji => emoji.name?.toLowerCase() === name)) {
      if (full.has(extension)) continue;
      const bytes = await loadImage(guild, file);
      const attachment = 'data:image/' + extension + ';base64,' + bytes.toString('base64');
      try {
        await guild.emojis.create({ name, attachment, reason: 'GD Kingdom community reactions' });
        created++;
        console.log('[GDK pack] added', name);
      } catch (error) {
        console.warn('[GDK pack] could not add', name, error.code || error.name);
        if (error.code === 50013 || error.code === 50001) break;
        if ([30008, 30018].includes(error.code)) full.add(extension);
        await delay(1200);
        continue;
      }
      await delay(1100);
    }
    await appendFile(receipt, name + '\n');
  }
  const check = await guild.emojis.fetch();
  const verified = [...check.values()].filter(emoji => names.includes(emoji.name) && emoji.available !== false && !emoji.managed);
  console.log('[GDK pack] verified', verified.length, 'available,', created, 'added,',
    verified.filter(emoji => emoji.animated).length, 'animated. Missing',
    names.filter(name => !verified.some(emoji => emoji.name === name)).join(',') || 'none');
}
