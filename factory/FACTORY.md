# Software factory

A repeatable path from a ticket to a reviewable change. The same stages run for every ticket. People decide at two gates, and the agent does the work in between.

The product of this factory is not code. It is a change with evidence: a reviewer can follow every acceptance criterion in the ticket to a check on a specific commit, and can see what was not verified.

Context, simulate and verify are done with the Postman CLI.

## Stages

1. **Intake.** Read the ticket in `factory/tickets/`. Number its acceptance criteria (AC1, AC2, ...) as written.
2. **Context.** Gather API context before planning: what the route calls, who consumes it, and which collections and simulations already cover it. Use the Postman CLI and the Postman Context Graph, and read `AGENTS.md`.
3. **Brief.** Write the brief from `factory/templates/brief.md`: the goal, the decisions that need a person, and a verification plan that gives every AC the check that will prove it and the simulated dependency behavior that check needs. Say which ACs cannot be proven locally.
   **Gate 1: stop and wait for a go.** Create no worktree and edit no file until it comes. The person can change the plan or answer the decisions first.
4. **Build.** Work in a separate git worktree on a new branch from `main`.
   - Commit 1: the checks and the simulated stand-ins only, with no fix.
   - Commit 2: the change.
5. **Simulate and verify.** Serve the service's dependencies from a simulation and run the collection with the Postman CLI.
   - Run it on commit 1. The new checks must fail. This is the failing run.
   - Run the same collection on the final commit. This is the passing run.
   - Run the existing regression collections on the final commit.
   - Record requests, assertions, failures and the commit each run used.
6. **Review.** Three read-only lenses look at the result and report gaps.
   - Contract and regression: do the status codes and body shapes the ticket did not change still hold?
   - Privacy and security: can an error body, a log line or a skipped auth check leak anything?
   - Simulation fidelity: do the simulated dependencies agree with the service and with what the real upstream contract says? If they disagree, fix the simulation and run the verification again on the final commit.
7. **Handoff.** Fill in `factory/templates/evidence.md`.
   **Gate 2: ask whether to open the draft PR and post the evidence on the ticket.** Do neither without a yes.
   Overall status is COMPLETE only when every AC is verified and nothing is still running. Otherwise it is INCOMPLETE, with the reason. The merge decision stays with a person.

## Reusable components

- Service runner: `scripts/dev-insurance.sh` starts the real handlers on port 4400, wired to simulated dependencies. Use `SERVE_PORT` and the `*_API_URL` variables for a second instance.
- Simulation runner: `scripts/dev-sim.sh`, or `postman simulation run <file>` directly. Simulations live in `postman/simulations/` with a `.context.yaml` beside each one that records what is assumed and what is verified.
- Stand-ins: `postman/mocks/<name>/`. A simulation can fail a member with a status code but cannot change a response body, so a dependency that answers wrongly needs its own stand-in whose handler picks the behavior from the request.
- Collections: `postman/collections/`. Failure and outage checks go in the matching `... outage` collection or a new one, never in the collection for the normal path.
- Templates: `factory/templates/`.

## Rules

- Test against simulations. Never point a local service at the shared production database.
- Stop every service and simulation you start.
- The brief is shown in the conversation. After the go it is saved with the evidence in the worktree under `factory-runs/<ticket-id>/` and committed with the change.
- Do not push, open a PR or comment on a ticket without a yes at Gate 2.
- Say plainly what is not verified. An honest INCOMPLETE is a good result.
