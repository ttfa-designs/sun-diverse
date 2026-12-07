'use strict';

const { close, connect } = require('./db');
const { migrateProductImages, seedProducts } = require('./store');

(async () => {
  await connect();
  await seedProducts();
  await migrateProductImages();
  console.log('MongoDB product catalogue is ready.');
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(close);
