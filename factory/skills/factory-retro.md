# factory-retro

Use at station 8 after the evidence, or on its own through `commands/factory-retro.md`. The factory gets better when each run's rework turns into an upgrade to a component.

## Load first
None beyond what the run already loaded.

## Steps
1. List every rework round and every place a person had to step in or a command needed an approval.
2. For each, ask which component should have prevented it: a station in `workflow.md`, a skill, a lens agent, a template, or `AGENTS.md`.
3. Compare the Postman skills `workflow.md` says to load at each station with the ones that fired. For each skill that did not fire, say why and what would change that.
4. Propose each upgrade as a diff against the named component. Do not apply it. A person approves it.
5. List the review findings that are still open. Draft the next ticket from them in `factory/tickets/`, with numbered acceptance criteria written as observable behavior.
6. Write the retro from `factory/templates/retro.md`.

## Rules
- An upgrade removes a cause. "Be more careful" is not an upgrade.
- Do not edit components. Propose.
