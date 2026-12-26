const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
process.env.DB_FILE = ':memory:';
process.env.LOG_LEVEL = 'silent';
const app = require('../server');

let server, base, student, staff;
const call = async (method, path, { token, body } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, body: res.status === 204 ? null : await res.json() };
};
const login = async (username) => (await call('POST', '/api/v1/auth/login', { body: { username, password: 'pass1234' } })).body.accessToken;
const soon = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
const loan = (over) => ({ resourceId: 2, quantity: 1, purpose: 'Testing', dueDate: soon, ...over });

before(async () => {
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
  student = await login('student1');
  staff = await login('staff1');
});
after(() => server.close());

test('login returns the role, and refuses a wrong password', async () => {
  const ok = await call('POST', '/api/v1/auth/login', { body: { username: 'staff1', password: 'pass1234' } });
  assert.equal(ok.body.user.role, 'staff');
  assert.equal((await call('POST', '/api/v1/auth/login', { body: { username: 'staff1', password: 'no' } })).status, 401);
});

test('resources are public, paged and searchable', async () => {
  const r = await call('GET', '/api/v1/resources?page=2&limit=5');
  assert.equal(r.body.data.length, 5);
  assert.deepEqual(r.body.meta, { page: 2, limit: 5, total: 18, totalPages: 4 });
  assert.equal((await call('GET', '/api/v1/resources?q=oscillo')).body.data[0].name, 'Digital oscilloscope');
  assert.equal((await call('GET', '/api/v1/resources?q=%25')).body.meta.total, 0);
  assert.equal((await call('GET', '/api/v1/resources/999')).status, 404);
  assert.equal((await call('GET', '/api/v1/resources/abc')).status, 404);
});

test('booking: 201, 409, 422, 401 and 403', async () => {
  const before = (await call('GET', '/api/v1/resources/2')).body.data.available;
  assert.equal((await call('POST', '/api/v1/bookings', { token: student, body: loan() })).status, 201);
  assert.equal((await call('GET', '/api/v1/resources/2')).body.data.available, before - 1);
  const clash = await call('POST', '/api/v1/bookings', { token: student, body: loan({ resourceId: 1, quantity: 4 }) });
  assert.equal(clash.status, 409);
  assert.match(clash.body.message, /only 1 is available/);
  const bad = await call('POST', '/api/v1/bookings', { token: student, body: {} });
  assert.equal(bad.status, 422);
  assert.deepEqual(Object.keys(bad.body.fields), ['resourceId', 'quantity', 'purpose', 'dueDate']);
  assert.equal((await call('POST', '/api/v1/bookings', { body: loan() })).status, 401);
  assert.equal((await call('POST', '/api/v1/bookings', { token: staff, body: loan() })).status, 403);
});

test('only one of two students gets the last unit', async () => {
  const other = await login('student2');
  const results = await Promise.all([student, other].map((token) => call('POST', '/api/v1/bookings', { token, body: loan({ resourceId: 10 }) })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
});

test('status only moves forward, and returning gives units back', async () => {
  const { id } = (await call('POST', '/api/v1/bookings', { token: student, body: loan({ resourceId: 4, quantity: 2 }) })).body.data;
  const set = (status, token = staff) => call('PATCH', `/api/v1/bookings/${id}/status`, { token, body: { status } });
  const left = async () => (await call('GET', '/api/v1/resources/4')).body.data.available;
  const during = await left();
  assert.equal((await set('confirmed', student)).status, 403);
  assert.equal((await set('completed')).status, 409);
  assert.equal((await set('confirmed')).status, 200);
  assert.equal((await set('pending')).status, 409);
  assert.equal((await set('completed')).status, 200);
  assert.equal(await left(), during + 2);
  assert.equal((await set('nonsense')).status, 422);
});

test('midterm routes still work', async () => {
  const { token } = (await call('POST', '/auth/login', { body: { user_name: 'staff1', user_password: 'pass1234' } })).body;
  assert.equal((await call('GET', '/labequipments', { token })).headers.get('x-cache'), 'MISS');
  assert.equal((await call('GET', '/labequipments', { token })).headers.get('x-cache'), 'HIT');
  const made = await call('POST', '/labequipments', { token, body: { equip_type: 'Webcam', quantity: 2 } });
  assert.equal(made.status, 201);
  const own = await call('POST', '/loans', { token: student, body: { equip_id: made.body.equip_id, quantity: 2 } });
  assert.equal(own.status, 201);
  assert.equal((await call('PUT', `/labequipments/${made.body.equip_id}`, { token, body: { quantity: 1 } })).status, 409);
  assert.equal((await call('PATCH', `/loans/${own.body.loan_id}/approve`, { token })).status, 200);
  assert.equal((await call('PATCH', `/loans/${own.body.loan_id}/complete`, { token })).status, 200);
  assert.equal((await call('DELETE', `/labequipments/${made.body.equip_id}`, { token })).status, 204);
  assert.equal((await call('GET', '/loans/student/4', { token: student })).status, 403);
});

test('correlation id is returned', async () => {
  const res = await fetch(base + '/api/v1/health', { headers: { 'x-correlation-id': 'abc-1' } });
  assert.equal(res.headers.get('x-correlation-id'), 'abc-1');
});
