import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, event } from './helper.js';

test('event CRUD, unique code, search and add seats', async (t) => {
  const s = await setup(); t.after(s.close);
  assert.equal((await s.call('POST', '/events', event(), s.user)).status, 403);
  const { body } = await s.call('POST', '/events', event(), s.admin);
  assert.equal((await s.call('POST', '/events', event(), s.admin)).status, 409);
  const other = await s.call('POST', '/events', event({ code: 'E2', name: 'Tech Conf', price: 900 }), s.admin);
  assert.equal((await s.call('PUT', `/events/${other.body.id}`, { code: 'E1' }, s.admin)).status, 409);
  await s.call('POST', '/events', event({ code: 'OLD', date: '2000-01-01' }), s.admin);
  assert.equal((await s.call('GET', '/events', null, s.user)).body.length, 2);
  const found = await s.call('GET', '/events/search?name=rock&maxPrice=600&to=2099-01-01', null, s.user);
  assert.deepEqual(found.body.map((e) => e.code), ['E1']);
  const more = await s.call('POST', `/events/${body.id}/add-seats`, { seats: 5 }, s.admin);
  assert.equal(more.body.seats, 15);
  assert.equal((await s.call('DELETE', `/events/${body.id}`, null, s.admin)).status, 204);
  assert.equal((await s.call('DELETE', `/events/${body.id}`, null, s.admin)).status, 404);
});
