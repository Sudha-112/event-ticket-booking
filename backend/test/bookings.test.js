import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, event } from './helper.js';

test('booking rules and cancellation', async (t) => {
  const s = await setup(); t.after(s.close);
  const { id } = (await s.call('POST', '/events', event(), s.admin)).body;
  const seats = async () => (await s.call('GET', '/events', null, s.user)).body[0].seats;
  for (const tickets of [0, 1.5, 11, '2']) {
    assert.equal((await s.call('POST', `/events/${id}/book`, { tickets }, s.user)).status, 400);
  }
  assert.equal(await seats(), 10);
  const booking = await s.call('POST', `/events/${id}/book`, { tickets: 2 }, s.user);
  assert.equal(booking.body.total, 1000);
  assert.equal(booking.body.status, 'confirmed');
  assert.equal(await seats(), 8);
  assert.equal((await s.call('GET', '/bookings/me', null, s.user)).body.length, 1);
  const path = `/bookings/${booking.body.id}/cancel`;
  assert.equal((await s.call('POST', path, null, s.admin)).status, 403);
  assert.equal((await s.call('POST', path, null, s.user)).body.status, 'cancelled');
  assert.equal((await s.call('POST', path, null, s.user)).status, 409);
  assert.equal(await seats(), 10);
  const second = await s.call('POST', `/events/${id}/book`, { tickets: 1 }, s.user);
  s.db.prepare('UPDATE events SET date=?').run('2000-01-01T00:00:00.000Z');
  assert.equal((await s.call('POST', `/events/${id}/book`, { tickets: 1 }, s.user)).status, 409);
  assert.equal((await s.call('POST', `/bookings/${second.body.id}/cancel`, null, s.user)).status, 409);
});
