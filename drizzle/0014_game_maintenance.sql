CREATE TABLE game_maintenance (
 id INTEGER PRIMARY KEY CHECK (id = 1),
 locked_at INTEGER,
 generation INTEGER NOT NULL DEFAULT 0
);
INSERT INTO game_maintenance (id) VALUES (1);
