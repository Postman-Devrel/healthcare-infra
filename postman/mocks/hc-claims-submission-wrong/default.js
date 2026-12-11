// Test-only stand-in for claims-submission-service that answers GET /api/claims_submission/{id}
// with the wrong thing. Nothing here models the real service; it exists to prove the insurance
// route rejects a claims response that is not the claim it asked for (CLAIMS-1).
//   1 -> the correct claim 1 (control: a valid answer still returns 200)
//   2 -> a different claim (id 77)        3 -> an array
//   4 -> an object with no id             5 -> an id of the wrong type (string)
//   6 -> JSON null
// Every wrong body carries amount 987.65 and status "leaked-status" so a leak is detectable.
// Every other path answers 501, so a call this path does not make is not read as a real "not found".
const http = require('http');
const PORT = process.env.PORT || 4200;

const CLAIM_1 = {"id":1,"status":"active","created_at":"2026-01-15T09:30:00.000Z","updated_at":"2026-01-15T09:30:00.000Z","patient_id":1,"provider_id":1,"encounter_id":1,"payer_id":1,"prescription_id":1,"lab_order_id":1,"imaging_order_id":1,"diagnosis_codes":"I10, E11.9","amount":150};
const OTHER = {"status":"leaked-status","patient_id":1,"amount":987.65,"diagnosis_codes":"Z99.9"};

const BODIES = {
  '1': CLAIM_1,
  '2': { id: 77, ...OTHER },
  '3': [{ id: 3, ...OTHER }],
  '4': { ...OTHER },
  '5': { id: '5', ...OTHER },
  '6': null,
};

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url || '', 'http://localhost').pathname;
  const m = /^\/api\/claims_submission\/(\d+)$/.exec(pathname);
  if (req.method === 'GET' && m && BODIES[m[1]] !== undefined) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(BODIES[m[1]]));
  }
  res.writeHead(501, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not modelled by hc-claims-submission-wrong' }));
});

server.listen(PORT);
