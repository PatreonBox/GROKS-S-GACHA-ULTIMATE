ALTER TABLE game_discord_flows ADD COLUMN referral_code TEXT;
ALTER TABLE game_notifications ADD COLUMN referral_bonus INTEGER NOT NULL DEFAULT 0;

CREATE TABLE game_invite_codes (
 player_id TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 code TEXT NOT NULL UNIQUE
);

-- Only the first sign-in can be attributed. Never retain an invitee's display name.
CREATE TABLE game_invite_signups (
 identity_hash TEXT PRIMARY KEY,
 inviter_id TEXT REFERENCES game_profiles(player_id) ON DELETE SET NULL
);
CREATE INDEX game_invite_counts ON game_invite_signups(inviter_id) WHERE inviter_id IS NOT NULL;
