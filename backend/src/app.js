import express from 'express';
import { authRoutes, requireAuth } from './auth.js';
import { eventRoutes } from './events.js';
import { bookingRoutes } from './bookings.js';

export function createApp({ db, secret, admin }) {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes(db, secret, admin));
  app.use('/api', requireAuth(secret));
  app.use('/api/events', eventRoutes(db));
  app.use('/api', bookingRoutes(db));
  app.use((err, _req, res, _next) =>
    res.status(err.status ?? 500).json({ error: err.status ? err.message : 'Server error' }));
  return app;
}
