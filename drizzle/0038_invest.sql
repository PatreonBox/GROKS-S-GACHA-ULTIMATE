-- Carry current levels and fractional progress forward exactly once. Rounding
-- up at each threshold keeps a player one XP below a level below it.
UPDATE game_profiles
 SET wallet=json_set(wallet,'$.playerXp',min(9007199254740991,100+((json_extract(wallet,'$.playerXp')-100)*13+9)/10)),
     ranking_xp=min(9007199254740991,100+((json_extract(wallet,'$.playerXp')-100)*13+9)/10),
     revision=revision+1
 WHERE json_type(wallet,'$.playerXp')='integer' AND json_extract(wallet,'$.playerXp')>100;
--> statement-breakpoint
CREATE TABLE game_market (
 id INTEGER PRIMARY KEY CHECK(id=1),
 tick INTEGER NOT NULL,
 quotes TEXT NOT NULL
);
--> statement-breakpoint
-- Aggregation for the exchange never scans full wallets.
CREATE TABLE game_market_holdings (
 player_id TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 symbol TEXT NOT NULL,
 units INTEGER NOT NULL CHECK(units>=0),
 PRIMARY KEY(player_id,symbol)
);
