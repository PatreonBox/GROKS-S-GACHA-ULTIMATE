CREATE TABLE game_gacha_history (
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 opening_id TEXT NOT NULL,
 opened_at INTEGER NOT NULL,
 source TEXT NOT NULL CHECK(source IN ('packs','banners','daily')),
 opening TEXT NOT NULL,
 PRIMARY KEY (player_id, opening_id)
);
--> statement-breakpoint
CREATE INDEX game_gacha_history_recent ON game_gacha_history(player_id, opened_at DESC, opening_id DESC);
--> statement-breakpoint
CREATE INDEX game_gacha_history_source ON game_gacha_history(player_id, source, opened_at DESC, opening_id DESC);
--> statement-breakpoint
-- Older saves kept one completed opening and did not record when it was opened.
INSERT INTO game_gacha_history(player_id, opening_id, opened_at, source, opening)
SELECT player_id, json_extract(opening,'$.id'), 0,
 CASE WHEN json_extract(opening,'$.dailyRewardDay')>0 THEN 'daily'
  WHEN json_extract(opening,'$.banner') IS NOT NULL THEN 'banners' ELSE 'packs' END,
 opening
FROM (SELECT player_id,json_extract(wallet,'$.lastPull') AS opening FROM game_profiles)
WHERE json_type(opening,'$.id')='text'
 AND json_type(opening,'$.rows')='array'
 AND json_array_length(opening,'$.rows')>0
 AND json_extract(opening,'$.quantity')>0
 AND json_extract(opening,'$.opened')=json_extract(opening,'$.quantity')
 AND COALESCE(json_extract(opening,'$.adminTest'),0)=0;
