CREATE TABLE word_daily(day INTEGER PRIMARY KEY,answer TEXT NOT NULL);
CREATE TABLE word_games(
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 mode TEXT NOT NULL,state TEXT NOT NULL,PRIMARY KEY(player_id,mode)
) WITHOUT ROWID;
