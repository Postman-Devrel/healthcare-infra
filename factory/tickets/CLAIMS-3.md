# CLAIMS-3: Claim lookup rejects the remaining upstream failure modes, and every stand-in a check uses is shown to refuse a bad key

Drafted by the CLAIMS-2 retro from the review findings that run left open. `GET /api/insurance/claims/{id}` now rejects a claim that is not the one asked for. These cases and documents were left without a check or a record.

## Scope
The route, the helpers it imports (`_lib/errors.ts`), the local host script `scripts/dev-insurance.mjs`, and new checks, datasets and stand-ins. The existing stand-ins `hc-patients` and `hc-claims-submission` are in scope only for the checks that call them directly.

## Acceptance criteria
1. If claims-submission-service or patients-service answers 200 with a body that is not JSON (empty, HTML or plain text), the route returns 502 `upstream_error` naming that upstream, the response carries none of that body, and a claims failure leaves patients-service uncalled.
2. If an upstream does not answer within the route's timeout, the route returns 502 `upstream_unavailable` naming that upstream. A stand-in that answers slower than the timeout proves it.
3. A claim whose `patient_id` is `0`, a negative number, `"01"` or a digit string above the safe integer range is rejected with 502 naming `claims-submission-service`, and patients-service is not called.
4. A patient with a missing, null, or non-text `first_name` or `last_name` is handled the same way for each field on its own, as the brief decides: either rejected with 502 naming `patients-service`, or accepted with an empty name. One check per field fails when its guard is removed.
5. A request that is not GET returns 405 `method_not_allowed` (including with an invalid id). A request with an invalid id and no token returns 401, so authentication still runs first.
6. A wrong or missing key sent directly to `hc-claims-cases` and `hc-patients-cases` returns 401 `unauthorized`, a right key returns 200, and each of those checks fails when the stand-in's key check is removed. The same holds for any other stand-in a check in this run calls.
7. An unexpected exception inside the route returns 500 `internal` with a fixed message that contains nothing from the exception. The local host answers 400 `bad_id` to a path with an invalid percent escape (`%zz`) and stays up.
8. The Insurance claims collection has saved examples for 400, 401, 405, 500, 502 `upstream_error` and 502 `upstream_unavailable`, and the 401 message in the helper and the examples is the same text. `postman collection ai-readiness` reports the new example count and `--min-score` still passes.
9. `scripts/check-claims-cases.mjs` fails a case when the service log holds any line for that case other than the expected reject line, or any line containing a value from the claim or patient records. A removal run shows it failing when a claim field is added to the reject line.
10. The checks run over a dataset view per criterion, one result per row, and the run files give the counts.

## Decisions for the brief
- Whether a patient with both names absent is valid (criterion 4).
- Whether `hc-patients-cases` and `hc-claims-cases` stay separate stand-ins or `hc-patients` and `hc-claims-submission` are given the same cases.
- Whether the 401 message in the examples or in the helper is the one to change.
