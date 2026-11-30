CREATE TABLE game_discord_bug_hunters (
 discord_id TEXT PRIMARY KEY,
 checked_at INTEGER NOT NULL,
 verified_at INTEGER,
 redeemed_at INTEGER,
 CHECK (redeemed_at IS NULL OR verified_at IS NOT NULL)
);
