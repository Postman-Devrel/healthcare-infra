# CLAIMS-2: Claim lookup must never return another claim's data, proven across the claim cases

`GET /api/insurance/claims/{id}` composes a claim from the claims service with a patient from the patients service. It returns whatever the claims service sends back. If that service answers with a different claim than the one requested, or with a malformed one, the caller gets that data as if it were theirs.

The cases to cover are in `factory/data/claim-cases.csv`: 25 cases, each with the id requested, what the claims service returns, and the expected status. The checks run over every row, not a hand-picked few.

## Scope

The route, and new checks, datasets and stand-ins for these cases. Shared helpers and the existing stand-ins are not part of this ticket.

## Acceptance criteria
1. If the claims service answers with a different claim than the one requested, the route returns 502 `upstream_error` naming `claims-submission-service`, and the response contains nothing from the other claim.
2. A claims response that is not a single object, or whose `id` is missing, null or not a positive integer, or whose `amount` is not a number, or whose `status` is missing, is rejected the same way.
3. When a claim is rejected, the patients service is not called.
4. A matching claim still returns 200 with the same four fields and nothing else, even if the claims service sends extra fields. An unknown claim still returns 404, a bad id 400, and a missing token 401.
5. The log line for a rejected response names the requested id and the returned id only, with no claim fields.
6. The checks run over every case in `factory/data/claim-cases.csv` and report a result per case.
