'use strict';

const { GridFSBucket, MongoClient } = require('mongodb');
const config = require('./config');

let client;
let database;

async function connect() {
  if (database) return database;
  client = new MongoClient(config.mongoUri);
  await client.connect();
  database = client.db(config.mongoDb);

  await Promise.all([
    database.collection('products').createIndex({ id: 1 }, { unique: true }),
    database.collection('products').createIndex({ slug: 1 }, { unique: true }),
    database.collection('orders').createIndex({ id: 1 }, { unique: true }),
    database.collection('orders').createIndex({ 'payment.uuid': 1 }, { sparse: true }),
    database.collection('webhook_receipts').createIndex({ uuid: 1 }, { unique: true, sparse: true }),
    database.collection('quotes').createIndex({ id: 1 }, { unique: true }),
    database.collection('customer_accounts').createIndex({ email: 1 }, { unique: true }),
    database.collection('customer_sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    database.collection('admin_accounts').createIndex({ email: 1 }, { unique: true }),
    database.collection('admin_sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    database.collection('auth_attempts').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    database.collection('product_images.files').createIndex({ 'metadata.sourcePath': 1 }, { unique: true, sparse: true }),
  ]);
  return database;
}

function db() {
  if (!database) throw new Error('Database connection has not been initialised.');
  return database;
}

function imageBucket() {
  return new GridFSBucket(db(), { bucketName: 'product_images' });
}

function startSession() {
  if (!client) throw new Error('Database connection has not been initialised.');
  return client.startSession();
}

async function close() {
  await client?.close();
  database = undefined;
  client = undefined;
}

module.exports = { close, connect, db, imageBucket, startSession };
