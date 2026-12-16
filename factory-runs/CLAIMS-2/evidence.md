# Evidence: CLAIMS-2 Claim lookup must never return another claim's data, proven across the claim cases

Status: COMPLETE (every criterion is verified locally against stand-ins, no blocker is open, and the required checks are met. Nothing was run against the real services, the deployed route or a CI runner)
Branch: claims-2-validate-claim-identity  Verified commit: b9c7cc5 (the route, the helpers, the stand-ins and the checks; the commits after it hold run files, the simulation context file and delivery files only)

## Runs
All runs are local: the service from `scripts/dev-insurance.sh` on :4400 against a simulation on :4300. Counts are copied from `factory-runs/CLAIMS-2/runs/`.

| Run | Commit | Command | Requests | Assertions | Failed |
|---|---|---|---|---|---|
| Failing (checks only), 25 cases | e32c63f | `postman collection run "postman/collections/Insurance claims cases" --iteration-data-dataset postman/datasets/claims.dataset.yaml --iteration-data-view claim_cases` | 25 | 67 | 43 |
| Failing, per-case checker | e32c63f | `node scripts/check-claims-cases.mjs` | 25 cases | patients calls and log line | 17 cases failed, 8 passed |
| Failing, caller ids | e32c63f | same collection command, view `caller_id_cases` ("Insurance claims caller ids") | 10 | 10 | 7 |
| Regression on the unchanged route | e32c63f | `Insurance claims` / `Insurance claims outage` | 7 / 2 | 7 / 2 | 0 / 0 |
| Passing, 25 cases | 45abed9 | same as the failing run | 25 | 67 | 0 |
| Passing, caller ids and regression | 45abed9 | as above | 10 / 7 / 2 | 10 / 7 / 2 | 0 |
| Passing (final), 25 cases | b9c7cc5 | same command, view `claim_cases` | 25 | 67 | 0 |
| Passing (final), checker | b9c7cc5 | `node scripts/check-claims-cases.mjs` | 25 cases | patients calls, log line, whole service log | 0 (25 passed, log clean) |
| Passing (final), caller ids | b9c7cc5 | view `caller_id_cases` | 10 | 10 | 0 |
| Passing (final), extra cases | b9c7cc5 | view `claim_extra_cases`, then `node scripts/check-claims-cases.mjs factory/data/claim-extra-cases.csv` | 13 | 39 | 0 (13 passed, log clean) |
| Regression (final) | b9c7cc5 | `postman collection run "postman/collections/Insurance claims"` | 12 | 12 | 0 |
| Regression outage (final) | b9c7cc5 | `postman collection run "postman/collections/Insurance claims outage" --simulation postman/simulations/insurance-dev-outage.sim.yaml --port 4301` | 3 | 3 | 0 |
| Other users of `auth.ts` (final) | b9c7cc5 | `Patient contact updates` / `Patient contact updates outage`, each with its own simulation | 51 / 4 | 61 / 5 | 0 / 0 |
| Guard removal, first set | 45abed9 | one guard removed at a time, 25 cases and caller ids | see `runs/03-guard-removal-45abed9.md` | | every removal turned a check red |
| Guard removal, rework set | b9c7cc5 | patient, patient_id, empty status, fixed message, header log, helper 403, two stand-in tokens | see `runs/05-guard-removal-rework1-b9c7cc5.md` | | every removal turned a check red |

Dataset: 25 cases from `factory/data/claim-cases.csv`, 25 passed, 0 failed. Before the change 17 failed. Of those, 15 failed in the collection alone (the rows `mismatch-other-claim`, `mismatch-off-by-one`, `id-as-string`, `id-missing`, `id-null`, `id-float`, `id-negative`, `id-zero`, `body-is-array`, `body-is-null`, `body-is-zero`, `body-is-false`, `amount-missing`, `amount-as-string`, `status-missing`). The other two (`body-is-empty-object`, `body-is-string`) passed every collection assertion before the change, because the route reached a 502 through a different branch, and failed only the checker's reject-log-line check. The 8 other rows (5 valid, unknown, bad id, missing token) passed before and after, as regression rows should.

