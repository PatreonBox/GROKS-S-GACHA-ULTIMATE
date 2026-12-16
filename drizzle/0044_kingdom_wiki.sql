-- Game notifications already use constrained event types. A subtype keeps
-- existing IDs, read receipts, trade triggers and wallet ledgers intact.
ALTER TABLE game_notifications ADD COLUMN wiki_event TEXT CHECK(wiki_event IN ('wiki-launch','wiki-reply','wiki-solved'));
ALTER TABLE game_notifications ADD COLUMN wiki_target TEXT;
CREATE TABLE wiki_readers(
 player TEXT PRIMARY KEY REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 announced INTEGER NOT NULL DEFAULT 0, tasks INTEGER NOT NULL DEFAULT 0,
 window_start INTEGER NOT NULL DEFAULT 0, writes INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE wiki_saved(
 player TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 topic TEXT NOT NULL, saved_at INTEGER NOT NULL, PRIMARY KEY(player,topic)
);
CREATE TABLE wiki_pages(
 topic TEXT PRIMARY KEY, title TEXT, scope INTEGER NOT NULL DEFAULT 0,
 version INTEGER NOT NULL DEFAULT 0, locked INTEGER NOT NULL DEFAULT 0,
 hidden INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX wiki_title ON wiki_pages(lower(title)) WHERE title IS NOT NULL AND hidden=0;
CREATE TABLE wiki_edits(
 topic TEXT NOT NULL REFERENCES wiki_pages(topic) ON DELETE CASCADE,
 version INTEGER NOT NULL, author TEXT REFERENCES game_profiles(player_id) ON DELETE SET NULL,
 intro TEXT NOT NULL, body TEXT NOT NULL, reason TEXT NOT NULL,
 created INTEGER NOT NULL, removed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(topic,version)
);
CREATE TABLE wiki_posts(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 topic TEXT NOT NULL REFERENCES wiki_pages(topic) ON DELETE CASCADE,
 owner TEXT REFERENCES game_profiles(player_id) ON DELETE SET NULL,
 parent INTEGER REFERENCES wiki_posts(id) ON DELETE CASCADE, question INTEGER NOT NULL DEFAULT 0,
 accepted INTEGER, text TEXT NOT NULL, created INTEGER NOT NULL, removed INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX wiki_discussion ON wiki_posts(topic,parent,id DESC);
CREATE INDEX wiki_questions ON wiki_posts(question,removed,accepted,id DESC);
CREATE TABLE wiki_votes(
 post INTEGER NOT NULL REFERENCES wiki_posts(id) ON DELETE CASCADE,
 player TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 PRIMARY KEY(post,player)
);
CREATE TABLE wiki_flags(
 topic TEXT NOT NULL REFERENCES wiki_pages(topic) ON DELETE CASCADE,
 post INTEGER NOT NULL, reporter TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 created INTEGER NOT NULL, PRIMARY KEY(topic,post,reporter)
);
CREATE TABLE wiki_tokens(
 player TEXT NOT NULL REFERENCES game_profiles(player_id) ON DELETE CASCADE,
 request TEXT NOT NULL, topic TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(player,request)
);
CREATE INDEX wiki_tokens_time ON wiki_tokens(created);
CREATE INDEX wiki_saved_by_time ON wiki_saved(player,saved_at);
CREATE INDEX wiki_directory ON wiki_pages(scope,hidden,updated DESC);
