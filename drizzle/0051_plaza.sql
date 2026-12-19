ALTER TABLE game_clan_progress ADD COLUMN rhythm_at INTEGER;
ALTER TABLE game_clan_progress ADD COLUMN rhythm_points INTEGER NOT NULL DEFAULT 0;
ALTER TABLE game_clan_progress ADD COLUMN rhythm_ms INTEGER NOT NULL DEFAULT 0;
ALTER TABLE game_clan_progress ADD COLUMN rhythm_spent INTEGER NOT NULL DEFAULT 0;

CREATE TABLE game_rhythm (
 player TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 account TEXT NOT NULL
);
CREATE TABLE game_rhythm_shelves (address TEXT PRIMARY KEY, shelf TEXT NOT NULL);
CREATE TABLE game_rhythm_best (
 player TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 mode TEXT NOT NULL, score INTEGER NOT NULL, good INTEGER NOT NULL,
 combo INTEGER NOT NULL, accuracy REAL NOT NULL, at INTEGER NOT NULL,
 PRIMARY KEY(player,mode)
);
CREATE INDEX game_rhythm_top ON game_rhythm_best(mode,score DESC,accuracy DESC,at);
