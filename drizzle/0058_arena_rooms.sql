ALTER TABLE game_pvp_matches ADD COLUMN player_c TEXT;
ALTER TABLE game_pvp_matches ADD COLUMN player_d TEXT;
CREATE TABLE game_pvp_rooms (
 player TEXT PRIMARY KEY REFERENCES game_pvp_players(player_id) ON DELETE CASCADE,
 code TEXT NOT NULL, size INTEGER NOT NULL CHECK(size IN (2,4)),
 seat INTEGER NOT NULL CHECK(seat>=0 AND seat<size),
 alias TEXT NOT NULL, seen INTEGER NOT NULL, ready INTEGER NOT NULL DEFAULT 0,
 deck TEXT, saved_squad TEXT, revision INTEGER, origin TEXT,
 UNIQUE(code,seat)
);
CREATE INDEX game_pvp_rooms_expire ON game_pvp_rooms(seen);
CREATE TRIGGER clear_arena_lobby AFTER UPDATE OF match_id,queued_at ON game_pvp_players
 WHEN NEW.match_id IS NOT NULL OR NEW.queued_at IS NOT NULL
 BEGIN DELETE FROM game_pvp_rooms WHERE player=NEW.player_id; END;
