-- The migration and its receipt commit together. Unpaid countdown entries
-- will receive the new full amount through the normal settlement code.
CREATE TABLE game_invite_adjustments (
 player_id TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 amount INTEGER NOT NULL, paid_at INTEGER NOT NULL
);
INSERT INTO game_invite_adjustments
 SELECT inviter_id,15*count(*),unixepoch()*1000 FROM game_invite_signups
 WHERE inviter_id IS NOT NULL AND paid_at IS NOT NULL GROUP BY inviter_id;
UPDATE game_profiles SET wallet=json_set(wallet,'$.demonKeys',
 min(9007199254740991,coalesce(json_extract(wallet,'$.demonKeys'),30)+a.amount)),
 revision=revision+1,updated_at=a.paid_at
 FROM game_invite_adjustments a WHERE game_profiles.player_id=a.player_id;
INSERT INTO game_notifications(player_id,kind,created_at,referral_bonus)
 SELECT player_id,'discord-key-bonus',paid_at,amount FROM game_invite_adjustments;

CREATE TABLE game_clans(
 id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE,
 owner TEXT NOT NULL UNIQUE REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 settings TEXT NOT NULL, capacity INTEGER NOT NULL DEFAULT 10 CHECK(capacity BETWEEN 10 AND 150),
 created_at INTEGER NOT NULL
);
CREATE TABLE game_clan_members(
 player TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 clan TEXT NOT NULL REFERENCES game_clans(id) ON DELETE CASCADE,
 role TEXT NOT NULL CHECK(role IN ('owner','coowner','moderator','trusted','member')),
 joined_at INTEGER NOT NULL
);
CREATE INDEX clan_roster ON game_clan_members(clan,joined_at);
CREATE TABLE game_clan_invites(
 clan TEXT NOT NULL REFERENCES game_clans(id) ON DELETE CASCADE,
 player TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 expires INTEGER NOT NULL, PRIMARY KEY(player,clan)
);
CREATE TABLE game_clan_chat(
 id INTEGER PRIMARY KEY, clan TEXT NOT NULL REFERENCES game_clans(id) ON DELETE CASCADE,
 player TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 body TEXT NOT NULL, sent INTEGER NOT NULL, request_id TEXT UNIQUE NOT NULL
);
CREATE INDEX clan_messages ON game_clan_chat(clan,id);
CREATE TABLE game_clan_rewards(
 player TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 day INTEGER NOT NULL
);
-- Never retain the previous clan's benefits after a kick, transfer or deletion.
CREATE TRIGGER clan_exit AFTER DELETE ON game_clan_members BEGIN
 UPDATE game_profiles SET wallet=json_remove(wallet,'$.clanBonus'),revision=revision+1
 WHERE player_id=OLD.player AND json_type(wallet,'$.clanBonus') IS NOT NULL;
END;
