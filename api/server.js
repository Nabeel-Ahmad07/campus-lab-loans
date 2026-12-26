// CUI Campus Resource Booking Service, variant 0 (lab equipment / loan)
// Nabeel Ahmad, FA23-BCS-140
const express = require('express');
const http = require('http');
const { ready } = require('./src/db');
const { verify } = require('./src/auth');
const { logger, requestLog } = require('./src/logger');
const live = require('./src/live');

const app = express();
app.disable('x-powered-by');
app.use(requestLog);
app.use(express.json({ limit: '20kb' }));
app.use((req, res, next) => ready().then(() => next(), next));

app.get('/', (req, res) => res.json({ service: 'Campus lab equipment loans', docs: 'See README.md', health: '/api/v1/health' }));
app.use('/api/v1', require('./src/routes-v1'));
app.use('/', require('./src/routes-mid'));

app.use((req, res) => res.status(404).json({ error: 'NOT_FOUND', message: 'No such endpoint.' }));
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'BAD_JSON', message: 'The request body is not valid JSON.' });
  req.log.error({ err }, 'request failed');
  res.status(500).json({ error: 'SERVER_ERROR', message: 'Something went wrong on the server.' });
});

// Vercel imports the app and runs it itself; everywhere else we listen on a port.
if (require.main === module && !process.env.VERCEL) {
  const server = http.createServer(app);
  live.attach(server, verify);
  const port = process.env.PORT || 4000;
  server.listen(port, () => logger.info({ port }, 'api listening'));
}

module.exports = app;
