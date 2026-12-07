'use strict';

const { Router } = require('express');
const { db } = require('./db');
const { getAdminAccount } = require('./auth');

const router = Router();
const route = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const clean = (value, length) => typeof value === 'string' ? value.trim().slice(0, length) : '';
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const defaults = {
  businessName: 'Sun Diverse Group', email: 'info@sundiversegroup.co.za', phone: '069 637 0582',
  lowStockThreshold: 8, currency: 'ZAR', orderNotifications: true, quoteNotifications: true,
};
const hideId = { _id: 0 };
const orderStatuses = ['processing', 'ready', 'completed', 'cancelled'];
const quoteStatuses = ['new', 'reviewing', 'quoted', 'approved', 'declined'];

router.use(route(async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method !== 'GET' && (!req.is('application/json') || ['cross-site', 'same-site'].includes(req.get('sec-fetch-site')))) {
    fail(403, 'Make changes from the admin workspace.');
  }
  if (!await getAdminAccount(req)) fail(401, 'Sign in as an administrator.');
  next();
}));

router.get('/dashboard', route(async (_req, res) => {
  const database = db();
  const [products, orders, quotes, accounts, settings] = await Promise.all([
    database.collection('products').find({}, { projection: hideId }).sort({ name: 1 }).toArray(),
    database.collection('orders').find({}, { projection: { _id: 0, 'payment.url': 0 } }).sort({ createdAt: -1 }).toArray(),
    database.collection('quotes').find({}, { projection: hideId }).sort({ createdAt: -1 }).toArray(),
    database.collection('customer_accounts').find({}, { projection: { _id: 0, firstName: 1, lastName: 1, email: 1, phone: 1, createdAt: 1 } }).toArray(),
    database.collection('store_settings').findOne({ _id: 'commerce' }),
  ]);
  const { _id, ...savedSettings } = settings || {};
  res.json({ products, orders, quotes, accounts, settings: { ...defaults, ...savedSettings } });
}));

async function saveProduct(req, res) {
  const products = db().collection('products');
  const id = req.params.id;
  const existing = id ? await products.findOne({ id }) : null;
  if (id && !existing) fail(404, 'Product not found.');
  const input = req.body || {};
  const name = clean(input.name, 150);
  const productSlug = clean(input.slug, 120);
  const fields = Object.fromEntries(['sku', 'brand', 'category', 'coatingType', 'finish', 'description']
    .map((key) => [key, clean(input[key], key === 'description' ? 4000 : 120)]));
  const image = clean(input.image, 400);
  const sizeLabel = clean(input.sizeLabel, 60);
  const colorName = clean(input.colorName, 80);
  const colorHex = clean(input.colorHex, 8);
  const features = clean(input.features, 1000).split(',').map((item) => item.trim()).filter(Boolean);
  const environments = clean(input.environments, 200).split(',').map((item) => item.trim()).filter(Boolean);
  const { pricingMode, status, stock, retailPrice } = input;
  if (!name || !slug.test(productSlug) || Object.values(fields).some((value) => !value) || !features.length ||
      !sizeLabel || !colorName || !/^#[0-9a-f]{6}$/i.test(colorHex) ||
      !['retail', 'quote'].includes(pricingMode) || !['published', 'draft', 'archived'].includes(status) ||
      (stock !== null && (!Number.isSafeInteger(stock) || stock < 0)) ||
      (pricingMode === 'retail' && (!Number.isFinite(retailPrice) || retailPrice <= 0 || retailPrice > 1_000_000))) {
    fail(400, 'Check the product details, stock and pricing.');
  }
  if (!/^(?:\/api\/images\/[0-9a-f]{24}|assets\/images\/(?:[\w-]+\/)*[\w][\w. -]*\.(?:png|jpe?g|webp|gif|svg))$/i.test(image)) {
    fail(400, 'Upload an image or choose a valid site image path.');
  }
  const makeKey = (label, fallback) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || fallback;
  const [primarySize, ...sizes] = existing?.availableSizes || [];
  const [primaryColor, ...colors] = existing?.availableColors || [];
  const now = new Date();
  const fieldsToSave = {
    ...fields, name, slug: productSlug, features, environments, status, pricingMode, stock,
    retailPrice: pricingMode === 'retail' ? retailPrice : null,
    images: [image, ...(existing?.images || []).slice(1)],
    specifications: { ...existing?.specifications, 'Pack size': sizeLabel, Finish: fields.finish },
    availableSizes: [{
      ...primarySize, label: sizeLabel, value: primarySize?.value || makeKey(sizeLabel, 'standard'),
      ...(pricingMode === 'retail' ? { price: retailPrice } : {}),
    }, ...sizes],
    availableColors: [{
      ...primaryColor, name: colorName, value: primaryColor?.value || makeKey(colorName, 'standard'),
      hex: colorHex, image: primaryColor?.image && primaryColor.image !== existing?.images?.[0] ? primaryColor.image : image,
    }, ...colors],
    updatedAt: now,
  };
  try {
    if (existing) {
      if (input.version !== (existing.updatedAt ? new Date(existing.updatedAt).toISOString() : null)) {
        fail(409, 'This product changed. Refresh the dashboard before saving again.');
      }
      const updated = await products.findOneAndUpdate(
        { id, updatedAt: existing.updatedAt ?? null }, { $set: fieldsToSave },
        { returnDocument: 'after', projection: hideId },
      );
      if (!updated) fail(409, 'This product changed. Refresh the dashboard before saving again.');
      return res.json(updated);
    }
    const product = {
      id: productSlug, ...fieldsToSave, createdAt: now, applications: [], surfaceTypes: [], coverage: null,
      customColorAvailable: false, bulkQuoteAvailable: true, minimumOrderQuantity: 1,
    };
    await products.insertOne({ ...product });
    return res.status(201).json(product);
  } catch (error) {
    if (error.code === 11000) fail(409, 'A product already uses that name in its URL.');
    throw error;
  }
}

