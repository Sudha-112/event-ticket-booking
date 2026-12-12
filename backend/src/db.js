import { DatabaseSync } from 'node:sqlite';

/** Opens the database and creates any missing tables. */
export function createDb(file) {
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE, hash TEXT, role TEXT);
    CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT UNIQUE, name TEXT,
      venue TEXT, category TEXT, date TEXT, price REAL, seats INTEGER);
    CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY, userId INTEGER, eventId INTEGER,
      tickets INTEGER, total REAL, bookedAt TEXT, status TEXT);
  `);
  return db;
}
