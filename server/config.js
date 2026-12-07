'use strict';

const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: process.env.ENV_FILE || path.join(__dirname, '..', '.env') });

const required = (name) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: required('MONGODB_URI'),
  mongoDb: process.env.MONGODB_DB?.trim() || 'sun_diverse',
  bobPayApiKey: process.env.BOBPAY_API_KEY?.trim() || '',
  bobPayApiUrl: (process.env.BOBPAY_API_URL?.trim() || 'https://api.sandbox.bobpay.co.za').replace(/\/$/, ''),
  bobPayAccountCode: process.env.BOBPAY_ACCOUNT_CODE?.trim() || '',
  bobPayPassphrase: process.env.BOBPAY_PASSPHRASE?.trim() || '',
  publicUrl: (process.env.PUBLIC_URL?.trim() || '').replace(/\/$/, ''),
  trustProxy: process.env.TRUST_PROXY === 'true',
};

module.exports = config;
