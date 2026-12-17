-- Keep public activity coarse, independent of wallet writes and live tab expiry.
CREATE TABLE game_last_active(
 player_id TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 minute INTEGER NOT NULL
);
CREATE TABLE game_player_reports(
 id INTEGER PRIMARY KEY,
 reporter TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 target TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 reason TEXT NOT NULL, created INTEGER NOT NULL, reviewed INTEGER,
 CHECK(reporter<>target)
);
CREATE INDEX game_report_limits ON game_player_reports(reporter,created);
CREATE INDEX game_review_queue ON game_player_reports(created) WHERE reviewed IS NULL;
CREATE TABLE game_board_matches(
 player_id TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 state TEXT NOT NULL
);
