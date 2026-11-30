CREATE TABLE game_private_testers(handle TEXT PRIMARY KEY,discord_id TEXT NOT NULL UNIQUE);
CREATE TABLE game_pvp_players(
 player_id TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 elo INTEGER NOT NULL DEFAULT 0 CHECK(elo BETWEEN 0 AND 15000),wins INTEGER NOT NULL DEFAULT 0,
 losses INTEGER NOT NULL DEFAULT 0,placements INTEGER NOT NULL DEFAULT 0,match_id TEXT,
 queued_at INTEGER,seen_at INTEGER,deck TEXT,strength INTEGER NOT NULL DEFAULT 0,alias TEXT);
CREATE INDEX game_pvp_queue ON game_pvp_players(elo,queued_at) WHERE queued_at IS NOT NULL AND match_id IS NULL;
CREATE TABLE game_pvp_matches(
 id TEXT PRIMARY KEY,player_a TEXT NOT NULL,player_b TEXT,revision INTEGER NOT NULL DEFAULT 0,
 state TEXT NOT NULL,deadline INTEGER NOT NULL,finished INTEGER NOT NULL DEFAULT 0,write_token TEXT);
