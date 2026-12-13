-- Preserve the existing terminal status set and distinguish a lost race from a user cancellation.
ALTER TABLE game_trades ADD COLUMN closed_reason TEXT;

-- Retire still-open offers from before this update only for proven identical prints.
WITH lines AS (
 SELECT t.trade_id, t.status,t.created_at,t.resolved_at,
   CASE i.side WHEN 'offered' THEN t.sender_id ELSE t.recipient_id END AS holder,
   i.level_id,i.finish,json_extract(p.value,'$.key') AS copy_key
 FROM game_trades t JOIN game_trade_items i ON t.trade_id=i.trade_id
 JOIN json_each(CASE i.side WHEN 'offered' THEN t.offered ELSE t.requested END) l
  ON json_extract(l.value,'$.id')=i.level_id AND json_extract(l.value,'$.finish')=i.finish
 JOIN json_each(l.value,'$.paperCopies') p
 WHERE (t.status='pending' AND t.expires_at>unixepoch('now','subsec')*1000)
   OR (t.status='completed' AND t.resolved_at>unixepoch('now','subsec')*1000-172800000)
)
UPDATE game_trades SET status='cancelled',closed_reason='late',resolved_at=CAST(unixepoch('now','subsec')*1000 AS INTEGER)
WHERE trade_id IN (
 SELECT a.trade_id FROM lines a JOIN lines b USING (holder,level_id,finish,copy_key)
 WHERE a.status='pending' AND b.status='completed' AND b.resolved_at>a.created_at
);
