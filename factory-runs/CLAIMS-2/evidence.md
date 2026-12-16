# Evidence: CLAIMS-2 Claim lookup must never return another claim's data, proven across the claim cases

Status: INCOMPLETE (the existing regression collections for the route are red from the checkout, on the baseline as well as on the final commit, because the committed generated mocks cannot start under Postman CLI 1.98.0; they pass only with temporary patched copies. Everything else the ticket asks for is verified against stand-ins.)
Branch: claims-2-factory (worktree `../healthcare-infra-claims-2-factory`, from `factory-lens-demo` at f8609cf)  Verified commit: 58fde99 (route last changed in d2ffb44)

## Commits
| Commit | What |
|---|---|
| 0170a70 | Checks and stand-ins only: two case-driven stand-ins, the simulation, the dataset, the `Insurance claims cases` collection, the guard-case CSV, the log check |
| 4e5bbc8 | Checks only: allow `status` in a 502's `detail` (my first assertion was stricter than the route's existing shape) |
| d2ffb44 | The change: `frontend/api/insurance/claims/[id].ts` |
| c1c4949 | Rework round 1 (see below) |
| 1ea930c | Guard rows `status-empty` and `amount-infinite`, from the mutation test |
| c12a203 | Corrected run commands and context file |
| 58fde99 | Log check prints the log file name, not its local path |

## Runs
All in `factory-runs/CLAIMS-2/runs/`. Counts only. "Requests" are the runner's request executions (6 per iteration).

| Run | Commit | Command | Requests | Assertions | Failed |
|---|---|---|---|---|---|
| Failing, all_cases | checks 58fde99 on route f8609cf | `collection run "Insurance claims cases" --iteration-data-view all_cases --dataset ... --simulation claims-cases-dev.sim.yaml --port 4300` | 150 | 188 | 64 (14 of 25 cases) |
| Failing, guard_cases | same | same, `--iteration-data-view guard_cases` | 84 | 100 | 43 (13 of 14 cases) |
| Failing, log check | same | `node scripts/check-claims-log.mjs` | | 23 | 22 |
| Passing, all_cases | 58fde99 (route d2ffb44) | same | 150 | 188 | 0 |
| Passing, guard_cases | 58fde99 | same | 84 | 100 | 0 |
| Passing, log check | 58fde99 | `node scripts/check-claims-log.mjs` | | 23 | 0 |
| Regression `Insurance claims`, committed mocks | f8609cf and d2ffb44 | `collection run ... --simulation insurance-dev.sim.yaml --port 4300` | 7 | 7 | 5 on both (2 pass) |
| Regression `Insurance claims outage`, committed mocks | d2ffb44 | its documented setup, two service instances | 2 | 2 | 1 (not run on f8609cf) |
| Regression `Insurance claims`, temporary patched mocks | f8609cf and d2ffb44 | same, mocks with the seed inlined, outside the repo | 7 | 7 | 0 on both |
| Regression `Insurance claims outage`, temporary patched mocks | f8609cf and d2ffb44 | same | 2 | 2 | 0 on both |
| Mutation test | 11 guard removals on d2ffb44 | `runs/4-mutation-test.md` | | | 10 caught, 1 equivalent mutant |

Dataset: 25 ticket cases (`claim-cases.csv`), 25 ran, 25 passed, 0 failed on the final route. Before the change 14 of the 25 failed: `mismatch-other-claim`, `mismatch-off-by-one`, `id-as-string`, `id-missing`, `id-null`, `id-float`, `id-negative`, `id-zero`, `body-is-null`, `body-is-zero`, `body-is-false`, `amount-missing`, `amount-as-string`, `status-missing`. The other 11 passed before the change: the 8 that must keep passing (5 valid, unknown claim, bad id, missing token), and `body-is-array`, `body-is-empty-object` and `body-is-string`, which the old route already rejected through its missing-`patient_id` branch, so they do not prove the new guard. 14 further guard rows (`claim-guard-cases.csv`): 14 ran, 14 passed; 13 failed before the change.

An earlier failing run on checks commit 4e5bbc8 (before rework): 124 of 188 and 51 of 84 assertions passed, 14 of 25 and 11 of 12 cases red.

The ticket's brief said 18 rejection rows; the CSV has 17 (rows 201 to 217), and 21 including the guard rows that reject a claim.

