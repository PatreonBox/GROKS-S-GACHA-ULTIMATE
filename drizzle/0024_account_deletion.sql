CREATE TABLE game_account_deletions (
 discord_id TEXT PRIMARY KEY,
 available_at INTEGER NOT NULL
);
CREATE INDEX game_account_deletions_expiry ON game_account_deletions(available_at);

CREATE TRIGGER delay_deleted_account_creation BEFORE INSERT ON game_profiles
WHEN NEW.owner LIKE 'discord:%' AND EXISTS (
 SELECT 1 FROM game_account_deletions
 WHERE discord_id=substr(NEW.owner,9) AND available_at > unixepoch('subsec') * 1000
)
BEGIN
 SELECT RAISE(IGNORE);
END;

CREATE TRIGGER delay_deleted_account_link BEFORE UPDATE OF owner ON game_profiles
WHEN NEW.owner LIKE 'discord:%' AND EXISTS (
 SELECT 1 FROM game_account_deletions
 WHERE discord_id=substr(NEW.owner,9) AND available_at > unixepoch('subsec') * 1000
)
BEGIN
 SELECT RAISE(IGNORE);
END;
