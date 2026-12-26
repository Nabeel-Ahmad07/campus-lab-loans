// The routes from the midterm paper design, unchanged in path, role and behaviour (see docs/CHANGES.docx).
const express = require('express');
const { db } = require('./db');
const { login, auth, allow, wrap } = require('./auth');
const { createLoan, changeStatus } = require('./loans');
const live = require('./live');

const router = express.Router();

// Browsing equipment is the most frequent read, so the list is kept in memory for 30 seconds.
const cache = { list: null, expires: 0 };
const clearCache = () => { cache.list = null; };

router.post('/auth/login', wrap(async (req, res) => {
  const { user_name, user_password } = req.body || {};
  const ok = await login(user_name, user_password);
  if (!ok) return res.status(401).json({ error: 'Wrong username or password' });
  const { user_id, user_role } = ok.user;
  res.json({ token: ok.token, user: { user_id, user_name, user_role } });
}));

const findEquipment = (id) => db.get('SELECT * FROM equipment WHERE equip_id = ? AND removed_at IS NULL', id);

router.get('/labequipments', auth, wrap(async (req, res) => {
  const hit = Boolean(cache.list) && Date.now() < cache.expires;
  if (!hit) {
    cache.list = await db.all('SELECT equip_id, equip_type, quantity, available_quantity, created_at FROM equipment WHERE removed_at IS NULL');
    cache.expires = Date.now() + 30_000;
  }
  res.set('X-Cache', hit ? 'HIT' : 'MISS').json(cache.list);
}));

router.get('/labequipments/:equip_id', auth, allow('staff'), wrap(async (req, res) => {
  const e = await findEquipment(req.params.equip_id);
  if (!e) return res.status(404).json({ error: 'Equipment not found' });
  res.json(e);
}));

router.post('/labequipments', auth, allow('staff'), wrap(async (req, res) => {
  const { equip_type, quantity } = req.body || {};
  if (typeof equip_type !== 'string' || !equip_type.trim() || !Number.isInteger(quantity) || quantity < 0)
    return res.status(400).json({ error: 'equip_type and integer quantity >= 0 required' });
  const { lastId } = await db.run('INSERT INTO equipment (equip_type, quantity, available_quantity) VALUES (?,?,?)', equip_type.trim(), quantity, quantity);
  clearCache();
  await live.pushAvailability(lastId);
  res.status(201).json(await findEquipment(lastId));
}));

router.put('/labequipments/:equip_id', auth, allow('staff'), wrap(async (req, res) => {
  const e = await findEquipment(req.params.equip_id);
  if (!e) return res.status(404).json({ error: 'Equipment not found' });
  const equip_type = req.body?.equip_type ?? e.equip_type;
  const quantity = req.body?.quantity ?? e.quantity;
  if (typeof equip_type !== 'string' || !equip_type.trim()) return res.status(400).json({ error: 'equip_type must be text' });
  if (!Number.isInteger(quantity) || quantity < 0) return res.status(400).json({ error: 'quantity must be integer >= 0' });
  // The change is relative, so a loan made at the same moment is not overwritten.
  const r = await db.run(
    `UPDATE equipment SET equip_type = ?, available_quantity = available_quantity + (? - quantity), quantity = ?
     WHERE equip_id = ? AND available_quantity + (? - quantity) >= 0`,
    equip_type.trim(), quantity, quantity, e.equip_id, quantity);
  if (!r.changes) return res.status(409).json({ error: 'Cannot reduce below units currently on loan' });
  clearCache();
  await live.pushAvailability(e.equip_id);
  res.json(await findEquipment(e.equip_id));
}));

router.delete('/labequipments/:equip_id', auth, allow('staff'), wrap(async (req, res) => {
  const r = await db.run("UPDATE equipment SET removed_at = datetime('now') WHERE equip_id = ? AND removed_at IS NULL", req.params.equip_id);
  if (!r.changes) return res.status(404).json({ error: 'Equipment not found' });
  clearCache();
  await live.pushAvailability(req.params.equip_id, { available_quantity: 0, removed: true });
  res.status(204).end();
}));

const findLoan = (id) => db.get('SELECT * FROM loan WHERE loan_id = ?', id);

router.post('/loans', auth, allow('student'), wrap(async (req, res) => {
  const { equip_id, quantity = 1 } = req.body || {};
  if (!Number.isInteger(equip_id) || !Number.isInteger(quantity) || quantity < 1)
    return res.status(400).json({ error: 'equip_id and integer quantity >= 1 required' });
  const out = await createLoan({ userId: req.user.user_id, equipId: equip_id, quantity });
  if (out.status === 404) return res.status(404).json({ error: 'Equipment not found' });
  if (out.status === 409)
    return res.status(409).json({ error: 'Not enough units left', available_quantity: out.equipment.available_quantity });
  clearCache();
  res.status(201).json(await findLoan(out.loanId));
}));

router.get('/loans', auth, allow('staff'), wrap(async (req, res) => {
  res.json(await db.all('SELECT * FROM loan ORDER BY loan_id'));
}));

function ownerCheck(req, res, next) {
  if (req.user.user_role === 'student' && req.user.user_id !== Number(req.params.student_id))
    return res.status(403).json({ error: 'Students can only see their own loans' });
  next();
}
router.get('/loans/student/:student_id', auth, allow('staff', 'student'), ownerCheck, wrap(async (req, res) => {
  res.json(await db.all('SELECT * FROM loan WHERE user_id = ? ORDER BY loan_id', req.params.student_id));
}));
router.get('/loans/student/:student_id/:loan_id', auth, allow('staff', 'student'), ownerCheck, wrap(async (req, res) => {
  const l = await db.get('SELECT * FROM loan WHERE loan_id = ? AND user_id = ?', req.params.loan_id, req.params.student_id);
  if (!l) return res.status(404).json({ error: 'Loan not found' });
  res.json(l);
}));

const move = (to) => wrap(async (req, res) => {
  const l = await findLoan(req.params.loan_id);
  if (!l) return res.status(404).json({ error: 'Loan not found' });
  if (req.user.user_role === 'student' && l.user_id !== req.user.user_id) return res.status(403).json({ error: 'Not your loan' });
  if (!(await changeStatus(l, to))) return res.status(409).json({ error: `Cannot move loan from ${l.loan_status} to ${to}` });
  clearCache();
  res.json(await findLoan(l.loan_id));
});
router.patch('/loans/:loan_id/approve', auth, allow('staff'), move('confirmed'));
router.patch('/loans/:loan_id/cancel', auth, allow('staff', 'student'), move('cancelled'));
router.patch('/loans/:loan_id/complete', auth, allow('staff'), move('completed'));

module.exports = router;
