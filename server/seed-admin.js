'use strict';

const { connect, close, db } = require('./db');
const { passwordCredentials } = require('./auth');

async function seedAdmins() {
  const emails = [...new Set(process.argv.slice(2).map((email) => email.trim().toLowerCase()))];
  if (!emails.length || emails.some((email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    throw new Error('Supply one or more valid admin email addresses.');
  }
  let password = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    password += chunk;
    if (password.length > 130) throw new Error('Password must be 8 to 128 characters.');
  }
  password = password.replace(/\r?\n$/, '');
  if (password.length < 8 || password.length > 128) throw new Error('Password must be 8 to 128 characters.');

  await connect();
  const admins = db().collection('admin_accounts');
  for (const email of emails) {
    const credentials = await passwordCredentials(password);
    const result = await admins.updateOne({ email }, { $setOnInsert: {
      email, role: 'admin', credentials, createdAt: new Date(),
    } }, { upsert: true });
    console.log(`${result.upsertedCount ? 'Created' : 'Already exists'}: ${email}`);
  }
}

seedAdmins().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(close);
