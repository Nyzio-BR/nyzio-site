CREATE TABLE IF NOT EXISTS waitlist (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  company TEXT NOT NULL,
  project_type TEXT NOT NULL CHECK (project_type IN ('new', 'existing')),
  description TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL DEFAULT 'pt',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON waitlist (created_at);
CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist (email);
