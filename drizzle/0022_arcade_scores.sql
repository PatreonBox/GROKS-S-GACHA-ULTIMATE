CREATE TABLE game_arcade_scores (
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 mode TEXT NOT NULL CHECK (mode IN ('training','endless')),
 course TEXT NOT NULL,
 score INTEGER NOT NULL CHECK (score>0),
 recorded_at INTEGER NOT NULL,
 PRIMARY KEY(player_id,mode,course)
);
CREATE INDEX game_arcade_scores_rank ON game_arcade_scores(mode,course,score DESC,recorded_at,player_id);

INSERT INTO game_arcade_scores(player_id,mode,course,score,recorded_at)
 SELECT p.player_id,'training',kind.key,MAX(kind.value),p.updated_at
 FROM game_profiles p, json_each(p.wallet,'$.drillBest') card, json_each(CASE WHEN card.type='object' THEN card.value ELSE '{}' END) kind
 WHERE kind.key IN ('spike','saw','endurance') AND kind.type='integer' AND kind.value>0
 GROUP BY p.player_id,kind.key;

INSERT INTO game_arcade_scores(player_id,mode,course,score,recorded_at)
 SELECT p.player_id,'endless',CAST(best.key AS TEXT),best.value,p.updated_at
 FROM game_profiles p, json_each(p.wallet,'$.remixEndlessBest') best
 WHERE best.type='integer' AND best.value>0;
