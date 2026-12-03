CREATE TABLE users (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username VARCHAR(20) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_timestamp TIMESTAMPTZ,
  last_login_useragent TEXT,
  last_login_browser_id UUID,
  CONSTRAINT users_username_length CHECK (char_length(username) BETWEEN 3 AND 20),
  CONSTRAINT users_username_normalized CHECK (username = lower(btrim(username)))
);

CREATE TABLE logins (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  browser_id UUID NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  login_token_hash VARCHAR(64) NOT NULL UNIQUE,
  login_ip_address INET,
  useragent TEXT NOT NULL,
  login_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  session_expiry_timestamp TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  revoked_at TIMESTAMPTZ,
  last_seen_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT logins_token_hash_format CHECK (login_token_hash ~ '^[0-9a-f]{64}$'),
  CONSTRAINT logins_useragent_length CHECK (char_length(useragent) <= 1024)
);

ALTER TABLE users
  ADD CONSTRAINT users_last_login_browser_fk
  FOREIGN KEY (last_login_browser_id)
  REFERENCES logins(browser_id)
  ON DELETE SET NULL;

CREATE INDEX logins_user_active_idx
  ON logins (user_id, session_expiry_timestamp)
  WHERE revoked_at IS NULL;

CREATE TABLE user_ip_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ip_address INET NOT NULL,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_ip_history_unique UNIQUE (user_id, ip_address)
);

CREATE INDEX user_ip_history_last_seen_idx
  ON user_ip_history (last_seen_at);

CREATE TABLE website_content (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  content_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL
    CHECK (content_type IN ('page', 'skills', 'article', 'project', 'service')),
  slug TEXT,
  title TEXT NOT NULL,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published')),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (content_type, slug)
);

CREATE INDEX website_content_published_idx
  ON website_content (content_type, status, slug);

CREATE TABLE website_change_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  content_id BIGINT REFERENCES website_content(id) ON DELETE SET NULL,
  content_key TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('create', 'update', 'publish', 'delete')),
  before_payload JSONB,
  after_payload JSONB,
  changed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX website_change_history_content_idx
  ON website_change_history (content_key, changed_at DESC);

CREATE INDEX website_change_history_changed_at_idx
  ON website_change_history (changed_at DESC);

INSERT INTO website_content (content_key, content_type, slug, title, payload, status)
VALUES (
  'skills.areas',
  'skills',
  'skills',
  'Technical Focus',
  '[
    {
      "title": "Web development",
      "icon": "web",
      "label": "INTERFACES & PRODUCTS",
      "items": ["Full-stack web development", "Frontend experiences", "Responsive design"]
    },
    {
      "title": "Backend systems",
      "icon": "backend",
      "label": "SERVICES & INTEGRATION",
      "items": ["Node.js", "Backend functionality", "APIs and integrations"]
    },
    {
      "title": "Python & automation",
      "icon": "automation",
      "label": "TOOLS & WORKFLOWS",
      "items": ["Python", "Scripting", "Workflow automation"]
    },
    {
      "title": "Systems & infrastructure",
      "icon": "systems",
      "label": "FOUNDATIONS",
      "items": ["Linux", "Servers", "Networking"]
    },
    {
      "title": "Security-minded development",
      "icon": "security",
      "label": "RESPONSIBLE PRACTICE",
      "items": ["Web security fundamentals", "Authorized testing only"]
    }
  ]'::JSONB,
  'published'
);
