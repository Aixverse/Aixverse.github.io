CREATE TABLE IF NOT EXISTS visits (
  id TEXT PRIMARY KEY,
  ts INTEGER NOT NULL,
  visitor_id TEXT NOT NULL,
  is_new INTEGER NOT NULL DEFAULT 0,
  path TEXT NOT NULL,
  title TEXT DEFAULT '',
  referrer TEXT DEFAULT '',
  referrer_host TEXT DEFAULT '',
  duration_sec INTEGER NOT NULL DEFAULT 0,
  scroll_depth INTEGER NOT NULL DEFAULT 0,
  device TEXT DEFAULT '电脑',
  os TEXT DEFAULT '',
  browser TEXT DEFAULT '',
  screen TEXT DEFAULT '',
  country TEXT DEFAULT '',
  region TEXT DEFAULT '',
  city TEXT DEFAULT '',
  isp TEXT DEFAULT '',
  ip_masked TEXT DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_visits_ts ON visits(ts DESC);
CREATE INDEX IF NOT EXISTS idx_visits_visitor ON visits(visitor_id);
CREATE INDEX IF NOT EXISTS idx_visits_path ON visits(path);
