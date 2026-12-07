'use strict';

const crypto = require('node:crypto');
const config = require('./config');

function queryEscape(value) {
  return encodeURIComponent(value ?? '')
    .replace(/%20/g, '+')
    .replace(/[!'()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
}

function signatureFor(payload) {
  const values = [
    ['recipient_account_code', config.bobPayAccountCode],
    ['custom_payment_id', payload.custom_payment_id],
    ['email', payload.email || ''],
    ['mobile_number', payload.mobile_number || ''],
    ['amount', Number(payload.amount).toFixed(2)],
    ['item_name', payload.item_name || ''],
    ['item_description', payload.item_description || ''],
    ['notify_url', payload.notify_url],
    ['success_url', payload.success_url],
    ['pending_url', payload.pending_url],
    ['cancel_url', payload.cancel_url],
  ];
  const input = `${values.map(([key, value]) => `${key}=${queryEscape(value)}`).join('&')}&passphrase=${config.bobPayPassphrase}`;
  return crypto.createHash('md5').update(input).digest('hex');
}

function safeEqual(first, second) {
  const left = Buffer.from(first || '', 'utf8');
  const right = Buffer.from(second || '', 'utf8');
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function verifySignature(payload) {
  if (!config.bobPayAccountCode || !config.bobPayPassphrase) return false;
  return safeEqual(signatureFor(payload), payload.signature);
}

async function bobPayRequest(path, payload) {
  if (!config.bobPayApiKey) throw new Error('Bob Pay is not configured. Add BOBPAY_API_KEY to the server environment.');
  const response = await fetch(`${config.bobPayApiUrl}${path}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${config.bobPayApiKey}`,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error('Bob Pay rejected the request.');
    error.status = response.status;
    error.details = body;
    throw error;
  }
  return body;
}

const createPaymentLink = (payload) => bobPayRequest('/v2/payments/intents/link', payload);
const validatePayment = (payload) => bobPayRequest('/v2/payments/intents/validate', payload);

module.exports = { createPaymentLink, validatePayment, verifySignature };
