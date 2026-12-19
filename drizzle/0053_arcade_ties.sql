-- A player's last guess and first personal height record are independent.
ALTER TABLE fun_scores ADD COLUMN height_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE fun_scores ADD COLUMN guesses_at INTEGER NOT NULL DEFAULT 0;
