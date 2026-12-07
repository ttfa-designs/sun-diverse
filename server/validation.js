'use strict';

const clean = (value, max = 250) => String(value ?? '').trim().slice(0, max);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCustomer(input) {
  const customer = {
    name: clean(input?.name, 120),
    email: clean(input?.email, 254).toLowerCase(),
    phone: clean(input?.phone, 30),
    company: clean(input?.company, 120),
  };
  if (customer.name.length < 2 || !emailPattern.test(customer.email) || customer.phone.length < 7) {
    const error = new Error('Please provide a valid name, email address and phone number.');
    error.status = 400;
    throw error;
  }
  return customer;
}

function validateDelivery(input) {
  const delivery = {
    street: clean(input?.street, 180), city: clean(input?.city, 100),
    province: clean(input?.province, 60), postal: clean(input?.postal, 12),
    instructions: clean(input?.instructions, 1000),
  };
  if (!delivery.street || !delivery.city || !delivery.province || !delivery.postal) {
    const error = new Error('Please provide a complete delivery address.');
    error.status = 400;
    throw error;
  }
  return delivery;
}

module.exports = { clean, validateCustomer, validateDelivery };
