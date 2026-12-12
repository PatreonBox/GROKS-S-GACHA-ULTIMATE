ALTER TABLE game_trades ADD COLUMN counter_of TEXT;
ALTER TABLE game_trades ADD COLUMN message TEXT;
CREATE UNIQUE INDEX game_trade_replacements ON game_trades(counter_of) WHERE counter_of IS NOT NULL;
