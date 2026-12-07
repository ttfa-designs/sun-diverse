'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { db, imageBucket, startSession } = require('./db');
const { saveProductImage } = require('./product-images');
const catalogue = require('../assets/js/shop/shop-data');
const { clean, validateCustomer, validateDelivery } = require('./validation');

const publicProduct = (product) => {
  const { _id, ...safe } = product;
  return safe;
};

async function seedProducts() {
  const products = db().collection('products');
  if (await products.estimatedDocumentCount()) return;
  const now = new Date();
  await products.insertMany(catalogue.products.map((product, index) => ({
    ...product,
    sku: product.sku || `SDG-${String(index + 1).padStart(3, '0')}`,
    stock: product.pricingMode === 'retail' ? [18, 7, 24][index % 3] : null,
    status: 'published', createdAt: now, updatedAt: now,
  })));
}

async function migrateProductImages() {
  const products = db().collection('products');
  const root = path.join(__dirname, '..');
  for (const product of await products.find({}).toArray()) {
    const replacements = new Map();
    const imagePaths = new Set([
      ...(product.images || []),
      ...(product.availableColors || []).map((colour) => colour.image).filter(Boolean),
    ].filter((value) => !String(value).startsWith('/api/images/')));
    for (const sourcePath of imagePaths) {
      const absolutePath = path.resolve(root, sourcePath);
      if (!absolutePath.startsWith(`${path.join(root, 'assets', 'images')}${path.sep}`) || !fs.existsSync(absolutePath)) continue;
      let file = await imageBucket().find({ 'metadata.sourcePath': sourcePath }).limit(1).next();
      if (!file) {
        const image = await saveProductImage(await fs.promises.readFile(absolutePath), sourcePath, { sourcePath });
        file = { _id: image.id };
      }
      replacements.set(sourcePath, `/api/images/${file._id}`);
    }
    if (!replacements.size) continue;
    await products.updateOne({ _id: product._id }, { $set: {
      images: (product.images || []).map((image) => replacements.get(image) || image),
      availableColors: (product.availableColors || []).map((colour) => ({ ...colour, image: replacements.get(colour.image) || colour.image })),
      updatedAt: new Date(),
    } });
  }
}

async function listProducts() {
  return (await db().collection('products').find({ status: 'published' }).sort({ name: 1 }).toArray()).map(publicProduct);
}

function orderReference() {
  return `SD-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function prepareOrder(input, accountId) {
  const customer = validateCustomer(input.customer);
  const delivery = validateDelivery(input.delivery);
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) {
    const error = new Error('Your cart is empty or contains too many items.'); error.status = 400; throw error;
  }

  const requested = input.items.map((line) => ({
    productId: clean(line.productId, 100), size: clean(line.size, 100),
    color: clean(line.color, 100), quantity: Math.min(999, Math.max(1, Number.parseInt(line.quantity, 10) || 1)),
  }));
  const products = await db().collection('products').find({ id: { $in: [...new Set(requested.map((line) => line.productId))] }, status: 'published' }).toArray();
  const byId = new Map(products.map((product) => [product.id, product]));
  const quantities = new Map();
  const items = requested.map((line) => {
    const product = byId.get(line.productId);
    if (!product || product.pricingMode !== 'retail') { const error = new Error('A product in your cart is no longer available online.'); error.status = 409; throw error; }
    const quantity = (quantities.get(product.id) || 0) + line.quantity;
    quantities.set(product.id, quantity);
    if (Number.isFinite(product.stock) && product.stock < quantity) { const error = new Error(`Only ${product.stock} unit(s) of ${product.name} are currently available.`); error.status = 409; throw error; }
    const size = product.availableSizes?.find((option) => option.value === line.size);
    if (!size || !product.availableColors?.some((option) => option.value === line.color)) {
      throw Object.assign(new Error(`Review the size and colour for ${product.name} in your cart.`), { status: 409 });
    }
    const unitPrice = Number(size?.price ?? product.retailPrice);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) { const error = new Error(`${product.name} does not have a valid online price.`); error.status = 409; throw error; }
    return { ...line, name: product.name, sku: product.sku, size: size.value, unitPrice, lineTotal: unitPrice * line.quantity };
  });
  const total = Number(items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
  if (input.reviewedTotal !== undefined && input.reviewedTotal !== total) {
    throw Object.assign(new Error('Product pricing changed. Refresh checkout to review the updated subtotal.'), { status: 409 });
  }
  const order = {
    id: orderReference(), customer, delivery, items, total, currency: 'ZAR',
    ...(accountId ? { accountId } : {}),
    status: 'awaiting_payment', payment: { provider: 'bobpay', status: 'unpaid' },
    createdAt: new Date(), updatedAt: new Date(),
  };
  await db().collection('orders').insertOne(order);
  return order;
}

async function savePaymentLink(orderId, paymentLink) {
  await db().collection('orders').updateOne({ id: orderId }, { $set: { 'payment.url': paymentLink.url, updatedAt: new Date() } });
}

async function savePaymentFailure(orderId, message) {
  await db().collection('orders').updateOne({ id: orderId }, { $set: { 'payment.status': 'initialisation_failed', 'payment.error': clean(message, 300), updatedAt: new Date() } });
}

async function findOrder(id) {
  return db().collection('orders').findOne({ id });
}

async function createQuote(input) {
  const customer = validateCustomer(input.customer);
  const requestedProducts = Array.isArray(input.products) ? input.products.slice(0, 50) : [];
  if (!requestedProducts.length) throw Object.assign(new Error('Add at least one product to the quote.'), { status: 400 });
  const ids = requestedProducts.map((item) => clean(item.productId, 100));
  const products = await db().collection('products').find({ id: { $in: [...new Set(ids)] } }).project({ id: 1, name: 1 }).toArray();
  const names = new Map(products.map((product) => [product.id, product.name]));
  if (names.size !== new Set(ids).size) throw Object.assign(new Error('A selected product is no longer available.'), { status: 409 });
  const quote = {
    id: `QT-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    customer: { ...customer, type: clean(input.customer?.type, 80) },
    location: clean(input.location, 180),
    products: requestedProducts.map((item) => ({ productId: clean(item.productId, 100), name: names.get(clean(item.productId, 100)), quantity: Math.min(99999, Math.max(1, Number.parseInt(item.quantity, 10) || 1)) })),
    colour: clean(input.colour, 120), size: clean(input.size, 80),
    project: clean(input.project, 3000), requirements: clean(input.requirements, 3000),
    status: 'new', createdAt: new Date(), updatedAt: new Date(),
  };
  if (!quote.location || !quote.project) throw Object.assign(new Error('Project location and description are required.'), { status: 400 });
  await db().collection('quotes').insertOne(quote);
  return { id: quote.id };
}

