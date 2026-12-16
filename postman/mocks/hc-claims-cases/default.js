/**
 * Stand-in for claims-submission-service for CLAIMS-2: answers GET /api/claims_submission/:id with the
 * body each case in factory/data/claim-cases.csv says the service returns, verbatim and not
 * validated, so the route under test sees mismatched and malformed claims.
 * Seeds are inline (a mock server runs one file); regenerate them from the CSV if the CSV changes.
 * Authentication mirrors the gateway helper (frontend/api/_lib/auth.ts) and the error shape is the real one.
 */
const http = require('http');
const SEED = {
  "101": "{\"id\":101,\"patient_id\":1,\"amount\":150,\"status\":\"active\"}",
  "102": "{\"id\":102,\"patient_id\":1,\"amount\":0,\"status\":\"active\"}",
  "103": "{\"id\":103,\"patient_id\":2,\"amount\":420,\"status\":\"denied\"}",
  "104": "{\"id\":104,\"patient_id\":\"1\",\"amount\":75,\"status\":\"active\"}",
  "107": "{\"id\":107,\"patient_id\":1,\"amount\":150,\"status\":\"active\",\"diagnosis_code\":\"E11.9\",\"internal_note\":\"appeal pending\"}",
  "201": "{\"id\":1,\"patient_id\":1,\"amount\":150,\"status\":\"active\"}",
  "202": "{\"id\":203,\"patient_id\":1,\"amount\":150,\"status\":\"active\"}",
  "203": "{\"id\":\"203\",\"patient_id\":1,\"amount\":150,\"status\":\"active\"}",
  "204": "{\"patient_id\":1,\"amount\":150,\"status\":\"active\"}",
  "205": "{\"id\":null,\"patient_id\":1,\"amount\":150,\"status\":\"active\"}",
  "206": "{\"id\":206.5,\"patient_id\":1,\"amount\":150,\"status\":\"active\"}",
  "207": "{\"id\":-207,\"patient_id\":1,\"amount\":150,\"status\":\"active\"}",
  "208": "{\"id\":0,\"patient_id\":1,\"amount\":150,\"status\":\"active\"}",
  "209": "[{\"id\":209,\"patient_id\":1,\"amount\":150,\"status\":\"active\"}]",
  "210": "{}",
  "211": "null",
  "212": "\"ok\"",
  "213": "0",
  "214": "false",
  "215": "{\"id\":215,\"patient_id\":1,\"status\":\"active\"}",
  "216": "{\"id\":216,\"patient_id\":1,\"amount\":\"150\",\"status\":\"active\"}",
  "217": "{\"id\":217,\"patient_id\":1,\"amount\":150}"
};
const PORT = process.env.PORT || 4199;
const KEY = process.env.GATEWAY_API_KEY || 'demo-key';

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body);
}
function error(res, status, code, message) {
  send(res, status, JSON.stringify({ error: { code, message } }));
}

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url || '', 'http://localhost').pathname;
  const m = req.method === 'GET' && pathname.match(/^\/api\/claims_submission\/(\d+)$/);
  if (!m) return error(res, 404, 'not_found', 'no such route');

  const auth = req.headers['authorization'];
  if (!auth || !auth.toLowerCase().startsWith('bearer ')) return error(res, 401, 'unauthorized', 'missing bearer token');
  if (auth.slice(7).trim() !== KEY) return error(res, 403, 'forbidden', 'invalid bearer token');

  const id = m[1];
  if (Object.prototype.hasOwnProperty.call(SEED, id)) return send(res, 200, SEED[id]);
  return error(res, 404, 'not_found', 'no claims_submission with id ' + id);
});

server.listen(PORT);
