# Retro: CLAIMS-2 Claim lookup must never return another claim's data, proven across the claim cases

## What needed rework or a person
| Where | What happened | Component that should have prevented it |
|---|---|---|
| Station 3, Gate 1 | The brief could only guess at the lens findings (four decisions, one of them "expect rework outside scope"). The real first review found eight blockers, six of them in files the build did not edit (`auth.ts`, `cors.ts`, two existing stand-ins). Only two were named in the brief | `skills/factory-brief.md`: it does not tell the orchestrator to read `standards.md` and the files the route imports before the brief |
| Station 6, round 1 | Blockers in the helpers and the existing stand-ins (S3, S4, S7). The rework patch was correct and needed no person, but it changed `auth.ts` for 29 routes | `workflow.md` rework rules: they allow the fix but do not require the blast radius (how many routes import the helper) in the Rework message |
| Station 5, before commit | Two of my new assertions were wrong (a leak check that flagged field names the message is allowed to name; a detail check that rejected a legitimate `status`). Found by a smoke run, not by a lens | no component: there is no step that runs a new check once before the failing run is recorded |
| Station 5 | Two reject rows (`body-is-empty-object`, `body-is-string`) passed every collection assertion on the unchanged route, through a different branch. Only the separate checker failed them | `skills/factory-brief.md` rule "a check that cannot fail is not a check": it asks how the assertion fails, not whether it can tell the guard from the branch next to it |
| Station 5 | The checker could not see a credential in the service log, so 25 green rows sat on a log that held the bearer key | `workflow.md` Required checks: no check says "scan the whole log" |
| Station 6 | The lens prompt tells a subagent to load Postman skills, and one lens reported it did not | `workflow.md` "How work is assigned": loading is the orchestrator's job, but nothing hands the lens the skill text |
| Station 7 | `Patient contact updates` failed to start with `EADDRINUSE` because its own instructions say to start the simulation and also run with `--simulation --port` | `postman/collections/Patient contact updates/.resources/definition.yaml` (not a factory component) |
| Station 8 | Run files, the smoke runs and the guard-removal runs were produced by three scripts kept outside the repository (scratch space). The commands are in the evidence, the scripts are not | `workflow.md` station 5: it names the runs but not a committed runner |
| Station 8 | The lens tables exist only in the conversation, so the evidence (the PR body) cannot copy them | `templates/evidence.md` and `workflow.md` station 6: lenses are read only, so nothing saves their output |
| No person stepped in | After the Gate 1 go there were no permission prompts or questions. A person is still needed for the open decisions in the evidence | none |

## Postman skills
| Station | Expected | Fired | Why not, and what would change that |
|---|---|---|---|
| 1 Intake | none | none | |
| 2 Context | `postman:api-engineer`, `postman:api-discovery`, `postman:workspaces` | all three, before the one `context-graph ask` | |
| 3 Brief | the above, `postman:api-testing` | all four | |
| 4 Build | `postman:api-engineer`, `postman:collection-schema-v3`, `postman:api-mocking`, `postman:variables` | all four (variables mostly to keep the key out of the files: the dev key is a documented collection variable, the wrong key a negative test value) | |
| 5 Validate | `postman:api-simulation`, `postman:api-testing`, `postman:datasets` | all three | |
| 6 Review | each lens names its skills | loaded by the orchestrator: `postman:api-testing`, `postman:api-discovery`, `postman:variables`, `postman:api-simulation`, `postman:api-mocking`. In the lens prompts the skills were named and their content summarized. One lens reported it did not load `postman:api-discovery` | the subagent could not be made to load skills; proposal 3 |
| Rework | the skill for the kind of fix | the four skills were already loaded in the session and were re-applied, not reloaded, before the patch; the Rework message said which | proposal 5: say so in the rule |
| 7 Delivery | `postman:ci-integration`, `postman:api-documentation`, `postman:ai-readiness`, `postman:api-monitoring` | all four | |
| 8 Handoff | none | none | |
| Not in the workflow | `postman:flows`, `postman:webhook-testing`, `postman:performance-testing`, `postman:postman-mcp-server`, `postman:mcp-testing`, `postman:application-testing`, `postman:cli-install`, the repo's `context-graph-check` | none | no flow, webhook, load goal or Playwright suite in scope; the CLI did the work; I used `postman context-graph ask` after `postman:api-discovery` as AGENTS.md says |

