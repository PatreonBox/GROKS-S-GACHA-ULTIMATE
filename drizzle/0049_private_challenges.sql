-- Each host can issue one challenge. Only a signed-in second player can claim it.
CREATE TABLE game_board_rooms(
 host TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 code TEXT NOT NULL UNIQUE,
 guest TEXT UNIQUE REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 settings TEXT NOT NULL,
 expires INTEGER NOT NULL,
 CHECK(host<>guest)
);
