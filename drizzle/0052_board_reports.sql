CREATE TABLE game_board_reports (
 report INTEGER PRIMARY KEY REFERENCES game_player_reports(id) ON DELETE CASCADE,
 game TEXT NOT NULL,
 snapshot TEXT NOT NULL,
 notification_id INTEGER UNIQUE REFERENCES game_notifications(id) ON DELETE SET NULL
);
CREATE INDEX game_report_match ON game_board_reports(game);
CREATE TRIGGER game_remove_board_notice AFTER DELETE ON game_board_reports
BEGIN
 DELETE FROM game_notifications WHERE id=OLD.notification_id;
END;
