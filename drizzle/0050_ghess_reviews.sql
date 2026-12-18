-- A snapshot is created only when a participant requests a review link.
CREATE TABLE game_board_reviews (
 code TEXT PRIMARY KEY,
 creator TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 game TEXT NOT NULL,
 deep INTEGER NOT NULL CHECK (deep IN (0,1)),
 snapshot TEXT NOT NULL,
 UNIQUE(creator,game,deep)
);