The numbers above are in `runs/` as counts and verdicts only. No response body, name or key is in any committed run file.

## Acceptance criteria
| AC | Check | Before the change | After the change | State |
|---|---|---|---|---|
| AC1 | rows `mismatch-other-claim`, `mismatch-off-by-one`: 502, `upstream_error`, exact message, `detail.upstream` is `claims-submission-service`, no value or field name from the other claim in the response | fail (route returns 200 with the other claim) | pass | verified (stand-in) |
| AC2 | the 15 malformed-answer rows (array, id missing, null, string, float, negative, zero, empty object, null, string, zero and false bodies, amount missing or a string, status missing), plus 13 extra rows (empty, null or numeric status, null amount, bad `patient_id` shapes) | 13 of the 15 fail in the collection and 2 fail in the checker | pass | verified (stand-in) |
| AC3 | patients calls per case from the simulation call log: 0 on every reject, 1 on every accepted row | 11 reject rows still called patients-service | 0 on all 17 reject rows, 1 on the 5 valid rows | verified (stand-in) |
| AC4 | the 5 valid rows assert the exact four fields (extra upstream fields in `valid-extra-upstream-fields`); `unknown-claim` 404, `bad-id-not-a-number` 400, `missing-token` 401; the 7 original `Insurance claims` requests unchanged | pass | pass | verified (regression rows; they do not fail before the change by design) |
| AC5 | exactly one log line per reject, `requested=<id> returned=<id or invalid>` and nothing else, plus a scan of the whole service log for a credential | no log line at all on 17 rows | one line each; the log is clean | verified for claims rejects. For a patient reject the line holds the claim id only |
| AC6 | the collection over the `claim_cases` view of the dataset, one result per row | not runnable before the checks existed | 25 iterations, 25 cases passed | verified |

## Rework rounds
| Round | What failed | What changed | Commit |
|---|---|---|---|
| 1 (lens blockers, first review) | 8 distinct blockers (S1, S3, S4, S7): the helper returned 403 for a wrong token; `cors.ts` logged the Authorization header; the patient-missing 502 carried the claim's patient_id; the patient hop and `patient_id` were not type-checked; `hc-patients` and `hc-claims-submission` accepted any key and used a non-standard 404; `upstream_unavailable` was an undocumented 502; the collection could not tell the claims guard from the no-patient_id branch; the checker could not see the logged key | `auth.ts` 401 for both token failures; `cors.ts` logs method and path; fixed patient-missing message; `isPatientRef` and `acceptPatient` checks; bearer check and standard 404 in both existing stand-ins; new `hc-patients-cases` stand-in with 13 extra cases; exact message and upstream asserted per row; wrong-token, four stand-in controls and an unreachable-claims request in the regression collections; checker scans the whole service log and every claim id | b9c7cc5 |

Before that commit, two smoke runs of the new extra rows failed (a patients 404 carries a numeric `status` in `detail`, and one message names the field `patient_id`). Both were mistakes in my assertions, not the route, and were fixed in the same commit. After the round, stations 5 and 6 ran again on the new final code: all green, and the second review reported no blocker.

## Review lenses
First review (45abed9 plus uncommitted run files and context file):

| Lens | Question | Verdict (first review) | Verdict (after rework) |
|---|---|---|---|
| Contract and regression | Do the status codes, body shapes and check order that the ticket did not change still hold, and does the change do exactly what the ticket says and nothing else? | 6 blockers, 7 gaps, 3 notes | 0 blockers, 8 gaps, 12 notes |
| Privacy and security | Can the change, its checks or its run files leak patient or claim data, weaken an access rule, or hide a failure? | 4 blockers, 5 gaps, 4 notes | 0 blockers, 4 gaps, 10 notes |
| Simulation fidelity | Does the simulated world agree with the service and with the real contract, and can each check actually fail? | 5 blockers, 7 gaps, 4 notes | 0 blockers, 9 gaps, 5 notes |

