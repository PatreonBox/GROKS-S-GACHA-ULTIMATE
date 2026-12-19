-- Keep clan eligibility independent from active combat bonuses.
ALTER TABLE game_profiles ADD COLUMN base_power INTEGER;
CREATE TRIGGER clan_exit_power AFTER DELETE ON game_clan_members
BEGIN
 UPDATE game_profiles SET collection_power=base_power
 WHERE player_id=OLD.player AND base_power IS NOT NULL;
END;
