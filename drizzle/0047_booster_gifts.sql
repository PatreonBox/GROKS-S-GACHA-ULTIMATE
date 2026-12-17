-- The Discord receipt survives inbox cleanup and a new save for the same member.
CREATE TABLE game_booster_gifts (
 discord_id TEXT PRIMARY KEY NOT NULL,
 paid_at INTEGER NOT NULL,
 notification_id INTEGER UNIQUE REFERENCES game_notifications(id) ON DELETE SET NULL
);
