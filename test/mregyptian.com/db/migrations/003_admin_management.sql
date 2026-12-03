ALTER TABLE users
  ADD COLUMN last_login_ip_address INET;

CREATE TABLE admin_login_attempts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username VARCHAR(20) NOT NULL,
  ip_address INET,
  useragent TEXT NOT NULL,
  failure_reason TEXT NOT NULL
    CHECK (failure_reason IN ('invalid_username', 'invalid_credentials')),
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT admin_login_attempts_useragent_length
    CHECK (char_length(useragent) <= 1024)
);

CREATE INDEX admin_login_attempts_attempted_at_idx
  ON admin_login_attempts (attempted_at DESC);

CREATE TABLE admin_audit_log (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  target_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::JSONB
    CHECK (jsonb_typeof(details) = 'object'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX admin_audit_log_created_at_idx
  ON admin_audit_log (created_at DESC);
