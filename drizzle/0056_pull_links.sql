-- Only an explicit Share creates a public link. Deleting the source receipt removes it.
CREATE TABLE game_pull_links (
 code TEXT PRIMARY KEY,
 player_id TEXT NOT NULL,
 opening_id TEXT NOT NULL,
 draw_index INTEGER NOT NULL,
 snapshot TEXT NOT NULL,
 UNIQUE(player_id,opening_id,draw_index),
 FOREIGN KEY(player_id,opening_id) REFERENCES game_gacha_history(player_id,opening_id) ON DELETE CASCADE
);