The full lens tables were printed in the run (the conversation) and are not saved as files; the retro proposes saving them. The findings, grouped, with the lens's own finding numbers (C is contract and regression, P is privacy and security, S is simulation fidelity):

| Lens | Severity | Finding | Decision | What changed (commit) |
|---|---|---|---|---|
| P3, C1, S4 | blocker (S7) | wrong bearer token is 403, contract says 401 (`auth.ts`, shared by 29 routes) | rework | b9c7cc5: 401 for both. Needs a person's eye: it changes 29 routes |
| P1, C4, S5 | blocker (S3) | `cors.ts` logs the Authorization header | rework | b9c7cc5 |
| P2, C3 | blocker (S3) | patient-missing 502 carries the claim's `patient_id` | rework | b9c7cc5 |
| C5 | blocker (S1) | `patient_id` and patient names not type-checked | rework | b9c7cc5 |
| P4, C6, S1, S2, S3 | blocker (S4) | `hc-patients`, `hc-claims-submission` ignore the token; new stand-in copied the 403 | rework | b9c7cc5 |
| C2 | blocker (S7) | `upstream_unavailable` not documented or checked | rework | b9c7cc5: request added to the outage collection, instance on :4403 |
| C9 | blocker | collection could not tell the claims guard from the no-patient_id branch | rework | b9c7cc5: exact message asserted per row |
| S9, P7 | gap, fixed with the round | checker regex missed `abc`, scanned one log line only | rework | b9c7cc5 |
| P5, C7, S6, C13 | gap | patients hop guards had no row | listed in the evidence, closed in part | b9c7cc5: 13 extra rows, 9 for the patient hop and `patient_id` |
| P6, P9, S8, S6 (second review), C13 | gap | `hc-claims-cases` and `hc-patients-cases` token checks have no direct control; wrong-token row not in the dataset | listed in the evidence | none |
| P8, C12 | gap | raw `err.message` in a 500 body; 405 and 500 undocumented | person decides (beyond scope) | none |
| P13, P11 | note | one shared key, non-constant-time compare, wildcard CORS | person decides (beyond scope) | none |
| C8, S11, C16, S9 (second review) | gap | limits and branch-by-branch removal runs: `patient_id` 0, negative, "01", unsafe range; `isSafeInteger`; one name at a time; empty status removal | listed in the evidence (the empty-status row was added and removal-tested in b9c7cc5) | none beyond that |
| C10, S7, S10 (second review), C17 | gap | non-JSON body and the 5 s timeout have no stand-in | listed in the evidence | none |
| C11, C14, C18, C20 | gap | order of steps, 405, a removal run for the log line, the checker run line | listed in the evidence | the run lines are now in the collection definition (this commit) |
| C19 | gap | other routes that import `auth.ts` | listed in the evidence; run now | `Patient contact updates` and outage passed on b9c7cc5 |
| C13, S12, S13, C11 (second review) | gap, note | simulation context file stale, real field types unrecorded | listed in the evidence; fixed | this commit: purpose corrected, 5 new entries, one assumption on real field types |
| C13 (first), C12 | gap | `dev-insurance.mjs` can throw on `%zz` outside its `try` | person decides (beyond scope) | none |
| P10, P12, P14, S14, S15, S16 and the other notes | note | log echoes the raw path; synthetic data in stand-ins; examples missing for 400, 401, 502; second-review notes | listed in the evidence | `delivery/documentation-change.md` proposes the examples |

