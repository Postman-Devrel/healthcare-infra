# AI readiness findings: Insurance claims collection

Command: `postman collection ai-readiness "postman/collections/Insurance claims"` (local v3 collection, CLI 1.102.0).

| | Base c283fef | Branch e5afecd |
|---|---|---|
| Requests | 7 | 12 |
| Examples | 2 | 2 |
| Readiness | 95/100 (Excellent) | 95/100 (Excellent) |
| Complexity | 0.5/10 (Simple) | 0.5/10 (Simple) |
| Doc coverage | high | high |
| Error codes counted | 1 | 1 |

`--min-score 90` exits 0 on the branch. The score did not move because the change added requests and assertions, not examples.

Gaps that remain (measured, not fixed here):
- The collection documents one error code in examples (404). The route also returns 400, 401, 502 `upstream_error`, 502 `upstream_unavailable`, 405 and 500. The examples in `documentation-change.md` would close the first four.
- Credential acquisition is not documented (where a caller gets the gateway key). The tool recommends it; this change does not know the answer, so it is not invented here.
- The collection now mixes the route's requests with direct stand-in controls (`Stand-in control *`). An agent reading the collection may treat them as part of the API. Moving them to their own collection would keep the readable surface to the route.

What this does not measure: whether the route behaves correctly. That is the collection runs in the evidence.
