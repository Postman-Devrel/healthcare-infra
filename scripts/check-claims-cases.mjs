#!/usr/bin/env node
// Per-case checks the collection cannot see: the calls the service made to its upstreams (the simulation call
// log) and the log line it wrote. Run it after `postman collection run "postman/collections/Insurance claims cases"`
// over claim_cases, on a fresh simulation log (scripts/dev-sim.sh clear) and a fresh service log
// (scripts/dev-insurance.sh restart). Prints a verdict per case and no response bodies. Exit 1 if any case fails.
//   node scripts/check-claims-cases.mjs [path/to/claim-cases.csv]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const csvPath = process.argv[2] ?? path.join(root, "factory/data/claim-cases.csv");
const state = path.join(process.env.TMPDIR ?? os.tmpdir(), "insurance-sim");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

const cases = parseCsv(fs.readFileSync(csvPath, "utf8"));

const claimsCalls = new Map();
const patientsCalls = new Map();
let current = null;
for (const line of fs.readFileSync(path.join(state, "sim.ndjson"), "utf8").split("\n")) {
  if (!line.trim()) continue;
  const event = JSON.parse(line);
  if (event.event !== "request") continue;
  const claim = event.routeKey === "claims" && /\/api\/claims_submission\/([^/]+)$/.exec(event.path);
  if (claim) {
    current = claim[1];
    claimsCalls.set(current, (claimsCalls.get(current) ?? 0) + 1);
  } else if (event.routeKey === "patients" && current) {
    patientsCalls.set(current, (patientsCalls.get(current) ?? 0) + 1);
  }
}

const serveLog = fs.readFileSync(path.join(state, "serve.log"), "utf8").split("\n");
const REJECT_LINE = /^claims-submission-service returned a different or malformed claim: requested=(\d+) returned=(\d+|invalid)$/;
const PATIENT_REJECT_LINE = /^patients-service returned a different or malformed patient for claim (\d+)$/;
const rejectLines = serveLog.filter((l) => l.includes("claims-submission-service returned"));
const patientRejectLines = serveLog.filter((l) => l.includes("patients-service returned"));
const credentialLines = serveLog.filter((l) => /bearer|authorization|demo-key/i.test(l));

function expectedReturnedId(body) {
  try {
    const parsed = JSON.parse(body);
    const isObject = parsed !== null && typeof parsed === "object" && !Array.isArray(parsed);
    return isObject && Number.isSafeInteger(parsed.id) && parsed.id > 0 ? String(parsed.id) : "invalid";
  } catch {
    return "invalid";
  }
}

let failed = 0;
for (const c of cases) {
  const problems = [];
  const status = Number(c.expected_status);

  const patients = patientsCalls.get(c.claim_id) ?? 0;
  if (patients !== Number(c.expected_patients_calls)) {
    problems.push(`patients calls ${patients}, expected ${c.expected_patients_calls}`);
  }

  const claims = claimsCalls.get(c.claim_id) ?? 0;
  if ((status === 400 || status === 401) && claims !== 0) problems.push(`claims service called ${claims} time(s)`);
  if (status !== 400 && status !== 401 && claims !== 1) problems.push(`claims service called ${claims} time(s), expected 1`);

  const mine = rejectLines.filter((l) => l.includes(`requested=${c.claim_id} `) || l.endsWith(`requested=${c.claim_id}`));
  const minePatient = patientRejectLines.filter((l) => l.endsWith(`for claim ${c.claim_id}`));
  const wantLog = c.expected_log || (status === 502 ? "claims" : "none");
  if (wantLog === "claims") {
    if (mine.length !== 1) problems.push(`${mine.length} reject log lines, expected 1`);
    else {
      const m = REJECT_LINE.exec(mine[0]);
      if (!m) problems.push("reject log line has more than the requested and returned id");
      else if (m[2] !== expectedReturnedId(c.claims_service_returns)) problems.push("reject log line names the wrong returned id");
    }
    if (minePatient.length !== 0) problems.push("patients reject log line on a claims reject");
  } else if (wantLog === "patients") {
    if (minePatient.length !== 1) problems.push(`${minePatient.length} patient reject log lines, expected 1`);
    else if (!PATIENT_REJECT_LINE.test(minePatient[0])) problems.push("patient reject log line has more than the claim id");
    if (mine.length !== 0) problems.push("claims reject log line on a patients reject");
  } else if (mine.length !== 0 || minePatient.length !== 0) {
    problems.push(`${mine.length + minePatient.length} reject log line(s) for an answer the route did not reject on identity or shape`);
  }

  const verdict = problems.length ? "FAIL" : "PASS";
  if (problems.length) failed++;
  console.log(`${verdict}  ${c.case.padEnd(28)} ${problems.join("; ")}`);
}
const logClean = credentialLines.length === 0;
console.log(
  logClean
    ? "PASS  service log                  no line carries a credential or an Authorization header"
    : `FAIL  service log                  ${credentialLines.length} line(s) carry a credential or an Authorization header`,
);
console.log(`\n${cases.length} cases, ${cases.length - failed} passed, ${failed} failed; service log ${logClean ? "clean" : "not clean"}`);
process.exit(failed || !logClean ? 1 : 0);
