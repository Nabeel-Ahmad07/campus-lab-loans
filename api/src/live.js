// Socket.IO events. Does nothing where no socket server is attached (serverless hosting, tests).
const { Server } = require('socket.io');
const { db } = require('./db');
const { logger } = require('./logger');

let io;
function attach(httpServer, verify) {
  io = new Server(httpServer);
  io.use((socket, next) => {
    try {
      socket.user = verify(socket.handshake.auth.token);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });
  io.on('connection', (socket) => {
    socket.join('user:' + socket.user.user_id);
    if (socket.user.user_role !== 'student') socket.join('staff');
  });
}

async function pushAvailability(equipId, extra = {}) {
  if (!io) return;
  const e = await db.get('SELECT equip_id, equip_type, available_quantity FROM equipment WHERE equip_id = ?', equipId);
  io.emit('availability:changed', { ...e, ...extra });
}

async function pushLoan(loanId) {
  const l = await db.get('SELECT * FROM loan WHERE loan_id = ?', loanId);
  if (io) io.to('user:' + l.user_id).to('staff').emit('loan:updated', l);
  if (l.loan_status !== 'pending')
    logger.info({ email: 'simulated', userId: l.user_id, loanId, status: l.loan_status }, 'loan status email');
}

module.exports = { attach, pushAvailability, pushLoan };
