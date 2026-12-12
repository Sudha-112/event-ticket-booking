import { createApp } from '../src/app.js';
import { createDb } from '../src/db.js';

export async function setup() {
  const db = createDb(':memory:'); // tests only; the app uses a file database
  const app = createApp({ db, secret: 'test', admin: { email: 'admin@x.com', password: 'secret123' } });
  const server = app.listen(0);
  const call = async (method, path, body, token) => {
    const res = await fetch(`http://localhost:${server.address().port}/api${path}`, {
      method,
      headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const login = async (email) => (await call('POST', '/auth/login', { email, password: 'secret123' })).body.token;
  await call('POST', '/auth/register', { email: 'user@x.com', password: 'secret123' });
  return { db, call, admin: await login('admin@x.com'), user: await login('user@x.com'), login, close: () => server.close() };
}
export const event = (over = {}) => ({ code: 'E1', name: 'Rock Night', venue: 'Delhi', category: 'concert',
  date: '2099-01-01T18:00:00Z', price: 500, seats: 10, ...over });
