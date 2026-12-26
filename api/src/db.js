// Database access. Same SQL everywhere, two places to keep the file:
//   - on a laptop: a local SQLite file (DB_FILE, default campus-loans.db)
//   - hosted:      a Turso (SQLite over HTTP) database when TURSO_DATABASE_URL is set
// Every helper is async so the routes do not care which one is in use.

const crypto = require('crypto');
const path = require('path');
const { EQUIPMENT, USERS, LOANS } = require('./seed');

function openDriver() {
  if (process.env.TURSO_DATABASE_URL) {
    const { createClient } = require('@libsql/client/web');
    const client = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    const plain = (rs) => ({
      rows: rs.rows.map((r) => Object.fromEntries(rs.columns.map((c) => [c, r[c]]))),
      changes: rs.rowsAffected,
      lastId: rs.lastInsertRowid === undefined ? null : Number(rs.lastInsertRowid),
    });
    return {
      kind: 'turso',
      batch: async (list) =>
        (await client.batch(list.map(([sql, args = []]) => ({ sql, args })), 'write')).map(plain),
      query: async (sql, args = []) => plain(await client.execute({ sql, args })),
    };
  }

  const Database = require('better-sqlite3');
  // Serverless hosts only allow writes in /tmp, so data there lasts as long as the instance.
  const file = process.env.DB_FILE || (process.env.VERCEL ? '/tmp/campus-loans.db' : path.join(__dirname, '..', 'campus-loans.db'));
  const sqlite = new Database(file);
  sqlite.pragma('foreign_keys = ON');
  const exec = (sql, args = []) => {
    const stmt = sqlite.prepare(sql);
    if (stmt.reader) return { rows: stmt.all(...args), changes: 0, lastId: null };
    const r = stmt.run(...args);
    return { rows: [], changes: r.changes, lastId: Number(r.lastInsertRowid) };
  };
  return {
    kind: 'sqlite',
    batch: async (list) => sqlite.transaction(() => list.map(([sql, args]) => exec(sql, args)))(),
    query: async (sql, args) => exec(sql, args),
  };
}

const driver = openDriver();
const db = {
  kind: driver.kind,
  all: async (sql, ...args) => (await driver.query(sql, args)).rows,
  get: async (sql, ...args) => (await driver.query(sql, args)).rows[0],
  run: async (sql, ...args) => driver.query(sql, args),
  /** Runs all statements in one transaction. */
  batch: (list) => driver.batch(list),
};

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    user_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    user_role     TEXT NOT NULL CHECK (user_role IN ('staff','admin','student')),
    user_name     TEXT NOT NULL UNIQUE,
    full_name     TEXT NOT NULL DEFAULT '',
    user_password TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS equipment (
    equip_id           INTEGER PRIMARY KEY AUTOINCREMENT,
    equip_type         TEXT NOT NULL,
    category           TEXT NOT NULL DEFAULT 'General',
    kind               TEXT NOT NULL DEFAULT 'box',
    description        TEXT NOT NULL DEFAULT '',
    location           TEXT NOT NULL DEFAULT '',
    quantity           INTEGER NOT NULL DEFAULT 1,
    available_quantity INTEGER NOT NULL DEFAULT 1 CHECK (available_quantity >= 0),
    created_at         TEXT NOT NULL DEFAULT (datetime('now')),
    removed_at         TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS loan (
    loan_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL REFERENCES users(user_id),
    equip_id      INTEGER NOT NULL REFERENCES equipment(equip_id),
    quantity      INTEGER NOT NULL DEFAULT 1,
    purpose       TEXT NOT NULL DEFAULT '',
    due_date      TEXT,
    loan_status   TEXT NOT NULL DEFAULT 'pending'
                  CHECK (loan_status IN ('pending','confirmed','completed','cancelled')),
    borrowed_time TEXT NOT NULL DEFAULT (datetime('now')),
    return_time   TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
];

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(password, salt, 32).toString('hex')}`;
}
function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  return crypto.timingSafeEqual(crypto.scryptSync(password, salt, 32), Buffer.from(hash, 'hex'));
}

const dayFromNow = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const timeFromNow = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 19).replace('T', ' ');

function deploymentSecret() {
  try {
    return require('./secret.generated.json').jwtSecret; // written by build-secret.js on Vercel
  } catch {
    return undefined;
  }
}

let secret;
async function init() {
  await db.batch(SCHEMA.map((sql) => [sql]));

  // Fixed ids + INSERT OR IGNORE: safe if two instances start at the same moment.
  const { c } = await db.get('SELECT COUNT(*) c FROM users');
  if (c === 0) {
    const out = (id) =>
      LOANS.filter((l) => l.equip === id && ['pending', 'confirmed'].includes(l.status)).reduce((n, l) => n + l.quantity, 0);
    await db.batch([
      ...USERS.map((u) => [
        'INSERT OR IGNORE INTO users (user_id,user_role,user_name,full_name,user_password) VALUES (?,?,?,?,?)',
        [u.id, u.role, u.name, u.fullName, hashPassword(u.password)],
      ]),
      ...EQUIPMENT.map((e, i) => [
        'INSERT OR IGNORE INTO equipment (equip_id,equip_type,category,kind,description,location,quantity,available_quantity) VALUES (?,?,?,?,?,?,?,?)',
        [i + 1, e.name, e.category, e.kind, e.description, e.location, e.quantity, e.quantity - out(i + 1)],
      ]),
      ...LOANS.map((l, i) => [
        'INSERT OR IGNORE INTO loan (loan_id,user_id,equip_id,quantity,purpose,due_date,loan_status,borrowed_time,return_time) VALUES (?,?,?,?,?,?,?,?,?)',
        [i + 1, l.user, l.equip, l.quantity, l.purpose, dayFromNow(l.due), l.status, timeFromNow(l.start),
          l.returned === undefined ? null : timeFromNow(l.returned)],
      ]),
    ]);
  }

  // Signing key: JWT_SECRET if set, else the one made for this deployment, else one kept in the database.
  await db.run('INSERT OR IGNORE INTO settings (key,value) VALUES (?,?)', 'jwt_secret', crypto.randomBytes(32).toString('hex'));
  secret = process.env.JWT_SECRET || deploymentSecret() || (await db.get("SELECT value FROM settings WHERE key = 'jwt_secret'")).value;
}

let readyPromise;
/** Creates tables and demo data once per process; retries if the first attempt failed. */
function ready() {
  readyPromise ??= init().catch((err) => {
    readyPromise = undefined;
    throw err;
  });
  return readyPromise;
}

module.exports = { db, ready, checkPassword, jwtSecret: () => secret };
