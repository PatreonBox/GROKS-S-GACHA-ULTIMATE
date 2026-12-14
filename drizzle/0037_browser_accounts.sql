-- Account slots identify previous logins. They are never credentials.
CREATE TABLE game_browser_accounts (
 browser_hash TEXT NOT NULL,
 discord_id TEXT NOT NULL REFERENCES game_discord_profiles(discord_id) ON DELETE CASCADE,
 slot TEXT NOT NULL UNIQUE,
 last_verified INTEGER NOT NULL,
 PRIMARY KEY (browser_hash,discord_id)
);
--> statement-breakpoint
CREATE INDEX game_browser_expiry ON game_browser_accounts(last_verified);
--> statement-breakpoint
ALTER TABLE game_discord_flows ADD COLUMN browser_hash TEXT;
--> statement-breakpoint
ALTER TABLE game_discord_flows ADD COLUMN selected_account TEXT;
