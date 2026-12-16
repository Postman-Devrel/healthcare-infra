#!/usr/bin/env node
// AC5 check for CLAIMS-2: every claim the route rejects leaves one log line naming the requested id and the
// returned id, and nothing else from the claim. Reads the local service's log (scripts/dev-insurance.sh logs)
// and the same two case files the collection iterates over.
//   node scripts/check-claims-log.mjs [path/to/serve.log]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const logPath = process.argv[2] ?? path.join(process.env.TMPDIR ?? os.tmpdir(), "insurance-sim", "serve.log");

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

const cases = ["claim-cases.csv", "claim-guard-cases.csv"].flatMap((f) =>
  parseCsv(fs.readFileSync(path.join(root, "factory/data", f), "utf8")),
);
const rejected = cases.filter(
  (r) => r.expected_status === "502" && (r.expected_upstream || "claims-submission-service") === "claims-submission-service",
);

const logText = fs.existsSync(logPath) ? fs.readFileSync(logPath, "utf8") : "";
const events = logText.split("\n").flatMap((line) => {
  if (!line.startsWith("{")) return [];
  try { const o = JSON.parse(line); return o.event === "upstream_claim_rejected" ? [o] : []; } catch { return []; }
});

let failed = 0;
const report = (ok, name, why = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : ": " + why}`);
};

for (const r of rejected) {
  let body;
  try { body = JSON.parse(r.claims_service_returns); } catch { body = undefined; }
  const returned = body && !Array.isArray(body) && Number.isSafeInteger(body.id) && body.id > 0 ? body.id : null;
  const mine = events.filter((e) => e.requested_id === Number(r.claim_id));
  if (mine.length !== 1) { report(false, r.case, `expected 1 log line for requested_id ${r.claim_id}, found ${mine.length}`); continue; }
  const keys = Object.keys(mine[0]).sort().join(",");
  if (keys !== "event,requested_id,returned_id") { report(false, r.case, `log line has keys ${keys}`); continue; }
  report(mine[0].returned_id === returned, r.case, `returned_id ${JSON.stringify(mine[0].returned_id)}, expected ${returned}`);
}

report(events.length === rejected.length, "no log lines for any other request", `${events.length} rejection lines, ${rejected.length} rejected rows`);
const forbidden = ['"amount"', '"status"', '"patient_id"', "E11.9", "appeal pending", "diagnosis"];
const leaked = forbidden.filter((s) => logText.includes(s));
report(leaked.length === 0, "log carries no claim field", leaked.join(", "));

console.log(`log check: ${rejected.length + 2 - failed} passed, ${failed} failed (${rejected.length} rejected rows, log ${path.basename(logPath)})`);
process.exit(failed ? 1 : 0);
