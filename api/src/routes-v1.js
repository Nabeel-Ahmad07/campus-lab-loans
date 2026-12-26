// The /api/v1 contract from the final exam paper.
const express = require('express');
const { db } = require('./db');
const { login, auth, allow, wrap } = require('./auth');
const { createLoan, changeStatus, STATUSES } = require('./loans');

const router = express.Router();
const MAX_LOAN_DAYS = 30;

const fail = (res, status, error, message, fields) => res.status(status).json({ error, message, ...(fields && { fields }) });

const resourceView = (e) => ({
  id: e.equip_id,
  name: e.equip_type,
  category: e.category,
  kind: e.kind,
  description: e.description,
  location: e.location,
  quantity: e.quantity,
  available: e.available_quantity,
});
const iso = (t) => (t ? t.replace(' ', 'T') + 'Z' : null);
const bookingView = (l) => ({
  id: l.loan_id,
  resourceId: l.equip_id,
  resourceName: l.equip_type,
  resourceKind: l.kind,
  quantity: l.quantity,
  purpose: l.purpose,
  status: l.loan_status,
  dueDate: l.due_date,
  createdAt: iso(l.borrowed_time),
  returnedAt: iso(l.return_time),
  student: { id: l.user_id, username: l.user_name, name: l.full_name },
});
const LOAN_SELECT = `SELECT l.*, e.equip_type, e.kind, u.user_name, u.full_name
  FROM loan l JOIN equipment e ON e.equip_id = l.equip_id JOIN users u ON u.user_id = l.user_id`;

// Ids in the URL: whole positive numbers only, anything else simply does not exist.
const idOf = (raw) => (/^[1-9]\d{0,9}$/.test(raw) ? Number(raw) : null);

router.get('/health', wrap(async (req, res) => {
  await db.get('SELECT 1');
  res.json({ status: 'ok', database: db.kind, uptime: Math.round(process.uptime()), timestamp: new Date().toISOString() });
}));

router.post('/auth/login', wrap(async (req, res) => {
  const { username, password } = req.body || {};
  const ok = await login(username, password);
  if (!ok) {
    req.log.warn('login refused');
    return fail(res, 401, 'INVALID_CREDENTIALS', 'Wrong username or password.');
  }
  const { token, user } = ok;
  res.json({
    accessToken: token,
    user: { id: user.user_id, username: user.user_name, name: user.full_name, role: user.user_role },
  });
}));

router.get('/resources', wrap(async (req, res) => {
  const int = (v, dflt, max) => Math.min(Math.max(parseInt(v, 10) || dflt, 1), max);
  const page = int(req.query.page, 1, 100000);
  const limit = int(req.query.limit, 10, 50);
  const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 100) : '');
  const q = text(req.query.q);
  const category = text(req.query.category);

  const where = ['removed_at IS NULL'];
  const args = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    where.push(`(equip_type LIKE ? ESCAPE '\\' OR category LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')`);
    args.push(like, like, like);
  }
  if (category) {
    where.push('category = ?');
    args.push(category);
  }
  const sql = where.join(' AND ');
  const { total } = await db.get(`SELECT COUNT(*) total FROM equipment WHERE ${sql}`, ...args);
  const rows = await db.all(`SELECT * FROM equipment WHERE ${sql} ORDER BY equip_id LIMIT ? OFFSET ?`, ...args, limit, (page - 1) * limit);
  res.json({ data: rows.map(resourceView), meta: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) } });
}));

router.get('/resources/:id', wrap(async (req, res) => {
  const id = idOf(req.params.id);
  const e = id && (await db.get('SELECT * FROM equipment WHERE equip_id = ? AND removed_at IS NULL', id));
  if (!e) return fail(res, 404, 'NOT_FOUND', 'This equipment does not exist.');
  res.json({ data: resourceView(e) });
}));

router.post('/bookings', auth, allow('student'), wrap(async (req, res) => {
  const { resourceId, quantity, purpose, dueDate } = req.body || {};
  const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const fields = {};
  if (!Number.isInteger(resourceId) || resourceId < 1) fields.resourceId = 'Choose a piece of equipment.';
  if (!Number.isInteger(quantity) || quantity < 1) fields.quantity = 'Quantity must be a whole number of 1 or more.';
  if (typeof purpose !== 'string' || purpose.trim().length < 3) fields.purpose = 'Say what you need it for (3 characters or more).';
  else if (purpose.length > 200) fields.purpose = 'Keep the purpose under 200 characters.';
  const validDate = typeof dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dueDate) && !Number.isNaN(Date.parse(dueDate));
  if (!validDate) fields.dueDate = 'Choose a return date.';
  else if (dueDate < day(0)) fields.dueDate = 'The return date cannot be in the past.';
  else if (dueDate > day(MAX_LOAN_DAYS + 1)) fields.dueDate = `Loans can last ${MAX_LOAN_DAYS} days at most.`;
  if (Object.keys(fields).length) return fail(res, 422, 'VALIDATION_FAILED', 'Some details need fixing.', fields);

  const out = await createLoan({ userId: req.user.user_id, equipId: resourceId, quantity, purpose: purpose.trim(), dueDate });
  if (out.status === 404) return fail(res, 404, 'NOT_FOUND', 'This equipment does not exist.');
  if (out.status === 409) {
    const { equip_type: name, available_quantity: left } = out.equipment;
    req.log.warn({ resourceId, asked: quantity, left }, 'booking refused: not enough units');
    return fail(res, 409, 'NOT_ENOUGH_UNITS',
      left === 0
        ? `Not enough units left. All units of "${name}" are out on loan.`
        : `Not enough units left. You asked for ${quantity} of "${name}" and only ${left} ${left === 1 ? 'is' : 'are'} available.`);
  }
  req.log.info({ bookingId: out.loanId, resourceId, quantity }, 'booking created');
  res.status(201).json({ data: bookingView(await db.get(`${LOAN_SELECT} WHERE l.loan_id = ?`, out.loanId)) });
}));

router.get('/bookings/mine', auth, allow('student'), wrap(async (req, res) => {
  const rows = await db.all(`${LOAN_SELECT} WHERE l.user_id = ? ORDER BY l.loan_id DESC`, req.user.user_id);
  res.json({ data: rows.map(bookingView) });
}));

// Not in the exam table: the staff page needs a list to act on.
router.get('/bookings', auth, allow('staff'), wrap(async (req, res) => {
  const rows = await db.all(`${LOAN_SELECT} ORDER BY l.loan_id DESC LIMIT 200`);
  res.json({ data: rows.map(bookingView) });
}));

router.patch('/bookings/:id/status', auth, allow('staff'), wrap(async (req, res) => {
  const to = req.body?.status;
  if (!STATUSES.includes(to))
    return fail(res, 422, 'VALIDATION_FAILED', `Status must be one of: ${STATUSES.join(', ')}.`);
  const id = idOf(req.params.id);
  const loan = id && (await db.get('SELECT * FROM loan WHERE loan_id = ?', id));
  if (!loan) return fail(res, 404, 'NOT_FOUND', 'This loan does not exist.');
  if (!(await changeStatus(loan, to)))
    return fail(res, 409, 'INVALID_TRANSITION', `A ${loan.loan_status} loan cannot be changed to ${to}.`);
  req.log.info({ bookingId: id, from: loan.loan_status, to }, 'booking status changed');
  res.json({ data: bookingView(await db.get(`${LOAN_SELECT} WHERE l.loan_id = ?`, id)) });
}));

module.exports = router;