## Proposed upgrades
Each is a diff against one component. Not applied. A person approves it.

1. `factory/skills/factory-brief.md`, step 2 (Context found): make the lens findings predictable so Gate 1 can see them.
   ```diff
   +   Read `factory/agents/standards.md`, then read the route and every file it imports. For each standard, say in one line whether the route and its helpers meet it today and cite the line. List every unmet standard as a decision: it will be a rework round, and the person should say yes to it at Gate 1, with the number of routes the shared file affects.
   ```
2. `factory/skills/factory-brief.md`, rule "A check that cannot fail is not a check": cover the neighbouring branch.
   ```diff
   - - A check that cannot fail is not a check. For each assertion, say how it fails on the current code.
   + - A check that cannot fail is not a check. For each assertion, say how it fails on the current code, and whether it also fails if the guard is removed while a neighbouring branch (a different 502, a different log line) still produces the same status and code. Pin the message or the branch, not only the status.
   + - Run each new check once against the unchanged code before the failing run is recorded, and fix assertion mistakes then, so the failing run shows the route failing and not the check.
   ```
3. `factory/workflow.md`, "How work is assigned": give each lens what it needs.
   ```diff
   - - The orchestrator loads the Postman skills itself at each station, then hands bounded pieces to delegates: ...
   + - The orchestrator loads the Postman skills itself at each station, then hands bounded pieces to delegates: ... A delegate may not be able to load a skill. Paste the parts of each named skill that apply into the delegate's prompt, and say in the evidence which skills the delegate reported loading.
   ```
4. `factory/workflow.md`, "Required checks": cover the log.
   ```diff
   + - Any check that reads a service log also scans the whole log for credentials (a bearer value, an Authorization header, the dev key) and fails on a match, so a green run cannot sit on a log that leaks.
   ```
5. `factory/workflow.md`, rework rules: say what the patch reaches, and which skill was re-applied.
   ```diff
   - - Before each rework patch, load the Postman skill for the kind of fix: ...  Say which skill was loaded in the `Rework round` message.
   + - Before each rework patch, load the Postman skill for the kind of fix, or say it is already loaded and re-applied: ...  Say which skill in the `Rework round` message, and for a patch to a shared file say how many routes import it.
   ```
6. `factory/workflow.md` station 5 and `templates/evidence.md`: a committed runner and saved lens output.
   ```diff
   + Station 5 uses `factory/scripts/run-ticket.sh <ticket>`, a committed script that starts the simulation and the service, runs the commands the brief names, writes the counts to `factory-runs/<ticket>/runs/` and stops what it started. Station 6: the orchestrator saves each lens's printed output to `factory-runs/<ticket>/review/<lens>-round<N>.md`, and the evidence copies them.
   ```
7. `postman/collections/Patient contact updates/.resources/definition.yaml` (not a factory component): the setup block starts a simulation on :4300 and then runs `--simulation --port 4300`, which clashes. Remove `scripts/dev-sim.sh start ...` and `scripts/dev-sim.sh stop` from it.

## Open review findings
From the second review, unresolved (all gaps or notes; no blocker):
- No direct token control for `hc-claims-cases` and `hc-patients-cases`; the wrong-token row is not in the dataset (P6, P9, S6, C13).
- Raw `err.message` in a 500 body, and 405 and 500 undocumented (P8, C12).
- A non-JSON upstream body and the 5 s timeout have no stand-in (C17, S10).
- Limits with no row: `patient_id` 0, negative, "01", unsafe range; each name guard on its own (C15, C16, S9).
- Order of steps and 405 not checked (C14).
- The log line has no removal run, and the log check looks at lines that name the case's id only (P7, S8, C18).
- Documented examples for 400, 401, 405, 500 and both 502 codes are missing; the 401 message text differs between the helper and the documented example (P14, S14).
- One shared gateway key, non-constant-time compare, wildcard CORS (P11), `dev-insurance.mjs` can throw on `%zz` (C13).
- The simulation context file has an open assumption about the real service's field types.

## Next ticket
`factory/tickets/CLAIMS-3.md` (10 numbered acceptance criteria, three decisions for its brief).
