-- Refer to the current profile so a rename, private profile or account
-- deletion is respected. No Discord names or tokens are copied into receipts.
ALTER TABLE game_invite_signups ADD COLUMN friend_id TEXT REFERENCES game_profiles(player_id) ON DELETE SET NULL;
ALTER TABLE game_invite_signups ADD COLUMN joined_at INTEGER;
ALTER TABLE game_invite_signups ADD COLUMN launch_reward INTEGER NOT NULL DEFAULT 0;
ALTER TABLE game_invite_signups ADD COLUMN paid_at INTEGER;
ALTER TABLE game_invite_signups ADD COLUMN notification_id INTEGER REFERENCES game_notifications(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX game_invite_message ON game_invite_signups(notification_id) WHERE notification_id IS NOT NULL;
CREATE INDEX game_invite_friend ON game_invite_signups(friend_id) WHERE friend_id IS NOT NULL;
ALTER TABLE game_discord_flows ADD COLUMN countdown INTEGER NOT NULL DEFAULT 0;
