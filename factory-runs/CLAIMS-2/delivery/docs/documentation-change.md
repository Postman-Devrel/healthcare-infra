# Documentation change: GET /api/insurance/claims/{id}

Proposed edits to the `Insurance claims` collection (not applied; this is the route's only contract, there is no OpenAPI spec under `postman/specs/`).

## 1. New saved example: `postman/collections/Insurance claims/.resources/Get claim.resources/examples/502 Bad Gateway.example.yaml`

```yaml
$kind: http-example
name: 502 Bad Gateway
request:
  url: '{{baseUrl}}/api/insurance/claims/1'
  method: GET
response:
  statusCode: 502
  statusText: Bad Gateway
  headers:
    - key: Content-Type
      value: application/json
  body:
    type: json
    content: |-
      {
        "error": {
          "code": "upstream_error",
          "message": "claims-submission-service did not return the requested claim",
          "detail": { "upstream": "claims-submission-service" }
        }
      }
order: 2000
```

Add a second example for the patients hop with `"message": "patients-service did not return the requested patient"` and `"detail": { "upstream": "patients-service" }`.

## 2. Description changes for `Get claim`

- 502 `upstream_error`: returned when claims-submission-service answers anything other than the requested claim (a different id, a body that is not a single object, a missing or non-positive-integer `id`, a non-numeric `amount`, a missing or empty `status`, a `patient_id` that is not a plain id), and when patients-service answers a different patient or one without string-or-null names. `detail.upstream` names the service. The body carries nothing from the rejected record. patients-service is not called after a rejected claim.
- Also 502, unchanged: an upstream 5xx, an unreachable upstream (`upstream_unavailable`) or a non-JSON body. A patient that is not found is a 502 naming patients-service with `detail.status` 404.
- 400 `bad_id`: the id must be a plain decimal number without a sign, leading zero, exponent, hex prefix or spaces, and at most 9007199254740991. `007`, `1e2`, `0x10` and ` 5` were accepted before and are now 400.
- Messages in 502 bodies no longer contain the patient id. Clients that match on `message` text will see the change.
- Rejected claims write one log line: `{"event":"upstream_claim_rejected","requested_id":<n>,"returned_id":<n or null>}`. `returned_id` is null unless the upstream returned a positive safe integer.

## 3. Not documented because not verified

- Whether the real claims-submission-service ever answers a different claim. The guard is defensive.
- The types the real service uses for `id`, `patient_id`, `amount` and `status`. The route now requires numbers and a non-empty string for those.
