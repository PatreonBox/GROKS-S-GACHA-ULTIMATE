export const ticketLifetime = 24 * 60 * 60 * 1000;

export class TicketStore {
  constructor(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS support_panel (
        guild_id TEXT PRIMARY KEY, category_id TEXT NOT NULL, channel_id TEXT NOT NULL, message_id TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS support_tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        guild_id TEXT NOT NULL, owner_id TEXT NOT NULL, category_id TEXT NOT NULL,
        channel_id TEXT UNIQUE, message_id TEXT, last_activity INTEGER NOT NULL,
        displayed_activity INTEGER, close_reason TEXT, report TEXT,
        UNIQUE (guild_id, owner_id)
      ) STRICT;
    `);
    // Open tickets created before the form continue to use their original panel.
    if (!db.prepare('PRAGMA table_info(support_tickets)').all().some((column) => column.name === 'report')) {
      db.exec('ALTER TABLE support_tickets ADD COLUMN report TEXT');
    }
    this.panel = db.prepare('SELECT * FROM support_panel WHERE guild_id = ?');
    this.savePanel = db.prepare(`INSERT INTO support_panel VALUES (?, ?, ?, ?) ON CONFLICT(guild_id)
      DO UPDATE SET category_id = excluded.category_id, channel_id = excluded.channel_id, message_id = excluded.message_id`);
    this.byOwner = db.prepare('SELECT * FROM support_tickets WHERE guild_id = ? AND owner_id = ?');
    this.byChannel = db.prepare('SELECT * FROM support_tickets WHERE channel_id = ?');
    this.byId = db.prepare('SELECT * FROM support_tickets WHERE id = ?');
    this.reserve = db.prepare(`INSERT INTO support_tickets (guild_id, owner_id, category_id, last_activity, report)
      VALUES (?, ?, ?, ?, ?) ON CONFLICT (guild_id, owner_id) DO NOTHING RETURNING *`);
    this.attach = db.prepare('UPDATE support_tickets SET channel_id = ? WHERE id = ? AND channel_id IS NULL');
    this.activity = db.prepare(`UPDATE support_tickets SET last_activity = ?
      WHERE channel_id = ? AND last_activity < ? AND close_reason IS NULL`);
    this.displayed = db.prepare('UPDATE support_tickets SET message_id = ?, displayed_activity = ? WHERE id = ?');
    this.closeIfDue = db.prepare(`UPDATE support_tickets SET close_reason = 'inactive'
      WHERE id = ? AND close_reason IS NULL AND last_activity <= ?`);
    this.closeByStaff = db.prepare('UPDATE support_tickets SET close_reason = ? WHERE id = ? AND close_reason IS NULL');
    this.retryExpiry = db.prepare("UPDATE support_tickets SET close_reason = NULL WHERE id = ? AND close_reason = 'inactive'");
    this.releaseClose = db.prepare('UPDATE support_tickets SET close_reason = NULL WHERE id = ? AND close_reason = ?');
    this.remove = db.prepare('DELETE FROM support_tickets WHERE id = ?');
    this.removeChannel = db.prepare('DELETE FROM support_tickets WHERE channel_id = ?');
    this.pending = db.prepare(`SELECT * FROM support_tickets WHERE guild_id = ? AND (
      ? OR channel_id IS NULL OR close_reason IS NOT NULL OR displayed_activity IS NOT last_activity OR last_activity <= ?
    ) ORDER BY id`);
  }
}
