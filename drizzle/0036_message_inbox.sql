-- The thread index covers player_a. Inbox lookups also need the other seat.
CREATE INDEX IF NOT EXISTS game_dm_second ON game_direct_messages(player_b,player_a,id DESC);
