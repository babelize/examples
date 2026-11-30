import express from 'express';
import { randomUUID } from 'node:crypto';
import { db, createSchema } from './db.js';
import { content, FIELDS } from './content.js';

createSchema();

const app = express();
app.use(express.json());

// Log each request with the language the app asked for and the one it gets.
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.url}  Accept-Language: ${req.get('accept-language') ?? '-'} → ${content.resolveLocale(req)}`);
  next();
});

const product = (row) => row && ({
  id: row.id,
  categoryId: row.category_id,
  name: row.name,
  description: row.description,
  badge: row.badge,
  price: row.price_cents / 100,
  emoji: row.emoji,
  updatedAt: row.updated_at,
});

app.get('/categories', async (req, res) => {
  const rows = db.prepare('SELECT id, name, description FROM categories ORDER BY rowid').all();
  res.json(await content.translate(rows, req, { fields: FIELDS.category }));
});

app.get('/products', async (req, res) => {
  const rows = req.query.category
    ? db.prepare('SELECT * FROM products WHERE category_id = ? ORDER BY rowid').all(String(req.query.category))
    : db.prepare('SELECT * FROM products ORDER BY rowid').all();
  res.json(await content.translate(rows.map(product), req, { fields: FIELDS.product }));
});

app.get('/products/:id', async (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'not_found' });
  res.json(await content.translate(product(row), req, { fields: FIELDS.product }));
});

app.post('/products', (req, res) => {
  const { categoryId, name, description, badge = null, price = 0, emoji = '📦' } = req.body ?? {};
  if (!categoryId || !name || !description) return res.status(400).json({ error: 'categoryId, name and description are required' });
  const id = randomUUID().slice(0, 8);
  db.prepare('INSERT INTO products (id, category_id, name, description, badge, price_cents, emoji) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(id, categoryId, name, description, badge, Math.round(price * 100), emoji);
  const created = product(db.prepare('SELECT * FROM products WHERE id = ?').get(id));
  // Translate into every language now, without making the request wait.
  content.warmInBackground(created, { fields: FIELDS.product });
  res.status(201).json(created);
});

app.put('/products/:id', (req, res) => {
  const current = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ error: 'not_found' });
  const next = { ...product(current), ...req.body };
  db.prepare("UPDATE products SET name = ?, description = ?, badge = ?, price_cents = ?, emoji = ?, updated_at = datetime('now') WHERE id = ?")
    .run(next.name, next.description, next.badge ?? null, Math.round(next.price * 100), next.emoji, req.params.id);
  const updated = product(db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id));
  content.warmInBackground(updated, { fields: FIELDS.product });
  res.json(updated);
});

app.get('/feed', async (req, res) => {
  const rows = db.prepare('SELECT * FROM feed_items ORDER BY created_at DESC').all();
  const items = rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    author: { name: r.author_name, handle: r.author_handle, avatar: r.avatar, bio: r.author_bio },
    text: r.text,
    label: r.label,
    cta: r.cta,
    likes: r.likes,
    createdAt: r.created_at,
  }));
  // Only promos are translated. Posts, names and bios are written by users and shown as written,
  // so they are never sent to the model at all.
  const promos = await content.translate(items.filter((i) => i.kind === 'promo'), req, { fields: FIELDS.promo });
  const translated = new Map(promos.map((p) => [p.id, p]));
  res.json(items.map((i) => translated.get(i.id) ?? i));
});

app.get('/announcements', async (req, res) => {
  const rows = db.prepare('SELECT id, tag, title, body, created_at AS createdAt FROM announcements ORDER BY created_at DESC').all();
  res.json(await content.translate(rows, req, { fields: FIELDS.announcement }));
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`API on http://localhost:${port}`));
