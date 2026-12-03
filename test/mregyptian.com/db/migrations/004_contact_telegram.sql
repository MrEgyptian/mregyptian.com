CREATE TABLE contact_telegram_bots (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  bot_token TEXT NOT NULL,
  chat_id TEXT NOT NULL,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE contact_rate_limits (
  ip_hash CHAR(64) PRIMARY KEY
    CHECK (ip_hash ~ '^[0-9a-f]{64}$'),
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  message_count INTEGER NOT NULL DEFAULT 1 CHECK (message_count > 0)
);

CREATE INDEX contact_rate_limits_window_started_at_idx
  ON contact_rate_limits (window_started_at);
