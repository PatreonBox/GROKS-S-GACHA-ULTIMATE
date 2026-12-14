-- Short-lived viewing receipts are separate from saves and playtest resets.
CREATE TABLE IF NOT EXISTS launch_film(
 release INTEGER NOT NULL,
 viewer TEXT NOT NULL,
 started INTEGER NOT NULL,
 finished INTEGER,
 PRIMARY KEY(release,viewer)
) WITHOUT ROWID;
