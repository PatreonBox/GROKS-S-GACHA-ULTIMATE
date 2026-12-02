CREATE TABLE game_merge_history (
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 merge_id TEXT NOT NULL,
 merged_at INTEGER NOT NULL,
 receipt TEXT NOT NULL,
 command TEXT,
 group_count INTEGER NOT NULL,
 PRIMARY KEY (player_id,merge_id)
);
--> statement-breakpoint
CREATE INDEX game_merge_recent ON game_merge_history(player_id,merged_at DESC,merge_id DESC);
--> statement-breakpoint
CREATE TABLE game_merge_results (
 player_id TEXT NOT NULL,
 merge_id TEXT NOT NULL,
 position INTEGER NOT NULL,
 outcome TEXT NOT NULL,
 PRIMARY KEY (player_id,merge_id,position),
 FOREIGN KEY (player_id,merge_id) REFERENCES game_merge_history(player_id,merge_id) ON DELETE CASCADE
);
--> statement-breakpoint
-- Older wallets only retained the most recent summary, with no timestamp or full input ledger.
INSERT INTO game_merge_history(player_id,merge_id,merged_at,receipt,group_count)
SELECT player_id,'legacy',0,json_extract(wallet,'$.lastMerge'),0 FROM game_profiles
WHERE json_type(wallet,'$.lastMerge.row')='array';
