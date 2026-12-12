import { Router } from 'express';
import { findEvent } from './events.js';
import { check } from './http.js';

/** Runs work atomically so seats and bookings never get out of step. */
function transaction(db, work) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
const started = (event) => new Date(event.date) <= new Date();
const changeSeats = (db, id, by) => db.prepare('UPDATE events SET seats = seats + ? WHERE id=?').run(by, id);
const findBooking = (db, id) => db.prepare('SELECT * FROM bookings WHERE id=?').get(id);

export function bookingRoutes(db) {
  return Router()
    .post('/events/:id/book', (req, res) => res.status(201).json(transaction(db, () => {
      const event = findEvent(db, req.params.id);
      const tickets = req.body?.tickets;
      check(!started(event), 409, 'Event has already started');
      check(Number.isInteger(tickets) && tickets >= 1, 400, 'tickets must be a whole number, at least 1');
      check(tickets <= event.seats, 400, 'Not enough seats available');
      changeSeats(db, event.id, -tickets);
      const { lastInsertRowid } = db
        .prepare("INSERT INTO bookings(userId,eventId,tickets,total,bookedAt,status) VALUES(?,?,?,?,?,'confirmed')")
        .run(req.user.id, event.id, tickets, Math.round(event.price * tickets * 100) / 100, new Date().toISOString());
      return findBooking(db, lastInsertRowid);
    })))
    .get('/bookings/me', (req, res) => res.json(db.prepare(
      `SELECT b.*, e.name AS eventName, e.date AS eventDate FROM bookings b
       LEFT JOIN events e ON e.id = b.eventId WHERE b.userId=? ORDER BY b.id DESC`).all(req.user.id)))
    .post('/bookings/:id/cancel', (req, res) => res.json(transaction(db, () => {
      const booking = findBooking(db, req.params.id);
      check(booking, 404, 'Booking not found');
      check(booking.userId === req.user.id, 403, 'Not your booking');
      check(booking.status === 'confirmed', 409, 'Booking already cancelled');
      check(!started(findEvent(db, booking.eventId)), 409, 'Event has already started');
      db.prepare("UPDATE bookings SET status='cancelled' WHERE id=?").run(booking.id);
      changeSeats(db, booking.eventId, booking.tickets);
      return findBooking(db, booking.id);
    })));
}
