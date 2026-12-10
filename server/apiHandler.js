import { db, slugify } from './db.js';
import {
  hashPassword,
  verifyPassword,
  generateToken,
  hashToken,
  isOwnerRole,
  isSuperAdminRole
} from './auth.js';
import {
  SENEGAL_REGIONS,
  REGIONAL_PROFILES,
  PAYMENT_METHODS_SENEGAL,
  SUBSCRIPTION_PLANS_SENEGAL,
  CURATED_DISH_PHOTOS
} from '../src/data/initialData.js';

const PLAN_FEES = {
  Essentiel: 5000,
  Professionnel: 10000,
  Premium: 15000
};

const VALID_ORDER_STATUSES = ['En attente', 'Acceptée', 'En préparation', 'Prête', 'Servie'];
const VALID_SUB_METHODS = ['Wave', 'Orange Money', 'Free Money'];

function json(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) {
        reject(new Error('Fichier ou requête trop volumineuse'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON invalide'));
      }
    });
    req.on('error', reject);
  });
}

function getBearerToken(req) {
  const auth = req.headers.authorization || '';
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : null;
}

function getSession(req) {
  const token = getBearerToken(req);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const row = db.prepare(`
    SELECT s.token_hash, s.user_id, s.tenant_id, s.role, s.expires_at,
           u.name, u.email, u.phone
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(tokenHash);

  if (!row) return null;
  if (new Date(row.expires_at) < new Date()) {
    db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(tokenHash);
    return null;
  }
  return row;
}

function createSession(user) {
  const token = generateToken();
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString();
  db.prepare(`
    INSERT INTO sessions (token_hash, user_id, tenant_id, role, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(tokenHash, user.id, user.tenant_id || null, user.role, expiresAt, now.toISOString());
  return token;
}

function checkTenantExpiration(tenantId) {
  const tenant = db.prepare(`SELECT * FROM tenants WHERE id = ?`).get(tenantId);
  if (!tenant) return null;
  if (
    tenant.subscription_status === 'Actif' &&
    tenant.subscription_expires_at &&
    new Date(tenant.subscription_expires_at) < new Date()
  ) {
    db.prepare(`UPDATE tenants SET subscription_status = 'Expiré' WHERE id = ?`).run(tenantId);
    tenant.subscription_status = 'Expiré';
  }
  return tenant;
}

function serializeProfile(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    region: row.region,
    city: row.city,
    locality: row.locality,
    phone: row.phone,
    cuisineType: row.cuisine_type,
    description: row.description,
    bannerUrl: row.banner_url,
    plan: row.plan,
    monthlyFee: row.monthly_fee,
    subscriptionStatus: row.subscription_status,
    subscriptionExpiresAt: row.subscription_expires_at,
    renewalDate: row.renewal_date,
    createdAt: row.created_at
  };
}

function serializeMenuItem(m, includeCost = true) {
  return {
    id: m.id,
    name: m.name,
    category: m.category,
    description: m.description,
    price: m.price,
    ...(includeCost ? { costPrice: m.cost_price } : {}),
    imageUrl: m.image_url,
    available: Boolean(m.available),
    popular: Boolean(m.popular)
  };
}

function serializeOrder(o) {
  return {
    id: o.id,
    customerId: o.customer_id,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    customerAddress: o.customer_address,
    deliveryType: o.delivery_type,
    driverId: o.driver_id,
    driverName: o.driver_name,
    status: o.status,
    paymentStatus: o.payment_status,
    paymentMethod: o.payment_method,
    notes: o.notes,
    items: JSON.parse(o.items_json || '[]'),
    total: o.total,
    totalCost: o.total_cost,
    margin: o.margin,
    createdAt: o.created_at
  };
}

function buildTenantState(tenantId) {
  const row = checkTenantExpiration(tenantId);
  if (!row) return null;

  const profile = serializeProfile(row);
  const menuItems = db.prepare(`SELECT * FROM menu_items WHERE tenant_id = ? ORDER BY created_at DESC`).all(tenantId).map(m => serializeMenuItem(m, true));
  const drivers = db.prepare(`SELECT * FROM drivers WHERE tenant_id = ? ORDER BY created_at DESC`).all(tenantId).map(d => ({
    id: d.id,
    name: d.name,
    phone: d.phone,
    vehicle: d.vehicle,
    zone: d.zone,
    status: d.status,
    deliveriesCount: d.deliveries_count
  }));
  const customers = db.prepare(`SELECT * FROM customers WHERE tenant_id = ? ORDER BY last_order_at DESC, created_at DESC`).all(tenantId).map(c => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    address: c.address,
    ordersCount: c.orders_count,
    totalSpent: c.total_spent,
    lastOrderAt: c.last_order_at
  }));
  const orders = db.prepare(`SELECT * FROM orders WHERE tenant_id = ? ORDER BY created_at DESC`).all(tenantId).map(serializeOrder);
  const subscriptionPayments = db.prepare(`SELECT * FROM subscription_payments WHERE tenant_id = ? ORDER BY created_at DESC`).all(tenantId).map(sp => ({
    id: sp.id,
    plan: sp.plan,
    amountFcfa: sp.amount_fcfa,
    paymentMethod: sp.payment_method,
    payerPhone: sp.payer_phone,
    transactionReference: sp.transaction_reference,
    status: sp.status,
    confirmedAt: sp.confirmed_at,
    expiresAt: sp.expires_at,
    createdAt: sp.created_at
  }));

  return { profile, menuItems, drivers, customers, orders, subscriptionPayments };
}