router.post('/products', route(saveProduct));
router.put('/products/:id', route(saveProduct));

function statusRoute(collection, allowed) {
  return route(async (req, res) => {
    const status = req.body?.status;
    if (!allowed.includes(status)) fail(400, 'Select a valid status.');
    const filter = { id: req.params.id };
    if (collection === 'orders' && status !== 'cancelled') {
      filter['payment.status'] = 'paid';
      filter.status = { $nin: ['cancelled', 'paid_stock_review'] };
    }
    const records = db().collection(collection);
    const updated = await records.findOneAndUpdate(filter, { $set: { status, updatedAt: new Date() } }, {
      returnDocument: 'after', projection: collection === 'orders' ? { _id: 0, 'payment.url': 0 } : hideId,
    });
    if (updated) return res.json(updated);
    if (!await records.findOne({ id: req.params.id }, { projection: { _id: 1 } })) fail(404, 'Record not found.');
    fail(409, 'This order needs a confirmed payment and cleared stock before fulfilment.');
  });
}

router.patch('/orders/:id/status', statusRoute('orders', orderStatuses));
router.patch('/quotes/:id/status', statusRoute('quotes', quoteStatuses));

router.put('/settings', route(async (req, res) => {
  const input = req.body || {};
  const settings = {
    businessName: clean(input.businessName, 150), email: clean(input.email, 254), phone: clean(input.phone, 40),
    currency: 'ZAR', lowStockThreshold: input.lowStockThreshold,
    orderNotifications: input.orderNotifications === true, quoteNotifications: input.quoteNotifications === true,
  };
  if (!settings.businessName || !email.test(settings.email) || !settings.phone ||
      !Number.isSafeInteger(settings.lowStockThreshold) || settings.lowStockThreshold < 0) fail(400, 'Check the business settings.');
  await db().collection('store_settings').updateOne({ _id: 'commerce' }, { $set: settings }, { upsert: true });
  res.json(settings);
}));

module.exports = router;