async function recordWebhook(payload) {
  const session = startSession();
  try {
    return await session.withTransaction(async () => {
      const orders = db().collection('orders');
      const receipts = db().collection('webhook_receipts');
      const order = await orders.findOne({ id: payload.custom_payment_id }, { session });
      if (!order) throw Object.assign(new Error('Order not found.'), { status: 404 });
      const paymentStatus = clean(payload.status, 40).toLowerCase();
      if (paymentStatus === 'paid' && Number(payload.paid_amount).toFixed(2) !== Number(order.total).toFixed(2)) {
        throw Object.assign(new Error('Payment amount does not match the order.'), { status: 400 });
      }
      // Bob Pay can update the same intent from failed or pending to paid.
      const receiptKey = [payload.uuid, paymentStatus, payload.payment_id ?? ''].join(':');
      const receipt = { uuid: receiptKey, intentUuid: payload.uuid, orderId: order.id, status: paymentStatus, receivedAt: new Date() };
      const exists = await receipts.findOne({ uuid: receiptKey }, { session });
      if (exists) return { duplicate: true, order };
      await receipts.insertOne(receipt, { session });

      // A delayed non-paid notification must not undo a confirmed payment.
      if (order.payment?.status === 'paid') return { duplicate: false, order };
      let status = order.status;
      if (paymentStatus === 'paid') {
        const quantities = new Map();
        for (const { productId, quantity } of order.items) {
          quantities.set(productId, (quantities.get(productId) || 0) + quantity);
        }
        const products = db().collection('products');
        const inventory = await products.find({ id: { $in: [...quantities.keys()] } }, { session }).toArray();
        const unavailable = inventory.length !== quantities.size ||
          inventory.some(({ id, stock }) => Number.isFinite(stock) && stock < quantities.get(id));
        status = unavailable ? 'paid_stock_review' : 'paid';
        if (!unavailable) {
          for (const { _id, id, stock } of inventory) {
            if (!Number.isFinite(stock)) continue;
            await products.updateOne({ _id }, { $inc: { stock: -quantities.get(id) }, $set: { updatedAt: new Date() } }, { session });
          }
        }
      }
      await orders.updateOne({ id: order.id }, { $set: {
        status,
        payment: { ...order.payment, status: paymentStatus, uuid: payload.uuid, paymentId: payload.payment_id, method: payload.payment_method, paidAmount: Number(payload.paid_amount) || 0 },
        updatedAt: new Date(),
      } }, { session });
      return { duplicate: false, order };
    });
  } finally {
    await session.endSession();
  }
}

module.exports = { createQuote, findOrder, listProducts, migrateProductImages, prepareOrder, recordWebhook, savePaymentFailure, savePaymentLink, seedProducts };
