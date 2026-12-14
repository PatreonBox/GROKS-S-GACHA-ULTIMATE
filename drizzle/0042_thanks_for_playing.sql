-- Freeze eligibility at deployment. New saves never enter this list.
CREATE TABLE game_thanks_gifts (
  player_id TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
  paid_at INTEGER,
  notification_id INTEGER UNIQUE REFERENCES game_notifications(id) ON DELETE SET NULL
);
INSERT INTO game_thanks_gifts(player_id) SELECT player_id FROM game_profiles;
CREATE INDEX game_thanks_pending ON game_thanks_gifts(player_id) WHERE paid_at IS NULL;
