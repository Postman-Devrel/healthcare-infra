/**
 * Stand-in for patients-service for CLAIMS-2: answers GET /api/patients/:id for the patients the claim cases name
 * (1 and 2, as hc-patients holds them) and, for ids 901 to 904, with answers the real service should never give:
 * another patient's record, non-string names, and an array. Id 903 is unknown (404).
 * Authentication is the gateway's (frontend/api/_lib/auth.ts): no key or a wrong key is 401 unauthorized.
 */
const http = require('http');
const PORT = process.env.PORT || 4198;
const KEY = process.env.GATEWAY_API_KEY || 'demo-key';
const base = { status: 'active', created_at: '2026-01-15T09:30:00.000Z', updated_at: '2026-01-15T09:30:00.000Z' };
const RECORDS = {
  '1': { id: 1, ...base, first_name: 'Jane', last_name: 'Doe', dob: '1985-04-12', mrn: 'MRN-100234', identity_sub: null, email: 'jane.doe@example.com', phone: '555-0142' },
  '2': { id: 2, ...base, first_name: 'Marcus', last_name: 'Rivera', dob: '1979-09-03', mrn: 'MRN-100245', identity_sub: null, email: 'marcus.rivera@example.com', phone: '555-0142' },
  // 901 is answered with another patient's record, 902 with non-string names, 904 with an array.
  '901': { id: 902, ...base, first_name: 'Other', last_name: 'Patient', dob: '1990-01-01', mrn: 'MRN-999902', identity_sub: null, email: 'other.patient@example.com', phone: '555-0199' },
  '902': { id: 902, ...base, first_name: 12345, last_name: { nested: true }, dob: '1990-01-01', mrn: 'MRN-999902', identity_sub: null, email: 'other.patient@example.com', phone: '555-0199' },
  '904': [],
};

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}
function error(res, status, code, message) {
  send(res, status, { error: { code, message } });
}

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url || '', 'http://localhost').pathname;
  const m = req.method === 'GET' && pathname.match(/^\/api\/patients\/(\d+)$/);
  if (!m) return error(res, 404, 'not_found', 'no such route');

  const auth = req.headers['authorization'];
  if (!auth || !auth.toLowerCase().startsWith('bearer ') || auth.slice(7).trim() !== KEY) {
    return error(res, 401, 'unauthorized', 'missing or invalid bearer token');
  }

  if (Object.prototype.hasOwnProperty.call(RECORDS, m[1])) return send(res, 200, RECORDS[m[1]]);
  return error(res, 404, 'not_found', 'no patients with id ' + m[1]);
});

server.listen(PORT);
