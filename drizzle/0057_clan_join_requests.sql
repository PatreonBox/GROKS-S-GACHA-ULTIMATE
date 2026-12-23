-- An application never holds a member slot. A new ID on reapplication keeps
-- decisions made from stale tabs from affecting the new request.
CREATE TABLE game_clan_join_requests (
 id TEXT PRIMARY KEY NOT NULL,
 clan TEXT NOT NULL REFERENCES game_clans(id) ON DELETE CASCADE,
 player TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 requested_at INTEGER NOT NULL,
 UNIQUE(clan,player)
);
CREATE INDEX clan_requests_by_player ON game_clan_join_requests(player,requested_at);

-- Reviewer messages live exactly as long as the pending request.
ALTER TABLE game_notifications ADD COLUMN clan_request TEXT
 REFERENCES game_clan_join_requests(id) ON DELETE CASCADE;
CREATE UNIQUE INDEX clan_request_notice ON game_notifications(clan_request,player_id)
 WHERE clan_request IS NOT NULL;

CREATE TRIGGER clan_clear_applications AFTER INSERT ON game_clan_members BEGIN
 DELETE FROM game_clan_join_requests WHERE player=NEW.player;
END;
CREATE TRIGGER clan_clear_reviewer_notices AFTER DELETE ON game_clan_members BEGIN
 DELETE FROM game_notifications WHERE player_id=OLD.player AND clan_ref=OLD.clan AND clan_request IS NOT NULL;
END;
