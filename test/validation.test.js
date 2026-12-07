'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { validateCustomer, validateDelivery } = require('../server/validation');

test('customer validation normalises valid input', () => {
  assert.deepEqual(validateCustomer({ name: ' Ada Lovelace ', email: ' ADA@EXAMPLE.COM ', phone: '0821234567' }), {
    name: 'Ada Lovelace', email: 'ada@example.com', phone: '0821234567', company: '',
  });
});

test('customer validation rejects an invalid email address', () => {
  assert.throws(() => validateCustomer({ name: 'Ada', email: 'not-an-email', phone: '0821234567' }), /valid name/);
});

test('delivery validation requires a complete address', () => {
  assert.throws(() => validateDelivery({ street: '1 Main Road' }), /complete delivery address/);
});