function makeUniqueSlug(baseName) {
  const base = slugify(baseName);
  let candidate = base;
  let n = 1;
  while (db.prepare(`SELECT id FROM tenants WHERE slug = ?`).get(candidate)) {
    n++;
    candidate = `${base}-${n}`;
  }
  return candidate;
}

export async function handleApiRequest(req, res) {
  const urlObj = new URL(req.url, 'http://127.0.0.1');
  const pathname = urlObj.pathname;
  const method = req.method.toUpperCase();

  if (method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  try {
    // =========================================================================
    // 1. PUBLIC CONFIG & PUBLIC DIGITAL MENU (CLIENT SANS COMPTE)
    // =========================================================================
    if (pathname === '/api/public/config' && method === 'GET') {
      const demoMenus = db
        .prepare(`SELECT id, slug, name, region, city, cuisine_type, plan, banner_url FROM tenants ORDER BY created_at ASC LIMIT 6`)
        .all()
        .map(t => {
          const owner = db.prepare(`SELECT id, name, email FROM users WHERE tenant_id = ? AND role = 'proprietaire' LIMIT 1`).get(t.id);
          return {
            id: t.id,
            slug: t.slug,
            name: t.name,
            region: t.region,
            city: t.city,
            cuisineType: t.cuisine_type,
            plan: t.plan,
            bannerUrl: t.banner_url,
            owner
          };
        });

      return json(res, 200, {
        senegalRegions: SENEGAL_REGIONS,
        regionalProfiles: REGIONAL_PROFILES,
        paymentMethodsSenegal: PAYMENT_METHODS_SENEGAL,
        subscriptionPlansSenegal: SUBSCRIPTION_PLANS_SENEGAL,
        curatedDishPhotos: CURATED_DISH_PHOTOS,
        demoMenus
      });
    }

    const publicMenuMatch = pathname.match(/^\/api\/public\/menu\/([^/]+)$/);
    if (publicMenuMatch && method === 'GET') {
      const slug = decodeURIComponent(publicMenuMatch[1]);
      const tenant = db.prepare(`SELECT * FROM tenants WHERE slug = ? OR id = ?`).get(slug, slug);
      if (!tenant) {
        return json(res, 404, { error: 'Menu introuvable.' });
      }
      const menuItems = db
        .prepare(`SELECT * FROM menu_items WHERE tenant_id = ? ORDER BY popular DESC, created_at ASC`)
        .all(tenant.id)
        .map(m => serializeMenuItem(m, false));

      return json(res, 200, {
        restaurant: {
          id: tenant.id,
          slug: tenant.slug,
          name: tenant.name,
          region: tenant.region,
          city: tenant.city,
          locality: tenant.locality,
          phone: tenant.phone,
          cuisineType: tenant.cuisine_type,
          description: tenant.description,
          bannerUrl: tenant.banner_url
        },
        menuItems
      });
    }

    const publicOrderMatch = pathname.match(/^\/api\/public\/menu\/([^/]+)\/orders$/);
    if (publicOrderMatch && method === 'POST') {
      const slug = decodeURIComponent(publicOrderMatch[1]);
      const tenant = db.prepare(`SELECT * FROM tenants WHERE slug = ? OR id = ?`).get(slug, slug);
      if (!tenant) return json(res, 404, { error: 'Restaurant introuvable.' });

      const body = await readBody(req);
      const { customerName, customerPhone, customerAddress, deliveryType, paymentMethod, notes, items } = body;

      if (!customerName || !customerPhone || !Array.isArray(items) || items.length === 0) {
        return json(res, 400, { error: 'Veuillez indiquer votre nom, votre téléphone et au moins un plat.' });
      }

      // Toujours recalculer les prix et marges côté serveur depuis menu_items !
      const resolvedItems = [];
      let total = 0;
      let totalCost = 0;
      for (const reqItem of items) {
        const qty = Math.max(1, parseInt(reqItem.quantity, 10) || 1);
        const dbItem = db.prepare(`SELECT * FROM menu_items WHERE id = ? AND tenant_id = ? AND available = 1`).get(reqItem.id, tenant.id);
        if (!dbItem) {
          return json(res, 400, { error: 'Un des plats sélectionnés n’est plus disponible.' });
        }
        resolvedItems.push({
          id: dbItem.id,
          name: dbItem.name,
          price: dbItem.price,
          costPrice: dbItem.cost_price || 0,
          quantity: qty
        });
        total += dbItem.price * qty;
        totalCost += (dbItem.cost_price || 0) * qty;
      }
      const margin = total - totalCost;
      const nowIso = new Date().toISOString();

      // Upsert client dans le carnet clients du restaurant (par téléphone)
      const cleanPhone = String(customerPhone).trim();
      let customer = db.prepare(`SELECT * FROM customers WHERE tenant_id = ? AND phone = ?`).get(tenant.id, cleanPhone);
      let customerId;
      if (customer) {
        customerId = customer.id;
        db.prepare(`
          UPDATE customers
          SET name = ?, address = COALESCE(NULLIF(?, ''), address),
              orders_count = orders_count + 1, total_spent = total_spent + ?, last_order_at = ?
          WHERE id = ?
        `).run(customerName.trim(), (customerAddress || '').trim(), total, nowIso, customerId);
      } else {
        customerId = `cust-${Date.now().toString().slice(-5)}`;
        db.prepare(`
          INSERT INTO customers (id, tenant_id, name, phone, address, orders_count, total_spent, last_order_at, created_at)
          VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
        `).run(customerId, tenant.id, customerName.trim(), cleanPhone, (customerAddress || '').trim(), total, nowIso, nowIso);
      }

      const orderId = `CMD-${Date.now().toString().slice(-5)}`;
      db.prepare(`
        INSERT INTO orders (
          id, tenant_id, customer_id, customer_name, customer_phone, customer_address,
          delivery_type, driver_id, driver_name, status, payment_status, payment_method,
          notes, items_json, total, total_cost, margin, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, 'En attente', 'À encaisser', ?, ?, ?, ?, ?, ?, ?)
      `).run(
        orderId, tenant.id, customerId, customerName.trim(), cleanPhone, (customerAddress || '').trim(),
        deliveryType || 'Livraison', paymentMethod || 'Espèces', (notes || '').trim(),
        JSON.stringify(resolvedItems), total, totalCost, margin, nowIso
      );

      const created = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(orderId);
      return json(res, 201, { ok: true, order: serializeOrder(created) });
    }

    const publicTrackMatch = pathname.match(/^\/api\/public\/orders\/([^/]+)$/);
    if (publicTrackMatch && method === 'GET') {
      const orderId = publicTrackMatch[1];
      const ord = db.prepare(`SELECT id, status, payment_status, delivery_type, driver_name, total, created_at FROM orders WHERE id = ?`).get(orderId);
      if (!ord) return json(res, 404, { error: 'Commande introuvable.' });
      return json(res, 200, {
        order: {
          id: ord.id,
          status: ord.status,
          paymentStatus: ord.payment_status,
          deliveryType: ord.delivery_type,
          driverName: ord.driver_name,
          total: ord.total,
          createdAt: ord.created_at
        }
      });
    }

    // =========================================================================
    // 2. INSCRIPTION RESTAURANT (14 RÉGIONS + PAIEMENT WAVE/OM/FREE EN ATTENTE)
    // =========================================================================
    if (pathname === '/api/public/register' && method === 'POST') {
      const body = await readBody(req);
      const {
        name, region, city, locality, cuisineType, plan,
        ownerName, ownerEmail, phone, password,
        paymentMethod, payerPhone, transactionReference
      } = body;

      if (!name || !region || !city || !ownerName || !ownerEmail || !password) {
        return json(res, 400, { error: 'Veuillez remplir tous les champs obligatoires.' });
      }
      if (!SENEGAL_REGIONS.includes(region)) {
        return json(res, 400, { error: 'Région invalide parmi les 14 régions du Sénégal.' });
      }
      if (!VALID_SUB_METHODS.includes(paymentMethod)) {
        return json(res, 400, { error: 'Choisissez Wave, Orange Money ou Free Money.' });
      }
      if (!payerPhone || !transactionReference || String(transactionReference).trim().length < 4) {
        return json(res, 400, { error: 'Numéro payeur et référence de transfert requis.' });
      }

      const existing = db.prepare(`SELECT id FROM users WHERE LOWER(email) = LOWER(?)`).get(ownerEmail);
      if (existing) return json(res, 409, { error: 'Cet email est déjà utilisé.' });

      const chosenPlan = PLAN_FEES[plan] ? plan : 'Essentiel';
      const fee = PLAN_FEES[chosenPlan];
      const tenantId = `resto-${Date.now().toString().slice(-5)}`;
      const slug = makeUniqueSlug(name);
      const userId = `usr-${Date.now().toString().slice(-5)}`;
      const payId = `PAY-${Date.now().toString().slice(-6)}`;
      const nowIso = new Date().toISOString();

      db.prepare(`
        INSERT INTO tenants (
          id, slug, name, region, city, locality, phone, cuisine_type, description, banner_url,
          plan, monthly_fee, subscription_status, subscription_expires_at, renewal_date, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'En attente de paiement', NULL, NULL, ?)
      `).run(
        tenantId, slug, name.trim(), region, city.trim(), (locality || '').trim(),
        (phone || payerPhone).trim(), cuisineType || 'Restaurant Sénégalais',
        `Bienvenue chez ${name.trim()} à ${city.trim()} (${region}). Commandez directement en ligne !`,
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1600&auto=format&fit=crop',
        chosenPlan, fee, nowIso
      );

      db.prepare(`
        INSERT INTO users (id, tenant_id, name, email, phone, role, password_hash, pin, status, created_at)
        VALUES (?, ?, ?, ?, ?, 'proprietaire', ?, '1234', 'Actif', ?)
      `).run(userId, tenantId, ownerName.trim(), ownerEmail.trim(), (phone || payerPhone).trim(), hashPassword(password), nowIso);

      db.prepare(`
        INSERT INTO subscription_payments (
          id, tenant_id, plan, amount_fcfa, payment_method, payer_phone,
          transaction_reference, status, confirmed_at, expires_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'En attente', NULL, NULL, ?)
      `).run(payId, tenantId, chosenPlan, fee, paymentMethod, payerPhone.trim(), transactionReference.trim(), nowIso);

      // Plat exemple prêt à être modifié
      db.prepare(`
        INSERT INTO menu_items (id, tenant_id, name, category, description, price, cost_price, image_url, available, popular, created_at)
        VALUES (?, ?, 'Plat du Jour Maison', 'Plats', 'Décrivez votre spécialité et modifiez la photo ou le prix à tout moment.', 3000, 1100, ?, 1, 1, ?)
      `).run(`prod-${Date.now().toString().slice(-5)}`, tenantId, CURATED_DISH_PHOTOS[0].url, nowIso);

      const userRow = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId);
      const token = createSession(userRow);

      return json(res, 201, {
        token,
        user: { id: userRow.id, name: userRow.name, email: userRow.email, role: userRow.role, tenantId },
        state: buildTenantState(tenantId)
      });
    }

    // =========================================================================
    // 3. AUTHENTIFICATION
    // =========================================================================
    if (pathname === '/api/auth/superadmin/login' && method === 'POST') {
      const { email, password } = await readBody(req);
      const admin = db.prepare(`SELECT * FROM users WHERE LOWER(email) = LOWER(?) AND role = 'superadmin'`).get((email || '').trim());
      if (!admin || !verifyPassword(password || '', admin.password_hash)) {
        return json(res, 401, { error: 'Identifiants Super Administrateur invalides.' });
      }
      const token = createSession(admin);
      return json(res, 200, { token, user: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } });
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      const { email, password, pin, userId } = await readBody(req);
      let user = null;
      if (userId) {
        user = db.prepare(`SELECT * FROM users WHERE id = ? AND role != 'superadmin'`).get(userId);
      } else if (email) {
        user = db.prepare(`SELECT * FROM users WHERE LOWER(email) = LOWER(?) AND role != 'superadmin'`).get(email.trim());
      }
      if (!user) return json(res, 401, { error: 'Compte restaurant introuvable.' });

      const secret = password || pin;
      const okPass = secret ? verifyPassword(secret, user.password_hash) : false;
      const okPin = pin && user.pin === String(pin);
      if (!okPass && !okPin) {
        return json(res, 401, { error: 'Mot de passe ou code PIN incorrect.' });
      }

      const token = createSession(user);
      return json(res, 200, {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role, tenantId: user.tenant_id },
        state: buildTenantState(user.tenant_id)
      });
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      const token = getBearerToken(req);
      if (token) db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(hashToken(token));
      return json(res, 200, { ok: true });
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      const session = getSession(req);
      if (!session) return json(res, 401, { error: 'Non authentifié.' });
      if (isSuperAdminRole(session.role)) {
        return json(res, 200, { user: { id: session.user_id, name: session.name, email: session.email, role: session.role } });
      }
      return json(res, 200, {
        user: { id: session.user_id, name: session.name, email: session.email, role: session.role, tenantId: session.tenant_id },
        state: buildTenantState(session.tenant_id)
      });
    }

    // =========================================================================
    // 4. ESPACE SUPER ADMINISTRATEUR (EXCLUSIF)
    // =========================================================================
    if (pathname.startsWith('/api/superadmin')) {
      const session = getSession(req);
      if (!session) return json(res, 401, { error: 'Authentification Super Administrateur requise.' });
      if (!isSuperAdminRole(session.role)) return json(res, 403, { error: 'Accès réservé au Super Administrateur.' });

      if (pathname === '/api/superadmin/overview' && method === 'GET') {
        const tenantRows = db.prepare(`SELECT * FROM tenants ORDER BY created_at DESC`).all();
        const tenants = tenantRows.map(r => {
          const refreshed = checkTenantExpiration(r.id);
          const ordersCount = db.prepare(`SELECT COUNT(*) AS c FROM orders WHERE tenant_id = ?`).get(r.id).c;
          const dishesCount = db.prepare(`SELECT COUNT(*) AS c FROM menu_items WHERE tenant_id = ?`).get(r.id).c;
          return { profile: serializeProfile(refreshed), ordersCount, dishesCount };
        });

        const payments = db.prepare(`
          SELECT sp.*, t.name AS tenant_name, t.region AS tenant_region, t.city AS tenant_city
          FROM subscription_payments sp
          JOIN tenants t ON t.id = sp.tenant_id
          ORDER BY sp.created_at DESC
        `).all().map(p => ({
          id: p.id,
          tenantId: p.tenant_id,
          tenantName: p.tenant_name,
          tenantRegion: p.tenant_region,
          tenantCity: p.tenant_city,
          plan: p.plan,
          amountFcfa: p.amount_fcfa,
          paymentMethod: p.payment_method,
          payerPhone: p.payer_phone,
          transactionReference: p.transaction_reference,
          status: p.status,
          confirmedAt: p.confirmed_at,
          expiresAt: p.expires_at,
          createdAt: p.created_at
        }));

        return json(res, 200, { tenants, payments });
      }

      const confirmMatch = pathname.match(/^\/api\/superadmin\/payments\/([^/]+)\/confirm$/);
      if (confirmMatch && method === 'POST') {
        const payId = confirmMatch[1];
        const payment = db.prepare(`SELECT * FROM subscription_payments WHERE id = ?`).get(payId);
        if (!payment) return json(res, 404, { error: 'Paiement introuvable.' });

        const now = new Date();
        const expiresAt = new Date(now.getTime() + 30 * 24 * 3600 * 1000).toISOString();

        db.prepare(`UPDATE subscription_payments SET status = 'Confirmé', confirmed_at = ?, expires_at = ? WHERE id = ?`)
          .run(now.toISOString(), expiresAt, payId);
        db.prepare(`UPDATE tenants SET plan = ?, monthly_fee = ?, subscription_status = 'Actif', subscription_expires_at = ?, renewal_date = ? WHERE id = ?`)
          .run(payment.plan, payment.amount_fcfa, expiresAt, expiresAt.slice(0, 10), payment.tenant_id);

        return json(res, 200, { ok: true, message: 'Paiement confirmé et abonnement activé pour 30 jours.' });
      }

      const rejectMatch = pathname.match(/^\/api\/superadmin\/payments\/([^/]+)\/reject$/);
      if (rejectMatch && method === 'POST') {
        const payId = rejectMatch[1];
        const payment = db.prepare(`SELECT * FROM subscription_payments WHERE id = ?`).get(payId);
        if (!payment) return json(res, 404, { error: 'Paiement introuvable.' });
        db.prepare(`UPDATE subscription_payments SET status = 'Refusé' WHERE id = ?`).run(payId);
        db.prepare(`UPDATE tenants SET subscription_status = 'Paiement refusé' WHERE id = ? AND subscription_status = 'En attente de paiement'`)
          .run(payment.tenant_id);
        return json(res, 200, { ok: true, message: 'Paiement refusé.' });
      }

      const expireMatch = pathname.match(/^\/api\/superadmin\/tenants\/([^/]+)\/expire$/);
      if (expireMatch && method === 'POST') {
        const past = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
        db.prepare(`UPDATE tenants SET subscription_status = 'Expiré', subscription_expires_at = ?, renewal_date = ? WHERE id = ?`)
          .run(past, past.slice(0, 10), expireMatch[1]);
        return json(res, 200, { ok: true, message: 'Abonnement marqué comme expiré.' });
      }

      return json(res, 404, { error: 'Route Super Admin introuvable.' });
    }

    // =========================================================================
    // 5. ESPACE RESTAURANT ISOLÉ (PLATS, COMMANDES, CLIENTS, LIVREURS, MARGES)
    // =========================================================================
    const session = getSession(req);
    if (!session || !session.tenant_id || !isOwnerRole(session.role)) {
      return json(res, 401, { error: 'Connexion restaurant requise.' });
    }
    const tenantId = session.tenant_id;

    if (pathname === '/api/tenant/state' && method === 'GET') {
      return json(res, 200, buildTenantState(tenantId));
    }

    // --- MENU (AJOUTER, MODIFIER, SUPPRIMER, DISPONIBILITÉ) ---
    if (pathname === '/api/menu' && method === 'POST') {
      const b = await readBody(req);
      if (!b.name || b.price === undefined) return json(res, 400, { error: 'Nom et prix requis.' });
      const id = `prod-${Date.now().toString().slice(-5)}`;
      db.prepare(`
        INSERT INTO menu_items (id, tenant_id, name, category, description, price, cost_price, image_url, available, popular, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?)
      `).run(
        id, tenantId, b.name.trim(), b.category || 'Plats', (b.description || '').trim(),
        Math.round(Number(b.price) || 0), Math.round(Number(b.costPrice) || 0),
        (b.imageUrl || CURATED_DISH_PHOTOS[0].url).trim(), new Date().toISOString()
      );
      return json(res, 201, { ok: true, state: buildTenantState(tenantId) });
    }

    const menuUpdateMatch = pathname.match(/^\/api\/menu\/([^/]+)$/);
    if (menuUpdateMatch && method === 'PUT') {
      const itemId = menuUpdateMatch[1];
      const existing = db.prepare(`SELECT id FROM menu_items WHERE id = ? AND tenant_id = ?`).get(itemId, tenantId);
      if (!existing) return json(res, 404, { error: 'Plat introuvable.' });
      const b = await readBody(req);
      db.prepare(`
        UPDATE menu_items
        SET name = ?, category = ?, description = ?, price = ?, cost_price = ?, image_url = ?, available = ?
        WHERE id = ? AND tenant_id = ?
      `).run(
        b.name.trim(), b.category || 'Plats', (b.description || '').trim(),
        Math.round(Number(b.price) || 0), Math.round(Number(b.costPrice) || 0),
        (b.imageUrl || '').trim(), b.available ? 1 : 0, itemId, tenantId
      );
      return json(res, 200, { ok: true, state: buildTenantState(tenantId) });
    }

    const menuToggleMatch = pathname.match(/^\/api\/menu\/([^/]+)\/toggle$/);
    if (menuToggleMatch && method === 'PATCH') {
      const existing = db.prepare(`SELECT available FROM menu_items WHERE id = ? AND tenant_id = ?`).get(menuToggleMatch[1], tenantId);
      if (!existing) return json(res, 404, { error: 'Plat introuvable.' });
      db.prepare(`UPDATE menu_items SET available = ? WHERE id = ? AND tenant_id = ?`).run(existing.available ? 0 : 1, menuToggleMatch[1], tenantId);
      return json(res, 200, { ok: true, state: buildTenantState(tenantId) });
    }

    if (menuUpdateMatch && method === 'DELETE') {
      db.prepare(`DELETE FROM menu_items WHERE id = ? AND tenant_id = ?`).run(menuUpdateMatch[1], tenantId);
      return json(res, 200, { ok: true, state: buildTenantState(tenantId) });
    }

    // --- COMMANDES (STATUTS, ASSIGNATION LIVREUR, ENCAISSEMENT) ---
    const orderStatusMatch = pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
    if (orderStatusMatch && method === 'PATCH') {
      const { status } = await readBody(req);
      if (!VALID_ORDER_STATUSES.includes(status)) {
        return json(res, 400, { error: 'Statut invalide.' });
      }
      const ord = db.prepare(`SELECT * FROM orders WHERE id = ? AND tenant_id = ?`).get(orderStatusMatch[1], tenantId);
      if (!ord) return json(res, 404, { error: 'Commande introuvable.' });

      db.prepare(`UPDATE orders SET status = ? WHERE id = ? AND tenant_id = ?`).run(status, ord.id, tenantId);
      if (status === 'Servie' && ord.driver_id) {
        db.prepare(`UPDATE drivers SET status = 'Disponible', deliveries_count = deliveries_count + 1 WHERE id = ? AND tenant_id = ?`)
          .run(ord.driver_id, tenantId);
      }
      return json(res, 200, { ok: true, state: buildTenantState(tenantId) });
    }

    const orderDriverMatch = pathname.match(/^\/api\/orders\/([^/]+)\/driver$/);
    if (orderDriverMatch && method === 'PATCH') {
      const { driverId } = await readBody(req);
      const ord = db.prepare(`SELECT id FROM orders WHERE id = ? AND tenant_id = ?`).get(orderDriverMatch[1], tenantId);
      if (!ord) return json(res, 404, { error: 'Commande introuvable.' });

      if (!driverId) {
        db.prepare(`UPDATE orders SET driver_id = NULL, driver_name = NULL WHERE id = ? AND tenant_id = ?`).run(ord.id, tenantId);
      } else {
        const drv = db.prepare(`SELECT id, name FROM drivers WHERE id = ? AND tenant_id = ?`).get(driverId, tenantId);
        if (!drv) return json(res, 404, { error: 'Livreur introuvable.' });
        db.prepare(`UPDATE orders SET driver_id = ?, driver_name = ? WHERE id = ? AND tenant_id = ?`).run(drv.id, drv.name, ord.id, tenantId);
        db.prepare(`UPDATE drivers SET status = 'En livraison' WHERE id = ? AND tenant_id = ?`).run(drv.id, tenantId);
      }
      return json(res, 200, { ok: true, state: buildTenantState(tenantId) });
    }

    const orderSettleMatch = pathname.match(/^\/api\/orders\/([^/]+)\/settle$/);
    if (orderSettleMatch && method === 'POST') {
      const { paymentMethod } = await readBody(req);
      const ord = db.prepare(`SELECT id FROM orders WHERE id = ? AND tenant_id = ?`).get(orderSettleMatch[1], tenantId);
      if (!ord) return json(res, 404, { error: 'Commande introuvable.' });
      db.prepare(`UPDATE orders SET payment_status = 'Payée', payment_method = COALESCE(?, payment_method) WHERE id = ? AND tenant_id = ?`)
        .run(paymentMethod || null, ord.id, tenantId);
      return json(res, 200, { ok: true, state: buildTenantState(tenantId) });
    }

    // --- LIVREURS (PROPRES AU RESTAURANT) ---
    if (pathname === '/api/drivers' && method === 'POST') {
      const b = await readBody(req);
      if (!b.name || !b.phone) return json(res, 400, { error: 'Nom et téléphone du livreur requis.' });
      const id = `drv-${Date.now().toString().slice(-5)}`;
      db.prepare(`
        INSERT INTO drivers (id, tenant_id, name, phone, vehicle, zone, status, deliveries_count, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'Disponible', 0, ?)
      `).run(id, tenantId, b.name.trim(), b.phone.trim(), b.vehicle || 'Scooter Jakarta', (b.zone || '').trim(), new Date().toISOString());
      return json(res, 201, { ok: true, state: buildTenantState(tenantId) });
    }

    const driverMatch = pathname.match(/^\/api\/drivers\/([^/]+)$/);
    if (driverMatch && method === 'PATCH') {
      const { status } = await readBody(req);
      db.prepare(`UPDATE drivers SET status = ? WHERE id = ? AND tenant_id = ?`).run(status || 'Disponible', driverMatch[1], tenantId);
      return json(res, 200, { ok: true, state: buildTenantState(tenantId) });
    }

    if (driverMatch && method === 'DELETE') {
      db.prepare(`DELETE FROM drivers WHERE id = ? AND tenant_id = ?`).run(driverMatch[1], tenantId);
      return json(res, 200, { ok: true, state: buildTenantState(tenantId) });
    }

    // --- PROFIL RESTAURANT & PAIEMENT ABONNEMENT ---
    if (pathname === '/api/profile' && method === 'PUT') {
      const b = await readBody(req);
      const region = SENEGAL_REGIONS.includes(b.region) ? b.region : 'Dakar';
      db.prepare(`
        UPDATE tenants
        SET name = ?, region = ?, city = ?, locality = ?, phone = ?, cuisine_type = ?, description = ?, banner_url = ?
        WHERE id = ?
      `).run(
        (b.name || 'Mon Restaurant').trim(), region, (b.city || region).trim(),
        (b.locality || '').trim(), (b.phone || '').trim(), (b.cuisineType || '').trim(),
        (b.description || '').trim(), (b.bannerUrl || '').trim(), tenantId
      );
      return json(res, 200, { ok: true, state: buildTenantState(tenantId) });
    }

    if (pathname === '/api/subscriptions/pay' && method === 'POST') {
      const { plan, paymentMethod, payerPhone, transactionReference } = await readBody(req);
      if (!PLAN_FEES[plan]) return json(res, 400, { error: 'Formule invalide.' });
      if (!VALID_SUB_METHODS.includes(paymentMethod)) return json(res, 400, { error: 'Moyen de paiement invalide.' });
      if (!payerPhone || !transactionReference || String(transactionReference).trim().length < 4) {
        return json(res, 400, { error: 'Numéro payeur et référence requis.' });
      }
      const amount = PLAN_FEES[plan];
      const payId = `PAY-${Date.now().toString().slice(-6)}`;
      db.prepare(`
        INSERT INTO subscription_payments (
          id, tenant_id, plan, amount_fcfa, payment_method, payer_phone,
          transaction_reference, status, confirmed_at, expires_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'En attente', NULL, NULL, ?)
      `).run(payId, tenantId, plan, amount, paymentMethod, payerPhone.trim(), transactionReference.trim(), new Date().toISOString());

      return json(res, 201, {
        ok: true,
        message: `Paiement ${paymentMethod} envoyé. L'abonnement ${plan} sera activé après confirmation réelle.`,
        state: buildTenantState(tenantId)
      });
    }

    return json(res, 404, { error: 'Endpoint API introuvable.' });
  } catch (err) {
    return json(res, 500, { error: err.message || 'Erreur interne du serveur.' });
  }
}
