import { Router } from 'express';
import { requireAdmin } from './auth.js';
import { check } from './http.js';

const FIELDS = ['code', 'name', 'venue', 'category', 'date', 'price', 'seats'];

/** Returns a clean event, or throws a 400 / 409 error. */
function validate(db, data, id = 0) {
  const e = Object.fromEntries(FIELDS.map((f) => [f, data[f]]));
  for (const f of ['code', 'name', 'venue', 'category']) check(typeof e[f] === 'string' && e[f].trim(), 400, `${f} is required`);
  check(!Number.isNaN(Date.parse(e.date)), 400, 'Valid date is required');
  check(Number.isFinite(e.price) && e.price >= 0, 400, 'price must be 0 or more');
  check(Number.isInteger(e.seats) && e.seats >= 0, 400, 'seats must be a whole number, 0 or more');
  check(!db.prepare('SELECT 1 FROM events WHERE code=? AND id<>?').get(e.code, id), 409, 'Event code already exists');
  return { ...e, date: new Date(e.date).toISOString() };
}

export const findEvent = (db, id) => {
  const e = db.prepare('SELECT * FROM events WHERE id=?').get(id);
  check(e, 404, 'Event not found');
  return e;
};

export function eventRoutes(db) {
  /** Lists upcoming events matching every filter that was supplied. */
  const list = (q = {}) => {
    const to = q.to && (q.to.length === 10 ? `${q.to}T23:59:59.999Z` : q.to); // include the whole day
    const filters = [
      ['date > ?', new Date().toISOString()],
      ['instr(lower(name), lower(?))', q.name], ['instr(lower(venue), lower(?))', q.venue],
      ['lower(category) = lower(?)', q.category], ['date >= ?', q.from], ['date <= ?', to],
      ['price >= CAST(? AS REAL)', q.minPrice], ['price <= CAST(? AS REAL)', q.maxPrice],
    ].filter(([, value]) => value);
    const where = filters.map(([sql]) => sql).join(' AND ');
    return db.prepare(`SELECT * FROM events WHERE ${where} ORDER BY date`).all(...filters.map(([, v]) => String(v)));
  };

  return Router()
    .get('/', (_req, res) => res.json(list()))
    .get('/search', (req, res) => res.json(list(req.query)))
    .post('/', requireAdmin, (req, res) => {
      const e = validate(db, req.body ?? {});
      const { lastInsertRowid } = db.prepare(`INSERT INTO events(${FIELDS}) VALUES(?,?,?,?,?,?,?)`)
        .run(...FIELDS.map((f) => e[f]));
      res.status(201).json(findEvent(db, lastInsertRowid));
    })
    .put('/:id', requireAdmin, (req, res) => {
      const current = findEvent(db, req.params.id);
      const e = validate(db, { ...current, ...req.body }, current.id);
      db.prepare(`UPDATE events SET ${FIELDS.map((f) => `${f}=?`)} WHERE id=?`).run(...FIELDS.map((f) => e[f]), current.id);
      res.json(findEvent(db, current.id));
    })
    .delete('/:id', requireAdmin, (req, res) => {
      db.prepare('DELETE FROM events WHERE id=?').run(findEvent(db, req.params.id).id);
      res.status(204).end();
    })
    .post('/:id/add-seats', requireAdmin, (req, res) => {
      const { id } = findEvent(db, req.params.id);
      const seats = req.body?.seats;
      check(Number.isInteger(seats) && seats >= 1, 400, 'seats must be a whole number, at least 1');
      db.prepare('UPDATE events SET seats = seats + ? WHERE id=?').run(seats, id);
      res.json(findEvent(db, id));
    });
}
