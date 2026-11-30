import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

/**
 * A translation cache in its own SQLite file, separate from the app's database.
 * Any object with getMany(keys) and setMany(entries) works as a cache for
 * @babelize/sdk/server; with several servers, use redisCache() instead.
 */
export function sqliteCache(file = fileURLToPath(new URL('../translations.db', import.meta.url))) {
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE IF NOT EXISTS translations (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
  const get = db.prepare('SELECT value FROM translations WHERE key = ?');
  const set = db.prepare('INSERT INTO translations (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  return {
    async getMany(keys) {
      return keys.map((k) => get.get(k)?.value ?? null);
    },
    async setMany(entries) {
      for (const [k, v] of entries) set.run(k, v);
    },
    /** Forget every translation (the demo's "Clear translation cache" button). */
    clear() {
      return Number(db.prepare('DELETE FROM translations').run().changes);
    },
  };
}
