import db, { randomUUID } from '../db.js';
import { scryptSync, timingSafeEqual, randomBytes } from 'node:crypto';

const hashPassword = (password) => {
  const salt = randomBytes(16).toString('hex');
  const hashed = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hashed}`;
};

const verifyPassword = (password, stored) => {
  const [salt, hash] = stored.split(':');
  const hashedInput = scryptSync(password, salt, 64).toString('hex');
  return timingSafeEqual(Buffer.from(hash), Buffer.from(hashedInput));
};

export const createUser = (email, password) => {
  const id = randomUUID();
  const password_hash = hashPassword(password);
  const created_at = Date.now();
  
  const stmt = db.prepare('INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)');
  stmt.run(id, email, password_hash, created_at);
  return { id, email };
};

export const findUserByEmail = (email) => {
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  return stmt.get(email);
};

export const createSession = (userId) => {
  const id = randomUUID();
  const expires_at = Date.now() + (1000 * 60 * 60 * 24 * 7); // 7 days
  const stmt = db.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)');
  stmt.run(id, userId, expires_at);
  return id;
};

export const getSession = (sessionId) => {
  const stmt = db.prepare(`
    SELECT users.id, users.email 
    FROM sessions 
    JOIN users ON sessions.user_id = users.id 
    WHERE sessions.id = ? AND sessions.expires_at > ?
  `);
  return stmt.get(sessionId, Date.now());
};

export { verifyPassword };