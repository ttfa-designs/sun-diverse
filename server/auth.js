'use strict';

const { createHash, randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { Router } = require('express');
const { db } = require('./db');

const router = Router();
const deriveKey = promisify(scrypt);
const passwordOptions = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const cookieName = (type) => `sd_${type}_session`;
const sessionLifetime = 7 * 24 * 60 * 60 * 1000;
const rateWindow = 15 * 60 * 1000;
const hash = (value) => createHash('sha256').update(value).digest('hex');
const trimmed = (value) => typeof value === 'string' ? value.trim() : '';
const normalizeEmail = (value) => trimmed(value).toLowerCase();
const validEmail = (email) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validPassword = (password) => typeof password === 'string' && password.length >= 8 && password.length <= 128;
const route = (handler) => (req, res, next) => handler(req, res).catch(next);
const publicAccount = ({ firstName, lastName, email, phone, role }) => ({ firstName, lastName, email, phone, role });

function sessionId(req, type) {
  const name = cookieName(type);
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  const token = cookie?.slice(name.length + 1);
  return /^[a-f0-9]{64}$/.test(token ?? '') ? hash(token) : null;
}

function cookieOptions(req) {
  return {
    httpOnly: true, sameSite: 'lax', path: '/',
    secure: req.secure || process.env.NODE_ENV === 'production',
  };
}

async function startSession(req, res, accountId, type = 'customer') {
  const sessions = db().collection(`${type}_sessions`);
  const previous = sessionId(req, type);
  const token = randomBytes(32).toString('hex');
  const sessionLifetimeMs = type === 'admin' ? 8 * 60 * 60 * 1000 : sessionLifetime;
  await sessions.insertOne({ _id: hash(token), accountId, expiresAt: new Date(Date.now() + sessionLifetimeMs) });
  if (previous) await sessions.deleteOne({ _id: previous });
  res.cookie(cookieName(type), token, { ...cookieOptions(req), maxAge: sessionLifetimeMs });
}

async function getAccount(req, type) {
  const id = sessionId(req, type);
  if (!id) return null;
  const session = await db().collection(`${type}_sessions`).findOne({ _id: id, expiresAt: { $gt: new Date() } });
  if (!session) return null;
  return db().collection(`${type}_accounts`).findOne({ _id: session.accountId, role: type }, { projection: {
    firstName: 1, lastName: 1, email: 1, phone: 1, role: 1,
  } });
}
const getCustomerAccount = (req) => getAccount(req, 'customer');

async function passwordCredentials(password) {
  const salt = randomBytes(16).toString('hex');
  const digest = await deriveKey(password, salt, 64, passwordOptions);
  return { algorithm: 'scrypt-v1', salt, digest: digest.toString('hex') };
}

async function checkRate(scope, key, limit) {
  const window = Math.floor(Date.now() / rateWindow);
  const expiresAt = new Date((window + 1) * rateWindow);
  const attempts = db().collection('auth_attempts');
  const filter = { _id: hash(`${scope}:${window}:${key}`) };
  const increment = { $inc: { count: 1 }, $setOnInsert: { expiresAt } };
  const result = await attempts.findOneAndUpdate(filter, increment, { upsert: true, returnDocument: 'after' })
    .catch((error) => {
      if (error.code !== 11000) throw error;
      return attempts.findOneAndUpdate(filter, increment, { returnDocument: 'after' });
    });
  return result.count <= limit;
}

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'POST' && (!req.is('application/json') || req.get('sec-fetch-site') === 'cross-site')) {
    return res.status(403).json({ error: 'This request must come from the storefront.' });
  }
  next();
});

router.post('/register', route(async (req, res) => {
  const firstName = trimmed(req.body?.firstName);
  const lastName = trimmed(req.body?.lastName);
  const email = normalizeEmail(req.body?.email);
  const phone = trimmed(req.body?.phone);
  const password = req.body?.password;
  if ([firstName, lastName].some((name) => name.length < 2 || name.length > 100) ||
      !validEmail(email) || phone.length > 40 || !/^\d{9,15}$/.test(phone.replace(/\D/g, '')) ||
      !validPassword(password) || req.body?.acceptTerms !== true) {
    return res.status(400).json({ error: 'Check your name, email, phone and terms acceptance. Use 8 to 128 characters for your password.' });
  }
  if (!await checkRate('register', req.ip, 10)) {
    return res.status(429).json({ error: 'Too many attempts. Please try again in 15 minutes.' });
  }

  const credentials = await passwordCredentials(password);
  const now = new Date();
  let accountId;
  try {
    const result = await db().collection('customer_accounts').insertOne({
      firstName, lastName, email, phone, role: 'customer',
      credentials,
      termsAcceptedAt: now, createdAt: now,
    });
    accountId = result.insertedId;
  } catch (error) {
    if (error.code !== 11000) throw error;
    return res.status(409).json({ error: 'An account already uses this email. Please sign in.' });
  }
  try {
    await startSession(req, res, accountId);
    return res.status(201).json({ signedIn: true });
  } catch {
    console.error('Customer account saved, but session creation failed.');
    return res.status(201).json({ signedIn: false });
  }
}));

const login = (type) => route(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;
  const invalid = { error: 'Email or password is incorrect.' };
  if (!validEmail(email) || !validPassword(password)) return res.status(401).json(invalid);
  if (!await checkRate(`${type}-login-ip`, req.ip, 40) || !await checkRate(`${type}-login-account`, email, 15)) {
    return res.status(429).json({ error: 'Too many attempts. Please try again in 15 minutes.' });
  }
  const account = await db().collection(`${type}_accounts`).findOne({ email, role: type });
  const credentials = account?.credentials;
  const digest = await deriveKey(password, credentials?.salt ?? '0'.repeat(32), 64, passwordOptions);
  const expected = Buffer.from(credentials?.digest ?? '0'.repeat(128), 'hex');
  if (expected.length !== digest.length || !timingSafeEqual(digest, expected) || credentials?.algorithm !== 'scrypt-v1') {
    return res.status(401).json(invalid);
  }
  await startSession(req, res, account._id, type);
  return res.json({ account: publicAccount(account) });
});

const session = (type) => route(async (req, res) => {
  const account = await getAccount(req, type);
  if (!account) {
    res.clearCookie(cookieName(type), cookieOptions(req));
    return res.status(401).json({ error: 'Please sign in.' });
  }
  return res.json({ account: publicAccount(account) });
});

const logout = (type) => route(async (req, res) => {
  const id = sessionId(req, type);
  if (id) await db().collection(`${type}_sessions`).deleteOne({ _id: id });
  res.clearCookie(cookieName(type), cookieOptions(req));
  res.sendStatus(204);
});

for (const [prefix, type] of [['', 'customer'], ['/admin', 'admin']]) {
  router.post(`${prefix}/login`, login(type));
  router.get(`${prefix}/session`, session(type));
  router.post(`${prefix}/logout`, logout(type));
}

module.exports = { authRouter: router, getCustomerAccount, getAdminAccount: (req) => getAccount(req, 'admin'), passwordCredentials };
