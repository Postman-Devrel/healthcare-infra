# factory-retro

Look back at a finished run and make the factory better. The argument is a ticket id.

1. Read `factory-runs/<ticket>/` in the ticket's worktree: the brief, the evidence, the run files and the rework rounds.
2. Follow `factory/skills/factory-retro.md`.
3. Write `factory-runs/<ticket>/retro.md` from `factory/templates/retro.md`.
4. Do not edit the factory components yourself. Propose each upgrade as a diff for a person to approve.
5. Draft the next ticket from the unresolved review findings, as a file in `factory/tickets/`. Number its acceptance criteria.
