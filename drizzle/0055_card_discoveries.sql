-- One anonymous entry per level, independent of editions, copies, trades and resets.
CREATE TABLE game_discovered_levels (
 level_id INTEGER PRIMARY KEY,
 title TEXT,
 difficulty TEXT,
 list_rank INTEGER
);
-- game_cards also keeps the index entry after the last print has been used.
-- Only decode one saved card for each distinct level.
INSERT INTO game_discovered_levels
 SELECT level_id,json_extract(card,'$.row[1]'),json_extract(card,'$.row[6]'),json_extract(card,'$.row[10]')
 FROM game_cards WHERE rowid IN (SELECT min(rowid) FROM game_cards GROUP BY level_id);

CREATE TRIGGER record_discovered_level AFTER INSERT ON game_cards
WHEN NOT EXISTS (SELECT 1 FROM game_discovered_levels WHERE level_id=NEW.level_id)
BEGIN
 INSERT INTO game_discovered_levels VALUES
 (NEW.level_id,json_extract(NEW.card,'$.row[1]'),json_extract(NEW.card,'$.row[6]'),json_extract(NEW.card,'$.row[10]'));
END;
