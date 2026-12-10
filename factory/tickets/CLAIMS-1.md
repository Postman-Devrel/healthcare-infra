# CLAIMS-1: Claim lookup must never return another claim's data

`GET /api/insurance/claims/{id}` composes a claim from the claims service with a patient from the patients service. It returns whatever the claims service sends back. If that service answers with a different claim than the one requested, the caller gets that claim's data as if it were theirs.

## Acceptance criteria
1. If the claims service answers with a different claim than the one requested, the route returns 502 `upstream_error` naming `claims-submission-service`, and the response contains nothing from the other claim.
2. A claims response that is not a single object with a numeric `id` (an array, a missing `id`, an `id` of the wrong type) is rejected the same way.
3. When a claim is rejected, the patients service is not called.
4. A matching claim still returns 200 with the same body shape. An unknown claim still returns 404, a bad id 400, and a missing token 401.
5. The log line for a rejected response names the requested id and the returned id only, with no claim fields.
