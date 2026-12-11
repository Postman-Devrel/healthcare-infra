# CLAIMS-2: Claim lookup must never return another patient's name

`GET /api/insurance/claims/{id}` reads the claim's `patient_id`, then asks the patients service for that patient and puts the returned `first_name` and `last_name` in `patient_name`. It does not check that the patients service answered with the patient it was asked for, or that the response is a single object. Found in review of CLAIMS-1, which fixed the same gap on the claims call.

## Acceptance criteria
1. If the patients service answers with a different patient than the one requested, the route returns 502 `upstream_error` naming `patients-service`, and the response contains nothing from the other patient.
2. A patients response that is not a single object with an `id` equal to the requested patient id (an array, a missing `id`, an `id` of the wrong type, JSON `null`) is rejected the same way.
3. The log line for a rejected patients response names the requested patient id and the returned id only, with no patient fields.
4. A matching patient still returns 200 with the same body shape. An unknown claim still returns 404, an unknown patient 502, a bad id 400, and a missing token 401.
5. A claims response that is rejected (CLAIMS-1) still never calls the patients service.
