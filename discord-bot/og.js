import { assertManageableRole, findServerRole, ServerSetupError } from './server-setup.js';

export const OG_LIMIT = 200;

// Slots survive departures and restarts. Reserve them before contacting Discord
// so a slow grant or a missing permission cannot change who qualifies.
export function ogStore(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS og_roster (
    guild TEXT NOT NULL, member TEXT NOT NULL, slot INTEGER NOT NULL CHECK (slot BETWEEN 1 AND 200),
    PRIMARY KEY(guild, member), UNIQUE(guild, slot)
  ) STRICT`);
  const read = db.prepare('SELECT member FROM og_roster WHERE guild=? ORDER BY slot');
  const insert = db.prepare('INSERT INTO og_roster VALUES (?,?,?)');
  const roster = id => new Set(read.all(id).map(row => row.member));
  function reserve(id, members, roleId) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const slots = roster(id);
      const humans = members.filter(m => !m.user.bot);
      const existing = humans.filter(m => m.roles.cache.has(roleId) && !slots.has(m.id));
      if (slots.size + existing.length > OG_LIMIT) {
        throw new ServerSetupError('Manual OG assignments exceed the remaining slots. No new roles granted.');
      }
      // Honor existing assignments, then fill remaining places by joined_at.
      humans.sort((a, b) => (a.joinedTimestamp ?? Infinity) - (b.joinedTimestamp ?? Infinity)
        || a.id.length - b.id.length || a.id.localeCompare(b.id));
      for (const member of [...existing, ...humans]) {
        if (slots.size >= OG_LIMIT) break;
        if (slots.has(member.id)) continue;
        insert.run(id, member.id, slots.size + 1);
        slots.add(member.id);
      }
      db.exec('COMMIT');
      return slots;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  return { reserve, roster };
}

function checkRole(guild, id) {
  const role = findServerRole(guild, 'og');
  assertManageableRole(role);
  if (role.id !== id || role.permissions.bitfield !== 0n ||
      guild.channels.cache.some(c => c.permissionOverwrites?.cache.get(id)?.allow.bitfield)) {
    throw new ServerSetupError('OG must be a cosmetic role without access grants.');
  }
  return role;
}

async function directory(guild) {
  const members = [];
  let after;
  for (;;) {
    const batch = await guild.members.list({ after, limit: 1000, cache: false });
    members.push(...batch.values());
    if (batch.size < 1000) return members;
    after = batch.lastKey();
  }
}

export async function syncOG(guild, store, members = null) {
  const role = findServerRole(guild, 'og');
  members ??= await directory(guild);
  const slots = store.reserve(guild.id, members, role.id);
  checkRole(guild, role.id);
  let added = 0, pending = 0, failed = 0, held = 0, errorCode;
  for (const member of members) {
    if (member.user.bot || !slots.has(member.id)) continue;
    if (member.roles.cache.has(role.id)) { held++; continue; }
    if (member.pending) { pending++; continue; }
    checkRole(guild, role.id);
    try {
      await member.roles.add(role.id, 'GDKingdom · first 200 members');
      added++;
    } catch (error) {
      errorCode = error.code || error.name;
      failed++;
      if (errorCode === 50013 || errorCode === 50001) break;
    }
  }
  return { slots: slots.size, added, held, pending, failed, errorCode };
}

// Serialise startup, reconnects and joins. Coalesce bursts of join events.
// Once full, only a returning OG needs an individual look-up.
export function manageOG(guild, store, refresh) {
  let running = false, timer, full = false, retry = 0;
  const queue = new Set();
  let rescan = true;
  function schedule(delay = 1400) {
    if (!running && !timer) timer = setTimeout(run, delay);
  }
  function notify(member) {
    if (member) {
      if (member.user.bot || member.guild.id !== guild.id) return;
      if (full && !store.roster(guild.id).has(member.id)) return;
      queue.add(member.id);
    } else rescan = true;
    schedule();
  }
  async function run() {
    timer = null;
    running = true;
    const scan = rescan || !full;
    const joins = [...queue];
    queue.clear();
    rescan = false;
    try {
      const batch = scan ? null : await Promise.all(joins.map(user => guild.members.fetch({ user, force: true })));
      const result = await syncOG(guild, store, batch);
      const { slots, added, held, pending, failed, errorCode } = result;
      console.log(`[OG] ${slots}/${OG_LIMIT} reserved, ${held} held, ${added} granted, ${pending} pending, ${failed} failed${failed ? ' ('+errorCode+')' : ''}.`);
      const closed = slots === OG_LIMIT;
      if (full !== closed || scan && retry === 0) refresh();
      full = closed;
      if (failed || added && scan) retry = failed ? Math.min(retry+1,6) : 1;
      else retry = 0;
    } catch (error) {
      console.warn('[OG]', error instanceof ServerSetupError ? error.message : error.code || error.name);
      retry = Math.min(retry + 1, 6);
    } finally {
      running = false;
      if (queue.size || rescan) schedule();
      else if (retry) { rescan = true; schedule(5000 * 2 ** retry); }
    }
  }
  run();
  return notify;
}

