BEGIN;
CREATE TABLE IF NOT EXISTS portfolio_content (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  revision integer NOT NULL DEFAULT 0,
  draft jsonb,
  published jsonb
);
INSERT INTO portfolio_content DEFAULT VALUES ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS portfolio_messages (
  id serial PRIMARY KEY,
  email text NOT NULL,
  body text NOT NULL,
  created timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS portfolio_sessions (
  token text PRIMARY KEY,
  email text NOT NULL,
  expires timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS portfolio_limits (
  key text PRIMARY KEY,
  hits integer NOT NULL,
  expires timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS portfolio_codes (
  challenge text PRIMARY KEY,
  email text NOT NULL,
  digest text NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  expires timestamptz NOT NULL DEFAULT now() + interval '10 minutes'
);
-- Only the server's table owner should access these through SQL.
ALTER TABLE portfolio_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_codes ENABLE ROW LEVEL SECURITY;
COMMIT;
