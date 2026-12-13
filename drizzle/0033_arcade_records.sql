CREATE TABLE fun_scores (
 day INTEGER NOT NULL,
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 height INTEGER NOT NULL DEFAULT 0,
 guesses INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(day,player_id)
);
CREATE INDEX fun_by_player ON fun_scores(player_id,day);
CREATE TABLE launch_marker (
 id INTEGER PRIMARY KEY CHECK(id=1), completed INTEGER NOT NULL
);
