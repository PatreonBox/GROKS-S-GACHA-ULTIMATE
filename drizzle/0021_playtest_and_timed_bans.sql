ALTER TABLE game_profiles ADD COLUMN banned_until INTEGER;

CREATE TABLE game_playtest_access (
  target TEXT PRIMARY KEY NOT NULL,
  discord_id TEXT,
  enabled INTEGER CHECK(enabled IN (0,1))
);
CREATE INDEX game_playtest_access_discord ON game_playtest_access(discord_id);

-- Keep verified identities from the environment-configured invitations.
INSERT INTO game_playtest_access(target,discord_id)
 SELECT '@'||handle,discord_id FROM game_private_testers;
