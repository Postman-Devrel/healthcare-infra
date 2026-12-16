# Evidence: {ticket id} {title}

Status: COMPLETE | INCOMPLETE ({reason})
Branch: ...  Verified commit: {sha}

## Runs
| Run | Commit | Command | Requests | Assertions | Failed |
|---|---|---|---|---|---|
| Failing (checks only) | {sha} | ... | | | |
| Passing (final) | {sha} | ... | | | |
| Regression | {sha} | ... | | | |
| Dataset (if the ticket names one) | {sha} | ... | | | |

When the ticket names a dataset: {n} cases, {n} passed, {n} failed, and which rows failed before the change.

## Acceptance criteria
| AC | Check | Before the change | After the change | State |
|---|---|---|---|---|
| AC1 | {request and assertion} | fails | passes | verified |

State is one of: verified, partly verified, not verified (with the reason).

## Rework rounds
| Round | What failed | What changed | Commit |
|---|---|---|---|

## Review lenses
One block per lens, copied from the lens output. Then what changed because of each finding.

| Lens | Question | Verdict (first review) | Verdict (after rework) |
|---|---|---|---|
| Contract and regression | | | |
| Privacy and security | | | |
| Simulation fidelity | | | |

| Lens | Severity | Finding | Decision | What changed (commit) |
|---|---|---|---|---|

## Delivery files
| File | What it would do | Needs a yes to apply |
|---|---|---|

## Postman skills
- Fired: ...
- Did not fire, and why: ...

## Not verified
- ...

## For the reviewer
- Decisions made and why: ...
- What I would check next: ...
