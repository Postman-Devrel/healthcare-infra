# Documentation change: GET /api/insurance/claims/{id}

Proposed text for the Insurance claims collection (local files under `postman/collections/Insurance claims/`). Nothing is published. Publishing docs, or pushing the collection to the workspace, needs a yes at Gate 2.

## What the route now guarantees

- 200: exactly `insurance_id`, `patient_name`, `amount`, `status`. Fields the claims service sends beyond these are never returned.
- `insurance_id` is always the id in the URL. If claims-submission-service answers with a different claim, or with a body that is not a single claim object, or a claim whose `id` is not a positive integer, whose `amount` is not a number, or whose `status` is missing, empty or not text, the route returns 502 `upstream_error` and names `claims-submission-service`. Nothing from the other claim is in the response or in the log line.
- When a claim is rejected, patients-service is not called.
- The patient answer is checked the same way: a patient with a different id, non-text names or a non-object body is 502 `upstream_error` naming `patients-service`. A claim whose `patient_id` is not a positive integer (or its decimal string) is 502 naming `claims-submission-service`.
- The caller's id is a plain decimal id, `^[1-9][0-9]*$`, within the safe integer range. `1e2`, `0x10`, ` 5`, `+5`, `007`, `1.5`, `0` and negative ids are 400 `bad_id`.
- A missing or wrong bearer token is 401 `unauthorized` (it was 403 `forbidden` for a wrong token). This comes from the shared `_lib/auth.ts`, so it applies to every route that imports it (29 files), not only this one.
- A connection failure or timeout on an upstream is 502 `upstream_unavailable`, naming the upstream.

## Responses to add as saved examples (synthetic values)

| Name | Status | Body |
|---|---|---|
| 400 Bad id | 400 | `{"error":{"code":"bad_id","message":"id must be a positive integer"}}` |
| 401 Unauthorized | 401 | `{"error":{"code":"unauthorized","message":"missing or invalid bearer token"}}` |
| 502 Claims service answered another claim | 502 | `{"error":{"code":"upstream_error","message":"claims-submission-service returned a claim that does not match the request","detail":{"upstream":"claims-submission-service"}}}` |
| 502 Patients service answered another patient | 502 | `{"error":{"code":"upstream_error","message":"patients-service returned a patient that does not match the claim","detail":{"upstream":"patients-service"}}}` |
| 502 Upstream unreachable | 502 | `{"error":{"code":"upstream_unavailable","message":"claims-submission-service could not be reached","detail":{"upstream":"claims-submission-service"}}}` |

The 401 message differs from the one in the documented claims_submission example (`missing bearer token`). The checks assert the code only. Decide whether to change the examples or the helper text.

## Not documented yet

405 `method_not_allowed` and 500 `misconfigured` are returned by the route and have no saved example or request. The route returns nothing else.
