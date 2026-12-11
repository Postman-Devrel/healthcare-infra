# Evidence: CLAIMS-1 Claim lookup must never return another claim's data

Status: COMPLETE (all five criteria verified against local stand-ins; nothing was verified against the real services or a deployed route)
Branch: claims-1-validate-claim-response  Verified commit: 160526b (route code unchanged since 3c22975)

## Runs
All runs: local service (`scripts/dev-insurance.sh`), simulations `insurance-dev` (:4300) and `insurance-dev-outage` (:4301), `--no-report-events`. Counts are copied from `runs/*.md`.

| Run | Commit | Command | Requests | Assertions | Failed |
|---|---|---|---|---|---|
| Failing, first checks (superseded) | feace50 | `postman collection run "postman/collections/Insurance claims outage" --simulation postman/simulations/insurance-dev-outage.sim.yaml --port 4301` | 7 | 11 | 6 |
| Failing, array check tightened (superseded) | bf87e8a | same | 7 | 11 | 7 |
| **Failing, checks only (of record)** | a64742a | same | 8 | 13 | 8 |
| Log check on the same commit | a64742a | `scripts/check-claim-rejection-log.sh` | 7 checks | 1 passed | 6 failed |
| Change, first version | 58c062d | outage collection | 8 | 13 | 0 |
| Log check | 58c062d | log check | 7 checks | 6 passed | 1 failed (claim 6 had no log line) |
| **Passing (final)** | 3c22975 | outage collection | 8 | 13 | 0 |
| Log check | 3c22975 | log check | 7 checks | 7 passed | 0 |
| **Regression** | 3c22975 | `postman collection run "postman/collections/Insurance claims" --simulation postman/simulations/insurance-dev.sim.yaml --port 4300` | 4 | 4 | 0 |
| Head of branch | 160526b | all three of the above | 4 + 8 | 4 + 13 + 7 log checks | 0 |

The regression collection also passed 4 of 4 on every earlier commit. The two existing outage requests (claims down, patients down) are part of the 13.

## Acceptance criteria
| AC | Check | Before the change (a64742a) | After the change (3c22975, 160526b) | State |
|---|---|---|---|---|
| AC1 | Outage request "different claim" (claim 2, upstream answers claim 77): 502, `upstream_error`, `detail.upstream` `claims-submission-service`, body holds only `error` and none of the other claim's values | 200 with the other claim's data. Both assertions fail | 502. Both pass | verified (simulated claims service) |
| AC2 | Outage requests for an array, an object with no `id`, a string `id`, and JSON `null`: same 502 assertions, plus message does not mention `patient_id` | no `id` and string `id`: 200, both assertions fail. `null`: 404, fails. Array: 502 already, but only because of the missing `patient_id`, so only the message assertion fails | all four 502, all pass | verified (simulated) |
| AC3 | Log check: the healthy simulation logged exactly one `patients` call, the control request for claim 1 | 4 patients calls (control plus claims 2, 4 and 5). Fails | 1 call. Passes | verified (simulated). The array and `null` cases made no patients call before the change either |
| AC4 | `Insurance claims` collection: 200 body shape, 404 unknown, 400 bad id, 401 no token. Control request for claim 1 through the claims-wrong member: 200 | 4/4 passes; control passes | 4/4; control passes | verified (simulated) |
| AC5 | Log check: `claims response rejected requested_id=N returned_id=M` for ids 2 to 6 (M is `77` or `invalid`); no claim values in the service log | no such lines. 5 line checks fail. The no-claim-fields check passed on an empty log | 5 line checks pass. The no-claim-fields check was also shown to fail on a log seeded with `amount=987.65` | verified (simulated). "returned id" is logged as `invalid` when it is not a number: see For the reviewer |

## Rework rounds
| Round | What failed | What changed | Commit |
|---|---|---|---|
| 1 (station 5 to 4) | On 58c062d the AC5 log check for claim 6 failed: a `null` claims body was rejected inside `getJson`, before the claim validator, so it wrote no log line | A 404 is now an explicit `NOT_FOUND` sentinel, so `null` reaches `requireRequestedClaim` and is logged and rejected there. Patients' handling of a `null` body went back to its previous behavior | 3c22975 |

Before the build was judged, two corrections to the checks themselves (not counted as rounds, no change had been made): the first failing run showed the array check already passed on the old code, so its assertion was tightened (bf87e8a); and `null` was added as a case, because it read as a 404 on the old code (a64742a).

## Review lenses
Run on 3c22975 with the run files. No blockers from any lens, so no round 2.

