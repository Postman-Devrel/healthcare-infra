/**
 * Case-driven stand-in for claims-submission-service (GET /api/claims_submission/{id}), written for
 * CLAIMS-2. It answers each claim id with the body in the `claims_service_returns` column of the
 * claim-cases dataset (factory/data/claim-cases.csv and claim-guard-cases.csv), queried on every request, so
 * the rows the collection iterates over and the answers served are the same file. Needs `--dataset`. Bodies are sent verbatim,
 * including ones a real service would not send (an array, null, a bare string) because the route must
 * survive them.
 * Same error shape and bearer check as the gateway: 401 {error:{code:"unauthorized"}}, 404 {error:{code:"not_found"}}.
 * A row whose `claims_service_returns` is "claims service is not called" answers 501 if it is called anyway.
 * Test controls (not part of the real API): POST /__reset, GET /__calls (every non-control request).
 */
const http = require('http');
const PORT = process.env.PORT || 4181;
const EXPECTED_KEY = process.env.GATEWAY_API_KEY || 'demo-key';
const P = 'hc-claims-submission-cases:';
// id of postman/datasets/claim-cases.dataset.yaml; run the simulation with --dataset pointing at that file.
const DATASET_ID = '94fa2af7-9cf9-421f-96a5-88167d68475b';

async function answerFor(claimId) {
  const { rows } = await pm.datasets(DATASET_ID).executeQuery(
    'SELECT claims_service_returns AS body FROM claim_cases WHERE claim_id = $1 ' +
    'UNION ALL SELECT claims_service_returns AS body FROM claim_guard_cases WHERE claim_id = $2',
    [claimId, claimId],
  );
  const found = [];
  for await (const r of rows) found.push(r);
  return found.length ? found[0].body : undefined;
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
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

  // @endpoint GET /api/claims_submission/:id
  const m = /^\/api\/claims_submission\/(\d+)$/.exec(pathname);
  if (req.method === 'GET' && m) {
    const raw = await answerFor(m[1]);
    if (raw === undefined || raw === 'upstream answers 404') {
      return send(res, 404, { error: { code: 'not_found', message: `no claims_submission with id ${m[1]}` } });
    }
    let parsed;
    try { JSON.parse(raw); parsed = true; } catch (e) { parsed = false; }
    if (!parsed) {
      return send(res, 501, { error: { code: 'not_modeled', message: 'this case says the claims service is not called' } });
    }
    return send(res, 200, raw);
  }

  send(res, 404, { error: { code: 'not_found', message: 'Endpoint not defined' } });
});

server.listen(PORT);
