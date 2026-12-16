# Guard removal: each guard in the route removed once (S5)

Commit 45abed9 with one guard removed at a time in `frontend/api/insurance/claims/[id].ts`, then restored (working tree clean after). Same commands as the passing run. Counts only.

| Guard removed | Failed assertions, claim cases (67 total) | Cases the checker fails (of 25) | Failed assertions, caller ids (10 total) |
|---|---|---|---|
| `body.id === requestedId` (the claim is the one asked for) | 24 | 8 | 0 |
| `typeof body.amount === "number"` | 6 | 2 | 0 |
| `typeof body.status === "string"` and non-empty | 3 | 1 | 0 |
| `isRecord(body)` (single object) | 3 | 1 | 0 |
| Caller id pattern weakened to `^[0-9]+$` | 0 | 0 | 2 |

The patients answer check (`acceptPatient`) is not in this table: no stand-in in these runs answers a different patient, so no row can fail it.
