# Workflow

Intent in, validated change out. Eight stations. A person decides at two gates, and the workflow sends work back by itself when a check fails.

## Stations

| # | Station | What happens | Load these Postman skills first | Output |
|---|---|---|---|---|
| 1 | Intake | Read the ticket in `tickets/`. Number its acceptance criteria. If it is unclear, ask. Do not guess | none | Numbered acceptance criteria |
| 2 | Context | Find what the route calls, who consumes it, and which collections, simulations and workspace cover it. Read `AGENTS.md` | `postman:api-engineer`, `postman:api-discovery`, `postman:workspaces` | A context pack, inside the brief |
| 3 | Brief | Write the brief with the `factory-brief` skill. **Gate 1: stop and wait for a go.** Create no worktree and edit no file before it | the skills above, plus `postman:api-testing` for the verification plan | The brief |
| 4 | Build | A separate git worktree on a new branch from the branch the factory is running on. Commit 1 has the checks and stand-ins only. Commit 2 has the change | `postman:api-engineer`, `postman:collection-schema-v3`, `postman:api-mocking` for stand-ins, `postman:variables` for keys | Two commits |
| 5 | Validate (inner loop) | Run the Postman CLI against simulations: the failing run on commit 1, the passing run on the final commit, the regression collections, and any log check. When the ticket names a dataset, run the collection over every row and report a result per case | `postman:api-simulation`, `postman:api-testing`, `postman:datasets` when checks are data driven | Run files with counts and commits |
| 6 | Review | Run the three lenses in `agents/` in parallel, each read-only. **Show the review on screen** (see "Show your work") | the skills each lens names | Findings, each a blocker, a gap or a note |
| 7 | Delivery controls (outer loop) | Write as local files: the CI gate that runs the same collection and simulation on every PR, the documentation change, the readiness findings, the monitor plan. Do not push or publish | `postman:ci-integration`, `postman:api-documentation`, `postman:ai-readiness`, `postman:api-monitoring` | Files under `factory-runs/<ticket>/delivery/` |
| 8 | Handoff and feedback | Write the evidence with the `factory-evidence` skill. Run the `factory-retro` skill. Draft the next ticket from unresolved findings. **Gate 2: ask before a PR, a ticket comment, a push or any cloud write** | none new | `evidence.md`, `retro.md`, a drafted ticket |

## Rework loops

- A failed check at station 5 sends the change back to station 4 with the failing output. Up to 3 rounds.
- A blocker from a lens at station 6 sends the change back to station 4 with the finding. Up to 2 rounds.
- After a round, run stations 5 and 6 again on the new final commit. The second review shows what the lens now says about the patch.
- Each round is recorded: what failed, what changed, which commit.
- Out of rounds: stop and report INCOMPLETE with the reason.
- The build stays inside the ticket's scope and does not edit shared helpers or existing stand-ins. The lenses review the route, every file it imports and every stand-in and collection a check in this run uses, so they can find a violation the build did not touch.
- A blocker the lenses find in those files is a rework round even though it is outside the ticket's scope, and the scope grows by that finding only. A gap or a note outside the scope goes to a person.
- Before each rework patch, load the Postman plugin skill or skills that fit the fix. Any skill in the plugin can apply, for example `postman:api-testing`, `postman:api-mocking`, `postman:api-simulation`, `postman:variables`, `postman:ci-integration`, `postman:api-documentation` or `postman:ai-readiness`. Pick by what the finding needs, not from a fixed list, and say which skills were loaded in the `Rework round` message.

## Label the Postman jobs

Every step that uses Postman starts its output with the job it is doing, on its own line, so the flow reads Context, Simulate, Verify on screen:

- `CONTEXT:` the Context Graph and discovery work (who depends on the route, what covers it).
- `SIMULATE:` the stand-ins and the simulation, including the one that answers wrongly.
- `VERIFY:` every collection run, dataset run and lens review, with counts.

## Show your work

The review is the part of the factory a reviewer most needs to see, so it is never summarized in one line. At station 6:

1. Before the lenses start, print this card as your own message, then launch the lenses:

```
VERIFY: review lenses (three reviewers, one question each, read only)
  1. Contract and regression: <its question>
  2. Privacy and security: <its question>
  3. Simulation fidelity: <its question>
  They also enforce factory/agents/standards.md.
```
2. When a lens returns, paste its output verbatim into your next message, before any other work: `LENS:`, `Question:`, `Checked:`, the full findings table, `Verdict:`. Do not shorten, merge or summarize the tables, and do not move on until all three are printed.
3. After the three tables, print a decision line for every finding: `rework` for a blocker, `listed in the evidence` for a gap or a note, and `person decides` for anything beyond the ticket's scope.
4. For each rework round, print `Rework round N`, the finding it answers, the patch (the commit and the changed lines), and the re-run counts. Then print what the lens says on the second review.

## Required checks

A change is not ready for a person without these:

- The new checks fail before the change and pass after it, on named commits.
- The existing regression collections for the route pass on the final commit.
- Every acceptance criterion has a check, or is listed as not verified with the reason.
- When the ticket names a dataset, every row has a result, and the evidence gives the count.
- No raw response bodies or patient data in committed run files.
- Services and simulations that were started are stopped.

## Where a person decides

- Gate 1: the go on the brief, and the answers to its decisions.
- Anything beyond the ticket's scope.
- Gate 2: opening a PR, commenting on the ticket, pushing, copying the CI gate into `.github/workflows/`, and any write to the Postman cloud (creating a monitor or mock, pushing a collection or simulation, publishing docs).

## After Gate 2

Do only what the person said yes to. For a yes to the CI file: load `postman:ci-integration`, check the gate file against it and the Postman CLI, fix what it flags, copy it into `.github/workflows/`, and commit it on the branch. For a yes to push or a PR: push the branch and open a draft PR whose body is the evidence file. Report each step.

## How work is assigned

- One worktree and one branch per ticket. Name the worktree after the branch, `../healthcare-infra-<branch>`, and never reuse an existing worktree or branch.
- The orchestrator loads the Postman skills itself at each station, then hands bounded pieces to delegates: read-only recon, the build, the runs, and the three lenses. It tells each delegate which skills apply and what they say.
- Delegated pieces run in the foreground. The orchestrator waits for each one.
- The orchestrator owns the brief, the gates, the evidence and the final message, and says which Postman skills fired and which did not.

## Environments and tools

- Postman CLI, simulations in `postman/simulations/`, stand-ins in `postman/mocks/`.
- Runners: `scripts/dev-sim.sh` and `scripts/dev-insurance.sh` (simulation on port 4300, service on port 4400).
- Failure and outage checks go in a separate collection from the normal-path collection.
- Never the shared production database.
