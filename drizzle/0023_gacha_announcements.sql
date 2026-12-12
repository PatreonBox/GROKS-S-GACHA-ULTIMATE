CREATE TABLE game_gacha_announcements (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 opening_id TEXT NOT NULL,
 draw_index INTEGER NOT NULL,
 announced_at INTEGER NOT NULL,
 card TEXT NOT NULL,
 UNIQUE(player_id,opening_id,draw_index)
);
