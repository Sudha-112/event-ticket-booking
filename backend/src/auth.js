import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { check } from './http.js';

export function authRoutes(db, secret, admin) {
  const insert = (email, password, role) =>
    db.prepare('INSERT INTO users(email,hash,role) VALUES(?,?,?)').run(email, bcrypt.hashSync(password, 10), role);
  const find = (email) => db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if (admin?.email && admin?.password && !find(admin.email)) insert(admin.email, admin.password, 'admin');

  return Router()
    .post('/register', (req, res) => {
      const { email, password } = req.body ?? {};
      check(/^\S+@\S+\.\S+$/.test(email) && typeof password === 'string' && password.length >= 6,
        400, 'Valid email and password (6+ characters) required');
      check(!find(email), 409, 'Email already registered');
      insert(email, password, 'user');
      res.status(201).json({ email });
    })
    .post('/login', (req, res) => {
      const { email, password } = req.body ?? {};
      const user = find(String(email));
      check(user && bcrypt.compareSync(String(password), user.hash), 401, 'Invalid credentials');
      const token = jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn: '8h' });
      res.json({ token, role: user.role });
    });
}

export const requireAuth = (secret) => (req, _res, next) => {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], secret);
  } catch {
    check(false, 401, 'Login required');
  }
  next();
};
export const requireAdmin = (req, _res, next) => { check(req.user.role === 'admin', 403, 'Admin only'); next(); };
