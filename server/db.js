import { DatabaseSync, backup } from 'node:sqlite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { ALL_CATEGORIES, PRODUCTS } from '../src/data/mockData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'organic_bandi.db');
const BACKUP_DIR = path.join(__dirname, 'backups');

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function runMigrations() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT DEFAULT '',
      password_hash TEXT DEFAULT '',
      avatar_url TEXT DEFAULT '/images/avatar-priya.jpg',
      address TEXT DEFAULT '',
      customer_type TEXT DEFAULT 'New',
      active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customer_addresses (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      address TEXT NOT NULL,
      is_default INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT DEFAULT '',
      image_url TEXT NOT NULL,
      active INTEGER DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      weight TEXT DEFAULT '',
      price REAL NOT NULL,
      mrp REAL DEFAULT 0,
      discount TEXT DEFAULT '',
      category_id TEXT NOT NULL,
      sub_filter TEXT DEFAULT 'All',
      popular_rank INTEGER DEFAULT 99,
      featured INTEGER DEFAULT 0,
      active INTEGER DEFAULT 1,
      image_url TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES customers(id),
      customer_name TEXT NOT NULL,
      customer_phone_at_order TEXT DEFAULT '',
      delivery_phone TEXT DEFAULT '',
      delivery_address TEXT NOT NULL,
      total_amount REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      razorpay_payment_id TEXT DEFAULT '',
      order_status TEXT NOT NULL DEFAULT 'Pending',
      shiprocket_id TEXT DEFAULT '',
      invoice_s3_key TEXT DEFAULT '',
      idempotency_key TEXT UNIQUE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      product_image TEXT NOT NULL,
      weight TEXT DEFAULT '',
      unit_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      line_total REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      customer_id TEXT NOT NULL REFERENCES customers(id),
      txn_id TEXT NOT NULL,
      amount REAL NOT NULL,
      method TEXT NOT NULL,
      status TEXT NOT NULL,
      screenshot_s3_key TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      note TEXT DEFAULT '',
      changed_by TEXT DEFAULT 'system',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      audience TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS website_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      discount_type TEXT DEFAULT 'flat',
      discount_value REAL DEFAULT 0,
      min_order REAL DEFAULT 0,
      active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS shipments (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      shiprocket_order_id TEXT DEFAULT '',
      shipment_id TEXT DEFAULT '',
      awb_code TEXT DEFAULT '',
      courier_name TEXT DEFAULT '',
      pickup_scheduled_at TEXT DEFAULT '',
      label_url TEXT DEFAULT '',
      manifest_url TEXT DEFAULT '',
      tracking_status TEXT DEFAULT 'Pending',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT DEFAULT '',
      details_json TEXT DEFAULT '{}',
      created_at TEXT NOT NULL
    );
  `);

  // Safe non-destructive column migrations for existing production DBs
  const safeAlters = [
    "ALTER TABLE categories ADD COLUMN description TEXT DEFAULT ''",
    "ALTER TABLE categories ADD COLUMN icon TEXT DEFAULT 'leaf'",
    "ALTER TABLE categories ADD COLUMN parent_id TEXT DEFAULT ''",
    "ALTER TABLE categories ADD COLUMN display_order INTEGER DEFAULT 0",
    "ALTER TABLE categories ADD COLUMN slug TEXT DEFAULT ''",
    "ALTER TABLE products ADD COLUMN sku TEXT DEFAULT ''",
    "ALTER TABLE products ADD COLUMN subcategory TEXT DEFAULT ''",
    "ALTER TABLE products ADD COLUMN brand TEXT DEFAULT 'Organic Bandi'",
    "ALTER TABLE products ADD COLUMN description TEXT DEFAULT ''",
    "ALTER TABLE products ADD COLUMN images_json TEXT DEFAULT '[]'",
    "ALTER TABLE products ADD COLUMN stock INTEGER DEFAULT 50",
    "ALTER TABLE products ADD COLUMN unit TEXT DEFAULT 'kg'",
    "ALTER TABLE products ADD COLUMN variants_json TEXT DEFAULT '[]'",
    "ALTER TABLE products ADD COLUMN organic_certification TEXT DEFAULT 'NPOP / FSSAI Certified Organic'",
    "ALTER TABLE products ADD COLUMN manufacturer_details TEXT DEFAULT 'Organic Bandi Farms, Hyderabad'",
    "ALTER TABLE orders ADD COLUMN shipping_charges REAL DEFAULT 0",
    "ALTER TABLE orders ADD COLUMN awb_code TEXT DEFAULT ''",
    "ALTER TABLE orders ADD COLUMN courier_name TEXT DEFAULT ''",
    "ALTER TABLE orders ADD COLUMN shipment_status TEXT DEFAULT ''",
    "ALTER TABLE orders ADD COLUMN tracking_url TEXT DEFAULT ''",
    "ALTER TABLE orders ADD COLUMN stock_restored INTEGER DEFAULT 0",
  ];
  for (const sql of safeAlters) {
    try {
      db.exec(sql);
    } catch {
      /* column already exists */
    }
  }

  const now = new Date().toISOString();

  const catCount = db.prepare('SELECT COUNT(*) as c FROM categories').get().c;
  if (catCount === 0) {
    const insCat = db.prepare(
      'INSERT OR IGNORE INTO categories (id, title, subtitle, image_url, active, updated_at) VALUES (?, ?, ?, ?, 1, ?)'
    );
    for (const c of ALL_CATEGORIES) {
      insCat.run(c.id, c.title.replace(/\n/g, ' '), 'Active Products', c.image, now);
    }
  }

  const prodCount = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
  if (prodCount === 0) {
    const insProd = db.prepare(
      `INSERT OR IGNORE INTO products
       (id, name, weight, price, mrp, discount, category_id, sub_filter, popular_rank, featured, active, image_url, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
    );
    for (const p of PRODUCTS) {
      insProd.run(
        p.id,
        p.name,
        p.weight || '',
        Number(p.price),
        Number(p.mrp || p.price),
        p.discount || '',
        p.category || 'groceries',
        p.subFilter || 'All',
        Number(p.popularRank ?? 99),
        p.featured ? 1 : 0,
        p.image,
        now
      );
    }
  }
}

export async function backupDatabase() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = path.join(BACKUP_DIR, `organic_bandi_${stamp}.db`);
  await backup(db, dest);
  return dest;
}

export function withTransaction(fn) {
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      /* ignore */
    }
    throw err;
  }
}

runMigrations();
