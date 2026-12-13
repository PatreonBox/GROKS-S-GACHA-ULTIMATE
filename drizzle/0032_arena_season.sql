CREATE TABLE arena_season_results(
 season INTEGER NOT NULL,player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 elo INTEGER NOT NULL,paid_at INTEGER,PRIMARY KEY(season,player_id)
) WITHOUT ROWID;
CREATE TABLE arena_seasons(season INTEGER PRIMARY KEY,closed_at INTEGER NOT NULL);
CREATE INDEX arena_rewards_due ON arena_season_results(season,player_id) WHERE paid_at IS NULL;
