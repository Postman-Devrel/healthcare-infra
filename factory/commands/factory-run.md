# factory-run

Run one ticket through the software factory. The argument is a ticket id such as `CLAIMS-1`.

1. Read `factory/FACTORY.md` and `factory/workflow.md`. Read `factory/tickets/<ticket>.md`.
2. Intake and Context. Load `postman:api-engineer`, `postman:api-discovery` and `postman:workspaces` yourself, then gather context. Load `postman:api-discovery` before any Context Graph call.
3. Brief. Follow `factory/skills/factory-brief.md`. Stop at Gate 1 and wait for the go. Create no worktree and edit no file before it.
4. After the go, run stations 4 to 7 of `workflow.md` in order, with the rework loops and their round limits. Load the Postman skills each station names before doing its work. Give delegates the skills that apply.
5. Handoff. Follow `factory/skills/factory-evidence.md`, then `factory/skills/factory-retro.md`. Stop at Gate 2.

Your final message has:

- the status, COMPLETE or INCOMPLETE, with the reasons
- the runs table and the acceptance criteria table
- the rework rounds
- the review findings
- the delivery files written
- which Postman skills fired and which did not, with the reason
- what was not verified
- the Gate 2 question: open the draft PR and comment on the ticket?