## Delivery files
| File | What it would do | Needs a yes to apply |
|---|---|---|
| `delivery/ci-gate.yml` | Copy to `.github/workflows/insurance-claims-gate.yml`: lint, an AI-readiness floor of 90, the three dataset runs, the checker and the regression collections on every pull request that touches the route. Local only, no login. Not yet run on a CI runner | yes (copying into `.github/workflows/`) |
| `delivery/documentation-change.md` | Text and five example responses to add to the Insurance claims collection | yes for any publish or workspace push; the local edit needs a person's choice on the 401 message |
| `delivery/readiness.md` | `postman collection ai-readiness` before and after: 95/100 (Excellent) both, `--min-score 90` exits 0 | no (report) |
| `delivery/monitor-plan.md` | A plan for an hourly monitor on the deployed route (identity, auth, wrong key). Nothing created | yes (creating a monitor and pushing its collection write to the cloud) |

## Postman skills
- Fired: `postman:api-engineer`, `postman:api-discovery` and `postman:workspaces` (Intake and Context, before the first Context Graph call), `postman:api-testing` (brief, runs, rework), `postman:collection-schema-v3` (collections, lint), `postman:api-mocking` and `postman:api-simulation` (stand-ins, simulation, context file), `postman:datasets` (manifest, three views), `postman:variables` (local key, wrong-key value, log check), `postman:ci-integration`, `postman:api-documentation`, `postman:ai-readiness`, `postman:api-monitoring` (station 7).
- Did not fire, and why: `postman:flows` (no Flow in scope), `postman:webhook-testing` (no webhook), `postman:performance-testing` (no load goal), `postman:postman-mcp-server` and `postman:mcp-testing` (the CLI did the work; no cloud write), `postman:application-testing` (no Playwright suite), `postman:cli-install` (CLI 1.102.0 was installed), the repo's `context-graph-check` skill (I loaded `postman:api-discovery` and used `postman context-graph ask` directly, as AGENTS.md says).
- Context Graph: one ask (`01a28025…`). It found no callers of the route outside two Postman collections, and the two downstream calls the code makes.
- CLI state: `postman skills status` and `postman status` are not commands in CLI 1.102.0; I did not update anything.

## Not verified
- The real claims-submission-service and patients-service, production, and the deployed Vercel route. Every result is the route against stand-ins.
- Whether the real claims service returns `amount` and `id` as JSON numbers, `status` as a non-empty string and `patient_id` as a number or decimal string. If it does not, the route now returns 502 for those claims. Open assumption in the context file.
- Unseen consumers of the route (the graph shows none) and of the other 28 routes that use `auth.ts`. Only the two Patient contact collections were run for them.
- That `%205`, `5%20` and `%2B5` reached the service as a space and a plus sign. Postman sent them as written; the decoded id was not recorded.
- That `hc-claims-cases` and `hc-patients-cases` refuse a missing or wrong key. Their check exists and no check shows it can fail.
- The 405 and request-order behavior, a non-JSON upstream body, the 5 s timeout, `patient_id` 0, negative, "01" and unsafe-range values, and a removal run for the log line.
- The CI gate on a runner (it assumes `jq`, `lsof`, `npm ci` and the Postman CLI there). The proposed monitor.

## For the reviewer
- Decisions made and why: all four of your brief decisions were taken as recommended (patient hop validated, strict caller id, log format, rework outside scope). The route now does more than the ticket words: stricter ids, an empty or non-text `status` rejected, `patient_id` and the patient answer checked, and a wrong token is 401. All of it comes from the standards, which override the ticket's Scope line. State that in the PR.
- The largest blast radius is `frontend/api/_lib/auth.ts`: every route that imports it now answers a wrong token with 401, not 403 (29 files). `cors.ts` stops logging the Authorization header and the query string for every route.
- `hc-patients` and `hc-claims-submission` now refuse a missing or wrong key. Any collection that calls them without the key would now fail. The only simulations that use them are insurance-dev and its outage variant; `Insurance claims` and `Insurance claims outage` were run and pass.
- What I would check next: the open gaps above, in this order: direct token controls on the two new stand-ins, a non-JSON body and a timeout case, and a monitor on the deployed route.
