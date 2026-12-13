CREATE TABLE krillion_seen_prompts(
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 prompt TEXT NOT NULL,shown_at INTEGER NOT NULL,PRIMARY KEY(player_id,prompt)
) WITHOUT ROWID;
