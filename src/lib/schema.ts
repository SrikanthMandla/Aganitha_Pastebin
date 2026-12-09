import { getDb } from "./db";

export async function ensureSchema() {
  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS pastes (
      id VARCHAR(32) PRIMARY KEY,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ,
      max_views INTEGER,
      views_used INTEGER NOT NULL DEFAULT 0,

      CONSTRAINT valid_max_views
        CHECK (max_views IS NULL OR max_views >= 1),

      CONSTRAINT valid_views_used
        CHECK (views_used >= 0)
    );
  `;
}
