import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { getConfig } from '../src/config/env.js';
import { User } from '../src/models/User.js';

const config = getConfig();
if (config.NODE_ENV === 'production') {
  throw new Error('The test administrator seed is disabled in production.');
}

const email = process.env.TEST_ADMIN_EMAIL ?? 'challenge-admin@example.com';
const password = process.env.TEST_ADMIN_PASSWORD ?? 'DevAdmin123!ChangeMe';

try {
  await connectDatabase(config.MONGODB_URI);
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Test administrator already exists: ${email}`);
  } else {
    await User.create({ email, passwordHash: await bcrypt.hash(password, 12), role: 'admin' });
    console.log(`Created test administrator: ${email}`);
  }
} finally {
  await disconnectDatabase();
}
