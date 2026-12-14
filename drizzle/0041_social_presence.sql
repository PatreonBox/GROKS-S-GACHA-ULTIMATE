-- Keep the existing notification IDs and receipts. Like referral_bonus,
-- friend_event specializes the original constrained non-trade category.
ALTER TABLE game_notifications ADD COLUMN friend_event TEXT CHECK(friend_event IN
 ('friend-request','friend-accepted','friend-declined','friend-cancelled','friend-removed'));
ALTER TABLE game_notifications ADD COLUMN friend_actor TEXT REFERENCES game_profiles(player_id) ON DELETE CASCADE;
CREATE INDEX game_notice_actor ON game_notifications(friend_actor) WHERE friend_actor IS NOT NULL;

CREATE TRIGGER resolve_friend_notice AFTER INSERT ON game_notifications
WHEN NEW.friend_event IN ('friend-accepted','friend-declined','friend-cancelled')
BEGIN
 UPDATE game_notifications SET read_at=NEW.created_at
 WHERE player_id=CASE WHEN NEW.friend_event='friend-cancelled' THEN NEW.player_id ELSE NEW.friend_actor END
   AND friend_actor=CASE WHEN NEW.friend_event='friend-cancelled' THEN NEW.friend_actor ELSE NEW.player_id END
   AND friend_event='friend-request' AND read_at IS NULL;
END;

CREATE TABLE game_presence_modes (
 player_id TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 mode TEXT NOT NULL CHECK(mode IN ('online','dnd','offline'))
);
CREATE TABLE game_presence_tabs (
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 tab TEXT NOT NULL,
 seen INTEGER NOT NULL,
 PRIMARY KEY(player_id,tab)
);
CREATE INDEX presence_expiry ON game_presence_tabs(seen);
