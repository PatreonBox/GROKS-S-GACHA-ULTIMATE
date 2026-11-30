ALTER TABLE game_pvp_players ADD COLUMN squad TEXT;

UPDATE game_pvp_matches SET deadline=deadline+135000
 WHERE finished=0 AND (json_extract(state,'$.placement')=0 OR json_extract(state,'$.turn')=0);

CREATE INDEX game_pvp_match_deadlines ON game_pvp_matches(deadline) WHERE finished=0;
