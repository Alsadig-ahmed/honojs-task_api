import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';

let internalDb = new DatabaseSync('./data.db');

export const initDB = (path = './data.db') => {
  internalDb = new DatabaseSync(path);
  internalDb.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
  `);
  return internalDb;
};

// Export a proxy so that when internalDb changes, models see the new one
export default {
  prepare: (...args) => internalDb.prepare(...args),
  exec: (...args) => internalDb.exec(...args)
};
export { randomUUID };