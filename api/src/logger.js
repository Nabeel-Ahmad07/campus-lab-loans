// JSON logs. Every line written through req.log carries the request's correlation id.
const crypto = require('crypto');
const pino = require('pino');

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: { service: 'campus-loans-api' },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: ['password', 'authorization', 'token'],
});

function requestLog(req, res, next) {
  const given = req.get('x-correlation-id');
  const correlationId = given && /^[\w.:-]{1,100}$/.test(given) ? given : crypto.randomUUID();
  res.set('x-correlation-id', correlationId);
  req.log = logger.child({ correlationId });
  const started = Date.now();
  res.on('finish', () =>
    req.log.info({ method: req.method, path: req.originalUrl.split('?')[0], status: res.statusCode, ms: Date.now() - started }, 'request completed'));
  next();
}

module.exports = { logger, requestLog };
