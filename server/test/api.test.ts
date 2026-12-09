import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { Types } from 'mongoose';
import { createApp } from '../src/app.js';
import { AdminSetup } from '../src/models/AdminSetup.js';
import { Lead } from '../src/models/Lead.js';
import { User } from '../src/models/User.js';

process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/test';
process.env.JWT_SECRET = 'a-test-only-secret-that-is-longer-than-32-characters';
process.env.ADMIN_SETUP_KEY = 'test-setup-key-which-is-at-least-24-chars';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const app = createApp();
const originalDescriptors = new WeakMap<object, Map<PropertyKey, PropertyDescriptor | undefined>>();
const stubbedTargets = new Set<object>();

function stub(target: object, key: PropertyKey, value: unknown) {
  let descriptors = originalDescriptors.get(target);
  if (!descriptors) {
    descriptors = new Map();
    originalDescriptors.set(target, descriptors);
    stubbedTargets.add(target);
  }
  if (!descriptors.has(key)) descriptors.set(key, Object.getOwnPropertyDescriptor(target, key));
  Object.defineProperty(target, key, { configurable: true, writable: true, value });
}

function restoreStubs() {
  for (const target of stubbedTargets) {
    for (const [key, descriptor] of originalDescriptors.get(target) ?? []) {
      if (descriptor) Object.defineProperty(target, key, descriptor);
      else Reflect.deleteProperty(target, key);
    }
  }
  stubbedTargets.clear();
}

after(restoreStubs);

test('health route returns a consistent success envelope', async () => {
  const response = await request(app).get('/api/health').expect(200);
  assert.deepEqual(response.body, { data: { status: 'ok' } });
});

test('admin endpoints reject unauthenticated requests before database access', async () => {
  const response = await request(app).get('/api/admin/leads').expect(401);
  assert.equal(response.body.error.code, 'UNAUTHENTICATED');
});

test('login validates input and returns an HTTP-only cookie without exposing hashes', async () => {
  const hash = await bcrypt.hash('StrongTestPassword!2026', 4);
  const account = {
    _id: new Types.ObjectId(),
    email: 'admin@example.com',
    passwordHash: hash,
    createdAt: new Date(),
  };
  stub(User, 'findOne', () => ({ select: async () => account }));

  const invalid = await request(app)
    .post('/api/auth/login')
    .send({ email: 'bad', password: 'x' })
    .expect(400);
  assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');

  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: account.email, password: 'StrongTestPassword!2026' })
    .expect(200);
  assert.match(response.headers['set-cookie'][0], /HttpOnly/i);
  assert.match(response.headers['set-cookie'][0], /SameSite=Lax/i);
  assert.equal(response.body.data.user.email, account.email);
  assert.equal('passwordHash' in response.body.data.user, false);
});

test('first admin setup hashes the password and sets the session cookie', async () => {
  let savedHash = '';
  const account = { _id: new Types.ObjectId(), email: 'first@example.com', createdAt: new Date() };
  stub(User, 'exists', async () => null);
  stub(AdminSetup, 'create', async () => ({}));
  stub(User, 'create', async (data: { passwordHash: string }) => {
    savedHash = data.passwordHash;
    return { ...account, email: 'first@example.com' };
  });

  const denied = await request(app)
    .post('/api/auth/setup')
    .send({ email: 'first@example.com', password: 'StrongTestPassword!2026' })
    .expect(400);
  assert.equal(denied.body.error.code, 'VALIDATION_ERROR');

  const response = await request(app)
    .post('/api/auth/setup')
    .set('x-admin-setup-key', process.env.ADMIN_SETUP_KEY!)
    .send({ email: account.email, password: 'StrongTestPassword!2026' })
    .expect(201);
  assert.notEqual(savedHash, 'StrongTestPassword!2026');
  assert.equal(await bcrypt.compare('StrongTestPassword!2026', savedHash), true);
  assert.match(response.headers['set-cookie'][0], /HttpOnly/i);
  assert.equal('passwordHash' in response.body.data.user, false);
});

