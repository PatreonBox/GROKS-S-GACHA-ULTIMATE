CREATE TABLE krillion_rooms(
 code TEXT PRIMARY KEY,
 phase TEXT NOT NULL,
 deadline INTEGER NOT NULL,
 revision INTEGER NOT NULL,
 game TEXT NOT NULL
);
CREATE INDEX krillion_due ON krillion_rooms(deadline);
CREATE TABLE krillion_seats(
 player_id TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 code TEXT NOT NULL REFERENCES krillion_rooms(code) ON DELETE CASCADE,
 locked_level INTEGER
);
CREATE INDEX krillion_by_room ON krillion_seats(code);
CREATE TABLE krillion_daily(
 player_id TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 day INTEGER NOT NULL,
 played INTEGER NOT NULL CHECK(played>=0 AND played<=3)
);
CREATE TABLE krillion_answers(
 prompt TEXT NOT NULL,
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 answer TEXT NOT NULL,
 distance INTEGER NOT NULL,
 PRIMARY KEY(prompt,player_id)
) WITHOUT ROWID;
-- Stop card trades, merges, tears and concurrent collection writes during play.
-- The settlement transaction releases all locks before applying the winner's pot.
CREATE TRIGGER krillion_keep_copy BEFORE UPDATE OF card ON game_cards
WHEN OLD.card <> NEW.card AND EXISTS(SELECT 1 FROM krillion_seats WHERE player_id=OLD.player_id AND locked_level=OLD.level_id)
BEGIN SELECT RAISE(ABORT,'krillion_locked'); END;
CREATE TRIGGER krillion_keep_card BEFORE DELETE ON game_cards
WHEN EXISTS(SELECT 1 FROM krillion_seats WHERE player_id=OLD.player_id AND locked_level=OLD.level_id)
BEGIN SELECT RAISE(ABORT,'krillion_locked'); END;
