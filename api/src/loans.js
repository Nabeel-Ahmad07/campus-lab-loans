// Loan rules shared by the midterm routes and the /api/v1 routes.
const { db } = require('./db');
const live = require('./live');

/** Takes the units and writes the loan in one transaction, so two students cannot take the last unit. */
async function createLoan({ userId, equipId, quantity, purpose = '', dueDate = null }) {
  const [taken, inserted] = await db.batch([
    [`UPDATE equipment SET available_quantity = available_quantity - ?
      WHERE equip_id = ? AND removed_at IS NULL AND available_quantity >= ?`, [quantity, equipId, quantity]],
    [`INSERT INTO loan (user_id, equip_id, quantity, purpose, due_date)
      SELECT ?,?,?,?,? WHERE changes() = 1`, [userId, equipId, quantity, purpose, dueDate]],
  ]);
  if (taken.changes === 0) {
    const e = await db.get('SELECT * FROM equipment WHERE equip_id = ? AND removed_at IS NULL', equipId);
    return e ? { status: 409, equipment: e } : { status: 404 };
  }
  await live.pushLoan(inserted.lastId);
  await live.pushAvailability(equipId);
  return { status: 201, loanId: inserted.lastId };
}

// pending -> confirmed -> completed, or cancelled before completion. Never backwards.
const NEXT = { pending: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'], completed: [], cancelled: [] };

async function changeStatus(loan, to) {
  if (!NEXT[loan.loan_status].includes(to)) return false;
  const givesUnitsBack = to === 'completed' || to === 'cancelled';
  const [moved] = await db.batch([
    [`UPDATE loan SET loan_status = ?, return_time = CASE WHEN ? = 'completed' THEN datetime('now') ELSE return_time END
      WHERE loan_id = ? AND loan_status = ?`, [to, to, loan.loan_id, loan.loan_status]],
    [`UPDATE equipment SET available_quantity = available_quantity + ? WHERE equip_id = ? AND changes() = 1`,
      [givesUnitsBack ? loan.quantity : 0, loan.equip_id]],
  ]);
  if (moved.changes === 0) return false; // someone else changed it first
  await live.pushLoan(loan.loan_id);
  if (givesUnitsBack) await live.pushAvailability(loan.equip_id);
  return true;
}

module.exports = { createLoan, changeStatus, STATUSES: Object.keys(NEXT) };
