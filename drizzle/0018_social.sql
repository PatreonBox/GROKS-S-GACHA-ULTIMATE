CREATE TABLE game_friendships (
 player_a TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 player_b TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 requested_by TEXT NOT NULL,
 accepted INTEGER NOT NULL DEFAULT 0 CHECK (accepted IN (0,1)),
 updated_at INTEGER NOT NULL,
 PRIMARY KEY (player_a,player_b),
 CHECK (player_a < player_b AND requested_by IN (player_a,player_b))
);
--> statement-breakpoint
CREATE INDEX game_friendships_second ON game_friendships(player_b);
--> statement-breakpoint
CREATE TABLE game_direct_messages (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 player_a TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 player_b TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 sender TEXT NOT NULL,
 request_id TEXT NOT NULL,
 text TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 read_at INTEGER,
 UNIQUE (sender,request_id),
 CHECK (player_a < player_b AND sender IN (player_a,player_b))
);
--> statement-breakpoint
CREATE INDEX game_dm_thread ON game_direct_messages(player_a,player_b,id DESC);
--> statement-breakpoint
CREATE INDEX game_dm_unread ON game_direct_messages(player_a,player_b,sender) WHERE read_at IS NULL;
