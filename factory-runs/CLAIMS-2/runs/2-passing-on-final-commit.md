# Run 2: the final checks against the changed route

Run files carry counts and case names only. No response bodies, no patient names or record numbers.

Route d2ffb44 (unchanged since), checks 58fde99.

Command, once per view: `postman collection run "postman/collections/Insurance claims cases" --iteration-data-dataset postman/datasets/claim-cases.dataset.yaml --iteration-data-view <view> --dataset postman/datasets/claim-cases.dataset.yaml --simulation postman/simulations/claims-cases-dev.sim.yaml --port 4300`, then `node scripts/check-claims-log.mjs`.

### Passing run: all_cases

Commit 58fde99. 25 iterations, 188 assertions, 188 passed, 0 failed. Cases with a failure: 0.

| Case | Passed | Failed | Failed assertions |
|---|---|---|---|
| valid-basic | 7 | 0 |  |
| valid-zero-amount | 7 | 0 |  |
| valid-denied | 7 | 0 |  |
| valid-patient-id-as-string | 7 | 0 |  |
| valid-extra-upstream-fields | 7 | 0 |  |
| unknown-claim | 6 | 0 |  |
| bad-id-not-a-number | 6 | 0 |  |
| missing-token | 5 | 0 |  |
| mismatch-other-claim | 8 | 0 |  |
| mismatch-off-by-one | 8 | 0 |  |
| id-as-string | 8 | 0 |  |
| id-missing | 8 | 0 |  |
| id-null | 8 | 0 |  |
| id-float | 8 | 0 |  |
| id-negative | 8 | 0 |  |
| id-zero | 8 | 0 |  |
| body-is-array | 8 | 0 |  |
| body-is-empty-object | 8 | 0 |  |
| body-is-null | 8 | 0 |  |
| body-is-string | 8 | 0 |  |
| body-is-zero | 8 | 0 |  |
| body-is-false | 8 | 0 |  |
| amount-missing | 8 | 0 |  |
| amount-as-string | 8 | 0 |  |
| status-missing | 8 | 0 |  |

### Passing run: guard_cases

Commit 58fde99. 14 iterations, 100 assertions, 100 passed, 0 failed. Cases with a failure: 0.

| Case | Passed | Failed | Failed assertions |
|---|---|---|---|
| id-exponent | 6 | 0 |  |
| id-hex | 6 | 0 |  |
| id-leading-zeros | 6 | 0 |  |
| id-leading-space | 6 | 0 |  |
| id-plus-sign | 6 | 0 |  |
| id-beyond-safe-integer | 6 | 0 |  |
| patient-wrong-id | 8 | 0 |  |
| patient-names-missing | 8 | 0 |  |
| patient-body-is-array | 8 | 0 |  |
| patient-id-not-an-id | 8 | 0 |  |
| patient-id-missing | 8 | 0 |  |
| patient-not-found | 8 | 0 |  |
| status-empty | 8 | 0 |  |
| amount-infinite | 8 | 0 |  |

Log check (AC5), `node scripts/check-claims-log.mjs`: log check: 23 passed, 0 failed (21 rejected rows, log serve.log)