test('public lead validation rejects malformed submissions and response omits internal notes', async () => {
  const invalid = await request(app).post('/api/leads').send({ email: 'bad' }).expect(400);
  assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');
  const invalidProject = await request(app)
    .post('/api/leads')
    .send({
      name: 'Alex Example',
      email: 'alex@example.com',
      projectType: 'Web development',
      estimatedBudget: { amount: -1, currency: 'EUR' },
      projectDescription: 'A short description of this project request.',
    })
    .expect(400);
  assert.equal(invalidProject.body.error.code, 'VALIDATION_ERROR');

  const id = new Types.ObjectId();
  stub(Lead, 'create', async () => ({
    _id: id,
    status: 'new',
    createdAt: new Date(),
    internalNotes: 'private note',
  }));
  const response = await request(app)
    .post('/api/leads')
    .send({
      name: 'Alex Example',
      email: 'ALEX@example.com',
      projectType: 'Business Website',
      estimatedBudget: { amount: 100000, currency: 'LKR' },
      projectDescription: 'A short description of this project request.',
    })
    .expect(201);
  assert.deepEqual(Object.keys(response.body.data).sort(), ['createdAt', 'id', 'status']);
  assert.equal(JSON.stringify(response.body).includes('private note'), false);
  await request(app)
    .post('/api/leads')
    .send({
      name: 'Alex Example',
      email: 'alex@example.com',
      projectType: 'Web development',
      estimatedBudget: { amount: 100000, currency: 'LKR' },
      projectDescription: 'A short description of this project request.',
      internalNotes: 'try to inject a note',
    })
    .expect(400);
});

test('authenticated lead listing supports search and returns admin note fields', async () => {
  const id = new Types.ObjectId();
  const account = {
    _id: id,
    email: 'admin@example.com',
    passwordHash: await bcrypt.hash('StrongTestPassword!2026', 4),
    createdAt: new Date(),
  };
  const lead = {
    _id: new Types.ObjectId(),
    name: 'Alex',
    internalNotes: 'internal only',
    createdAt: new Date(),
  };
  let query: Record<string, unknown> = {};
  stub(User, 'findOne', () => ({ select: async () => account }));
  stub(User, 'findById', () => ({
    select: () => ({ lean: async () => ({ _id: id, role: 'admin' }) }),
  }));
  stub(Lead, 'find', (filter: Record<string, unknown>) => {
    query = filter;
    return {
      select: () => ({
        sort: () => ({ skip: () => ({ limit: () => ({ lean: async () => [lead] }) }) }),
      }),
    };
  });
  stub(Lead, 'countDocuments', async () => 1);

  const agent = request.agent(app);
  await agent
    .post('/api/auth/login')
    .send({ email: account.email, password: 'StrongTestPassword!2026' })
    .expect(200);
  const response = await agent
    .get('/api/admin/leads?search=Alex&projectType=Custom%20Web%20App&page=1&limit=10')
    .expect(200);
  assert.equal((query.$or as Array<Record<string, RegExp>>)[0].name.source, 'Alex');
  assert.equal(query.projectType, 'Custom Web App');
  assert.equal(response.body.data.items[0].internalNotes, 'internal only');
  assert.equal(response.body.data.pagination.total, 1);
});

test('protected status and notes endpoints validate updates', async () => {
  const adminId = new Types.ObjectId();
  const leadId = new Types.ObjectId().toString();
  const account = {
    _id: adminId,
    email: 'admin@example.com',
    passwordHash: await bcrypt.hash('StrongTestPassword!2026', 4),
    createdAt: new Date(),
  };
  let savedUpdate: Record<string, unknown> = {};
  stub(User, 'findOne', () => ({ select: async () => account }));
  stub(User, 'findById', () => ({
    select: () => ({ lean: async () => ({ _id: adminId, role: 'admin' }) }),
  }));
  stub(Lead, 'findByIdAndUpdate', (_id: string, update: Record<string, unknown>) => {
    savedUpdate = update;
    return {
      select: () => ({
        lean: async () => ({
          _id: leadId,
          status: 'in_review',
          internalNotes: 'Call again',
          createdAt: new Date(),
        }),
      }),
    };
  });

  const agent = request.agent(app);
  await agent
    .post('/api/auth/login')
    .send({ email: account.email, password: 'StrongTestPassword!2026' })
    .expect(200);
  const invalid = await agent
    .patch(`/api/admin/leads/${leadId}/status`)
    .send({ status: 'pending' })
    .expect(400);
  assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');
  await agent.patch(`/api/admin/leads/${leadId}/status`).send({ status: 'in_review' }).expect(200);
  assert.deepEqual(savedUpdate, { $set: { status: 'in_review' } });
  const notesResponse = await agent
    .patch(`/api/admin/leads/${leadId}/notes`)
    .send({ internalNotes: 'Call again' })
    .expect(200);
  assert.deepEqual(savedUpdate, { $set: { internalNotes: 'Call again' } });
  assert.equal(notesResponse.body.data.internalNotes, 'Call again');
});
test('invalid JSON and unknown routes produce normalized error responses', async () => {
  const malformed = await request(app)
    .post('/api/leads')
    .set('Content-Type', 'application/json')
    .send('{')
    .expect(400);
  assert.equal(malformed.body.error.code, 'INVALID_JSON');
  const missing = await request(app).get('/api/does-not-exist').expect(404);
  assert.equal(missing.body.error.code, 'NOT_FOUND');
});
