/**
 * Stand-in for patients-service (GET /api/patients/{id}), written for CLAIMS-2.
 * Patients 1 and 2 are real-shaped records. 901, 902 and 903 answer wrongly on purpose, so the
 * route's check on the patients hop can fail: 901 returns another patient's record, 902 returns a
 * record with no names, 903 returns an array. Any other id is a 404 in the gateway's error shape.
 * Same bearer check as the gateway.
 * Test controls (not part of the real API): POST /__reset, GET /__calls (every non-control request).
 */
const http = require('http');
const PORT = process.env.PORT || 4182;
const EXPECTED_KEY = process.env.GATEWAY_API_KEY || 'demo-key';
const P = 'hc-patients-cases:';

const JANE = { id: 1, status: 'active', created_at: '2026-01-15T09:30:00.000Z', updated_at: '2026-01-15T09:30:00.000Z',
  first_name: 'Jane', last_name: 'Doe', dob: '1985-04-12', mrn: 'MRN-100234', email: 'jane.doe@example.com', phone: '555-0142' };
const MARCUS = { id: 2, status: 'active', created_at: '2026-01-15T09:30:00.000Z', updated_at: '2026-01-15T09:30:00.000Z',
  first_name: 'Marcus', last_name: 'Rivera', dob: '1990-09-03', mrn: 'MRN-100235', email: 'marcus.rivera@example.com', phone: '555-0187' };
const PATIENTS = {
  1: JANE,
  2: MARCUS,
  901: MARCUS,
  902: { id: 902, status: 'active' },
  903: [{ id: 903, first_name: 'Tess', last_name: 'Okafor' }],
};

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url || '', 'http://localhost').pathname;

  if (req.method === 'POST' && pathname === '/__reset') {
    await pm.state.set(P + 'calls', []);
    return send(res, 200, { reset: true });
  }
  if (req.method === 'GET' && pathname === '/__calls') {
    return send(res, 200, { calls: (await pm.state.get(P + 'calls')) || [] });
  }

  const calls = (await pm.state.get(P + 'calls')) || [];
  calls.push({ method: req.method, path: pathname });
  await pm.state.set(P + 'calls', calls);

  const auth = req.headers['authorization'] || '';
  if (!/^bearer\s+\S+/i.test(auth)) {
    return send(res, 401, { error: { code: 'unauthorized', message: 'missing bearer token' } });
  }
  if (auth.replace(/^bearer\s+/i, '').trim() !== EXPECTED_KEY) {
    return send(res, 401, { error: { code: 'unauthorized', message: 'invalid bearer token' } });
  }

  // @endpoint GET /api/patients/:id
  const m = /^\/api\/patients\/([^/]+)$/.exec(pathname);
  if (req.method === 'GET' && m) {
    if (!/^\d+$/.test(m[1])) {
      return send(res, 400, { error: { code: 'bad_id', message: `id must be numeric, got "${m[1]}"` } });
    }
    const row = PATIENTS[m[1]];
    if (!row) return send(res, 404, { error: { code: 'not_found', message: `no patients with id ${m[1]}` } });
    return send(res, 200, row);
  }

  send(res, 404, { error: { code: 'not_found', message: 'Endpoint not defined' } });
});

server.listen(PORT);
