import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../data.db', import.meta.url));

export const db = new DatabaseSync(file);
db.exec('PRAGMA foreign_keys = ON');

export function createSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id          TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES categories(id),
      name        TEXT NOT NULL,
      description TEXT NOT NULL,
      badge       TEXT,
      price_cents INTEGER NOT NULL,
      emoji       TEXT NOT NULL,
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- A social feed: user posts (written by users) mixed with promos (written by the app team).
    CREATE TABLE IF NOT EXISTS feed_items (
      id            TEXT PRIMARY KEY,
      kind          TEXT NOT NULL CHECK (kind IN ('post', 'promo')),
      author_name   TEXT NOT NULL,
      author_handle TEXT NOT NULL,
      avatar        TEXT NOT NULL,
      author_bio    TEXT,
      text          TEXT NOT NULL,
      label         TEXT,
      cta           TEXT,
      likes         INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id         TEXT PRIMARY KEY,
      title      TEXT NOT NULL,
      body       TEXT NOT NULL,
      tag        TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}
