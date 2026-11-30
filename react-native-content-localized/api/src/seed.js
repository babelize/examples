import { db, createSchema } from './db.js';

// Content written by the app team: what Babelize should translate.
const categories = [
  { id: 'coffee', name: 'Coffee', description: 'Beans and blends roasted every week.' },
  { id: 'gear', name: 'Brewing gear', description: 'Everything you need to brew at home.' },
  { id: 'merch', name: 'Merch', description: 'Mugs, totes and other things with our logo on them.' },
];

const products = [
  { id: 'p1', category_id: 'coffee', name: 'Light roast', emoji: '☕', price_cents: 1400, badge: 'Bestseller',
    description: 'A bright, fruity coffee with notes of orange and honey. Best as a pour-over.' },
  { id: 'p2', category_id: 'coffee', name: 'Dark roast', emoji: '☕', price_cents: 1400, badge: null,
    description: 'Bold and smoky, with a long chocolate finish. Strong enough for espresso, smooth enough for milk.' },
  { id: 'p3', category_id: 'coffee', name: 'Decaf house blend', emoji: '🌙', price_cents: 1300, badge: 'New',
    description: 'All the flavour, none of the caffeine. Made for late evenings.' },
  { id: 'p4', category_id: 'coffee', name: 'Orange blossom cold brew', emoji: '🧊', price_cents: 600, badge: 'Limited edition',
    description: 'Steeped for 18 hours, then finished with a hint of orange blossom.\n\nServe over ice. Keeps for 10 days in the fridge.' },
  { id: 'p5', category_id: 'gear', name: 'Pour-over kit', emoji: '🫖', price_cents: 3900, badge: null,
    description: 'A glass dripper, 100 paper filters and a gooseneck kettle. Everything you need for your first cup.' },
  { id: 'p6', category_id: 'gear', name: 'Hand grinder', emoji: '⚙️', price_cents: 5500, badge: 'Staff pick',
    description: 'Steel burrs with 40 grind settings, from fine espresso to coarse French press. Fits in a backpack.' },
  { id: 'p7', category_id: 'gear', name: 'Digital scale', emoji: '⚖️', price_cents: 2900, badge: null,
    description: 'Weighs to 0.1 g with a built-in timer. Light enough to travel, accurate enough for competitions.' },
  { id: 'p8', category_id: 'merch', name: 'Northwind mug', emoji: '🍵', price_cents: 1800, badge: null,
    description: 'A 350 ml stoneware mug with the Northwind logo. Dishwasher safe.' },
  { id: 'p9', category_id: 'merch', name: 'Canvas tote bag', emoji: '👜', price_cents: 1500, badge: 'Back in stock',
    description: 'Sturdy cotton tote, big enough for three bags of beans and a laptop.' },
];

const hoursAgo = (h) => new Date(Date.now() - h * 3600_000).toISOString();

// Posts are user-generated: Babelize must NOT translate them (text, names, bios).
// Promos are app content: their text, label and call to action should be translated.
const feed = [
  { id: 'f1', kind: 'post', author_name: 'Maya Chen', author_handle: '@mayabrews', avatar: '🧑‍🍳',
    author_bio: 'Home barista. Too many grinders.', text: 'Finally nailed my pour-over ratio: 1:16, 94°C, 3 minutes. Game changer!!', likes: 128, created_at: hoursAgo(1) },
  { id: 'f2', kind: 'promo', author_name: 'Northwind', author_handle: '@northwind', avatar: '🌲',
    text: 'Free shipping on orders over $40 this weekend. Stock up on your favourite beans.', label: 'Sponsored', cta: 'Shop now', likes: 42, created_at: hoursAgo(2) },
  { id: 'f3', kind: 'post', author_name: 'Lucía Fernández', author_handle: '@luciacafe', avatar: '👩🏽',
    author_bio: 'Café de especialidad en Madrid ☕', text: '¿Alguien ha probado el nuevo cold brew de naranja? Me encantó 🍊', likes: 56, created_at: hoursAgo(3) },
  { id: 'f4', kind: 'post', author_name: 'Arjun Mehta', author_handle: '@arjun.m', avatar: '🧔🏽',
    author_bio: 'Coffee + code', text: 'Unpopular opinion: dark roast is underrated. Fight me.', likes: 311, created_at: hoursAgo(5) },
  { id: 'f5', kind: 'promo', author_name: 'Northwind', author_handle: '@northwind', avatar: '🌲',
    text: 'Our hand grinder is back in stock. 40 grind settings, steel burrs, fits in a backpack.', label: 'New arrival', cta: 'See details', likes: 87, created_at: hoursAgo(8) },
  { id: 'f6', kind: 'post', author_name: 'Kenji Watanabe', author_handle: '@kenji_w', avatar: '🧑🏻',
    author_bio: '東京のコーヒー好き', text: '今朝のライトロースト、最高でした。', likes: 74, created_at: hoursAgo(12) },
  { id: 'f7', kind: 'post', author_name: 'Sam Okafor', author_handle: '@samdrinkscoffee', avatar: '🧑🏿',
    author_bio: null, text: 'Tried the decaf at 9pm and still slept like a baby. Recommend.', likes: 19, created_at: hoursAgo(20) },
];

const announcements = [
  { id: 'a1', tag: 'Update', title: 'Order tracking is here',
    body: 'You can now follow your order from roastery to doorstep. Open Orders and tap any order to see where it is.', created_at: hoursAgo(4) },
  { id: 'a2', tag: 'Event', title: 'Live cupping on Saturday',
    body: 'Join our head roaster for a live tasting of three new coffees. Bring a mug and your questions.', created_at: hoursAgo(30) },
  { id: 'a3', tag: 'Tip', title: 'Store your beans the right way',
    body: 'Keep beans in an airtight container away from light and heat. Never in the fridge: it adds moisture and takes away flavour.', created_at: hoursAgo(72) },
];

createSchema();
db.exec('DELETE FROM products; DELETE FROM categories; DELETE FROM feed_items; DELETE FROM announcements;');

const insert = (table, rows) => {
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`);
  for (const row of rows) stmt.run(...cols.map((c) => row[c] ?? null));
};

const feedRows = feed.map((f) => ({ author_bio: null, label: null, cta: null, ...f }));

insert('categories', categories);
insert('products', products);
insert('feed_items', feedRows);
insert('announcements', announcements);

console.log(`Seeded ${categories.length} categories, ${products.length} products, ${feed.length} feed items, ${announcements.length} announcements.`);
