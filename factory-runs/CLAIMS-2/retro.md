# Retro: CLAIMS-2 Claim lookup must never return another claim's data, proven across the claim cases

## What needed rework or a person
| Where | What happened | Component that should have prevented it |
|---|---|---|
| Station 4, first stand-in probe | The claims stand-in read the CSV with `require('fs')`; the mock sandbox blocks `fs`, so the member failed to start. Found on the first probe, switched to `pm.datasets()` | `postman:api-mocking` notes the allowed modules only for deployed mocks; the factory's build station does not say local simulation mocks have the same limit |
| Station 4, before the failing run | My 502 assertion required `detail` to equal `{upstream}`; the route already adds `status` for a patient 404, so the check would have failed for the wrong reason. Commit 4e5bbc8 | `factory-brief`: it asks "how does each assertion fail on the current code" but not "which rows must still pass, and why" |
| Station 6, round 1 | Simulation lens blocker (S6): the new error rows asserted less than the existing 404 check, and my relaxation in 4e5bbc8 had removed the guard against a stand-in fault passing as a rejection | The brief template has no row for "existing assertions this check sits beside" |
| Station 5 to 6, mutation test | Two guards no row could fail (empty status, infinite amount), found by removing each guard and re-running, not by a lens reading the code | `workflow.md` station 5 runs checks but never measures that each guard can fail; S5 is only read by the lens |
| Station 5, regression | `Insurance claims` and `Insurance claims outage` were red from the checkout on the baseline; I found out at the end, after the change | `workflow.md` station 2 and 5: the baseline of the regression collections is never run before the build |
| Station 7 and 8 | The run commands in my collection description started a second simulation and left out `--dataset`; the context file was stale. Found by the simulation lens | `factory-evidence`: nothing says to run the documented command exactly as written |
| Person | One: Gate 1. Nothing needed an approval after it. Items left for a person: the generated mocks, and four strictness choices (see evidence) | none |

## Postman skills
| Station | Expected | Fired | Why not, and what would change that |
|---|---|---|---|
| 2 Context | api-engineer, api-discovery, workspaces | all three | |
| 3 Brief | the above and api-testing | all four, plus datasets and api-simulation (the plan needed them) | |
| 4 Build | api-engineer, collection-schema-v3, api-mocking, variables | all four | `variables` wrote no secret: the only key is the documented local demo key |
| 5 Validate | api-simulation, api-testing, datasets | all three | |
| 6 Review | the skills each lens names | api-testing, api-discovery (contract); api-testing, variables (privacy); api-simulation, api-mocking, api-testing (simulation), loaded by the subagents when told | |
| 7 Delivery | ci-integration, api-documentation, ai-readiness, api-monitoring | all four | the monitor and the CI file are plans; nothing was created |
| any | performance-testing, webhook-testing, flows, postman-mcp-server, mcp-testing, application-testing | none | not part of this ticket |
| 2 | repo skill `context-graph-check` | not loaded | the Context Graph ask went through `postman:api-discovery` as AGENTS.md says; the repo skill adds nothing for a route change in a checked-out service |

## Proposed upgrades
Each is a diff against one component. Not applied. A person approves it.

1. `factory/workflow.md`, station 2 Context, add: "Run each existing regression collection for the route on the base commit and record the result in the brief. A red baseline is a decision for the person at Gate 1, not a surprise at station 5." Removes the late discovery of the red collections.
2. `factory/workflow.md`, station 5 Validate, add: "Mutation pass: for each guard the change adds, remove it, re-run the checks, and record caught, or equivalent with the reason, in `runs/mutation.md`. A surviving mutant is a missing row." Turns S5 from a reading into a measurement.
3. `factory/templates/brief.md`, Verification plan, add a column "Existing assertions this check sits beside, and what they assert". Prevents the S6 blocker before the lens sees it.
4. `factory/skills/factory-brief.md`, rules, extend: "For each assertion, say how it fails on the current code and which rows must still pass on it, and why." Prevents a check that fails for the wrong reason.
5. `factory/skills/factory-evidence.md`, step 1, add: "Run every command written in a collection description or script header exactly as written, and paste the counts." Catches the wrong run commands.
6. `AGENTS.md`, Local development, add: "A mock under `postman/mocks/` cannot `require('fs')`: Postman CLI 1.98.0 blocks it in the mock sandbox. Read data through `pm.datasets()` (run the simulation with `--dataset`) or inline it." Removes a trap for the next mock written here.
7. `factory/agents/lens-contract-regression.md`, Look for, add: "Run-file labels: the failing run must name the same checks commit as the final run." The lens caught this by reading; a rule makes it a check.

## Open review findings
See the Review lenses table in `evidence.md`. The ones that change behavior or coverage are drafted into CLAIMS-3: guard rows for status, amount and `patient_id` variants, a patients answer of null, null names, check order, caller-id edge values, a log line for the patients hop, bearer on the test-control routes, the 5xx and non-JSON branches, a mutation run with no unexplained survivors, the real claims service's field types, and the red regression collections.

## Next ticket
`factory/tickets/CLAIMS-3.md`
