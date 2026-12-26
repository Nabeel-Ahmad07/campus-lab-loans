const jwt = require('jsonwebtoken');
const { db, checkPassword, jwtSecret } = require('./db');

async function login(name, password) {
  if (typeof name !== 'string' || typeof password !== 'string') return null;
  const u = await db.get('SELECT * FROM users WHERE user_name = ?', name);
  if (!u || !checkPassword(password, u.user_password)) return null;
  const token = jwt.sign({ user_id: u.user_id, user_role: u.user_role }, jwtSecret(), { expiresIn: '8h' });
  return { token, user: u };
}

const verify = (token) => jwt.verify(token, jwtSecret(), { algorithms: ['HS256'] });

function auth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token)
    return res.status(401).json({ error: 'Missing token', message: 'Sign in to continue.' });
  try {
    req.user = verify(token); // { user_id, user_role }
  } catch {
    return res.status(401).json({ error: 'Invalid token', message: 'Your session has expired. Sign in again.' });
  }
  next();
}

const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.user_role)
    ? next()
    : res.status(403).json({ error: 'Forbidden for role ' + req.user.user_role, message: `Only ${roles.join(' or ')} accounts can do this.` });

/** Lets async route handlers throw; Express 4 does not catch rejected promises itself. */
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

module.exports = { login, verify, auth, allow, wrap };
