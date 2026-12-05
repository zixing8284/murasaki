CREATE TABLE IF NOT EXISTS outlook_mail_limit (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  day DATE NOT NULL,
  daily_count INTEGER NOT NULL,
  minute_started_at TIMESTAMPTZ NOT NULL,
  minute_count INTEGER NOT NULL
);
