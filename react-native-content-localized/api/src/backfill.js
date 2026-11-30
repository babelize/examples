// Translate everything already in the database into every language in LOCALES.
//   npm run backfill -- --dry-run   count and price it, translate nothing
//   npm run backfill                translate (cached texts are skipped, so it resumes)
import { db } from './db.js';
import { content, FIELDS, LOCALES } from './content.js';

const dryRun = process.argv.includes('--dry-run');

const product = (r) => ({ id: r.id, name: r.name, description: r.description, badge: r.badge });
const tables = [
  ['categories', db.prepare('SELECT id, name, description FROM categories').all(), FIELDS.category],
  ['products', db.prepare('SELECT * FROM products').all().map(product), FIELDS.product],
  ['announcements', db.prepare('SELECT id, tag, title, body FROM announcements').all(), FIELDS.announcement],
  ['promos', db.prepare("SELECT id, label, text, cta FROM feed_items WHERE kind = 'promo'").all(), FIELDS.promo],
];

console.log(`${dryRun ? 'Dry run' : 'Backfill'} into ${LOCALES.join(', ')}\n`);
for (const [name, rows, fields] of tables) {
  const r = await content.backfill(rows, { fields, dryRun });
  console.log(name.padEnd(14), JSON.stringify(r));
}
