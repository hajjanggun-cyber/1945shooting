CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_name TEXT NOT NULL,
  score INTEGER NOT NULL,
  plane_type TEXT NOT NULL,
  clear_time INTEGER,
  reached_chapter INTEGER,
  kills INTEGER,
  created_at TEXT NOT NULL,
  client_hash TEXT,
  country TEXT
);

CREATE INDEX IF NOT EXISTS idx_scores_leaderboard_all
ON scores (score DESC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_scores_created_at_score
ON scores (created_at, score DESC);

CREATE INDEX IF NOT EXISTS idx_scores_plane_type
ON scores (plane_type);
