import { createApp } from './app.js';
import { createDb } from './db.js';

const { JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, PORT = 4000 } = process.env;
if (!JWT_SECRET) throw new Error('Set JWT_SECRET');
createApp({ db: createDb('tickets.db'), secret: JWT_SECRET, admin: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } })
  .listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
