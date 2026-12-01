const express = require('express');
const request = require('supertest');
const bcrypt = require('bcryptjs');

jest.mock('../../src/lib/prisma', () => ({
  user: { findUnique: jest.fn(), create: jest.fn() },
  refreshToken: { create: jest.fn() },
  $transaction: jest.fn(),
}));
const prisma = require('../../src/lib/prisma');
const app = express();
app.use(express.json());
app.use('/auth', require('../../src/routes/auth'));
app.use(require('../../src/middleware/errorHandler'));
const signup = { email: 'Person@example.com', name: ' Person ', password: 'secret123' };

beforeEach(() => {
  jest.resetAllMocks();
  process.env.JWT_SECRET = 'test-secret';
  prisma.$transaction.mockImplementation(fn => fn(prisma));
  prisma.user.create.mockImplementation(({ data }) => Promise.resolve({ id: 'user1', ...data }));
});

test('registers immediately with a hashed password and returns a session', async () => {
  const res = await request(app).post('/auth/register').send(signup);
  expect(res.status).toBe(201);
  expect(res.body.user).toEqual({ id: 'user1', email: 'person@example.com', name: 'Person' });
  expect(res.body.token).toBeDefined();
  expect(res.body.refreshToken).toBeDefined();
  const data = prisma.user.create.mock.calls[0][0].data;
  expect(await bcrypt.compare(signup.password, data.password)).toBe(true);
  expect(prisma.refreshToken.create).toHaveBeenCalledWith({ data: { token: res.body.refreshToken, userId: 'user1' } });
});

test('rejects duplicate accounts and invalid signup details', async () => {
  prisma.user.findUnique.mockResolvedValue({ id: 'existing' });
  expect((await request(app).post('/auth/register').send(signup)).status).toBe(409);
  for (const invalid of [{ email: 'invalid' }, { password: 'x' }, { name: '<b></b>' }]) {
    const res = await request(app).post('/auth/register').send({ ...signup, ...invalid });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  }
  expect(prisma.user.create).not.toHaveBeenCalled();
});

test('allows email/password login without a verification field', async () => {
  prisma.user.findUnique.mockResolvedValue({ id: 'user1', email: 'person@example.com', name: 'Person', password: await bcrypt.hash(signup.password, 10) });
  const res = await request(app).post('/auth/login').send(signup);
  expect(res.status).toBe(200);
  expect(res.body.token).toBeDefined();
  expect(res.body.user.password).toBeUndefined();
  expect((await request(app).post('/auth/login').send({ ...signup, password: 'wrong' })).status).toBe(401);
});

test('keeps Google-only users on Google sign-in', async () => {
  prisma.user.findUnique.mockResolvedValue({ id: 'google-user', password: null });
  const res = await request(app).post('/auth/login').send(signup);
  expect(res.status).toBe(401);
  expect(res.body.code).toBe('GOOGLE_ONLY_ACCOUNT');
});

test('removes OTP and verification endpoints', async () => {
  for (const path of ['send-otp', 'resend-otp', 'verify-and-register', 'verify-email']) {
    expect((await request(app).post('/auth/' + path).send(signup)).status).toBe(404);
  }
});
