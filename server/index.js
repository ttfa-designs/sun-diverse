'use strict';

const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const multer = require('multer');
const { ObjectId } = require('mongodb');
const config = require('./config');
const { close, connect, db, imageBucket } = require('./db');
const { createPaymentLink, validatePayment, verifySignature } = require('./bobpay');
const store = require('./store');
const { authRouter, getAdminAccount, getCustomerAccount } = require('./auth');
const { maxImageBytes, saveProductImage } = require('./product-images');

const app = express();
const root = path.join(__dirname, '..');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: maxImageBytes, files: 1, fields: 1, fieldSize: 128 } });

if (config.trustProxy) app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '256kb' }));
app.use('/api/auth', authRouter);

const asyncRoute = (handler) => (request, response, next) => Promise.resolve(handler(request, response, next)).catch(next);
const callbackUrl = (paymentState, orderId) => `${config.publicUrl}/checkout.html?payment=${paymentState}&order=${encodeURIComponent(orderId)}`;
const paymentsConfigured = Boolean(
  config.bobPayApiKey && config.bobPayAccountCode && config.bobPayPassphrase && config.publicUrl.startsWith('https://'),
);
const bobPayMobile = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  if (/^0\d{9}$/.test(digits)) return `+27${digits.slice(1)}`;
  if (/^27\d{9}$/.test(digits)) return `+${digits}`;
  return /^\d{10,15}$/.test(digits) ? `+${digits}` : undefined;
};

app.get('/api/health', asyncRoute(async (_request, response) => {
  await connect();
  response.json({ ok: true, paymentsConfigured });
}));

app.get('/api/products', asyncRoute(async (_request, response) => response.json(await store.listProducts())));
app.all('/api/chat', asyncRoute(require('../api/chat')));

app.post('/api/quotes', asyncRoute(async (request, response) => response.status(201).json(await store.createQuote(request.body))));

app.post('/api/checkout', asyncRoute(async (request, response) => {
  if (!paymentsConfigured) return response.status(503).json({ error: 'Online payments are not configured yet.' });
  const account = await getCustomerAccount(request);
  const order = await store.prepareOrder(request.body, account?._id);
  try {
    const description = order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ').slice(0, 500);
    const payment = await createPaymentLink({
      amount: order.total,
      email: order.customer.email,
      mobile_number: bobPayMobile(order.customer.phone),
      custom_payment_id: order.id,
      item_name: `Sun Diverse order ${order.id}`,
      item_description: description,
      notify_url: `${config.publicUrl}/api/payments/bobpay/webhook`,
      success_url: callbackUrl('success', order.id),
      pending_url: callbackUrl('pending', order.id),
      cancel_url: callbackUrl('cancelled', order.id),
      is_one_time_payment_link: true,
    });
    await store.savePaymentLink(order.id, payment);
    response.status(201).json({ orderId: order.id, paymentUrl: payment.url });
  } catch (error) {
    await store.savePaymentFailure(order.id, error.message);
    throw error;
  }
}));

app.get('/api/orders/:id/payment-status', asyncRoute(async (request, response) => {
  const order = await store.findOrder(request.params.id);
  if (!order) return response.status(404).json({ error: 'Order not found.' });
  response.json({ orderId: order.id, status: order.status, paymentStatus: order.payment?.status || 'unknown' });
}));

app.post('/api/payments/bobpay/webhook', asyncRoute(async (request, response) => {
  const expectedIp = config.bobPayApiUrl.includes('sandbox') ? '13.245.58.93' : '13.246.100.25';
  const sourceIp = request.ip.replace(/^::ffff:/, '');
  if (sourceIp !== expectedIp) return response.status(403).send('Forbidden');
  if (![request.body?.uuid, request.body?.custom_payment_id, request.body?.status].every((value) => typeof value === 'string' && value.length > 0)) {
    return response.status(400).send('Invalid payment notification');
  }
  if (!verifySignature(request.body)) return response.status(400).send('Invalid signature');
  await validatePayment(request.body);
  await store.recordWebhook(request.body);
  response.status(200).send('OK');
}));

const requireImageAdmin = asyncRoute(async (request, response, next) => {
  const expected = process.env.ADMIN_API_TOKEN;
  if (expected && request.get('authorization') === `Bearer ${expected}`) return next();
  if (request.get('sec-fetch-site') !== 'same-origin') return response.status(403).json({ error: 'Upload images from the admin page.' });
  if (!await getAdminAccount(request)) return response.status(401).json({ error: 'Sign in as an administrator to upload images.' });
  return next();
});

app.post('/api/admin/images', requireImageAdmin, upload.single('image'), asyncRoute(async (request, response) => {
  if (!request.file) return response.status(400).json({ error: 'Upload a JPEG, PNG, WebP or GIF image up to 8 MB.' });
  const image = await saveProductImage(request.file.buffer, request.file.originalname);
  let attached = false;
  if (typeof request.body.productId === 'string' && request.body.productId) {
    const currentImages = { $ifNull: ['$images', []] };
    const gallery = { $slice: [currentImages, 1, { $add: [1, { $size: currentImages }] }] };
    const result = await db().collection('products').updateOne({ id: request.body.productId }, [{
      $set: { images: { $concatArrays: [[image.url], gallery] }, updatedAt: '$$NOW' },
    }]);
    attached = result.matchedCount === 1;
  }
  response.status(201).json({ ...image, attached });
}));
app.use('/api/admin', require('./admin-commerce'));

app.get('/api/images/:id', asyncRoute(async (request, response) => {
  if (!ObjectId.isValid(request.params.id)) return response.sendStatus(404);
  const id = new ObjectId(request.params.id);
  const files = await imageBucket().find({ _id: id }).limit(1).toArray();
  if (!files.length) return response.sendStatus(404);
  response.set({ 'content-type': files[0].metadata?.contentType || 'application/octet-stream', 'cache-control': 'public, max-age=31536000, immutable' });
  imageBucket().openDownloadStream(id).on('error', () => { if (!response.headersSent) response.sendStatus(404); else response.destroy(); }).pipe(response);
}));

const publicFiles = express.static(root, { dotfiles: 'deny', index: 'index.html', extensions: ['html'], redirect: false });
app.use((request, response, next) => {
  let publicPath;
  try { publicPath = decodeURIComponent(request.path); } catch { return response.sendStatus(400); }
  if (/^\/(?:[\w-]+(?:\.(?:html|css|png))?)?$/i.test(publicPath) ||
      /^\/assets\/js\/(?:[\w-]+\/)*[\w-]+\.js$/i.test(publicPath) ||
      /^\/assets\/(?:[\w-]+\/)*[\w][\w. -]*\.(?:png|jpe?g|webp|gif|svg|woff2?|css)$/i.test(publicPath)) {
    return publicFiles(request, response, next);
  }
  next();
});

app.use((error, _request, response, _next) => {
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return response.status(tooLarge ? 413 : 400).json({ error: tooLarge ? 'Images must be 8 MB or smaller.' : 'Upload one image at a time.' });
  }
  console.error(error.message);
  response.status(error.status || 500).json({ error: error.status && error.status < 500 ? error.message : 'The request could not be completed.' });
});

async function start() {
  await connect();
  await store.seedProducts();
  return app.listen(config.port, () => console.log(`Sun Diverse is running on http://localhost:${config.port}`));
}

if (require.main === module) {
  start().catch((error) => { console.error(error.message); process.exitCode = 1; });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => { await close(); process.exit(0); });
}

module.exports = { app, start };
