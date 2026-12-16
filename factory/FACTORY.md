# Software factory

A system that turns a ticket (engineering intent) into a validated change a person can decide on, through the same workflow every time.

The decisions a team would otherwise make by hand on every ticket are written down once, here: how work is assigned, which tools and environments are used, which checks are required, when a person must approve, and how a failure goes back for rework. The factory applies them the same way on every run, so a result is reliable and not lucky.

The product is not code. It is a change with evidence: a reviewer can follow every acceptance criterion to a check on a specific commit, and can see what was not verified.

## Run it

```
Run CLAIMS-1 through our software factory.
```

The entry point is `commands/factory-run.md`. After a run, `commands/factory-retro.md` looks back at what needed rework and proposes upgrades to the components below.

## Components

| Part | Where | What it is |
|---|---|---|
| Workflow | `workflow.md` | The stations, the rework loops, the required checks and the two gates where a person decides |
| Commands | `commands/` | `factory-run` runs a ticket. `factory-retro` reviews a finished run |
| Skills | `skills/` | How to do a station: `factory-brief`, `factory-evidence`, `factory-retro`. Each names the Postman skills to load first |
| Agents | `agents/` | Three read-only review lenses: contract and regression, privacy and security, simulation fidelity |
| Templates | `templates/` | The brief, the evidence and the retro |
| Intake | `tickets/` | One file per ticket, with numbered acceptance criteria |

## Review lenses

A lens is a reviewer with one question. It reads the code, the checks and the run files, edits nothing, and reports findings with a severity. The factory runs three at the same time at station 6:

| Lens | Its question |
|---|---|
| Contract and regression | Does everything the ticket did not touch still hold, and does the change do exactly what the ticket says? |
| Privacy and security | Can the change, its checks or its run files leak patient or claim data, or weaken an access rule? |
| Simulation fidelity | Does the simulated world match the real service, and can every check actually fail? |

The lenses also enforce the team's engineering standards in `agents/standards.md`, on every route a change touches. A blocker goes back to the build station as a rework round, up to two. A gap or a note does not block anything. It goes in the evidence for a person to decide. The author of a change is the worst reviewer of it, so each lens has a narrow job and no write access.

## Light and dark

A software factory can run with people at the gates, or without them.

- **Light factory (this one):** a person decides at two gates. Gate 1 approves the brief and its decisions before any code exists. Gate 2 approves anything that leaves the machine: a pull request, a ticket comment, a push, a write to the Postman cloud.
- **Dark factory:** no person at the gates. The decision at each gate is made by a deterministic check instead of a judgment, and a person only sees what the checks cannot settle.

The same Postman resources make that swap possible, because each is a deterministic command with a pass or fail and counts:

| Gate or step | Light: a person decides | Dark: a deterministic guardrail decides |
|---|---|---|
| Gate 1, the brief | A person answers the brief's decisions and says go | The ticket's acceptance criteria and the dataset define done. The brief is checked against them by a rule |
| Validate | The agent runs the checks and reports | The Postman CLI collection run and the simulation run in CI are required status checks, so a change cannot merge red |
| Review lenses | The lens findings are read by a person | A blocker fails the required check and sends the change back. Gaps are filed as the next ticket |
| Contract | The agent reads the lint output | `postman spec lint` runs on every pull request, with an AI-readiness minimum score |
| Gate 2, delivery | A person says yes to the push | Branch protection and code owners decide what merges. Cloud writes run from CI with a scoped key, after the checks |

The guardrails do not depend on the model behaving. They are commands that exit non zero, and the merge rules enforce them.

## Where Postman fits

Postman is the validation layer. Context, simulate and verify are done with the Postman CLI and the Postman plugin skills.

- **Context:** what the route calls, who consumes it, and which collections and simulations cover it.
- **Simulate:** the service runs against stand-ins for its dependencies, including a dependency that answers wrongly.
- **Verify:** saved requests with assertions run on every commit that matters, and the counts go in the evidence.

Validation has two loops. The inner loop is local: simulation and collection runs while building. The outer loop is the same collection and simulation as a CI gate before merge, written as a local proposal at delivery.

## Rules

- Test against simulations. Never point a local service at the shared production database.
- Stop every service and simulation you start.
- A fix outside the ticket's scope needs a person.
- Do not push, open a PR, comment on a ticket, or write to the Postman cloud without a yes at Gate 2.
- Say plainly what is not verified. An honest INCOMPLETE is a good result.
