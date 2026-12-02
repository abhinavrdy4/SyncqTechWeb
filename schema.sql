-- D1 table for the landing page's Contact us form (functions/api/contact.js).
-- Apply once: npx wrangler d1 execute <database-name> --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS contact_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contact TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('email', 'phone')),
  page TEXT,
  country TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS contact_requests_created_at ON contact_requests (created_at);
