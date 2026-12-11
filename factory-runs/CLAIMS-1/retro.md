# Retro: CLAIMS-1 Claim lookup must never return another claim's data

## What needed rework or a person
| Where | What happened | Component that should have prevented it |
|---|---|---|
| Station 5, first failing run | The array check already passed on the old code (502 from a missing `patient_id`), so it could not fail. The brief had said how each assertion fails, and was wrong for this one | `workflow.md` station 5 and `skills/factory-brief.md`: the failing run does not require a per-assertion list of what failed before the change |
| Station 5, first failing run | `null` as a claims body read as a 404 on the old code. The brief's list of bad bodies (array, no id, wrong type) left it out | `skills/factory-brief.md` step 4: no list of body kinds to cover |
| Station 5 to 4, round 1 | `null` was rejected in the shared helper, before the validator that writes the AC5 log line, so that rejection path logged nothing | `skills/factory-brief.md` step 4: the plan did not enumerate every code path that rejects, one per log expectation |
| Station 4 | The plan said a new `insurance-dev-wrong.sim.yaml`. The build put the member in `insurance-dev-outage.sim.yaml` (one collection run takes one simulation file). The change was not shown to a person | `commands/factory-run.md` and `workflow.md`: no rule to say when the build departs from the approved brief |
| Station 5 | The runner script I wrote started the simulation twice on port 4300 on the first try. The scripts have no single "run the suite" entry | `scripts/` and `AGENTS.md`: four instances, two simulations and a log check are started by hand in a fixed order |
| Station 6 | The simulation lens found the service log is shared by every instance and not cleared by a running service, so the AC5 check can pass on lines left over from an earlier run | `scripts/check-claim-rejection-log.sh` and `scripts/dev-insurance.sh` |
| Station 6 | No context file existed for the outage simulation | `workflow.md` station 4: it does not ask for a `.context.yaml` when a stand-in is added |
| Every run | `postman skills status` is not a command in CLI 1.98.0, so the `AGENTS.md` instruction to run it could not be followed | `AGENTS.md` "Keep them current" |
| People | None needed during the run beyond Gate 1. No command needed an approval | |

## Postman skills
| Station | Expected | Fired | Why not, and what would change that |
|---|---|---|---|
| 2 Context | `api-engineer`, `api-discovery`, `workspaces` | all three | |
| 3 Brief | the above plus `api-testing` | yes | |
| 4 Build | `api-engineer`, `collection-schema-v3`, `api-mocking`, `variables` | all four | `variables` fired with nothing to change: only the local dev key `demo-key` is involved |
| 5 Validate | `api-simulation`, `api-testing`, `datasets` when data driven | `api-simulation`, `api-testing` | `datasets`: the six cases are fixed. It would fire if the ids and bodies came from a CSV or sheet of cases |
| 6 Review | the skills each lens names | yes: the lenses loaded `api-testing`, `api-discovery`, `variables`, `api-simulation`, `api-mocking` | |
| 7 Delivery | `ci-integration`, `api-documentation`, `ai-readiness`, `api-monitoring` | all four | |

## Proposed upgrades
Each is a diff against one component. Not applied. A person approves it.

1. `workflow.md` station 5, Output column. Replace "Run files with counts and commits" with:
   ```
   - Run files with counts and commits. For the failing run, list each new assertion and whether it failed on the checks-only commit. An assertion that passed there is rewritten in a checks-only commit before station 4 starts, and the failing run is repeated on that last checks-only commit.
   ```
   Removes the cause of the array check that could not fail.
2. `skills/factory-brief.md` step 4. Add:
   ```
   - For any criterion about a response body from a dependency, list the body kinds the check must cover: wrong record, array, object without the key, wrong type, JSON null, empty. For a criterion about a log line, list every code path that rejects and one check per path.
   ```
   Removes the missed `null` case and round 1.
3. `workflow.md` "Rework loops" or `commands/factory-run.md` step 4. Add:
   ```
   - If the build departs from the approved brief (a file moved, a decision changed), write the departure in the evidence under "For the reviewer" and say so in the final message. A departure that changes behavior goes to a person.
   ```
4. `workflow.md` station 4, Output column. Add: "A `.context.yaml` beside any new or changed simulation member, with the assumptions its stand-in encodes."
5. `scripts/`: add `scripts/run-insurance-suite.sh` that starts the instances, runs both collections and the log check in the order proven here, empties `serve.log`, and always stops everything; and make `scripts/dev-insurance.sh start` empty the log even when it finds the service running. Removes the hand-ordered setup and the leftover-log hazard.
6. `AGENTS.md` "Keep them current": replace `postman skills status` with the command the installed CLI has (`postman skills -h`), or require `postman update` first.

## Open review findings
- The patients response is not validated (privacy lens and contract lens). Drafted as CLAIMS-2.
- No check for returned ids `1.5`, `0`, negatives and above 2^53, or for the falsy bodies `0`, `false`, `""`.
- No check for 405, a non-JSON claims body, a claims 5xx other than 503, or a patients 404.
- `Number(req.query.id)` accepts `1e3`, `0x10` and `1.0` (pre-existing).
- A claim's `patient_id` is echoed in a 502 message; the 502 messages differ by internal state; one shared key reads any claim, compared without constant time (pre-existing).
- The AC5 no-claim-fields check greps a narrow list of values.
- `hc-claims-submission-wrong` is not registered in `.postman/resources.yaml` (needs a cloud push).
- Whether the real claims service can return a wrong claim is unknown.

## Next ticket
`factory/tickets/CLAIMS-2.md`
