import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { INITIAL_TENANTS } from '../src/data/initialData.js';
import { hashPassword } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'restoflow_menu.sqlite');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(DB_PATH);

export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `resto-${Date.now().toString().slice(-4)}`;
}

export function initDatabase() {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS tenants (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      locality TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      cuisine_type TEXT DEFAULT 'Restaurant',
      description TEXT DEFAULT '',
      banner_url TEXT DEFAULT '',
      plan TEXT NOT NULL DEFAULT 'Essentiel',
      monthly_fee INTEGER NOT NULL DEFAULT 5000,
      subscription_status TEXT NOT NULL DEFAULT 'En attente de paiement',
      subscription_expires_at TEXT,
      renewal_date TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      tenant_id TEXT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      role TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      pin TEXT DEFAULT '1234',
      status TEXT DEFAULT 'Actif',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      tenant_id TEXT,
      role TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT DEFAULT '',
      price INTEGER NOT NULL,
      cost_price INTEGER DEFAULT 0,
      image_url TEXT DEFAULT '',
      available INTEGER DEFAULT 1,
      popular INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS drivers (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      vehicle TEXT DEFAULT 'Scooter Jakarta',
      zone TEXT DEFAULT '',
      status TEXT DEFAULT 'Disponible',
      deliveries_count INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT DEFAULT '',
      orders_count INTEGER DEFAULT 0,
      total_spent INTEGER DEFAULT 0,
      last_order_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      customer_id TEXT,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_address TEXT DEFAULT '',
      delivery_type TEXT DEFAULT 'Livraison',
      driver_id TEXT,
      driver_name TEXT,
      status TEXT NOT NULL DEFAULT 'En attente',
      payment_status TEXT NOT NULL DEFAULT 'À encaisser',
      payment_method TEXT DEFAULT 'Espèces',
      notes TEXT DEFAULT '',
      items_json TEXT NOT NULL,
      total INTEGER NOT NULL,
      total_cost INTEGER DEFAULT 0,
      margin INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscription_payments (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      plan TEXT NOT NULL,
      amount_fcfa INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      payer_phone TEXT NOT NULL,
      transaction_reference TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'En attente',
      confirmed_at TEXT,
      expires_at TEXT,
      created_at TEXT NOT NULL
    );
  `);

  seedIfNeeded();
}

function seedIfNeeded() {
  const adminEmail = process.env.RESTOFLOW_ADMIN_EMAIL || 'assia@restoflow.sn';
  const adminPassword = process.env.RESTOFLOW_ADMIN_PASSWORD || 'RestoFlow@2026!';

  const existingAdmin = db.prepare(`SELECT id FROM users WHERE role = 'superadmin' LIMIT 1`).get();
  if (!existingAdmin) {
    db.prepare(`
      INSERT INTO users (id, tenant_id, name, email, phone, role, password_hash, pin, status, created_at)
      VALUES (?, NULL, ?, ?, ?, 'superadmin', ?, '0000', 'Actif', ?)
    `).run(
      'superadmin-01',
      'Assia (Super Administrateur)',
      adminEmail,
      '+221 77 000 00 01',
      hashPassword(adminPassword),
      new Date().toISOString()
    );
  }

  const tenantCount = db.prepare(`SELECT COUNT(*) AS count FROM tenants`).get().count;
  if (tenantCount > 0) return;

  const nowIso = new Date().toISOString();
  const plus30Days = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();

  Object.values(INITIAL_TENANTS).forEach((t) => {
    const p = t.profile;
    db.prepare(`
      INSERT INTO tenants (
        id, slug, name, region, city, locality, phone, cuisine_type, description, banner_url,
        plan, monthly_fee, subscription_status, subscription_expires_at, renewal_date, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Actif', ?, ?, ?)
    `).run(
      p.id, p.slug, p.name, p.region, p.city, p.locality || '', p.phone || '',
      p.cuisineType || 'Restaurant', p.description || '', p.bannerUrl || '',
      p.plan, p.monthlyFee, plus30Days, plus30Days.slice(0, 10), nowIso
    );

    const o = t.owner;
    db.prepare(`
      INSERT INTO users (id, tenant_id, name, email, phone, role, password_hash, pin, status, created_at)
      VALUES (?, ?, ?, ?, ?, 'proprietaire', ?, ?, 'Actif', ?)
    `).run(o.id, p.id, o.name, o.email, o.phone, hashPassword(o.pin || '1111'), o.pin || '1111', nowIso);

    (t.menuItems || []).forEach(m => {
      db.prepare(`
        INSERT INTO menu_items (id, tenant_id, name, category, description, price, cost_price, image_url, available, popular, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        m.id, p.id, m.name, m.category, m.description || '', m.price, m.costPrice || 0,
        m.imageUrl || '', m.available ? 1 : 0, m.popular ? 1 : 0, nowIso
      );
    });

    (t.drivers || []).forEach(d => {
      db.prepare(`
        INSERT INTO drivers (id, tenant_id, name, phone, vehicle, zone, status, deliveries_count, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(d.id, p.id, d.name, d.phone, d.vehicle, d.zone || '', d.status || 'Disponible', d.deliveriesCount || 0, nowIso);
    });

    (t.customers || []).forEach(c => {
      db.prepare(`
        INSERT INTO customers (id, tenant_id, name, phone, address, orders_count, total_spent, last_order_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(c.id, p.id, c.name, c.phone, c.address || '', c.ordersCount || 1, c.totalSpent || 0, nowIso, nowIso);
    });

    (t.orders || []).forEach(ord => {
      db.prepare(`
        INSERT INTO orders (
          id, tenant_id, customer_id, customer_name, customer_phone, customer_address,
          delivery_type, driver_id, driver_name, status, payment_status, payment_method,
          notes, items_json, total, total_cost, margin, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        ord.id, p.id, ord.customerId || null, ord.customerName, ord.customerPhone, ord.customerAddress || '',
        ord.deliveryType || 'Livraison', ord.driverId || null, ord.driverName || null,
        ord.status, ord.paymentStatus || 'À encaisser', ord.paymentMethod || 'Wave',
        ord.notes || '', JSON.stringify(ord.items || []), ord.total, ord.totalCost || 0, ord.margin || 0, nowIso
      );
    });

    db.prepare(`
      INSERT INTO subscription_payments (
        id, tenant_id, plan, amount_fcfa, payment_method, payer_phone,
        transaction_reference, status, confirmed_at, expires_at, created_at
      ) VALUES (?, ?, ?, ?, 'Wave', ?, ?, 'Confirmé', ?, ?, ?)
    `).run(
      `PAY-${p.id}-INIT`, p.id, p.plan, p.monthlyFee, p.phone || '+221 77 000 00 00',
      `WV-${p.id.toUpperCase()}-INIT`, nowIso, plus30Days, nowIso
    );
  });
}

initDatabase();
