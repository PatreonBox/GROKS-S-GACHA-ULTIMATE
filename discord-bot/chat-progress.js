import { ogStore } from './og.js';
import { roleStore } from './liker-roles.js';
import { randomInt } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { TicketStore } from './ticket-store.js';

const XP_COOLDOWN_MS = 60_000;
const RECEIPT_AGE_MS = 24 * 60 * 60 * 1000;
const defaultDatabase = new URL('./gdk-chat.sqlite', import.meta.url);

export class ChatProgressStore {
  #database;
  #getProgress;
  #saveProgress;
  #insertReceipt;
  #pruneReceipts;
  #leaderboard;
  #getPlacement;
  #countActivity;
  #insertActivity;
  #getHistoryCheckpoint;
  #saveHistoryCheckpoint;
  #nextPruneAt = 0;
  historyStatus = 'syncing';

  constructor(path = process.env.GDK_CHAT_DB_PATH || defaultDatabase) {
    this.#database = new DatabaseSync(path, { timeout: 2000 });
    this.og = ogStore(this.#database);
    this.gameRoles = roleStore(this.#database);
    this.tickets = new TicketStore(this.#database);
    this.#database.exec(`
      CREATE TABLE IF NOT EXISTS chat_progress (
        guild_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        xp INTEGER NOT NULL CHECK (xp >= 0),
        messages INTEGER NOT NULL CHECK (messages >= 0),
        last_xp_at INTEGER,
        PRIMARY KEY (guild_id, user_id)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS counted_messages (
        message_id TEXT PRIMARY KEY,
        sent_at INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS counted_messages_sent_at ON counted_messages (sent_at);
      CREATE TABLE IF NOT EXISTS chat_activity (
        message_id TEXT PRIMARY KEY,
        guild_id TEXT NOT NULL,
        user_id TEXT NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS chat_activity_by_member ON chat_activity (guild_id, user_id);
      CREATE TABLE IF NOT EXISTS chat_history_checkpoints (
        channel_id TEXT PRIMARY KEY,
        message_id TEXT NOT NULL
      ) STRICT;
    `);
    this.#getProgress = this.#database.prepare(`
      SELECT xp, messages, last_xp_at AS lastXpAt
      FROM chat_progress WHERE guild_id = ? AND user_id = ?
    `);
    this.#saveProgress = this.#database.prepare(`
      INSERT INTO chat_progress (guild_id, user_id, xp, messages, last_xp_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (guild_id, user_id) DO UPDATE SET
        xp = excluded.xp, messages = excluded.messages, last_xp_at = excluded.last_xp_at
    `);
    this.#insertReceipt = this.#database.prepare(`
      INSERT INTO counted_messages (message_id, sent_at) VALUES (?, ?)
      ON CONFLICT (message_id) DO NOTHING
    `);
    this.#pruneReceipts = this.#database.prepare('DELETE FROM counted_messages WHERE sent_at <= ?');
    this.#leaderboard = this.#database.prepare(`
      SELECT user_id AS userId, xp, messages
      FROM chat_progress WHERE guild_id = ?
      ORDER BY xp DESC, messages DESC, user_id ASC LIMIT 10
    `);
    this.#getPlacement = this.#database.prepare(`
      SELECT 1 + count(*) AS position FROM chat_progress WHERE guild_id = ? AND (
        xp > ? OR (xp = ? AND (messages > ? OR (messages = ? AND user_id < ?)))
      )
    `);
    this.#countActivity = this.#database.prepare('SELECT count(*) AS count FROM chat_activity WHERE guild_id = ? AND user_id = ?');
    this.#insertActivity = this.#database.prepare(`
      INSERT INTO chat_activity (message_id, guild_id, user_id) VALUES (?, ?, ?)
      ON CONFLICT (message_id) DO NOTHING
    `);
    this.#getHistoryCheckpoint = this.#database.prepare('SELECT message_id FROM chat_history_checkpoints WHERE channel_id = ?');
    this.#saveHistoryCheckpoint = this.#database.prepare(`
      INSERT INTO chat_history_checkpoints (channel_id, message_id) VALUES (?, ?)
      ON CONFLICT (channel_id) DO UPDATE SET message_id = excluded.message_id
    `);
  }

  progress(guildId, userId) {
    return this.#getProgress.get(guildId, userId) ?? { xp: 0, messages: 0, lastXpAt: null };
  }

  leaderboard(guildId) {
    return this.#leaderboard.all(guildId);
  }

  rank(guildId, userId) {
    const { xp, messages } = this.progress(guildId, userId);
    const position = xp > 0 ? this.#getPlacement.get(guildId, xp, xp, messages, messages, userId).position : null;
    return { xp, position, messages: this.#countActivity.get(guildId, userId).count };
  }

  recordActivity(guildId, userId, messageId) {
    this.#insertActivity.run(messageId, guildId, userId);
  }

  recordActivityPage(guildId, messages) {
    this.#database.exec('BEGIN IMMEDIATE');
    try {
      for (const message of messages) this.recordActivity(guildId, message.author.id, message.id);
      this.#database.exec('COMMIT');
    } catch (error) {
      this.#database.exec('ROLLBACK');
      throw error;
    }
  }

  historyCheckpoint(channelId) {
    return this.#getHistoryCheckpoint.get(channelId)?.message_id;
  }

  saveHistoryCheckpoint(channelId, messageId) {
    this.#saveHistoryCheckpoint.run(channelId, messageId);
  }

  recordMessage(guildId, userId, messageId, sentAt) {
    const now = Date.now();
    const cutoff = now - RECEIPT_AGE_MS;
    if (sentAt <= cutoff) return null;

    this.#database.exec('BEGIN IMMEDIATE');
    try {
      if (now >= this.#nextPruneAt) this.#pruneReceipts.run(cutoff);
      const firstReceipt = this.#insertReceipt.run(messageId, sentAt).changes > 0;
      let result = null;
      if (firstReceipt) {
        const previous = this.progress(guildId, userId);
        const eligible = previous.lastXpAt === null || sentAt - previous.lastXpAt >= XP_COOLDOWN_MS;
        const earnedXp = eligible ? randomInt(18, 27) : 0;
        const xp = previous.xp + earnedXp;
        const messages = previous.messages + 1;
        this.#saveProgress.run(guildId, userId, xp, messages, eligible ? sentAt : previous.lastXpAt);
        result = { xp, messages, earnedXp, previousXp: previous.xp };
      }
      this.#database.exec('COMMIT');
      if (now >= this.#nextPruneAt) this.#nextPruneAt = now + RECEIPT_AGE_MS;
      return result;
    } catch (error) {
      this.#database.exec('ROLLBACK');
      throw error;
    }
  }

  close() {
    this.#database.close();
  }
}
