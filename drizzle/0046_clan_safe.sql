-- Whole coin amounts are decimal strings. The last tier exceeds JS safe integers.
ALTER TABLE game_clan_progress ADD COLUMN safe_coins TEXT NOT NULL DEFAULT '0';
