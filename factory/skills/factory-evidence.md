# factory-evidence

Use at station 8. The output is `factory-runs/<ticket>/evidence.md`, from `factory/templates/evidence.md`, committed with the change. The same content is the body of the draft PR, if a person says yes at Gate 2.

## Load first
`postman:api-testing` for reading the run counts.

## Steps
1. Runs table: every run, with its commit, the command, requests, assertions and failures. Copy the counts from the run files. Do not recompute them from memory.
2. Acceptance criteria table: for each criterion, the check, the result before the change, the result after, and a state of verified, partly verified or not verified, with the reason.
3. Rework rounds: each trip back to build, what failed, what changed, and the commit.
4. Review lenses: each finding, its severity, and what changed because of it. Findings left open are listed as open.
5. Delivery files: what was written under `delivery/` and what each would do. Mark anything that would write to the Postman cloud as waiting for a yes.
6. Postman skills: which fired and which did not, with the reason.
7. Not verified: list it plainly.
8. Status. COMPLETE only when every criterion is verified, no blocker is open, and every required check in `workflow.md` is met. Otherwise INCOMPLETE, with the reason on the first line.

## Rules
- Do not commit raw response bodies or patient data. Commit the verdict and counts only.
- The evidence says what happened, not what was intended.
