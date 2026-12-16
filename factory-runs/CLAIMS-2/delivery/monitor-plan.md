# Monitor plan (nothing created)

A monitor sends real requests to a live target. This change's guard cannot be exercised live: nothing on the real service can be made to answer a different claim, so the case collection belongs in CI against stand-ins, not in a monitor.

What a monitor can add, once a person decides:
- **Collection:** `Insurance claims` (the 200, 404, 400 and 401 checks, with exact values). Needs a non-production environment with a key reference (`postman:variables`, a secret in the vault) and test claims 1 to 4 that return the values the collection asserts. Neither is in the repo today.
- **Schedule:** hourly, `--timezone` set explicitly, one hosted region plus a second to tell an outage from a regional failure. `--no-run-now` on creation.
- **Not recommended:** a monitor over the dataset. The rows describe stand-in answers, so a live run would fail every rejection row for the wrong reason.
- **A signal for the guard itself:** alert on the log event `upstream_claim_rejected` (count above zero in a window) in the log pipeline the deployed route uses. That pipeline was not looked at, so this is a proposal, not a configuration.

Creating the monitor writes to the Postman cloud and needs a yes at Gate 2.
