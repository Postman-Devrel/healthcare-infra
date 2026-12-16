# AI-readiness findings

Local scoring, `postman collection ai-readiness <path>`. Nothing uploaded.

| Collection | Score | Bucket | Doc coverage | Notes |
|---|---|---|---|---|
| Insurance claims (the route's consumer-facing collection) | 95/100 | Excellent | high | 7 requests, 2 examples, `error_codes_count` 1 |
| Insurance claims cases (the test collection) | 95/100 | Excellent | high | 0 examples, 5 signals unknown, so the score is partly evidenced |

`--min-score 90` on `Insurance claims` exits 0.

Gaps that matter to a caller, in order:
1. The route now answers 502 `upstream_error` for a wrong claim and a wrong patient, but no saved example shows it. The score counts `error_codes_count` 1 (only the 404). Adding the two 502 examples in `docs/documentation-change.md` is the measured fix. The score was not re-run after it, because the examples are proposals and not applied.
2. Credential acquisition is not documented (the scorer's own recommendation). The collection says only that `demo-key` is a local key.
3. The test collection scores well because it has requests, and the score says nothing about whether the route is correct; the dataset runs say that.