## Acceptance criteria
| AC | Check | Before the change | After the change | State |
|---|---|---|---|---|
| AC1 | Rows `mismatch-other-claim`, `mismatch-off-by-one`: 502, exact error shape, `detail.upstream` is claims-submission-service, no value from the other claim in the body | fail (200 with the other claim) | pass | verified against the stand-ins. The real service was never shown to answer a different claim. |
| AC2 | Rows `id-*`, `body-is-*`, `amount-*`, `status-missing` (15 rows) plus `status-empty`, `amount-infinite` | 12 of 15 ticket rows fail; 3 pass for a different reason (see above) | all pass | verified. Mutations M1, M3, M4, M7 and M5 and M2b show each part of the guard can fail; the "single object" part is proven only by the null row. |
| AC3 | After each row, `GET /__calls` on both stand-ins: patients called `expected_patients_calls` times, claims called 0 times for bad id and missing token | the 502 rows with a valid `patient_id` called the patients service | 0 patients calls on every rejection, 1 on every 200 | verified. The call counts have positive controls: the same assertion expects 1 on the 200 rows. |
| AC4 | Rows 101 to 107, `unknown-claim`, `bad-id-not-a-number`, `missing-token`: exact four keys with exact values, row 107's extra fields absent | pass | pass | verified. These are regression rows and pass on both sides. The 7 existing regression requests also assert exact values; they are not green from the checkout (see below). |
| AC5 | `scripts/check-claims-log.mjs`: one line per rejected row with only `event`, `requested_id`, `returned_id`; no claim field anywhere in the log | 1 of 23 | 23 of 23 | partly verified. Local console log of the dev server only, not the deployed log pipeline. `returned_id` is null when the returned id is not a positive safe integer. The check script is not part of the collection run and is not yet in CI. |
| AC6 | One iteration per row, one result per case, from `postman/datasets/claim-cases.dataset.yaml` | not run | 25 iterations on `all_cases`, 14 on `guard_cases`, assertion names carry the case | verified |

## Rework rounds
| Round | What failed | What changed | Commit |
|---|---|---|---|
| (before the failing run) | My detail-shape assertion failed on `status` in a 502, which the route already sends for a patient 404. It would have failed for the wrong reason | Allowed `status` in `detail` | 4e5bbc8 |
| Lens round 1 of 2 | Simulation fidelity S1, blocker (S6): the new error rows asserted less than the existing `Get unknown claim` check | Every non-200 row asserts the exact error shape and a non-empty message; 502 rows pin `detail.status` from a new CSV column | c1c4949 |
| (after the mutation test) | Two route guards no row could fail: empty status, infinite amount | Rows `status-empty`, `amount-infinite` | 1ea930c |

No check failed at station 5 after the change, so no station 5 round was needed. Lens rounds used: 1 of 2.

## Review lenses
Both reviews are printed in the run conversation. Second review ran on c12a203, route unchanged since d2ffb44.

| Lens | Question | Verdict (first review) | Verdict (after rework) |
|---|---|---|---|
| Contract and regression | Do the status codes, body shapes and check order the ticket did not change still hold, and does the change do exactly what the ticket says and nothing else? | 0 blockers, 5 gaps, 3 notes | 0 blockers, 3 gaps, 5 notes |
| Privacy and security | Can the change, its checks or its run files leak patient or claim data, weaken an access rule, or hide a failure? | 0 blockers, 5 gaps, 8 notes | 0 blockers, 2 gaps, 3 notes |
| Simulation fidelity | Does the simulated world agree with the service and with the real contract, and can each check actually fail? | 1 blocker, 9 gaps, 4 notes | 0 blockers, 2 gaps, 4 notes |

| Lens | Severity | Finding | Decision | What changed (commit) |
|---|---|---|---|---|
| Simulation | blocker | S6: new error rows assert less than the existing 404 check | rework | c1c4949 |
| Simulation | gap | 502 check no longer tells a rejection from an upstream failure (my 4e5bbc8) | listed, and closed with the rework | c1c4949 |
| Simulation | gap | Context file stale, run commands in the collection description wrong | listed, fixed in my own files | c12a203 |
| Privacy | note | Local temp path in run files | fixed | 58fde99 and regenerated run files |
| Contract | note | Run 1 predated the rework | fixed | run 1 re-run on 58fde99 |
| (mutation test, not a lens) | | Two guards no row could fail | rows added | 1ea930c |
| Contract | gap | Patients-hop object guard (`!isRecord(patient)`) has no row; null patients body would be a 500 | open | |
| Contract | gap | Status type test has no null or numeric row | open | |
| Contract | gap | Check order (auth, method, id) not pinned: no bad-id-no-token row, no 405 request | open | |
| Contract | note | Empty-status rejection goes past the ticket's wording | person decides | |
| Contract | note | Two error messages changed (patient not found, missing patient_id) | listed, goes in the PR text | |
| Contract | gap | `patient_id` strictness beyond AC2 (0, negative, float, `"01"` now 502) | person decides, open | |
| Contract | gap | Caller-id edge values (`5%20`, `5.0`, `0`, `-5`, `9007199254740991`/`2`) have no rows | open | |
| Simulation | gap | Null patient names accepted, no row | open | |
| Simulation | gap | `patient_id` variants have only two rows | open | |
| Simulation | gap | Stand-ins' invented answers (501, 404 for unmodeled path, 400 bad_id); patients answers hard-coded in the handler | open, recorded in the context file | |
| Simulation | gap | Patient names hard-coded in the collection and the stand-in; collection cannot run without flags | open | |
| Privacy | gap | `/__reset` and `/__calls` answer without a token | open | |
| Privacy | gap | 5xx and non-JSON upstream branches have no row in this simulation | open, person decides | |
| Privacy | gap | A rejected patients answer writes no log line | open, person decides | |
| Privacy | gap | Regression collections red from the repo | person decides (below) | |
| Privacy | note | One shared bearer key, `!==` compare, `Access-Control-Allow-Origin: *`, raw `err.message` for unexpected errors | pre-existing, not touched | |
| Simulation | note | `SIM_DATASET` option in `dev-sim.sh` never run on its own; quoting unproven | open | |
| Simulation | note | Log check needs one fresh service start and both views | open | |

