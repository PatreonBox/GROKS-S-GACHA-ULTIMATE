-- Membership and event-time counters. No lifetime balances are imported.
CREATE TABLE game_clan_progress (
 clan TEXT PRIMARY KEY REFERENCES game_clans(id) ON DELETE CASCADE,
 coins REAL NOT NULL DEFAULT 0, prints INTEGER NOT NULL DEFAULT 0,
 saw INTEGER NOT NULL DEFAULT 0, suika INTEGER NOT NULL DEFAULT 0,
 viral_at INTEGER, relay_at INTEGER, benefit_tier INTEGER NOT NULL DEFAULT 0
);
INSERT INTO game_clan_progress(clan,benefit_tier)
 SELECT c.id,coalesce(json_extract(p.wallet,'$.clanBonus.tier'),0)
 FROM game_clans c LEFT JOIN game_profiles p ON p.player_id=c.owner;
CREATE TRIGGER clan_progress_start AFTER INSERT ON game_clans BEGIN
 INSERT INTO game_clan_progress(clan) VALUES(NEW.id);
END;
CREATE TABLE game_clan_cooldowns (
 player TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 until_ms INTEGER NOT NULL, reason TEXT NOT NULL
);
CREATE TABLE game_clan_bans (
 clan TEXT NOT NULL REFERENCES game_clans(id) ON DELETE CASCADE,
 player TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 created_at INTEGER NOT NULL, PRIMARY KEY(clan,player)
) WITHOUT ROWID;
ALTER TABLE game_clan_invites ADD COLUMN sender TEXT REFERENCES game_profiles(player_id) ON DELETE CASCADE;
ALTER TABLE game_notifications ADD COLUMN clan_event TEXT;
ALTER TABLE game_notifications ADD COLUMN clan_name TEXT;
ALTER TABLE game_notifications ADD COLUMN clan_detail TEXT;
ALTER TABLE game_notifications ADD COLUMN clan_ref TEXT;
CREATE INDEX clan_invite_events ON game_notifications(player_id,clan_ref) WHERE clan_event='clan-invite';
-- Today's completed Wordle cannot be attempted again after the update.
UPDATE game_profiles SET wallet=json_set(wallet,'$.dailyGames.wordle',json_extract(g.state,'$.day')),
 revision=revision+1 FROM word_games g WHERE g.player_id=game_profiles.player_id AND g.mode='daily'
 AND json_extract(g.state,'$.done')=1 AND json_extract(g.state,'$.day')=unixepoch()/86400;

CREATE TABLE game_clan_designs(
 clan TEXT PRIMARY KEY REFERENCES game_clans(id) ON DELETE CASCADE,
 design TEXT NOT NULL, revision INTEGER NOT NULL
);
CREATE TABLE game_clan_images(
 id TEXT PRIMARY KEY, clan TEXT NOT NULL REFERENCES game_clans(id) ON DELETE CASCADE,
 jpeg BLOB NOT NULL, uploaded INTEGER NOT NULL
);
CREATE INDEX clan_image_by_clan ON game_clan_images(clan);
CREATE TABLE game_clan_reports(
 image TEXT NOT NULL REFERENCES game_clan_images(id) ON DELETE CASCADE,
 reporter TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 sent INTEGER NOT NULL, PRIMARY KEY(image,reporter)
) WITHOUT ROWID;
CREATE TABLE game_clan_blocked_names(name TEXT PRIMARY KEY COLLATE NOCASE);
CREATE TABLE game_room_messages(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 code TEXT NOT NULL REFERENCES krillion_rooms(code) ON DELETE CASCADE,
 player TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 name TEXT NOT NULL, body TEXT NOT NULL, sent INTEGER NOT NULL, request_id TEXT NOT NULL,
 audience TEXT NOT NULL, UNIQUE(player,request_id)
);
CREATE INDEX message_seats ON game_room_messages(code,id);
