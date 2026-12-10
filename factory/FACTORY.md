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
