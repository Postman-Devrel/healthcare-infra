# Run 1: the final checks against the unchanged route

Run files carry counts and case names only. No response bodies, no patient names or record numbers.

The checks at 58fde99 against `frontend/api/insurance/claims/[id].ts` as it was at f8609cf (the route was put back after the run).

Command, once per view: `postman collection run "postman/collections/Insurance claims cases" --iteration-data-dataset postman/datasets/claim-cases.dataset.yaml --iteration-data-view <view> --dataset postman/datasets/claim-cases.dataset.yaml --simulation postman/simulations/claims-cases-dev.sim.yaml --port 4300`, then `node scripts/check-claims-log.mjs`.

### Failing run: all_cases

Commit 58fde99 checks, route f8609cf. 25 iterations, 188 assertions, 124 passed, 64 failed. Cases with a failure: 14.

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
| mismatch-other-claim | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| mismatch-off-by-one | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| id-as-string | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| id-missing | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| id-null | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| id-float | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| id-negative | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| id-zero | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| body-is-array | 8 | 0 |  |
| body-is-empty-object | 8 | 0 |  |
| body-is-null | 5 | 3 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape |
| body-is-string | 8 | 0 |  |
| body-is-zero | 5 | 3 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape |
| body-is-false | 5 | 3 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape |
| amount-missing | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| amount-as-string | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| status-missing | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |

### Failing run: guard_cases

Commit 58fde99 checks, route f8609cf. 14 iterations, 100 assertions, 57 passed, 43 failed. Cases with a failure: 13.

| Case | Passed | Failed | Failed assertions |
|---|---|---|---|
| id-exponent | 3 | 3 | status 400; error code bad_id in the standard error shape; claims service called 0 time(s) |
| id-hex | 3 | 3 | status 400; error code bad_id in the standard error shape; claims service called 0 time(s) |
| id-leading-zeros | 3 | 3 | status 400; error code bad_id in the standard error shape; claims service called 0 time(s) |
| id-leading-space | 3 | 3 | status 400; error code bad_id in the standard error shape; claims service called 0 time(s) |
| id-plus-sign | 3 | 3 | status 400; error code bad_id in the standard error shape; claims service called 0 time(s) |
| id-beyond-safe-integer | 3 | 3 | status 400; error code bad_id in the standard error shape; claims service called 0 time(s) |
| patient-wrong-id | 4 | 4 | status 502; error code upstream_error in the standard error shape; 502 names patients-service in the exact error shape; nothing from the other record in the 502 body |
| patient-names-missing | 4 | 4 | status 502; error code upstream_error in the standard error shape; 502 names patients-service in the exact error shape; nothing from the other record in the 502 body |
| patient-body-is-array | 4 | 4 | status 502; error code upstream_error in the standard error shape; 502 names patients-service in the exact error shape; nothing from the other record in the 502 body |
| patient-id-not-an-id | 6 | 2 | 502 names claims-submission-service in the exact error shape; patients service called 0 time(s) |
| patient-id-missing | 8 | 0 |  |
| patient-not-found | 7 | 1 | nothing from the other record in the 502 body |
| status-empty | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |
| amount-infinite | 3 | 5 | status 502; error code upstream_error in the standard error shape; 502 names claims-submission-service in the exact error shape; nothing from the other record in the 502 body; patients service called 0 time(s) |

Log check (AC5), `node scripts/check-claims-log.mjs`: log check: 1 passed, 22 failed (21 rejected rows, log serve.log)

Earlier failing run, before rework and before two guard rows were added, on checks commit 4e5bbc8 and the same route: all_cases 124 of 188 assertions passed, 64 failed, 14 of 25 cases red; guard_cases (12 rows then) 51 of 84 passed, 33 failed, 11 of 12 cases red; log check 1 of 21.
