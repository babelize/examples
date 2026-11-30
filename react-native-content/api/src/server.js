import express from 'express';
import { randomUUID } from 'node:crypto';
import { db, createSchema } from './db.js';

createSchema();

const app = express();
app.use(express.json());

// Log each request with the language the app asked for.
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.url}  Accept-Language: ${req.get('accept-language') ?? '-'}`);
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

app.get('/categories', (_req, res) => {
  res.json(db.prepare('SELECT id, name, description FROM categories ORDER BY rowid').all());
});

app.get('/products', (req, res) => {
  const rows = req.query.category
    ? db.prepare('SELECT * FROM products WHERE category_id = ? ORDER BY rowid').all(String(req.query.category))
    : db.prepare('SELECT * FROM products ORDER BY rowid').all();
  res.json(rows.map(product));
});

app.get('/products/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'not_found' });
  res.json(product(row));
});

app.post('/products', (req, res) => {
  const { categoryId, name, description, badge = null, price = 0, emoji = '📦' } = req.body ?? {};
  if (!categoryId || !name || !description) return res.status(400).json({ error: 'categoryId, name and description are required' });
  const id = randomUUID().slice(0, 8);
  db.prepare('INSERT INTO products (id, category_id, name, description, badge, price_cents, emoji) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(id, categoryId, name, description, badge, Math.round(price * 100), emoji);
  res.status(201).json(product(db.prepare('SELECT * FROM products WHERE id = ?').get(id)));
});

app.put('/products/:id', (req, res) => {
  const current = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!current) return res.status(404).json({ error: 'not_found' });
  const next = { ...product(current), ...req.body };
  db.prepare("UPDATE products SET name = ?, description = ?, badge = ?, price_cents = ?, emoji = ?, updated_at = datetime('now') WHERE id = ?")
    .run(next.name, next.description, next.badge ?? null, Math.round(next.price * 100), next.emoji, req.params.id);
  res.json(product(db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id)));
});

app.get('/feed', (_req, res) => {
  const rows = db.prepare('SELECT * FROM feed_items ORDER BY created_at DESC').all();
  res.json(rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    author: { name: r.author_name, handle: r.author_handle, avatar: r.avatar, bio: r.author_bio },
    text: r.text,
    label: r.label,
    cta: r.cta,
    likes: r.likes,
    createdAt: r.created_at,
  })));
});

app.get('/announcements', (_req, res) => {
  res.json(db.prepare('SELECT id, tag, title, body, created_at AS createdAt FROM announcements ORDER BY created_at DESC').all());
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`API on http://localhost:${port}`));
