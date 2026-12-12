import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helper.js';

test('register, login and protected routes', async (t) => {
  const s = await setup(); t.after(s.close);
  assert.ok(s.user);
  const dup = await s.call('POST', '/auth/register', { email: 'user@x.com', password: 'secret123' });
  assert.equal(dup.status, 409);
  assert.equal((await s.call('POST', '/auth/register', { email: 'bad', password: '1' })).status, 400);
  assert.equal((await s.call('POST', '/auth/login', { email: 'user@x.com', password: 'wrong' })).status, 401);
  assert.equal((await s.call('GET', '/events')).status, 401);
});
