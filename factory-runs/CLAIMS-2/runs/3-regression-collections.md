# Run 3: existing regression collections for the route

Counts only. Commands as in the collections' own descriptions.

| Collection | Route | Stand-ins | Assertions | Result |
|---|---|---|---|---|
| Insurance claims | baseline `f8609cf` | committed mocks | 2 of 7 pass | FAIL |
| Insurance claims | final `d2ffb44` | committed mocks | 2 of 7 pass | FAIL (same as baseline) |
| Insurance claims outage | final `d2ffb44` | committed mocks | 1 of 2 pass | FAIL (not run on baseline) |
| Insurance claims | baseline `f8609cf` | temporary copies, seed inlined | 7 of 7 pass | PASS |
| Insurance claims | final `d2ffb44` | temporary copies, seed inlined | 7 of 7 pass | PASS |
| Insurance claims outage | baseline `f8609cf` | temporary copies, seed inlined | 2 of 2 pass | PASS |
| Insurance claims outage | final `d2ffb44` | temporary copies, seed inlined | 2 of 2 pass | PASS |

## Why the committed mocks fail, and why it is not this change

`postman/mocks/hc-claims-submission/default.js` and `postman/mocks/hc-patients/default.js` call `require('fs')` to
load their seed files. Postman CLI 1.98.0 blocks `fs` in the mock sandbox, so both members fail to start and every
request to them answers 502 `Simulation member '<key>' failed to start`. The same two assertions pass and fail on the
baseline route and the final route, so the failure is in the stand-ins, not in the route.

The temporary copies replace the `fs` read with the same seed JSON inlined. They live outside the repository and are not
committed. Changing the committed mocks is outside CLAIMS-2 and is left for a person to decide.

The new case stand-ins (`hc-claims-submission-cases`, `hc-patients-cases`) do not use `fs`; they read the cases through
`pm.datasets()`.
