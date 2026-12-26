// Runs after `npm install` on Vercel. Creates one random signing key per deployment, so every
// server instance of that deployment accepts the same sign-in tokens. The file is never committed.
const { randomBytes } = require('crypto');
const { writeFileSync } = require('fs');
const { join } = require('path');

if (process.env.VERCEL)
  writeFileSync(join(__dirname, 'secret.generated.json'), JSON.stringify({ jwtSecret: randomBytes(32).toString('hex') }));
