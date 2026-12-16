/**
 * Stand-in for claims-submission-service for CLAIMS-2: answers GET /api/claims_submission/:id with the
 * body each case in factory/data/claim-cases.csv and claim-extra-cases.csv say the service returns, verbatim and not
 * validated, so the route under test sees mismatched and malformed claims.
 * Seeds are inline (a mock server runs one file); regenerate them from the CSV if the CSV changes.
 * Authentication is the gateway's (frontend/api/_lib/auth.ts): no key or a wrong key is 401 unauthorized.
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
  "217": "{\"id\":217,\"patient_id\":1,\"amount\":150}",
  "301": "{\"id\":301,\"patient_id\":903,\"amount\":10,\"status\":\"active\"}",
  "302": "{\"id\":302,\"patient_id\":901,\"amount\":10,\"status\":\"active\"}",
  "303": "{\"id\":303,\"patient_id\":902,\"amount\":10,\"status\":\"active\"}",
  "304": "{\"id\":304,\"patient_id\":904,\"amount\":10,\"status\":\"active\"}",
  "305": "{\"id\":305,\"amount\":10,\"status\":\"active\"}",
  "306": "{\"id\":306,\"patient_id\":true,\"amount\":10,\"status\":\"active\"}",
  "307": "{\"id\":307,\"patient_id\":\"1e0\",\"amount\":10,\"status\":\"active\"}",
  "308": "{\"id\":308,\"patient_id\":\"..\",\"amount\":10,\"status\":\"active\"}",
  "309": "{\"id\":309,\"patient_id\":1.5,\"amount\":10,\"status\":\"active\"}",
  "310": "{\"id\":310,\"patient_id\":1,\"amount\":10,\"status\":\"\"}",
  "311": "{\"id\":311,\"patient_id\":1,\"amount\":10,\"status\":null}",
  "312": "{\"id\":312,\"patient_id\":1,\"amount\":10,\"status\":7}",
  "313": "{\"id\":313,\"patient_id\":1,\"amount\":null,\"status\":\"active\"}"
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
  if (!auth || !auth.toLowerCase().startsWith('bearer ')) return error(res, 401, 'unauthorized', 'missing or invalid bearer token');
  if (auth.slice(7).trim() !== KEY) return error(res, 401, 'unauthorized', 'missing or invalid bearer token');

  const id = m[1];
  if (Object.prototype.hasOwnProperty.call(SEED, id)) return send(res, 200, SEED[id]);
  return error(res, 404, 'not_found', 'no claims_submission with id ' + id);
});

server.listen(PORT);