| Lens | Severity | Finding | What changed |
|---|---|---|---|
| Contract and regression | note | A claims `null` body is now 502 and was 404 on main. This follows AC2 | Recorded here. Checked by the outage request for claim 6 |
| Contract and regression | gap | Other falsy or scalar bodies (`0`, `false`, `""`) and returned ids such as `1.5`, `0`, negatives, above 2^53 have no check | Open. Logic reviewed as correct |
| Contract and regression | gap | `Number(req.query.id)` accepts `1e3`, `0x10`, `1.0`. Not changed by this diff | Open, pre-existing |
| Contract and regression | gap | No check for 405, a non-JSON claims body, claims 5xx other than 503, or a patients 404 | Open, unchanged paths |
| Contract and regression | note | Step order is unchanged from main | none |
| Privacy and security | gap | The patients response is not validated: a wrong patient's name could be returned | Open. Drafted as CLAIMS-2 |
| Privacy and security | note | The new log line prints only the requested id and a numeric returned id or `invalid` | none |
| Privacy and security | note (pre-existing) | `patient_id` from the claim is echoed in a 502 message after the claim id matched. Other 502 messages differ by internal state. One shared key reads any claim, compared with a non-constant-time `!==` | Open, pre-existing |
| Simulation fidelity | gap | The AC5 line checks can pass on leftover lines from an earlier run, because a running service does not clear its log | Note added to the script header and collection description (160526b). Not enforced by the script |
| Simulation fidelity | gap | The no-claim-fields check had never been shown to fail, and greps a narrow field list | Shown to fail on a seeded log (`SERVE_LOG` override added, 160526b). The field list is still narrow: open |
| Simulation fidelity | gap | No context file for `insurance-dev-outage` | Written: `postman/simulations/insurance-dev-outage.context.yaml` (160526b) |
| Simulation fidelity | gap | Array and `null` could not fail AC3 before the change (no `patient_id`) and the "nothing in the body" check passed on old code for them | Open. Those cases are proven by their 502 and message assertions and the log line |
| Simulation fidelity | note | `hc-claims-submission-wrong` is not registered in `.postman/resources.yaml` | Left alone: registering it needs a cloud push |

## Delivery files
All under `factory-runs/CLAIMS-1/delivery/`. None was applied, pushed or published.

| File | What it would do | Needs a yes to apply |
|---|---|---|
| `ci-claims-gate.proposed.yml` | A GitHub Actions workflow: lint both collections, then the regression collection, the outage collection and the log check on every PR touching the route, its stand-ins or checks. Parses as YAML; not run by Actions | A reviewed PR to copy it to `.github/workflows/`. No cloud write |
| `documentation.md` | Collection description text and a 502 example for the new behavior | Yes, as an edit in the PR. Nothing published |
| `readiness.md` | Readiness of `Insurance claims`: 100/100 Excellent, 1 error code with an example (the 404), no example for the new 502 | No. Findings only |
| `monitor-plan.md` | A monitor on the deployed route for the normal path. It cannot prove the new behavior, and the existing "Get claim" assertion holds stand-in data | Yes: creating a monitor writes to the Postman cloud, and it needs a safe live claim id and a vault key |

## Postman skills
- Fired: `postman:api-engineer`, `postman:api-discovery` (before the Context Graph question), `postman:workspaces`, `postman:api-testing`, `postman:collection-schema-v3`, `postman:api-mocking`, `postman:variables`, `postman:api-simulation`, `postman:ci-integration`, `postman:api-documentation`, `postman:ai-readiness`, `postman:api-monitoring`.
- `postman:variables` fired but there was nothing to change: the only credential is the documented local dev key `demo-key`, already in the collection.
- Did not fire, and why: `postman:datasets` (the six cases are fixed; no row-driven checks), `postman:performance-testing` (no load claim), `postman:webhook-testing` (no webhooks), `postman:flows`, `postman:postman-mcp-server` (no flow or MCP tools used), `postman:application-testing` (no Playwright tests), `postman:mcp-testing` (not an MCP server), `postman:cli-install` (CLI already installed, 1.98.0).

## Not verified
- The real claims-submission-service: whether it can ever answer with a different claim. The context file marks this `unknown`.
- The deployed route on Vercel, production traffic, and any caller outside this repository. The Context Graph found no service-to-service callers and has no telemetry for this route, so browser or mobile callers are unknown. A claims `null` body that used to be a 404 is now a 502 for them.
- The patients-service response (CLAIMS-2).
- The proposed CI workflow in GitHub Actions, and anything in the Postman cloud (nothing was pushed). `postman skills status` is not a command in CLI 1.98.0, so the version of the skill copies in `postman/skills/` was not checked.

## For the reviewer
- Decisions made and why: the five from the brief, as recommended. One deviation from the brief: the wrong-answer member went into `insurance-dev-outage.sim.yaml` (routeKey `claims-wrong`) instead of a new `insurance-dev-wrong.sim.yaml`, because one collection run takes one simulation file and the outage collection already needs the same run. Also added: the `null` case, and a context file.
- "Returned id" in the log is the number the upstream sent, or `invalid` when it is not a number (array, missing, string, null). Say if you want the string value logged instead.
- What I would check next: whether the real claims service has ever returned a wrong claim (read its handler), then CLAIMS-2, then the narrow AC5 field list and the leftover-log hazard in `check-claim-rejection-log.sh`.
