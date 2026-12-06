CREATE TABLE game_friendly_invites (
 id TEXT PRIMARY KEY,
 player_a TEXT NOT NULL,
 player_b TEXT NOT NULL,
 sender TEXT NOT NULL CHECK (sender IN (player_a,player_b)),
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 UNIQUE(player_a,player_b),
 FOREIGN KEY(player_a,player_b) REFERENCES game_friendships(player_a,player_b) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX game_friendly_invites_second ON game_friendly_invites(player_b);