## Delivery files
All local, under `factory-runs/CLAIMS-2/delivery/`. Nothing pushed, published or created in the cloud.

| File | What it would do | Needs a yes to apply |
|---|---|---|
| `ci/claims-cases-gate.yml` | GitHub workflow: lint both collections, pin the dataset row counts, run both views against the simulation, run the log check, readiness floor 90 on `Insurance claims`. Not run in CI | yes to copy it into `.github/workflows/` (a push) |
| `docs/documentation-change.md` | Two 502 examples and description text for `Get claim`, no OpenAPI spec exists to change | yes to apply and to any publish |
| `readiness-findings.md` | `Insurance claims` 95/100 Excellent, `--min-score 90` exits 0; the cases collection 95/100 with 5 signals unknown | no, a report |
| `monitor-plan.md` | A plan for an hourly monitor of `Insurance claims`; says why the case collection is not a monitor and proposes a log alert | yes: creating a monitor writes to the Postman cloud |

## Postman skills
- Fired: `postman:api-engineer`, `postman:api-discovery` and `postman:workspaces` (Context, Brief); `postman:api-testing`, `postman:datasets`, `postman:api-simulation` (Brief, Validate); `postman:collection-schema-v3`, `postman:api-mocking`, `postman:variables` (Build); `postman:ci-integration`, `postman:api-documentation`, `postman:ai-readiness`, `postman:api-monitoring` (Delivery). The three lenses were told which skills to load and report they did (api-testing, api-discovery, variables, api-simulation, api-mocking).
- Context Graph ask 01a27fe6-dc19-7445-9862-a7664d6a118a, after loading api-discovery: no callers of the route outside this repo; it calls claims-submission-service and patients-service.
- Did not fire: `postman:performance-testing`, `postman:webhook-testing`, `postman:flows`, `postman:postman-mcp-server`, `postman:mcp-testing`, `postman:application-testing`, `postman:cli-install`: no load test, webhook, flow, MCP server or Playwright run was part of this ticket, and the CLI was installed. `postman:variables` fired but wrote no secret: the only key is the documented local `demo-key`. The repo skill `context-graph-check` was not loaded; the Context Graph question went through `postman:api-discovery`.
- Not done: the CLI, plugin and local skills were not checked for newer versions (`postman skills status` is not a command in CLI 1.98.0; plugin 2.7.1 was the one loaded).

## Not verified
- The real claims-submission-service: whether it ever answers a different or malformed claim, and the JSON types it uses for `id`, `patient_id`, `amount` and `status`. The new guard turns any other shape into 502 for every real claim; this is the largest production risk.
- The real patients-service, including whether its `first_name` and `last_name` can be something other than a string or null.
- The deployed Vercel route, the production log pipeline, and anyone calling the route from outside the Context Graph's coverage.
- The existing regression collections from the checkout (red), and the outage collection on the baseline with the committed mocks.
- The upstream 5xx and non-JSON branches in the case simulation, null patient names, caller-id edge values, and the order of authentication, method and id checks.
- The CI workflow has not run. `SIM_DATASET` in `scripts/dev-sim.sh` has not been run on its own.

## For the reviewer
- Needs a person:
  1. The committed `hc-claims-submission` and `hc-patients` mocks call `require('fs')`, which the mock sandbox in Postman CLI 1.98.0 blocks, so the existing `Insurance claims` (2 of 7) and `Insurance claims outage` (1 of 2) collections fail from a clean checkout, before and after this change. That is a separate fix. I did not touch them.
  2. Whether to keep the strictness beyond AC2: empty status rejected, `patient_id` must be a plain id, patient names must be string or null, `amount` must be a finite number.
  3. Whether the patients hop should log a rejection.
- Decisions made and why: case-driven forks instead of editing the generated mocks (they are shared and fail to start); a second CSV for guard rows so the ticket's 25 rows stay untouched; one `console.warn` JSON line for AC5; the route validates the patients answer as well (S1, every hop); error messages no longer carry upstream ids (S3).
- What I would check next: the real claims service's field types before this ships, then run `claims-cases-gate.yml` once in CI.
